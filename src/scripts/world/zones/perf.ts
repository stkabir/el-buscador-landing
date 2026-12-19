import * as THREE from 'three';
import type { Kit, Zone } from '../kit';
import { easeOut, lerp, range, smooth } from '../palette';
import { department } from '../factory/department';
import { spurFrame } from '../factory/conveyor';
import { station } from '../factory/station';

// ---------- rendimiento: tablero de palancas, un indicador que sube y siempre un Deshacer ----------
export function zonePerf(k: Kit, i: number): Zone {
  const dep = department(k, i, `Nave ${i} · Rendimiento`, 'ajustes con deshacer');
  const { g } = dep;
  const steel = k.mat('steel', 0, { roughness: 0.4, metalness: 0.5 });

  // indicador grande al fondo: arco de tres tramos y aguja
  const gauge = new THREE.Group();
  const R = 7.5;
  (['keep', 'review', 'safe'] as const).forEach((role, j) => {
    const seg = new THREE.Mesh(new THREE.TorusGeometry(R, 0.75, 10, 40, Math.PI / 3 - 0.04), k.mat(role, 0.45, { roughness: 0.4 }));
    seg.rotation.z = Math.PI - (j + 1) * (Math.PI / 3) + 0.02;
    seg.castShadow = true;
    gauge.add(seg);
  });
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.6, 24), steel);
  hub.rotation.x = Math.PI / 2;
  const needle = new THREE.Group();
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.3, R - 0.6, 0.2).translate(0, (R - 0.6) / 2, 0.3), k.mat('accent', 1.1));
  needle.add(blade);
  const base = k.box(R * 2 + 2, 1, 2.2, steel);
  base.position.y = -1.4;
  gauge.add(hub, needle, base);
  gauge.rotation.y = Math.PI / 2;
  gauge.position.set(-dep.hw + 2, 2.4, -14);
  g.add(gauge);
  const gl = k.label('Más rápido', { sub: 'sin trucos ni mitos', height: 2.6 });
  gl.sprite.position.set(-dep.hw + 2, 13.5, -14);
  g.add(gl.sprite);

  // tablero de palancas en el piso: cada una, un ajuste de Windows
  const names = ['Apps de inicio', 'Animaciones', 'Transparencia', 'Game DVR', 'Plan de energía', 'Retardo de menús'];
  const levers = names.map((name, j) => {
    // una fila delante del indicador, de lado a lado de la bahía
    const x = -4, z = -21 + j * 5;
    const post = k.box(1.8, 2.2, 1.2, steel);
    post.position.set(x, 0.6, z);
    const handleG = new THREE.Group();
    handleG.position.set(x, 2.9, z);
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.2, 10).translate(0, 1.1, 0), steel);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 12), k.mat('review', 0.4, { roughness: 0.35 }));
    knob.position.y = 2.2;
    handleG.add(stick, knob);
    const lampMat = k.mat('review', 0.5, { roughness: 0.3 });
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 10), lampMat);
    lamp.position.set(x + 0.6, 2.9, z + 0.62);
    const knobMat = knob.material as THREE.MeshStandardMaterial;
    g.add(post, handleG, lamp);
    const l = k.label(name, { sub: 'Aplicado', tone: 'safe', height: 1.3 });
    l.sprite.position.set(x, 6.2, z);
    g.add(l.sprite);
    return { handleG, lampMat, knobMat, l, at: 0.18 + j * 0.08 };
  });
  const safeRef = k.mat('safe', 0.9);
  const reviewRef = k.mat('review', 0.4);

  dep.worker({ path: [[0, 16], [16, 16], [16, -16], [0, -16]], speed: 1.3, phase: 1 });
  dep.worker({ at: [-dep.hw + 4, 2], face: Math.PI, act: 'work', phase: 0.6 });

  // ---------- estación de primer plano: palanca maestra con su botón Deshacer ----------
  // ciclo de dos cajas: una se aplica, la siguiente se deshace (el valor anterior quedó guardado)
  const T = 3.2;
  const sx = spurFrame(i).mid;
  const st = station(k, g, i, { T, hold: 1.4, out: 2.2, stop: sx });
  const desk = k.box(2.6, 1.6, 1.2, steel);
  desk.position.set(sx - 0.4, 0, -2.6);
  const bigLever = new THREE.Group();
  bigLever.position.set(sx - 1, 1.7, -2.6);
  const bigStick = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.5, 10).translate(0, 0.75, 0), steel);
  const bigKnobMat = k.mat('review', 0.5, { roughness: 0.3 });
  const bigKnob = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), bigKnobMat);
  bigKnob.position.y = 1.5;
  bigLever.add(bigStick, bigKnob);
  const undoMat = k.mat('accent', 0.2, { roughness: 0.3 });
  const undo = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.2, 20), undoMat);
  undo.position.set(sx + 0.3, 1.7, -2.6);
  g.add(desk, bigLever, undo);
  const tagOn = k.label('Aplicado', { sub: 'el valor anterior queda guardado', tone: 'safe', height: 1.1 });
  tagOn.sprite.position.set(sx - 0.6, 4.1, -2.6);
  const tagUndo = k.label('Deshacer', { sub: 'vuelve a como estaba', tone: 'accent', height: 1.1 });
  tagUndo.sprite.position.set(sx - 0.6, 4.1, -2.6);
  g.add(tagOn.sprite, tagUndo.sprite);
  const op = k.models.character('worker', i, ['Interact'], { offset: 0.2 });
  op.obj.position.set(sx - 0.4, 0, -3.8);
  const boss = k.models.character('manager', i, ['Agree'], { offset: 0.5 });
  boss.obj.position.set(sx - 3.8, 0, -1.8);
  boss.obj.rotation.y = 1.9;
  g.add(op.obj, boss.obj);

  return {
    update: (p, t) => {
      dep.update(p, t);
      let pull = 0, apply = true;
      st.update(t, (_b, s) => {
        if (s.phase !== 'hold') return;
        apply = s.k % 2 === 0;
        pull = smooth(range(s.f, 0.1, 0.45));
      });
      // aplicar baja la palanca; deshacer la regresa con el botón
      const down = apply ? pull : 1 - pull;
      bigLever.rotation.x = lerp(-0.5, 0.7, down);
      bigKnobMat.color.copy(reviewRef.color).lerp(safeRef.color, down);
      bigKnobMat.emissive.copy(reviewRef.emissive).lerp(safeRef.emissive, down);
      undoMat.emissiveIntensity = !apply && pull > 0 ? 0.4 + 1.6 * Math.sin(Math.PI * pull) : 0.2;
      undo.position.y = 1.7 - (!apply && pull > 0 ? Math.sin(Math.PI * pull) * 0.08 : 0);
      tagOn.opacity = apply ? pull : 0;
      tagUndo.opacity = !apply ? pull : 0;

      // las palancas del piso se aplican una por una y la aguja sube
      let done = 0;
      for (const L of levers) {
        const kk = easeOut(range(p, L.at, L.at + 0.08));
        done += kk;
        L.handleG.rotation.x = lerp(-0.6, 0.6, kk);
        L.knobMat.color.copy(reviewRef.color).lerp(safeRef.color, kk);
        L.knobMat.emissive.copy(reviewRef.emissive).lerp(safeRef.emissive, kk);
        L.lampMat.color.copy(L.knobMat.color);
        L.lampMat.emissive.copy(L.knobMat.emissive);
        L.lampMat.emissiveIntensity = safeRef.emissiveIntensity * (0.6 + 0.4 * Math.sin(t * 4 + L.at * 20));
        L.l.opacity = smooth(range(p, L.at + 0.05, L.at + 0.12)) * (1 - smooth(range(p, 0.9, 1)));
      }
      const f = done / levers.length;
      needle.rotation.z = lerp(Math.PI / 2 - 0.15, -Math.PI / 2 + 0.5, f) + Math.sin(t * 7) * 0.02 * f;
      gl.opacity = smooth(range(p, 0.55, 0.65)) * (1 - smooth(range(p, 0.92, 1)));
    },
  };
}
