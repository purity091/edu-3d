import { Canvas } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei/core/ContactShadows.js';
import { Environment } from '@react-three/drei/core/Environment.js';
import { OrbitControls } from '@react-three/drei/core/OrbitControls.js';
import { Suspense } from 'react';
import type { WordData } from '../../data/words';
import Product3DViewer from './Product3DViewer';

interface SceneViewerProps {
  activeWord: WordData;
}

export default function SceneViewer({ activeWord }: SceneViewerProps) {
  const Model = activeWord.Model;

  if (activeWord.glbPath) {
    return (
      <div className="h-[50vh] min-h-[380px] w-full overflow-hidden rounded-3xl border-4 border-white bg-sky-50 shadow-inner md:h-[60vh]">
        <Product3DViewer src={activeWord.glbPath} alt={activeWord.word} labels={activeWord.labels} />
      </div>
    );
  }

  if (!Model) {
    return null;
  }

  return (
    <div className="relative h-[50vh] w-full overflow-hidden rounded-3xl border-4 border-white bg-gradient-to-b from-sky-200 to-sky-50 shadow-inner md:h-[60vh]">
      <Canvas camera={{ position: [0, 2, 6], fov: 45 }} className="absolute inset-0 z-10">
        <ambientLight intensity={0.6} />
        <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
        <pointLight position={[-10, -10, -10]} intensity={0.5} />

        <Suspense fallback={null}>
          <Model position={[0, 0, 0]} />
          <Environment preset="city" />
          <ContactShadows position={[0, -1.5, 0]} opacity={0.4} scale={10} blur={2} far={4} />
        </Suspense>

        <OrbitControls
          enablePan={false}
          minPolarAngle={Math.PI / 4}
          maxPolarAngle={Math.PI / 2}
          minDistance={3}
          maxDistance={10}
        />
      </Canvas>
    </div>
  );
}
