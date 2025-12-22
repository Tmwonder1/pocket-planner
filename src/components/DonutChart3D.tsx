import { useRef, useMemo, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import * as THREE from 'three';
import { Category, CATEGORIES } from '@/types/expense';

interface PieSliceProps {
  startAngle: number;
  endAngle: number;
  color: string;
  innerRadius: number;
  outerRadius: number;
  height: number;
  isHovered: boolean;
  onHover: (hovered: boolean) => void;
}

function PieSlice({
  startAngle,
  endAngle,
  color,
  innerRadius,
  outerRadius,
  height,
  isHovered,
  onHover,
}: PieSliceProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    const segments = 32;
    const angleRange = endAngle - startAngle;

    // Outer arc
    for (let i = 0; i <= segments; i++) {
      const angle = startAngle + (i / segments) * angleRange;
      const x = Math.cos(angle) * outerRadius;
      const y = Math.sin(angle) * outerRadius;
      if (i === 0) {
        shape.moveTo(x, y);
      } else {
        shape.lineTo(x, y);
      }
    }

    // Inner arc (reverse)
    for (let i = segments; i >= 0; i--) {
      const angle = startAngle + (i / segments) * angleRange;
      const x = Math.cos(angle) * innerRadius;
      const y = Math.sin(angle) * innerRadius;
      shape.lineTo(x, y);
    }

    shape.closePath();

    const extrudeSettings = {
      steps: 1,
      depth: height,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 3,
    };

    return new THREE.ExtrudeGeometry(shape, extrudeSettings);
  }, [startAngle, endAngle, innerRadius, outerRadius, height]);

  useFrame(() => {
    if (meshRef.current) {
      const targetY = isHovered ? 0.15 : 0;
      meshRef.current.position.y = THREE.MathUtils.lerp(
        meshRef.current.position.y,
        targetY,
        0.1
      );
    }
  });

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      rotation={[-Math.PI / 2, 0, 0]}
      onPointerEnter={() => onHover(true)}
      onPointerLeave={() => onHover(false)}
    >
      <meshStandardMaterial
        color={color}
        metalness={0.3}
        roughness={0.4}
        emissive={color}
        emissiveIntensity={isHovered ? 0.3 : 0.1}
      />
    </mesh>
  );
}

interface DonutChart3DProps {
  data: { category: Category; value: number; label: string; icon: string }[];
  total: number;
  onHoverCategory: (category: Category | null) => void;
  hoveredCategory: Category | null;
}

const categoryColors: Record<string, string> = {
  food: '#f59e0b',
  transport: '#3b82f6',
  entertainment: '#a855f7',
  shopping: '#ec4899',
  bills: '#eab308',
  health: '#22c55e',
  other: '#6b7280',
};

function DonutChart3DScene({ data, total, onHoverCategory, hoveredCategory }: DonutChart3DProps) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.003;
    }
  });

  const slices = useMemo(() => {
    let currentAngle = 0;
    return data.map((item) => {
      const angle = (item.value / total) * Math.PI * 2;
      const slice = {
        ...item,
        startAngle: currentAngle,
        endAngle: currentAngle + angle,
        color: categoryColors[item.category],
      };
      currentAngle += angle;
      return slice;
    });
  }, [data, total]);

  return (
    <group ref={groupRef}>
      {slices.map((slice) => (
        <PieSlice
          key={slice.category}
          startAngle={slice.startAngle}
          endAngle={slice.endAngle}
          color={slice.color}
          innerRadius={0.6}
          outerRadius={1.2}
          height={0.3}
          isHovered={hoveredCategory === slice.category}
          onHover={(hovered) => onHoverCategory(hovered ? slice.category : null)}
        />
      ))}
    </group>
  );
}

interface DonutChart3DContainerProps {
  spentByCategory: Record<Category, number>;
  total: number;
  onHoverCategory: (category: Category | null) => void;
  hoveredCategory: Category | null;
}

export function DonutChart3D({
  spentByCategory,
  total,
  onHoverCategory,
  hoveredCategory,
}: DonutChart3DContainerProps) {
  const data = useMemo(() => {
    return CATEGORIES.filter((c) => spentByCategory[c.value] > 0).map((cat) => ({
      category: cat.value,
      value: spentByCategory[cat.value] || 0,
      label: cat.label,
      icon: cat.icon,
    }));
  }, [spentByCategory]);

  if (data.length === 0) {
    return (
      <div className="h-[220px] flex items-center justify-center">
        <p className="text-muted-foreground text-sm">Add expenses to see chart</p>
      </div>
    );
  }

  return (
    <div className="h-[220px] w-full relative">
      <Canvas camera={{ position: [0, 2.5, 2.5], fov: 45 }}>
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <pointLight position={[-10, -10, -10]} intensity={0.5} />
        <spotLight
          position={[0, 5, 0]}
          angle={0.5}
          penumbra={1}
          intensity={1}
          castShadow
        />
        <DonutChart3DScene
          data={data}
          total={total}
          onHoverCategory={onHoverCategory}
          hoveredCategory={hoveredCategory}
        />
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI / 4}
          maxPolarAngle={Math.PI / 2.5}
          autoRotate={false}
        />
      </Canvas>
      {/* Center overlay */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="text-center bg-background/80 rounded-full w-20 h-20 flex flex-col items-center justify-center backdrop-blur-sm">
          <p className="text-[10px] text-muted-foreground">Total</p>
          <p className="font-display text-lg font-bold text-foreground">
            ${total.toFixed(0)}
          </p>
        </div>
      </div>
    </div>
  );
}
