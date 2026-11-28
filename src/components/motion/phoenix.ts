const radians = Math.PI / 180;

// Hipparcos J2000 positions and apparent magnitudes. The figure follows
// Stellarium's modern Phoenix chart (CON modern Phe).
const catalog = {
  ankaa: [6.571, -42.306, 2.40],
  beta: [16.521, -46.719, 3.32],
  gamma: [22.091, -43.318, 3.41],
  delta: [22.813, -49.073, 3.93],
  epsilon: [2.353, -45.747, 3.88],
  zeta: [17.096, -55.246, 3.94],
  kappa: [6.551, -43.680, 3.93],
  psi: [28.411, -46.303, 4.39],
} as const;

type StarName = keyof typeof catalog;

function project(name: StarName) {
  const [ra, dec, magnitude] = catalog[name];
  const longitude = (ra - 15) * radians;
  const latitude = dec * radians;
  const center = -48 * radians;
  const depth = Math.sin(center) * Math.sin(latitude)
    + Math.cos(center) * Math.cos(latitude) * Math.cos(longitude);

  // Gnomonic projection, with north up and east left as on a sky chart.
  return {
    x: -Math.cos(latitude) * Math.sin(longitude) / depth * 19.5,
    y: (Math.sin(center) * Math.cos(latitude) * Math.cos(longitude)
      - Math.cos(center) * Math.sin(latitude)) / depth * 19.5,
    magnitude,
    isAnkaa: name === "ankaa",
  };
}

const polylines: StarName[][] = [
  ["ankaa", "epsilon", "kappa", "ankaa"],
  ["kappa", "gamma", "beta", "delta", "psi", "beta", "zeta", "kappa", "beta"],
];

export const ankaa = project("ankaa");
export const phoenixStars = (Object.keys(catalog) as StarName[]).map(project);
export const phoenixEdges = polylines.flatMap((line) =>
  line.slice(1).map((name, index) => [project(line[index]), project(name)] as const),
);
