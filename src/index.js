import { exportMesh, evalPipe, renderPng, drawSvg } from "sculta-3d";

const cors = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, POST, OPTIONS",
  "access-control-allow-headers": "authorization, content-type",
  "access-control-max-age": "86400"
};

function reply(body, status = 200, headers = {}) {
  return new Response(body, { status, headers: { ...cors, ...headers } });
}

function authorized(request, env) {
  const key = env.SCULTA_API_KEY;
  return Boolean(key) && request.headers.get("authorization") === `Bearer ${key}`;
}

const formats = new Set(["glb", "stl", "obj", "3mf", "step", "stp", "svg", "png"]);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") return reply(null, 204);

    if (request.method === "GET" && url.pathname === "/") {
      return reply(JSON.stringify({
        name: "Sculta Cloud Engine",
        status: "ready",
        endpoints: {
          "GET /health": "Health check",
          "POST /eval": "Evaluate Sculta-Pipe source and return JSON observation",
          "POST /export?format=glb": "Export model bytes",
          "POST /render?size=512": "Render PNG preview",
          "POST /draw": "Generate SVG blueprint"
        }
      }), 200, { "content-type": "application/json; charset=utf-8" });
    }

    if (request.method === "GET" && url.pathname === "/health") {
      return reply(JSON.stringify({ ok: true, service: "sculta-cloud-engine" }), 200,
        { "content-type": "application/json; charset=utf-8" });
    }

    if (!["/eval", "/export", "/render", "/draw"].includes(url.pathname) || request.method !== "POST") {
      return reply("Not found", 404, { "content-type": "text/plain; charset=utf-8" });
    }

    if (!authorized(request, env)) {
      return reply(JSON.stringify({ error: "Unauthorized" }), 401,
        { "content-type": "application/json; charset=utf-8" });
    }

    const declaredLength = Number(request.headers.get("content-length") || 0);
    if (declaredLength > 100_000) {
      return reply(JSON.stringify({ error: "Request body exceeds 100 KB" }), 413,
        { "content-type": "application/json; charset=utf-8" });
    }

    const source = await request.text();
    if (!source.trim()) {
      return reply(JSON.stringify({ error: "Request body must contain Sculta-Pipe source text" }), 400,
        { "content-type": "application/json; charset=utf-8" });
    }
    if (source.length > 100_000) {
      return reply(JSON.stringify({ error: "Request body exceeds 100 KB" }), 413,
        { "content-type": "application/json; charset=utf-8" });
    }

    try {
      if (url.pathname === "/eval") {
        const observation = await evalPipe(source, { strict: true });
        return reply(JSON.stringify(observation), 200,
          { "content-type": "application/json; charset=utf-8" });
      }

      if (url.pathname === "/export") {
        const format = (url.searchParams.get("format") || "glb").toLowerCase();
        if (!formats.has(format)) {
          return reply(JSON.stringify({ error: "Unsupported format", supported: [...formats] }), 400,
            { "content-type": "application/json; charset=utf-8" });
        }
        const bytes = await exportMesh(source, format, { strict: true });
        const mime = {
          glb: "model/gltf-binary", stl: "model/stl", obj: "text/plain; charset=utf-8",
          "3mf": "model/3mf", step: "model/step", stp: "model/step",
          svg: "image/svg+xml", png: "image/png"
        }[format];
        return reply(bytes, 200, {
          "content-type": mime,
          "content-disposition": `attachment; filename="sculta-model.${format}"`,
          "cache-control": "no-store"
        });
      }

      if (url.pathname === "/render") {
        const size = Math.min(2048, Math.max(128, Number(url.searchParams.get("size") || 512)));
        const png = await renderPng(source, size, { strict: true });
        return reply(png, 200, { "content-type": "image/png", "cache-control": "no-store" });
      }

      const svg = await drawSvg(source, { strict: true });
      return reply(svg, 200, { "content-type": "image/svg+xml; charset=utf-8", "cache-control": "no-store" });
    } catch (error) {
      return reply(JSON.stringify({
        error: "Sculta processing failed",
        message: String(error?.message || error)
      }), 422, { "content-type": "application/json; charset=utf-8" });
    }
  }
};
