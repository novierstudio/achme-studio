/* Zone layout for The Studio.
 *
 * Room interior: x ∈ [-9.8, 9.8], z ∈ [-5.8, 5.8], walls 3 m high (zone footprints tile it exactly). The viewer looks in from +z (the front).
 * Each zone gets a footprint (centre + size). Its builder works in LOCAL coordinates:
 *   origin = centre of the footprint on the floor, +x right, +y up, +z towards the viewer.
 *   A back wall (if listed) sits at local z = -depth/2, a left wall at x = -width/2, a right wall at x = +width/2.
 * Builders live in ./<key>.js and export `default function build(kit, zone)`.
 */
export const ROOM = { halfW: 9.8, halfD: 5.8, height: 3, wall: 0.18 };

export const ZONES = [
  { key: 'lounge',  label: 'Lounge',  color: '#e8590c', accent: '#c2255c', center: [-6.6, 3],  size: [6.4, 5.6], walls: ['left'],          thetaOffset: -0.3 },
  { key: 'coffee',  label: 'Coffee',  color: '#d6336c', accent: '#f08c00', center: [-6.6, -3], size: [6.4, 5.6], walls: ['back', 'left'],  thetaOffset: -0.25 },
  { key: 'gallery', label: 'Gallery', color: '#6741d9', accent: '#1c7ed6', center: [0, -3],    size: [6.4, 5.6], walls: ['back'],          thetaOffset: 0 },
  { key: 'studio',  label: 'Studio',  color: '#1971c2', accent: '#f08c00', center: [6.6, -3],  size: [6.4, 5.6], walls: ['back', 'right'], thetaOffset: 0.25 },
  { key: 'print',   label: 'Print',   color: '#2b8a3e', accent: '#e03131', center: [0, 3],     size: [6.4, 5.6], walls: [],                thetaOffset: 0 },
  { key: 'records', label: 'Records', color: '#0c8599', accent: '#e8590c', center: [6.6, 3],   size: [6.4, 5.6], walls: ['right'],         thetaOffset: 0.3 },
];
