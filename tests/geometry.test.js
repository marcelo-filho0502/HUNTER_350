import assert from 'node:assert/strict';
import test from 'node:test';
import { createBike } from '../src/model/createBike.js';
import { bikeAnchors, metroDimensions } from '../src/model/bikeAnchors.js';
import { createTankSurface, tankForm, tankSurface } from '../src/model/body/tank.js';
import { saddleSurface } from '../src/model/body/seat.js';
import { indicatorLevel } from '../src/features/lighting/indicatorDemo.js';
import { rearFenderMounts } from '../src/model/body/fenders.js';
import { panelLoft } from '../src/model/shared/panelGeometry.js';
import { modelParts } from '../src/data/modelParts.js';
import { cross, dot, unit } from '../src/renderer/geometry.js';
import { transform } from '../src/renderer/transforms.js';

test('operações vetoriais e polos de um loft geram valores finitos', () => {
  assert.deepEqual(cross([1,0,0], [0,1,0]), [0,0,1]);
  assert.equal(dot([1,0,0], [0,1,0]), 0);
  assert.deepEqual(unit([0,4,0]), [0,1,0]);
  const mesh = panelLoft([[-1,1],[1,1],[1,-1],[-1,-1]], [0,0], [[1,.1],[1,.2],[0,.2]], 1);
  assert.ok(mesh.data.length > 0 && mesh.data.every(Number.isFinite));
  assert.equal(bikeAnchors.frontAxle[0] - bikeAnchors.rearAxle[0], 1.37);
});

test('motocicleta e todas as variantes têm malhas finitas e preservam as oito cores', t => {
  Object.defineProperty(globalThis, 'document', { configurable: true, value: {
    createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => {} }) })
  }});
  globalThis.Path2D = class {};
  t.after(() => { delete globalThis.document; delete globalThis.Path2D; });
  const { bike, finishes, buildModel } = createBike();
  assert.deepEqual(Object.keys(finishes), ['paint', 'logo', 'trim', 'seat', 'rim', 'shocks', 'shockBody', 'exhaust']);
  for (const [key, finish] of Object.entries(finishes)) {
    if (key !== 'rim') assert.ok(bike.children.some(part => part.mat === finish));
  }
  for (const part of bike.children) assert.ok(transform(part).every(Number.isFinite));
  for (const [part, {models}] of Object.entries(modelParts)) {
    for (const id of Object.keys(models)) {
      const meshes = buildModel[part](id).children;
      const description = part + '/' + id;
      if (part === 'wheels') assert.ok(meshes.some(mesh => mesh.mat === finishes.rim));
      assert.equal(meshes.length > 0,!models[id].concept,description);
      for (const mesh of meshes) {
        const data = transform(mesh);
        assert.ok(data.every(Number.isFinite), description);
        if (part !== 'plate') continue;
        const [axleX, axleY] = bikeAnchors.rearAxle;
        for (let i = 0; i < data.length; i += 8) {
          if (id.startsWith('side') && Math.abs(data[i+2]) > .075) continue;
          const rearRadius = Math.hypot(data[i] - axleX, data[i+1] - axleY);
          assert.ok(rearRadius > axleY + .025, description + ' invade a folga do pneu traseiro');
        }
      }
    }
  }
});

test('conjuntos Metro respeitam envelope, bitolas e contato dos pneus com o solo', t => {
  Object.defineProperty(globalThis, 'document', { configurable: true, value: {
    createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => {} }) })
  }});
  globalThis.Path2D = class {};
  t.after(() => { delete globalThis.document; delete globalThis.Path2D; });
  const { bike, finishes, buildModel } = createBike();
  const near = (actual, expected, tolerance = .0001) =>
    assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} ≠ ${expected} (±${tolerance})`);
  const bounds = parts => {
    const min = [Infinity,Infinity,Infinity], max = [-Infinity,-Infinity,-Infinity];
    for (const part of parts) {
      const data = transform(part);
      assert.equal(data.length % 24,0,'layout de triângulos');
      for (let i=0;i<data.length;i+=8) {
        for (let j=0;j<3;j++) {
          min[j]=Math.min(min[j],data[i+j]);
          max[j]=Math.max(max[j],data[i+j]);
        }
      }
    }
    return {min,max};
  };

  const parts = Object.keys(modelParts).filter(part => part !== 'mirrors');
  const stock = bounds([...bike.children,...parts.flatMap(part=>buildModel[part]('original').children)]);
  near(stock.max[0]-stock.min[0],metroDimensions.length);
  near(stock.max[1],metroDimensions.height);
  const mirrorBounds = bounds(buildModel.mirrors('original').children);
  near(mirrorBounds.max[2]-mirrorBounds.min[2],metroDimensions.width);
  near(bikeAnchors.frontAxle[0]-bikeAnchors.rearAxle[0],metroDimensions.wheelbase);

  for (const id of Object.keys(modelParts.tires.models)) {
    const tires = buildModel.tires(id).children.filter(part => part.geo.data.length > 100000);
    assert.equal(tires.length,2);
    for (const [index,key] of ['rear','front'].entries()) {
      const {min,max} = bounds([tires[index]]);
      const axle = bikeAnchors[key+'Axle'];
      near(min[1],0);
      near((min[0]+max[0])/2,axle[0],.001);
      near(max[1],2*metroDimensions.tireRadius[key],.001);
      if (id === 'original') near(max[2]-min[2],metroDimensions.tireWidth[key],.002);
    }
  }
  const forks = bike.children.filter(part =>
    Math.abs(part.position.z) === bikeAnchors.forkSpacing &&
    part.geo.data.some((n,i)=>i%8===0 && Math.abs(n-metroDimensions.forkDiameter/2)<1e-9));
  assert.equal(forks.length,2);
  const rotor = bike.children.filter(part=>part.mat.surface?.pattern===4);
  assert.equal(rotor.length,2);
  for (const [index,key] of ['rear','front'].entries()) {
    const {min,max} = bounds([rotor[index]]);
    near(max[0]-min[0],2*metroDimensions.brakeRadius[key]);
    near((max[1]+min[1])/2,bikeAnchors[key+'Axle'][1]);
    assert.ok(max[2]-min[2] > .004,'disco possui espessura');
  }
  assert.ok(bike.children.some(part=>part.mat===finishes.exhaust.linkedFinish));
  const saddle = bike.children.find(part=>part.mat===finishes.seat).geo.data;
  let riderHeight = 0;
  for (let i=0;i<saddle.length;i+=8)
    if (Math.abs(saddle[i]+.298)<.009) riderHeight=Math.max(riderHeight,saddle[i+1]);
  near(riderHeight,metroDimensions.riderSeatHeight,.002);
});


test('rebaixo do tanque é bilateral, localizado e preserva o túnel', () => {
  const unsculpted=createTankSurface({...tankForm,kneeRecessDepth:0});
  for (const u of [.29,.31,.33]) {
    const v=.21;
    const [x,y,z]=tankSurface(u,v);
    const [mx,my,mz]=tankSurface(u,1-v);
    assert.ok(Math.abs(x-mx)+Math.abs(y-my)+Math.abs(z+mz)<1e-9);
    const inset=unsculpted(u,v)[2]-z;
    assert.ok(inset>=.015 && inset<=.030);
  }
  for (const u of [.1,.3,.5,.7,.9]) {
    for (const v of [0,.5,1]) assert.ok(Math.abs(tankSurface(u,v)[2])<1e-9);
    assert.ok(tankSurface(u,.25)[2]>0);
  }
  assert.ok(Math.abs(tankSurface(.78,.21)[2]-unsculpted(.78,.21)[2])<1e-9);
});

test('volume dianteiro do banco cresce pela base e preserva a altura do piloto', () => {
  const depth=u=>saddleSurface(u,0)[1]-saddleSurface(u,.5)[1];
  assert.ok(depth(.82)>.070);
  assert.ok(depth(.62)>.085);
  assert.ok(depth(.333)>.105);
  assert.ok(Math.abs(saddleSurface(.68,0)[1]-metroDimensions.riderSeatHeight)<.002);
});

test('cascas, suportes e emissores dos acessórios são independentes', t=>{
  Object.defineProperty(globalThis,'document',{configurable:true,value:{
    createElement:()=>({getContext:()=>new Proxy({}, {get:()=>()=>{}})})
  }});
  globalThis.Path2D=class {};
  t.after(()=>{delete globalThis.document;delete globalThis.Path2D;});
  const {buildModel,finishes}=createBike();
  const rearAxle=bikeAnchors.rearAxle;
  for (const part of ['frontFender','rearFender']) {
    const front=part==='frontFender';
    const axle=front?bikeAnchors.frontAxle:rearAxle;
    for (const [id,spec] of Object.entries(modelParts[part].models)) {
      const {children}=buildModel[part](id,false,{finish:'paint'});
      if (spec.concept) continue;
      assert.ok(children.slice(0,6).every(part=>part.mat===finishes.paint));
      const [outside,inside]=children.map(part=>part.geo.data);
      assert.ok(Math.hypot(outside[0]-inside[0],outside[1]-inside[1])>.003);
      for(let i=0;i<inside.length;i+=8) {
        // At the tire's crown every tread variant shares the nominal radial envelope.
        if(Math.abs(inside[i+2])>.024) continue;
        assert.ok(Math.hypot(inside[i]-axle[0],inside[i+1]-axle[1])>axle[1]+.007,part+'/'+id);
      }
    }
  }
  for (const rearFender of Object.keys(modelParts.rearFender.models)) {
    const mounts=rearFenderMounts(bikeAnchors,rearFender);
    assert.equal(Boolean(mounts.plateOnCarrier),rearFender!=='original');
    for(const id of Object.keys(modelParts.plate.models)) {
      for(const part of buildModel.plate(id,false,{rearFender}).children) {
        const vertices=transform(part);
        for(let i=0;i<vertices.length;i+=8) {
          if(Math.abs(vertices[i+2])>.075) continue;
          assert.ok(Math.hypot(vertices[i]-rearAxle[0],vertices[i+1]-rearAxle[1])>rearAxle[1]+.024,
            rearFender+'/'+id);
        }
      }
    }
  }
  const front=buildModel.frontIndicators('sequentialLed');
  const rear=buildModel.rearIndicators('sequentialLed');
  for (const set of [front,rear]) {
    for(const side of [-1,1]) assert.deepEqual(set.indicatorEmitters.filter(lamp=>lamp.side===side)
      .map(lamp=>lamp.segment),[0,1,2,3,4,5]);
  }
  assert.notEqual(front.indicatorEmitters[0].emitter,rear.indicatorEmitters[0].emitter);
});

test('demonstração mantém o lado e propaga a sequência de dentro para fora',()=>{
  assert.ok(indicatorLevel('left',-1,0,100)>0);
  assert.equal(indicatorLevel('left',1,0,100),0);
  assert.equal(indicatorLevel('hazards',1,5,100),0);
  assert.ok(indicatorLevel('hazards',1,5,340)>0);
  assert.equal(indicatorLevel('hazards',-1,0,600),0);
  assert.ok(indicatorLevel('hazards',-1,5,600,true)>0);
  assert.equal(indicatorLevel('off',1,0,100,true),0);
});
