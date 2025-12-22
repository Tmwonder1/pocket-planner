import { useRef, useMemo, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Category, CATEGORIES } from '@/types/expense';

const categoryColors: Record<string, string> = {
  food: '#f59e0b',
  transport: '#3b82f6',
  entertainment: '#a855f7',
  shopping: '#ec4899',
  bills: '#eab308',
  health: '#22c55e',
  other: '#6b7280',
};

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
  const meshRef = useRef<THREE.Mesh>(null!);

  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    const segments = 32;
    const angleRange = endAngle - startAngle;

    const startX = Math.cos(startAngle) * outerRadius;
    const startY = Math.sin(startAngle) * outerRadius;
    shape.moveTo(startX, startY);

    for (let i = 1; i <= segments; i++) {
      const angle = startAngle + (i / segments) * angleRange;
      const x = Math.cos(angle) * outerRadius;
      const y = Math.sin(angle) * outerRadius;
      shape.lineTo(x, y);
    }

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
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 2,
    };

    return new THREE.ExtrudeGeometry(shape, extrudeSettings);
  }, [startAngle, endAngle, innerRadius, outerRadius, height]);

  useFrame(() => {
    if (meshRef.current) {
      const targetY = isHovered ? 0.25 : 0;
      meshRef.current.position.y = THREE.MathUtils.lerp(
        meshRef.current.position.y,
        targetY,
        0.15
      );
    }
  });

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, 0, -height / 2]}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(true);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        onHover(false);
      }}
      onClick={(e) => {
        e.stopPropagation();
        onHover(true);
      }}
    >
      <meshStandardMaterial
        color={color}
        metalness={0.4}
        roughness={0.3}
        emissive={color}
        emissiveIntensity={isHovered ? 0.5 : 0.15}
      />
    </mesh>
  );
}

interface ChartData {
  category: Category;
  value: number;
  label: string;
  icon: string;
}

interface SceneProps {
  data: ChartData[];
  total: number;
  hoveredCategory: Category | null;
  onHoverCategory: (category: Category | null) => void;
}

function Scene({ data, total, hoveredCategory, onHoverCategory }: SceneProps) {
  const groupRef = useRef<THREE.Group>(null!);

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.005;
    }
  });

  const slices = useMemo(() => {
    if (total === 0) return [];
    
    let currentAngle = -Math.PI / 2;
    return data.map((item) => {
      const angle = (item.value / total) * Math.PI * 2;
      const slice = {
        ...item,
        startAngle: currentAngle,
        endAngle: currentAngle + angle,
        color: categoryColors[item.category] || '#6b7280',
      };
      currentAngle += angle;
      return slice;
    });
  }, [data, total]);

  if (slices.length === 0) return null;

  return (
    <group ref={groupRef}>
      {slices.map((slice) => (
        <PieSlice
          key={slice.category}
          startAngle={slice.startAngle}
          endAngle={slice.endAngle}
          color={slice.color}
          innerRadius={0.5}
          outerRadius={1.1}
          height={0.35}
          isHovered={hoveredCategory === slice.category}
          onHover={(hovered) => onHoverCategory(hovered ? slice.category : null)}
        />
      ))}
    </group>
  );
}

interface DonutChart3DProps {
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
}: DonutChart3DProps) {
  const data = useMemo(() => {
    return CATEGORIES
      .filter((c) => (spentByCategory[c.value] || 0) > 0)
      .map((cat) => ({
        category: cat.value,
        value: spentByCategory[cat.value] || 0,
        label: cat.label,
        icon: cat.icon,
      }));
  }, [spentByCategory]);

  const hoveredData = data.find((d) => d.category === hoveredCategory);
  const hoveredPercentage = hoveredData && total > 0 
    ? ((hoveredData.value / total) * 100).toFixed(1) 
    : null;

  if (data.length === 0 || total === 0) {
    return (
      <div className="h-[220px] flex items-center justify-center">
        <p className="text-muted-foreground text-sm">Add expenses to see chart</p>
      </div>
    );
  }

  return (
    <div className="h-[220px] w-full relative">
      <Canvas
        camera={{ position: [0, 2.2, 2.2], fov: 50 }}
        style={{ background: 'transparent' }}
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 5, 5]} intensity={1} />
        <directionalLight position={[-5, 3, -5]} intensity={0.5} />
        <pointLight position={[0, 5, 0]} intensity={0.8} />
        <Scene
          data={data}
          total={total}
          hoveredCategory={hoveredCategory}
          onHoverCategory={onHoverCategory}
        />
      </Canvas>
      
      {/* Center overlay - shows hovered category or total */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="text-center bg-background/90 rounded-full w-20 h-20 flex flex-col items-center justify-center backdrop-blur-sm border border-border/30 transition-all duration-200">
          {hoveredData ? (
            <>
              <p className="text-lg">{hoveredData.icon}</p>
              <p className="font-display text-sm font-bold text-foreground">
                ${hoveredData.value.toFixed(0)}
              </p>
              <p className="text-[9px] text-muted-foreground">{hoveredPercentage}%</p>
            </>
          ) : (
            <>
              <p className="text-[9px] text-muted-foreground">Total</p>
              <p className="font-display text-base font-bold text-foreground">
                ${total.toFixed(0)}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
