import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Text, Float, Center, Environment, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

interface Timer3DProps {
  time: string;
  mode: 'work' | 'short' | 'long';
}

const TimerText: React.FC<Timer3DProps> = ({ time, mode }) => {
  const textRef = useRef<THREE.Mesh>(null!);
  
  const colors = {
    work: '#3b82f6',
    short: '#10b981',
    long: '#8b5cf6'
  };

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (textRef.current) {
      // Subtle floating and pulsing effect
      textRef.current.position.y = Math.sin(t) * 0.1;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
      <Center>
        <Text
          ref={textRef}
          font="https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyeMZhrib2Bg-4.ttf"
          fontSize={1.5}
          color="white"
          anchorX="center"
          anchorY="middle"
          characters="0123456789:"
        >
          {time}
          <meshStandardMaterial 
            color="white" 
            emissive={colors[mode]} 
            emissiveIntensity={0.5} 
            roughness={0.1} 
            metalness={0.8} 
          />
        </Text>
      </Center>
    </Float>
  );
};

const Timer3D: React.FC<Timer3DProps> = ({ time, mode }) => {
  return (
    <div className="w-full h-[400px] md:h-[600px] cursor-grab active:cursor-grabbing">
      <Canvas camera={{ position: [0, 0, 5], fov: 50 }}>
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1.5} />
        <pointLight position={[-10, -10, -10]} intensity={1} color="#3b82f6" />
        
        <TimerText time={time} mode={mode} />
        
        <OrbitControls 
          enableZoom={false} 
          enablePan={false}
          minPolarAngle={Math.PI / 2.5}
          maxPolarAngle={Math.PI / 1.5}
          minAzimuthAngle={-Math.PI / 4}
          maxAzimuthAngle={Math.PI / 4}
        />
        
        <Environment preset="city" />
      </Canvas>
    </div>
  );
};

export default Timer3D;
