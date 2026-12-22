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
<meta name="theme-color" content="#080d14">
<title>Sculta Studio</title>
<style>:root{color-scheme:dark;font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;background:#080d14;color:#e8edf5;--panel:#101923;--panel2:#141f2b;--line:#263647;--muted:#8fa1b4;--accent:#67e0c1;--blue:#80b9ff;--gold:#e5bd78;--shadow:0 18px 48px #0005}
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:90px}body{margin:0;min-height:100vh;background:radial-gradient(ellipse at 72% -15%,#1a3a4b88 0,transparent 38%),radial-gradient(ellipse at 0 45%,#10283a55 0,transparent 35%),#080d14}
.topbar{position:sticky;top:0;z-index:20;min-height:68px;background:#080f18eF;border-bottom:1px solid #263748;backdrop-filter:blur(20px);padding:12px max(18px,calc((100vw - 1320px)/2));display:flex;align-items:center;justify-content:space-between;gap:20px}
.brand{display:flex;align-items:center;gap:12px;font-weight:850;letter-spacing:1.1px;font-size:14px}.brandmark{width:40px;height:40px;border-radius:13px;background:linear-gradient(145deg,#8af0d7,#4389b8);display:grid;place-items:center;color:#06151c;font-size:22px;box-shadow:0 5px 22px #56d4b633}.brand small{display:block;color:#8194a8;font-size:9px;font-weight:700;letter-spacing:2.2px;margin-top:4px}
.topnav{display:flex;gap:7px;color:#9aabbd;font-size:12px}.topnav a{color:inherit;text-decoration:none;padding:9px 12px;border-radius:9px;border:1px solid transparent;transition:.2s}.topnav a:hover{color:#eaf7f5;background:#162631;border-color:#2a4652}
main{max-width:1320px;margin:auto;padding:34px 24px 60px}.hero{display:flex;align-items:flex-end;justify-content:space-between;gap:28px;margin:7px 0 28px}.eyebrow{color:var(--accent);font-size:10px;font-weight:850;letter-spacing:2.4px;text-transform:uppercase}.hero h1{font-size:clamp(32px,5vw,52px);line-height:1.02;margin:12px 0 13px;letter-spacing:-2px;font-weight:800}.hero p{max-width:760px;margin:0;color:#9aabbd;line-height:1.75;font-size:13px}.live{white-space:nowrap;border:1px solid #28604f;background:linear-gradient(120deg,#102c29,#122a30);color:#9cebd5;border-radius:9px;padding:10px 13px;font-size:10px;font-weight:800;letter-spacing:1px;box-shadow:inset 0 0 20px #4ed8b40b}
.metrics{display:grid;grid-template-columns:repeat(4,1fr);gap:13px;margin:24px 0 25px}.metric{position:relative;overflow:hidden;background:linear-gradient(145deg,#14212d,#0e1721);border:1px solid #283a4b;border-radius:14px;padding:17px 18px;box-shadow:0 9px 24px #0002}.metric:after{content:"";position:absolute;right:-22px;top:-35px;width:90px;height:90px;border:1px solid #7bdcc31a;border-radius:50%;box-shadow:0 0 0 12px #7bdcc308,0 0 0 25px #7bdcc305}.metric span{display:block;color:#8fa1b4;font-size:9px;text-transform:uppercase;letter-spacing:1.6px;font-weight:750}.metric b{display:block;font-size:17px;margin-top:9px;letter-spacing:-.3px}.metric em{display:block;font-style:normal;color:#6fd8bf;font-size:10px;margin-top:5px}
.workspace{display:grid;grid-template-columns:minmax(0,1.08fr) minmax(340px,.92fr);gap:17px;align-items:start}.panel{background:linear-gradient(155deg,#131f2b,#0e1721);border:1px solid #293b4c;border-radius:16px;padding:21px;margin:0 0 17px;box-shadow:var(--shadow)}.panelhead{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:16px;padding-bottom:13px;border-bottom:1px solid #263747}.panel h2{font-size:13px;margin:0;letter-spacing:.2px;font-weight:800}.step{font-size:9px;color:#83e1cc;background:#17342f;border:1px solid #2b5b50;padding:6px 9px;border-radius:6px;letter-spacing:1.1px;font-weight:800}
label{display:block;font-size:10px;color:#bdcad6;margin:16px 0 8px;font-weight:800;letter-spacing:.5px;text-transform:uppercase}input,textarea,select{width:100%;border:1px solid #304558;border-radius:9px;background:#09131d;color:#edf4fa;padding:12px 13px;font:inherit;outline:none;transition:border-color .2s,box-shadow .2s}input:focus,textarea:focus,select:focus{border-color:#62d6bd;box-shadow:0 0 0 3px #55c2b21b}textarea{min-height:490px;resize:vertical;font:11px/1.7 ui-monospace,SFMono-Regular,Consolas,monospace;tab-size:2;color:#c5d8e7}.hint{color:#8397aa;font-size:10px;line-height:1.65}.actions{display:flex;flex-wrap:wrap;gap:9px;margin-top:13px}button{border:1px solid #76e2c8;border-radius:8px;padding:11px 15px;background:linear-gradient(130deg,#83efd4,#62c6c2);color:#061a1d;font-weight:850;font-size:10px;letter-spacing:.2px;cursor:pointer;transition:transform .18s,filter .18s,box-shadow .18s;box-shadow:0 5px 16px #4ccfb21b}button:hover{filter:brightness(1.08);transform:translateY(-2px);box-shadow:0 8px 20px #4ccfb233}button:active{transform:translateY(0)}button.secondary{background:#182a39;border-color:#385267;color:#d9e6ef;box-shadow:none}button.secondary:hover{background:#20384a;border-color:#56819a}button:disabled{opacity:.5;cursor:wait}
.statusbox{display:flex;gap:10px;align-items:flex-start;background:#0a151f;border:1px solid #2b4354;border-radius:9px;padding:12px;margin-top:15px}.statusdot{width:7px;height:7px;background:#70e0c3;border-radius:50%;margin-top:4px;flex:none;box-shadow:0 0 0 4px #70e0c31a}.status{white-space:pre-wrap;font-size:10px;color:#bfd0dc;line-height:1.6}
.previewbox{min-height:340px;border:1px solid #2d4355;border-radius:11px;background-color:#0a141e;background-image:linear-gradient(#26394a44 1px,transparent 1px),linear-gradient(90deg,#26394a44 1px,transparent 1px),radial-gradient(ellipse at center,#1a3040 0,transparent 68%);background-size:24px 24px,24px 24px,auto;display:grid;place-items:center;overflow:hidden;padding:13px}.previewempty{text-align:center;color:#879bad;font-size:10px;line-height:1.7}.previewempty strong{display:block;color:#e0ebf2;font-size:13px;margin-bottom:6px}img{display:block;width:100%;height:auto;max-height:650px;object-fit:contain;background:#0b1116;border-radius:7px}
pre{white-space:pre-wrap;overflow-wrap:anywhere;color:#c5d6e3;font-size:10px;line-height:1.65;max-height:380px;overflow:auto;background:#09131d;border:1px solid #263b4c;border-radius:9px;padding:14px;margin:12px 0 0}.notice{border-left:2px solid var(--gold);padding:11px 13px;background:#33281933;color:#d5c19d;font-size:10px;line-height:1.7;border-radius:0 8px 8px 0;margin-top:15px}.footer{color:#64788a;font-size:9px;text-align:center;padding:24px 0 0;letter-spacing:1.4px}
@media(max-width:850px){main{padding:25px 15px 45px}.topbar{padding:10px 15px}.topnav{gap:2px}.hero{display:block}.live{display:inline-block;margin-top:16px}.metrics{grid-template-columns:repeat(2,1fr)}.workspace{grid-template-columns:1fr}.panel{padding:17px}textarea{min-height:390px}.previewbox{min-height:300px}}
@media(max-width:460px){.topnav a{padding:8px 7px;font-size:10px}.topnav a:nth-child(2){display:none}.brand{font-size:12px}.brandmark{width:36px;height:36px}.metrics{gap:8px}.metric{padding:13px}.metric b{font-size:15px}.actions button{flex:1 1 42%;padding:11px 8px}.hero h1{font-size:34px}.panel{border-radius:13px;padding:14px}}</style></head>
<body>
<header class="topbar"><div class="brand"><div class="brandmark">S</div><div>SCULTA STUDIO<small>3D ENGINEERING WORKSPACE</small></div></div><nav class="topnav"><a href="#editor">Editor</a><a href="#preview-panel">Preview</a><a href="#exports">Export</a></nav></header>
<main>
<section class="hero"><div><div class="eyebrow">Parametric CAD · Cloud workspace</div><h1>Design. Inspect. Export.</h1><p>Lingkungan kerja Sculta-Pipe untuk membangun model 3D parametrik, memvalidasi geometri, melihat hasil render, dan menyiapkan berkas pertukaran CAD/BIM.</p></div><div class="live">● ENGINE ONLINE</div></section>
<section class="metrics"><div class="metric"><span>Workspace</span><b>LANSEN TST-ACS</b><em>Project template</em></div><div class="metric"><span>Model units</span><b>Millimeter</b><em>Metric system</em></div><div class="metric"><span>Geometry</span><b>Parametric 3D</b><em>Sculta-Pipe</em></div><div class="metric"><span>Output</span><b>CAD / BIM</b><em>Mesh & exchange</em></div></section>
<div class="workspace"><section id="editor" class="panel"><div class="panelhead"><h2>Model source editor</h2><span class="step">01 · BUILD</span></div><label for="key">API access key</label><input id="key" type="password" autocomplete="off" placeholder="Masukkan SCULTA_API_KEY"><div class="hint">Kunci hanya berada di memori halaman ini. Jangan bagikan API key.</div><label for="code">Sculta-Pipe source</label><textarea id="code" spellcheck="false" aria-label="Sculta-Pipe source code"></textarea><div class="actions"><button class="secondary" id="load-vessel">Muat template LANSEN TST-ACS</button></div><div class="actions"><button id="eval">Validasi / evaluasi</button><button class="secondary" id="render">Render PNG</button></div><div class="statusbox"><span class="statusdot"></span><div id="status" class="status" role="status">Siap. Masukkan API key dan jalankan evaluasi.</div></div><div class="notice">Dimensi provisional dan geometri rekonstruksi harus diperiksa terhadap seluruh drawing/GA sebelum dipakai untuk fabrikasi atau analisis engineering.</div></section>
<div><section id="preview-panel" class="panel"><div class="panelhead"><h2>Model preview</h2><span class="step">02 · INSPECT</span></div><div id="preview" class="previewbox"><div class="previewempty"><strong>Belum ada preview</strong>Jalankan Render PNG untuk melihat geometri model.</div></div></section>
<section id="exports" class="panel"><div class="panelhead"><h2>Export & exchange</h2><span class="step">03 · DELIVER</span></div><div class="hint">Unduh model untuk visualisasi, fabrikasi prototipe, atau pertukaran data CAD/BIM.</div><div class="actions"><button id="glb">Ekspor GLB</button><button class="secondary" id="stl">Ekspor STL</button><button class="secondary" id="step">Ekspor STEP</button><button class="secondary" id="svg">Ekspor SVG</button><button class="secondary" id="ifc">Ekspor IFC4</button><button class="secondary" id="dxf">Ekspor DXF</button></div><div class="hint" style="margin-top:10px">DXF adalah format pertukaran gambar; untuk file DWG native, buka DXF di CAD lalu simpan sebagai DWG. IFC4 yang dihasilkan berupa geometri tessellated.</div></section>
<section class="panel"><div class="panelhead"><h2>Evaluation report</h2><span class="step">04 · CHECK</span></div><pre id="result">Hasil validasi akan ditampilkan di sini.</pre></section></div></div>
<div class="footer">SCULTA STUDIO · Parametric 3D Cloud Engine</div></main>
<script>
const $=id=>document.getElementById(id);
function setStatus(s){$("status").textContent=s}
$("code").value="# LANSEN TST-ACS — preliminary coordinated vessel assembly\n# Units mm. Dimensions transcribed from supplied drawing excerpts.\n# VERIFY against full PDF before fabrication: shell OD, wall/head thickness,\n# nozzle projections/elevations, flange classes, bolt-circle and support sizing\n# are not legible/fully dimensioned in the supplied orientation screenshot.\n\nunits(\"mm\")\nsmooth(40)\n\n# ---------------- MASTER PARAMETERS ----------------\n# Drawing-derived reference dimensions\nshell_od = 3600                 # PROVISIONAL: confirm from GA drawing\nshell_r = shell_od / 2\nshell_h = 6150                  # straight shell height\noverall_h = 9885                # overall drawing reference\nskirt_od = 4010                 # approximate base/skirt OD\nskirt_r = skirt_od / 2\nskirt_h = 1700                  # PROVISIONAL visual allowance\nbase_t = 32                     # PROVISIONAL\nshell_t = 16                    # PROVISIONAL\nflange_t = 28                   # visual allowance only\nbolt_pcd_r = 1850               # PROVISIONAL; confirm bolt circle\nbolt_d = 36                     # 24 x M36 per drawing note\nbolt_h = 160                    # visual allowance only\n\n# ---------------- PRESSURE VESSEL BODY ----------------\n# Shell, top/bottom closure and circumferential seam bands are separate parts.\nshell = cyl(shell_r, shell_h, z0=skirt_h) | mat(\"SA-240 304\", color=(0.68,0.72,0.76), metallic=0.72, roughness=0.28)\nbottom_head = sphere(shell_r, segs=64, rings=24) | scale(1,1,0.18) | move(0,0,skirt_h)\ntop_head = sphere(shell_r, segs=64, rings=24) | scale(1,1,0.18) | move(0,0,skirt_h+shell_h)\nbottom_seam = torus(shell_r-8, 18, segs=96, rings=12) | move(0,0,skirt_h+35)\ntop_seam = torus(shell_r-8, 18, segs=96, rings=12) | move(0,0,skirt_h+shell_h-35)\n\n# ---------------- SKIRT / BASE / ANCHORAGE ----------------\nskirt = pipe(skirt_r, skirt_r-18, skirt_h) | move(0,0,skirt_h/2)\nbase_ring = pipe(skirt_r+70, skirt_r-70, base_t) | move(0,0,base_t/2)\ntop_skirt_ring = pipe(skirt_r+25, skirt_r-25, 45) | move(0,0,skirt_h-22.5)\nanchor_bolts = cyl(bolt_d/2, bolt_h, at=[(bolt_pcd_r*cos(7.5+15*i),bolt_pcd_r*sin(7.5+15*i),bolt_h/2) for i in range(24)]) | mat(\"Anchor bolt galvanized\", color=(0.55,0.58,0.62), metallic=0.8, roughness=0.25)\nanchor_washers = cyl(58, 12, at=[(bolt_pcd_r*cos(7.5+15*i),bolt_pcd_r*sin(7.5+15*i),bolt_h+6) for i in range(24)])\nanchor_nuts = cyl(31, 32, segs=6, at=[(bolt_pcd_r*cos(7.5+15*i),bolt_pcd_r*sin(7.5+15*i),bolt_h+28) for i in range(24)])\n\n# ---------------- NOZZLE HELPER COMPONENTS ----------------\n# Side nozzle assemblies are shown as external neck + flange + blind face.\n# Coordinates below are orientation placeholders pending nozzle elevation table.\n# Horizontal cylinders use axis=x or axis=y; radial placement is by at=(x,y,z).\n# N1 inlet DN300 at 0 deg; N2 outlet DN300 at 180 deg.\nN1_neck = cyl(150,420,axis=x,at=(shell_r+210,0,skirt_h+900)) | mat(\"SA-312 TP304\",color=(0.68,0.72,0.76),metallic=0.7)\nN1_flange = pipe(235,150,32) | rot(0,90,0) | move(shell_r+420,0,skirt_h+900)\nN1_face = cyl(150,32,axis=x,at=(shell_r+436,0,skirt_h+900))\nN2_neck = cyl(150,420,axis=x,at=(-shell_r-210,0,skirt_h+1200))\nN2_flange = pipe(235,150,32) | rot(0,90,0) | move(-shell_r-420,0,skirt_h+1200)\nN2_face = cyl(150,32,axis=x,at=(-shell_r-436,0,skirt_h+1200))\n\n# N3 drain DN80, bottom-side low point; N4 pressure gauge DN25;\n# N5 pressure relief DN25; N6 air relief/spare DN50; N7 air vent DN25;\n# N8 thermometer/spare DN25. Neck/flange sizes are nominal visual proxies.\nN3_drain_neck = cyl(40,260,axis=z,at=(0,-shell_r+80,skirt_h+120))\nN3_drain_flange = pipe(82,40,22) | move(0,-shell_r+80,skirt_h+250)\nN4_pressure_gauge = cyl(12.5,180,axis=x,at=(shell_r+90,0,skirt_h+3100))\nN4_flange = pipe(55,12.5,18) | rot(0,90,0) | move(shell_r+180,0,skirt_h+3100)\nN5_relief_valve_neck = cyl(12.5,190,axis=x,at=(-shell_r-95,0,skirt_h+3650))\nN5_relief_valve_body = sphere(48,segs=24,rings=12) | scale(1,1,1.35) | move(-shell_r-205,0,skirt_h+3650)\nN6_air_relief_neck = cyl(25,190,axis=y,at=(0,shell_r+95,skirt_h+4200))\nN6_air_relief_cap = cyl(48,42,axis=y,at=(0,shell_r+210,skirt_h+4200))\nN7_air_vent_neck = cyl(12.5,220,axis=y,at=(0,-shell_r-110,skirt_h+5000))\nN7_vent_cap = cyl(38,35,axis=y,at=(0,-shell_r-235,skirt_h+5000))\nN8_thermometer_neck = cyl(12.5,170,axis=x,at=(shell_r+85,0,skirt_h+5550))\nN8_thermometer_head = sphere(35,segs=24,rings=12) | move(shell_r+190,0,skirt_h+5550)\n\n# Five temperature sensor bosses T1–T5, DN25, distributed around shell.\nT1_sensor = cyl(12.5,145,axis=x,at=(shell_r+72,0,skirt_h+1800))\nT2_sensor = cyl(12.5,145,axis=y,at=(0,shell_r+72,skirt_h+2600))\nT3_sensor = cyl(12.5,145,axis=x,at=(-shell_r-72,0,skirt_h+3400))\nT4_sensor = cyl(12.5,145,axis=y,at=(0,-shell_r-72,skirt_h+4200))\nT5_sensor = cyl(12.5,145,axis=x,at=(shell_r+72,0,skirt_h+5200))\n\n# M1 manhole DN600: side neck, raised flange and cover.\nM1_manhole_neck = cyl(300,360,axis=x,at=(shell_r+180,0,skirt_h+3000))\nM1_manhole_flange = pipe(430,300,38) | rot(0,90,0) | move(shell_r+365,0,skirt_h+3000)\nM1_manhole_cover = cyl(300,35,axis=x,at=(shell_r+405,0,skirt_h+3000))\nM1_cover_bolts = cyl(14,42,axis=x,at=[(shell_r+430,390*cos(15+30*i),skirt_h+3000+390*sin(15+30*i)) for i in range(12)])\n\n# ---------------- ORIENTATION / LIFTING / EARTHING ----------------\n# Trunnion pairs at 45/225 and 135/315 degrees as labelled on drawing.\ntrunnion_45 = cyl(95,360,axis=x,at=(shell_r+120, shell_r*0.707, skirt_h+2100))\ntrunnion_225 = cyl(95,360,axis=x,at=(-shell_r-120,-shell_r*0.707,skirt_h+2100))\ntrunnion_135 = cyl(95,360,axis=y,at=(-shell_r*0.707,shell_r+120,skirt_h+2100))\ntrunnion_315 = cyl(95,360,axis=y,at=(shell_r*0.707,-shell_r-120,skirt_h+2100))\ntailing_lug = box(220,90,260) | move(-shell_r*0.72,shell_r*0.69,skirt_h+shell_h-120)\nearthing_boss_0 = cyl(32,90,axis=x,at=(shell_r+45,0,skirt_h+150))\nearthing_boss_180 = cyl(32,90,axis=x,at=(-shell_r-45,0,skirt_h+150))\n\n# ---------------- SKIRT STIFFENERS / ACCESSORIES ----------------\n# 24 external skirt stiffener pads are visual indicators, not weld details.\nskirt_stiffeners = box(110,28,420,at=[((skirt_r+10)*cos(15*i),(skirt_r+10)*sin(15*i),skirt_h/2) for i in range(24)])\n# Overall height target marker; current body is intentionally not stretched to\n# 9885 until head, nozzle and support elevations are checked against GA sections.\n";
$("load-vessel").onclick=()=>{$("code").value="# LANSEN TST-ACS — preliminary coordinated vessel assembly\n# Units mm. Dimensions transcribed from supplied drawing excerpts.\n# VERIFY against full PDF before fabrication: shell OD, wall/head thickness,\n# nozzle projections/elevations, flange classes, bolt-circle and support sizing\n# are not legible/fully dimensioned in the supplied orientation screenshot.\n\nunits(\"mm\")\nsmooth(40)\n\n# ---------------- MASTER PARAMETERS ----------------\n# Drawing-derived reference dimensions\nshell_od = 3600                 # PROVISIONAL: confirm from GA drawing\nshell_r = shell_od / 2\nshell_h = 6150                  # straight shell height\noverall_h = 9885                # overall drawing reference\nskirt_od = 4010                 # approximate base/skirt OD\nskirt_r = skirt_od / 2\nskirt_h = 1700                  # PROVISIONAL visual allowance\nbase_t = 32                     # PROVISIONAL\nshell_t = 16                    # PROVISIONAL\nflange_t = 28                   # visual allowance only\nbolt_pcd_r = 1850               # PROVISIONAL; confirm bolt circle\nbolt_d = 36                     # 24 x M36 per drawing note\nbolt_h = 160                    # visual allowance only\n\n# ---------------- PRESSURE VESSEL BODY ----------------\n# Shell, top/bottom closure and circumferential seam bands are separate parts.\nshell = cyl(shell_r, shell_h, z0=skirt_h) | mat(\"SA-240 304\", color=(0.68,0.72,0.76), metallic=0.72, roughness=0.28)\nbottom_head = sphere(shell_r, segs=64, rings=24) | scale(1,1,0.18) | move(0,0,skirt_h)\ntop_head = sphere(shell_r, segs=64, rings=24) | scale(1,1,0.18) | move(0,0,skirt_h+shell_h)\nbottom_seam = torus(shell_r-8, 18, segs=96, rings=12) | move(0,0,skirt_h+35)\ntop_seam = torus(shell_r-8, 18, segs=96, rings=12) | move(0,0,skirt_h+shell_h-35)\n\n# ---------------- SKIRT / BASE / ANCHORAGE ----------------\nskirt = pipe(skirt_r, skirt_r-18, skirt_h) | move(0,0,skirt_h/2)\nbase_ring = pipe(skirt_r+70, skirt_r-70, base_t) | move(0,0,base_t/2)\ntop_skirt_ring = pipe(skirt_r+25, skirt_r-25, 45) | move(0,0,skirt_h-22.5)\nanchor_bolts = cyl(bolt_d/2, bolt_h, at=[(bolt_pcd_r*cos(7.5+15*i),bolt_pcd_r*sin(7.5+15*i),bolt_h/2) for i in range(24)]) | mat(\"Anchor bolt galvanized\", color=(0.55,0.58,0.62), metallic=0.8, roughness=0.25)\nanchor_washers = cyl(58, 12, at=[(bolt_pcd_r*cos(7.5+15*i),bolt_pcd_r*sin(7.5+15*i),bolt_h+6) for i in range(24)])\nanchor_nuts = cyl(31, 32, segs=6, at=[(bolt_pcd_r*cos(7.5+15*i),bolt_pcd_r*sin(7.5+15*i),bolt_h+28) for i in range(24)])\n\n# ---------------- NOZZLE HELPER COMPONENTS ----------------\n# Side nozzle assemblies are shown as external neck + flange + blind face.\n# Coordinates below are orientation placeholders pending nozzle elevation table.\n# Horizontal cylinders use axis=x or axis=y; radial placement is by at=(x,y,z).\n# N1 inlet DN300 at 0 deg; N2 outlet DN300 at 180 deg.\nN1_neck = cyl(150,420,axis=x,at=(shell_r+210,0,skirt_h+900)) | mat(\"SA-312 TP304\",color=(0.68,0.72,0.76),metallic=0.7)\nN1_flange = pipe(235,150,32) | rot(0,90,0) | move(shell_r+420,0,skirt_h+900)\nN1_face = cyl(150,32,axis=x,at=(shell_r+436,0,skirt_h+900))\nN2_neck = cyl(150,420,axis=x,at=(-shell_r-210,0,skirt_h+1200))\nN2_flange = pipe(235,150,32) | rot(0,90,0) | move(-shell_r-420,0,skirt_h+1200)\nN2_face = cyl(150,32,axis=x,at=(-shell_r-436,0,skirt_h+1200))\n\n# N3 drain DN80, bottom-side low point; N4 pressure gauge DN25;\n# N5 pressure relief DN25; N6 air relief/spare DN50; N7 air vent DN25;\n# N8 thermometer/spare DN25. Neck/flange sizes are nominal visual proxies.\nN3_drain_neck = cyl(40,260,axis=z,at=(0,-shell_r+80,skirt_h+120))\nN3_drain_flange = pipe(82,40,22) | move(0,-shell_r+80,skirt_h+250)\nN4_pressure_gauge = cyl(12.5,180,axis=x,at=(shell_r+90,0,skirt_h+3100))\nN4_flange = pipe(55,12.5,18) | rot(0,90,0) | move(shell_r+180,0,skirt_h+3100)\nN5_relief_valve_neck = cyl(12.5,190,axis=x,at=(-shell_r-95,0,skirt_h+3650))\nN5_relief_valve_body = sphere(48,segs=24,rings=12) | scale(1,1,1.35) | move(-shell_r-205,0,skirt_h+3650)\nN6_air_relief_neck = cyl(25,190,axis=y,at=(0,shell_r+95,skirt_h+4200))\nN6_air_relief_cap = cyl(48,42,axis=y,at=(0,shell_r+210,skirt_h+4200))\nN7_air_vent_neck = cyl(12.5,220,axis=y,at=(0,-shell_r-110,skirt_h+5000))\nN7_vent_cap = cyl(38,35,axis=y,at=(0,-shell_r-235,skirt_h+5000))\nN8_thermometer_neck = cyl(12.5,170,axis=x,at=(shell_r+85,0,skirt_h+5550))\nN8_thermometer_head = sphere(35,segs=24,rings=12) | move(shell_r+190,0,skirt_h+5550)\n\n# Five temperature sensor bosses T1–T5, DN25, distributed around shell.\nT1_sensor = cyl(12.5,145,axis=x,at=(shell_r+72,0,skirt_h+1800))\nT2_sensor = cyl(12.5,145,axis=y,at=(0,shell_r+72,skirt_h+2600))\nT3_sensor = cyl(12.5,145,axis=x,at=(-shell_r-72,0,skirt_h+3400))\nT4_sensor = cyl(12.5,145,axis=y,at=(0,-shell_r-72,skirt_h+4200))\nT5_sensor = cyl(12.5,145,axis=x,at=(shell_r+72,0,skirt_h+5200))\n\n# M1 manhole DN600: side neck, raised flange and cover.\nM1_manhole_neck = cyl(300,360,axis=x,at=(shell_r+180,0,skirt_h+3000))\nM1_manhole_flange = pipe(430,300,38) | rot(0,90,0) | move(shell_r+365,0,skirt_h+3000)\nM1_manhole_cover = cyl(300,35,axis=x,at=(shell_r+405,0,skirt_h+3000))\nM1_cover_bolts = cyl(14,42,axis=x,at=[(shell_r+430,390*cos(15+30*i),skirt_h+3000+390*sin(15+30*i)) for i in range(12)])\n\n# ---------------- ORIENTATION / LIFTING / EARTHING ----------------\n# Trunnion pairs at 45/225 and 135/315 degrees as labelled on drawing.\ntrunnion_45 = cyl(95,360,axis=x,at=(shell_r+120, shell_r*0.707, skirt_h+2100))\ntrunnion_225 = cyl(95,360,axis=x,at=(-shell_r-120,-shell_r*0.707,skirt_h+2100))\ntrunnion_135 = cyl(95,360,axis=y,at=(-shell_r*0.707,shell_r+120,skirt_h+2100))\ntrunnion_315 = cyl(95,360,axis=y,at=(shell_r*0.707,-shell_r-120,skirt_h+2100))\ntailing_lug = box(220,90,260) | move(-shell_r*0.72,shell_r*0.69,skirt_h+shell_h-120)\nearthing_boss_0 = cyl(32,90,axis=x,at=(shell_r+45,0,skirt_h+150))\nearthing_boss_180 = cyl(32,90,axis=x,at=(-shell_r-45,0,skirt_h+150))\n\n# ---------------- SKIRT STIFFENERS / ACCESSORIES ----------------\n# 24 external skirt stiffener pads are visual indicators, not weld details.\nskirt_stiffeners = box(110,28,420,at=[((skirt_r+10)*cos(15*i),(skirt_r+10)*sin(15*i),skirt_h/2) for i in range(24)])\n# Overall height target marker; current body is intentionally not stretched to\n# 9885 until head, nozzle and support elevations are checked against GA sections.\n";setStatus("Template LANSEN TST-ACS dimuat. Periksa parameter provisional sebelum ekspor.");};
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
