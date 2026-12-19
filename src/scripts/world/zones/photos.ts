import * as THREE from 'three';
import type { Kit, Zone } from '../kit';
import { easeOut, lerp, range, rng, smooth } from '../palette';
import { department } from '../factory/department';
import { spurFrame } from '../factory/conveyor';
import { arc, station } from '../factory/station';

/** escenas de "foto": cielo, sol y montañas; cada variante cambia encuadre y tono, como una re-exportación */
const SCENES: { sky: [string, string]; hill: string; sun: string }[] = [
  { sky: ['#7cc4f2', '#e6f4ff'], hill: '#3f8f5a', sun: '#ffe08a' },
  { sky: ['#f59e6b', '#ffd9a8'], hill: '#7a4b3a', sun: '#fff1c2' },
  { sky: ['#1d2b53', '#5a6fb0'], hill: '#1b2236', sun: '#f4f1de' },
  { sky: ['#9be0d1', '#f2fbf8'], hill: '#2f6f73', sun: '#fffbe0' },
  { sky: ['#c9a7eb', '#fbe7ff'], hill: '#5b4a8a', sun: '#ffd6e8' },
];

function photoTexture(scene: number, v: number, rand: () => number) {
  const s = SCENES[scene];
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 96;
  const ctx = c.getContext('2d')!;
  // la variante recorta un poco y mueve la luz: parecida, no idéntica
  ctx.translate(-v * 4, -v * 2);
  ctx.scale(1 + v * 0.06, 1 + v * 0.06);
  const grad = ctx.createLinearGradient(0, 0, 0, 96);
  grad.addColorStop(0, s.sky[0]);
  grad.addColorStop(1, s.sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 140, 110);
  ctx.fillStyle = s.sun;
  ctx.beginPath();
  ctx.arc(92, 30, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = s.hill;
  ctx.beginPath();
  ctx.moveTo(0, 96);
  ctx.lineTo(0, 66);
  ctx.lineTo(34, 44 + scene * 2);
  ctx.lineTo(62, 62);
  ctx.lineTo(96, 40);
  ctx.lineTo(140, 70);
  ctx.lineTo(140, 110);
  ctx.fill();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = `rgba(0,0,0,${(v * 0.05 + rand() * 0.03).toFixed(3)})`;
  ctx.fillRect(0, 0, 128, 96);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ---------- fotos similares: cuadros dispersos que se juntan por parecido ----------
export function zonePhotos(k: Kit, i: number): Zone {
  const dep = department(k, i, `Nave ${i} · Fotos similares`, 'huella perceptual');
  const { g } = dep;
  const rand = rng(57);
  const frameMat = k.mat('lit', 0, { roughness: 0.6 });
  const standMat = k.mat('steel', 0, { roughness: 0.45, metalness: 0.45 });
  const W = 3.2, H = 2.4;
  const PER = 4;
  // grupos: dónde termina cada familia de fotos parecidas
  const homes: [number, number][] = [[-12, -10], [-12, 8], [2, -12], [2, 4], [14, -2]];
  const rings: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; at: number }[] = [];
  const photos = homes.flatMap(([hx, hz], sc) => {
    const ringMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, fog: false, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(new THREE.RingGeometry(4.6, 5.1, 48), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(hx, 0.64, hz);
    g.add(ring);
    rings.push({ mesh: ring, mat: ringMat, at: 0.25 + sc * 0.08 });
    return Array.from({ length: PER }, (_, v) => {
      const obj = new THREE.Group();
      const back = k.box(W + 0.3, H + 0.3, 0.18, frameMat);
      back.position.y = -0.15;
      const pic = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: photoTexture(sc, v, rand), toneMapped: false }));
      pic.position.set(0, H / 2, 0.1);
      const legs = k.box(0.14, 2.2, 0.14, standMat);
      legs.position.set(0, -2.2, -0.1);
      obj.add(back, pic, legs);
      // la variante de cada familia sale a otra escala (re-compresión, otro tamaño)
      const s = 0.72 + v * 0.1;
      obj.scale.setScalar(s);
      g.add(obj);
      // las patas tocan el zócalo
      const y = 0.6 + 2.2 * s;
      const from = new THREE.Vector3((rand() - 0.5) * 40, y, (rand() - 0.5) * 32);
      const to = new THREE.Vector3(hx + (v % 2 ? 1.6 : -1.6), y, hz + (v < 2 ? -1.4 : 1.6));
      return { obj, from, to, y, d: sc * 0.07 + v * 0.02, yaw: Math.PI / 2 + (rand() - 0.5) * 0.9 };
    });
  });
  const fam = k.label('Parecidas ×4', { sub: 'otro tamaño, otra compresión', height: 2.6 });
  fam.sprite.position.set(homes[3][0], 8.5, homes[3][1]);
  g.add(fam.sprite);

  dep.worker({ path: dep.rim(), speed: 1.4, phase: 3 });
  dep.worker({ at: [-dep.hw + 0.4, 0], face: Math.PI / 2, act: 'work', phase: 0.4 });

  // ---------- estación de primer plano: mesa de luz con dos fotos y la rejilla de huella ----------
  const T = 4.2;
  const sx = spurFrame(i).mid;
  const st = station(k, g, i, { T: 3, hold: 1, out: 2.2, stop: sx });
  const table = k.box(4.6, 1.5, 1.8, standMat);
  table.position.set(sx - 0.2, 0, -3.2);
  const top = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.08, 1.6), k.mat('lit', 1, { roughness: 0.3 }));
  top.position.set(sx - 0.2, 1.54, -3.2);
  g.add(table, top);
  // dos fotos de pie sobre la mesa: la grande (se queda) y su copia chica
  const mkPhoto = (v: number, s: number) => {
    const o = new THREE.Group();
    const back = k.box(W + 0.25, H + 0.25, 0.12, frameMat);
    back.position.y = -0.12;
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: photoTexture(1, v, rand), toneMapped: false }));
    pic.position.set(0, H / 2, 0.07);
    o.add(back, pic);
    o.scale.setScalar(s);
    o.rotation.y = 0.5;
    g.add(o);
    return o;
  };
  const big = mkPhoto(0, 0.62);
  big.position.set(sx - 1.3, 1.6, -3.3);
  const small = mkPhoto(2, 0.42);
  const smallHome = new THREE.Vector3(sx + 1.1, 1.6, -3.1);
  small.position.copy(smallHome);
  // rejilla de 9×8 de la huella, que pasa sobre las dos
  const gridC = document.createElement('canvas');
  gridC.width = 180;
  gridC.height = 160;
  const gridTex = new THREE.CanvasTexture(gridC);
  const gridMat = new THREE.MeshBasicMaterial({ map: gridTex, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
  const grid = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.1), gridMat);
  grid.position.set(sx - 0.2, 2.5, -2.6);
  grid.rotation.y = 0.5;
  g.add(grid);
  const drawGrid = (col: string) => {
    const ctx = gridC.getContext('2d')!;
    ctx.clearRect(0, 0, 180, 160);
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    for (let x = 0; x <= 9; x++) {
      ctx.beginPath();
      ctx.moveTo(x * 20, 0);
      ctx.lineTo(x * 20, 160);
      ctx.stroke();
    }
    for (let y = 0; y <= 8; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * 20);
      ctx.lineTo(180, y * 20);
      ctx.stroke();
    }
    gridTex.needsUpdate = true;
  };
  const verdict = k.label('Casi igual', { sub: 'distancia 4 de 64', height: 1.4, tone: 'review' });
  verdict.sprite.position.set(sx - 0.2, 5.6, -3.2);
  const keep = k.label('Sugerida', { sub: 'la más grande', height: 1.2, tone: 'safe' });
  keep.sprite.position.set(sx - 1.3, 4.2, -3.3);
  g.add(verdict.sprite, keep.sprite);
  const bin = k.models.prop('wheelie-bin', 1.7);
  const binPos = new THREE.Vector3(sx + 3.6, 0, -3.8);
  bin.position.copy(binPos);
  bin.rotation.y = -0.5;
  g.add(bin);
  const binTop = binPos.clone().setY(2.3);
  const fly = new THREE.Vector3();
  const op = k.models.character('worker', i, ['Interact'], { offset: 0.3 });
  op.obj.position.set(sx - 0.4, 0, -4.9);
  const boss = k.models.character('manager', i, ['Agree'], { offset: 0.6 });
  boss.obj.position.set(sx - 4, 0, -2.4);
  boss.obj.rotation.y = 1.8;
  g.add(op.obj, boss.obj);

  return {
    theme: (pal) => {
      rings.forEach((r) => r.mat.color.setHex(pal.accent));
      drawGrid('#' + pal.accent.toString(16).padStart(6, '0'));
    },
    update: (p, t) => {
      dep.update(p, t);
      st.update(t);
      // ciclo: la rejilla compara → veredicto → la copia chica va al cubo → vuelve otra
      const c = (t / T) % 1;
      const scan = range(c, 0.08, 0.4);
      gridMat.opacity = Math.sin(Math.PI * scan) * 0.85;
      grid.position.y = 2.5 + Math.sin(scan * Math.PI * 2) * 0.25;
      const show = smooth(range(c, 0.32, 0.42)) * (1 - smooth(range(c, 0.86, 0.95)));
      verdict.opacity = show * smooth(range(p, 0.15, 0.25));
      keep.opacity = show * smooth(range(p, 0.15, 0.25));
      const toss = range(c, 0.55, 0.75);
      const back = range(c, 0.88, 1);
      if (toss > 0 && back === 0) {
        arc(smallHome, binTop, 1.6, toss, fly);
        small.position.copy(fly);
        small.rotation.z = toss * 2;
        small.visible = toss < 0.999;
      } else {
        small.visible = c < 0.55 || back > 0;
        small.rotation.z = 0;
        small.position.copy(smallHome).setY(smallHome.y + (1 - smooth(back)) * (back > 0 ? 2 : 0));
      }

      // en el piso: las fotos dispersas se juntan con su familia
      for (const ph of photos) {
        const kk = easeOut(range(p, 0.12 + ph.d, 0.45 + ph.d));
        ph.obj.position.lerpVectors(ph.from, ph.to, kk);
        ph.obj.position.y = ph.y + Math.sin(Math.PI * kk) * 3;
        ph.obj.rotation.y = lerp(ph.yaw, Math.PI / 2, kk);
      }
      for (const r of rings) r.mat.opacity = 0.85 * smooth(range(p, r.at + 0.22, r.at + 0.32));
      fam.opacity = smooth(range(p, 0.6, 0.7)) * (1 - smooth(range(p, 0.92, 1)));
    },
  };
}
