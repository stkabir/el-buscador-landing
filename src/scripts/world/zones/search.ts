import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Kit, Zone } from '../kit';
import { easeOut, lerp, range, rng, smooth } from '../palette';
import { department } from '../factory/department';
import { spurFrame } from '../factory/conveyor';
import { hex, screen as makeScreen, station } from '../factory/station';

// ---------- búsqueda: un dron con reflector recorre el archivo y saca lo que coincide ----------
export function zoneSearch(k: Kit, i: number): Zone {
  const dep = department(k, i, `Nave ${i} · Búsqueda`, 'por nombre, al instante');
  const { g } = dep;

  // estanterías bajas: filas a lo largo de x, tres niveles (el índice de nombres)
  const ROWS = 6, COLS = 13, LEVELS = 3;
  const x0 = -19, dx = 2.7, z0 = -16, dz = 6.4;
  const shelfY = [0.9, 2.1, 3.3];
  const frame: THREE.BufferGeometry[] = [];
  for (let r = 0; r < ROWS; r++) {
    const z = z0 + r * dz;
    const len = COLS * dx;
    for (const y of shelfY) frame.push(new THREE.BoxGeometry(len, 0.12, 1.6).translate(x0 + len / 2 - dx / 2, y - 0.06, z));
    for (let c = 0; c <= COLS; c += 3) frame.push(new THREE.BoxGeometry(0.14, 4, 0.14).translate(x0 - dx / 2 + c * dx, 2.6, z - 0.7), new THREE.BoxGeometry(0.14, 4, 0.14).translate(x0 - dx / 2 + c * dx, 2.6, z + 0.7));
  }
  const racks = new THREE.Mesh(mergeGeometries(frame), k.mat('steel', 0, { roughness: 0.45, metalness: 0.45 }));
  racks.castShadow = racks.receiveShadow = true;
  g.add(racks);

  const rand = rng(41);
  type Slot = { x: number; y: number; z: number; w: number; h: number; row: number };
  const slots: Slot[] = [];
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++)
      for (const y of shelfY) {
        if (rand() < 0.14) continue;
        slots.push({ x: x0 + c * dx + (rand() - 0.5) * 0.3, y, z: z0 + r * dz, w: 1.2 + rand() * 0.9, h: 0.55 + rand() * 0.45, row: r });
      }
  // las coincidencias: pocas, repartidas por todo el archivo
  const hits = new Set<number>();
  while (hits.size < 9) hits.add(Math.floor(rand() * slots.length));
  const rest = slots.filter((_, j) => !hits.has(j));
  const found = slots.filter((_, j) => hits.has(j)).sort((a, b) => a.row - b.row || a.x - b.x);
  const unit = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  const restMesh = new THREE.InstancedMesh(unit, k.mat('neutral', 0, { roughness: 0.7 }), rest.length);
  const m4 = new THREE.Matrix4();
  rest.forEach((s, j) => restMesh.setMatrixAt(j, m4.makeScale(s.w, s.h, 1.1).setPosition(s.x, s.y, s.z)));
  restMesh.castShadow = restMesh.receiveShadow = true;
  const hitMesh = new THREE.InstancedMesh(unit, k.mat('accent', 0.55, { roughness: 0.5 }), found.length);
  hitMesh.castShadow = true;
  hitMesh.frustumCulled = false;
  g.add(restMesh, hitMesh);

  // dron con reflector: barre fila por fila
  const drone = new THREE.Group();
  const body = k.box(1.6, 0.5, 1.6, k.mat('steel', 0, { roughness: 0.4, metalness: 0.5 }));
  const eye = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.2, 16), k.mat('accent', 1.4));
  eye.position.y = -0.05;
  const coneMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(2.6, 8, 28, 1, true).translate(0, -4, 0), coneMat);
  drone.add(body, eye, cone);
  for (const [px, pz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.05, 12), k.mat('belt', 0));
    rotor.position.set(px * 1.05, 0.35, pz * 1.05);
    drone.add(rotor);
  }
  g.add(drone);

  const query = k.label('“factura”', { sub: `${found.length} resultados · al instante`, height: 2.8 });
  query.sprite.position.set(-2, 13, 0);
  g.add(query.sprite);
  const pick = k.label('factura_2024.pdf', { sub: '2,1 MB · Documentos', height: 2.2, tone: 'accent' });
  g.add(pick.sprite);

  dep.worker({ path: dep.rim(), speed: 1.5, phase: 2 });
  dep.worker({ path: [[-dep.hw, -dep.hd], [-dep.hw, dep.hd]], speed: 1.2, phase: 1 });

  // ---------- estación de primer plano: lupa sobre la caja y pantalla de resultados ----------
  const T = 3.4;
  const sx = spurFrame(i).mid;
  const st = station(k, g, i, { T, hold: 1.3, out: 2.2, stop: sx });
  const steel = k.mat('steel', 0, { roughness: 0.35, metalness: 0.6 });
  // lupa colgada de un brazo
  const lens = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.14, 12, 40), k.mat('accent', 0.9, { roughness: 0.3 }));
  const glassMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide });
  const glass = new THREE.Mesh(new THREE.CircleGeometry(1.1, 32), glassMat);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.5, 10).translate(0, -0.75, 0), steel);
  handle.position.set(0.82, -0.82, 0);
  handle.rotation.z = Math.PI / 4;
  lens.add(ring, glass, handle);
  lens.rotation.y = Math.PI / 2;
  lens.scale.setScalar(0.7);
  g.add(lens);
  const arm = k.box(0.2, 5.6, 0.2, steel);
  arm.position.set(sx, 0, -2.2);
  const boom = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 2.2).translate(0, 0, 1.1), steel);
  boom.position.set(sx, 5.5, -2.2);
  g.add(arm, boom);

  // pantalla: la caja de búsqueda se escribe y salen resultados
  const disp = makeScreen(3.4, 2.2, 340);
  const pole = k.box(0.18, 3.3, 0.18, steel);
  pole.position.set(sx - 4.4, 0, -3.6);
  const dispFrame = k.box(3.6, 2.4, 0.16, k.mat('belt', 0, { roughness: 0.5 }));
  dispFrame.position.set(0, -1.2, -0.1);
  const dispG = new THREE.Group();
  dispG.position.set(sx - 4.4, 4.5, -3.6);
  dispG.rotation.y = 0.7;
  dispG.add(dispFrame, disp.mesh);
  g.add(pole, dispG);
  const results: [string, string][] = [
    ['factura_2024.pdf', '2,1 MB'],
    ['facturas/', '480 MB'],
    ['factura_marzo.xlsx', '96 KB'],
    ['factura-luz.png', '1,4 MB'],
  ];
  const WORD = 'factura';
  let pal = { a: '#34d399', bg: '#0f1115', ink: '#e8ecf0', mute: '#9aa3ae', line: '#2c333e' };
  let drawn = '';
  const drawScreen = (f: number) => {
    const typed = Math.round(smooth(range(f, 0, 0.35)) * WORD.length);
    const rows = Math.round(range(f, 0.4, 0.8) * results.length);
    const key = `${typed}|${rows}|${pal.bg}`;
    if (key === drawn) return;
    drawn = key;
    const { ctx, c } = disp;
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = pal.a;
    ctx.lineWidth = 2;
    ctx.strokeRect(12, 12, c.width - 24, 34);
    ctx.font = '600 17px system-ui, sans-serif';
    ctx.fillStyle = typed ? pal.ink : pal.mute;
    ctx.fillText(typed ? WORD.slice(0, typed) + (typed < WORD.length ? '|' : '') : 'Buscar por nombre…', 22, 35);
    ctx.font = '500 15px system-ui, sans-serif';
    results.slice(0, rows).forEach(([name, size], j) => {
      const y = 76 + j * 34;
      ctx.fillStyle = pal.line;
      ctx.fillRect(12, y - 20, c.width - 24, 28);
      ctx.fillStyle = pal.ink;
      ctx.fillText(name, 22, y);
      ctx.fillStyle = pal.a;
      ctx.textAlign = 'right';
      ctx.fillText(size, c.width - 22, y);
      ctx.textAlign = 'left';
    });
    disp.tex.needsUpdate = true;
  };
  const op = k.models.character('worker', i, ['Interact'], { offset: 0.4 });
  op.obj.position.set(sx - 2.6, 0, -1.8);
  op.obj.rotation.y = -2.4;
  const boss = k.models.character('manager', i, ['Agree'], { offset: 0.8 });
  boss.obj.position.set(sx + 3, 0, -2.6);
  boss.obj.rotation.y = -2.1;
  g.add(op.obj, boss.obj);

  const path = new THREE.Vector3();
  const xs = x0 - 1, xe = x0 + COLS * dx;
  // en qué punto del barrido (0..1) pasa el reflector sobre cada coincidencia
  const passAt = found.map((s) => {
    const a = (s.x - xs) / (xe - xs);
    return (s.row + (s.row % 2 ? 1 - a : a)) / ROWS;
  });
  return {
    theme: (p) => {
      coneMat.color.setHex(p.accent);
      glassMat.color.setHex(p.accent);
      pal = { a: hex(p.accent), bg: hex(p.bg), ink: p.ink, mute: p.muted, line: hex(p.neutral) };
      drawn = '';
    },
    update: (p, t) => {
      dep.update(p, t);
      // la lupa baja sobre la caja detenida y la recorre
      let look = 0;
      st.update(t, (_b, s) => {
        if (s.phase === 'hold') look = Math.sin(Math.PI * s.f);
      });
      lens.position.set(sx + Math.sin(t * 2.2) * 0.35 * look, lerp(4.6, 3.4, look), 0);
      boom.position.y = lens.position.y + 1.1;
      drawScreen((t / T) % 1);

      // el dron barre en zigzag sobre las filas
      const sweep = range(p, 0.12, 0.8);
      const rowF = sweep * ROWS;
      const row = Math.min(ROWS - 1, Math.floor(rowF));
      const along = rowF - row;
      path.set(row % 2 ? lerp(xe, xs, along) : lerp(xs, xe, along), 9.5 + Math.sin(t * 3) * 0.2, z0 + row * dz);
      drone.position.copy(path);
      drone.visible = p > 0.05 && p < 0.98;
      coneMat.opacity = 0.18 * Math.sin(Math.PI * Math.min(sweep * 1.05, 1));
      // cada coincidencia sale de su estante cuando el reflector pasa encima
      found.forEach((s, j) => {
        const lift = easeOut(range(sweep, passAt[j], passAt[j] + 0.06));
        const y = s.y + lift * (2.2 + (j % 3) * 0.4) + lift * Math.sin(t * 2 + j) * 0.08;
        hitMesh.setMatrixAt(j, m4.makeScale(s.w, s.h, 1.1).setPosition(s.x, y, s.z));
      });
      hitMesh.instanceMatrix.needsUpdate = true;
      const first = found[0];
      pick.sprite.position.set(first.x, first.y + 5, first.z);
      pick.opacity = smooth(range(p, 0.35, 0.45)) * (1 - smooth(range(p, 0.9, 1)));
      query.opacity = smooth(range(p, 0.1, 0.22)) * (1 - smooth(range(p, 0.92, 1)));
    },
  };
}
