/**
 * SimpleZoom.tsx — Scroll-wheel zoom + WASD pan centred on the board.
 *
 * Uses the camera + OrbitControls to:
 *   • Scale the distance along the camera→target vector (scroll wheel).
 *   • Pan the camera and target horizontally with W/A/S/D keys.
 */

import { useEffect, useRef, useCallback } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { GRID_SIZE, CELL_SIZE } from './gameHelpers';

/** Base pan speed (world units per second). Scales with camera distance. */
const PAN_SPEED = 12;

export default function SimpleZoom({ controlsRef }: { controlsRef: React.RefObject<any> }) {
  const { camera, gl } = useThree();
  const keysDown = useRef<Set<string>>(new Set());

  /* ── Scroll-wheel zoom ── */
  useEffect(() => {
    const canvas = gl.domElement;

    const handler = (e: WheelEvent) => {
      e.preventDefault();
      const controls = controlsRef.current;
      if (!controls) return;

      const zoomIn     = e.deltaY < 0;
      const zoomFactor = zoomIn ? 0.88 : 1.12;
      const target     = controls.target as THREE.Vector3;
      const dir        = new THREE.Vector3().subVectors(camera.position, target);
      const dist       = dir.length();
      const maxDist    = Math.max(40, GRID_SIZE * CELL_SIZE * 2.5);
      const newDist    = THREE.MathUtils.clamp(dist * zoomFactor, 3, maxDist);

      dir.normalize().multiplyScalar(newDist);
      camera.position.copy(target).add(dir);
      controls.update();
    };

    canvas.addEventListener('wheel', handler, { passive: false });
    return () => canvas.removeEventListener('wheel', handler);
  }, [camera, gl, controlsRef]);

  /* ── WASD keyboard pan ── */
  const onKeyDown = useCallback((e: KeyboardEvent) => {
    const key = e.key.toLowerCase();
    if ('wasd'.includes(key)) {
      keysDown.current.add(key);
    }
  }, []);

  const onKeyUp = useCallback((e: KeyboardEvent) => {
    keysDown.current.delete(e.key.toLowerCase());
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    /* Clear keys on blur to avoid stuck keys when tabbing away */
    const onBlur = () => keysDown.current.clear();
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [onKeyDown, onKeyUp]);

  /** Per-frame: translate camera + target based on held WASD keys. */
  useFrame((_state, delta) => {
    const keys = keysDown.current;
    if (keys.size === 0) return;
    const controls = controlsRef.current;
    if (!controls) return;

    /* Build a camera-relative right/forward on the XZ plane */
    const forward = new THREE.Vector3();
    camera.getWorldDirection(forward);
    forward.y = 0;
    forward.normalize();
    const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

    /* Compute pan offset */
    const offset = new THREE.Vector3();
    if (keys.has('w')) offset.add(forward);
    if (keys.has('s')) offset.sub(forward);
    if (keys.has('d')) offset.add(right);
    if (keys.has('a')) offset.sub(right);
    if (offset.lengthSq() === 0) return;
    offset.normalize();

    /* Scale with distance so speed feels consistent at any zoom */
    const dist = camera.position.distanceTo(controls.target as THREE.Vector3);
    const speed = PAN_SPEED * (dist / 20) * delta;
    offset.multiplyScalar(speed);

    camera.position.add(offset);
    (controls.target as THREE.Vector3).add(offset);
    controls.update();
  });

  return null;
}
