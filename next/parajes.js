// Los nombres de verdad del campo, tal y como los llama el mapa (OpenStreetMap, ODbL): [nombre, x, z]. Sirven para que los avisos digan
// «en las Peñas del Pino» y no «en el campo», y para la señal del sitio en el que estás.
export const PARAJES = [
  ['Canto el Guarro', 473, 1417], ['la Dehesa de Canto el Guarro', 210, 1742], ['el Canto del Corzo', -1196, 1821], ['la Cuesta del Carrillo', -1552, 1009], ['Peña Cruzada', -2288, 968], ['El Garnacho', -1344, -770], ['Peña Caballera', -1960, 2560],
  ['el Cerro del Bonal', -2627, 1433], ['La Mata', -2008, 30], ['El Soto', -2998, 454], ['el Prado del Tejar', -3408, 813], ['El Tablazo', -2340, -366], ['El Merino', -922, 1395], ['Las Gardinchas', -1051, -129], ['Cerro Alto', -2115, 1860], ['La Camacha', -2197, -652], ['Las Eras', -1467, 598],
  ['La Rinconada', 3171, 251], ['Las Mañanas', 2099, 174], ['La Cancha', 2085, 1850], ['Las Vegas', 4080, 765], ['el Olivar de Llorente', 4471, 1350], ['El Riscadero', 1592, 1529], ['El Cachiporra', 866, -768], ['El Estanque', 7, 1021], ['el Cerro de las Colmenas', 2292, 1625], ['Valdenoches', 3791, 988],
  ['Las Colmenas', 1878, 829], ['Vista Alegre', -24, 1334], ['las Peñas del Pino', 1699, -588], ['El Manzanillo', 926, 1073], ['el Cerro del Cubo', 7402, -272], ['la Dehesa Mereje', 5972, -588], ['la Cuerda de la Viña', 6724, 575], ['El Tejar', 5952, 957],
  ['el Canto las Brujas', -1080, -2122], ['Los Garzales', -488, -1454], ['El Berrocal', -343, -2113], ['Vernabeleba', -3148, -1653], ['Las Huelgas', 4232, -1072], ['La Jabariega', 3220, -842], ['el Cerro San Esteban', 4815, -1528], ['las Afiladeras', 2080, -1949], ['Lancha Varilla', 726, -1357], ['Las Cogotas', 3153, -1738],
  ['Los Niares', 2494, -2110], ['Valdelaosa', 1023, -2261], ['el Mancho del Cura', 260, -2173], ['Navahoncil', 227, -4062], ['El Oso', 6072, -2432], ['el Valle del Oso', 5891, -3825], ['La Enfermería', 5436, -836], ['Javacruz', 4535, -532], ['el Molino Quemado', -2100, -2500], ['la Vega de la Huelga', 4014, -3296],
];
/** El paraje más cercano y a cuántos metros. */
export function paraje(x, z) { let n = null, m = 1e9; for (const q of PARAJES) { const d = Math.hypot(q[1] - x, q[2] - z); if (d < m) { m = d; n = q[0]; } } return { n, d: m }; }
