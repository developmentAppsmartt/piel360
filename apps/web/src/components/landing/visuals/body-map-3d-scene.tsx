"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RISK_COLORS } from "@/components/analyses/derma-risk";
import { type Gender, useBodyModel } from "@/lib/body-model";
import { placeSavedPoint } from "@/lib/body-placement";
import { SAMPLE_POINTS } from "./body-map-points";

/** La figura con sus lesiones de muestra, oscilando de lado a lado para que
 * se vea en 3D sin perder la vista frontal. */
function Figure({ gender }: { gender: Gender }) {
  const model = useBodyModel(gender);
  const group = useRef<THREE.Group>(null);
  const markers = useMemo(
    () =>
      SAMPLE_POINTS[gender].map((point) => ({
        risk: point.risk,
        position: placeSavedPoint(model, new THREE.Vector3(...point.at)),
      })),
    [model, gender],
  );

  useFrame(({ clock }) => {
    if (group.current) group.current.rotation.y = Math.sin(clock.elapsedTime * 0.45) * 0.55;
  });

  return (
    <group ref={group}>
      <primitive object={model} />
      {markers.map(({ risk, position }, i) => (
        <mesh key={i} position={position}>
          <sphereGeometry args={[0.03, 16, 16]} />
          <meshBasicMaterial color={RISK_COLORS[risk]} />
        </mesh>
      ))}
    </group>
  );
}

/** R3F apunta la cámara al origen (los pies de la figura): se apunta al
 * centro, a 1 m de alto, que es donde `normalizeModel` deja la figura. */
function AimCamera() {
  const camera = useThree((state) => state.camera);
  useEffect(() => {
    camera.lookAt(0, 1, 0);
  }, [camera]);
  return null;
}

/** Un lienzo por figura. Sin controles: en la landing el gesto es el scroll
 * de la página, no girar el modelo. */
export default function BodyMap3DScene({ gender }: { gender: Gender }) {
  return (
    <Canvas camera={{ position: [0, 1, 5], fov: 30 }} dpr={[1, 2]} className="size-full">
      <AimCamera />
      <ambientLight intensity={0.8} />
      <directionalLight position={[2, 3, 4]} intensity={1.1} />
      <Suspense fallback={null}>
        <Figure gender={gender} />
      </Suspense>
    </Canvas>
  );
}
