import { MeshStandardMaterial as Material } from '../../../renderer/geometry.js';
import { bodyFinishes } from './body.js';

export const finishDefaults = {
  ...Object.fromEntries(bodyFinishes.map(key=>[key,key==='frontFenderPaint'?'#252529':'#c41622'])),
  logoColor:'#ededeb', frontRim:'#202124', rearRim:'#202124', riderSeat:'#292a2c', passengerSeat:'#252628',
  frontCaliper:'#a5a3a3', rearCaliper:'#a5a3a3', engineCover:'#827569', exhaustFinish:'#343539',
  forkFinish:'#ad843e', shockSpring:'#e7b82b', shockBody:'#676769', swingarmFinish:'#35363a',
  rearsetsFinish:'#9b9da0', chainFinish:'#797a7b', mirrorHousing:'#202024', brakeSteel:'#c5c6c7', stitching:'#3a3838'
};

export const bodyStyles = {
  gloss:['Brilhante',.29,.32,.75],
  satin:['Acetinado',.43,.22,.40],
  matte:['Fosco',.67,.13,.13],
  metallic:['Metálico',.31,.65,.68],
  pearl:['Perolizado',.27,.44,.86],
  candy:['Candy',.23,.45,.92],
  carbon:['Fibra de carbono · conceito',.31,.25,.66]
};

export function paintSurface(finishes,id) {
  const [ ,roughness,metalness,clearcoat]=bodyStyles[id] ?? bodyStyles.gloss;
  for(const part of bodyFinishes) {
    Object.assign(finishes[part],{roughness,metalness,clearcoat,
      surface:id==='carbon'
        ? {pattern:9,scale:84,amount:.40,bump:.00018}
        : {pattern:1,scale:142,amount:id==='metallic'?.060:.021,bump:.000016}
    });
  }
  finishes.logoColor.hidden=id==='carbon';
}

export function createPanigaleMaterials() {
  const make=(color,roughness,metalness=0,props={})=>new Material({
    color:typeof color==='string'?Number.parseInt(color.slice(1),16):color,roughness,metalness,...props
  });
  const grain=(pattern,scale,amount,millimeters)=>({surface:{pattern,scale,amount,bump:millimeters/1000}});
  const finishes=Object.fromEntries(Object.entries(finishDefaults).map(([key,color])=>{
    if(bodyFinishes.includes(key)) return [key,make(color,.29,.32,{clearcoat:.75,...grain(1,142,.021,.016)})];
    if(key==='stitching') return [key,make(color,.86)];
    if(key.endsWith('Seat')) return [key,make(color,.86,0,grain(1,580,.24,.11))];
    if(key.endsWith('Rim')) return [key,make(color,.55,.52,{clearcoat:.15,...grain(1,430,.04,.05)})];
    if(key==='mirrorHousing') return [key,make(color,.42,.04,grain(1,390,.10,.08))];
    return [key,make(color,.36,.68,grain(1,460,.10,.07))];
  }));
  return {
    finishes, ...finishes, Material,
    ink:make(0x18191c,.70), gasket:make(0x232326,.87), plate:make(0xdddcd5,.57),
    tire:make(0x252528,.91,0,grain(1,550,.23,.13)), grips:make(0x252629,.85,0,grain(1,570,.25,.20)),
    cast:make(0x626469,.57,.63,grain(1,490,.21,.11)),
    machined:make(0xc0c2c5,.25,.85,grain(2,460,.12,.07)),
    radiator:make(0x353637,.78,.35,grain(2,590,.23,.12)),
    titaniumExhaust:make(0x9e9b9b,.31,.76,grain(2,480,.14,.06)),
    coolantTank:make(0xb1ac9c,.63),
    brakeFluid:make(0xaa9c72,.47), killSwitch:make(0x982822,.48),
    exhaustPipe:make(0x9b8870,.30,.87,grain(2,480,.12,.10)),
    carbon:make(0x29292b,.31,.25,{clearcoat:.59,...grain(9,84,.38,.15)}),
    screen:make(0x9baab3,.13,0,{opacity:.14,clearcoat:.52}),
    smoke:make(0x303744,.20,.12,{opacity:.67,clearcoat:.7}),
    lens:make(0xd3e2e8,.11,0,{opacity:.13,clearcoat:.48}),
    reflector:make(0x555b60,.30,.72,{mirror:.22}),
    positionLamp:make(0x9ca6ad,.30,.46,{lampResponse:.64}),
    lamp:make(0x6b7075,.36,.39,{lampResponse:1}),
    tailLight:make(0x8c111b,.26,.10,{clearcoat:.68}),
    tailSmoke:make(0x40242b,.31,.12,{clearcoat:.63}),
    tailGlow:make(0xe71c29,.23,.14,{emissive:.19}),
    mirrorGlass:make(0xb2bbc5,.10,.85,{mirror:.85}),
    lcd:make(0x6b756f,.36,.05,{clearcoat:.44}),
    lcdText:make(0x232b28,.50)
  };
}
