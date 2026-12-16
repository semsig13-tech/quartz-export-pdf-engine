# TDOC PDF Engine

Independent static browser-side DOCX → PDF runtime for the TDOC Export plugin.

## Architecture

- The Quartz Export plugin generates a DOCX file.
- The plugin opens this bridge in a same-origin iframe and transfers the DOCX bytes using `postMessage`.
- LibreOffice WASM converts the DOCX to PDF locally in the visitor's browser.
- The resulting PDF bytes are returned to the parent page. Documents are not uploaded to a conversion server.

## Deployment

The `Build and deploy PDF engine` workflow downloads the pinned upstream LibreOffice WASM runtime (`eze-paz/libreoffice-wasm v0.2.0`), copies the bridge, optionally extracts corporate fonts from `fonts/Шрифты.zip`, and deploys the static site to GitHub Pages.

Enable **Settings → Pages → Build and deployment → Source: GitHub Actions** once for this repository.

Expected project Pages URL:

`https://semsig13-tech.github.io/quartz-export-pdf-engine/`

Bridge URL:

`https://semsig13-tech.github.io/quartz-export-pdf-engine/bridge.html`

## Browser requirements

Chromium 137+ with WebAssembly JSPI support. First use downloads the LibreOffice runtime (roughly 80 MB compressed); browser caching is used on later conversions.

## Fonts

Place the supplied font archive at `fonts/Шрифты.zip`. The workflow extracts its Plumb and PT Sans OTF/TTF files into the published `fonts/` directory. Font files are passed to LibreOffice through its `convert(files, "pdf", { fonts })` API by the bridge.

## Protocol

Parent → iframe:

`{ type: "tdoc-pdf-convert", id, name, bytes }`

Iframe → parent:

- `{ type: "tdoc-pdf-ready" }`
- `{ type: "tdoc-pdf-result", id, name, bytes }`
- `{ type: "tdoc-pdf-error", id, error }`

The bridge validates that messages originate from its parent window. The production client must additionally validate the iframe window and expected origin before accepting replies.

## Upstream notices

LibreOffice WASM is provided by [eze-paz/libreoffice-wasm](https://github.com/eze-paz/libreoffice-wasm). Preserve the upstream licensing and notices shipped with the runtime.
