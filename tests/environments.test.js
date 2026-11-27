import assert from 'node:assert/strict';
import test from 'node:test';
import { environmentCatalog, focusModes, graphicQuality } from '../src/data/environmentCatalog.js';
import { setGeometry } from '../src/environment/scenes/sceneGeometry.js';
import { createEnvironmentManager } from '../src/environment/environmentManager.js';
import { sceneCamera } from '../src/renderer/sceneCamera.js';
import { cameraViews,defaultFov } from '../src/features/camera/cameraPresets.js';
import { focusDepth } from '../src/renderer/postprocessing/depthOfField.js';
import { transform } from '../src/renderer/transforms.js';
import { readViewPreferences,saveViewPreferences } from '../src/features/customization/viewPreferences.js';

test('os cenários têm geometria finita, iluminação própria e piso', async () => {
  const profiles = new Set();
  assert.deepEqual(Object.keys(environmentCatalog),['cinematic','warehouse']);
  for(const [id,{load}] of Object.entries(environmentCatalog)) {
    const {default:profile}=await load();
    const geometry=setGeometry(profile.build);
    assert.ok(geometry.length>0,id);
    assert.ok(geometry.every(part=>transform(part).every(Number.isFinite)),id);
    assert.ok(profile.ambient>0 && profile.light>0 && profile.exposure>0,id);
    assert.ok(profile.lobes.length>=2,id);
    profiles.add(JSON.stringify([profile.tint,profile.key,profile.exposure]));
  }
  assert.equal(profiles.size,2);
  assert.ok(graphicQuality.low.pixels<graphicQuality.balanced.pixels);
  assert.ok(graphicQuality.balanced.pixels<graphicQuality.high.pixels);
});

test('preferências inválidas recuam para padrões sem substituir as personalizações', t => {
  const legacy='garagem350.finishes.v1', viewer='garagem350.viewer.v1';
  const values = new Map([[legacy,'{"paint":"#112233"}']]);
  globalThis.localStorage = { getItem:key=>values.get(key), setItem:(key,value)=>values.set(key,value) };
  t.after(()=>{delete globalThis.localStorage;});
  assert.deepEqual(readViewPreferences(),{environment:'cinematic',quality:'balanced',focus:'cinematic'});
  for (const environment of ['neutral','garage','classicGarage','showroom','parking','sunset','city']) {
    values.set(viewer,JSON.stringify({environment,quality:'high',future:'kept'}));
    assert.deepEqual(readViewPreferences(),{environment:'cinematic',quality:'high',focus:'cinematic'});
    assert.deepEqual(JSON.parse(values.get(viewer)),{environment:'cinematic',quality:'high',future:'kept'});
  }
  saveViewPreferences({environment:'warehouse',focus:'soft'});
  assert.deepEqual(readViewPreferences(),{environment:'warehouse',quality:'high',focus:'soft'});
  assert.equal(values.get(legacy),'{"paint":"#112233"}');
  assert.ok(focusModes.off.strength<focusModes.soft.strength && focusModes.soft.strength<focusModes.cinematic.strength);
});

function createTestManager({batch, release=()=>{}, textures=new Map(), removed=new Set(), getError=()=>0}) {
  const gl=new Proxy({
    NO_ERROR:0,
    getError,
    createTexture:()=>({}),
    deleteTexture:texture=>removed.add(texture)
  },{get:(target,key)=>target[key] ?? (()=>{})});
  return createEnvironmentManager({gl,textures,signal:new AbortController().signal,batch,release});
}

const batchGeometry = meshes => ({solids:meshes.map(mesh=>({buffer:{},count:transform(mesh).length/8}))});

test('o gerenciador transiciona e reutiliza os dois ambientes', async () => {
  const textures=new Map();
  let uploads=0;
  const manager=createTestManager({textures,batch:parts=>{uploads++;return batchGeometry(parts);}});
  await manager.select('cinematic',true);
  await manager.select('warehouse');
  const transition=manager.at(performance.now(),false);
  assert.equal(transition.previous.id,'cinematic');
  assert.equal(transition.target.id,'warehouse');
  assert.ok(transition.mix>=0 && transition.mix<1);
  assert.equal(manager.at(performance.now(),true).previous,undefined);
  await manager.select('cinematic',true);
  await manager.select('warehouse',true);
  assert.equal(uploads,2);
  assert.deepEqual([...textures.keys()],['cinematic','warehouse']);
  assert.equal(await manager.select('garage'),false);
  assert.equal(manager.active,'warehouse');
});

test('Galpão Vintage carrega paredes físicas e mantém toda a órbita dentro do edifício', async () => {
  const id = 'warehouse';
  const {default:profile} = await environmentCatalog[id].load();
  let meshes;
  const manager = createTestManager({batch: parts => {meshes = parts; return batchGeometry(parts);}});
  assert.equal(environmentCatalog[id].name,'Galpão Vintage');
  assert.equal(await manager.select(id,true),true);
  assert.equal(manager.active,id);
  const {target,previous}=manager.at(performance.now(),false);
  assert.equal(target.profile,profile);
  assert.equal(previous,undefined);
  assert.equal(target.geometry.solids.length,meshes.length);

  const vertices = meshes.flatMap(mesh => {
    const data=transform(mesh);
    return Array.from({length:data.length/8},(_,i)=>Array.from(data.slice(i*8,i*8+6)));
  });
  for (const [axis,limits] of [[0,profile.bounds.x],[2,profile.bounds.z]]) {
    for (const [side,edge] of limits.entries())
      assert.ok(vertices.some(vertex=>Math.abs(vertex[axis]-edge)<.001 && vertex[axis+3]===(side===0?1:-1)));
  }
  assert.ok(vertices.some(([,y,,,ny])=>Math.abs(y-3.78)<.001 && ny===-1));
  assert.ok(vertices.some(([,y,,,ny])=>Math.abs(y)<.002 && ny===1));

  const initial = {x:0,z:0,height:.625,zoom:1,eyeFloor:-10,cockpit:0,frameWidth:4.53,fov:defaultFov};
  const views = Object.values(cameraViews).map(([,view])=>view).filter(Boolean);
  for (let i=0;i<360;i+=3)
    for (const elevation of [-.26,.17,.26])
      views.push({azimuth:i*Math.PI/180,elevation,zoom:.55});
  const [[left,right],[back,front]] = [profile.bounds.x,profile.bounds.z];
  for (const aspect of [.70,1,16/9,2.35]) {
    for (const view of views) {
      const {eye:[x,y,z],focal} = sceneCamera({...initial,...view},aspect,profile);
      assert.ok(x>left && x<right && z>back && z<front && y>=profile.cameraFloor && y<=profile.ceiling);
      assert.ok(Number.isFinite(focal) && focal>0);
    }
  }
});

test('falhas de módulo e upload preservam o cenário ativo e liberam os recursos', async t => {
  const entry=environmentCatalog.warehouse;
  const load=entry.load;
  t.after(()=>{entry.load=load;});
  const removed=new Set(), released=[];
  const textures=new Map();
  let error=0;
  const manager=createTestManager({textures,removed,getError:()=>error,batch:batchGeometry,release:geometry=>released.push(geometry)});
  await manager.select('cinematic',true);
  entry.load=async()=>{throw new Error('módulo indisponível');};
  await assert.rejects(manager.select('warehouse'), error=>/warehouse/.test(error.message) && error.cause.message==='módulo indisponível');
  entry.load=load;
  error=1285;
  await assert.rejects(manager.select('warehouse'), error=>/warehouse/.test(error.message) && /1285/.test(error.cause.message));
  assert.equal(manager.active,'cinematic');
  assert.deepEqual([...textures.keys()],['cinematic']);
  assert.equal(released.length,1);
  assert.equal(removed.size,1);
  error=0;
  assert.equal(await manager.select('warehouse',true),true);
  assert.equal(manager.active,'warehouse');
});

test('a faixa focal acompanha a caixa 3D projetada para frente, lateral e close', () => {
  const bounds=[-1,0,-.4,1,1.25,.4];
  const side=focusDepth(bounds,[0,0,3],[0,0,-1]);
  const front=focusDepth(bounds,[3,0,0],[-1,0,0]);
  assert.deepEqual(side.map(x=>Math.round(x*100)/100),[2.37,3.75]);
  assert.deepEqual(front,[1.77,4.35]);
  const close=focusDepth(bounds,[.25,1,.30],[0,0,-1]);
  assert.equal(close[0],.08);
  assert.ok(close[1]<side[1]);
});
