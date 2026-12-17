"use client";

import React, { Component, Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
  useGLTF,
} from "@react-three/drei";

/**
 * ErrorBoundary khusus untuk Hero & Modal 3D Preview agar jika file .glb
 * belum tersedia atau gagal dimuat, otomatis jatuh ke objek 3D procedural
 * tanpa mengganggu komponen GlassesModel3D.jsx milik Virtual Try-On.
 */
class ShowcaseModelBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidUpdate(prevProps) {
    if (prevProps.modelUrl !== this.props.modelUrl && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function isBridgeFacingNegativeZ(root, box, size, center) {
  let centerSumZ = 0;
  let centerCount = 0;
  const xThreshold = size.x * 0.18;
  const v = new THREE.Vector3();

  root.traverse((obj) => {
    if (!obj.isMesh || !obj.geometry?.attributes?.position) return;
    const posAttr = obj.geometry.attributes.position;
    const step = Math.max(1, Math.floor(posAttr.count / 500));
    for (let i = 0; i < posAttr.count; i += step) {
      v.fromBufferAttribute(posAttr, i).applyMatrix4(obj.matrixWorld);
      if (Math.abs(v.x - center.x) < xThreshold) {
        centerSumZ += v.z;
        centerCount += 1;
      }
    }
  });

  if (centerCount === 0) return false;
  return centerSumZ / centerCount < center.z - size.z * 0.05;
}

/**
 * Procedural 3D Eyewear Fallback (hanya untuk Hero & Modal Preview bila .glb belum tersedia).
 */
export function ProceduralShowcaseGlasses({
  shapeStyle = "panto",
  colorHex = "#10233E",
  accentHex = "#94A3B8",
}) {
  const isSquare = shapeStyle === "square" || shapeStyle === "browline" || shapeStyle === "geometric";
  const isRimless = shapeStyle === "oval";
  const isAviator = shapeStyle === "aviator";
  const rimRadius = isSquare ? 0.34 : 0.36;
  const tubeRadius = isRimless ? 0.012 : shapeStyle === "round" ? 0.026 : 0.04;

  return (
    <group>
      {[-0.48, 0.48].map((xPos, idx) => (
        <group key={idx} position={[xPos, 0, 0.24]}>
          <mesh rotation={[0, 0, isSquare ? Math.PI / 4 : 0]}>
            <torusGeometry
              args={[rimRadius, tubeRadius, 24, isSquare ? 4 : 48]}
            />
            <meshPhysicalMaterial
              color={colorHex}
              roughness={0.2}
              metalness={0.65}
              clearcoat={0.85}
              clearcoatRoughness={0.12}
            />
          </mesh>

          <mesh position={[0, 0, -0.005]}>
            <circleGeometry args={[rimRadius * 0.93, 40]} />
            <meshPhysicalMaterial
              color="#EBF5FF"
              transparent
              opacity={0.18}
              roughness={0.05}
              metalness={0.05}
              reflectivity={0.95}
              clearcoat={1}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}

      {/* Bridge */}
      <mesh position={[0, 0.04, 0.25]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.024, 0.024, 0.28, 18]} />
        <meshStandardMaterial color={accentHex} roughness={0.22} metalness={0.82} />
      </mesh>

      {isAviator && (
        <mesh position={[0, 0.2, 0.25]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.016, 0.016, 0.54, 16]} />
          <meshStandardMaterial color={accentHex} roughness={0.2} metalness={0.85} />
        </mesh>
      )}

      {/* Temples */}
      {[-0.86, 0.86].map((xPos, idx) => (
        <group key={idx} position={[xPos, 0.04, 0.22]}>
          <mesh position={[0, 0, -0.52]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.022, 0.017, 1.05, 16]} />
            <meshStandardMaterial color={colorHex} roughness={0.24} metalness={0.62} />
          </mesh>
          <mesh position={[0, -0.08, -1.06]} rotation={[Math.PI / 3.1, 0, 0]}>
            <cylinderGeometry args={[0.02, 0.016, 0.22, 12]} />
            <meshStandardMaterial color={colorHex} roughness={0.32} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Centered & Normalized GLB Eyewear Mesh for 360° Orbital Showcase.
 */
function CenteredGLBGlasses({ modelUrl, activeColor, applyVariantTint = false }) {
  const { scene } = useGLTF(modelUrl);
  const activeHex = activeColor?.hex || "";

  const centeredModel = useMemo(() => {
    const root = scene.clone(true);
    root.updateMatrixWorld(true);

    let box = new THREE.Box3().setFromObject(root);
    let size = box.getSize(new THREE.Vector3());
    let center = box.getCenter(new THREE.Vector3());

    if (size.x < size.z * 0.65) {
      root.rotation.y += Math.PI * 0.5;
      root.updateMatrixWorld(true);
      box = new THREE.Box3().setFromObject(root);
      size = box.getSize(new THREE.Vector3());
      center = box.getCenter(new THREE.Vector3());
    }

    if (isBridgeFacingNegativeZ(root, box, size, center)) {
      root.rotation.y += Math.PI;
      root.updateMatrixWorld(true);
      box = new THREE.Box3().setFromObject(root);
      size = box.getSize(new THREE.Vector3());
      center = box.getCenter(new THREE.Vector3());
    }

    // Normalize overall width to 2.15 units for crisp Hero & Studio visibility
    const targetWidth = 2.15;
    const normScale = targetWidth / Math.max(size.x, 0.001);
    root.scale.multiplyScalar(normScale);

    // Center strictly around (0, 0, 0) so 360° orbit rotation pivots smoothly
    root.position.set(
      -center.x * normScale,
      -center.y * normScale,
      -center.z * normScale
    );

    const variantColor = activeHex ? new THREE.Color(activeHex) : null;

    root.traverse((obj) => {
      if (!obj.isMesh || !obj.material) return;

      const sourceMaterials = Array.isArray(obj.material)
        ? obj.material
        : [obj.material];
      const variantMaterials = sourceMaterials.map((sourceMaterial) => {
        const nameLower = `${obj.name || ""} ${sourceMaterial.name || ""}`.toLowerCase();
        const isLens =
          /\blens(?:es)?\b/.test(nameLower) ||
          /\bglass(?:es)?\b/.test(nameLower) ||
          /\bkaca\b/.test(nameLower) ||
          /\bvisor\b/.test(nameLower) ||
          (sourceMaterial.transparent && sourceMaterial.opacity < 0.92);

        if (isLens) {
          return new THREE.MeshPhysicalMaterial({
            color: new THREE.Color("#E8F3FF"),
            transparent: true,
            opacity: 0.17,
            roughness: 0.06,
            metalness: 0.05,
            reflectivity: 0.95,
            clearcoat: 1.0,
            clearcoatRoughness: 0.05,
            depthWrite: false,
            side: THREE.DoubleSide,
          });
        }

        const material = sourceMaterial.clone();
        if (applyVariantTint && variantColor && material.color) {
          // Replace the GLB's painted base-color texture so the whole frame
          // follows the selected swatch instead of keeping its original patches.
          if ("map" in material) material.map = null;
          if ("emissiveMap" in material) material.emissiveMap = null;
          if ("vertexColors" in material) material.vertexColors = false;
          if (material.emissive) material.emissive.set("#000000");
          material.color.copy(variantColor);
        }
        material.needsUpdate = true;
        return material;
      });

      obj.material = Array.isArray(obj.material)
        ? variantMaterials
        : variantMaterials[0];
    });

    return root;
  }, [scene, applyVariantTint, activeHex]);

  return <primitive object={centeredModel} />;
}

/**
 * Optional Procedural Sculptural Aura / Pedestal Ring
 * Acts as default modular companion element when no external `mascotNode` is supplied.
 */
function SpatialEditorialHalo({ accentColor = "#94A3B8", subtle = true }) {
  const ringRef = useRef(null);

  useFrame((state) => {
    if (!ringRef.current) return;
    const t = state.clock.getElapsedTime();
    ringRef.current.rotation.z = t * 0.1;
    ringRef.current.rotation.x = Math.PI * 0.44 + Math.sin(t * 0.5) * 0.04;
  });

  return (
    <group ref={ringRef} position={[0, -0.06, -0.18]}>
      <mesh>
        <torusGeometry args={[1.32, subtle ? 0.005 : 0.008, 16, 96]} />
        <meshStandardMaterial
          color={accentColor}
          roughness={0.3}
          metalness={0.6}
          transparent
          opacity={subtle ? 0.25 : 0.38}
        />
      </mesh>
    </group>
  );
}

/**
 * Modular 3D Showcase Rig:
 * Combines floating animation, cursor tilt parallax, optional mascot/3D object slot (`mascotNode`),
 * and the interactive 3D eyewear frame (.glb or procedural fallback).
 */
export function ModularEyewearShowcaseRig({
  frame,
  activeColor,
  enableFloat = true,
  enableMouseParallax = true,
  initialYaw = -0.32,
  initialPitch = 0.08,
  showHalo = false,
  mascotNode = null,
}) {
  const outerGroupRef = useRef(null);
  const floatGroupRef = useRef(null);

  const modelUrl = frame?.model3dUrl || frame?.modelUrl || "";
  const primaryHex = activeColor?.hex || frame?.colors?.[0]?.hex || "#111111";
  const bridgeHex = primaryHex;

  useFrame((state) => {
    const t = state.clock.getElapsedTime();

    if (floatGroupRef.current && enableFloat) {
      floatGroupRef.current.position.y = Math.sin(t * 1.35) * 0.065;
      floatGroupRef.current.rotation.z = Math.sin(t * 0.85) * 0.025;
      floatGroupRef.current.rotation.y = Math.sin(t * 0.55) * 0.11;
    }

    if (outerGroupRef.current) {
      const targetYaw =
        initialYaw + (enableMouseParallax ? state.pointer.x * 0.36 : 0);
      const targetPitch =
        initialPitch + (enableMouseParallax ? -state.pointer.y * 0.22 : 0);

      outerGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        outerGroupRef.current.rotation.y,
        targetYaw,
        0.065
      );
      outerGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        outerGroupRef.current.rotation.x,
        targetPitch,
        0.065
      );
    }
  });

  const fallbackMesh = (
    <ProceduralShowcaseGlasses
      shapeStyle={frame?.shapeStyle || "panto"}
      colorHex={primaryHex}
      accentHex={bridgeHex}
    />
  );

  return (
    <group ref={outerGroupRef}>
      {showHalo && <SpatialEditorialHalo subtle={false} />}

      <group ref={floatGroupRef}>
        {/* Modular Mascot / Companion 3D Slot so custom 3D heads or mascots can be paired effortlessly */}
        {mascotNode ? <group name="kejora-mascot-slot">{mascotNode}</group> : null}

        {modelUrl ? (
          <ShowcaseModelBoundary key={modelUrl} modelUrl={modelUrl} fallback={fallbackMesh}>
            <Suspense fallback={fallbackMesh}>
              <CenteredGLBGlasses
                key={modelUrl}
                modelUrl={modelUrl}
                activeColor={activeColor}
                applyVariantTint={Boolean(activeColor?.hex)}
              />
            </Suspense>
          </ShowcaseModelBoundary>
        ) : (
          fallbackMesh
        )}
      </group>
    </group>
  );
}

/**
 * Handles OrbitControls + programmatic Zoom In / Zoom Out / Reset View commands for Modal 3D View.
 */
function CameraOrbitController({
  enableZoom = false,
  autoRotate = false,
  autoRotateSpeed = 1.6,
  controlCommand = null,
  defaultCameraZ = 3.25,
}) {
  const controlsRef = useRef(null);
  const { camera } = useThree();
  const lastNonceRef = useRef(null);

  useEffect(() => {
    if (!controlCommand || controlCommand.nonce === lastNonceRef.current) return;
    lastNonceRef.current = controlCommand.nonce;

    const controls = controlsRef.current;
    if (!controls) return;

    if (controlCommand.type === "reset") {
      controls.reset();
      camera.position.set(0, 0.12, defaultCameraZ);
      camera.lookAt(0, 0, 0);
      controls.update();
    } else if (controlCommand.type === "zoomIn") {
      const dir = new THREE.Vector3()
        .subVectors(controls.target, camera.position)
        .normalize();
      const dist = camera.position.distanceTo(controls.target);
      if (dist > 1.45) {
        camera.position.addScaledVector(dir, Math.min(0.42, dist - 1.45));
        controls.update();
      }
    } else if (controlCommand.type === "zoomOut") {
      const dir = new THREE.Vector3()
        .subVectors(camera.position, controls.target)
        .normalize();
      const dist = camera.position.distanceTo(controls.target);
      if (dist < 5.6) {
        camera.position.addScaledVector(dir, Math.min(0.42, 5.6 - dist));
        controls.update();
      }
    }
  }, [controlCommand, camera, defaultCameraZ]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={false}
      enableZoom={enableZoom}
      minDistance={1.45}
      maxDistance={5.6}
      autoRotate={autoRotate}
      autoRotateSpeed={autoRotateSpeed}
      enableDamping
      dampingFactor={0.06}
      minPolarAngle={Math.PI * 0.18}
      maxPolarAngle={Math.PI * 0.82}
    />
  );
}

/**
 * InteractiveEyewearStage
 * Loaded via next/dynamic(..., { ssr: false }) across Hero, Feature Showcase, and Modal 3D View.
 */
export default function InteractiveEyewearStage({
  frame,
  activeColor,
  variant = "hero", // "hero" | "modal" | "feature"
  autoRotate = false,
  isActive = true,
  controlCommand = null,
  mascotNode = null,
  className = "",
}) {
  const isModal = variant === "modal";
  const isHero = variant === "hero";
  const defaultCameraZ = isModal ? 3.1 : isHero ? 3.25 : 3.35;

  return (
    <div className={`relative h-full w-full select-none ${className}`}>
      <Canvas
        frameloop={isActive ? "always" : "never"}
        dpr={[1, 1.5]}
        camera={{
          fov: 38,
          near: 0.1,
          far: 50,
          position: [0, 0.12, defaultCameraZ],
        }}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
        }}
      >
        {/* Studio Softbox Lighting Rig (Clean Silver & Steel Blue Rim) */}
        <ambientLight intensity={0.9} />
        <directionalLight position={[3.5, 4.5, 4.5]} intensity={1.85} color="#FFFFFF" />
        <directionalLight position={[-3.5, 2.0, 2.5]} intensity={1.05} color="#F8FAFC" />
        <directionalLight position={[0, -2.5, -3]} intensity={0.55} color="#CBD5E1" />

        <Environment resolution={256}>
          {/* Top Main Softbox */}
          <Lightformer
            form="rect"
            intensity={2.5}
            color="#FFFFFF"
            position={[0, 5, 2]}
            rotation={[Math.PI / 2.3, 0, 0]}
            scale={[8, 3, 1]}
          />
          {/* Left Clean Studio Fill Softbox */}
          <Lightformer
            form="rect"
            intensity={1.45}
            color="#F8FAFC"
            position={[-5, 1.5, 2]}
            rotation={[0, Math.PI / 2.4, 0]}
            scale={[4, 5, 1]}
          />
          {/* Right Crisp Steel-Silver Rim Softbox */}
          <Lightformer
            form="rect"
            intensity={1.4}
            color="#E2E8F0"
            position={[5, 1, 1.5]}
            rotation={[0, -Math.PI / 2.4, 0]}
            scale={[4, 5, 1]}
          />
          {/* Subtle Cool Silver Back Rim Light */}
          <Lightformer
            form="ring"
            intensity={0.75}
            color="#CBD5E1"
            position={[0, 0.5, -4]}
            scale={[3.5, 3.5, 1]}
          />
        </Environment>

        <ModularEyewearShowcaseRig
          frame={frame}
          activeColor={activeColor}
          enableFloat={!isModal}
          enableMouseParallax={!isModal}
          initialYaw={isModal ? -0.24 : -0.28}
          initialPitch={isModal ? 0.06 : 0.08}
          showHalo={false}
          mascotNode={mascotNode}
        />

        <ContactShadows
          position={[0, -0.78, 0]}
          opacity={isHero ? 0.3 : 0.2}
          scale={4.6}
          blur={2.6}
          far={2.2}
          color="#081221"
        />

        <CameraOrbitController
          enableZoom={isModal}
          autoRotate={autoRotate}
          autoRotateSpeed={isModal ? 1.8 : 0.9}
          controlCommand={controlCommand}
          defaultCameraZ={defaultCameraZ}
        />
      </Canvas>
    </div>
  );
}
