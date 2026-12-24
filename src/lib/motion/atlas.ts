import {
  geoOrthographic,
  geoEqualEarth,
  geoNaturalEarth1,
  geoAzimuthalEquidistant,
  geoStereographic,
  geoEquirectangular,
  geoGnomonic,
  geoAzimuthalEqualArea,
  geoMercator,
  geoTransverseMercator,
  geoGraticule,
  geoPath,
  geoInterpolate,
} from "d3-geo";
import { feature } from "topojson-client";
import type { Topology } from "topojson-specification";
import topology from "world-atlas/land-110m.json";
import { variety } from "./editions";
import { type Frame, cos, sin } from "./kit";
const world = topology as unknown as Topology;
const land = feature(world, world.objects.land);
const projections = [
  geoOrthographic,
  geoEqualEarth,
  geoNaturalEarth1,
  geoAzimuthalEquidistant,
  geoStereographic,
  geoEquirectangular,
  geoGnomonic,
  geoAzimuthalEqualArea,
  geoMercator,
  geoTransverseMercator,
];
const grid = geoGraticule().step([15, 15])();
const sphere = { type: "Sphere" } as const;
const routes = [
  geoInterpolate([-74, 41], [140, 36]),
  geoInterpolate([14, 52], [104, 1]),
  geoInterpolate([-43, -23], [18, -34]),
  geoInterpolate([-122, 38], [-0.1, 51]),
  geoInterpolate([151, -34], [-70, -33]),
];
export function atlas(f: Frame) {
  const { c, q, p, h, slot, fg, hot, bg } = f;
  const k = variety(f.id);
  const map = projections[k]();
  if (k === 3 || k === 7) map.clipAngle(k === 3 ? 134 : 144);
  if (k === 4) map.clipAngle(103);
  map.fitExtent(
    [
      [-545, -h * 0.435],
      [545, h * 0.435],
    ],
    sphere,
  );
  const lon = [24, 360 * p, 18, 280 * p, 22 * cos(q), -45, 360 * p, 172 * p - 100][slot];
  const lat = [
    72 * sin(q),
    -16,
    19,
    52 * sin(q),
    37 * cos(q),
    54 * sin(q),
    19 * sin(q * 2),
    -23 + 59 * p,
  ][slot];
  const spin = [0, 0, 360 * p, 18 * cos(q), 0, 65 * cos(q), 0, 12 * sin(q)][slot];
  map
    .rotate([lon, lat, spin])
    .scale(
      map.scale() *
        [1, 1, 1, 1, 0.94 + 0.19 * sin(q), 1, 1.02 + 0.16 * cos(q), 1 + 1.88 * sin(p * Math.PI)][
          slot
        ],
    );
  const path = geoPath(map, c);
  c.beginPath();
  path(sphere);
  c.strokeStyle = fg;
  c.lineWidth = 2;
  c.stroke();
  c.beginPath();
  path(land);
  c.fillStyle = fg;
  c.fill();
  c.beginPath();
  path(grid);
  c.strokeStyle = slot % 2 ? hot : fg;
  c.globalAlpha = 0.31;
  c.lineWidth = 1.4;
  c.stroke();
  c.globalAlpha = 1;
  for (let i = 0; i < routes.length; i++) {
    const route = routes[i],
      head = (p + 0.2 * i) % 1;
    const coords = Array.from({ length: 25 }, (_, j) => route((j * head) / 24));
    c.beginPath();
    path({ type: "LineString", coordinates: coords });
    c.strokeStyle = hot;
    c.lineWidth = 3.5;
    c.stroke();
    c.beginPath();
    path.pointRadius(8)({ type: "Point", coordinates: route(head) });
    c.fillStyle = hot;
    c.fill();
    c.strokeStyle = bg;
    c.lineWidth = 2;
    c.stroke();
  }
}
