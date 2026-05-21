import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

// Component for data signals moving along connections
const DataSignals = ({ points, lines, color }: { points: Float32Array, lines: Float32Array, color: string }) => {
    const signalsRef = useRef<THREE.Points>(null);
    const signalCount = 40;
    
    // Create random signals starting at points and moving towards connected neighbors
    const signalData = useMemo(() => {
        const data = [];
        for (let i = 0; i < signalCount; i++) {
            // Pick a random line segment
            const lineIndex = Math.floor(Math.random() * (lines.length / 6)) * 6;
            data.push({
                start: new THREE.Vector3(lines[lineIndex], lines[lineIndex + 1], lines[lineIndex + 2]),
                end: new THREE.Vector3(lines[lineIndex + 3], lines[lineIndex + 4], lines[lineIndex + 5]),
                progress: Math.random(),
                speed: 0.005 + Math.random() * 0.01
            });
        }
        return data;
    }, [lines, signalCount]);

    const signalPositions = useMemo(() => new Float32Array(signalCount * 3), [signalCount]);

    useFrame(() => {
        if (!signalsRef.current) return;
        
        const positions = signalsRef.current.geometry.attributes.position.array as Float32Array;
        
        signalData.forEach((sig, i) => {
            sig.progress += sig.speed;
            if (sig.progress > 1) {
                sig.progress = 0;
                // Optionally pick a new random line here for more variety
            }
            
            const currentPos = new THREE.Vector3().lerpVectors(sig.start, sig.end, sig.progress);
            positions[i * 3] = currentPos.x;
            positions[i * 3 + 1] = currentPos.y;
            positions[i * 3 + 2] = currentPos.z;
        });
        
        signalsRef.current.geometry.attributes.position.needsUpdate = true;
    });

    return (
        <points ref={signalsRef}>
            <bufferGeometry>
                <bufferAttribute
                    attach="attributes-position"
                    count={signalCount}
                    array={signalPositions}
                    itemSize={3}
                />
            </bufferGeometry>
            <pointsMaterial
                size={0.25}
                color={color}
                transparent
                opacity={0.8}
                blending={THREE.AdditiveBlending}
            />
        </points>
    );
};

const NeuralConnections = ({ count = 180, color = '#3b82f6' }) => {
  const pointsRef = useRef<THREE.Points>(null);
  const linesRef = useRef<THREE.LineSegments>(null);
  const groupRef = useRef<THREE.Group>(null);
  const { mouse, viewport } = useThree();

  // Generate random points
  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 35;
      const y = (Math.random() - 0.5) * 25;
      const z = (Math.random() - 0.5) * 15;
      temp.push(x, y, z);
    }
    return new Float32Array(temp);
  }, [count]);

  // Calculate lines between close points
  const lines = useMemo(() => {
    const linePositions = [];
    const positions = particles;
    for (let i = 0; i < count; i++) {
      for (let j = i + 1; j < count; j++) {
        const x1 = positions[i * 3];
        const y1 = positions[i * 3 + 1];
        const z1 = positions[i * 3 + 2];
        const x2 = positions[j * 3];
        const y2 = positions[j * 3 + 1];
        const z2 = positions[j * 3 + 2];

        const dist = Math.sqrt(
          Math.pow(x1 - x2, 2) + Math.pow(y1 - y2, 2) + Math.pow(z1 - z2, 2)
        );

        if (dist < 5.0) { // Slightly larger threshold for more connections
          linePositions.push(x1, y1, z1);
          linePositions.push(x2, y2, z2);
        }
      }
    }
    return new Float32Array(linePositions);
  }, [particles, count]);

  // Animation loop
  useFrame((state) => {
    if (!pointsRef.current || !linesRef.current || !groupRef.current) return;

    // Advanced parallax with lag
    const targetX = mouse.x * 0.15;
    const targetY = -mouse.y * 0.15;
    groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetX, 0.03);
    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetY, 0.03);

    // Constant slow drift
    groupRef.current.rotation.z += 0.0005;

    // Interactive Node Reaction
    const positions = pointsRef.current.geometry.attributes.position.array as Float32Array;
    const mouseX = (mouse.x * viewport.width) / 2;
    const mouseY = (mouse.y * viewport.height) / 2;
    
    // We can't easily modify all points every frame for 180 nodes without perf impact,
    // so let's just pulse the materials
    const pointsMaterial = pointsRef.current.material as THREE.PointsMaterial;
    pointsMaterial.size = 0.12 + Math.sin(state.clock.elapsedTime * 2) * 0.05;
    
    const linesMaterial = linesRef.current.material as THREE.LineBasicMaterial;
    linesMaterial.opacity = 0.12 + Math.sin(state.clock.elapsedTime * 0.5) * 0.08;
  });

  return (
    <group ref={groupRef}>
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particles.length / 3}
            array={particles}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.15}
          color={color}
          transparent
          opacity={0.7}
          sizeAttenuation
          blending={THREE.AdditiveBlending}
        />
      </points>

      <lineSegments ref={linesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={lines.length / 3}
            array={lines}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial
          color={color}
          transparent
          opacity={0.15}
          linewidth={1}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>

      {/* Advanced Data Signals */}
      <DataSignals points={particles} lines={lines} color={color} />
    </group>
  );
};

const NeuralNetworkBackground = ({ theme = 'dark' }: { theme?: string }) => {
  const nodeColor = theme === 'dark' ? '#60a5fa' : '#3b82f6';

  return (
    <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
      <Canvas 
        camera={{ position: [0, 0, 15], fov: 60 }}
        gl={{ antialias: true, alpha: true }}
      >
        <fog attach="fog" args={[theme === 'dark' ? '#020202' : '#ffffff', 8, 32]} />
        <ambientLight intensity={0.5} />
        <NeuralConnections count={200} color={nodeColor} />
      </Canvas>
      
      {/* Dynamic Gradient Overlays */}
      <div className={`absolute inset-0 bg-gradient-to-b ${
        theme === 'dark' ? 'from-black via-transparent to-black' : 'from-slate-50 via-transparent to-slate-100'
      } opacity-80`} />
      
      {/* Grid Texture Overlay */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')] bg-repeat" />
    </div>
  );
};

export default NeuralNetworkBackground;
