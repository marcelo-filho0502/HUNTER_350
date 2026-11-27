const colors = [
  ['Preto ônix','#17191d'],['Grafite','#35383d'],['Cinza chumbo','#50565e'],
  ['Cinza pedra','#6b7074'],['Titânio','#838895'],['Prata','#a2a7ac'],
  ['Gelo','#dce4e8'],['Branco pérola','#f3f1ea'],['Off-white','#e8deca'],
  ['Creme','#c8baa0'],['Areia','#af9880'],['Champanhe','#d5bc8a'],
  ['Dourado','#c29a42'],['Bronze','#96784d'],['Cobre','#bb7353'],
  ['Caramelo','#925f3b'],['Café','#573a30'],['Chocolate','#382522'],
  ['Terracota','#b85e49'],['Vermelho óxido','#9f4637'],['Vinho','#65273f'],
  ['Bordô','#842647'],['Vermelho rubi','#b02232'],['Vermelho corrida','#de352d'],
  ['Coral','#ee7869'],['Rosa antigo','#bd8494'],['Rosa choque','#d64184'],
  ['Lilás','#b09ed4'],['Violeta','#7756a7'],['Berinjela','#483750'],
  ['Índigo','#303f88'],['Azul royal','#255db8'],['Azul elétrico','#3288d4'],
  ['Azul céu','#8cbed8'],['Azul marinho','#24334e'],['Azul petróleo','#345a73'],
  ['Turquesa','#219a9e'],['Menta','#91c9b4'],['Verde floresta','#4b6c58'],
  ['Verde pinho','#294f42'],['Verde esmeralda','#31805b'],['Verde jade','#589783'],
  ['Verde militar','#535844'],['Oliva','#817e43'],['Verde lima','#a8c94b'],
  ['Amarelo solar','#f1cf4e'],['Mostarda','#c19b36'],['Âmbar','#da9a30'],
  ['Laranja queimado','#c66b31'],['Laranja vivo','#f18b3b']
];

const families = [
  ["Neutros",[0,"#262a2d","#27292c","#292729","#303438",1,2,3,"#777f87",4,5,6,8,7]],
  ["Terrosos e metálicos",[17,16,15,14,13,12,11,10,9]],
  ["Vermelhos e rosas",[20,21,19,18,22,23,"#fe0100",26,24,25]],
  ["Roxos e azuis",[29,28,27,34,30,35,31,32,33]],
  ["Verdes e turquesas",[39,38,42,43,40,41,36,37,44]],
  ["Amarelos e laranjas",[48,49,47,46,45]]
];

export function arrangeColors(options) {
  const indexes = new Map(options.map(([, color], index) => [color, index]));
  return families.map(([title, order]) => ({
    title,
    indexes: order.map(value => typeof value === 'number' ? colors[value][1] : value)
      .filter(color => indexes.has(color))
      .map(color => indexes.get(color))
  }));
}

const withColors = (title, presets) => {
  const options = new Map(presets.map(([name, color]) => [color,name]));
  for (const [name,color] of colors) {
    if (!options.has(color)) options.set(color,name);
  }
  return {title, options:[...options].slice(0,50).map(([color,name]) => [name,color])};
};

export const palette = {
  paint:withColors('Tanque',[
    ['Verde floresta','#4b6c58'],['Grafite','#35383d'],['Off-white','#e8deca'],['Azul petróleo','#345a73'],['Vermelho óxido','#9f4637']
  ]),
  logo:withColors('Letras do logotipo',[
    ['Vermelho original','#fe0100'],['Off-white','#e8deca'],['Preto ônix','#17191d'],['Dourado','#c29a42'],['Prata','#a2a7ac']
  ]),
  trim:withColors('Tampas e para-lamas',[
    ['Preto carvão','#262a2d'],['Cinza pedra','#6b7074'],['Verde militar','#535844'],['Creme','#c8baa0'],['Azul petróleo','#345a73']
  ]),
  seat:withColors('Banco',[
    ['Preto','#292729'],['Caramelo','#925f3b'],['Café','#573a30'],['Areia','#af9880'],['Vinho','#65273f']
  ]),
  rim:withColors('Cor das rodas',[
    ['Grafite','#303438'],['Prata','#a2a7ac'],['Bronze','#96784d'],['Dourado','#c29a42'],['Preto ônix','#17191d']
  ]),
  shocks:withColors('Molas dos amortecedores',[
    ['Aço escovado','#777f87'],['Preto ônix','#17191d'],['Vermelho corrida','#de352d'],['Dourado','#c29a42'],['Amarelo solar','#f1cf4e']
  ]),
  shockBody:withColors('Suspensão dianteira e traseira',[
    ['Preto carvão','#262a2d'],['Titânio','#838895'],['Prata','#a2a7ac'],['Dourado','#c29a42'],['Vermelho corrida','#de352d']
  ]),
  exhaust:withColors('Silenciador',[
    ['Preto acetinado','#27292c'],['Titânio','#838895'],['Prata','#a2a7ac'],['Bronze','#96784d'],['Cobre','#bb7353']
  ])
};

export const studioColors = [
  ['Rebel Blue', '#1f4e8c'],
  ['Rebel Red', '#b3201f'],
  ['Factory Black', '#151517'],
  ['Dapper Ash', '#8d9196'],
  ['Dapper White', '#e8e6e1']
];

export const editableParts = Object.entries(palette).map(([part, { title }]) => [part, title]);

export function studioColorsFor(part) {
  if (part === 'paint') return studioColors.filter(([, color]) => color !== factoryFinishes.paint);
  return part === 'trim' ? studioColors : [];
}

export function finishName(part, color) {
  return [...palette[part].options, ...(part === 'paint' || part === 'trim' ? studioColors : [])]
    .find(([, value]) => value === color)?.[0] ?? 'Cor salva';
}

export const factoryFinishes = {
  ...Object.fromEntries(Object.entries(palette).map(([part, { options }]) => [part, options[0][1]])),
  paint: studioColors[0][1],
  logo: palette.logo.options[1][1]
};

export function partPresets(part) {
  const factory = factoryFinishes[part];
  const options = palette[part].options.filter(([, color]) => color !== factory);
  return [[finishName(part, factory), factory], ...options.slice(0, 4)];
}

