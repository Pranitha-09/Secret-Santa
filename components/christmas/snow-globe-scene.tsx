"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import type { ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import type { ReactNode } from "react";
import * as THREE from "three";

type SnowGlobeSceneProps = {
  shakeCount: number;
  reducedMotion: boolean;
  fallback: ReactNode;
  "aria-label": string;
};

function seeded(index: number, offset: number) {
  const value = Math.sin(index * 127.1 + offset * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

function makeStudioEnvironment() {
  const faces = Array.from({ length: 6 }, (_, index) => {
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 128;
    const context = canvas.getContext("2d");
    if (!context) return canvas;

    const gradient = context.createLinearGradient(0, 0, 0, 128);
    gradient.addColorStop(0, index % 2 === 0 ? "#1b4630" : "#6f1a22");
    gradient.addColorStop(0.52, "#b18a57");
    gradient.addColorStop(1, "#281914");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 128, 128);

    for (let light = 0; light < 2; light += 1) {
      const x = 20 + light * 62 + (index % 2) * 8;
      context.shadowColor = "rgba(255, 227, 170, 0.95)";
      context.shadowBlur = 18;
      context.fillStyle = "rgba(255, 238, 203, 0.72)";
      context.fillRect(x, 18 + light * 18, 12, 72 - light * 12);
      context.shadowBlur = 0;
    }

    return canvas;
  });

  const texture = new THREE.CubeTexture(faces);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

function StudioEnvironment() {
  const environment = useMemo(() => makeStudioEnvironment(), []);

  useEffect(() => {
    return () => environment.dispose();
  }, [environment]);

  return <primitive object={environment} attach="environment" />;
}

function Tree({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.1, 0]} castShadow>
        <cylinderGeometry args={[0.035, 0.05, 0.3, 8]} />
        <meshStandardMaterial color="#482d20" roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.25, 0]} castShadow>
        <coneGeometry args={[0.25, 0.48, 10]} />
        <meshStandardMaterial color="#0b3921" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.43, 0]} castShadow>
        <coneGeometry args={[0.19, 0.4, 10]} />
        <meshStandardMaterial color="#10482c" roughness={0.86} />
      </mesh>
      <mesh position={[0, 0.6, 0]} castShadow>
        <coneGeometry args={[0.12, 0.32, 10]} />
        <meshStandardMaterial color="#155b35" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.77, 0]}>
        <sphereGeometry args={[0.037, 12, 12]} />
        <meshStandardMaterial
          color="#f0d7a2"
          emissive="#ffc96b"
          emissiveIntensity={1.4}
          roughness={0.25}
        />
      </mesh>
      {[0, 1, 2, 3].map((light) => {
        const angle = light * Math.PI * 0.5 + 0.35;
        const height = 0.27 + (light % 2) * 0.19;
        const radius = height > 0.4 ? 0.11 : 0.17;
        return (
          <mesh
            key={light}
            position={[Math.cos(angle) * radius, height, Math.sin(angle) * radius]}
          >
            <sphereGeometry args={[0.024, 10, 10]} />
            <meshStandardMaterial
              color="#ffdf9a"
              emissive="#ffc35c"
              emissiveIntensity={1.8}
              roughness={0.28}
            />
          </mesh>
        );
      })}
    </group>
  );
}

function VillageHouse() {
  return (
    <group position={[-0.37, -0.62, 0.05]}>
      <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.62, 0.46, 0.52]} />
        <meshStandardMaterial color="#8c4736" roughness={0.82} />
      </mesh>
      <mesh position={[-0.16, 0.43, 0]} rotation={[0, 0, -0.62]} castShadow>
        <boxGeometry args={[0.39, 0.075, 0.68]} />
        <meshStandardMaterial color="#4b2020" roughness={0.76} />
      </mesh>
      <mesh position={[0.16, 0.43, 0]} rotation={[0, 0, 0.62]} castShadow>
        <boxGeometry args={[0.39, 0.075, 0.68]} />
        <meshStandardMaterial color="#4b2020" roughness={0.76} />
      </mesh>
      <mesh position={[0, 0.48, 0.02]} rotation={[0, 0, -0.2]} castShadow>
        <boxGeometry args={[0.34, 0.045, 0.6]} />
        <meshStandardMaterial color="#f3eadc" roughness={0.92} />
      </mesh>
      <mesh position={[-0.2, 0.59, -0.13]} castShadow>
        <boxGeometry args={[0.1, 0.25, 0.1]} />
        <meshStandardMaterial color="#6a382d" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.12, 0.268]}>
        <boxGeometry args={[0.115, 0.28, 0.018]} />
        <meshStandardMaterial color="#38251f" roughness={0.85} />
      </mesh>
      {[-0.18, 0.18].map((x) => (
        <group key={x} position={[x, 0.22, 0.27]}>
          <mesh>
            <boxGeometry args={[0.105, 0.11, 0.018]} />
            <meshStandardMaterial
              color="#f4c778"
              emissive="#ffb54f"
              emissiveIntensity={2.2}
              roughness={0.26}
            />
          </mesh>
          <mesh>
            <boxGeometry args={[0.018, 0.12, 0.025]} />
            <meshStandardMaterial color="#784334" roughness={0.8} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.11, 0.018, 0.025]} />
            <meshStandardMaterial color="#784334" roughness={0.8} />
          </mesh>
        </group>
      ))}
      <pointLight position={[0, 0.18, 0.4]} color="#ffbd66" intensity={1.1} distance={1.25} />
    </group>
  );
}

function SnowParticles({
  reducedMotion,
  shakeCount,
}: {
  reducedMotion: boolean;
  shakeCount: number;
}) {
  const impulse = useRef(0);
  const positionAttribute = useRef<THREE.BufferAttribute>(null);
  const velocities = useRef<Float32Array | null>(null);
  const particleCount = 150;
  const positions = useMemo(() => {
    const values = new Float32Array(particleCount * 3);
    for (let index = 0; index < particleCount; index += 1) {
      const offset = index * 3;
      values[offset] = (seeded(index, 1) - 0.5) * 1.72;
      values[offset + 1] = -0.76 + seeded(index, 2) * 1.68;
      values[offset + 2] = (seeded(index, 3) - 0.5) * 1.42;
    }
    return values;
  }, []);
  const seeds = useMemo(() => {
    const values = new Float32Array(particleCount);
    for (let index = 0; index < particleCount; index += 1) {
      values[index] = seeded(index, 4) * Math.PI * 2;
    }
    return values;
  }, []);

  if (velocities.current === null) velocities.current = new Float32Array(particleCount * 3);

  useEffect(() => {
    if (shakeCount > 0) impulse.current = 1;
  }, [shakeCount]);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const attribute = positionAttribute.current;
    const velocity = velocities.current;
    if (!attribute || !velocity) return;
    const values = attribute.array;
    const step = Math.min(delta, 0.05);
    impulse.current = Math.max(0, impulse.current - step * 0.72);
    const strength = impulse.current;

    for (let index = 0; index < particleCount; index += 1) {
      const offset = index * 3;
      const seed = seeds[index];
      const x = values[offset];
      const y = values[offset + 1];
      const z = values[offset + 2];

      velocity[offset] += Math.sin(seed + state.clock.elapsedTime * 2) * strength * step * 1.5;
      velocity[offset + 1] += strength * step * 1.15 - step * 0.12;
      velocity[offset + 2] += Math.cos(seed + state.clock.elapsedTime * 2) * strength * step * 1.5;
      velocity[offset] *= 0.992;
      velocity[offset + 1] *= 0.992;
      velocity[offset + 2] *= 0.992;

      values[offset] = x + velocity[offset] * step;
      values[offset + 1] = y + velocity[offset + 1] * step;
      values[offset + 2] = z + velocity[offset + 2] * step;

      if (values[offset + 1] < -0.78) {
        values[offset + 1] = 0.9;
        values[offset] = (seeded(index, Math.floor(state.clock.elapsedTime)) - 0.5) * 1.5;
        values[offset + 2] = (seeded(index, 6) - 0.5) * 1.25;
        velocity[offset] = 0;
        velocity[offset + 1] = 0;
        velocity[offset + 2] = 0;
      }
    }

    attribute.needsUpdate = true;
  });

  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute
          ref={positionAttribute}
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#fff4d8"
        size={0.032}
        sizeAttenuation
        transparent
        opacity={0.82}
        depthWrite={false}
      />
    </points>
  );
}

function SnowGlobeModel({
  reducedMotion,
  shakeCount,
}: {
  reducedMotion: boolean;
  shakeCount: number;
}) {
  const globe = useRef<THREE.Group>(null);
  const dragging = useRef(false);
  const pointer = useRef({ x: 0, y: 0 });
  const targetRotation = useRef({ x: 0, y: 0 });
  const returnDelay = useRef(0);
  const shake = useRef(0);
  const capturedTarget = useRef<Element | null>(null);
  const { size, invalidate } = useThree();

  useEffect(() => {
    if (shakeCount > 0) shake.current = 1;
  }, [shakeCount]);

  useFrame((state, delta) => {
    if (!globe.current) return;
    const step = Math.min(delta, 0.05);
    const time = state.clock.elapsedTime;
    const group = globe.current;

    if (!reducedMotion) {
      if (!dragging.current) {
        returnDelay.current = Math.max(0, returnDelay.current - step);
        if (returnDelay.current === 0) {
          targetRotation.current.x = THREE.MathUtils.damp(targetRotation.current.x, 0, 1.1, step);
          targetRotation.current.y = THREE.MathUtils.damp(targetRotation.current.y, 0, 1.1, step);
        }
      }
      shake.current = Math.max(0, shake.current - step * 0.82);
      const ease = 1 - Math.exp(-7 * step);
      group.rotation.x += (targetRotation.current.x + shake.current * 0.035 - group.rotation.x) * ease;
      group.rotation.y += (
        targetRotation.current.y +
        Math.sin(time * 0.25) * 0.022 +
        shake.current * Math.sin(time * 18) * 0.04 -
        group.rotation.y
      ) * ease;
      group.position.y = Math.sin(time * 0.7) * 0.025;
      const hoverScale = group.userData.hovered ? 1.014 : 1;
      group.scale.x += (hoverScale - group.scale.x) * ease;
      group.scale.y += (hoverScale - group.scale.y) * ease;
      group.scale.z += (hoverScale - group.scale.z) * ease;
    }
  });

  function handlePointerDown(event: ThreeEvent<PointerEvent>) {
    event.stopPropagation();
    const target = event.nativeEvent.currentTarget;
    if (target instanceof Element) {
      target.setPointerCapture(event.pointerId);
      capturedTarget.current = target;
    }
    dragging.current = true;
    pointer.current = { x: event.nativeEvent.clientX, y: event.nativeEvent.clientY };
    invalidate();
  }

  function handlePointerMove(event: ThreeEvent<PointerEvent>) {
    if (!dragging.current) return;
    event.stopPropagation();
    const currentX = event.nativeEvent.clientX;
    const currentY = event.nativeEvent.clientY;
    targetRotation.current.y += ((currentX - pointer.current.x) / Math.max(size.width, 1)) * Math.PI * 2.1;
    targetRotation.current.x = THREE.MathUtils.clamp(
      targetRotation.current.x + ((currentY - pointer.current.y) / Math.max(size.height, 1)) * Math.PI,
      -0.45,
      0.45,
    );
    if (reducedMotion && globe.current) {
      globe.current.rotation.x = targetRotation.current.x;
      globe.current.rotation.y = targetRotation.current.y;
    }
    pointer.current = { x: currentX, y: currentY };
    invalidate();
  }

  function handlePointerUp(event: ThreeEvent<PointerEvent>) {
    event.stopPropagation();
    const target = capturedTarget.current;
    if (target?.hasPointerCapture(event.pointerId)) {
      target.releasePointerCapture(event.pointerId);
    }
    capturedTarget.current = null;
    dragging.current = false;
    returnDelay.current = 1.2;
    invalidate();
  }

  function handlePointerCancel(event: ThreeEvent<PointerEvent>) {
    const target = capturedTarget.current;
    if (target?.hasPointerCapture(event.pointerId)) {
      target.releasePointerCapture(event.pointerId);
    }
    capturedTarget.current = null;
    dragging.current = false;
    returnDelay.current = 0;
    invalidate();
  }

  return (
    <>
      <StudioEnvironment />
      <ambientLight intensity={0.62} />
      <directionalLight
        position={[-3, 5, 5]}
        intensity={2.6}
        color="#fff0d4"
        castShadow
        shadow-mapSize={[512, 512]}
      />
      <pointLight position={[3, 1.8, 2.5]} color="#ffd18c" intensity={1.7} distance={7} />
      <pointLight position={[-3, 1, -2]} color="#ffedef" intensity={1.25} distance={8} />
      <group
        ref={globe}
        position={[0, 0, 0]}
        scale={1}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onPointerOver={(event: ThreeEvent<PointerEvent>) => {
          event.stopPropagation();
          if (globe.current) globe.current.userData.hovered = true;
        }}
        onPointerOut={(event: ThreeEvent<PointerEvent>) => {
          event.stopPropagation();
          if (globe.current) globe.current.userData.hovered = false;
        }}
      >
        <mesh position={[0, -1.02, 0]} receiveShadow>
          <circleGeometry args={[1.18, 64]} />
          <meshStandardMaterial color="#f5eee2" roughness={0.94} />
        </mesh>
        <mesh position={[-0.75, -0.92, -0.1]} scale={[0.4, 0.16, 0.35]}>
          <sphereGeometry args={[1, 24, 16]} />
          <meshStandardMaterial color="#fffaf0" roughness={0.95} />
        </mesh>
        <mesh position={[0.68, -0.93, 0.06]} scale={[0.46, 0.14, 0.35]}>
          <sphereGeometry args={[1, 24, 16]} />
          <meshStandardMaterial color="#f8f3e8" roughness={0.96} />
        </mesh>
        <VillageHouse />
        <Tree position={[0.52, -0.83, 0.18]} scale={0.94} />
        <Tree position={[0.86, -0.88, -0.3]} scale={0.68} />
        <Tree position={[-0.92, -0.86, -0.2]} scale={0.72} />
        <Tree position={[-0.76, -0.82, 0.3]} scale={0.55} />
        <SnowParticles reducedMotion={reducedMotion} shakeCount={shakeCount} />

        <mesh position={[0, -1.42, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.88, 0.78, 0.3, 64]} />
          <meshStandardMaterial color="#51291e" roughness={0.42} metalness={0.08} />
        </mesh>
        <mesh position={[0, -1.29, 0]} castShadow>
          <cylinderGeometry args={[0.92, 0.88, 0.055, 64]} />
          <meshStandardMaterial color="#d8bd88" metalness={0.76} roughness={0.27} />
        </mesh>
        <mesh position={[0, -1.55, 0]} castShadow>
          <cylinderGeometry args={[0.82, 0.91, 0.09, 64]} />
          <meshStandardMaterial color="#351d18" roughness={0.46} metalness={0.12} />
        </mesh>
        <mesh position={[0, -1.61, 0]} castShadow>
          <cylinderGeometry args={[0.87, 0.87, 0.025, 64]} />
          <meshStandardMaterial color="#d8bd88" metalness={0.78} roughness={0.25} />
        </mesh>
        <mesh position={[0, -1.42, 0]}>
          <cylinderGeometry args={[0.66, 0.66, 0.012, 64]} />
          <meshStandardMaterial color="#70402a" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.06, 0]}>
          <sphereGeometry args={[1.55, 64, 48]} />
          <meshPhysicalMaterial
            color="#fffaf3"
            roughness={0.045}
            metalness={0}
            transmission={0.94}
            thickness={0.34}
            ior={1.32}
            clearcoat={1}
            clearcoatRoughness={0.035}
            attenuationColor="#f8eee3"
            attenuationDistance={4.5}
          />
        </mesh>
        <mesh position={[-0.62, 0.68, 1.15]} rotation={[0.18, -0.42, -0.32]}>
          <capsuleGeometry args={[0.035, 0.36, 8, 12]} />
          <meshBasicMaterial color="#fff9ee" transparent opacity={0.22} />
        </mesh>
        <mesh position={[0.93, 0.55, 1.05]} rotation={[0.1, 0.56, 0.3]}>
          <capsuleGeometry args={[0.018, 0.2, 8, 10]} />
          <meshBasicMaterial color="#fff4dd" transparent opacity={0.3} />
        </mesh>
      </group>
    </>
  );
}

export default function SnowGlobeScene({
  shakeCount,
  reducedMotion,
  fallback,
  "aria-label": ariaLabel,
}: SnowGlobeSceneProps) {
  return (
    <Canvas
      aria-label={ariaLabel}
      role="img"
      className="snow-globe-canvas"
      camera={{ position: [0, 0.15, 6.7], fov: 34 }}
      dpr={[1, 1.5]}
      shadows="percentage"
      frameloop={reducedMotion ? "demand" : "always"}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      fallback={fallback}
    >
      <SnowGlobeModel reducedMotion={reducedMotion} shakeCount={shakeCount} />
    </Canvas>
  );
}
