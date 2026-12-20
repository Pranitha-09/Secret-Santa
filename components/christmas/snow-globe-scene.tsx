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
    gradient.addColorStop(0, "#202a25");
    gradient.addColorStop(0.52, "#465149");
    gradient.addColorStop(1, "#171d1a");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 128, 128);

    context.shadowColor = "rgba(255, 239, 209, 0.58)";
    context.shadowBlur = 22;
    context.fillStyle = "rgba(255, 246, 225, 0.5)";
    context.fillRect(26 + (index % 2) * 12, 18, 9, 76);
    context.shadowBlur = 0;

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

const treeTiers = [
  { y: 0.28, radius: 0.29, height: 0.46 },
  { y: 0.48, radius: 0.23, height: 0.4 },
  { y: 0.67, radius: 0.17, height: 0.34 },
  { y: 0.84, radius: 0.115, height: 0.28 },
];

function Tree({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.12, 0]} castShadow>
        <cylinderGeometry args={[0.035, 0.05, 0.3, 8]} />
        <meshStandardMaterial color="#382b20" roughness={0.86} />
      </mesh>
      {treeTiers.map((tier, tierIndex) => (
        <group key={tierIndex} rotation={[0, tierIndex * 0.41, 0]}>
          <mesh position={[0, tier.y, 0]} castShadow receiveShadow>
            <coneGeometry args={[tier.radius, tier.height, 12]} />
            <meshStandardMaterial
              color={tierIndex % 2 === 0 ? "#0b3524" : "#10442c"}
              roughness={0.82}
            />
          </mesh>
          {[0, 1, 2].map((snowIndex) => {
            const angle = (snowIndex * Math.PI * 2) / 3 + tierIndex * 0.53;
            const branchRadius = tier.radius * 0.68;
            return (
              <mesh
                key={snowIndex}
                position={[
                  Math.cos(angle) * branchRadius,
                  tier.y + tier.height * 0.16,
                  Math.sin(angle) * branchRadius,
                ]}
                scale={[0.075, 0.024, 0.052]}
                castShadow
              >
                <sphereGeometry args={[1, 10, 8]} />
                <meshStandardMaterial color="#f4f1e8" roughness={0.94} />
              </mesh>
            );
          })}
        </group>
      ))}
      {[0, 1, 2, 3].map((light) => {
        const angle = light * 2.18 + 0.25;
        const y = 0.34 + (light % 2) * 0.25;
        const radius = y > 0.48 ? 0.105 : 0.175;
        return (
          <mesh key={light} position={[Math.cos(angle) * radius, y, Math.sin(angle) * radius]}>
            <sphereGeometry args={[0.021, 10, 10]} />
            <meshStandardMaterial
              color="#ffe7b5"
              emissive="#ffd078"
              emissiveIntensity={1.1}
              roughness={0.32}
            />
          </mesh>
        );
      })}
      <mesh position={[0, 1.01, 0]}>
        <sphereGeometry args={[0.026, 12, 12]} />
        <meshStandardMaterial color="#e7c789" emissive="#a77c37" emissiveIntensity={0.35} />
      </mesh>
    </group>
  );
}

function terrainHeight(x: number, z: number) {
  const radius = Math.sqrt(x * x + z * z);
  const hillOne = 0.2 * Math.exp(-(((x + 0.44) / 0.34) ** 2 + ((z + 0.02) / 0.43) ** 2));
  const hillTwo = 0.18 * Math.exp(-(((x - 0.47) / 0.39) ** 2 + ((z + 0.3) / 0.35) ** 2));
  const hillThree = 0.14 * Math.exp(-(((x + 0.78) / 0.24) ** 2 + ((z - 0.42) / 0.3) ** 2));
  const edge = Math.max(0, 1 - (x * x + z * z) / 1.55);
  const ripple = 0.02 * Math.sin(x * 8 + z * 3) * Math.cos(z * 7 - x * 2);
  const rimWave = 0.06 * Math.cos(Math.atan2(z, x) * 5 + 0.6) * (radius / 1.22) ** 4;
  return -1.06 + (hillOne + hillTwo + hillThree + ripple) * edge + rimWave;
}

function makeSnowTerrain() {
  const segments = 64;
  const rings = 12;
  const radius = 1.22;
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const lowSnow = new THREE.Color("#e5e3dd");
  const freshSnow = new THREE.Color("#fffaf0");

  function addVertex(x: number, z: number, y: number, blend: number) {
    positions.push(x, y, z);
    const color = lowSnow.clone().lerp(freshSnow, blend);
    colors.push(color.r, color.g, color.b);
  }

  addVertex(0, 0, terrainHeight(0, 0), 0.94);
  for (let ring = 1; ring <= rings; ring += 1) {
    const ringRadius = (radius * ring) / rings;
    for (let segment = 0; segment < segments; segment += 1) {
      const angle = (segment / segments) * Math.PI * 2;
      const x = Math.cos(angle) * ringRadius;
      const z = Math.sin(angle) * ringRadius;
      const height = terrainHeight(x, z);
      addVertex(x, z, height, THREE.MathUtils.clamp(0.82 + (height + 1.06) * 1.2, 0, 1));
    }
  }

  for (let segment = 0; segment < segments; segment += 1) {
    const next = (segment + 1) % segments;
    indices.push(0, 1 + next, 1 + segment);
  }

  for (let ring = 1; ring < rings; ring += 1) {
    const innerStart = 1 + (ring - 1) * segments;
    const outerStart = 1 + ring * segments;
    for (let segment = 0; segment < segments; segment += 1) {
      const next = (segment + 1) % segments;
      const a = innerStart + segment;
      const b = innerStart + next;
      const c = outerStart + segment;
      const d = outerStart + next;
      indices.push(a, b, c, b, d, c);
    }
  }

  const edgeStart = 1 + (rings - 1) * segments;
  const lowerStart = positions.length / 3;
  for (let segment = 0; segment < segments; segment += 1) {
    const angle = (segment / segments) * Math.PI * 2;
    addVertex(Math.cos(angle) * radius, Math.sin(angle) * radius, -1.25, 0.58);
  }
  for (let segment = 0; segment < segments; segment += 1) {
    const next = (segment + 1) % segments;
    indices.push(edgeStart + segment, edgeStart + next, lowerStart + segment);
    indices.push(edgeStart + next, lowerStart + next, lowerStart + segment);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function SnowyTerrain() {
  const geometry = useMemo(() => makeSnowTerrain(), []);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh geometry={geometry} receiveShadow>
      <meshStandardMaterial vertexColors roughness={0.96} />
    </mesh>
  );
}

function makeWinterSkyTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  if (!context) return new THREE.CanvasTexture(canvas);

  const gradient = context.createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, "#1a3027");
  gradient.addColorStop(0.48, "#435b49");
  gradient.addColorStop(0.74, "#75836e");
  gradient.addColorStop(1, "#a9aa97");
  context.fillStyle = gradient;
  context.fillRect(0, 0, canvas.width, canvas.height);

  for (let index = 0; index < 18; index += 1) {
    const x = 18 + seeded(index, 90) * 220;
    const y = 28 + seeded(index, 91) * 142;
    const radius = 0.6 + seeded(index, 92) * 1.1;
    context.beginPath();
    context.fillStyle = `rgba(255, 228, 172, ${0.22 + seeded(index, 93) * 0.34})`;
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function WinterSkyBackdrop() {
  const texture = useMemo(() => makeWinterSkyTexture(), []);

  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <mesh position={[0, 0.06, 0]} renderOrder={-1}>
      <sphereGeometry args={[1.48, 64, 48]} />
      <meshBasicMaterial map={texture} side={THREE.BackSide} toneMapped={false} />
    </mesh>
  );
}

function VillageHouse() {
  const houseX = -0.35;
  const houseZ = -0.1;
  return (
    <group position={[houseX, terrainHeight(houseX, houseZ) + 0.07, houseZ]}>
      <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.62, 0.46, 0.52]} />
        <meshStandardMaterial color="#83503a" roughness={0.78} />
      </mesh>
      <mesh position={[-0.16, 0.43, 0]} rotation={[0, 0, -0.62]} castShadow receiveShadow>
        <boxGeometry args={[0.4, 0.085, 0.69]} />
        <meshStandardMaterial color="#4c2322" roughness={0.64} metalness={0.08} />
      </mesh>
      <mesh position={[0.16, 0.43, 0]} rotation={[0, 0, 0.62]} castShadow receiveShadow>
        <boxGeometry args={[0.4, 0.085, 0.69]} />
        <meshStandardMaterial color="#4c2322" roughness={0.64} metalness={0.08} />
      </mesh>
      <mesh position={[-0.16, 0.49, 0.02]} rotation={[0, 0, -0.62]} receiveShadow>
        <boxGeometry args={[0.4, 0.035, 0.7]} />
        <meshStandardMaterial color="#f3f0e8" roughness={0.94} />
      </mesh>
      <mesh position={[0.16, 0.49, 0.02]} rotation={[0, 0, 0.62]} receiveShadow>
        <boxGeometry args={[0.4, 0.035, 0.7]} />
        <meshStandardMaterial color="#f3f0e8" roughness={0.94} />
      </mesh>
      <mesh position={[-0.2, 0.59, -0.13]} castShadow>
        <boxGeometry args={[0.1, 0.25, 0.1]} />
        <meshStandardMaterial color="#5c392f" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.12, 0.268]} castShadow>
        <boxGeometry args={[0.115, 0.28, 0.018]} />
        <meshStandardMaterial color="#38251f" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.29, 0.282]}>
        <boxGeometry args={[0.14, 0.025, 0.025]} />
        <meshStandardMaterial color="#d5b77c" metalness={0.58} roughness={0.38} />
      </mesh>
      {[-0.18, 0.18].map((x) => (
        <group key={x} position={[x, 0.22, 0.27]}>
          <mesh>
            <boxGeometry args={[0.105, 0.11, 0.018]} />
            <meshStandardMaterial
              color="#ffc978"
              emissive="#ffad43"
              emissiveIntensity={1.55}
              roughness={0.28}
            />
          </mesh>
          <mesh>
            <boxGeometry args={[0.018, 0.12, 0.025]} />
            <meshStandardMaterial color="#704334" roughness={0.76} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.11, 0.018, 0.025]} />
            <meshStandardMaterial color="#704334" roughness={0.76} />
          </mesh>
        </group>
      ))}
      <pointLight position={[0, 0.2, 0.42]} color="#ffbd70" intensity={0.75} distance={1.1} />
    </group>
  );
}

function Present({
  position,
  color,
  size,
}: {
  position: [number, number, number];
  color: string;
  size: number;
}) {
  return (
    <group position={position} rotation={[0, 0.28, 0]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[size, size * 0.62, size * 0.68]} />
        <meshStandardMaterial color={color} roughness={0.48} />
      </mesh>
      <mesh position={[0, size * 0.32, 0]} castShadow>
        <boxGeometry args={[size * 1.04, size * 0.13, size * 0.72]} />
        <meshStandardMaterial color="#d8bd88" metalness={0.42} roughness={0.36} />
      </mesh>
      <mesh>
        <boxGeometry args={[size * 0.12, size * 0.66, size * 0.72]} />
        <meshStandardMaterial color="#e1c98f" metalness={0.28} roughness={0.42} />
      </mesh>
      <mesh>
        <boxGeometry args={[size, size * 0.66, size * 0.12]} />
        <meshStandardMaterial color="#e1c98f" metalness={0.28} roughness={0.42} />
      </mesh>
    </group>
  );
}

function makeGlassArc(side: number, start: number, end: number) {
  const sphereRadius = 1.554;
  const x = side * 1.29;
  const points = Array.from({ length: 20 }, (_, index) => {
    const progress = index / 19;
    const y = 0.06 + start + (end - start) * progress;
    const z = Math.sqrt(Math.max(0, sphereRadius ** 2 - x ** 2 - (y - 0.06) ** 2));
    return new THREE.Vector3(x, y, z + 0.006);
  });
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 32, 0.007, 6, false);
}

function GlassHighlights() {
  const arcs = useMemo(() => [makeGlassArc(-1, -0.46, 0.58), makeGlassArc(1, -0.18, 0.48)], []);

  useEffect(() => () => arcs.forEach((arc) => arc.dispose()), [arcs]);

  return (
    <>
      {arcs.map((geometry, index) => (
        <mesh key={index} geometry={geometry} renderOrder={2}>
          <meshBasicMaterial
            color="#fffdf7"
            transparent
            opacity={index === 0 ? 0.4 : 0.24}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      ))}
    </>
  );
}

function randomSnowPosition(index: number, seedOffset: number, y?: number) {
  const height = y ?? -0.64 + seeded(index, seedOffset + 1) * 1.58;
  const verticalDistance = height - 0.06;
  const horizontalLimit = Math.sqrt(Math.max(0, 1.38 ** 2 - verticalDistance ** 2));
  const angle = seeded(index, seedOffset + 2) * Math.PI * 2;
  const radius = horizontalLimit * Math.sqrt(seeded(index, seedOffset + 3)) * 0.94;
  return [
    Math.cos(angle) * radius,
    height,
    Math.sin(angle) * radius,
  ] as const;
}

function SnowField({
  count,
  size,
  normalOpacity,
  peakOpacity,
  seedOffset,
  impulse,
  reducedMotion,
}: {
  count: number;
  size: number;
  normalOpacity: number;
  peakOpacity: number;
  seedOffset: number;
  impulse: React.RefObject<number>;
  reducedMotion: boolean;
}) {
  const positionAttribute = useRef<THREE.BufferAttribute>(null);
  const material = useRef<THREE.PointsMaterial>(null);
  const positions = useMemo(() => {
    const values = new Float32Array(count * 3);
    for (let index = 0; index < count; index += 1) {
      values.set(randomSnowPosition(index, seedOffset), index * 3);
    }
    return values;
  }, [count, seedOffset]);
  const phases = useMemo(() => {
    const values = new Float32Array(count);
    for (let index = 0; index < count; index += 1) {
      values[index] = seeded(index, seedOffset + 4) * Math.PI * 2;
    }
    return values;
  }, [count, seedOffset]);
  const speeds = useMemo(() => {
    const values = new Float32Array(count);
    for (let index = 0; index < count; index += 1) {
      values[index] = 0.12 + seeded(index, seedOffset + 5) * 0.16;
    }
    return values;
  }, [count, seedOffset]);
  const velocities = useRef(new Float32Array(count * 3));

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const attribute = positionAttribute.current;
    const snowMaterial = material.current;
    if (!attribute || !snowMaterial) return;
    const values = attribute.array as Float32Array;
    const velocity = velocities.current;
    const step = Math.min(delta, 0.04);
    const gust = impulse.current;
    const elapsed = state.clock.elapsedTime;
    const sphereRadius = 1.38;
    const floor = -0.73;

    snowMaterial.opacity = normalOpacity + (peakOpacity - normalOpacity) * gust;
    snowMaterial.size = size * (1 + gust * 0.32);

    for (let index = 0; index < count; index += 1) {
      const offset = index * 3;
      const x = values[offset];
      const y = values[offset + 1];
      const z = values[offset + 2];
      const phase = phases[index] + elapsed * 0.42;

      velocity[offset] += (-z * gust * 1.45 + Math.sin(phase) * 0.018) * step;
      velocity[offset + 1] += gust * 0.42 * step;
      velocity[offset + 2] += (x * gust * 1.45 + Math.cos(phase * 0.83) * 0.015) * step;
      velocity[offset] *= 0.985;
      velocity[offset + 1] *= 0.97;
      velocity[offset + 2] *= 0.985;

      values[offset] = x + velocity[offset] * step;
      values[offset + 1] = y + (velocity[offset + 1] - speeds[index]) * step;
      values[offset + 2] = z + velocity[offset + 2] * step;

      const dx = values[offset];
      const dy = values[offset + 1] - 0.06;
      const dz = values[offset + 2];
      const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (distance > sphereRadius) {
        const nx = dx / distance;
        const ny = dy / distance;
        const nz = dz / distance;
        values[offset] = nx * sphereRadius;
        values[offset + 1] = 0.06 + ny * sphereRadius;
        values[offset + 2] = nz * sphereRadius;
        const normalVelocity = velocity[offset] * nx + velocity[offset + 1] * ny + velocity[offset + 2] * nz;
        velocity[offset] = (velocity[offset] - 2 * normalVelocity * nx) * 0.48;
        velocity[offset + 1] = (velocity[offset + 1] - 2 * normalVelocity * ny) * 0.48;
        velocity[offset + 2] = (velocity[offset + 2] - 2 * normalVelocity * nz) * 0.48;
      }

      if (values[offset + 1] < floor) {
        values.set(randomSnowPosition(index, seedOffset + 10, 0.84 + seeded(index, seedOffset + 11) * 0.12), offset);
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
        ref={material}
        color="#fff8e9"
        size={size}
        sizeAttenuation
        transparent
        opacity={normalOpacity}
        depthWrite={false}
      />
    </points>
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

  useEffect(() => {
    if (shakeCount > 0) impulse.current = 1;
  }, [shakeCount]);

  useFrame((_, delta) => {
    if (!reducedMotion) impulse.current = Math.max(0, impulse.current - Math.min(delta, 0.04) * 0.48);
  });

  return (
    <>
      <SnowField
        count={128}
        size={0.015}
        normalOpacity={0.52}
        peakOpacity={0.85}
        seedOffset={1}
        impulse={impulse}
        reducedMotion={reducedMotion}
      />
      <SnowField
        count={48}
        size={0.025}
        normalOpacity={0.46}
        peakOpacity={0.82}
        seedOffset={31}
        impulse={impulse}
        reducedMotion={reducedMotion}
      />
      <SnowField
        count={18}
        size={0.039}
        normalOpacity={0.38}
        peakOpacity={0.76}
        seedOffset={67}
        impulse={impulse}
        reducedMotion={reducedMotion}
      />
      <SnowField
        count={28}
        size={0.023}
        normalOpacity={0.035}
        peakOpacity={0.72}
        seedOffset={101}
        impulse={impulse}
        reducedMotion={reducedMotion}
      />
    </>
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
  const baseScale = 0.9;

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
      group.rotation.x += (targetRotation.current.x + shake.current * 0.012 - group.rotation.x) * ease;
      group.rotation.y += (
        targetRotation.current.y +
        Math.sin(time * 0.25) * 0.022 +
        shake.current * Math.sin(time * 14) * 0.012 -
        group.rotation.y
      ) * ease;
      group.position.y = Math.sin(time * 0.7) * 0.025;
      const hoverScale = baseScale * (group.userData.hovered ? 1.014 : 1);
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
      <ambientLight intensity={0.5} color="#e8eadf" />
      <directionalLight
        position={[-3, 5, 5]}
        intensity={2.15}
        color="#fff0d4"
        castShadow
        shadow-mapSize={[512, 512]}
      />
      <pointLight position={[3, 1.8, 2.5]} color="#ffd18c" intensity={0.95} distance={6} />
      <pointLight position={[-3, 1, -2]} color="#c9d8ce" intensity={0.7} distance={7} />
      <group
        ref={globe}
        position={[0, 0, 0]}
        scale={baseScale}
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
        <WinterSkyBackdrop />
        <SnowyTerrain />
        <VillageHouse />
        <Tree
          position={[-0.87, terrainHeight(-0.87, -0.46) + 0.05, -0.46]}
          scale={0.72}
        />
        <Tree position={[-0.1, terrainHeight(-0.1, -0.72) + 0.05, -0.72]} scale={0.58} />
        <Tree position={[0.78, terrainHeight(0.78, -0.48) + 0.05, -0.48]} scale={0.7} />
        <Tree position={[-0.97, terrainHeight(-0.97, 0.35) + 0.05, 0.35]} scale={0.72} />
        <Tree position={[0.86, terrainHeight(0.86, 0.32) + 0.05, 0.32]} scale={0.84} />
        <Tree position={[-0.74, terrainHeight(-0.74, 0.12) + 0.04, 0.12]} scale={0.39} />
        <Tree position={[0.45, terrainHeight(0.45, 0.53) + 0.04, 0.53]} scale={0.46} />
        <Present
          position={[0.13, terrainHeight(0.13, 0.44) + 0.058, 0.44]}
          color="#762b32"
          size={0.19}
        />
        <Present
          position={[0.36, terrainHeight(0.36, 0.3) + 0.044, 0.3]}
          color="#17442d"
          size={0.14}
        />
        <Present
          position={[-0.63, terrainHeight(-0.63, 0.29) + 0.037, 0.29]}
          color="#a35e3a"
          size={0.12}
        />
        <SnowParticles reducedMotion={reducedMotion} shakeCount={shakeCount} />

        <mesh position={[0, -1.42, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.88, 0.78, 0.3, 64]} />
          <meshPhysicalMaterial
            color="#4d101c"
            roughness={0.3}
            metalness={0.22}
            clearcoat={0.62}
            clearcoatRoughness={0.22}
          />
        </mesh>
        <mesh position={[0, -1.29, 0]} castShadow>
          <cylinderGeometry args={[0.92, 0.88, 0.055, 64]} />
          <meshStandardMaterial color="#d8bd88" metalness={0.78} roughness={0.23} />
        </mesh>
        <mesh position={[0, -1.55, 0]} castShadow>
          <cylinderGeometry args={[0.82, 0.91, 0.09, 64]} />
          <meshStandardMaterial color="#350f18" roughness={0.35} metalness={0.2} />
        </mesh>
        <mesh position={[0, -1.61, 0]} castShadow>
          <cylinderGeometry args={[0.87, 0.88, 0.032, 64]} />
          <meshStandardMaterial color="#d8bd88" metalness={0.82} roughness={0.2} />
        </mesh>
        <mesh position={[0, -1.47, 0]} castShadow>
          <cylinderGeometry args={[0.895, 0.89, 0.022, 64]} />
          <meshStandardMaterial color="#b9955d" metalness={0.86} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.06, 0]}>
          <sphereGeometry args={[1.55, 88, 64]} />
          <meshPhysicalMaterial
            color="#ffffff"
            roughness={0.028}
            metalness={0}
            transmission={1}
            thickness={0.025}
            ior={1.42}
            clearcoat={0.45}
            clearcoatRoughness={0.02}
            attenuationColor="#ffffff"
            attenuationDistance={40}
            envMapIntensity={0.38}
            specularIntensity={0.28}
          />
        </mesh>
        <GlassHighlights />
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
      camera={{ position: [0, 0.12, 6.9], fov: 34 }}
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
