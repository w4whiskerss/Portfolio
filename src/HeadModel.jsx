import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { HOME_JOINTS } from "./homeScrollConfig.js";

// Full Blockbench player export. The glTF embeds its own 64x64 skin, so the
// scene needs no external texture.
const MODEL_URL = "/models/player.glb";
const MODEL_HEIGHT = 2.15; // world units the model is scaled to
// Keep the body facing the camera; scroll and pointer offsets add to this.
const BASE_TURN = THREE.MathUtils.degToRad(180);
const HEAD_TILT_LIMIT = 0.35; // radians, up/down
const HEAD_TURN_LIMIT = 0.75; // radians, left/right

const FALLBACK = {
  turn: 0,
  tilt: 0,
  lift: 0,
  camX: 0,
  camY: 0.04,
  camZ: 4.6,
  fov: 30,
  keyLight: 1.9,
  fillLight: 0.7,
  hemiLight: 2.1,
  warm: 0.4,
  pointer: 1,
};

function findJoint(root, name) {
  const sanitized = name.replace(/\s+/g, "_");
  let found = null;
  root.traverse((node) => {
    // The export has mesh nodes and pivot nodes with the same names; the pivot
    // is the one with children. GLTFLoader turns spaces in names into
    // underscores, so accept both spellings.
    if (
      !found &&
      (node.name === name || node.name === sanitized) &&
      node.children.length > 0
    ) {
      found = node;
    }
  });
  return found;
}

export default function HeadModel({ motion }) {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    // Cheap heuristic for weaker machines: fewer cores, little memory, or a
    // small/mobile viewport. These get a lower render resolution and stop
    // drawing entirely whenever nothing is moving.
    const lowPower =
      (navigator.hardwareConcurrency || 8) <= 4 ||
      (navigator.deviceMemory || 8) <= 4 ||
      window.matchMedia("(max-width: 760px)").matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        // The skin is 64x64 pixel art, so MSAA buys little and costs fill rate.
        antialias: false,
        alpha: true,
        powerPreference: lowPower ? "default" : "high-performance",
      });
    } catch {
      return;
    }
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, lowPower ? 1 : 1.5)
    );
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.className = "head-canvas";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 20);
    camera.position.set(0, 0.04, 4.6);
    camera.lookAt(0, 0, 0);

    const hemi = new THREE.HemisphereLight(0xffffff, 0x8b8b9a, 2.1);
    scene.add(hemi);
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.9);
    keyLight.position.set(2, 3, 4);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0xffffff, 0.7);
    fillLight.position.set(-3, 1, 2);
    scene.add(fillLight);

    // Cheap warm/cool shift, interpolated from the scroll config.
    const coolColor = new THREE.Color(0xcfe2ff);
    const warmColor = new THREE.Color(0xffe9c7);
    const keyColor = new THREE.Color();

    const pivot = new THREE.Group();
    scene.add(pivot);

    let raf = 0;
    let model = null;
    let joints = null;
    let disposed = false;

    let targetX = 0;
    let targetY = 0;
    let lookX = 0;
    let lookY = 0;
    let needsRender = true;

    const resize = () => {
      const width = Math.max(host.clientWidth, 1);
      const height = Math.max(host.clientHeight, 1);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);

    const loader = new GLTFLoader();
    loader.load(
      MODEL_URL,
      (gltf) => {
        if (disposed) return;
        model = gltf.scene;

        // All twelve Body-part meshes share one glTF material instance. Convert
        // it once and reuse the result; converting per mesh would null the
        // shared texture after the first mesh and leave every other part (all
        // the outer "layer" shells) plain white.
        const materialCache = new Map();
        const toCheapMaterial = (material) => {
          if (!material) return material;
          const cached = materialCache.get(material);
          if (cached) return cached;

          const map = material.map;
          if (map) {
            map.magFilter = THREE.NearestFilter;
            map.minFilter = THREE.NearestFilter;
            map.generateMipmaps = false;
            map.colorSpace = THREE.SRGBColorSpace;
            map.needsUpdate = true;
          }
          // MeshStandardMaterial (PBR) is overkill for a flat pixel skin and
          // is the priciest shader on integrated GPUs. Lambert keeps the
          // light/shade response for a fraction of the per-pixel cost.
          const cheap = new THREE.MeshLambertMaterial({
            map,
            color: material.color ? material.color.clone() : 0xffffff,
            transparent: material.transparent,
            opacity: material.opacity,
            alphaTest: material.alphaTest,
            side: THREE.DoubleSide,
          });
          materialCache.set(material, cheap);
          material.dispose();
          return cheap;
        };

        model.traverse((object) => {
          if (!object.isMesh) return;
          object.material = Array.isArray(object.material)
            ? object.material.map(toCheapMaterial)
            : toCheapMaterial(object.material);
        });

        // Centre the export on its bounding box and scale it to a fixed height.
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        model.position.sub(center);
        model.scale.setScalar(MODEL_HEIGHT / (size.y || 1));

        // Nudge the model down slightly so the head isn't clipped at the top.
        model.position.y -= 0.08;

        const found = [];
        for (const [nodeName, prefix] of HOME_JOINTS) {
          const node = findJoint(model, nodeName);
          if (!node) continue;
          found.push({
            node,
            base: node.quaternion.clone(),
            xKey: `${prefix}X`,
            yKey: `${prefix}Y`,
            zKey: `${prefix}Z`,
            isHead: prefix === "head",
          });
        }
        joints = found;

        pivot.add(model);
        // Paint the starting pose immediately. Without this, reduced-motion
        // visitors (who never start the render loop) would see the model with
        // its back turned, because the base 180° turn lives in applyMotion.
        applyMotion(motion?.current ?? FALLBACK, 0);
        resize();
        needsRender = true;

        if (import.meta.env.DEV) {
          window.__player = {
            scene,
            camera,
            pivot,
            joints,
            model,
            renderer,
            lights: { hemi, keyLight, fillLight },
            THREE,
          };
        }
      },
      undefined,
      (error) => {
        console.error("Could not load the player model", error);
      }
    );

    const onPointerMove = (event) => {
      const nx = event.clientX / window.innerWidth - 0.5;
      const ny = event.clientY / window.innerHeight - 0.5;
      // Head turns toward cursor; Y is left/right, X is up/down.
      targetY = nx * HEAD_TURN_LIMIT;
      targetX = -ny * HEAD_TILT_LIMIT;
      needsRender = true;
    };

    // Reuse math objects instead of allocating every frame.
    const jointEuler = new THREE.Euler(0, 0, 0, "XYZ");
    const jointOffset = new THREE.Quaternion();
    const FRAME_INTERVAL = 1000 / (lowPower ? 24 : 30);
    let lastFrame = 0;

    // Stop the render loop entirely while the figure scrolled off screen.
    let visible = true;
    const visibility = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) needsRender = true;
      },
      { threshold: 0.01 }
    );
    visibility.observe(host);

    const applyMotion = (state, bob) => {
      const s = state || FALLBACK;
      pivot.rotation.set(
        s.tilt ?? 0,
        BASE_TURN + THREE.MathUtils.degToRad(s.turn ?? 0),
        0
      );
      pivot.position.y = (s.lift ?? 0) + bob;

      camera.position.set(s.camX ?? 0, s.camY ?? 0.04, s.camZ ?? 4.6);
      camera.lookAt(0, 0, 0);
      const fov = s.fov ?? 30;
      if (camera.fov !== fov) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }

      keyLight.intensity = s.keyLight ?? 1.9;
      fillLight.intensity = s.fillLight ?? 0.7;
      hemi.intensity = s.hemiLight ?? 2.1;
      keyColor.copy(coolColor).lerp(warmColor, s.warm ?? 0.4);
      keyLight.color.copy(keyColor);

      if (!joints) return;
      const influence = s.pointer ?? 1;
      for (const joint of joints) {
        const px = joint.isHead ? lookX * influence : 0;
        const py = joint.isHead ? lookY * influence : 0;
        jointEuler.set(
          (s[joint.xKey] ?? 0) + px,
          (s[joint.yKey] ?? 0) + py,
          s[joint.zKey] ?? 0
        );
        jointOffset.setFromEuler(jointEuler);
        joint.node.quaternion.copy(joint.base).multiply(jointOffset);
      }
    };

    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      if (!visible || document.hidden || now - lastFrame < FRAME_INTERVAL) {
        return;
      }

      const state = motion?.current;
      const scrollDirty = state?.__dirty === true;
      const moving =
        Math.abs(targetX - lookX) > 0.0005 ||
        Math.abs(targetY - lookY) > 0.0005;
      // Weak GPUs stop drawing as soon as the scene has settled.
      if (lowPower && !moving && !needsRender && !scrollDirty) return;

      lastFrame = now;
      needsRender = false;
      if (scrollDirty) state.__dirty = false;

      lookX += (targetX - lookX) * 0.12;
      lookY += (targetY - lookY) * 0.12;

      const bob =
        !lowPower && (state?.pointer ?? 1) > 0.01
          ? Math.sin(now * 0.0011) * 0.012
          : 0;

      applyMotion(state, bob);
      renderer.render(scene, camera);
    };

    if (!reducedMotion) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      raf = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      visibility.disconnect();
      window.removeEventListener("pointermove", onPointerMove);

      scene.traverse((object) => {
        if (!object.isMesh) return;
        object.geometry?.dispose();
        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];
        for (const material of materials) {
          if (!material) continue;
          material.map?.dispose();
          material.dispose();
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
      if (import.meta.env.DEV && window.__player?.scene === scene) {
        delete window.__player;
      }
    };
  }, [motion]);

  return (
    <div className="home-head" aria-hidden="true">
      <div ref={hostRef} className="head-canvas-host" />
      <span className="head-shadow" />
    </div>
  );
}
