export const accessoryFinishes = {
  factory:'De fábrica', matte:'Preto fosco', gloss:'Preto brilhante',
  satin:'Preto acetinado', aluminium:'Alumínio escovado', chrome:'Cromado',
  paint:'Cor do tanque', carbon:'Fibra de carbono'
};

export const lensFinishes = {factory:'De fábrica', amber:'Âmbar', clear:'Transparente', smoked:'Fumê'};

export const frontFenderModels = {
  original:{name:'Original', finish:'trim', arcStart:.70,arcEnd:3.21,tireClearance:.027,crownHeight:.015,fenderWidth:.130,shellThickness:.004,tipTaper:.66,mountHeight:.605},
  sportShort:{name:'Esportivo curto',finish:'satin',arcStart:.94,arcEnd:2.63,tireClearance:.021,crownHeight:.010,fenderWidth:.129,shellThickness:.0035,tipTaper:.61,mountHeight:.597},
  classicAluminium:{name:'Clássico em alumínio',finish:'aluminium',arcStart:.59,arcEnd:3.30,tireClearance:.027,crownHeight:.025,fenderWidth:.146,shellThickness:.0035,tipTaper:.28,mountHeight:.602,edgeRadius:.003},
  scramblerHigh:{name:'Scrambler alto',finish:'matte',high:true,arcStart:.30,arcEnd:2.74,tireClearance:.125,crownHeight:.018,fenderWidth:.154,shellThickness:.007,tipTaper:.47,mountHeight:.772},
  classicLong:{name:'Clássico longo',finish:'gloss',arcStart:.29,arcEnd:3.63,tireClearance:.029,crownHeight:.022,fenderWidth:.150,shellThickness:.0045,tipTaper:.24,mountHeight:.600,edgeRadius:.004},
  minimal:{name:'Sem para-lama · Conceito',concept:true}
};

export const rearFenderModels = {
  original:{name:'Original',finish:'trim',arcStart:.69,arcEnd:2.49,tireClearance:.040,crownHeight:.020,fenderWidth:.220,shellThickness:.008,tipTaper:.37,mountHeight:.738},
  shortTail:{name:'Rabeta curta',finish:'satin',arcStart:1.19,arcEnd:2.08,tireClearance:.091,crownHeight:.024,fenderWidth:.211,shellThickness:.007,tipTaper:.45,mountHeight:.738},
  cafeRacer:{name:'Café Racer',finish:'aluminium',arcStart:1.06,arcEnd:2.62,tireClearance:.061,crownHeight:.027,fenderWidth:.187,shellThickness:.004,tipTaper:.26,mountHeight:.738,edgeRadius:.003},
  tireHugger:{name:'Junto ao pneu',finish:'satin',arcStart:.29,arcEnd:2.21,tireClearance:.023,crownHeight:.011,fenderWidth:.162,shellThickness:.0045,tipTaper:.20,mountHeight:.392,swingarm:true},
  scrambler:{name:'Scrambler elevado',finish:'matte',arcStart:.99,arcEnd:2.65,tireClearance:.101,crownHeight:.034,fenderWidth:.223,shellThickness:.008,tipTaper:.25,mountHeight:.748,edgeRadius:.004},
  cleanTail:{name:'Rabeta limpa · Conceito',concept:true}
};

export const indicatorModels = {
  original:{name:'Original',width:.038,height:.038,depth:.027,dome:.006,stem:.035},
  bulletLed:{name:'Bala LED',width:.032,height:.032,depth:.047,dome:.005,stem:.027,body:'bullet',emitters:3},
  arrowLed:{name:'Flecha LED',width:.053,height:.021,depth:.028,dome:.003,stem:.020,body:'arrow',emitters:3},
  microLed:{name:'Micro LED',width:.025,height:.017,depth:.025,dome:.003,stem:.019,body:'micro',roundness:.48,emitters:2,finish:'aluminium'},
  classicChrome:{name:'Clássica cromada',width:.050,height:.050,depth:.040,dome:.009,stem:.040,body:'classic',finish:'chrome'},
  sequentialLed:{name:'LED sequencial',width:.071,height:.017,depth:.027,dome:.003,stem:.022,body:'strip',roundness:.46,emitters:6}
};

export const accessoryParts = {
  frontFender:['finish'],rearFender:['finish'],
  frontIndicators:['finish','lens'],rearIndicators:['finish','lens']
};
export const finishCatalog = {finish:accessoryFinishes,lens:lensFinishes};

export function normalizeAccessoryOptions(saved) {
  return Object.fromEntries(Object.entries(accessoryParts).map(([part,fields])=>[part,
    Object.fromEntries(fields.map(field=>{
      const id=saved?.[part]?.[field];
      return [field,Object.hasOwn(finishCatalog[field],id)?id:'factory'];
    }))]));
}
