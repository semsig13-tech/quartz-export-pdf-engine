import { convert } from "./libreoffice.js";

// The bridge is hosted on a different origin from TDOC. Restrict messages
// to the embedding portal origin instead of incorrectly assuming same-origin.
const parentOrigin = (() => {
  try {
    const value = new URLSearchParams(location.search).get("parentOrigin");
    const origin = new URL(value || "").origin;
    return origin === value && /^https?:$/.test(new URL(value).protocol) ? origin : "";
  } catch { return ""; }
})();
const send = (message, transfer = []) => {
  if (parentOrigin) parent.postMessage(message, parentOrigin, transfer);
};

async function loadCorporateFonts() {
  const response = await fetch("./fonts/manifest.json", { cache: "force-cache" });
  if (!response.ok) return [];
  const manifest = await response.json();
  const names = Array.isArray(manifest.fonts) ? manifest.fonts : [];
  return Promise.all(names.map(async (name) => {
    const fontResponse = await fetch("./fonts/" + encodeURIComponent(name), { cache: "force-cache" });
    if (!fontResponse.ok) throw new Error("Не удалось загрузить шрифт " + name);
    return { name, bytes: await fontResponse.arrayBuffer() };
  }));
}

window.addEventListener("message", async (event) => {
  if (!parentOrigin || event.source !== parent || event.origin !== parentOrigin ||
      !event.data || event.data.type !== "tdoc-pdf-convert") return;
  const { id, name, bytes } = event.data;
  try {
    if (typeof WebAssembly.Suspending !== "function") {
      throw new Error("Для конвертации PDF нужен браузер Chromium 137 или новее с поддержкой WebAssembly JSPI.");
    }
    const fonts = await loadCorporateFonts();
    const [result] = await convert([{ name, bytes }], "pdf", {
      version: "tdoc-1",
      timeoutMs: 10 * 60 * 1000,
      fonts,
    });
    if (!result?.bytes) throw new Error("LibreOffice не вернул PDF-файл.");
    send({ type: "tdoc-pdf-result", id, name: result.name, bytes: result.bytes }, [result.bytes]);
  } catch (error) {
    send({ type: "tdoc-pdf-error", id, error: error instanceof Error ? error.message : String(error) });
  }
});

send({ type: "tdoc-pdf-ready" });
