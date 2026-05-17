import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { EffectComposer, Bloom } from '@react-three/postprocessing';

// Three.js variant of the same pastel atom rendered by HeroSceneFallback.
// Kept lazy-loaded behind <Suspense>; the SVG fallback is what users see
// while this chunk streams in, so the two are tuned to look identical.

const ORBITS = [
  // Tilt angles match the SVG (0° / 65° around Z / -65° around Z). In 3D,
  // we tilt around X to give the elliptical foreshortening, and apply Z
  // rotation to spread the orbits.
  { tiltX:  0,                  tiltZ:  0,                  speed:  (Math.PI * 2) /  9, color: '#A78BFA', radius: 2.5 },
  { tiltX:  Math.PI / 2.6,      tiltZ:  (65  * Math.PI) / 180, speed: -(Math.PI * 2) /  7, color: '#C4B5FD', radius: 2.35 },
  { tiltX:  Math.PI / 2.8,      tiltZ: -((65  * Math.PI) / 180), speed:  (Math.PI * 2) / 11, color: '#DDD6FE', radius: 2.45 },
];

const ELECTRONS = [
  { color: '#FDE68A', period: 3.2,  radius: 2.5,  size: 0.13 },
  { color: '#6EE7B7', period: 4.8,  radius: 2.35, size: 0.11 },
  { color: '#FCA5A5', period: 6.5,  radius: 2.45, size: 0.11, reverse: true },
];

function Orbit({ tiltX, tiltZ, color, radius, reduced }) {
  const groupRef = useRef(null);

  useFrame(({ clock }) => {
    if (reduced || !groupRef.current) return;
    // Subtle wobble so the ring isn't perfectly static between electron passes.
    groupRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.18) * 0.04;
  });

  return (
    <group rotation={[tiltX, 0, tiltZ]} ref={groupRef}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius, 0.014, 16, 128]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.6}
          transparent
          opacity={0.55}
        />
      </mesh>
    </group>
  );
}

function Electron({ color, period, radius, size, reverse, reduced }) {
  const meshRef = useRef(null);
  const dir = reverse ? -1 : 1;

  useFrame(({ clock }) => {
    if (reduced || !meshRef.current) return;
    const t = clock.getElapsedTime();
    const angle = (t / period) * Math.PI * 2 * dir;
    meshRef.current.position.x = Math.cos(angle) * radius;
    meshRef.current.position.z = Math.sin(angle) * radius;
  });

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[size, 20, 20]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={1.4}
      />
    </mesh>
  );
}

function Nucleus({ reduced }) {
  const meshRef = useRef(null);

  useFrame(({ clock }) => {
    if (reduced || !meshRef.current) return;
    meshRef.current.scale.setScalar(1 + Math.sin(clock.getElapsedTime() * 1.4) * 0.04);
  });

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[0.58, 48, 48]} />
      <meshStandardMaterial
        color="#A78BFA"
        emissive="#7C3AED"
        emissiveIntensity={0.9}
        roughness={0.3}
        metalness={0.1}
      />
    </mesh>
  );
}

function Atom({ reduced }) {
  const groupRef = useRef(null);

  useFrame(({ clock }) => {
    if (reduced || !groupRef.current) return;
    // Matches the SVG wrapper's 7s full rotation.
    groupRef.current.rotation.y = (clock.getElapsedTime() / 7) * Math.PI * 2;
  });

  return (
    <group ref={groupRef}>
      <Nucleus reduced={reduced} />
      {ORBITS.map((o, i) => (
        <Orbit key={`o${i}`} {...o} reduced={reduced} />
      ))}
      {ELECTRONS.map((e, i) => (
        <Electron key={`e${i}`} {...e} reduced={reduced} />
      ))}
    </group>
  );
}

function Scene({ reduced }) {
  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[4, 5, 4]} intensity={0.8} color="#FFFFFF" />
      <pointLight position={[-3, -2, 3]} intensity={0.4} color="#A78BFA" />
      <Atom reduced={reduced} />
      <EffectComposer>
        <Bloom intensity={0.6} luminanceThreshold={0.55} luminanceSmoothing={0.85} />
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
    <div className="relative w-full h-full">
      <Canvas
        camera={{ position: [0, 0, 6.5], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
        dpr={[1, 2]}
      >
        <Scene reduced={reduced} />
      </Canvas>
    </div>
  );
}

export default HeroScene;
