import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei/core/Gltf.js';
import { useAnimations } from '@react-three/drei/core/useAnimations.js';
import * as THREE from 'three';

type GroupProps = any;

export function Chicken(props: GroupProps) {
  const outerGroup = useRef<THREE.Group>(null);
  const animationGroup = useRef<THREE.Group>(null);
  const { scene, animations } = useGLTF('/animated_chicken.glb');
  const { actions } = useAnimations(animations, animationGroup);
  
  useEffect(() => {
    if (actions && Object.keys(actions).length > 0) {
      const firstActionKey = Object.keys(actions)[0];
      actions[firstActionKey]?.play();
    }
  }, [actions]);
  
  useFrame((state) => {
    if (outerGroup.current) {
      outerGroup.current.rotation.y += 0.005;
    }
  });

  return (
    <group {...props} ref={outerGroup}>
      {/* 3D Model Group */}
      <group position={[0, -2, 0]} scale={[13, 13, 13]} ref={animationGroup}>
        <primitive object={scene} />
      </group>
    </group>
  );
}

export function Apple(props: GroupProps) {
  const group = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (group.current) {
      group.current.rotation.y += 0.01;
      group.current.position.y = Math.sin(state.clock.elapsedTime * 2) * 0.1;
    }
  });

  return (
    <group {...props} ref={group}>
      {/* Body */}
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshStandardMaterial color="#ef4444" roughness={0.4} />
      </mesh>
      {/* Stem */}
      <mesh position={[0, 1, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.4]} />
        <meshStandardMaterial color="#78350f" />
      </mesh>
      {/* Leaf */}
      <mesh scale={[1, 0.2, 0.5]} position={[0.2, 1.1, 0]} rotation={[0, 0, Math.PI / 4]}>
        <sphereGeometry args={[0.3, 16, 16]} />
        <meshStandardMaterial color="#22c55e" />
      </mesh>
    </group>
  );
}

export function Tree(props: GroupProps) {
  const group = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (group.current) {
      group.current.rotation.y += 0.01;
    }
  });

  return (
    <group {...props} ref={group}>
      {/* Trunk */}
      <mesh position={[0, -0.75, 0]}>
        <cylinderGeometry args={[0.3, 0.4, 1.5]} />
        <meshStandardMaterial color="#78350f" />
      </mesh>
      {/* Leaves */}
      <mesh position={[0, 1, 0]}>
        <coneGeometry args={[1.5, 2, 32]} />
        <meshStandardMaterial color="#22c55e" />
      </mesh>
      <mesh position={[0, 1.8, 0]}>
        <coneGeometry args={[1.2, 1.8, 32]} />
        <meshStandardMaterial color="#4ade80" />
      </mesh>
    </group>
  );
}

export function Sun(props: GroupProps) {
  const group = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (group.current) {
      group.current.rotation.y += 0.01;
      group.current.rotation.z += 0.005;
    }
    if (coreRef.current) {
      const scale = 1 + Math.sin(state.clock.elapsedTime * 3) * 0.05;
      coreRef.current.scale.set(scale, scale, scale);
    }
  });

  return (
    <group {...props} ref={group}>
      {/* Core */}
      <mesh ref={coreRef}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={0.5} />
      </mesh>
      {/* Rays (Torus for a abstract look) */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.5, 0.1, 16, 100]} />
        <meshStandardMaterial color="#fcd34d" emissive="#fbbf24" emissiveIntensity={0.8} />
      </mesh>
      <mesh rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[1.5, 0.1, 16, 100]} />
        <meshStandardMaterial color="#fcd34d" emissive="#fbbf24" emissiveIntensity={0.8} />
      </mesh>
    </group>
  );
}

export function Car(props: GroupProps) {
  const group = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (group.current) {
      group.current.rotation.y += 0.01;
      group.current.position.y = Math.sin(state.clock.elapsedTime * 4) * 0.05 - 0.2;
    }
  });

  return (
    <group {...props} ref={group}>
      {/* Main Body */}
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[3, 1, 1.5]} />
        <meshStandardMaterial color="#3b82f6" />
      </mesh>
      {/* Top Cabin */}
      <mesh position={[-0.2, 1.4, 0]}>
        <boxGeometry args={[1.5, 0.8, 1.4]} />
        <meshStandardMaterial color="#60a5fa" />
      </mesh>
      {/* Windows (simple planes/boxes) */}
      <mesh position={[-0.2, 1.4, 0]}>
        <boxGeometry args={[1.6, 0.6, 1.45]} />
        <meshStandardMaterial color="#bfdbfe" />
      </mesh>
      
      {/* Wheels */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[-1, 0.4, 0.8]}>
        <cylinderGeometry args={[0.4, 0.4, 0.2, 32]} />
        <meshStandardMaterial color="#1f2937" />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[1, 0.4, 0.8]}>
        <cylinderGeometry args={[0.4, 0.4, 0.2, 32]} />
        <meshStandardMaterial color="#1f2937" />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[-1, 0.4, -0.8]}>
        <cylinderGeometry args={[0.4, 0.4, 0.2, 32]} />
        <meshStandardMaterial color="#1f2937" />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[1, 0.4, -0.8]}>
        <cylinderGeometry args={[0.4, 0.4, 0.2, 32]} />
        <meshStandardMaterial color="#1f2937" />
      </mesh>
    </group>
  );
}

export function Ball(props: GroupProps) {
  const group = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (group.current) {
      group.current.rotation.x += 0.02;
      group.current.rotation.y += 0.03;
      group.current.position.y = Math.abs(Math.sin(state.clock.elapsedTime * 3)) * 1.5 - 0.5;
    }
  });

  return (
    <group {...props} ref={group}>
      <mesh>
        <sphereGeometry args={[1, 32, 32]} />
        <meshPhysicalMaterial 
          color="#a855f7" 
          roughness={0.1}
          metalness={0.1}
          clearcoat={1}
          clearcoatRoughness={0.1}
        />
      </mesh>
    </group>
  );
}

export function House(props: GroupProps) {
  const group = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (group.current) {
      group.current.rotation.y -= 0.01;
    }
  });

  return (
    <group {...props} ref={group}>
      {/* Base */}
      <mesh position={[0, -0.25, 0]}>
        <boxGeometry args={[2, 1.5, 2]} />
        <meshStandardMaterial color="#fef3c7" />
      </mesh>
      {/* Roof */}
      <mesh rotation={[0, Math.PI / 4, 0]} position={[0, 1.25, 0]}>
        <coneGeometry args={[1.6, 1.5, 4]} />
        <meshStandardMaterial color="#ef4444" />
      </mesh>
      {/* Door */}
      <mesh position={[0, -0.5, 1]}>
        <boxGeometry args={[0.5, 1, 0.1]} />
        <meshStandardMaterial color="#78350f" />
      </mesh>
    </group>
  );
}
