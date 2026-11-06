// Reproducible, original spacecraft assets. Run: node scripts/build-space-assets.mjs
import fs from 'node:fs/promises';
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import sharp from 'sharp';

globalThis.FileReader = class {
  readAsArrayBuffer(blob) { blob.arrayBuffer().then(value => { this.result = value; this.onloadend?.(); }); }
  readAsDataURL(blob) { blob.arrayBuffer().then(value => { this.result = `data:${blob.type};base64,${Buffer.from(value).toString('base64')}`; this.onloadend?.(); }); }
};

const palette = {
  ceramic: ['#e6e9ec', 0.12, 0.58], paint: ['#8a9198', 0.2, 0.5],
  titanium: ['#6c7580', 0.9, 0.33], graphite: ['#20272b', 0.4, 0.66],
  foil: ['#ad8649', 0.88, 0.48], glass: ['#0b1c28', 0.6, 0.12],
  silver: ['#b2b7b4', 0.92, 0.27], light: ['#b4dded', 0, 0.3],
};
const materials = Object.fromEntries(Object.entries(palette).map(([name, [color, metalness, roughness]]) => {
  const material = new T.MeshStandardMaterial({color, metalness, roughness});
  material.name = name;
  if (name === 'light') { material.emissive.set('#b4dded'); material.emissiveIntensity = 2.4; }
  if (name === 'glass') { material.emissive.set('#ffd9a8'); material.emissiveIntensity = 0.18; }
  return [name, material];
}));
const q = new T.Quaternion(), v = new T.Vector3(), unit = new T.Vector3(1, 1, 1);
// World-scale box projection so tiling textures keep one physical size across every part.
function projectUv(g) {
  const pos = g.attributes.position, nor = g.attributes.normal, uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), nx = Math.abs(nor.getX(i)), ny = Math.abs(nor.getY(i)), nz = Math.abs(nor.getZ(i));
    if (nx >= ny && nx >= nz) { uv[i * 2] = z; uv[i * 2 + 1] = y; }
    else if (ny >= nz) { uv[i * 2] = x; uv[i * 2 + 1] = z; }
    else { uv[i * 2] = x; uv[i * 2 + 1] = y; }
  }
  g.setAttribute('uv', new T.BufferAttribute(uv, 2));
}
function assembly(name) {
  const group = new T.Group(); group.name = name;
  const parts = new Map();
  const add = (geometry, material, position = [0,0,0], rotation = [0,0,0]) => {
    q.setFromEuler(new T.Euler(...rotation)); v.set(...position);
    geometry.applyMatrix4(new T.Matrix4().compose(v, q, unit));
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    if (g !== geometry) geometry.dispose();
    projectUv(g);
    if (!parts.has(material)) parts.set(material, []);
    parts.get(material).push(g);
  };
  const box = (size, pos, material='ceramic', radius=0.015, rot=[0,0,0]) =>
    add(radius ? new RoundedBoxGeometry(...size, 1, Math.min(radius, ...size.map(n=>n/4))) : new T.BoxGeometry(...size), material, pos, rot);
  const cyl = (top, bottom, length, pos, material='titanium', rotation=[Math.PI/2,0,0], segments=16) =>
    add(new T.CylinderGeometry(top,bottom,length,segments), material,pos,rotation);
  const rod = (from, to, radius, material='titanium') => {
    const a = new T.Vector3(...from), b = new T.Vector3(...to), d=b.clone().sub(a);
    const rot = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0), d.clone().normalize()));
    cyl(radius,radius,d.length(),a.add(b).multiplyScalar(.5).toArray(),material,[rot.x,rot.y,rot.z],6);
  };
  const finish = () => {
    for (const [name, chunks] of parts) {
      const merged = mergeVertices(mergeGeometries(chunks)); chunks.forEach(g=>g.dispose());
      const mesh = new T.Mesh(merged, materials[name]); mesh.name = `${group.name}-${name}`;
      mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);
    }
    return group;
  };
  return {group,add,box,cyl,rod,finish};
}

function endurance() {
  const root = new T.Group();root.name='Endurance';
  const a=assembly('rotating-ring');
  a.add(new T.TorusGeometry(2.35,.075,8,96),'titanium');
  for (let i=0;i<12;i++) {
    const angle=i*Math.PI/6, c=Math.cos(angle),s=Math.sin(angle);
    const pos=(x,y,z)=>[c*(2.35+x)-s*y,s*(2.35+x)+c*y,z];
    const box=(size,x,y,z,mat='ceramic',r=.015)=>a.box(size,pos(x,y,z),mat,r,[0,0,angle]);
    box([.66,.88,1.02],0,0,0,'graphite',.06);
    box([.69,.76,.86],.015,0,.06,'ceramic',.045);
    box([.51,.65,.055],.015,0,.525,'paint');
    box([.39,.38,.02],.015,.10,.562,'graphite',.005);
    box([.34,.3,.012],.015,.10,.577,'glass',.002);
    box([.48,.1,.015],.015,-.21,.565,'foil');
    for(const side of [-1,1]) {
      box([.065,.82,1.06],0,side*.36,0,'titanium',.006);
      box([.018,.014,.9],.365,side*.22,.04,'graphite',0);
      for(let k=0;k<5;k++) box([.015,.42,.024],.369,0,-.25+k*.115,'graphite',0);
      a.rod(pos(-.3,side*.40,-.4),pos(.3,side*.4,.4),.022);
    }
    // Radiator ribs, exposed equipment, fasteners and thermal blanket.
    box([.5,.57,.03],0,0,-.537,'foil');
    for(let k=0;k<7;k++) box([.048,.61,.025],-.2+k*.067,0,-.56,'titanium',0);
    for(const x of [-.23,.23]) for(const y of [-.3,.3]) a.cyl(.017,.017,.013,pos(x,y,.563),'silver');
    box([.085,.025,.015],-.2,.255,.58,'light',.002);
    const engine = i%3===0;
    if(engine){a.cyl(.15,.23,.27,pos(0,0,-.7),'graphite');a.cyl(.13,.19,.07,pos(0,0,-.87),'silver');a.cyl(.115,.115,.075,pos(0,0,-.9),'graphite');}
  }
  for(let i=0;i<4;i++) {
    const angle=i*Math.PI/2,c=Math.cos(angle),s=Math.sin(angle),p=(r,y,z)=>[c*r-s*y,s*r+c*y,z];
    for(const side of [-1,1]) a.rod(p(.3,side*.1,0),p(2.05,side*.16,0),.047);
    for(let n=0;n<5;n++){const r=.45+n*.31;a.rod(p(r,-.12,-.02),p(r+.3,.12,.02),.019);}
  }
  root.add(a.finish());
  const b=assembly('docking-hub');
  b.cyl(.31,.31,1.8,[0,0,0],'ceramic');
  for(const z of [-.8,-.4,.4,.8]) b.add(new T.TorusGeometry(.32,.026,8,32),'titanium',[0,0,z]);
  b.cyl(.24,.24,.22,[0,0,1.0],'graphite');
  b.add(new T.TorusGeometry(.22,.035,8,32),'silver',[0,0,1.13]);
  for(const side of [-1,1]) {b.box([.2,.2,.68],[side*.38,0,.12],'foil');b.rod([side*.24,0,.5],[side*.65,.0,.7],.018);}
  b.rod([0,.2,.2],[0,1.02,.2],.014);b.box([.32,.1,.02],[0,1.02,.2],'titanium');
  root.add(b.finish()); return root;
}

function ranger() {
  const a=assembly('Ranger');
  const shape=new T.Shape();shape.moveTo(-.22,-1.9);shape.lineTo(-.58,-1.35);shape.lineTo(-1.2,.7);shape.lineTo(-1.07,1.36);shape.lineTo(1.07,1.36);shape.lineTo(1.2,.7);shape.lineTo(.58,-1.35);shape.lineTo(.22,-1.9);shape.closePath();
  const hull=new T.ExtrudeGeometry(shape,{depth:.29,bevelEnabled:true,bevelThickness:.065,bevelSize:.045,bevelSegments:2,steps:1});hull.rotateX(-Math.PI/2);a.add(hull,'ceramic');
  const belly=hull.clone();belly.scale(.99,.6,.99);belly.translate(0,-.17,0);a.add(belly,'graphite');
  a.box([.68,.24,1.06],[0,.43,-.75],'graphite',.065,[-.09,0,0]);
  a.box([.3,.02,.5],[0,.535,-.9],'light',.004,[-.11,0,0]); // cabin light behind the windows
  a.box([.14,.05,.42],[0,-.2,.9],'graphite',.01); a.box([.18,.03,.5],[0,-.245,-.6],'graphite',.01); // landing skids
  for(const side of [-1,1]) {
    for(const z of [-1.55,.95]) a.cyl(.018,.026,.05,[side*.78,.2,z],'silver',[0,0,side*Math.PI/2],8); // RCS thrusters
    a.cyl(.09,.09,.06,[side*.75,.29,1.505],'light'); // engine core glow
    a.box([.29,.025,.56],[side*.165,.56,-.93],'glass',.02,[-.11,0,0]);
    a.box([.24,.02,.26],[side*.15,.525,-.48],'glass',.015,[.13,0,0]);
    a.box([.34,.28,.91],[side*.75,.29,.83],'paint',.05);
    a.cyl(.14,.19,.23,[side*.75,.29,1.35],'titanium');a.cyl(.12,.15,.12,[side*.75,.29,1.49],'graphite');
    a.add(new T.TorusGeometry(.142,.012,6,20),'silver',[side*.75,.29,1.55]);
    a.box([.024,.04,2.2],[side*.6,.34,-.12],'titanium',.002,[0,side*-.18,0]);
    a.box([.26,.018,.67],[side*.52,.365,.52],'foil',.005);
    for(let i=0;i<9;i++) a.box([.29,.014,.017],[side*.75,.448,.53+i*.07],'graphite',0);
    for(let i=0;i<7;i++) a.box([.2,.008,.013],[side*(.45+i*.072),.34,-.15+i*.16],'paint',0);
    for(let i=0;i<4;i++) a.cyl(.009,.009,.018,[side*.38,.344,-.9+i*.47],'titanium',[0,0,0],6);
    a.box([.045,.025,.12],[side*1.12,.30,.65],'light',.004);
    a.box([.035,.10,.65],[side*.98,.35,.94],'titanium',.002,[0,side*.08,0]);
  }
  a.box([.48,.11,.6],[0,.34,.73],'paint');
  a.box([.36,.06,.35],[0,.39,.66],'ceramic');
  a.box([.28,.16,.02],[0,.16,1.43],'graphite');
  for(let i=0;i<6;i++) a.box([.29,.012,.018],[0,.404,-.03+i*.08],'titanium',0);
  return a.finish();
}

function tars() {
  const root=new T.Group();root.name='TARS';
  for(let i=0;i<4;i++) {
    const a=assembly(`limb-${i}`);a.group.position.x=(i-1.5)*.225;
    a.box([.214,1.2,.29],[0,0,0],'silver',.012);
    a.box([.184,1.04,.011],[0,-.008,.15],'titanium',.003);
    a.box([.18,.15,.016],[0,.48,.16],'graphite',.003);
    for(const y of [-.4,-.16,.13,.37]) a.box([.19,.005,.007],[0,y,.16],'graphite',0);
    for(const side of [-1,1]) for(const y of [-.53,.54]) a.cyl(.007,.007,.005,[side*.079,y,.158],'graphite',undefined,6);
    a.cyl(.065,.065,.018,[.112,.18,0],'graphite',[0,0,Math.PI/2]);
    a.cyl(.038,.038,.023,[.12,.18,0],'titanium',[0,0,Math.PI/2]);
    a.box([.184,.075,.021],[0,-.55,.15],'graphite',.003);
    for(let n=0;n<6;n++) a.box([.14,.006,.007],[0,-.527-n*.009,.165],'titanium',0);
    root.add(a.finish());
  }
  return root;
}

async function exportModel(name, model) {
  const data=await new GLTFExporter().parseAsync(model,{binary:true});
  await fs.writeFile(`public/models/${name}.glb`,Buffer.from(data));
  let triangles=0;model.traverse(o=>{if(o.isMesh)triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3});
  console.log(`${name}: ${Math.round(data.byteLength/1024)} KB, ${triangles} triangles`);
}

const SATURN_SOURCE='scripts/.cache/saturn-nasa.glb';
const SATURN_URL='https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/s/Saturn_1_120536.glb';
async function loadSaturnSource() {
  try { return await fs.readFile(SATURN_SOURCE); } catch {}
  console.log(`downloading NASA Saturn source from ${SATURN_URL}`);
  const res=await fetch(SATURN_URL); if(!res.ok) throw new Error(`Saturn download failed: ${res.status}`);
  const buf=Buffer.from(await res.arrayBuffer());
  await fs.mkdir('scripts/.cache',{recursive:true}); await fs.writeFile(SATURN_SOURCE,buf); return buf;
}
async function saturn() {
  const b=await loadSaturnSource();
  const len=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+len)),start=28+len;
  for(const [suffix,width] of [['',2048],['-mobile',1024]]) {
    const json=structuredClone(j), buffers=[];let offset=0;
    for(let i=0;i<json.bufferViews.length;i++) {
      const view=json.bufferViews[i],im=json.images?.find(x=>x.bufferView===i);
      let chunk=b.subarray(start+(view.byteOffset??0),start+(view.byteOffset??0)+view.byteLength);
      if(im){if(im.name.includes('diff')){chunk=await sharp(chunk).resize({width}).removeAlpha().jpeg({quality:88}).toBuffer();im.mimeType='image/jpeg';}
        else chunk=await sharp(chunk).resize({width}).png({compressionLevel:9}).toBuffer();}
      view.byteOffset=offset;view.byteLength=chunk.length;buffers.push(chunk);
      const padding=(4-chunk.length%4)%4;if(padding)buffers.push(Buffer.alloc(padding));offset+=chunk.length+padding;
    }
    json.buffers[0].byteLength=offset;
    const js=Buffer.from(JSON.stringify(json)),jp=Buffer.concat([js,Buffer.alloc((4-js.length%4)%4,32)]),bin=Buffer.concat(buffers);
    const header=Buffer.alloc(20);header.writeUInt32LE(0x46546c67,0);header.writeUInt32LE(2,4);header.writeUInt32LE(28+jp.length+bin.length,8);header.writeUInt32LE(jp.length,12);header.writeUInt32LE(0x4e4f534a,16);
    const bh=Buffer.alloc(8);bh.writeUInt32LE(bin.length,0);bh.writeUInt32LE(0x004e4942,4);
    const out=Buffer.concat([header,jp,bh,bin]);await fs.writeFile(`public/models/saturn${suffix}.glb`,out);console.log(`saturn${suffix}: ${Math.round(out.length/1024)} KB`);
  }
}

await fs.mkdir('public/models',{recursive:true});
await exportModel('endurance',endurance());await exportModel('ranger',ranger());await exportModel('tars',tars());
await saturn();

// CC0 surface textures from ambientCG (see public/models/ASSET_CREDITS.md), resized for the web.
const TEXTURES = { plates: 'MetalPlates009', rivets: 'MetalPlates001', brushed: 'Metal009', dark: 'MetalPlates007' };
async function textures() {
  await fs.mkdir('public/textures', { recursive: true });
  const { execSync } = await import('node:child_process');
  for (const [name, id] of Object.entries(TEXTURES)) {
    const dir = `scripts/.cache/textures/${id}`;
    try { await fs.access(`${dir}/${id}_1K-JPG_Color.jpg`); } catch {
      const res = await fetch(`https://ambientcg.com/get?file=${id}_1K-JPG.zip`);
      if (!res.ok) throw new Error(`texture ${id}: ${res.status}`);
      await fs.mkdir(dir, { recursive: true });
      await fs.writeFile(`${dir}.zip`, Buffer.from(await res.arrayBuffer()));
      execSync(`unzip -oq ${dir}.zip -d ${dir}`);
    }
    for (const [suffix, out, size, quality] of [['Color', 'color', 1024, 82], ['NormalGL', 'normal', 1024, 90], ['Roughness', 'roughness', 512, 80]]) {
      const buf = await sharp(`${dir}/${id}_1K-JPG_${suffix}.jpg`).resize({ width: size }).jpeg({ quality }).toBuffer();
      await fs.writeFile(`public/textures/${name}-${out}.jpg`, buf);
    }
    console.log(`textures ${name} <- ${id}`);
  }
}
await textures();
