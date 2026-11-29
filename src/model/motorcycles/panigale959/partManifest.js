import { localContact, mounts, mountingPoint } from './assembly.js';
import { dimensionalManifest } from './dimensions.js';

export const referenceSources=Object.freeze({
  D:'https://asset.moto.it/pricelist/moto/5deab81aa84f9eec3f244d783e1e9e1d/ducati_my2016_sbk.pdf',
  E:'https://partscatalog.eu/en/Ducati/OEM/Motorcycle-parts/superbike-2016-my16-superbike-959-panigale-abs-d220-00016',
  O:'https://www.bike-parts-ducati.com/ducati-motorcycle/Superbike/2016/959_Panigale_ABS/959-Panigale-ABS/FRONT-HEAD-LIGHT-AND-INSTRUMENT-PANEL/274/4/0/274',
  P:'https://www.bike-parts-ducati.com/ducati-motorcycle/Superbike/2016/959_Panigale_ABS/274'
});

const groups = {
  frente:{source:'O',diagrams:'020, 034',mount:'frontCarrier',parts:[
    ['carrier','Suporte frontal','Headlight bracket',1,'Liga',null,'8291E882AA'],
    ['nose','Casco frontal, nariz e contornos','Upper cowl, nose and headlight rims',1,'Polímero pintado','cowl',null,'nosePaint',['frontPanelThickness']],
    ['headlight','Conjunto óptico dianteiro','Front headlight assembly',1,'Polímero e refletores',null,'52010331B','headlight',['opticalDepth']],
    ['lenses','Lentes dianteiras','Headlight lenses',2,'Polímero óptico',null,null,'headlight'],
    ['reflectors','Refletores e óptica principal','Reflectors and main optics',2,'Polímero metalizado'],
    ['position','Faixas de posição','Position lights',2,'Difusor óptico'],
    ['headlightSeals','Flanges, molduras e juntas','Headlight trim, flanges and seals',2,'Polímero e elastômero'],
    ['duct','Condutor frontal e paredes','Air conveyor and duct walls',1,'Polímero','cowl','48411302A'],
    ['ductCover','Cobertura do condutor','Air manifold cover',1,'Polímero',null,'24714331B',null,[],'partial'],
    ['windshield','Para-brisa, borda, buchas e fixações','Windscreen, edge, grommets and fasteners',1,'Polímero transparente','windscreen',null,'windscreen'],
    ['mountScrews','Fixações do suporte frontal','Front carrier fittings',null,'Aço',null,null,null,[],'partial'],
    ['mirrorLeft','Retrovisor e seta esquerdos','Left mirror and indicator',1,'Polímero, vidro e lente','mirrorLeft',null,'mirrors'],
    ['mirrorRight','Retrovisor e seta direitos','Right mirror and indicator',1,'Polímero, vidro e lente','mirrorRight',null,'mirrors']
  ]},
  carenagem:{source:'E',diagrams:'034, 34A',mount:'monocoque',parts:[
    ['fairingL','Carenagem, abertura e bordas esquerdas','Left fairing, ventilation opening and flanges',1,'Polímero pintado','sideFairingLeft',null,'leftFairingPaint'],
    ['fairingR','Carenagem, abertura e bordas direitas','Right fairing, ventilation opening and flanges',1,'Polímero pintado','sideFairingRight',null,'rightFairingPaint'],
    ['belly','Carenagem inferior e fechamento','Lower cowling and undertray',1,'Polímero pintado',null,null,'bellyPanPaint'],
    ['fairingHardware','Defletores, suportes e fixações','Heat shields, supports and clips',null,'Liga, polímero e aço',null,null,null,[],'partial']
  ]},
  estrutura:{source:'E',diagrams:'022, 027, 032, 033',mount:'monocoque',parts:[
    ['frame','Monocoque, coluna e travessas','Monocoque, steering head and crossmembers',1,'Alumínio'],
    ['subframe','Subchassi e suportes do banco','Rear subframe and seat supports',1,'Liga','subframe'],
    ['tankShell','Casco, ombros e reentrâncias','Fuel tank shell and knee recesses',1,'Pintura automotiva','tank',null,'tankPaint',['tankVolume']],
    ['cap','Tampa, vedação, fechadura e anel','Fuel filler cap, gasket, lock and flange',1,'Alumínio e borracha','tank'],
    ['tankHardware','Apoios do tanque','Tank saddles and fasteners',null,'Elastômero e aço','tank'],
    ['tankDecal','Grafismo Ducati','Ducati wordmark',2,'Textura','tank',null,'logoColor',[],'texture'],
    ['riderSeat','Banco do piloto, base e costuras','Rider seat, base and stitching',1,'Revestimento sintético','seat',null,'riderSeat',['seatHeight']],
    ['pillion','Banco do passageiro ou capa','Passenger seat or seat cowl',1,'Sintético ou polímero','passenger',null,'passenger'],
    ['tailFairing','Rabeta e acabamento inferior','Tail fairing and undertray',1,'Polímero','tail',null,'tailPaint'],
    ['seatLock','Fechadura, alojamento e travas do banco','Seat lock housing and latch',null,'Aço',null,null,null,[],'pending']
  ]},
  motor:{source:'E',diagrams:'005, 007, 009, 010, 10A, 011, 012, 013, 13A, 014, 015, 017, 029, 030, 031',mount:'crankcase',parts:[
    ['case','Metades do cárter, cárter inferior e reforços','Crankcase halves, sump and ribs',2,'Alumínio fundido',null,null,null,['displacement'],'partial'],
    ['cylinder','Cilindros externos','External cylinder castings',2,'Alumínio fundido'],
    ['head','Cabeçotes e tampas','Cylinder heads and valve covers',2,'Alumínio e liga escura'],
    ['engineCovers','Tampas da embreagem e do alternador','Clutch and alternator covers',2,'Alumínio','crankcase',null,'engineCover'],
    ['engineLettering','Inscrição Superquadro','Superquadro cover lettering',1,'Relevo ou textura',null,null,null,[],'pending'],
    ['driveCase','Cárter da transmissão, bomba de água e filtro','Drive case, water-pump and filter housings',null,'Alumínio',null,null,null,[],'partial'],
    ['starter','Motor de partida e acessórios externos','Starter and external hardware',1,'Liga e aço',null,null,null,[],'partial'],
    ['intake','Caixa de ar, dutos e corpos externos','Airbox, ducts and throttle body exteriors',1,'Polímero e liga',null,null,null,[],'partial'],
    ['coolers','Radiadores, aletas, carcaças e ventiladores','Heat exchangers, fins, housings and fans',2,'Liga e polímero','radiator'],
    ['coolant','Mangueiras, abraçadeiras e vaso de expansão','Coolant hoses, clips and expansion tank',null,'Borracha e polímero','radiator',null,null,[],'partial'],
    ['engineInternals','Comando, embreagem, pistões e engrenagens internos','Timing, clutch, pistons and gearbox internals',null,null,null,null,null,[],'hidden']
  ]},
  ciclística:{source:'E',diagrams:'021, 21A, 024, 24A, 025, 026, B2, 028, 28A',mount:'steering',parts:[
    ['fork','Garfo Showa, retentores, hastes e ponteiras','Showa fork, seals, stanchions and bottoms',2,'Liga e aço cromado',null,null,'forkFinish',['forkStanchion']],
    ['triples','Mesas, coluna e amortecedor de direção','Triple clamps, stem and steering damper',1,'Alumínio e aço'],
    ['frontWheel','Aro, raios e cubo dianteiros','Front rim, spokes and hub',1,'Liga','frontWheel',null,'wheels',['frontRimWidth','rimDiameter']],
    ['rearWheel','Aro, raios e cubo traseiros','Rear rim, spokes and hub',1,'Liga','rearWheel',null,'wheels',['rearRimWidth','rimDiameter']],
    ['frontTire','Pneu dianteiro Diablo Rosso Corsa','Front Diablo Rosso Corsa tire',1,'Borracha','frontWheel',null,null,['frontTire','frontTireRadius']],
    ['rearTire','Pneu traseiro Diablo Rosso Corsa','Rear Diablo Rosso Corsa tire',1,'Borracha','rearWheel',null,null,['rearTire','rearTireRadius']],
    ['wheelMarkings','Inscrições laterais e válvulas','Tire sidewall markings and valves',2,'Borracha e polímero',null,null,null,[],'pending'],
    ['frontDiscs','Discos dianteiros e miolos','Front brake discs and carriers',2,'Aço e liga','frontWheel',null,'brakeSteel',['frontRotor']],
    ['rearDisc','Disco traseiro e miolo','Rear brake disc and carrier',1,'Aço e liga','rearWheel',null,'brakeSteel',['rearRotor']],
    ['frontCalipers','Pinças Brembo, pastilhas e suportes','Brembo calipers, pads and brackets',2,'Liga',null,null,'frontCaliper'],
    ['rearCaliper','Pinça traseira e suporte','Rear caliper and bracket',1,'Liga','swingarm',null,'rearCaliper'],
    ['abs','Anéis fônicos e sensores ABS','ABS tone rings and sensors',2,'Aço e polímero',null,null,null,[],'partial'],
    ['fenderF','Para-lama dianteiro, flanges e suportes','Front mudguard, flanges and supports',1,'Polímero','frontFender',null,'frontFender'],
    ['fenderR','Para-lama traseiro e suportes','Rear mudguard and supports',1,'Polímero','rearFender',null,'rearFender'],
    ['dualSwingarm','Balança de dois braços, travessa e pivô','Double-sided swingarm, bridge and pivot',1,'Alumínio','swingarm',null,'swingarmFinish'],
    ['rearShock','Monoamortecedor Sachs, mola e olhais','Sachs shock, spring and eyelets',1,'Aço e liga','shock',null,'shockSpring'],
    ['chainDrive','Corrente, placas, roletes, pinhão e coroa','Chain, side plates, rollers and sprockets',1,'Aço','chain',null,'chainFinish',['countershaftTeeth','rearSprocketTeeth']],
    ['chainGuard','Guia e protetor de corrente','Chain slider and guard',1,'Polímero','swingarm',null,null,[],'partial']
  ]},
  escapamento:{source:'E',diagrams:'019',mount:'exhaust',parts:[
    ['header','Flanges, coletores e junção','Header flanges, pipes and collector junction',2,'Aço inoxidável'],
    ['preSilencer','Pré-silenciador e conexões','Primary silencer and joints',1,'Aço inoxidável',null,null,null,[],'partial'],
    ['silencers','Ponteiras sobrepostas, tampas e bocais','Stacked silencers, end caps and outlets',2,'Liga e aço inoxidável',null,null,'exhaust'],
    ['exhaustHardware','Suportes, abraçadeiras, sondas e escudos','Hangers, clamps, probes and heat shields',null,'Liga e aço',null,null,null,[],'partial']
  ]},
  comandos:{source:'E',diagrams:'016, 020, 021, 023, 024, 025, 22A',mount:'steering',parts:[
    ['lcd','LCD, carcaça, moldura e suporte','LCD, housing, bezel and bracket',1,'Polímero','lcd','40611243B'],
    ['controls','Semiguidões, manoplas, contrapesos e manetes','Clip-ons, grips, bar ends and levers',2,'Liga e borracha'],
    ['switches','Interruptores, reservatórios, ignição e cabos','Switchgear, reservoirs, ignition and cables',null,'Polímero e metal',null,null,null,[],'partial'],
    ['footrests','Pedaleiras do piloto e do passageiro','Rider and passenger footrests',4,'Liga','subframe',null,'rearsetsFinish'],
    ['footLevers','Pedais, hastes e articulações','Shift and rear brake levers, rods and pivots',2,'Liga','crankcase',null,null,[],'partial'],
    ['stand','Cavalete e mola','Sidestand and spring',1,'Aço','crankcase',null,null,[],'partial']
  ]},
  elétrica:{source:'E',diagrams:'018, 18A, 18B, 18C, 27A, 27B',mount:'tail',parts:[
    ['rearOptics','Lanternas, lentes e molduras','Rear lamps, lenses and trim',2,'Polímero óptico',null,null,'tailLight'],
    ['plateHolder','Suporte, setas e placa','Plate holder, indicators and plate',1,'Liga e polímero','plate',null,'plate'],
    ['plateMarkers','Iluminação da placa e refletor','Plate illumination and reflector',1,'Polímero óptico','plate'],
    ['electrical','Bateria, módulos, suportes e chicotes','Battery, controllers, mounts and harnesses',null,'Polímero e cobre','electronicTray',null,null,[],'partial'],
    ['electronicsHidden','Circuitos internos dos módulos','Control module internals',null,null,null,null,null,[],'hidden'],
    ['auPlate','Conjunto de placa australiano','Australian plate holder assembly',0,null,null,null,null,[],'excluded']
  ]}
};

const classification = {
  texture:'texture',hidden:'hidden',excluded:'notApplicable'
};
const inspectionGroups=new Set(['motor']);
export const partManifest=Object.freeze(Object.entries(groups).flatMap(([group,{source,diagrams,mount,parts}])=>
  parts.map(([id,pt,en,quantity,material,contact,oem,customization,measures=[],status='modeled'])=>{
    const mountId=contact??mount;
    const link=mounts[mountId], position=mountingPoint(mountId);
    // Column vectors of the contact frame, expressed in model coordinates.
    const rotation=[[1,0,0],[0,1,0],[0,0,1]].map(axis=>
      localContact(mountId,axis).map((value,j)=>value-position[j]));
    return Object.freeze({
      id, pt, en, group, oem:oem??null, quantity, material, source:referenceSources[source], diagrams,
      dimensions:Object.fromEntries(measures.map(key=>[key,dimensionalManifest[key]])),
      confidence:status==='pending'||status==='hidden'||status==='excluded'?'UNKNOWN':'ESTIMATED',
      classification:classification[status]??(inspectionGroups.has(group)||id==='electrical'?'inspection':'external'),
      mount:mountId, parent:contact||id==='frame'?link.parent:mountId, position, rotation, normal:link.normal,
      customization:customization??null, detail:status==='pending'||status==='excluded'||status==='hidden'?null:'all',
      status
    });
  })
));
