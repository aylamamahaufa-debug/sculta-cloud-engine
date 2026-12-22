import { exportMesh, evalPipe, renderPng, drawSvg, getSpec } from "sculta-3d";

const cors = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, POST, OPTIONS",
  "access-control-allow-headers": "authorization, content-type",
  "access-control-max-age": "86400"
};

const STUDIO_HTML = String.raw`<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#101820">
<title>Sculta Studio</title>
<style>
:root{color-scheme:dark;font-family:system-ui,-apple-system,Segoe UI,sans-serif;background:#101820;color:#edf2f7}
*{box-sizing:border-box}body{margin:0 auto;max-width:920px;padding:18px}
h1{font-size:26px;margin:8px 0}p{color:#aebdca;line-height:1.5}
.panel{background:#182632;border:1px solid #344653;border-radius:14px;padding:14px;margin:14px 0}
label{display:block;font-size:13px;color:#c2d0db;margin:10px 0 6px}
input,textarea,select{width:100%;border:1px solid #405563;border-radius:9px;background:#0d151c;color:#fff;padding:12px;font:inherit}
textarea{min-height:230px;resize:vertical;font:13px/1.5 ui-monospace,SFMono-Regular,Consolas,monospace}
button{border:0;border-radius:9px;padding:11px 14px;background:#5ca6d8;color:#06131c;font-weight:700;margin:8px 6px 0 0}
button.secondary{background:#344a59;color:#fff}button:disabled{opacity:.5}
.actions{display:flex;flex-wrap:wrap;gap:4px}.status{white-space:pre-wrap;font-size:13px;color:#b8d8ed}
img{width:100%;height:auto;background:#0b1116;border-radius:8px}
small{color:#9aabb8}.row{display:grid;grid-template-columns:1fr 1fr;gap:10px}
@media(max-width:600px){body{padding:12px}.row{grid-template-columns:1fr}}
</style></head>
<body>
<h1>Sculta Studio</h1>
<p>Antarmuka untuk menjalankan Sculta-Pipe di Cloudflare Worker. Minta ChatGPT menyusun kode dari instruksi desain, lalu tempelkan kode tersebut di editor.</p>
<div class="panel">
<label>API key (hanya tersimpan di memori halaman ini)</label>
<input id="key" type="password" autocomplete="off" placeholder="Masukkan SCULTA_API_KEY">
<small>Jangan bagikan API key. Kunci tidak disimpan ke browser atau server.</small>
<label>Kode Sculta-Pipe</label>
<textarea id="code" spellcheck="false">units("mm")
cube = box(40, 40, 40)
| mat("steel", color=(0.55, 0.62, 0.7), metallic=0.7, roughness=0.3)</textarea>
<div class="actions">
<button id="eval">Validasi / evaluasi</button>
<button id="render">Render PNG</button>
<button id="glb">Ekspor GLB</button>
<button class="secondary" id="stl">Ekspor STL</button>
<button class="secondary" id="step">Ekspor STEP</button>
<button class="secondary" id="svg">Ekspor SVG</button>
</div>
<div id="status" class="status" role="status">Siap. Masukkan API key dan jalankan evaluasi.</div>
</div>
<div class="panel"><b>Preview</b><div id="preview"><p>Preview PNG akan muncul di sini.</p></div></div>
<div class="panel"><b>Hasil evaluasi</b><pre id="result" style="white-space:pre-wrap;overflow-wrap:anywhere;color:#c7d6e2"></pre></div>
<script>
const $=id=>document.getElementById(id);
function setStatus(s){$("status").textContent=s}
function inputs(){const key=$("key").value.trim(),code=$("code").value.trim();if(!key)throw Error("Masukkan API key terlebih dahulu.");if(!code)throw Error("Kode Sculta-Pipe masih kosong.");return {key,code}}
async function callApi(path){const v=inputs();setStatus("Memproses "+path+" ...");const r=await fetch(path,{method:"POST",headers:{"Authorization":"Bearer "+v.key,"Content-Type":"text/plain"},body:v.code});if(!r.ok){const t=await r.text();throw Error("HTTP "+r.status+": "+t)}return r}
$("eval").onclick=async()=>{try{const r=await callApi("/eval");const j=await r.json();$("result").textContent=JSON.stringify(j,null,2);setStatus(j.ok===false?"Evaluasi selesai dengan peringatan/kegagalan.":"Evaluasi berhasil.");}catch(e){setStatus(e.message)}};
$("render").onclick=async()=>{try{const r=await callApi("/render?size=768");const b=await r.blob();const u=URL.createObjectURL(b);$("preview").innerHTML="";const im=document.createElement("img");im.alt="Preview model Sculta";im.src=u;$("preview").appendChild(im);setStatus("Render PNG berhasil.");}catch(e){setStatus(e.message)}};
async function download(format){try{const r=await callApi("/export?format="+format);const b=await r.blob();const u=URL.createObjectURL(b);const a=document.createElement("a");a.href=u;a.download="sculta-model."+format;a.click();setTimeout(()=>URL.revokeObjectURL(u),30000);setStatus("Ekspor "+format.toUpperCase()+" berhasil.");}catch(e){setStatus(e.message)}}
$("glb").onclick=()=>download("glb");$("stl").onclick=()=>download("stl");$("step").onclick=()=>download("step");$("svg").onclick=()=>download("svg");
</script></body></html>`;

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
        studio: "/studio",
        endpoints: {
          "GET /health": "Health check",
          "GET /spec": "Sculta-Pipe language specification",
          "GET /studio": "Browser interface for evaluation, preview and export",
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

    if (request.method === "GET" && url.pathname === "/studio") {
      return reply(STUDIO_HTML, 200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
    }

    if (request.method === "GET" && url.pathname === "/spec") {
      const dialect = url.searchParams.get("dialect") || "pipe";
      if (!["pipe", "compact"].includes(dialect)) {
        return reply(JSON.stringify({ error: "Unsupported dialect", supported: ["pipe", "compact"] }), 400,
          { "content-type": "application/json; charset=utf-8" });
      }
      const spec = await getSpec({ dialect });
      return reply(spec, 200, { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=300" });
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
        const observation = await evalPipe(source, { strict: true, scene: true });
        return reply(JSON.stringify(observation), 200,
          { "content-type": "application/json; charset=utf-8" });
      }

      if (url.pathname === "/export") {
        const format = (url.searchParams.get("format") || "glb").toLowerCase();
        if (!formats.has(format)) {
          return reply(JSON.stringify({ error: "Unsupported format", supported: [...formats] }), 400,
            { "content-type": "application/json; charset=utf-8" });
        }
        const bytes = await exportMesh(source, format, { strict: true, scene: true });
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
        const png = await renderPng(source, size, { strict: true, scene: true });
        return reply(png, 200, { "content-type": "image/png", "cache-control": "no-store" });
      }

      const svg = await drawSvg(source, { strict: true, scene: true });
      return reply(svg, 200, { "content-type": "image/svg+xml; charset=utf-8", "cache-control": "no-store" });
    } catch (error) {
      return reply(JSON.stringify({
        error: "Sculta processing failed",
        message: String(error?.message || error)
      }), 422, { "content-type": "application/json; charset=utf-8" });
    }
  }
};
