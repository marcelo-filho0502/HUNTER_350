import { MeshPhysicalMaterial, MeshStandardMaterial } from '../../renderer/geometry.js';
import { indicatorModels } from '../../data/accessoryOptions.js';
import { accessoryMaterial } from '../materials/accessoryMaterials.js';
import { createOpticalLamp } from '../shared/lampOptics.js';

export function addIndicators({bike,helpers,materials,anchors},id,options,rear,preview) {
  const spec=indicatorModels[id];
  const housing=accessoryMaterial(materials,options?.finish,spec.finish??'satin');
  const colors={amber:0xe08a27,clear:0xdcdfe0,smoked:0x484746};
  const lensId=options?.lens==='factory' || !options?.lens?'amber':options.lens;
  const amberLens=new MeshPhysicalMaterial({color:colors[lensId],roughness:.20,
    opacity:lensId==='clear'?.22:lensId==='smoked'?.43:.45,opticalTint:.73,opticalPrisms:.65});
  const {bar,fixing}=helpers;
  const direction=rear?-1:1;
  const mount=rear?anchors.tailMount.map((n,i)=>n+anchors.rearIndicatorOffset[i])
    :anchors.frontIndicatorMount;
  bike.indicatorEmitters=[];
  for(const side of preview?[1]:[-1,1]){
    const segments=Array.from({length:spec.emitters??1},(_,i)=>{
      const emitter=new MeshStandardMaterial({color:0xd58938,metalness:.28,roughness:.29,emissive:0});
      bike.indicatorEmitters.push({emitter,side,segment:id==='sequentialLed'?i:null});
      return emitter;
    });
    const base=[mount[0],mount[1],side*mount[2]];
    const neck=[base[0]+direction*.004,base[1],base[2]+side*spec.stem];
    const origin=[neck[0]-direction*spec.depth*.50,neck[1],neck[2]+side*spec.width*.14];
    bar(base,neck,id==='classicChrome'?.0055:.0075,id==='classicChrome'?housing:materials.enamel,.005);
    bar(neck,[neck[0],neck[1],origin[2]],.008,housing);
    fixing('flange',base,[0,0,side],.009,materials.machined);
    const lamp=createOpticalLamp(origin,direction,{...spec,design:'indicator',side,segments},
      {...materials.optics,housing,amberLens});
    for(const part of lamp.children) bike.add(part);
  }
}
