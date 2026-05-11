import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';

const ELEMENTS = [
  { symbol: 'H',  name: 'Hydrogen',  number: 1,  color: '#3B82F6' },
  { symbol: 'O',  name: 'Oxygen',    number: 8,  color: '#EF4444' },
  { symbol: 'C',  name: 'Carbon',    number: 6,  color: '#6B7280' },
  { symbol: 'N',  name: 'Nitrogen',  number: 7,  color: '#8B5CF6' },
  { symbol: 'Na', name: 'Sodium',    number: 11, color: '#F59E0B' },
  { symbol: 'Cl', name: 'Chlorine',  number: 17, color: '#10B981' },
  { symbol: 'Fe', name: 'Iron',      number: 26, color: '#F97316' },
  { symbol: 'Ca', name: 'Calcium',   number: 20, color: '#06B6D4' },
  { symbol: 'Mg', name: 'Magnesium', number: 12, color: '#84CC16' },
  { symbol: 'K',  name: 'Potassium', number: 19, color: '#EC4899' },
  { symbol: 'S',  name: 'Sulfur',    number: 16, color: '#EAB308' },
  { symbol: 'Cu', name: 'Copper',    number: 29, color: '#14B8A6' },
];

const POSITIONS = [
  [-3.0,  1.5,  -1.0],
  [ 2.5,  1.8,  -0.5],
  [-1.5, -1.8,  -0.8],
  [ 3.0, -1.0,   0.5],
  [-3.5, -0.5,   0.2],
  [ 1.0,  2.5,  -1.2],
  [-0.5, -2.5,   0.8],
  [ 3.5,  0.8,  -0.3],
  [-2.0,  2.0,   0.5],
  [ 0.5, -1.5,  -1.5],
  [-1.0,  0.8,   1.5],
  [ 2.0, -0.5,   1.2],
];

// Cross-browser rounded rect — avoids ctx.roundRect which landed in Chrome 99 / FF 112 / Safari 15.4
function drawRoundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function makeTexture(element) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const pad = 4;
  const r = 20;

  // White fill
  ctx.fillStyle = '#FFFFFF';
  drawRoundRect(ctx, pad, pad, size - pad * 2, size - pad * 2, r);
  ctx.fill();

  // Colored border
  ctx.strokeStyle = element.color;
  ctx.lineWidth = 8;
  drawRoundRect(ctx, pad, pad, size - pad * 2, size - pad * 2, r);
  ctx.stroke();

  // Atomic number (top-left)
  ctx.fillStyle = '#9CA3AF';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(String(element.number), 18, 16);

  // Symbol (center)
  ctx.fillStyle = element.color;
  ctx.font = 'bold 96px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(element.symbol, size / 2, size / 2 + 8);

  // Name (bottom)
  ctx.fillStyle = '#4B5563';
  ctx.font = '22px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillText(element.name, size / 2, size - 16);

  return new THREE.CanvasTexture(canvas);
}

function Tile({ element, position, index, reduced }) {
  const meshRef = useRef(null);
  const texture = useMemo(() => makeTexture(element), [element]);
  const speed = useMemo(() => 0.35 + (index % 5) * 0.1, [index]);
  const phase = useMemo(() => index * (Math.PI * 2 / ELEMENTS.length), [index]);
  const baseY = position[1];

  useFrame(({ clock }) => {
    if (!meshRef.current || reduced) return;
    const t = clock.getElapsedTime();
    meshRef.current.position.y = baseY + Math.sin(t * speed + phase) * 0.22;
    meshRef.current.rotation.y = Math.sin(t * 0.18 + phase) * 0.25;
    meshRef.current.rotation.x = Math.sin(t * 0.12 + phase * 0.6) * 0.08;
  });

  return (
    <mesh ref={meshRef} position={[position[0], baseY, position[2]]}>
      <planeGeometry args={[1.35, 1.35]} />
      <meshStandardMaterial map={texture} transparent side={THREE.DoubleSide} />
    </mesh>
  );
}

function Constellation({ reduced }) {
  const groupRef = useRef(null);

  useFrame(({ clock }) => {
    if (!groupRef.current || reduced) return;
    groupRef.current.rotation.y = clock.getElapsedTime() * 0.04;
  });

  return (
    <group ref={groupRef}>
      {ELEMENTS.map((el, i) => (
        <Tile
          key={el.symbol}
          element={el}
          position={POSITIONS[i]}
          index={i}
          reduced={reduced}
        />
      ))}
    </group>
  );
}

function Scene({ reduced }) {
  return (
    <>
      <ambientLight intensity={1.4} />
      <directionalLight position={[5, 5, 5]} intensity={0.5} />
      <Constellation reduced={reduced} />
      <EffectComposer>
        <Bloom intensity={0.35} luminanceThreshold={0.75} luminanceSmoothing={0.9} />
      </EffectComposer>
    </>
  );
}

export function HeroScene() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mql.matches);
    const handler = (e) => setReduced(e.matches);
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, []);

  return (
    <div className="relative w-full h-[500px]">
      <Canvas
        camera={{ position: [0, 0, 8.5], fov: 52 }}
        gl={{ antialias: true, alpha: true }}
        dpr={[1, 2]}
      >
        <Scene reduced={reduced} />
      </Canvas>
    </div>
  );
}

export default HeroScene;
