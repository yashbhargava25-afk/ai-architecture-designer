'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Furniture3D, ExteriorItem3D } from '@/utils/mockAI';
import { Play, Pause, Compass, Maximize2, Move, RotateCcw } from 'lucide-react';

interface RoomVisualizerProps {
  layoutData: {
    roomDimensions: [number, number, number];
    furniture: Furniture3D[];
    wallColor: string;
    floorType: 'wood' | 'tile' | 'carpet';
    floorColor: string;
  };
  selectedFurnitureId: string | null;
  onSelectFurniture: (id: string | null) => void;
  exteriorLayoutData?: {
    items: ExteriorItem3D[];
  } | null;
}

export default function RoomVisualizer({
  layoutData,
  selectedFurnitureId,
  onSelectFurniture,
  exteriorLayoutData = null
}: RoomVisualizerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [viewMode, setViewMode] = useState<'3d' | '2d' | 'walk' | 'fly'>('3d');
  const [isPlayingFly, setIsPlayingFly] = useState(false);

  // Keep references to animate camera
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const furnitureMeshesRef = useRef<{ [id: string]: THREE.Group }>({});

  useEffect(() => {
    if (!containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight || 450;

    // --- 1. Scene setup ---
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#eeeae4'); // warm cream background
    sceneRef.current = scene;

    // --- 2. Camera setup ---
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    if (exteriorLayoutData) {
      camera.position.set(13, 11, 14);
    } else {
      camera.position.set(7, 6, 8);
    }
    cameraRef.current = camera;

    // --- 3. Renderer setup ---
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // --- 4. Controls setup ---
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2 - 0.02; // prevent camera going under floor
    controls.minDistance = 2;
    controls.maxDistance = 35;
    if (exteriorLayoutData) {
      controls.target.set(0, 1.5, 0);
    } else {
      controls.target.set(0, 0.5, 0);
    }
    controlsRef.current = controls;

    // --- 5. Lights ---
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(0xfff8f0, 1.6); // soft daylight
    mainLight.position.set(8, 14, 10);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.width = 1024;
    mainLight.shadow.mapSize.height = 1024;
    mainLight.shadow.bias = -0.001;
    scene.add(mainLight);

    // Fill light from opposite side
    const fillLight = new THREE.DirectionalLight(0xddeeff, 0.4);
    fillLight.position.set(-8, 8, -6);
    scene.add(fillLight);

    // Warm accent point light
    const pointLight = new THREE.PointLight(0xffcc88, 0.5, 10);
    pointLight.position.set(0, 3.5, 0);
    scene.add(pointLight);

    // Render house exterior if data is supplied
    if (exteriorLayoutData && exteriorLayoutData.items) {
      exteriorLayoutData.items.forEach((item) => {
        let itemMat: THREE.Material;
        if (item.type === 'lawn') {
          itemMat = new THREE.MeshStandardMaterial({ color: item.color, roughness: 0.95 });
        } else if (item.type === 'pool') {
          itemMat = new THREE.MeshStandardMaterial({ color: item.color, roughness: 0.08, metalness: 0.6 });
        } else if (item.type === 'driveway') {
          itemMat = new THREE.MeshStandardMaterial({ color: item.color, roughness: 0.85 });
        } else if (item.type === 'car') {
          itemMat = new THREE.MeshStandardMaterial({ color: item.color, roughness: 0.25, metalness: 0.8 });
        } else if (item.type === 'tree') {
          itemMat = new THREE.MeshStandardMaterial({ color: item.color, roughness: 0.9 });
        } else {
          itemMat = new THREE.MeshStandardMaterial({ color: item.color, roughness: 0.6 });
        }

        if (item.type === 'tree') {
          const treeGroup = new THREE.Group();
          treeGroup.position.set(item.position[0], item.position[1], item.position[2]);

          const trunkGeo = new THREE.CylinderGeometry(0.15, 0.2, 1.8, 8);
          const trunkMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.95 });
          const trunk = new THREE.Mesh(trunkGeo, trunkMat);
          trunk.position.y = -0.9;
          trunk.castShadow = true;
          treeGroup.add(trunk);

          const leavesGeo = new THREE.SphereGeometry(0.9, 8, 8);
          const leaves = new THREE.Mesh(leavesGeo, itemMat);
          leaves.position.y = 0.5;
          leaves.castShadow = true;
          treeGroup.add(leaves);

          scene.add(treeGroup);
        } else {
          const geom = new THREE.BoxGeometry(item.scale[0], item.scale[1], item.scale[2]);
          const mesh = new THREE.Mesh(geom, itemMat);
          mesh.position.set(item.position[0], item.position[1], item.position[2]);
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          scene.add(mesh);
        }
      });

      // Grid helper on lawn floor
      const grid = new THREE.GridHelper(16, 16, '#c9c5be', '#d8d4cc');
      grid.position.y = 0.005;
      scene.add(grid);

    } else {
      // --- 6. Floor & Walls (The Room Box) ---
      const [rw, rh, rd] = layoutData.roomDimensions;

      // Floor Mesh
      let floorMat: THREE.Material;
      if (layoutData.floorType === 'wood') {
        // Wood plank shader simulation
        floorMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(layoutData.floorColor),
          roughness: 0.3,
          metalness: 0.1,
        });
      } else if (layoutData.floorType === 'tile') {
        // Shiny tile simulation
        floorMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(layoutData.floorColor),
          roughness: 0.1,
          metalness: 0.3,
        });
      } else {
        // Rough carpet simulation
        floorMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(layoutData.floorColor),
          roughness: 0.85,
          metalness: 0.0,
        });
      }

      const floorGeo = new THREE.BoxGeometry(rw, 0.05, rd);
      const floor = new THREE.Mesh(floorGeo, floorMat);
      floor.position.y = -0.025;
      floor.receiveShadow = true;
      scene.add(floor);

      // Grid helper on floor (to make it look architectural)
      const grid = new THREE.GridHelper(Math.max(rw, rd), 12, '#c9c5be', '#ddd9d2');
      grid.position.y = 0.002;
      scene.add(grid);

      // Walls setup: Dollhouse view (Left, Back, Right - hide front wall to view inside)
      const wallMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(layoutData.wallColor),
        roughness: 0.8,
      });
      const wallThickness = 0.15;

      // Back wall (-z)
      const backWallGeo = new THREE.BoxGeometry(rw + wallThickness * 2, rh, wallThickness);
      const backWall = new THREE.Mesh(backWallGeo, wallMat);
      backWall.position.set(0, rh / 2, -rd / 2 - wallThickness / 2);
      backWall.receiveShadow = true;
      backWall.castShadow = true;
      scene.add(backWall);

      // Left wall (-x)
      const leftWallGeo = new THREE.BoxGeometry(wallThickness, rh, rd);
      const leftWall = new THREE.Mesh(leftWallGeo, wallMat);
      leftWall.position.set(-rw / 2 - wallThickness / 2, rh / 2, 0);
      leftWall.receiveShadow = true;
      leftWall.castShadow = true;
      scene.add(leftWall);

      // Right wall (+x)
      const rightWallGeo = new THREE.BoxGeometry(wallThickness, rh, rd);
      const rightWall = new THREE.Mesh(rightWallGeo, wallMat);
      rightWall.position.set(rw / 2 + wallThickness / 2, rh / 2, 0);
      rightWall.receiveShadow = true;
      rightWall.castShadow = true;
      scene.add(rightWall);

      // --- 7. Generate Furniture Meshes ---
      furnitureMeshesRef.current = {};

      layoutData.furniture.forEach((item) => {
        const group = new THREE.Group();
        group.position.set(item.position[0], item.position[1], item.position[2]);
        group.rotation.y = item.rotation;

        // Define mesh materials — PBR properties per material type
        let itemMat: THREE.Material;
        if (item.material === 'wood') {
          itemMat = new THREE.MeshStandardMaterial({
            color: new THREE.Color(item.color),
            roughness: 0.75,
            metalness: 0.0,
          });
        } else if (item.material === 'leather') {
          itemMat = new THREE.MeshStandardMaterial({
            color: new THREE.Color(item.color),
            roughness: 0.5,
            metalness: 0.05,
          });
        } else if (item.material === 'brass') {
          itemMat = new THREE.MeshStandardMaterial({
            color: new THREE.Color(item.color),
            roughness: 0.25,
            metalness: 0.9,
          });
        } else if (item.material === 'metal') {
          itemMat = new THREE.MeshStandardMaterial({
            color: new THREE.Color(item.color),
            roughness: 0.3,
            metalness: 0.85,
          });
        } else if (item.material === 'glass') {
          itemMat = new THREE.MeshStandardMaterial({
            color: new THREE.Color(item.color),
            roughness: 0.05,
            metalness: 0.1,
            transparent: true,
            opacity: 0.55,
          });
        } else if (item.material === 'marble') {
          itemMat = new THREE.MeshStandardMaterial({
            color: new THREE.Color(item.color),
            roughness: 0.15,
            metalness: 0.05,
          });
        } else {
          // fabric / carpet
          itemMat = new THREE.MeshStandardMaterial({
            color: new THREE.Color(item.color),
            roughness: 0.92,
            metalness: 0.0,
          });
        }

        // Selection outlines helper
        const isSelected = selectedFurnitureId === item.id;

        // Shared helpers
        const woodMat = (hex: string, rough = 0.72) =>
          new THREE.MeshStandardMaterial({ color: new THREE.Color(hex), roughness: rough, metalness: 0 });
        const fabricMat = (hex: string) =>
          new THREE.MeshStandardMaterial({ color: new THREE.Color(hex), roughness: 0.95, metalness: 0 });
        const metalMat = (hex: string, rough = 0.25, metal = 0.85) =>
          new THREE.MeshStandardMaterial({ color: new THREE.Color(hex), roughness: rough, metalness: metal });
        const glossMat = (hex: string) =>
          new THREE.MeshStandardMaterial({ color: new THREE.Color(hex), roughness: 0.05, metalness: 0.4 });

        // Procedural shapes based on furniture type
        switch (item.type) {
          case 'bed': {
            const sw = item.scale[0];
            const sh = item.scale[1];
            const sd = item.scale[2];
            const frameMat = woodMat('#6b4226', 0.7);
            const mattressMat = fabricMat('#f5f0e8');
            const pilMat = fabricMat('#ffffff');
            const throwMat = fabricMat(item.color);

            // Bed legs (4 rounded cylinders at corners)
            const legGeo = new THREE.CylinderGeometry(0.04, 0.035, sh * 0.28, 10);
            const legOffX = sw / 2 - 0.07;
            const legOffZ = sd / 2 - 0.07;
            const legY = -sh / 2 - sh * 0.12;
            [[-legOffX, -legOffZ], [legOffX, -legOffZ], [-legOffX, legOffZ], [legOffX, legOffZ]]
              .forEach(([lx, lz]) => {
                const leg = new THREE.Mesh(legGeo, frameMat);
                leg.position.set(lx, legY, lz);
                leg.castShadow = true;
                group.add(leg);
              });

            // Bed Frame / Base Box
            const frameGeo = new THREE.BoxGeometry(sw, sh * 0.22, sd);
            const frame = new THREE.Mesh(frameGeo, frameMat);
            frame.position.y = -sh * 0.34;
            frame.castShadow = true; frame.receiveShadow = true;
            group.add(frame);

            // Rail along sides
            const railGeo = new THREE.BoxGeometry(sw + 0.04, sh * 0.06, 0.06);
            [-sd / 2 + 0.03, sd / 2 - 0.03].forEach(rz => {
              const rail = new THREE.Mesh(railGeo, frameMat);
              rail.position.set(0, -sh * 0.23, rz);
              rail.castShadow = true;
              group.add(rail);
            });

            // Mattress (slightly rounded top appearance with layered boxes)
            const matBase = new THREE.BoxGeometry(sw * 0.96, sh * 0.45, sd * 0.93);
            const mattress = new THREE.Mesh(matBase, mattressMat);
            mattress.position.y = 0;
            mattress.castShadow = true;
            group.add(mattress);

            // Mattress top cushion layer (slightly smaller, white)
            const padGeo = new THREE.BoxGeometry(sw * 0.94, sh * 0.1, sd * 0.91);
            const pad = new THREE.Mesh(padGeo, new THREE.MeshStandardMaterial({ color: '#fffdf8', roughness: 0.9 }));
            pad.position.y = sh * 0.26;
            group.add(pad);

            // Headboard (main panel + vertical slats)
            const headMainGeo = new THREE.BoxGeometry(sw + 0.04, sh * 1.6, 0.1);
            const headMain = new THREE.Mesh(headMainGeo, frameMat);
            headMain.position.set(0, sh * 0.45, -sd / 2 + 0.05);
            headMain.castShadow = true;
            group.add(headMain);
            // Decorative slats on headboard
            for (let s = -2; s <= 2; s++) {
              const slatGeo = new THREE.BoxGeometry(0.04, sh * 1.3, 0.06);
              const slat = new THREE.Mesh(slatGeo, woodMat('#7c5230', 0.8));
              slat.position.set(s * (sw / 6), sh * 0.5, -sd / 2 + 0.12);
              group.add(slat);
            }

            // Pillows (two side by side)
            const pilGeo = new THREE.BoxGeometry(sw * 0.38, sh * 0.18, sd * 0.28);
            [-sw * 0.22, sw * 0.22].forEach((px, i) => {
              const pil = new THREE.Mesh(pilGeo, i === 0 ? pilMat : fabricMat('#eedcd2'));
              pil.position.set(px, sh * 0.38, -sd / 2 + sd * 0.17);
              pil.castShadow = true;
              group.add(pil);
            });

            // Throw blanket at foot
            const throwGeo = new THREE.BoxGeometry(sw * 0.9, sh * 0.08, sd * 0.2);
            const throwBlanket = new THREE.Mesh(throwGeo, throwMat);
            throwBlanket.position.set(0, sh * 0.28, sd / 2 - sd * 0.13);
            throwBlanket.castShadow = true;
            group.add(throwBlanket);

            // Side tables (two wooden cubes)
            const sideTableGeo = new THREE.BoxGeometry(0.45, 0.55, 0.45);
            const tableMat = woodMat('#7c5230', 0.75);
            [-sw / 2 - 0.28, sw / 2 + 0.28].forEach((sx) => {
              const st = new THREE.Mesh(sideTableGeo, tableMat);
              st.position.set(sx, -sh * 0.05, -sd / 2 + 0.27);
              st.castShadow = true; st.receiveShadow = true;
              group.add(st);
              // Tiny lamp on each side table
              const lampBaseGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.02, 10);
              const lampBase = new THREE.Mesh(lampBaseGeo, metalMat('#b0a090'));
              lampBase.position.set(sx, -sh * 0.05 + 0.29, -sd / 2 + 0.27);
              group.add(lampBase);
              const lampPoleGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.38, 6);
              const lampPole = new THREE.Mesh(lampPoleGeo, metalMat('#b0a090'));
              lampPole.position.set(sx, -sh * 0.05 + 0.48, -sd / 2 + 0.27);
              group.add(lampPole);
              const lampShadeGeo = new THREE.CylinderGeometry(0.06, 0.1, 0.16, 12, 1, true);
              const lampShade = new THREE.Mesh(lampShadeGeo, new THREE.MeshStandardMaterial({ color: '#fff5e0', roughness: 0.9, side: THREE.DoubleSide }));
              lampShade.position.set(sx, -sh * 0.05 + 0.67, -sd / 2 + 0.27);
              group.add(lampShade);
              const bulbGeo = new THREE.SphereGeometry(0.04, 8, 8);
              const bulb = new THREE.Mesh(bulbGeo, new THREE.MeshBasicMaterial({ color: '#ffd966' }));
              bulb.position.set(sx, -sh * 0.05 + 0.65, -sd / 2 + 0.27);
              group.add(bulb);
            });
            break;
          }

          case 'sofa': {
            const sw = item.scale[0];
            const sh = item.scale[1];
            const sd = item.scale[2];

            // Sofa legs (tapered chrome)
            const sLegGeo = new THREE.CylinderGeometry(0.035, 0.02, sh * 0.28, 8);
            const sLegMat = metalMat('#b0b0b0', 0.3, 0.8);
            [[-sw/2+0.12, -sd/2+0.1], [sw/2-0.12, -sd/2+0.1], [-sw/2+0.12, sd/2-0.12], [sw/2-0.12, sd/2-0.12]]
              .forEach(([lx, lz]) => {
                const leg = new THREE.Mesh(sLegGeo, sLegMat);
                leg.position.set(lx, -sh / 2 - sh * 0.12, lz);
                leg.castShadow = true;
                group.add(leg);
              });

            // Frame base
            const baseGeo = new THREE.BoxGeometry(sw, sh * 0.15, sd);
            const base = new THREE.Mesh(baseGeo, woodMat('#5a3a20', 0.8));
            base.position.y = -sh * 0.38;
            base.receiveShadow = true;
            group.add(base);

            // Backrest panel
            const backPanelGeo = new THREE.BoxGeometry(sw, sh * 0.92, 0.12);
            const backPanel = new THREE.Mesh(backPanelGeo, woodMat('#5a3a20', 0.7));
            backPanel.position.set(0, sh * 0.11, -sd / 2 + 0.06);
            backPanel.castShadow = true;
            group.add(backPanel);

            // Armrests (padded blocks)
            const armGeo = new THREE.BoxGeometry(sw * 0.12, sh * 0.68, sd * 0.88);
            const armMat = fabricMat(item.color);
            [-sw / 2 + sw * 0.06, sw / 2 - sw * 0.06].forEach(ax => {
              const arm = new THREE.Mesh(armGeo, armMat);
              arm.position.set(ax, sh * 0.1, sd * 0.04);
              arm.castShadow = true;
              group.add(arm);
              // Arm top cap
              const capGeo = new THREE.BoxGeometry(sw * 0.13, sh * 0.06, sd * 0.88);
              const cap = new THREE.Mesh(capGeo, armMat);
              cap.position.set(ax, sh * 0.455, sd * 0.04);
              group.add(cap);
            });

            // 3 Seat cushions
            const cushW = (sw - sw * 0.25) / 3;
            for (let c = 0; c < 3; c++) {
              const cx = -sw * 0.375 + c * (cushW + 0.02) + cushW / 2;
              const cushGeo = new THREE.BoxGeometry(cushW - 0.02, sh * 0.35, sd * 0.68);
              const cush = new THREE.Mesh(cushGeo, fabricMat(item.color));
              cush.position.set(cx, -sh * 0.075, sd * 0.07);
              cush.castShadow = true;
              group.add(cush);
              // Seat cushion groove crease
              const creaseGeo = new THREE.BoxGeometry(0.015, sh * 0.35, sd * 0.68);
              const crease = new THREE.Mesh(creaseGeo, fabricMat('#00000022'));
              crease.position.set(cx + cushW / 2 + 0.01, -sh * 0.075, sd * 0.07);
              group.add(crease);
            }

            // 3 Back cushions
            for (let c = 0; c < 3; c++) {
              const cushW2 = (sw - sw * 0.25) / 3;
              const cx2 = -sw * 0.375 + c * (cushW2 + 0.02) + cushW2 / 2;
              const bCushGeo = new THREE.BoxGeometry(cushW2 - 0.02, sh * 0.72, 0.22);
              const bCush = new THREE.Mesh(bCushGeo, fabricMat(item.color));
              bCush.position.set(cx2, sh * 0.14, -sd / 2 + 0.19);
              bCush.castShadow = true;
              group.add(bCush);
            }

            // Two decorative throw pillows on the sides
            const throwPilGeo = new THREE.BoxGeometry(sw * 0.18, sh * 0.4, 0.18);
            const throwColors = ['#c08040', '#8060a0'];
            [-sw * 0.36, sw * 0.36].forEach((px, i) => {
              const tp = new THREE.Mesh(throwPilGeo, fabricMat(throwColors[i]));
              tp.position.set(px, sh * 0.05, -sd / 2 + 0.24);
              tp.rotation.z = (i === 0 ? 0.1 : -0.1);
              tp.castShadow = true;
              group.add(tp);
            });
            break;
          }

          case 'coffee_table':
          case 'table': {
            const sw = item.scale[0];
            const sh = item.scale[1];
            const sd = item.scale[2];

            // Tabletop (thick slab with rounded edges appearance)
            const topGeo = new THREE.BoxGeometry(sw, 0.06, sd);
            const top = new THREE.Mesh(topGeo, woodMat(item.color, 0.6));
            top.position.y = sh / 2 - 0.03;
            top.castShadow = true; top.receiveShadow = true;
            group.add(top);

            // Glass top inset (decorative)
            const glassGeo = new THREE.BoxGeometry(sw * 0.85, 0.015, sd * 0.82);
            const glass = new THREE.Mesh(glassGeo, new THREE.MeshStandardMaterial({
              color: '#aaccee', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.45
            }));
            glass.position.y = sh / 2 + 0.01;
            group.add(glass);

            // Lower shelf
            const shelfGeo = new THREE.BoxGeometry(sw * 0.85, 0.04, sd * 0.75);
            const shelf = new THREE.Mesh(shelfGeo, woodMat(item.color, 0.75));
            shelf.position.y = sh / 2 - sh * 0.7;
            shelf.receiveShadow = true;
            group.add(shelf);

            // Books on lower shelf
            const bookColors = ['#c0392b', '#2980b9', '#27ae60', '#8e44ad'];
            for (let b = 0; b < 3; b++) {
              const bookGeo = new THREE.BoxGeometry(0.06 + Math.random() * 0.04, 0.12, sd * 0.55);
              const book = new THREE.Mesh(bookGeo, new THREE.MeshStandardMaterial({ color: bookColors[b], roughness: 0.9 }));
              book.position.set(-sw * 0.28 + b * 0.1, sh / 2 - sh * 0.65, 0);
              group.add(book);
            }

            // Decorative tray on top
            const trayGeo = new THREE.BoxGeometry(sw * 0.5, 0.025, sd * 0.4);
            const tray = new THREE.Mesh(trayGeo, metalMat('#c8a060', 0.3, 0.6));
            tray.position.y = sh / 2 + 0.025;
            tray.position.z = -sd * 0.1;
            group.add(tray);
            // Small vase on the tray
            const vaseGeo = new THREE.CylinderGeometry(0.04, 0.025, 0.18, 12);
            const vase = new THREE.Mesh(vaseGeo, glossMat('#4a8fbb'));
            vase.position.set(-sw * 0.12, sh / 2 + 0.11, -sd * 0.1);
            group.add(vase);

            // Legs (4 tapered wood)
            const legGeo2 = new THREE.CylinderGeometry(0.035, 0.022, sh - 0.06, 8);
            const ox = sw / 2 - 0.07;
            const oz = sd / 2 - 0.07;
            const ly = 0;
            [[-ox, -oz], [ox, -oz], [-ox, oz], [ox, oz]].forEach(([lx, lz]) => {
              const leg = new THREE.Mesh(legGeo2, woodMat('#3d2010', 0.8));
              leg.position.set(lx, ly, lz);
              leg.castShadow = true;
              group.add(leg);
            });
            break;
          }

          case 'dining_table': {
            const sw = item.scale[0];
            const sh = item.scale[1];
            const sd = item.scale[2];

            // Tabletop planks (3 wood planks side by side)
            for (let p = 0; p < 5; p++) {
              const plankGeo = new THREE.BoxGeometry(sw / 5 - 0.01, 0.06, sd);
              const plank = new THREE.Mesh(plankGeo, woodMat(item.color, 0.65));
              plank.position.set(-sw / 2 + (p + 0.5) * sw / 5, sh / 2 - 0.03, 0);
              plank.castShadow = true; plank.receiveShadow = true;
              group.add(plank);
            }
            // Central cross support
            const suppGeo = new THREE.BoxGeometry(sw * 0.8, 0.05, 0.08);
            const supp = new THREE.Mesh(suppGeo, woodMat('#3d2010', 0.7));
            supp.position.y = -sh * 0.35;
            group.add(supp);
            // Legs
            const dLegGeo = new THREE.BoxGeometry(0.08, sh, 0.08);
            const ox2 = sw / 2 - 0.1;
            const oz2 = sd / 2 - 0.1;
            [[-ox2, -oz2], [ox2, -oz2], [-ox2, oz2], [ox2, oz2]].forEach(([lx, lz]) => {
              const leg = new THREE.Mesh(dLegGeo, woodMat('#3d2010', 0.8));
              leg.position.set(lx, 0, lz);
              leg.castShadow = true;
              group.add(leg);
            });
            break;
          }

          case 'desk': {
            const sw = item.scale[0];
            const sh = item.scale[1];
            const sd = item.scale[2];

            // Desktop surface
            const topGeo3 = new THREE.BoxGeometry(sw, 0.05, sd);
            const top3 = new THREE.Mesh(topGeo3, woodMat(item.color, 0.6));
            top3.position.y = sh / 2;
            top3.castShadow = true; top3.receiveShadow = true;
            group.add(top3);

            // Left drawer pedestal
            const pedestalGeo = new THREE.BoxGeometry(sw * 0.32, sh * 0.82, sd * 0.9);
            const pedestal = new THREE.Mesh(pedestalGeo, woodMat(item.color, 0.7));
            pedestal.position.set(-sw / 2 + sw * 0.16, -sh * 0.06, 0);
            pedestal.castShadow = true; pedestal.receiveShadow = true;
            group.add(pedestal);
            // Drawer fronts on pedestal (3 drawers)
            for (let d = 0; d < 3; d++) {
              const drawerGeo = new THREE.BoxGeometry(sw * 0.29, sh * 0.22, 0.03);
              const drawer = new THREE.Mesh(drawerGeo, woodMat(item.color, 0.55));
              drawer.position.set(-sw / 2 + sw * 0.165, sh / 2 - sh * 0.25 - d * sh * 0.25, sd / 2 + 0.01);
              group.add(drawer);
              // Drawer pull handle
              const pullGeo = new THREE.CylinderGeometry(0.009, 0.009, 0.1, 8);
              const pull = new THREE.Mesh(pullGeo, metalMat('#a0a0a0', 0.2));
              pull.rotation.z = Math.PI / 2;
              pull.position.set(-sw / 2 + sw * 0.165, sh / 2 - sh * 0.245 - d * sh * 0.25, sd / 2 + 0.03);
              group.add(pull);
            }

            // Right leg + stretcher
            const rLegGeo = new THREE.BoxGeometry(0.05, sh * 0.9, sd * 0.9);
            const rLeg = new THREE.Mesh(rLegGeo, woodMat(item.color, 0.7));
            rLeg.position.set(sw / 2 - 0.04, -sh * 0.07, 0);
            rLeg.castShadow = true;
            group.add(rLeg);

            // Laptop / monitor on desk
            const monBaseGeo = new THREE.BoxGeometry(0.38, 0.015, 0.25);
            const monBase = new THREE.Mesh(monBaseGeo, metalMat('#2a2a2a', 0.4, 0.7));
            monBase.position.set(sw * 0.1, sh / 2 + 0.015, -sd * 0.05);
            group.add(monBase);
            const monScreenGeo = new THREE.BoxGeometry(0.36, 0.24, 0.012);
            const monScreen = new THREE.Mesh(monScreenGeo, metalMat('#111', 0.4, 0.6));
            monScreen.position.set(sw * 0.1, sh / 2 + 0.135, -sd * 0.05);
            monScreen.rotation.x = -0.18;
            group.add(monScreen);
            // Screen glow
            const dispGeo = new THREE.BoxGeometry(0.33, 0.21, 0.002);
            const disp = new THREE.Mesh(dispGeo, new THREE.MeshBasicMaterial({ color: '#1a3a6a' }));
            disp.position.set(sw * 0.1, sh / 2 + 0.137, -sd * 0.05 + 0.007);
            disp.rotation.x = -0.18;
            group.add(disp);
            break;
          }

          case 'plant': {
            const sh = item.scale[1];

            // Terracotta pot base
            const potBodyGeo = new THREE.CylinderGeometry(0.15, 0.11, 0.32, 14);
            const potBody = new THREE.Mesh(potBodyGeo, new THREE.MeshStandardMaterial({ color: '#c1440e', roughness: 0.85 }));
            potBody.position.y = -sh / 2 + 0.16;
            potBody.castShadow = true;
            group.add(potBody);
            // Pot rim
            const potRimGeo = new THREE.TorusGeometry(0.16, 0.02, 8, 20);
            const potRim = new THREE.Mesh(potRimGeo, new THREE.MeshStandardMaterial({ color: '#b03a0a', roughness: 0.8 }));
            potRim.position.y = -sh / 2 + 0.32;
            potRim.rotation.x = Math.PI / 2;
            group.add(potRim);
            // Soil
            const soilGeo = new THREE.CylinderGeometry(0.145, 0.145, 0.04, 12);
            const soil = new THREE.Mesh(soilGeo, new THREE.MeshStandardMaterial({ color: '#2d1a0a', roughness: 1.0 }));
            soil.position.y = -sh / 2 + 0.36;
            group.add(soil);

            // Central stem
            const stemGeo = new THREE.CylinderGeometry(0.025, 0.035, sh * 0.72, 8);
            const stem = new THREE.Mesh(stemGeo, new THREE.MeshStandardMaterial({ color: '#3d5a20', roughness: 0.85 }));
            stem.position.y = sh * 0.02;
            stem.castShadow = true;
            group.add(stem);

            // Multiple leaf clusters at different heights & angles
            const leafData: [number, number, number, number, number][] = [
              [0, sh * 0.3, 0, 0.45, 0.7],
              [0.22, sh * 0.22, -0.2, 0.35, 0.6],
              [-0.18, sh * 0.25, 0.18, 0.3, 0.65],
              [0.1, sh * 0.42, 0.1, 0.38, 0.75],
              [-0.1, sh * 0.38, -0.1, 0.33, 0.7],
              [0, sh * 0.5, 0, 0.42, 0.8],
            ];
            leafData.forEach(([lx, ly, lz, rx, ry]) => {
              const leafGeo = new THREE.SphereGeometry(item.scale[0] * 0.36, 8, 6);
              leafGeo.scale(rx, ry, 0.65);
              const leaf = new THREE.Mesh(leafGeo, new THREE.MeshStandardMaterial({ color: '#2d7a3a', roughness: 0.88 }));
              leaf.position.set(lx, ly, lz);
              leaf.castShadow = true;
              group.add(leaf);
            });
            break;
          }

          case 'light': {
            const sh = item.scale[1];
            const lampMat = metalMat(item.color, 0.25, 0.8);

            // Weighted base disc
            const baseGeo = new THREE.CylinderGeometry(0.22, 0.18, 0.04, 18);
            const base = new THREE.Mesh(baseGeo, lampMat);
            base.position.y = -sh / 2;
            base.castShadow = true; base.receiveShadow = true;
            group.add(base);

            // Mid-weight ring above base
            const ringGeo = new THREE.TorusGeometry(0.12, 0.02, 8, 20);
            const ring = new THREE.Mesh(ringGeo, lampMat);
            ring.position.y = -sh / 2 + 0.09;
            ring.rotation.x = Math.PI / 2;
            group.add(ring);

            // Pole (slight taper)
            const poleGeo = new THREE.CylinderGeometry(0.016, 0.022, sh - 0.4, 8);
            const pole = new THREE.Mesh(poleGeo, lampMat);
            pole.position.y = -0.08;
            pole.castShadow = true;
            group.add(pole);

            // Lamp shade (double-cone shape)
            const shadeTopGeo = new THREE.CylinderGeometry(0.1, 0.22, 0.28, 18, 1, true);
            const shadeTop = new THREE.Mesh(shadeTopGeo, new THREE.MeshStandardMaterial({
              color: '#f5f0e4', roughness: 0.9, side: THREE.DoubleSide
            }));
            shadeTop.position.y = sh / 2 - 0.18;
            shadeTop.castShadow = true;
            group.add(shadeTop);

            // Upper shade cap
            const capGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.025, 14);
            const cap = new THREE.Mesh(capGeo, lampMat);
            cap.position.y = sh / 2 - 0.035;
            group.add(cap);

            // Lower shade inner edge ring
            const edgeGeo = new THREE.TorusGeometry(0.22, 0.012, 6, 20);
            const edge = new THREE.Mesh(edgeGeo, lampMat);
            edge.rotation.x = Math.PI / 2;
            edge.position.y = sh / 2 - 0.32;
            group.add(edge);

            // Glowing bulb
            const bulbGeo = new THREE.SphereGeometry(0.07, 10, 10);
            const bulb = new THREE.Mesh(bulbGeo, new THREE.MeshBasicMaterial({ color: 0xffdb88 }));
            bulb.position.y = sh / 2 - 0.2;
            group.add(bulb);
            break;
          }

          case 'rug': {
            const sw = item.scale[0];
            const sd = item.scale[2];

            // Main rug body
            const rugGeo = new THREE.BoxGeometry(sw, 0.012, sd);
            const rug = new THREE.Mesh(rugGeo, fabricMat(item.color));
            rug.position.y = 0.006;
            rug.receiveShadow = true;
            group.add(rug);

            // Decorative inner border frame
            const borderMat = fabricMat('#c0a070');
            const bThick = 0.06;
            const bDepth = 0.006;
            [[sw, bThick, -sd / 2 + bThick / 2], [sw, bThick, sd / 2 - bThick / 2],
            [bThick, sd - bThick * 2, -sw / 2 + bThick / 2], [bThick, sd - bThick * 2, sw / 2 - bThick / 2]]
              .forEach(([bw, bd, bz], idx) => {
                const borderGeo = idx < 2
                  ? new THREE.BoxGeometry(bw, bDepth + 0.002, bd as number)
                  : new THREE.BoxGeometry(bw as number, bDepth + 0.002, bd);
                const border = new THREE.Mesh(borderGeo, borderMat);
                if (idx < 2) {
                  border.position.set(0, 0.013, bz);
                } else {
                  border.position.set(bz, 0.013, 0);
                }
                group.add(border);
              });
            // Fringe tassels on short edges
            for (let t = -5; t <= 5; t++) {
              const tasselGeo = new THREE.CylinderGeometry(0.008, 0.004, 0.08, 5);
              const tassel = new THREE.Mesh(tasselGeo, fabricMat('#d4b080'));
              tassel.position.set(t * (sw / 12), 0, -sd / 2 - 0.04);
              group.add(tassel);
              const tassel2 = tassel.clone();
              tassel2.position.set(t * (sw / 12), 0, sd / 2 + 0.04);
              group.add(tassel2);
            }
            break;
          }

          case 'tv': {
            const sw = item.scale[0];
            const sh = item.scale[1];

            // TV Stand / base
            const standGeo = new THREE.BoxGeometry(sw * 0.24, sh * 0.12, 0.28);
            const stand = new THREE.Mesh(standGeo, metalMat('#1a1a1a', 0.5, 0.7));
            stand.position.y = -sh / 2 - sh * 0.06;
            stand.castShadow = true;
            group.add(stand);
            const standFeetGeo = new THREE.BoxGeometry(sw * 0.28, 0.025, 0.3);
            const standFeet = new THREE.Mesh(standFeetGeo, metalMat('#222', 0.5, 0.6));
            standFeet.position.y = -sh / 2 - sh * 0.12;
            group.add(standFeet);

            // Screen back (dark grey)
            const backGeo = new THREE.BoxGeometry(sw, sh, 0.08);
            const back = new THREE.Mesh(backGeo, metalMat('#1a1a1a', 0.5, 0.6));
            group.add(back);

            // Thin bezel frame
            const bezelMat = metalMat('#111', 0.5, 0.5);
            [[sw, sh * 0.04, sw / 2, sh * 0.02 - sh / 2], // bottom
            [sw, sh * 0.025, sw / 2, sh / 2 - 0.012],    // top
            [0.025, sh, 0, 0], [0.025, sh, 0, 0]]
              .forEach(() => { }); // handled below
            const bezelB = new THREE.Mesh(new THREE.BoxGeometry(sw, sh * 0.04, 0.012), bezelMat);
            bezelB.position.set(0, -sh / 2 + sh * 0.02, 0.04);
            group.add(bezelB);
            const bezelT = new THREE.Mesh(new THREE.BoxGeometry(sw, sh * 0.025, 0.012), bezelMat);
            bezelT.position.set(0, sh / 2 - 0.012, 0.04);
            group.add(bezelT);
            const bezelL = new THREE.Mesh(new THREE.BoxGeometry(0.025, sh, 0.012), bezelMat);
            bezelL.position.set(-sw / 2 + 0.012, 0, 0.04);
            group.add(bezelL);
            const bezelR = bezelL.clone();
            bezelR.position.x = sw / 2 - 0.012;
            group.add(bezelR);

            // Display screen with gradient (dark blue → lighter blue to simulate content)
            const screenGeo = new THREE.BoxGeometry(sw - 0.05, sh - 0.06, 0.005);
            const screen = new THREE.Mesh(screenGeo, new THREE.MeshBasicMaterial({ color: '#0d1f3c' }));
            screen.position.set(0, 0.01, 0.045);
            group.add(screen);
            // Highlight strip across bottom of screen (UI bar simulation)
            const uiBarGeo = new THREE.BoxGeometry(sw - 0.06, sh * 0.08, 0.002);
            const uiBar = new THREE.Mesh(uiBarGeo, new THREE.MeshBasicMaterial({ color: '#1a3a6e' }));
            uiBar.position.set(0, -sh / 2 + sh * 0.1, 0.05);
            group.add(uiBar);
            // Logo dot
            const logoDot = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.01, 12), metalMat('#888', 0.2, 0.9));
            logoDot.position.set(0, -sh / 2 + 0.02, 0.046);
            logoDot.rotation.x = Math.PI / 2;
            group.add(logoDot);
            break;
          }

          case 'tv_unit': {
            const sw = item.scale[0];
            const sh = item.scale[1];
            const sd = item.scale[2];
            const matW = woodMat(item.color, 0.65);

            // Main carcass
            const carcGeo = new THREE.BoxGeometry(sw, sh, sd);
            const carc = new THREE.Mesh(carcGeo, matW);
            carc.castShadow = true; carc.receiveShadow = true;
            group.add(carc);

            // Two cabinet doors (left and right) with gap
            const doorW = sw / 2 - 0.045;
            [-sw / 4 - 0.01, sw / 4 + 0.01].forEach((dx, i) => {
              const doorGeo = new THREE.BoxGeometry(doorW, sh * 0.85, 0.02);
              const door = new THREE.Mesh(doorGeo, woodMat(item.color, 0.55));
              door.position.set(dx, 0, sd / 2 + 0.01);
              door.castShadow = true;
              group.add(door);
              // Door handle
              const handleGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.15, 8);
              const handle = new THREE.Mesh(handleGeo, metalMat('#c0a060', 0.2, 0.8));
              handle.rotation.z = Math.PI / 2;
              handle.position.set(dx + (i === 0 ? doorW / 2 - 0.12 : -doorW / 2 + 0.12), 0, sd / 2 + 0.025);
              group.add(handle);
            });

            // Central open shelf with media player
            const shelveGeo = new THREE.BoxGeometry(sw * 0.26, 0.016, sd * 0.85);
            const shelve = new THREE.Mesh(shelveGeo, matW);
            shelve.position.set(0, sh * 0.05, 0);
            group.add(shelve);
            // Media player box
            const playerGeo = new THREE.BoxGeometry(0.22, 0.04, 0.16);
            const player = new THREE.Mesh(playerGeo, metalMat('#222', 0.5, 0.5));
            player.position.set(0, sh * 0.075, 0);
            group.add(player);
            // LED strip glow on the top back
            const ledGeo = new THREE.BoxGeometry(sw * 0.9, 0.015, 0.02);
            const led = new THREE.Mesh(ledGeo, new THREE.MeshBasicMaterial({ color: '#0070ff' }));
            led.position.set(0, sh / 2, -sd / 2 + 0.01);
            group.add(led);

            // Hairpin legs (4 tapered metal rods)
            const hLegGeo = new THREE.CylinderGeometry(0.015, 0.008, sh * 0.22, 6);
            const hLegMat = metalMat('#606060', 0.3, 0.85);
            [[-sw / 2 + 0.1, -sd / 2 + 0.1], [sw / 2 - 0.1, -sd / 2 + 0.1],
            [-sw / 2 + 0.1, sd / 2 - 0.1], [sw / 2 - 0.1, sd / 2 - 0.1]].forEach(([lx, lz]) => {
              const hLeg = new THREE.Mesh(hLegGeo, hLegMat);
              hLeg.position.set(lx, -sh / 2 - sh * 0.1, lz);
              group.add(hLeg);
            });
            break;
          }

          case 'cabinet':
          case 'wardrobe': {
            const sw = item.scale[0];
            const sh = item.scale[1];
            const sd = item.scale[2];
            const matWard = woodMat(item.color, 0.7);

            // Main carcass
            const wardGeo = new THREE.BoxGeometry(sw, sh, sd);
            const ward = new THREE.Mesh(wardGeo, matWard);
            ward.castShadow = true; ward.receiveShadow = true;
            group.add(ward);

            // Crown molding (top ledge)
            const crownGeo = new THREE.BoxGeometry(sw + 0.04, 0.05, sd + 0.03);
            const crown = new THREE.Mesh(crownGeo, woodMat(item.color, 0.6));
            crown.position.y = sh / 2 + 0.025;
            group.add(crown);

            // Base kicker board
            const kickGeo = new THREE.BoxGeometry(sw - 0.02, 0.09, sd * 0.4);
            const kick = new THREE.Mesh(kickGeo, woodMat('#2a1a08', 0.8));
            kick.position.set(0, -sh / 2 + 0.045, sd / 2 - sd * 0.2);
            group.add(kick);

            // Two double doors with a vertical center groove
            const doorHalf = sw / 2 - 0.01;
            [-sw / 4, sw / 4].forEach((dx, i) => {
              const dGeo = new THREE.BoxGeometry(doorHalf - 0.01, sh - 0.12, 0.025);
              const d = new THREE.Mesh(dGeo, woodMat(item.color, 0.55));
              d.position.set(dx, 0, sd / 2 + 0.013);
              d.castShadow = true;
              group.add(d);
              // Inset panel on door
              const panelGeo = new THREE.BoxGeometry(doorHalf - 0.08, sh * 0.7, 0.012);
              const panel = new THREE.Mesh(panelGeo, woodMat(item.color, 0.5));
              panel.position.set(dx, 0, sd / 2 + 0.025);
              group.add(panel);
              // Long chrome bar handle
              const handleBarGeo = new THREE.CylinderGeometry(0.012, 0.012, sh * 0.22, 8);
              const handleBar = new THREE.Mesh(handleBarGeo, metalMat('#c0c0c0', 0.15, 0.9));
              handleBar.position.set(dx + (i === 0 ? doorHalf / 2 - 0.06 : -doorHalf / 2 + 0.06), sh * 0.1, sd / 2 + 0.04);
              group.add(handleBar);
            });

            // Center vertical divider line
            const divGeo = new THREE.BoxGeometry(0.01, sh - 0.12, 0.02);
            const div = new THREE.Mesh(divGeo, woodMat('#1a0e04', 0.9));
            div.position.set(0, 0, sd / 2 + 0.02);
            group.add(div);
            break;
          }

          case 'chair': {
            const sw = item.scale[0];
            const sh = item.scale[1];
            const sd = item.scale[2];

            // Seat cushion (plump)
            const seatGeo = new THREE.BoxGeometry(sw, sh * 0.18, sd);
            const seat = new THREE.Mesh(seatGeo, fabricMat(item.color));
            seat.position.y = sh * 0.06;
            seat.castShadow = true;
            group.add(seat);

            // Seat frame below cushion
            const frameGeo2 = new THREE.BoxGeometry(sw, sh * 0.06, sd);
            const frame2 = new THREE.Mesh(frameGeo2, woodMat('#4a2e10', 0.75));
            frame2.position.y = -sh * 0.035;
            frame2.castShadow = true;
            group.add(frame2);

            // Backrest (slats + cushion)
            const backFrameGeo = new THREE.BoxGeometry(sw + 0.04, sh * 0.55, 0.05);
            const backFrame = new THREE.Mesh(backFrameGeo, woodMat('#4a2e10', 0.7));
            backFrame.position.set(0, sh * 0.35, -sd / 2 + 0.025);
            group.add(backFrame);
            const backCushGeo = new THREE.BoxGeometry(sw - 0.02, sh * 0.48, 0.1);
            const backCush = new THREE.Mesh(backCushGeo, fabricMat(item.color));
            backCush.position.set(0, sh * 0.35, -sd / 2 + 0.075);
            backCush.castShadow = true;
            group.add(backCush);

            // Armrests
            const armGeo2 = new THREE.BoxGeometry(0.05, 0.05, sd * 0.6);
            const armMat2 = woodMat('#4a2e10', 0.7);
            [-sw / 2 + 0.025, sw / 2 - 0.025].forEach(ax => {
              const arm = new THREE.Mesh(armGeo2, armMat2);
              arm.position.set(ax, sh * 0.2, sd * 0.04);
              group.add(arm);
            });

            // 4 angled tapered legs
            const legGeoC = new THREE.CylinderGeometry(0.022, 0.012, sh * 0.52, 8);
            const legMatC = woodMat('#2e1a08', 0.8);
            const lox = sw / 2 - 0.06;
            const loz = sd / 2 - 0.06;
            const ly2 = -sh * 0.24;
            [[-lox, -loz, 0.08, -0.06], [lox, -loz, -0.08, -0.06],
            [-lox, loz, 0.08, 0.06], [lox, loz, -0.08, 0.06]]
              .forEach(([lx, lz, rx, rz]) => {
                const leg = new THREE.Mesh(legGeoC, legMatC);
                leg.position.set(lx, ly2, lz);
                leg.rotation.set(rz * 0.15, 0, rx * 0.15);
                leg.castShadow = true;
                group.add(leg);
              });
            break;
          }

          case 'ac': {
            const sw = item.scale[0];
            const sh = item.scale[1];
            const sd = item.scale[2];

            // Main body
            const acBodyGeo = new THREE.BoxGeometry(sw, sh, sd);
            const acBody = new THREE.Mesh(acBodyGeo, metalMat('#f0f0f0', 0.5, 0.05));
            acBody.castShadow = true; acBody.receiveShadow = true;
            group.add(acBody);

            // Front grille panel
            const grilleGeo = new THREE.BoxGeometry(sw * 0.88, sh * 0.5, 0.01);
            const grille = new THREE.Mesh(grilleGeo, metalMat('#e0e0e0', 0.6, 0.1));
            grille.position.set(0, -sh * 0.1, sd / 2 + 0.005);
            group.add(grille);
            // Horizontal grille slats
            for (let g = 0; g < 5; g++) {
              const slatGeo = new THREE.BoxGeometry(sw * 0.86, 0.012, 0.008);
              const slat = new THREE.Mesh(slatGeo, metalMat('#d0d0d0', 0.5));
              slat.position.set(0, -sh * 0.02 - g * sh * 0.1, sd / 2 + 0.01);
              group.add(slat);
            }

            // Control panel strip (top)
            const ctrlGeo = new THREE.BoxGeometry(sw * 0.3, sh * 0.18, 0.015);
            const ctrl = new THREE.Mesh(ctrlGeo, metalMat('#e8e8e8', 0.4));
            ctrl.position.set(sw * 0.28, sh * 0.36, sd / 2 + 0.008);
            group.add(ctrl);
            // LED indicator dot
            const ledDotGeo = new THREE.SphereGeometry(0.012, 8, 8);
            const ledDot = new THREE.Mesh(ledDotGeo, new THREE.MeshBasicMaterial({ color: '#00cc88' }));
            ledDot.position.set(sw * 0.34, sh * 0.37, sd / 2 + 0.016);
            group.add(ledDot);

            // Vents on side
            [-sw / 2 - 0.005, sw / 2 + 0.005].forEach((vx, i) => {
              const ventGeo = new THREE.BoxGeometry(0.01, sh * 0.6, sd * 0.7);
              const vent = new THREE.Mesh(ventGeo, metalMat('#d8d8d8', 0.5));
              vent.position.set(vx, 0, 0);
              group.add(vent);
            });
            break;
          }

          default: {
            const fallbackGeo = new THREE.BoxGeometry(item.scale[0], item.scale[1], item.scale[2]);
            const mesh = new THREE.Mesh(fallbackGeo, itemMat);
            mesh.castShadow = true; mesh.receiveShadow = true;
            group.add(mesh);
            break;
          }
        }

        // Add selected highlight ring
        if (isSelected) {
          const bbox = new THREE.BoxHelper(group, 0xa78bfa);
          group.add(bbox);
        }

        // Assign metadata for raycasting
        group.userData = { id: item.id };
        scene.add(group);
        furnitureMeshesRef.current[item.id] = group;
      });
    }

    // --- 8. Raycasting (Furniture Click Selection) ---
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const handleCanvasClick = (event: MouseEvent) => {
      if (exteriorLayoutData) return; // disable selection in exterior mode
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);

      // Check intersections with all groups
      const intersects = raycaster.intersectObjects(scene.children, true);
      
      let clickedFurnitureId: string | null = null;
      for (let i = 0; i < intersects.length; i++) {
        let obj: THREE.Object3D | null = intersects[i].object;
        while (obj && obj !== scene) {
          if (obj.userData && obj.userData.id) {
            clickedFurnitureId = obj.userData.id;
            break;
          }
          obj = obj.parent;
        }
        if (clickedFurnitureId) break;
      }
      
      if (clickedFurnitureId) {
        onSelectFurniture(clickedFurnitureId);
      } else {
        // if user clicked background, deselect
        onSelectFurniture(null);
      }
    };

    renderer.domElement.addEventListener('click', handleCanvasClick);

    // --- 9. Animation loop ---
    let animationFrameId: number;
    let angle = 0;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      // Handle custom camera modes
      if (viewMode === 'fly' && isPlayingFly) {
        angle += 0.003;
        const radius = exteriorLayoutData ? 18 : 9;
        camera.position.x = Math.sin(angle) * radius;
        camera.position.z = Math.cos(angle) * radius;
        camera.position.y = exteriorLayoutData
          ? 8 + Math.sin(angle * 2) * 3
          : 4.5 + Math.sin(angle * 2) * 1.5;
        camera.lookAt(0, exteriorLayoutData ? 2.2 : 0.8, 0);
      } else {
        controls.update();
      }

      renderer.render(scene, camera);
    };
    animate();

    // --- 10. Window resize ---
    const handleResize = () => {
      if (!containerRef.current || !rendererRef.current || !cameraRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight || 450;
      
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // --- Cleanup ---
    return () => {
      window.removeEventListener('resize', handleResize);
      if (rendererRef.current && containerRef.current) {
        rendererRef.current.domElement.removeEventListener('click', handleCanvasClick);
        try {
          containerRef.current.removeChild(rendererRef.current.domElement);
        } catch (e) {
          // ignore
        }
      }
      cancelAnimationFrame(animationFrameId);
      scene.clear();
    };
  }, [layoutData, selectedFurnitureId, viewMode, isPlayingFly, exteriorLayoutData]);

  // Handle Camera toggles (2D, 3D)
  const handleViewChange = (mode: '3d' | '2d') => {
    setViewMode(mode);
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls) return;

    controls.reset();
    setIsPlayingFly(false);

    if (mode === '2d') {
      // Overhead view
      camera.position.set(0, 16, 0.01);
      controls.target.set(0, 0, 0);
      controls.enableRotate = false; // block orbit rotation in 2D mode
    } else {
      // standard 3d view
      if (exteriorLayoutData) {
        camera.position.set(13, 11, 14);
        controls.target.set(0, 1.5, 0);
      } else {
        camera.position.set(7, 6, 8);
        controls.target.set(0, 0.5, 0);
      }
      controls.enableRotate = true;
    }
  };

  return (
    <div className="relative w-full h-full min-h-[400px] flex flex-col bg-[#eeeae4] rounded-2xl overflow-hidden border border-black/[0.07] shadow-inner">
      {/* 3D Canvas area */}
      <div ref={containerRef} className="flex-1 w-full h-[400px] sm:h-[450px]" />

      {/* 3D Controls Bar Overlay */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-3 py-2 bg-white/90 backdrop-blur-md rounded-xl border border-black/[0.08] shadow-md z-20">
        <button
          onClick={() => handleViewChange('3d')}
          className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
            viewMode === '3d' ? 'bg-[#1a1a1a] text-white shadow-sm' : 'text-[#6b6b6b] hover:text-[#1a1a1a]'
          }`}
        >
          <Compass className="h-3.5 w-3.5" />
          {exteriorLayoutData ? 'House Perspective 3D' : 'Perspective 3D'}
        </button>

        <button
          onClick={() => handleViewChange('2d')}
          className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
            viewMode === '2d' ? 'bg-[#1a1a1a] text-white shadow-sm' : 'text-[#6b6b6b] hover:text-[#1a1a1a]'
          }`}
        >
          <Maximize2 className="h-3.5 w-3.5 rotate-45" />
          2D Layout
        </button>

      </div>

      {/* Selected Element floating banner */}
      {selectedFurnitureId && !exteriorLayoutData && (
        <div className="absolute top-3 left-3 flex items-center gap-2 px-3 py-1.5 bg-white/90 backdrop-blur-md rounded-full border border-black/[0.08] text-xs text-[#6b6b6b] shadow-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-[#8b5cf6]" />
          <span>
            <strong className="text-[#1a1a1a]">
              {layoutData.furniture.find((f) => f.id === selectedFurnitureId)?.name || 'Item'}
            </strong>{' '}selected
          </span>
        </div>
      )}
    </div>
  );
}
