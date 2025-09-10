import React, { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import * as THREE from 'three';
import { Button } from '../ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Badge } from '../ui/Badge';

interface Block {
  id: string;
  number: number;
  row: number;
  col: number;
  isAvailable: boolean;
  isSelected: boolean;
  isBooked: boolean;
}

interface WarehouseGridProps {
  warehouseId: string;
  blocks: Block[];
  onBlockSelect: (blockIds: string[]) => void;
  onBooking: (selectedBlocks: Block[]) => void;
}

// Individual block component
function BlockMesh({ 
  block, 
  position, 
  onSelect, 
  isHovered, 
  onHover 
}: { 
  block: Block; 
  position: [number, number, number]; 
  onSelect: () => void;
  isHovered: boolean;
  onHover: (hovered: boolean) => void;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
      // Animate selected blocks
      if (block.isSelected) {
        meshRef.current.position.y = Math.sin(state.clock.elapsedTime * 2) * 0.1 + position[1];
      } else {
        meshRef.current.position.y = position[1];
      }
      
      // Hover effect
      if (isHovered && block.isAvailable) {
        meshRef.current.scale.setScalar(1.1);
      } else {
        meshRef.current.scale.setScalar(1);
      }
    }
  });

  const getBlockColor = () => {
    if (block.isBooked) return '#ef4444'; // Red for booked
    if (block.isSelected) return '#3b82f6'; // Blue for selected
    if (!block.isAvailable) return '#6b7280'; // Gray for unavailable
    return '#10b981'; // Green for available
  };

  return (
    <mesh
      ref={meshRef}
      position={position}
      onClick={block.isAvailable ? onSelect : undefined}
      onPointerEnter={() => onHover(true)}
      onPointerLeave={() => onHover(false)}
    >
      <boxGeometry args={[0.9, 0.1, 0.9]} />
      <meshStandardMaterial 
        color={getBlockColor()} 
        transparent 
        opacity={block.isAvailable ? 0.8 : 0.3}
      />
      <Text
        position={[0, 0.06, 0]}
        fontSize={0.1}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        {block.number}
      </Text>
    </mesh>
  );
}

// Main warehouse grid component
function WarehouseScene({ 
  blocks, 
  onBlockSelect, 
  gridCols 
}: { 
  blocks: Block[]; 
  onBlockSelect: (block: Block) => void;
  gridCols: number;
}) {
  const [hoveredBlock, setHoveredBlock] = useState<string | null>(null);

  return (
    <>
      <ambientLight intensity={0.6} />
      <pointLight position={[10, 10, 10]} />
      <pointLight position={[-10, -10, -10]} />
      
      {blocks.map((block) => {
        const x = (block.col - gridCols / 2) * 1.1;
        const z = (block.row - Math.ceil(blocks.length / gridCols) / 2) * 1.1;
        
        return (
          <BlockMesh
            key={block.id}
            block={block}
            position={[x, 0, z]}
            onSelect={() => onBlockSelect(block)}
            isHovered={hoveredBlock === block.id}
            onHover={(hovered) => setHoveredBlock(hovered ? block.id : null)}
          />
        );
      })}
      
      <OrbitControls 
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        maxPolarAngle={Math.PI / 2}
        minDistance={5}
        maxDistance={50}
      />
    </>
  );
}

const WarehouseGrid: React.FC<WarehouseGridProps> = ({
  warehouseId,
  blocks,
  onBlockSelect,
  onBooking
}) => {
  const [selectedBlocks, setSelectedBlocks] = useState<Block[]>([]);
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  
  const gridCols = Math.ceil(Math.sqrt(blocks.length));
  const totalPrice = selectedBlocks.length * 10; // Assuming ₹10 per sq ft per block

  const handleBlockSelect = (block: Block) => {
    if (!block.isAvailable || !isSelectionMode) return;

    setSelectedBlocks(prev => {
      const isAlreadySelected = prev.some(b => b.id === block.id);
      
      if (isAlreadySelected) {
        return prev.filter(b => b.id !== block.id);
      } else {
        return [...prev, block];
      }
    });
  };

  const handleBooking = () => {
    if (selectedBlocks.length > 0) {
      onBooking(selectedBlocks);
    }
  };

  const clearSelection = () => {
    setSelectedBlocks([]);
  };

  // Update block selection state
  const blocksWithSelection = blocks.map(block => ({
    ...block,
    isSelected: selectedBlocks.some(selected => selected.id === block.id)
  }));

  const availableBlocks = blocks.filter(b => b.isAvailable).length;
  const bookedBlocks = blocks.filter(b => b.isBooked).length;

  return (
    <div className="space-y-6">
      {/* Grid Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-600">{availableBlocks}</div>
            <div className="text-sm text-gray-600">Available Blocks</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-red-600">{bookedBlocks}</div>
            <div className="text-sm text-gray-600">Booked Blocks</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">{selectedBlocks.length}</div>
            <div className="text-sm text-gray-600">Selected Blocks</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-purple-600">₹{totalPrice}</div>
            <div className="text-sm text-gray-600">Total Price</div>
          </CardContent>
        </Card>
      </div>

      {/* Legend */}
      <Card>
        <CardHeader>
          <CardTitle>Block Legend</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-green-500 rounded"></div>
              <span className="text-sm">Available</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-blue-500 rounded"></div>
              <span className="text-sm">Selected</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-red-500 rounded"></div>
              <span className="text-sm">Booked</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-gray-500 rounded"></div>
              <span className="text-sm">Unavailable</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 3D Grid Visualization */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Interactive Warehouse Grid</CardTitle>
            <div className="flex space-x-2">
              <Button
                variant={isSelectionMode ? "default" : "outline"}
                onClick={() => setIsSelectionMode(!isSelectionMode)}
              >
                {isSelectionMode ? "Exit Selection" : "Start Selection"}
              </Button>
              {selectedBlocks.length > 0 && (
                <Button variant="outline" onClick={clearSelection}>
                  Clear Selection
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-96 w-full border rounded-lg overflow-hidden">
            <Canvas camera={{ position: [0, 10, 10], fov: 60 }}>
              <WarehouseScene
                blocks={blocksWithSelection}
                onBlockSelect={handleBlockSelect}
                gridCols={gridCols}
              />
            </Canvas>
          </div>
          
          {/* Selection Summary */}
          {selectedBlocks.length > 0 && (
            <div className="mt-4 p-4 bg-blue-50 rounded-lg">
              <div className="flex justify-between items-center">
                <div>
                  <h4 className="font-semibold">Selection Summary</h4>
                  <p className="text-sm text-gray-600">
                    {selectedBlocks.length} blocks selected ({selectedBlocks.length * 10} sq ft)
                  </p>
                  <p className="text-sm font-medium">Total: ₹{totalPrice}</p>
                </div>
                <Button onClick={handleBooking} className="bg-blue-600 hover:bg-blue-700">
                  Book Selected Blocks
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default WarehouseGrid;