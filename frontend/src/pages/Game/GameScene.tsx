/**
 * GameScene.tsx — 3-D Canvas containing the board, player meshes, lighting & controls.
 *
 * Extracted from Game.tsx. Receives all scene-relevant data via props and
 * renders the Three.js world with React Three Fiber.
 */

import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { MutableRefObject } from 'react';
import type { Position, GamePlayer } from './types';
/* THEME not used directly here — colours live in sub-components */
import type { AnimState } from './PlayerMesh';
import type { PlayerAnim } from './useAnimations';
import { Board } from './Boards';
import { PlayerMesh } from './PlayerMesh';
import MedievalBg from './MedievalBg';
import SimpleZoom from './SimpleZoom';

export interface GameSceneProps {
  cameraPos: [number, number, number];
  fov: number;
  gridSize: number;
  cellSize: number;
  /** Currently selected cell (own character position). */
  selectedCell: Position | null;
  moveCells: Position[];
  attackCells: Position[];
  areaTargetCells: Position[];
  aoePreviewCells: Position[];
  occupiedTeamCells: Record<string, string>;
  onCellClick: (cell: Position) => void;
  onCellHover: (cell: Position | null) => void;
  /** Only render player meshes when initiative overlay is dismissed. */
  showPlayers: boolean;
  visiblePlayers: GamePlayer[];
  playerAnims: Record<string, PlayerAnim>;
  dyingIds: Set<string>;
  humanPlayer: GamePlayer | null;
  currentPlayer: GamePlayer | null;
  onPlayerMeshClick: (player: GamePlayer) => void;
  /** Ref forwarded to OrbitControls. */
  orbitControlsRef: MutableRefObject<any>;
  /** Spectator list shown in MedievalBg. */
  spectators: any[];
}

export default function GameScene({
  cameraPos,
  fov,
  gridSize,
  cellSize,
  selectedCell,
  moveCells,
  attackCells,
  areaTargetCells,
  aoePreviewCells,
  occupiedTeamCells,
  onCellClick,
  onCellHover,
  showPlayers,
  visiblePlayers,
  playerAnims,
  dyingIds,
  humanPlayer,
  currentPlayer,
  onPlayerMeshClick,
  orbitControlsRef,
  spectators,
}: GameSceneProps) {
  return (
    <Canvas
      camera={{ position: cameraPos, fov }}
      dpr={[1, 2]}
      resize={{ debounce: { resize: 0, scroll: 0 } }}
      shadows
      style={{ background: '#0d0a06', width: '100%', height: '100%' }}
      onCreated={({ gl }) => {
        /* Handle WebGL context loss/restore gracefully.
         * Context can be lost when GPU resources are exhausted (large GLB models),
         * tab switches, or driver resets. preventDefault() tells the browser we
         * want to attempt restoration. */
        const canvas = gl.domElement;
        gl.setSize(canvas.clientWidth, canvas.clientHeight, false);
        canvas.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
          console.warn('[GameScene] WebGL context lost \u2014 attempting restore');
        });
        canvas.addEventListener('webglcontextrestored', () => {
          gl.setSize(canvas.clientWidth, canvas.clientHeight, false);
          console.info('[GameScene] WebGL context restored');
        });
      }}
    >
      <ambientLight intensity={0.4} />
      <directionalLight
        position={[10, 25, 10]} intensity={1.2} castShadow
        shadow-mapSize-width={2048} shadow-mapSize-height={2048}
        shadow-camera-far={80}
        shadow-camera-left={-22} shadow-camera-right={22}
        shadow-camera-top={22}  shadow-camera-bottom={-22}
      />
      <hemisphereLight args={['#c0a060', '#2d2d1a', 0.5]} />

      <MedievalBg boardSize={gridSize * cellSize} spectators={spectators} />

      <Board
        gridSize={gridSize} cellSize={cellSize}
        selectedCell={selectedCell} moveCells={moveCells} attackCells={attackCells}
        areaTargetCells={areaTargetCells}
        aoePreviewCells={aoePreviewCells}
        occupiedTeamCells={occupiedTeamCells}
        onCellClick={onCellClick}
        onCellHover={onCellHover}
      />

      {/* Only render player meshes after initiative overlay completes */}
      {showPlayers && visiblePlayers.map((p) => {
        const anim = playerAnims[p.id];
        const isDying = dyingIds.has(p.id);
        return (
          <PlayerMesh
            key={p.id} player={p}
            gridSize={gridSize} cellSize={cellSize}
            isSelected={!isDying && p.id === humanPlayer?.id}
            isCurrentTurn={!isDying && p.id === currentPlayer?.id}
            animatedPos={anim?.worldPos}
            facingAngle={anim?.facingAngle ?? 0}
            animState={isDying ? 'death' : ((anim?.animState ?? 'idle') as AnimState)}
            onClick={() => !isDying && onPlayerMeshClick(p)}
          />
        );
      })}

      <SimpleZoom controlsRef={orbitControlsRef} />
      <OrbitControls
        ref={orbitControlsRef}
        target={[0, 0, 0]}
        maxPolarAngle={Math.PI / 2.2}
        minDistance={3}
        maxDistance={Math.max(40, gridSize * cellSize * 2.5)}
        enablePan enableZoom={false}
        mouseButtons={{
          LEFT: THREE.MOUSE.PAN,
          MIDDLE: THREE.MOUSE.DOLLY,
          RIGHT: THREE.MOUSE.ROTATE,
        }}
        panSpeed={1.2}
      />
    </Canvas>
  );
}
