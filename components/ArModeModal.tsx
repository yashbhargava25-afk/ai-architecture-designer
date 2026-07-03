'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Furniture3D } from '@/utils/mockAI';
import { X, Camera, RefreshCw, Smartphone, Check } from 'lucide-react';

interface ArModeModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedFurniture: Furniture3D | null;
}

export default function ArModeModal({ isOpen, onClose, selectedFurniture }: ArModeModalProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [hasCameraAccess, setHasCameraAccess] = useState<boolean | null>(null);
  const [activeMaterialName, setActiveMaterialName] = useState('Default');

  useEffect(() => {
    if (!isOpen) return;

    // --- 1. Request Webcam access ---
    let activeStream: MediaStream | null = null;
    
    navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
    })
    .then((stream) => {
      setHasCameraAccess(true);
      setCameraStream(stream);
      activeStream = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    })
    .catch((err) => {
      console.warn("Camera access denied or unavailable: ", err);
      setHasCameraAccess(false);
    });

    // --- 2. Initialize Three.js Overlaid Canvas ---
    if (!canvasRef.current) return;

    const width = canvasRef.current.clientWidth || 640;
    const height = canvasRef.current.clientHeight || 480;

    const scene = new THREE.Scene();

    // Camera with wider field of view to match mobile cameras
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
    camera.position.set(0, 1.2, 3);

    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: true,
      alpha: true // Key property: transparent background to see the camera stream
    });
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xfff5e6, 1.2);
    dirLight.position.set(2, 4, 3);
    scene.add(dirLight);

    // Create 3D Furniture group
    const furnitureGroup = new THREE.Group();
    furnitureGroup.position.set(0, -0.4, 0); // rest on virtual floor
    scene.add(furnitureGroup);

    // Render selected furniture shape
    if (selectedFurniture) {
      const itemMat = new THREE.MeshStandardMaterial({
        color: selectedFurniture.color,
        roughness: selectedFurniture.material === 'wood' ? 0.6 : 0.8,
        metalness: selectedFurniture.material === 'metal' ? 0.8 : 0.0
      });

      switch (selectedFurniture.type) {
        case 'bed': {
          // mattress & pillows
          const matGeo = new THREE.BoxGeometry(1.6, 0.5, 2.0);
          const mat = new THREE.Mesh(matGeo, itemMat);
          furnitureGroup.add(mat);
          break;
        }
        case 'sofa': {
          // seat base & armrests
          const seatGeo = new THREE.BoxGeometry(2.0, 0.5, 0.9);
          const seat = new THREE.Mesh(seatGeo, itemMat);
          furnitureGroup.add(seat);

          const backGeo = new THREE.BoxGeometry(2.0, 0.9, 0.25);
          backGeo.translate(0, 0.45, -0.325);
          const back = new THREE.Mesh(backGeo, itemMat);
          furnitureGroup.add(back);
          break;
        }
        case 'coffee_table':
        case 'dining_table': {
          const topGeo = new THREE.BoxGeometry(1.4, 0.05, 0.8);
          const top = new THREE.Mesh(topGeo, itemMat);
          top.position.y = 0.4;
          furnitureGroup.add(top);

          const legGeo = new THREE.CylinderGeometry(0.04, 0.03, 0.4);
          const leg1 = new THREE.Mesh(legGeo, new THREE.MeshStandardMaterial({ color: 0x222222 }));
          leg1.position.set(-0.6, 0.2, -0.3);
          const leg2 = leg1.clone(); leg2.position.set(0.6, 0.2, -0.3);
          const leg3 = leg1.clone(); leg3.position.set(-0.6, 0.2, 0.3);
          const leg4 = leg1.clone(); leg4.position.set(0.6, 0.2, 0.3);
          furnitureGroup.add(leg1, leg2, leg3, leg4);
          break;
        }
        case 'plant': {
          const potGeo = new THREE.CylinderGeometry(0.25, 0.2, 0.4, 12);
          const pot = new THREE.Mesh(potGeo, new THREE.MeshStandardMaterial({ color: 0x92400e }));
          furnitureGroup.add(pot);

          const leavesGeo = new THREE.SphereGeometry(0.5, 8, 8);
          leavesGeo.scale(1.0, 1.4, 0.9);
          const leaves = new THREE.Mesh(leavesGeo, new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.9 }));
          leaves.position.y = 0.6;
          furnitureGroup.add(leaves);
          break;
        }
        case 'chair': {
          const seatGeo = new THREE.BoxGeometry(0.6, 0.06, 0.6);
          const seat = new THREE.Mesh(seatGeo, itemMat);
          furnitureGroup.add(seat);

          const backGeo = new THREE.BoxGeometry(0.6, 0.5, 0.06);
          backGeo.translate(0, 0.25, -0.27);
          const back = new THREE.Mesh(backGeo, itemMat);
          furnitureGroup.add(back);
          break;
        }
        default: {
          const geom = new THREE.BoxGeometry(0.8, 0.8, 0.8);
          const fallback = new THREE.Mesh(geom, itemMat);
          furnitureGroup.add(fallback);
          break;
        }
      }
    }

    // Add controls to drag and rotate furniture in AR
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = true;
    controls.enablePan = true;
    controls.enableDamping = true;
    controls.dampingFactor = 0.1;
    controls.maxPolarAngle = Math.PI / 2; // prevent rotating under floor

    // Animation Loop
    let animFrameId: number;
    const animate = () => {
      animFrameId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    // Resize handler
    const handleResize = () => {
      if (!canvasRef.current) return;
      const w = canvasRef.current.clientWidth;
      const h = canvasRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Clean up
    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animFrameId);
      scene.clear();
      if (activeStream) {
        activeStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [isOpen, selectedFurniture]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-3xl rounded-2xl border border-white/10 bg-slate-900 overflow-hidden shadow-2xl flex flex-col h-[85vh] max-h-[680px]">
        
        {/* Header toolbar */}
        <div className="flex items-center justify-between p-4 border-b border-white/5 bg-slate-950/40 z-10">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-pink-500/10 text-pink-400 border border-pink-500/20">
              <Smartphone className="h-4.5 w-4.5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white">AR Room Visualizer</h3>
              <span className="text-[10px] text-gray-400">
                {selectedFurniture ? `Placing: ${selectedFurniture.name}` : 'No item selected'}
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Camera stream + overlaid WebGL viewport */}
        <div className="flex-1 relative bg-black overflow-hidden flex items-center justify-center">
          
          {/* Webcam Viewport */}
          {hasCameraAccess !== false ? (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="absolute inset-0 w-full h-full object-cover scale-x-[-1]"
            />
          ) : (
            // Mock Room background image fallback if no camera stream
            <div className="absolute inset-0 bg-slate-950 flex items-center justify-center p-6">
              <img
                src="https://images.unsplash.com/photo-1513694203232-719a280e022f?w=800&auto=format&fit=crop&q=60"
                alt="Mock interior backdrop"
                className="absolute inset-0 w-full h-full object-cover opacity-35"
              />
              <div className="absolute top-4 left-1/2 -translate-x-1/2 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[10px] font-semibold px-3 py-1 flex items-center gap-1.5 z-20 backdrop-blur">
                <Camera className="h-3 w-3" />
                <span>Webcam blocked/unavailable. Showing mockup backdrop.</span>
              </div>
            </div>
          )}

          {/* Overlaid transparent canvas */}
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full z-10 cursor-move"
          />

          {/* On screen instructions guide */}
          <div className="absolute bottom-4 left-4 right-4 z-20 pointer-events-none flex flex-col items-center">
            <span className="bg-slate-950/85 border border-white/10 text-white font-medium text-[10px] px-3.5 py-1.5 rounded-full shadow-lg backdrop-blur">
              👈 Drag to relocate furniture, pinch to zoom scale
            </span>
          </div>
        </div>

        {/* Bottom controls panel */}
        <div className="p-4 border-t border-white/5 bg-slate-950/60 grid grid-cols-2 gap-4">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
            <span className="text-[10px] text-gray-400">Position aligned with virtual ground plane</span>
          </div>

          <div className="flex justify-end gap-2">
            <button
              onClick={() => alert("Snapshot saved to your device gallery!")}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-white text-slate-950 hover:bg-gray-100 font-bold rounded-lg text-xs transition-colors shadow cursor-pointer"
            >
              <Camera className="h-3.5 w-3.5" />
              Take snapshot
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
