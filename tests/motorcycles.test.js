import assert from 'node:assert/strict';
import test from 'node:test';
import { createMotorcycle, motorcycleCatalog, getMotorcycle, validMotorcycleModel } from '../src/data/motorcycleCatalog.js';
import { anchors, dimensions } from '../src/model/motorcycles/panigale959/anchors.js';
import { dimensionalManifest } from '../src/model/motorcycles/panigale959/dimensions.js';
import { partManifest } from '../src/model/motorcycles/panigale959/partManifest.js';
import { mountingPoint, mounts } from '../src/model/motorcycles/panigale959/assembly.js';
import { opticSurface, screenFoot } from '../src/model/motorcycles/panigale959/nose.js';
import { chainPath } from '../src/model/motorcycles/panigale959/runningGear.js';
import { sectionCurve, coonsPatch } from '../src/model/motorcycles/panigale959/surfaces.js';
import { bodyFinishes } from '../src/model/motorcycles/panigale959/body.js';
import { headlightBeam } from '../src/environment/headlightBeam.js';
import { transform } from '../src/renderer/transforms.js';
import { createCustomizationController } from '../src/features/customization/customizationController.js';
import { garageStorageKey, readActiveMotorcycle, readMotorcycleConfiguration, saveMotorcycleConfiguration } from '../src/features/customization/configurationStorage.js';
import { palette } from '../src/data/palette.js';

const {hunter350,panigale959}=motorcycleCatalog;
const ducati=createMotorcycle('panigale959',{quality:'low'});

function measure(groups,validate) {
  const bounds=[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity];
  let triangles=0;
  for (const group of groups) for (const mesh of group.children) {
    const data=transform(mesh);
    assert.equal(data.length%24,0,'complete non-indexed triangle records');
    triangles+=data.length/24;
    if(validate) for(let i=0;i<data.length;i+=24) {
      const ax=data[i+8]-data[i], ay=data[i+9]-data[i+1], az=data[i+10]-data[i+2];
      const bx=data[i+16]-data[i], by=data[i+17]-data[i+1], bz=data[i+18]-data[i+2];
      assert.ok(Math.hypot(ay*bz-az*by,az*bx-ax*bz,ax*by-ay*bx)>1e-13,'finite triangle area');
    }
    for(let i=0;i<data.length;i+=8){
      if(validate) {
        assert.ok(Number.isFinite(data[i]+data[i+1]+data[i+2]+data[i+6]+data[i+7]));
        assert.ok(Math.abs(Math.hypot(data[i+3],data[i+4],data[i+5])-1)<.002);
      }
      for(let j=0;j<3;j++){
        bounds[j]=Math.min(bounds[j],data[i+j]);
        bounds[j+3]=Math.max(bounds[j+3],data[i+j]);
      }
    }
  }
  return {bounds,triangles};
}

test('registra duas plataformas e preserva os modelos originais da Hunter',()=>{
  assert.deepEqual(Object.keys(motorcycleCatalog),['hunter350','panigale959']);
  assert.equal(hunter350.name,'Hunter 350');
  assert.equal(panigale959.year,2016);
  assert.ok(validMotorcycleModel(hunter350,'wheels','sport'));
  assert.equal(validMotorcycleModel(panigale959,'wheels','sport'),false);
  assert.throws(()=>getMotorcycle('toString'),RangeError);
});

test('ancoragens e envelope da Ducati de fábrica',()=>{
  assert.ok(Math.abs(anchors.frontAxle[0]-anchors.rearAxle[0]-dimensions.wheelbase)<1e-9);
  assert.equal(anchors.riderSeatMount[1],dimensions.seatHeight);
  for (const point of Object.values(anchors).filter(Array.isArray).flatMap(p=>Array.isArray(p[0])?p:[p])) {
    assert.equal(point.length,3);
    assert.ok(point.every(Number.isFinite));
  }
  const variants={...panigale959.defaultModels,...panigale959.linkedParts('exhaust',panigale959.defaultModels)};
  const groups=[ducati.bike,ducati.fairings,...Object.entries(variants).map(([part,id])=>ducati.buildModel[part](id))];
  const {bounds:[xmin,ymin,zmin,xmax,ymax,zmax],triangles}=measure(groups,true);
  assert.ok(Math.abs(ymin)<.0002,'contato com o chão');
  assert.ok(Math.abs(xmax-xmin-dimensions.length)<.005);
  assert.ok(Math.abs(ymax-dimensions.height)<.005);
  assert.ok(Math.abs(zmax-zmin-dimensions.width)<.005);
  const seat=ducati.bike.children.find(mesh=>mesh.mat===ducati.finishes.riderSeat);
  const data=transform(seat);
  let height=-Infinity;
  for(let i=0;i<data.length;i+=8) if(Math.abs(data[i]-anchors.riderSeatMount[0])<.012) height=Math.max(height,data[i+1]);
  assert.ok(Math.abs(height-dimensions.seatHeight)<.005);
  assert.ok(triangles>50000 && triangles<210000);
});

test('separa cotas documentadas, conversões e estimativas do manifesto',()=>{
  assert.equal(dimensionalManifest.wheelbase.confidence,'VERIFIED');
  assert.equal(dimensionalManifest.frontTireRadius.confidence,'DERIVED');
  assert.equal(dimensionalManifest.frontPanelThickness.confidence,'ESTIMATED');
  assert.equal(dimensionalManifest.bodyPanelFactoryThickness.confidence,'UNKNOWN');
  assert.ok(Math.abs(dimensions.rimDiameter-.4318)<1e-9);
  assert.equal(dimensions.frontRotor,.320);
  assert.equal(dimensions.rearRotor,.245);
  assert.equal(dimensions.forkStanchion,.043);
  assert.equal(new Set(partManifest.map(item=>item.id)).size,partManifest.length);
  for(const part of partManifest) assert.ok(mounts[part.mount],part.id);
});

test('assenta lente, suporte, para-brisa e rodas nas interfaces compartilhadas',()=>{
  const close=(a,b)=>assert.ok(Math.hypot(...a.map((value,i)=>value-b[i]))<.001);
  close(mountingPoint('windscreen'),screenFoot(0));
  close(mountingPoint('opticLeft'),opticSurface(.58,.47,-1,.062));
  close(mountingPoint('opticRight'),opticSurface(.58,.47,1,.062));
  close(mountingPoint('frontWheel'),anchors.frontAxle);
  close(mountingPoint('rearWheel'),anchors.rearAxle);
  assert.equal(mounts.frontWheel.motion,'axle');
  assert.equal(mounts.caliperRight.motion,'fixed');
  assert.equal(mounts.chain.motion,'loop');
});

test('mantém tangência da corrente e limita overshoot nas seções',()=>{
  const {at,length,segments}=chainPath([-.7155,.3239,-.122],[-.212,.451,-.122],.108,.038);
  let t=0;
  for(const part of segments) {
    t+=part/length;
    const delta=1e-6, p=at(t), before=at(t-delta), after=at(t+delta);
    for(let i=0;i<3;i++) assert.ok(Math.abs(after[i]+before[i]-2*p[i])<5e-10);
  }
  assert.deepEqual(at(0),at(1));
  const section=sectionCurve([[0],[1],[.1],[.1]]);
  for(let i=0;i<=100;i++) assert.ok(section(i/100)[0]>=0 && section(i/100)[0]<=1);
  assert.throws(()=>coonsPatch(u=>[u,0,0],u=>[u,1,0],v=>[0,v,0],v=>[2,v,0]),RangeError);
});

test('cada opção do catálogo produz malha própria e mantém o encaixe das peças vinculadas',()=>{
  for(const [part,{models}] of Object.entries(panigale959.modelParts)){
    const signatures=[];
    for(const id of Object.keys(models)) {
      assert.ok(validMotorcycleModel(panigale959,part,id));
      const group=ducati.buildModel[part](id,true);
      const {triangles}=measure([group],true);
      assert.ok(triangles>0);
      signatures.push(JSON.stringify(group.children.map(mesh=>[mesh.position,mesh.mat.color.value,
        mesh.mat.opacity,mesh.geo.data.length,mesh.geo.data.filter((_,i)=>i%199===0)])));
    }
    assert.equal(new Set(signatures).size,signatures.length,part);
  }
  assert.deepEqual(panigale959.linkedParts('exhaust',{exhaust:'underbelly'}),{bellyPan:'underbelly'});
  assert.deepEqual(panigale959.linkedParts('exhaust',{exhaust:'european'}),{bellyPan:'european'});
  for (const id of ['compact','original']) {
    const mirrors=ducati.buildModel.mirrors(id), plate=ducati.buildModel.plate(id);
    assert.deepEqual(mirrors.indicatorEmitters.map(item=>item.side),[-1,1]);
    assert.deepEqual(plate.indicatorEmitters.map(item=>item.side),[-1,1]);
  }
  const original=ducati.buildModel.headlight('original');
  const beam=headlightBeam('original',original.lightOrigin,original.lightEmitters,panigale959.headlightProfile('original'));
  assert.equal(beam.emitters.length,2);
  assert.ok(beam.positions.every(Number.isFinite));
});

test('materiais independentes, estilos e presets válidos',()=>{
  const {finishes}=ducati;
  for(const part of Object.keys(panigale959.factoryFinishes)) assert.ok(finishes[part],part);
  assert.equal(new Set(Object.values(finishes)).size,Object.keys(finishes).length);
  const old=finishes.nosePaint.color.value;
  finishes.tankPaint.color.set('#123456');
  assert.equal(finishes.nosePaint.color.value,old);
  ducati.applyFinishStyle('carbon');
  for(const id of bodyFinishes) assert.equal(finishes[id].surface.pattern,9);
  ducati.applyFinishStyle('gloss');
  for(const preset of Object.values(panigale959.presets)) {
    for(const part of Object.keys(preset.finishes ?? {})) assert.ok(finishes[part],part);
    for(const [part,id] of Object.entries(preset.models ?? {})) assert.ok(validMotorcycleModel(panigale959,part,id),part);
  }
});

test('migra configurações, troca de moto e restaura somente a configuração ativa',t=>{
  const values=new Map([['garagem350.finishes.v1',JSON.stringify({
    paint:2,models:{plate:'sideLeft'},accessories:{rearIndicators:{lens:'smoked'}}
  })]]);
  const previous=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    getItem:key=>values.get(key) ?? null, setItem:(key,value)=>values.set(key,value)
  }});
  t.after(()=>{
    if(previous) Object.defineProperty(globalThis,'localStorage',previous);
    else delete globalThis.localStorage;
  });
  const old=readMotorcycleConfiguration(hunter350);
  assert.equal(old.finishes.paint,palette.paint.options[2][1]);
  assert.equal(old.models.plate,'sideLeft');
  assert.equal(old.accessories.rearIndicators.lens,'smoked');
  saveMotorcycleConfiguration(hunter350,old,true);
  const session=createCustomizationController(panigale959);
  session.attach({color(){},setModel(){},setFinishStyle(){}});
  saveMotorcycleConfiguration(panigale959,session,true);
  session.applyPreset('white');
  assert.equal(readActiveMotorcycle(),'panigale959');
  assert.equal(readMotorcycleConfiguration(panigale959).finishes.frontRim,'#c41622');
  session.setModel('exhaust','underbelly');
  assert.equal(readMotorcycleConfiguration(panigale959).models.exhaust,'underbelly');
  session.reset();
  assert.equal(readMotorcycleConfiguration(panigale959).models.exhaust,'european');
  assert.deepEqual(readMotorcycleConfiguration(hunter350),old);
  assert.equal(JSON.parse(values.get(garageStorageKey)).version,2);
});

test('as câmeras da Ducati têm coordenadas independentes e finitas',()=>{
  for(const id of ['studio','front','rear','left','right','top','tank','cockpit','headlamp','fairings',
    'engineRight','muffler','frontWheel','rearWheel','suspension','seat','tail','lightTest']){
    const view=panigale959.resolveCamera(id);
    assert.ok(Object.values(view).every(Number.isFinite),id);
  }
  assert.equal(panigale959.resolveCamera('frontWheel').x,anchors.frontAxle[0]);
});
