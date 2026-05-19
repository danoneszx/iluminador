'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { OrthographicCamera } from '@react-three/drei';
import { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';

type Beam = {
  id: string;
  // fixture anchor
  fxIndex: number;
  // per-beam offsets
  panOffset: number;
  tiltOffset: number;
  speed: number;
  width: number;
  hue: number;
  // geometry placement near fixture
  x: number;
  y: number;
  seed: number;
};

type Fixture = {
  id: number;
  x: number;
  y: number;
};

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function hueToHslCss(hueDeg: number) {
  return `hsl(${((hueDeg % 360) + 360) % 360} 100% 60%)`;
}

function MovingShow({
  beams,
  fixtures,
  intensity,
  active,
}: {
  beams: Beam[];
  fixtures: Fixture[];
  intensity: number; // 0..1
  active: boolean;
}) {
  const groupRef = useRef<THREE.Group | null>(null);
  
  // Cache de referências para evitar getObjectByName no loop de animação
  const refs = useMemo(() => ({
    fixtures: new Map<number, THREE.Object3D>(),
    beams: new Map<string, { group: THREE.Object3D; mesh?: THREE.Mesh; light?: THREE.PointLight }>(),
    tempColor: new THREE.Color() // Reutilizar objeto de cor para evitar GC
  }), []);

  useEffect(() => {
    const g = groupRef.current;
    if (!g) return;
    
    refs.fixtures.clear();
    refs.beams.clear();

    fixtures.forEach(fx => {
      const obj = g.getObjectByName(`fixture_${fx.id}`);
      if (obj) refs.fixtures.set(fx.id, obj);
    });
    
    beams.forEach(b => {
      const group = g.getObjectByName(`beam_${b.id}`);
      if (group) {
        refs.beams.set(b.id, {
          group,
          mesh: group.getObjectByName(`mesh_${b.id}`) as THREE.Mesh,
          light: group.getObjectByName(`light_${b.id}`) as THREE.PointLight
        });
      }
    });
  }, [beams, fixtures, refs]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const g = groupRef.current;
    if (!g) return;

    const safeIntensity = clamp(intensity, 0, 1);

    // "beat" global: acelera quando ativo, mas ainda coerente no chill
    const beatRate = active ? 1.15 + safeIntensity * 0.9 : 0.55 + safeIntensity * 0.35;
    const beat = t * beatRate;

    // Quando activo: mais energia + mais strobe.
    // Quando chill: ainda mexe e sincroniza, mas com strobe quase inexistente.
    const globalEnergy = active ? 1 : 0.45;
    const pulse = active ? (0.55 + 0.45 * Math.sin(beat * 1.9 + 0.6)) : (0.58 + 0.22 * Math.sin(beat * 0.9 + 1.2));

    // Sweep do show (pan/tilt) por fixture
    fixtures.forEach((fx) => {
      const fixtureObj = refs.fixtures.get(fx.id);
      if (!fixtureObj) return;

      // mover a "base" da fixture (pan global)
      const fxPhase = fx.id * 1.27;
      const sweepPan = Math.sin(beat * (0.32 + 0.08 * fx.id) + fxPhase) * (0.12 + 0.05 * safeIntensity);
      const sweepTilt = Math.cos(beat * (0.28 + 0.06 * fx.id) + fxPhase * 0.7) * (0.08 + 0.04 * safeIntensity);

      fixtureObj.rotation.y = sweepPan;
      fixtureObj.rotation.x = -sweepTilt;
    });

    // Strobe: forte e pontual somente em active
    const strobeThreshold = active ? 0.83 - safeIntensity * 0.05 : 0.995;
    const globalMult = (0.55 + 0.75 * safeIntensity) * globalEnergy * (0.75 + 0.55 * pulse);

    beams.forEach((b) => {
      const entry = refs.beams.get(b.id);
      if (!entry) return;
      const { group: beamGroup, mesh, light } = entry;

      // pan/tilt individual por feixe (dentro da fixture)
      const chase = Math.sin(beat * (0.7 + b.speed * 0.55) + b.seed * 0.03);
      const localPan = (b.panOffset + chase * (0.10 + b.width * 0.03)) + Math.sin(t * 0.18 + b.seed) * (0.02 + b.width * 0.01);
      const localTilt = (b.tiltOffset + Math.cos(beat * (0.62 + b.speed * 0.42) + b.seed * 0.05) * (0.08 + b.width * 0.02));

      beamGroup.rotation.y = localPan;
      beamGroup.rotation.x = localTilt;

      // strobe gate por feixe
      const strobeGate = active && Math.sin(beat * (6.3 + b.width * 0.8) + b.seed * 2.2) > strobeThreshold;
      const strobe = (strobeGate ? 1 : 0.12) * (0.55 + b.width * 0.1);

      const lightIntensity = strobe * (1.0 + b.width * 0.25) * globalMult;
      if (light) {
        light.intensity = lightIntensity;
        light.color.setHSL(((b.hue % 360) / 360), 1, active ? 0.62 : 0.56);
      }

      if (mesh && mesh.material) {
        const matCandidate = mesh.material as unknown;
        if (
          typeof (matCandidate as { emissiveIntensity?: unknown }).emissiveIntensity === 'number'
        ) {
          const mat = matCandidate as THREE.MeshStandardMaterial & { emissiveIntensity?: number };
          const emissivePulse = active ? 1 : 0.7; // ainda tem vida, mas sem exagerar
          mat.emissiveIntensity = (0.55 + strobe * 0.9) * globalMult * emissivePulse;
        }
      }

    });
  });

  return (
    <group ref={groupRef}>
      {/* fixtures */}
      {fixtures.map((fx) => (
        <group key={fx.id} name={`fixture_${fx.id}`} position={[fx.x, fx.y, 0]}>
          {/* we keep the fixture at z=0; beams are rotated around it */}
        </group>
      ))}

      {/* beams */}
      {beams.map((b) => (
        <group key={b.id} name={`beam_${b.id}`} position={[b.x, b.y, -2.5]}>
          <pointLight
            name={`light_${b.id}`}
            color={hueToHslCss(b.hue)}
            intensity={1}
            distance={7}
          />
          <mesh name={`mesh_${b.id}`} position={[0, 0, 0]}>
            <cylinderGeometry args={[0.045, 0.10, 4.6, 10]} />
            <meshStandardMaterial
              color={hueToHslCss(b.hue)}
              emissive={hueToHslCss(b.hue)}
              emissiveIntensity={0.7}
              transparent
              opacity={0.22}
            />
          </mesh>
        </group>
      ))}

      {/* subtle floor haze */}
      <mesh position={[0, -1.2, -2.0]} rotation={[0, 0, 0]}>
        <planeGeometry args={[12, 8]} />
        <meshBasicMaterial color="#06182a" transparent opacity={0.18} />
      </mesh>
    </group>
  );
}

export default function StageLights3D({
  active = false,
  intensity = 1,
}: {
  active?: boolean;
  intensity?: number;
}) {
  const fixtures = useMemo<Fixture[]>(
    () => [
      { id: 0, x: -1.9, y: -0.25 },
      { id: 1, x: -0.2, y: -0.35 },
      { id: 2, x: 1.2, y: -0.2 },
      { id: 3, x: 0.25, y: 0.42 },
    ],
    []
  );

  const beams = useMemo<Beam[]>(() => {
    // 4 fixtures * 3 beams = 12 feixes
    const perFixture = 3;

    const huePresets = [185, 195, 205, 215, 175, 225];
    const widthPresets = [0.55, 0.9, 1.25];

    const out: Beam[] = [];
    let idx = 0;

    fixtures.forEach((fx, fxIndex) => {
      for (let i = 0; i < perFixture; i++) {
        const globalIdx = idx++;
        const seed = 900 + globalIdx * 31 + fxIndex * 7;

        // distribuir ângulos localmente pra parecer cone de saída
        const panOffset = -0.22 + i * 0.12 + Math.sin(fxIndex * 1.1 + i) * 0.04;
        const tiltOffset = 0.18 + (i - 1) * 0.06 + Math.cos(seed * 0.01) * 0.01;

        out.push({
          id: String(globalIdx),
          fxIndex,
          panOffset,
          tiltOffset,
          speed: 0.65 + (i + fxIndex) * 0.06,
          width: widthPresets[i % widthPresets.length],
          hue: huePresets[(globalIdx + i) % huePresets.length],
          // Position del feixe no mundo: perto da fixture
          x: fx.x + (-0.05 + i * 0.05),
          y: fx.y + (-0.03 + i * 0.02),
          seed,
        });
      }
    });

    return out;
  }, [fixtures]);

  const safeIntensity = clamp(intensity, 0, 1);

  return (
    <div className="pointer-events-none absolute inset-0">
      <Canvas
        dpr={[1, 2]}
        orthographic
        gl={{ alpha: true, antialias: true }}
        style={{ width: '100%', height: '100%' }}
      >
        <OrthographicCamera makeDefault position={[0, 0, 10]} zoom={35} />
        {/* ambiente mais baixo: show fica visível sem lavar */}
        <ambientLight intensity={active ? 0.22 + safeIntensity * 0.10 : 0.12 + safeIntensity * 0.05} />
        <MovingShow beams={beams} fixtures={fixtures} intensity={safeIntensity} active={active} />
      </Canvas>

      <div className="absolute inset-0" style={{ boxShadow: 'inset 0 0 140px rgba(0,0,0,0.85)' }} />
    </div>
  );
}
