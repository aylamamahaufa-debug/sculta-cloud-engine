# Sculta Cloud Engine

A Cloudflare Worker API backed by the Sculta 3D WebAssembly engine.

## Browser Studio

Open `/studio` on the deployed Worker to use the mobile-friendly interface. Enter the Worker secret `SCULTA_API_KEY` in the password field, paste Sculta-Pipe code, then evaluate, render a PNG preview, or export GLB/STL/STEP/SVG. The key is held only in the page's memory and is not stored in local storage.

For natural-language design requests, use an AI assistant to translate the brief into Sculta-Pipe code, review the dimensions and assumptions, then paste the code into Studio.

## API

- `GET /` — service information
- `GET /health` — health check
- `GET /spec` — current Sculta-Pipe language specification
- `GET /spec?dialect=compact` — compact dialect specification
- `GET /studio` — browser interface
- `POST /eval` — evaluate Sculta-Pipe source and return a JSON observation
- `POST /export?format=glb` — export a model
- `POST /render?size=512` — render a PNG preview
- `POST /draw` — generate an SVG blueprint

Supported export formats: `glb`, `stl`, `obj`, `3mf`, `step`, `stp`, `svg`, `png`.

All POST endpoints require `Authorization: Bearer YOUR_API_KEY`. Set the key as a Cloudflare Worker secret named `SCULTA_API_KEY`; never commit the secret.

## Example request

```sh
curl -X POST 'https://YOUR-WORKER.workers.dev/export?format=glb' \
  -H 'Authorization: Bearer YOUR_API_KEY' \
  -H 'Content-Type: text/plain' \
  --data 'cube = box(1, 1, 1)' \
  --output cube.glb
```

## Deploy from Android

1. Open Cloudflare Dashboard → Workers & Pages.
2. Connect the GitHub repository `aylamamahaufa-debug/sculta-cloud-engine`.
3. Configure the deploy command as `npx wrangler deploy`.
4. Add a Worker secret named `SCULTA_API_KEY`.
5. Each commit to the connected branch triggers a deployment when Git integration is enabled.

The package uses the documented Cloudflare `workerd` export condition; no `nodejs_compat` flag is required.

## Notes

The Worker limits source text to 100 KB. This is a cloud HTTP API with a browser interface, not a direct ChatGPT custom MCP connector. ChatGPT Free does not support adding custom MCP servers; the deployed API can be called by compatible clients and web applications.
