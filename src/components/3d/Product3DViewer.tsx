import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei/core/ContactShadows.js';
import { OrbitControls } from '@react-three/drei/core/OrbitControls.js';
import { useAnimations } from '@react-three/drei/core/useAnimations.js';
import { useGLTF } from '@react-three/drei/core/Gltf.js';
import { Suspense, useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { RotateCcw, Tags, ZoomIn, ZoomOut } from 'lucide-react';
import * as THREE from 'three';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';

export type ModelLabel = {
  id: string;
  text: string;
  position: [number, number, number];
  color?: string;
};

interface Product3DViewerProps {
  src: string;
  alt?: string;
  className?: string;
  labels?: ModelLabel[];
}

type CameraCommand = {
  id: number;
  type: 'zoom-in' | 'zoom-out' | 'reset';
};

type ScreenLabel = ModelLabel & {
  x: number;
  y: number;
  visible: boolean;
};

interface LoadedModelProps {
  src: string;
  labels: ModelLabel[];
  labelsVisible: boolean;
  onLabelsUpdate: (labels: ScreenLabel[]) => void;
}

function prepareMaterial(material: THREE.Material) {
  material.side = THREE.DoubleSide;
  material.needsUpdate = true;

  if (material instanceof THREE.MeshStandardMaterial || material instanceof THREE.MeshPhysicalMaterial) {
    material.roughness = Math.max(material.roughness ?? 0.65, 0.72);
    material.metalness = Math.min(material.metalness ?? 0, 0.05);
    material.envMapIntensity = 1.8;

    if (material.map) {
      material.map.colorSpace = THREE.SRGBColorSpace;
      material.map.needsUpdate = true;
      material.color.set(0xffffff);
    }

    if (material.emissiveMap) {
      material.emissiveMap.colorSpace = THREE.SRGBColorSpace;
      material.emissiveMap.needsUpdate = true;
    }

    if (material.alphaTest > 0.45) {
      material.alphaTest = 0.15;
    }
  }
}

function LoadedModel({ src, labels, labelsVisible, onLabelsUpdate }: LoadedModelProps) {
  const rootRef = useRef<THREE.Group>(null);
  const frameCountRef = useRef(0);
  const lastLabelsRef = useRef('');
  const { camera, size } = useThree();
  const gltf = useGLTF(src);
  const scene = useMemo(() => {
    const model = clone(gltf.scene) as THREE.Group;

    model.traverse((object) => {
      object.frustumCulled = false;

      if (!(object instanceof THREE.Mesh)) {
        return;
      }

      object.castShadow = true;
      object.receiveShadow = true;

      const materials = Array.isArray(object.material) ? object.material : [object.material];
      materials.forEach((material) => {
        if (material) {
          prepareMaterial(material);
        }
      });
    });

    model.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(model);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxAxis = Math.max(size.x, size.y, size.z);
    const scale = maxAxis > 0 ? 3.2 / maxAxis : 1;

    model.scale.setScalar(scale);
    model.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
    model.updateMatrixWorld(true);

    return model;
  }, [gltf.scene]);

  const { actions } = useAnimations(gltf.animations, rootRef);

  useEffect(() => {
    const actionName =
      Object.keys(actions).find((name) => /idle|walk|run/i.test(name)) ?? Object.keys(actions)[0];

    if (!actionName) {
      return;
    }

    const action = actions[actionName];
    action?.reset().fadeIn(0.2).play();

    return () => {
      action?.fadeOut(0.2);
    };
  }, [actions]);

  useFrame((_, delta) => {
    if (rootRef.current) {
      rootRef.current.rotation.y += delta * 0.28;
    }

    if (!labelsVisible || !rootRef.current || labels.length === 0) {
      return;
    }

    frameCountRef.current += 1;
    if (frameCountRef.current % 3 !== 0) {
      return;
    }

    rootRef.current.updateMatrixWorld(true);

    const nextLabels = labels.map((label) => {
      const projected = new THREE.Vector3(...label.position)
        .applyMatrix4(rootRef.current!.matrixWorld)
        .project(camera);

      const x = Math.round((projected.x * 0.5 + 0.5) * size.width);
      const y = Math.round((-projected.y * 0.5 + 0.5) * size.height);

      return {
        ...label,
        x,
        y,
        visible: projected.z > -1 && projected.z < 1,
      };
    });

    const serialized = JSON.stringify(nextLabels);
    if (serialized !== lastLabelsRef.current) {
      lastLabelsRef.current = serialized;
      onLabelsUpdate(nextLabels);
    }
  });

  return (
    <group ref={rootRef}>
      <primitive object={scene} />
      {labelsVisible &&
        labels.map((label) => (
          <mesh key={label.id} position={label.position}>
            <sphereGeometry args={[0.045, 16, 16]} />
            <meshStandardMaterial color={label.color ?? '#0ea5e9'} emissive={label.color ?? '#0ea5e9'} emissiveIntensity={0.35} />
          </mesh>
        ))}
    </group>
  );
}

function CameraCommandHandler({
  command,
  controlsRef,
}: {
  command: CameraCommand | null;
  controlsRef: RefObject<any>;
}) {
  const { camera } = useThree();

  useEffect(() => {
    if (!command) {
      return;
    }

    const controls = controlsRef.current;
    const target = controls?.target ?? new THREE.Vector3(0, 0, 0);

    if (command.type === 'reset') {
      camera.position.set(0, 1.4, 5.2);
      if (controls) {
        controls.target.set(0, 0, 0);
        controls.update();
      }
      return;
    }

    const direction = new THREE.Vector3().subVectors(camera.position, target);
    const distance = direction.length();
    const nextDistance = THREE.MathUtils.clamp(
      command.type === 'zoom-in' ? distance * 0.72 : distance * 1.28,
      1.8,
      9,
    );

    camera.position.copy(target).add(direction.normalize().multiplyScalar(nextDistance));
    camera.updateProjectionMatrix();
    controls?.update();
  }, [camera, command, controlsRef]);

  return null;
}

function LoadingFallback() {
  return (
    <mesh>
      <sphereGeometry args={[0.45, 32, 32]} />
      <meshStandardMaterial color="#38bdf8" roughness={0.55} />
    </mesh>
  );
}

export default function Product3DViewer({ src, className = '', labels = [] }: Product3DViewerProps) {
  const controlsRef = useRef<any>(null);
  const [cameraCommand, setCameraCommand] = useState<CameraCommand | null>(null);
  const [labelsVisible, setLabelsVisible] = useState(labels.length > 0);
  const [screenLabels, setScreenLabels] = useState<ScreenLabel[]>([]);

  useEffect(() => {
    setLabelsVisible(labels.length > 0);
    setScreenLabels([]);
  }, [labels, src]);

  const runCameraCommand = (type: CameraCommand['type']) => {
    setCameraCommand({ type, id: Date.now() });
  };

  return (
    <div className={`relative h-full min-h-[380px] w-full overflow-hidden bg-sky-50 ${className}`}>
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 1.4, 5.2], fov: 34 }}
        gl={{ antialias: true, alpha: false }}
        onCreated={({ gl }) => {
          gl.outputColorSpace = THREE.SRGBColorSpace;
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.35;
          gl.setClearColor('#e8f7ff');
        }}
      >
        <ambientLight intensity={1.25} />
        <hemisphereLight args={['#ffffff', '#b9d8ea', 1.4]} />
        <directionalLight position={[4, 7, 5]} intensity={2.2} castShadow />
        <directionalLight position={[-5, 3, -4]} intensity={0.9} />
        <pointLight position={[0, 3, 4]} intensity={1.1} color="#ffffff" />

        <Suspense fallback={<LoadingFallback />}>
          <LoadedModel
            src={src}
            labels={labels}
            labelsVisible={labelsVisible}
            onLabelsUpdate={setScreenLabels}
          />
          <ContactShadows position={[0, -1.65, 0]} opacity={0.28} scale={8} blur={2.8} far={5} />
        </Suspense>

        <CameraCommandHandler command={cameraCommand} controlsRef={controlsRef} />
        <OrbitControls
          ref={controlsRef}
          makeDefault
          enablePan={false}
          minDistance={2.4}
          maxDistance={8}
          minPolarAngle={Math.PI / 5}
          maxPolarAngle={Math.PI / 2}
        />
      </Canvas>

      {labelsVisible &&
        screenLabels.map((label) => (
          <div
            key={label.id}
            className="pointer-events-none absolute z-20 flex -translate-x-1/2 -translate-y-full items-center gap-2 rounded-full border border-white/80 bg-white/90 px-3 py-1.5 text-xs font-black text-slate-700 shadow-lg backdrop-blur"
            style={{
              left: label.x,
              top: label.y - 10,
              opacity: label.visible ? 1 : 0,
            }}
          >
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: label.color ?? '#0ea5e9' }}
            />
            {label.text}
          </div>
        ))}

      <div className="absolute bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/80 bg-white/90 p-1.5 shadow-xl backdrop-blur">
        <button
          type="button"
          onClick={() => runCameraCommand('zoom-in')}
          className="grid h-10 w-10 place-items-center rounded-full text-slate-700 transition hover:bg-sky-100 hover:text-sky-700"
          title="Zoom in"
          aria-label="Zoom in"
        >
          <ZoomIn className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => runCameraCommand('zoom-out')}
          className="grid h-10 w-10 place-items-center rounded-full text-slate-700 transition hover:bg-sky-100 hover:text-sky-700"
          title="Zoom out"
          aria-label="Zoom out"
        >
          <ZoomOut className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => runCameraCommand('reset')}
          className="grid h-10 w-10 place-items-center rounded-full text-slate-700 transition hover:bg-sky-100 hover:text-sky-700"
          title="Reset view"
          aria-label="Reset view"
        >
          <RotateCcw className="h-5 w-5" />
        </button>
        {labels.length > 0 && (
          <button
            type="button"
            onClick={() => setLabelsVisible((visible) => !visible)}
            className={`grid h-10 w-10 place-items-center rounded-full transition ${
              labelsVisible ? 'bg-sky-500 text-white' : 'text-slate-700 hover:bg-sky-100 hover:text-sky-700'
            }`}
            title="Toggle labels"
            aria-label="Toggle labels"
          >
            <Tags className="h-5 w-5" />
          </button>
        )}
      </div>
    </div>
  );
}
