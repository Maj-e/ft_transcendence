/**
 * SimpleZoom.tsx — Scroll-wheel zoom centred on the board origin.
 *
 * Uses the camera + OrbitControls to scale the distance along the
 * camera→target vector without changing the look-at direction.
 */

import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { GRID_SIZE, CELL_SIZE } from './gameHelpers';

export default function SimpleZoom({ controlsRef }: { controlsRef: React.RefObject<any> }) {
  const { camera, gl } = useThree();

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

  return null;
}
