export interface EditorTile {
  id: number;
  slug: string;
  area: string;
  province: string;
  impassable: boolean;
  pixels: number;
  cx: number;
  cy: number;
  neighbors: number[];
}

export function renderInteractiveMapHtml(
  w: number,
  h: number,
  tiles: EditorTile[],
  gridDeflateB64: string,
  blueprintJson: string,
): string {
  const tilesJson = JSON.stringify(tiles);
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<title>Reclamation Day — North America Map Studio</title>
<style>
  *{box-sizing:border-box}
  body{margin:0;display:flex;height:100vh;overflow:hidden;background:#0b110d;color:#d6ffd6;font:12px/1.35 monospace}
  #stage{position:relative;flex:1;overflow:hidden;background:#0d1410;cursor:grab}
  #stage.paint{cursor:crosshair}
  #stage.panning{cursor:grabbing}
  canvas{position:absolute;top:0;left:0;image-rendering:pixelated}
  #toolbar{position:absolute;top:10px;left:10px;display:flex;gap:6px;flex-wrap:wrap;z-index:5;background:#0b140ee8;border:1px solid #3eb857;padding:6px 8px;border-radius:4px}
  button{background:#15311d;color:#d6ffd6;border:1px solid #3eb857;padding:4px 8px;cursor:pointer;font:12px monospace;border-radius:3px}
  button.active{background:#2d8b46;color:#fff;font-weight:bold}
  button.warn{background:#5a1948;border-color:#ff66cc;color:#ffd6f5}
  button:hover{filter:brightness(1.18)}
  #side{width:340px;background:#0c140f;border-left:1px solid #3eb857;display:flex;flex-direction:column;overflow:hidden}
  .sec{padding:9px 10px;border-bottom:1px solid #1f472a}
  .sec h3{margin:0 0 6px;font-size:12px;color:#ffe680;text-transform:uppercase}
  #brushes{flex:1;overflow-y:auto;padding:8px 10px}
  .brush{display:flex;align-items:center;gap:6px;padding:4px 6px;border:1px solid transparent;cursor:pointer;border-radius:3px;margin-bottom:2px}
  .brush.sel{border-color:#ffe680;background:#183020}
  .swatch{width:14px;height:14px;border:1px solid #000;flex-shrink:0}
  input,select{background:#09100b;color:#d6ffd6;border:1px solid #357d44;padding:3px 5px;font:12px monospace;width:100%;margin-bottom:4px}
  .row{display:flex;gap:4px;align-items:center}
  .muted{color:#86b88e;font-size:11px}
  #renameList{max-height:70px;overflow-y:auto;margin-top:4px;font-size:11px}
  .rchip{display:inline-block;background:#48143a;border:1px solid #e85ec0;color:#ffd6f5;padding:1px 5px;margin:2px;cursor:pointer;border-radius:2px}
</style>
</head>
<body>
<div id="stage">
  <canvas id="c"></canvas>
  <div id="toolbar">
    <button id="mPan" class="active" onclick="setMode('pan')">Pan / Inspect</button>
    <button id="mPaint" onclick="setMode('paint')">Paint Tiles</button>
    <button onclick="zoomAt(1.3)">+</button>
    <button onclick="zoomAt(1/1.3)">-</button>
    <button onclick="focusAppalachia()">Focus Appalachia</button>
    <button onclick="fitContinent()">Fit North America</button>
    <span id="zoomLbl" class="muted" style="align-self:center;margin-left:4px">100%</span>
  </div>
</div>
<div id="side">
  <div class="sec" id="inspector"><h3>Tile Inspector</h3><div class="muted">Loading North America tile grid...</div></div>
  <div class="sec" id="renameBox"><h3>Flagged For Rename (0)</h3><div id="renameList" class="muted">None flagged.</div></div>
  <div class="sec">
    <h3>Faction Brushes</h3>
    <div class="row" style="margin-bottom:6px">
      <button onclick="toggleNew()">+ New Faction</button>
      <button onclick="exportJson(true)">Download JSON</button>
      <button onclick="exportJson(false)">Copy JSON</button>
    </div>
    <div id="newForm" style="display:none;margin-bottom:6px;padding:6px;background:#09110c;border:1px solid #2b6638">
      <div class="row"><input id="nfTag" placeholder="TAG (3 caps)" maxlength="3" style="width:90px"><input id="nfColor" type="color" value="#46aa64" style="width:46px;height:24px;padding:0"></div>
      <input id="nfName" placeholder="Faction Display Name">
      <div class="row">
        <select id="nfGov"><option value="republic">Provisional Gov</option><option value="tribe">Raider Gang</option><option value="monarchy">Autocracy</option><option value="theocracy">Wasteland Cult</option></select>
        <button onclick="createFaction()">Add</button>
      </div>
    </div>
  </div>
  <div id="brushes"></div>
</div>
<script>
const W=${w}, H=${h}, tiles=${tilesJson}, bp=${blueprintJson};
if(!Array.isArray(bp.needsRename)) bp.needsRename=[];
const tileByIdx=tiles, bySlug=new Map(tiles.map((t,i)=>[t.slug,i+1])), byId=new Map(tiles.map(t=>[t.id,t]));
let grid=new Uint16Array(W*H), mode='pan', brush='NONE', selectedIdx=0, scale=2.2, tx=0, ty=0, dragging=false, painting=false, moved=false, lx=0, ly=0;
const stage=document.getElementById('stage'), c=document.getElementById('c'), ctx=c.getContext('2d');
const off=document.createElement('canvas'); off.width=W; off.height=H; const octx=off.getContext('2d');
const img=octx.createImageData(W,H);

async function inflateGrid(){
  const raw=Uint8Array.from(atob('${gridDeflateB64}'),ch=>ch.charCodeAt(0));
  const ds=new DecompressionStream('deflate');
  const ab=await new Response(new Blob([raw]).stream().pipeThrough(ds)).arrayBuffer();
  grid=new Uint16Array(ab);
  renderBrushes(); renderRenameBox(); focusAppalachia(); recolorRaster(); draw();
  document.getElementById('inspector').innerHTML='<h3>Tile Inspector</h3><div class="muted">Click any North America tile to inspect, rename, flag, or paint.</div>';
}
function ownerMap(){ const m=new Map(); for(const t of bp.tags) for(const s of (t.locations||[])) m.set(s,t); return m; }
function recolorRaster(){
  const om=ownerMap(), rn=new Set(bp.needsRename), d=img.data;
  for(let y=0;y<H;y++){
    for(let x=0;x<W;x++){
      const gi=y*W+x, tidx=grid[gi], p=gi*4;
      if(!tidx){ d[p]=20;d[p+1]=28;d[p+2]=36;d[p+3]=255;continue; }
      const border=(x+1<W&&grid[gi+1]!==tidx)||(y+1<H&&grid[gi+W]!==tidx);
      if(border){ d[p]=18;d[p+1]=20;d[p+2]=18;d[p+3]=255;continue; }
      const tile=tileByIdx[tidx-1], o=om.get(tile.slug);
      if(tidx===selectedIdx){ d[p]=255;d[p+1]=240;d[p+2]=120;d[p+3]=255;continue; }
      if(rn.has(tile.slug)){ d[p]=215;d[p+1]=74;d[p+2]=176;d[p+3]=255;continue; }
      if(tile.impassable){ d[p]=76;d[p+1]=66;d[p+2]=58;d[p+3]=255; }
      else if(o){ d[p]=o.color[0];d[p+1]=o.color[1];d[p+2]=o.color[2];d[p+3]=255; }
      else{ d[p]=140;d[p+1]=146;d[p+2]=138;d[p+3]=255; }
    }
  }
  octx.putImageData(img,0,0);
}
function draw(){
  c.width=stage.clientWidth; c.height=stage.clientHeight;
  ctx.fillStyle='#0d1410'; ctx.fillRect(0,0,c.width,c.height);
  ctx.save(); ctx.translate(tx,ty); ctx.scale(scale,scale);
  ctx.imageSmoothingEnabled=false; ctx.drawImage(off,0,0); ctx.restore();
  const om=ownerMap(), rn=new Set(bp.needsRename), minPx=scale>=3.5?14:scale>=1.8?45:scale>=0.9?120:320;
  ctx.textAlign='center';
  for(const t of tiles){
    if(t.pixels<minPx&&!om.has(t.slug)&&!rn.has(t.slug)) continue;
    const sx=t.cx*scale+tx, sy=t.cy*scale+ty;
    if(sx<-80||sy<-60||sx>c.width+80||sy>c.height+60) continue;
    const o=om.get(t.slug), lbl=bp.locationNames[t.slug]||t.slug;
    ctx.font='bold 10px monospace'; ctx.fillStyle='#000'; ctx.fillText(t.id,sx+1,sy-3); ctx.fillStyle='#fff'; ctx.fillText(t.id,sx,sy-4);
    if(rn.has(t.slug)){ ctx.fillStyle='#ffd1f4'; ctx.fillText('[RENAME]',sx,sy+7); }
    else if(o){ ctx.fillStyle='#ffe875'; ctx.fillText('['+o.tag+']',sx,sy+7); }
    if(scale>=1.1||o||rn.has(t.slug)){ ctx.font='9px monospace'; ctx.fillStyle='#d6ffd6'; ctx.fillText(lbl,sx,sy+((o||rn.has(t.slug))?17:7)); }
  }
  document.getElementById('zoomLbl').textContent=Math.round(scale*100)+'%';
}
function setMode(m){ mode=m; document.getElementById('mPan').className=m==='pan'?'active':''; document.getElementById('mPaint').className=m==='paint'?'active':''; stage.className=m==='paint'?'paint':''; }
function zoomAt(f, cx=stage.clientWidth/2, cy=stage.clientHeight/2){ const ns=Math.max(0.25,Math.min(12,scale*f)), ratio=ns/scale; tx=cx-(cx-tx)*ratio; ty=cy-(cy-ty)*ratio; scale=ns; draw(); }
function focusAppalachia(){ scale=2.2; tx=stage.clientWidth/2-1910*scale; ty=stage.clientHeight/2-925*scale; draw(); }
function fitContinent(){ scale=Math.min(stage.clientWidth/W, stage.clientHeight/H)*0.96; tx=(stage.clientWidth-W*scale)/2; ty=(stage.clientHeight-H*scale)/2; draw(); }
function paintTile(tidx){
  if(!tidx) return;
  const tile=tileByIdx[tidx-1];
  if(tile.impassable&&brush!=='NONE'){ alert('Impassable mountain tile ('+tile.slug+') cannot be assigned to a country.'); return; }
  for(const t of bp.tags){ if(t.locations){ t.locations=t.locations.filter(s=>s!==tile.slug); if(t.capital===tile.slug) t.capital=t.locations[0]||''; } }
  if(brush!=='NONE'){ const tgt=bp.tags.find(t=>t.tag===brush); if(tgt){ if(!tgt.locations) tgt.locations=[]; tgt.locations.push(tile.slug); if(!tgt.capital) tgt.capital=tile.slug; } }
  renderBrushes(); recolorRaster(); draw(); inspectTile(tidx);
}
function toggleRenameFlag(slug){
  const idx=bp.needsRename.indexOf(slug);
  if(idx>=0) bp.needsRename.splice(idx,1); else bp.needsRename.push(slug);
  renderRenameBox(); recolorRaster(); draw(); if(selectedIdx) inspectTile(selectedIdx);
}
function renderRenameBox(){
  const box=document.getElementById('renameBox');
  box.querySelector('h3').textContent='Flagged For Rename ('+bp.needsRename.length+')';
  document.getElementById('renameList').innerHTML=bp.needsRename.length?bp.needsRename.map(s=>'<span class="rchip" onclick="jumpSlug(\\''+s+'\\')">'+s+'</span>').join(''):'<span class="muted">None flagged.</span>';
}
function jumpSlug(slug){ const tidx=bySlug.get(slug); if(!tidx) return; const t=tileByIdx[tidx-1]; scale=Math.max(scale,2.4); tx=stage.clientWidth/2-t.cx*scale; ty=stage.clientHeight/2-t.cy*scale; inspectTile(tidx); }
function inspectTile(tidx){
  selectedIdx=tidx;
  const t=tileByIdx[tidx-1], o=ownerMap().get(t.slug), lbl=bp.locationNames[t.slug]||t.slug, flagged=bp.needsRename.includes(t.slug);
  const opts='<option value="">Unowned</option>'+bp.tags.filter(x=>x.type!=='building').map(x=>'<option value="'+x.tag+'"'+(o&&o.tag===x.tag?' selected':'')+'>['+x.tag+'] '+x.name+'</option>').join('');
  document.getElementById('inspector').innerHTML='<h3>ID '+t.id+' ('+t.slug+')</h3><div class="muted">'+t.area+' / '+t.province+(t.impassable?' [IMPASSABLE]':'')+'</div>'+
    '<div class="row"><input id="locNameIn" value="'+lbl.replace(/"/g,'&quot;')+'" onchange="renameLoc(\\''+t.slug+'\\',this.value)"><button class="'+(flagged?'warn':'')+'" onclick="toggleRenameFlag(\\''+t.slug+'\\')">'+(flagged?'Unflag Rename':'Needs Rename')+'</button></div>'+
    '<div class="row"><select onchange="assignTag('+tidx+',this.value)">'+opts+'</select>'+(o?'<button onclick="setCap(\\''+o.tag+'\\',\\''+t.slug+'\\')">Capital</button>':'')+'</div>'+
    '<div class="muted">Neighbors: '+t.neighbors.slice(0,8).map(n=>n+' '+(byId.get(n)?.slug||'')).join(', ')+'</div>';
  recolorRaster(); draw();
}
function renameLoc(slug, val){ if(val.trim()) bp.locationNames[slug]=val.trim(); draw(); }
function assignTag(tidx, tag){ const old=brush; brush=tag||'NONE'; paintTile(tidx); brush=old; renderBrushes(); }
function setCap(tag, slug){ const t=bp.tags.find(x=>x.tag===tag); if(t) t.capital=slug; inspectTile(selectedIdx); }
function renderBrushes(){
  const items=[{tag:'NONE',name:'Unowned (Eraser)',color:[140,146,138],count:0},...bp.tags.filter(t=>t.type!=='building').map(t=>({...t,count:(t.locations||[]).length}))];
  document.getElementById('brushes').innerHTML=items.map(t=>'<div class="brush'+(brush===t.tag?' sel':'')+'" onclick="brush=\\''+t.tag+'\\';renderBrushes()"><div class="swatch" style="background:rgb('+t.color.join(',')+')"></div><span><b>'+(t.tag==='NONE'?'---':t.tag)+'</b> '+t.name+'</span><span class="muted" style="margin-left:auto">'+t.count+'</span></div>').join('');
}
function toggleNew(){ const f=document.getElementById('newForm'); f.style.display=f.style.display==='none'?'block':'none'; }
function createFaction(){
  const tag=document.getElementById('nfTag').value.trim().toUpperCase(), name=document.getElementById('nfName').value.trim(), hex=document.getElementById('nfColor').value, gov=document.getElementById('nfGov').value;
  if(!/^[A-Z]{3}$/.test(tag)||!name){ alert('Enter 3 uppercase letters and a name.'); return; }
  if(bp.tags.some(t=>t.tag===tag)){ alert('Tag already exists!'); return; }
  bp.tags.push({tag,name,color:[parseInt(hex.slice(1,3),16),parseInt(hex.slice(3,5),16),parseInt(hex.slice(5,7),16)],color2:[220,220,220],culture:'fo_appalachian',religion:'fo_survivalist',difficulty:3,type:'settled',techLevel:2,include:gov==='tribe'?'american_east_coast_tribe':'catholic_republic_no_coast',govType:gov,rank:'rank_county',capital:'',locations:[],popScale:1.0});
  brush=tag; toggleNew(); setMode('paint'); renderBrushes();
}
function exportJson(dl){
  const txt=JSON.stringify(bp,null,2)+'\\n';
  if(dl){ const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([txt],{type:'application/json'})); a.download='map-blueprint.json'; a.click(); }
  else navigator.clipboard.writeText(txt).then(()=>alert('Copied map-blueprint.json to clipboard!'));
}
function tileAt(ev){ const r=c.getBoundingClientRect(), mx=Math.floor((ev.clientX-r.left-tx)/scale), my=Math.floor((ev.clientY-r.top-ty)/scale); return (mx<0||my<0||mx>=W||my>=H)?0:grid[my*W+mx]; }
stage.addEventListener('mousedown',e=>{ lx=e.clientX;ly=e.clientY;moved=false; if(mode==='paint'&&e.button===0&&!e.shiftKey){ painting=true; paintTile(tileAt(e)); } else { dragging=true; stage.classList.add('panning'); } });
window.addEventListener('mousemove',e=>{ if(dragging){ moved=true; tx+=e.clientX-lx; ty+=e.clientY-ly; lx=e.clientX; ly=e.clientY; draw(); } else if(painting) paintTile(tileAt(e)); });
window.addEventListener('mouseup',e=>{ if(dragging&&!moved&&e.target===c){ const t=tileAt(e); if(t) inspectTile(t); } dragging=false; painting=false; stage.classList.remove('panning'); });
stage.addEventListener('wheel',e=>{ e.preventDefault(); const r=c.getBoundingClientRect(); zoomAt(e.deltaY<0?1.15:1/1.15, e.clientX-r.left, e.clientY-r.top); },{passive:false});
window.addEventListener('resize',draw);
inflateGrid();
</script>
</body>
</html>`;
}
