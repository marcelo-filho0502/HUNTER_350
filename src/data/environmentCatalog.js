export const environmentCatalog = {
  cinematic: { name:'Estúdio Cinematográfico', load:()=>import('../environment/scenes/cinematicStudio.js') },
  warehouse: { name:'Galpão Vintage', load:()=>import('../environment/scenes/vintageWarehouse/index.js') }
};

export const graphicQuality = {
  low: { name:'Baixa', pixels:420000, volume:.34, detail:.35, blurScale:.36 },
  balanced: { name:'Equilibrada', pixels:850000, volume:.67, detail:.78, blurScale:.50 },
  high: { name:'Alta', pixels:1700000, volume:1, detail:1, blurScale:.50 },
  ultra: { name:'Ultra', pixels:2400000, volume:1, detail:1, blurScale:.55 }
};

export const focusModes = {
  off: { name:'Desativado', strength:0 },
  soft: { name:'Suave', strength:.52 },
  cinematic: { name:'Cinematográfico', strength:1 }
};
