// Artist-controlled linear RGB and relative output. Spreads are slopes per metre;
// cutoff is the normalized upper edge, and pitch is downward slope.
export const headlightProfiles = {
  original:       {kelvin:3200, color:[1,.71,.43], power:2.55, range:4.2, spread:[.48,.26], cutoff:.99, edge:.62, core:1.55, pitch:.36, air:.74, floor:1.04, weights:[1]},
  modernLed:      {kelvin:5600, color:[.86,.94,1], power:2.90, range:5.3, spread:[.41,.17], cutoff:.18, edge:.21, core:2.1, pitch:.28, air:.82, floor:1.16, weights:[.51,.49]},
  angelEyes:      {kelvin:5100, color:[.96,.96,1], power:2.55, range:5.1, spread:[.24,.17], cutoff:.48, edge:.34, core:2.25, pitch:.31, air:1.10, floor:.90, weights:[1]},
  dualProjector:  {kelvin:6000, color:[.77,.89,1], power:3.05, range:5.6, spread:[.21,.16], cutoff:.68, edge:.30, core:1.85, pitch:.28, air:1.07, floor:1.1, weights:[.56,.54], splay:.105},
  scrambler:      {kelvin:3250, color:[1,.73,.46], power:2.22, range:4.1, spread:[.47,.26], cutoff:.98, edge:.62, core:1.55, pitch:.38, air:.77, floor:.96, weights:[1], grille:1},
  classicChrome:  {kelvin:3000, color:[1,.63,.33], power:2.70, range:4.5, spread:[.54,.29], cutoff:1, edge:.70, core:1.85, pitch:.41, air:.73, floor:1.03, weights:[1]},
  horizontalLed:  {kelvin:5750, color:[.81,.93,1], power:2.95, range:4.9, spread:[.59,.115], cutoff:.24, edge:.22, core:1.27, pitch:.32, air:.96, floor:1.18, weights:[.16,.16,.35,.35], splay:.068},
  bates:          {kelvin:3400, color:[1,.78,.53], power:2.25, range:4.7, spread:[.255,.20], cutoff:.81, edge:.46, core:2.50, pitch:.34, air:1.0, floor:1.02, weights:[1]},
  oval:           {kelvin:4750, color:[1,.94,.83], power:2.7, range:5.0, spread:[.52,.205], cutoff:.62, edge:.49, core:1.43, pitch:.32, air:.89, floor:1.09, weights:[.23,.23,.29,.29], splay:.040}
};
