# TDOC PDF Engine

Independent static browser-side DOCX → PDF runtime for the TDOC Export plugin.

Quartz Export creates a DOCX, transfers its bytes to this bridge in a same-origin iframe using `postMessage`, and receives the converted PDF bytes. Conversion runs locally in the visitor's browser; documents are not uploaded to a server.

## Deployment

The `Build and deploy PDF engine` workflow downloads the pinned upstream LibreOffice WASM runtime (`eze-paz/libreoffice-wasm v0.2.0`), copies the bridge, extracts corporate fonts when `fonts/Шрифты.zip` is present, and deploys the static site to GitHub Pages.

Enable **Settings → Pages → Build and deployment → Source: GitHub Actions** once for this repository.

Expected project Pages URL: `https://semsig13-tech.github.io/quartz-export-pdf-engine/`

Bridge URL: `https://semsig13-tech.github.io/quartz-export-pdf-engine/bridge.html`

## Browser requirements

Chromium 137+ with WebAssembly JSPI support. First use downloads the LibreOffice runtime (roughly 80 MB compressed); browser caching is used on later conversions.

## Fonts

Add the supplied archive at `fonts/Шрифты.zip`. The workflow extracts all OTF/TTF files into the published `fonts/` directory and creates a manifest. The bridge loads the fonts and passes them to LibreOffice through its `convert(files, "pdf", { fonts })` API.

## Message protocol

Parent → iframe: `{ type: "tdoc-pdf-convert", id, name, bytes }`

Iframe → parent:
- `{ type: "tdoc-pdf-ready" }`
- `{ type: "tdoc-pdf-result", id, name, bytes }`
- `{ type: "tdoc-pdf-error", id, error }`

## Upstream notices

Runtime: [eze-paz/libreoffice-wasm](https://github.com/eze-paz/libreoffice-wasm), pinned to `v0.2.0`. Preserve the upstream licensing and notices shipped with the runtime.
