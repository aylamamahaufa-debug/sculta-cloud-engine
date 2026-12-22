# Sculta Cloud Engine

A Cloudflare Worker API backed by the Sculta 3D WebAssembly engine.

## API

- `GET /` — service information
- `GET /health` — health check
- `POST /eval` — evaluate Sculta-Pipe source and return a JSON observation
- `POST /export?format=glb` — export a model
- `POST /render?size=512` — render a PNG preview
- `POST /draw` — generate an SVG blueprint

Supported export formats: `glb`, `stl`, `obj`, `3mf`, `step`, `stp`, `svg`, `png`.

All POST endpoints require `Authorization: Bearer YOUR_API_KEY`. Set the key as a Cloudflare Worker secret named `SCULTA_API_KEY`; never commit the secret.

## Deploy from Android

1. Open Cloudflare Dashboard → Workers & Pages.
2. Choose **Create application** → **Import a repository** and select `aylamamahaufa-debug/sculta-cloud-engine`.
3. Configure the project to use the repository root and deploy with `npx wrangler deploy`.
4. Add a Worker secret named `SCULTA_API_KEY` with a long random value.
5. Deploy and test `GET /` on the generated `.workers.dev` URL.

The package uses the documented Cloudflare `workerd` export condition; no `nodejs_compat` flag is required.

## Example request

```sh
curl -X POST 'https://YOUR-WORKER.workers.dev/export?format=glb' \
  -H 'Authorization: Bearer YOUR_API_KEY' \
  -H 'Content-Type: text/plain' \
  --data 'cube = box(1, 1, 1)' \
  --output cube.glb
```

## Notes

The Worker limits source text to 100 KB. This is an initial HTTP API service, not a direct ChatGPT custom MCP connector. ChatGPT Free does not support adding custom MCP servers; the deployed API can be called by compatible clients and web applications.
