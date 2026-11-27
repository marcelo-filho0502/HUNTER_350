// Spoke stations describe [radius, sweep in radians, tangential half-width, axial half-depth].
export const rimModels = {
  original: {
    name: 'Original Hunter 350', count: 10, roundness: .46, innerRadius: .217, stripe: true,
    spokes: [[
      [.044,.001,.013,.023],[.067,.003,.011,.022],[.136,.008,.0084,.016],
      [.195,.013,.0072,.014],[.220,.015,.010,.019]
    ]]
  },
  sport: {
    name: 'Liga esportiva', count: 5, roundness: .25, innerRadius: .216,
    spokes: [[
      [.043,0,.018,.026],[.086,.02,.014,.021],[.132,.085,.011,.017],
      [.172,.17,.008,.015],[.222,.19,.012,.017]
    ], [
      [.094,.028,.011,.019],[.135,-.036,.008,.015],[.179,-.055,.007,.013],[.221,-.024,.009,.016]
    ]]
  },
  retro: {
    name: 'Liga retrô', count: 8, roundness: .83, innerRadius: .214,
    spokes: [[
      [.044,0,.012,.023],[.079,0,.009,.019],[.155,0,.006,.012],[.220,0,.009,.015]
    ]]
  },
  multiSpoke: {
    name: 'Liga premium multi-raios', count: 14, roundness: .55, innerRadius: .215,
    spokes: [[
      [.050,-.08,.007,.023],[.079,-.05,.006,.022],[.155,.016,.0048,.013],[.221,.064,.006,.015]
    ]]
  },
  minimal: {
    name: 'Liga minimalista', count: 3, roundness: .33, innerRadius: .213,
    spokes: [[
      [.044,0,.033,.027],[.073,.015,.030,.023],[.122,.04,.023,.019],
      [.183,.055,.017,.016],[.221,.06,.024,.018]
    ]]
  }
};

export const tireModels = {
  original: {name: 'Original / Street', pitch: 36, shoulder: 0, fullness: 0, depth: .0026,
    channels: [[.05,.55,0,.42,1.8,.30,1],[.29,.56,.43,.85,0,.21,.69]]},
  sportStreet: {name: 'Street esportivo', pitch: 26, shoulder: .0035, fullness: -.045, depth: .0029,
    channels: [[.12,.64,0,.85,1.55,.25,1],[.39,.68,.52,-.55,.1,.22,.86]]},
  scramblerLight: {name: 'Scrambler leve', pitch: 29, shoulder: -.0025, fullness: .018, depth: .0049,
    channels: [[0,.70,0,.54,-.34,.44,1],[.22,.42,.3,0,0,.96,.95],[.48,.62,.13,0,0,.96,.9]]},
  premiumRoad: {name: 'Premium road', pitch: 42, shoulder: .001, fullness: -.014, depth: .0027,
    channels: [[.025,.35,0,1.38,-1.8,.25,.84],[.28,.63,.54,1.32,-.25,.30,1],
      [.43,.65,.04,-.59,0,.19,.63]]}
};
