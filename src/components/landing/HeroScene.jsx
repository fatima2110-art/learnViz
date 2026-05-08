import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';

const NODES = [
  { id: 'top', position: [0, 1.5, 0], color: '#3B82F6' },
  { id: 'left', position: [-1.5, 0, 0], color: '#10B981' },
  { id: 'right', position: [1.5, 0, 0], color: '#F59E0B' },
  { id: 'bottom', position: [0, -1.5, 0], color: '#8B5CF6' },
];

// Bonds connect each node to the origin. Default cylinder geometry runs
// along the +Y axis with height 1.5, so bonds along Y need no rotation;
// bonds along X get rotated π/2 around Z.
const BONDS = [
  { position: [0, 0.75, 0], rotation: [0, 0, 0] },
  { position: [-0.75, 0, 0], rotation: [0, 0, Math.PI / 2] },
  { position: [0.75, 0, 0], rotation: [0, 0, Math.PI / 2] },
  { position: [0, -0.75, 0], rotation: [0, 0, 0] },
];

function Molecule({ reduced }) {
  const groupRef = useRef(null);

  useFrame((_, delta) => {
    const g = groupRef.current;
    if (!g) return;
    if (reduced) {
      g.rotation.set(0, 0.5, 0.2);
      return;
    }
    g.rotation.y += delta * 0.3;
    g.rotation.x = Math.sin(g.rotation.y * 0.5) * 0.1;
  });

  return (
    <group ref={groupRef}>
      {/* Bonds */}
      {BONDS.map((bond, i) => (
        <mesh key={`bond-${i}`} position={bond.position} rotation={bond.rotation}>
          <cylinderGeometry args={[0.08, 0.08, 1.5, 16]} />
          <meshStandardMaterial color="#1A1A1F" roughness={0.5} metalness={0.1} />
        </mesh>
      ))}

      {/* Nodes */}
      {NODES.map((node) => (
        <mesh key={node.id} position={node.position}>
          <sphereGeometry args={[0.45, 32, 32]} />
          <meshStandardMaterial
            color={node.color}
            roughness={0.4}
            metalness={0.2}
          />
        </mesh>
      ))}

      {/* Center anchor */}
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.22, 24, 24]} />
        <meshStandardMaterial color="#1A1A1F" roughness={0.3} metalness={0.6} />
      </mesh>
    </group>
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
        camera={{ position: [0, 0, 6], fov: 50 }}
        gl={{ antialias: true, alpha: true }}
        dpr={[1, 2]}
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 5, 5]} intensity={0.8} />
        <Molecule reduced={reduced} />
      </Canvas>
    </div>
  );
}

export default HeroScene;
