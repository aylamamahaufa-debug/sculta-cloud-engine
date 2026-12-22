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
<button class="secondary" id="svg">Ekspor SVG</button><button class="secondary" id="ifc">Ekspor IFC4</button><button class="secondary" id="dxf">Ekspor DXF (bisa disimpan DWG)</button>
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
$("glb").onclick=()=>download("glb");$("stl").onclick=()=>download("stl");$("step").onclick=()=>download("step");$("svg").onclick=()=>download("svg");$("ifc").onclick=()=>download("ifc");$("dxf").onclick=()=>download("dxf");
</script></body></html>`;


function bytesOf(v){if(v instanceof Uint8Array)return v;if(v instanceof ArrayBuffer)return new Uint8Array(v);if(ArrayBuffer.isView(v))return new Uint8Array(v.buffer,v.byteOffset,v.byteLength);throw Error("GLB bukan data biner");}
function glbMeshes(input){
 const b=bytesOf(input),d=new DataView(b.buffer,b.byteOffset,b.byteLength);if(d.getUint32(0,true)!==0x46546c67)throw Error("Header GLB tidak valid");
 let p=12,j=null,bin=null;while(p+8<=b.length){const n=d.getUint32(p,true),t=d.getUint32(p+4,true);p+=8;if(t===0x4e4f534a)j=JSON.parse(new TextDecoder().decode(b.slice(p,p+n)).trim());if(t===0x004e4942)bin=b.slice(p,p+n);p+=n;}
 if(!j||!bin)throw Error("Chunk GLB tidak lengkap");const v=new DataView(bin.buffer,bin.byteOffset,bin.byteLength);
 function acc(k){const a=j.accessors[k],bv=j.bufferViews[a.bufferView],size={5121:1,5123:2,5125:4,5126:4}[a.componentType],n=a.type==="VEC3"?3:1,stride=bv.byteStride||size*n,start=(bv.byteOffset||0)+(a.byteOffset||0),out=[];for(let x=0;x<a.count;x++){let row=[];for(let q=0;q<n;q++){let o=start+x*stride+q*size;row.push(a.componentType===5121?v.getUint8(o):a.componentType===5123?v.getUint16(o,true):a.componentType===5125?v.getUint32(o,true):v.getFloat32(o,true));}out.push(n===1?row[0]:row);}return out;}
 let out=[];for(const m of j.meshes||[])for(const pr of m.primitives||[]){if(pr.mode!==undefined&&pr.mode!==4)continue;let pos=acc(pr.attributes.POSITION),ix=pr.indices===undefined?pos.map((_,i)=>i):acc(pr.indices),faces=[];for(let i=0;i+2<ix.length;i+=3)faces.push([ix[i],ix[i+1],ix[i+2]]);if(pos.length&&faces.length)out.push({name:m.name||"ScultaPart"+(out.length+1),pos,faces});}if(!out.length)throw Error("Mesh segitiga tidak ditemukan");return out;
}
function dxfMesh(ms){let a=["0","SECTION","2","HEADER","9","$ACADVER","1","AC1009","0","ENDSEC","0","SECTION","2","ENTITIES"];for(const m of ms)for(const f of m.faces){let p=f.map(i=>m.pos[i]);a.push("0","3DFACE","8",m.name,"10",p[0][0],"20",p[0][1],"30",p[0][2],"11",p[1][0],"21",p[1][1],"31",p[1][2],"12",p[2][0],"22",p[2][1],"32",p[2][2],"13",p[2][0],"23",p[2][1],"33",p[2][2]);}a.push("0","ENDSEC","0","EOF");return a.join("\n")+"\n";}
function ifcMesh(ms){
 let id=1,L=[],add=t=>{let x=id++;L.push("#"+x+"="+t+";");return x;};
 let o=add("IFCCARTESIANPOINT((0.,0.,0.))"),ax=add("IFCAXIS2PLACEMENT3D(#"+o+",$,$)"),ctx=add("IFCGEOMETRICREPRESENTATIONCONTEXT($,'Model',3,1.E-5,#"+ax+",$)"),u=add("IFCSIUNIT(*,.LENGTHUNIT.,.MILLI.,.METRE.)"),us=add("IFCUNITASSIGNMENT((#"+u+"))");
 add("IFCPROJECT('3zYx0Vv2P4WQ9mL7kR1sAa',$,'Sculta IFC4 Export',$,$,$,$,(#"+ctx+"),#"+us+")");
 for(const m of ms){let pts=m.pos.map(p=>"("+p.map(x=>Number(x).toFixed(6)).join(",")+")").join(","),c=add("IFCCARTESIANPOINTLIST3D(("+pts+"))"),faces=m.faces.map(f=>"("+f.map(x=>x+1).join(",")+")").join(","),t=add("IFCTRIANGULATEDFACESET(#"+c+",$,.T.,("+faces+"),$)"),sh=add("IFCSHAPEREPRESENTATION(#"+ctx+",'Body','Tessellation',(#"+t+"))"),pd=add("IFCPRODUCTDEFINITIONSHAPE($,$,(#"+sh+"))"),nm=m.name.replace(/'/g,"''");add("IFCBUILDINGELEMENTPROXY('2"+String(id).padStart(21,"0").slice(-21)+"',$,'"+nm+"',$,'Sculta mesh',$,$,#"+pd+",$,.NOTDEFINED.)");}
 return "ISO-10303-21;\nHEADER;\nFILE_DESCRIPTION(('Sculta IFC4 tessellated export'),'2;1');\nFILE_NAME('sculta.ifc','2026-12-22T00:00:00',('Sculta'),('OpenAI'),'Sculta','Sculta','');\nFILE_SCHEMA(('IFC4'));\nENDSEC;\nDATA;\n"+L.join("\n")+"\nENDSEC;\nEND-ISO-10303-21;\n";
}

function reply(body, status = 200, headers = {}) {
  return new Response(body, { status, headers: { ...cors, ...headers } });
}

function authorized(request, env) {
  const key = env.SCULTA_API_KEY;
  return Boolean(key) && request.headers.get("authorization") === `Bearer ${key}`;
}

const formats = new Set(["glb", "stl", "obj", "3mf", "step", "stp", "svg", "png", "ifc", "dxf"]);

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
          "POST /draw": "Generate SVG blueprint", "POST /export?format=ifc": "Export IFC4 tessellated geometry", "POST /export?format=dxf": "Export 3D DXF mesh"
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
        let bytes;if(format==="ifc"||format==="dxf"){const glb=await exportMesh(source,"glb",{strict:true,scene:true});const meshes=glbMeshes(glb);bytes=new TextEncoder().encode(format==="ifc"?ifcMesh(meshes):dxfMesh(meshes));}else{bytes=await exportMesh(source,format,{strict:true,scene:true});}
        const mime = {
          glb: "model/gltf-binary", stl: "model/stl", obj: "text/plain; charset=utf-8",
          "3mf": "model/3mf", step: "model/step", stp: "model/step",
          svg: "image/svg+xml", png: "image/png", ifc: "application/x-step", dxf: "application/dxf"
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
