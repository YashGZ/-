import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { createGiftBox } from "../three/createGiftBox";
import { createBirthdayCake } from "../three/createBirthdayCake";
import { createBouquet } from "../three/createBouquet";
import { createStoryStars } from "../three/createStoryStars";
import { createRobloxWorld } from "../three/createRobloxWorld";
import { createAtmosphere } from "../three/createAtmosphere";
import { createScenery } from "../three/createScenery";
import { detectQualityTier } from "../three/createMaterialsAndGeometries";
import { disposeObjects, makeSoftbox } from "../three/scenicMaterials";
import { birthdayConfig } from "../config/birthdayConfig";
import { audioEngine } from "../utils/audioEngine";

const factory = {
  story: createStoryStars,
  roblox: () => createRobloxWorld(birthdayConfig.roblox?.avatarImageUrl),
  bouquet: createBouquet,
  cake: createBirthdayCake,
};

const views = {
  intro: { y: 1.48, z: 7.12, look: 0.0, mobile: 7.95, mobileLook: 0.35, shift: 0.185, scale: 0.97, mobileScale: 0.89 },
  opening: { y: 1.75, z: 6.12, look: 0.54, mobile: 7.05, mobileLook: 0.58, shift: 0.14, scale: 1, mobileScale: 0.9 },
  reveal: { y: 0.65, z: 7.7, look: 0.47, shift: 0.07 },
  story: { y: 0.8, z: 7, look: 0.6, mobile: 8.2 },
  dreamworld: { y: 0.7, z: 6.8, look: 0.66, shift: -0.025 },
  catchgame: { y: 0.45, z: 7.8, look: 0.22 },
  artstudio: { y: 0.95, z: 7.9, look: 0.52, shift: 0.075 },
  roblox: { y: 2.16, z: 9.1, look: 0.58, mobile: 9.75, scale: 1, mobileScale: 0.66 },
  chaos: { y: 0.78, z: 7.2, look: 0.4, shift: -0.09 },
  memory: { y: 0.80, z: 7.9, look: 0.55 },
  garden: { y: 0.67, z: 7.3, look: 0.02 },
  bouquet: { y: 1.37, z: 6.4, look: 0.62, mobile: 8.7, mobileLook: 0.42, scale: 1.09, mobileScale: 0.87 },
  wishes: { y: 0.83, z: 7.75, look: 0.38, shift: 0.03 },
  cards: { y: 0.72, z: 7.8, look: 0.50 },
  universe: { y: 0.96, z: 7.7, look: 0.70 },
  cake: { y: 1.5, z: 8.1, look: 0.35, mobile: 9.65, mobileLook: 0.42, scale: 0.94, mobileScale: 0.72 },
  finale: { y: 1.25, z: 8, look: 1.0, mobile: 8.5, shift: -0.10 },
};

const glints = ["#d4e6ff", "#fff7ed", "#b8cef2", "#efd4b0"];

function frameFor(scene, portrait, bouquetFinished) {
  const view = views[scene];
  const isCloseup = scene === "bouquet" && bouquetFinished;
  return {
    y: view.y + (isCloseup ? 0.05 : 0),
    z: (portrait ? view.mobile ?? view.z + 1.2 : view.z) - (isCloseup ? (portrait ? 0.55 : 0.7) : 0),
    look: (portrait ? view.mobileLook ?? view.look : view.look) + (isCloseup ? 0.12 : 0),
    shift: portrait ? 0 : view.shift ?? 0,
    scale: (portrait ? view.mobileScale : view.scale) ?? 1,
  };
}

export default function Scene3DStage({
  scene, wishMade, bouquetAction, bouquetFinished, bouquetCharmUnlocked, gardenBloom,
  onGiftClick, onButterflyTap, onRobloxStarCollect, chaosBurstTrigger, replayKey,
}) {
  const containerRef = useRef(null);
  const stageRef = useRef(null);
  const latestRef = useRef({ scene, bouquetFinished, wishMade, onGiftClick, onButterflyTap, onRobloxStarCollect });

  useEffect(() => {
    latestRef.current = { scene, bouquetFinished, wishMade, onGiftClick, onButterflyTap, onRobloxStarCollect };
  }, [scene, bouquetFinished, wishMade, onGiftClick, onButterflyTap, onRobloxStarCollect]);

  useEffect(() => {
    const container = containerRef.current;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let quality = detectQualityTier();
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: quality === "high", alpha: true, powerPreference: quality === "low" ? "default" : "high-performance",
      });
    } catch {
      container.classList.add("stage-fallback");
      return;
    }

    const gl = renderer.getContext();
    const gpuInfo = gl.getExtension("WEBGL_debug_renderer_info");
    const gpu = gpuInfo && gl.getParameter(gpuInfo.UNMASKED_RENDERER_WEBGL);
    const software = gpu && /swiftshader|llvmpipe|software/i.test(gpu);
    if (software) quality = "low";
    const high = quality === "high";
    const maxDpr = software ? 0.9 : quality === "low" ? 1 : high ? 1.75 : 1.35;
    const nativeDpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    let dpr = nativeDpr;
    renderer.setPixelRatio(dpr);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.shadowMap.enabled = high;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    container.appendChild(renderer.domElement);

    const world = new THREE.Scene();
    const softbox = makeSoftbox();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const environment = pmrem.fromScene(softbox, 0.26, 0.1, 30, { size: 64 });
    world.environment = environment.texture;
    world.environmentIntensity = 0.58;
    disposeObjects(softbox);
    pmrem.dispose();

    const hemi = new THREE.HemisphereLight("#dceaff", "#3d4875", 1.22);
    const key = new THREE.DirectionalLight("#fff1e3", 2.05);
    const rim = new THREE.DirectionalLight("#9bbfff", 1.42);
    const fill = new THREE.DirectionalLight("#c6d9ff", 0.38);
    key.position.set(-3.4, 5.4, 4.2);
    key.castShadow = high;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = key.shadow.camera.bottom = -4;
    key.shadow.camera.right = key.shadow.camera.top = 4;
    key.shadow.normalBias = 0.025;
    key.shadow.bias = -0.00018;
    rim.position.set(4, 3.4, -5.5);
    fill.position.set(2.5, 0, 3.0);
    world.add(hemi, key, rim, fill);

    const camera = new THREE.PerspectiveCamera(44, 1, 0.14, 85);
    const atmosphere = createAtmosphere(quality);
    const scenery = createScenery(quality);
    const gift = createGiftBox();
    world.add(scenery.root, atmosphere.root, gift.root);

    const models = {};
    function modelFor(chapter) {
      if (models[chapter]) return models[chapter];
      const create = factory[chapter];
      if (!create) return null;
      const model = create();
      world.add(model.root);
      models[chapter] = model;
      return model;
    }

    const pointer = new THREE.Vector2();
    const easedPointer = new THREE.Vector2();
    const raycaster = new THREE.Raycaster();
    const point = new THREE.Vector3();
    let width = 1;
    let height = 1;
    let portrait = false;
    let actualShift = NaN;
    let elapsed = 0;
    let currentMode = "intro";
    let lastTime = performance.now();
    let frameId = 0;
    let sampleTime = 0;
    let sampleFrames = 0;
    let contextLost = false;
    let giftHovered = false;
    let opening;
    const rig = frameFor("intro", false, false);

    function setViewSize() {
      renderer.setSize(width, height, false);
      camera.fov = portrait ? 48 : 44;
      actualShift = NaN;
    }

    function applyProjection() {
      if (Math.abs(rig.shift - actualShift) < 0.0001) return;
      actualShift = rig.shift;
      camera.setViewOffset(width, height, -width * rig.shift, 0, width, height);
    }

    function layout() {
      width = Math.max(1, container.clientWidth);
      height = Math.max(1, container.clientHeight);
      portrait = width < 760 || width <= height;
      setViewSize();
      const ideal = frameFor(currentMode, portrait, latestRef.current.bouquetFinished);
      gsap.killTweensOf(rig);
      Object.assign(rig, ideal);
      if (opening) opening.from = opening.to = ideal;
      if (currentMode === "intro") gift.root.scale.setScalar(ideal.scale);
      const model = models[currentMode];
      models.roblox?.layout(portrait);
      if (model) {
        model.root.position.y = currentMode === "bouquet" && portrait ? -0.06 : 0;
        if (currentMode !== "story") model.root.scale.setScalar(ideal.scale);
      }
    }
    layout();

    function pointerCoordinates(event) {
      const rect = container.getBoundingClientRect();
      pointer.set((event.clientX - rect.left) / width * 2 - 1, 1 - (event.clientY - rect.top) / height * 2);
    }

    function handlePointerMove(event) {
      pointerCoordinates(event);
      if (event.pointerType !== "mouse" || event.target !== renderer.domElement) {
        giftHovered = false;
        container.style.cursor = "";
        return;
      }
      raycaster.setFromCamera(pointer, camera);
      const active = latestRef.current.scene;
      giftHovered = active === "intro" && raycaster.intersectObjects(gift.hitMeshes, false).length > 0;
      const worldStars = models.roblox?.starHitMeshes;
      const onStar = active === "roblox" && worldStars && raycaster.intersectObjects(worldStars.filter((mesh) => mesh.visible), false).length > 0;
      const onButterfly = !giftHovered && !onStar && raycaster.intersectObjects(
        atmosphere.butterflyHitMeshes.filter((mesh) => mesh.parent.visible), false
      ).length > 0;
      container.style.cursor = giftHovered || onStar || onButterfly ? "pointer" : "";
    }

    function handlePointerDown(event) {
      pointerCoordinates(event);
      raycaster.setFromCamera(pointer, camera);
      const current = latestRef.current;
      if (current.scene === "intro" && raycaster.intersectObjects(gift.hitMeshes, false).length) {
        current.onGiftClick();
        return;
      }

      const blocks = models.roblox;
      if (current.scene === "roblox" && blocks) {
        const [hit] = raycaster.intersectObjects(blocks.starHitMeshes.filter((mesh) => mesh.visible), false);
        if (hit) {
          const index = hit.object.userData.robloxStarIndex;
          const origin = blocks.collectStar(index);
          if (origin) {
            if (!media.matches) atmosphere.spawnBurst(origin, 47, [1.25, 3.65], glints);
            audioEngine.playButterflyCatch(index + 1);
            current.onRobloxStarCollect(index);
            return;
          }
        }
      }

      const [hit] = raycaster.intersectObjects(atmosphere.butterflyHitMeshes.filter((mesh) => mesh.parent.visible), false);
      if (!hit) return;
      const index = hit.object.userData.butterflyIndex;
      const origin = atmosphere.flutterButterfly(index);
      if (!origin) return;
      if (!media.matches) atmosphere.spawnBurst(origin, 37, [0.8, 2.6], glints);
      audioEngine.playButterflyCatch(index + 1);
      current.onButterflyTap();
    }

    function animate(now) {
      frameId = requestAnimationFrame(animate);
      const frameTime = (now - lastTime) / 1000;
      lastTime = now;
      if (contextLost || document.hidden) return;
      const dt = Math.min(frameTime, 0.045);
      elapsed += dt;
      const still = media.matches;
      const t = still ? 0 : elapsed;

      sampleTime += Math.min(frameTime, 0.4);
      sampleFrames++;
      if (sampleTime >= 2.5) {
        if (!software && sampleFrames / sampleTime < 44 && dpr > 0.75) {
          dpr = Math.max(0.75, dpr - 0.18);
          renderer.setPixelRatio(dpr);
          setViewSize();
        }
        sampleTime = 0;
        sampleFrames = 0;
      }

      easedPointer.lerp(still ? point.set(0, 0, 0) : pointer, 1 - Math.exp(-dt * 5.5));
      if (opening) {
        const seconds = (now - opening.start) / 1000;
        const age = still ? 1.66 : Math.max(0, seconds);
        const approach = THREE.MathUtils.smootherstep(age, 0, 1.45);
        for (const axis of ["y", "z", "look", "shift"]) {
          rig[axis] = THREE.MathUtils.lerp(opening.from[axis], opening.to[axis], approach);
        }
        const windup = THREE.MathUtils.smootherstep(age, 0, 0.24);
        gift.root.rotation.set(
          THREE.MathUtils.lerp(opening.rotation.x, -0.045, windup),
          THREE.MathUtils.lerp(opening.rotation.y, 0.16, windup),
          THREE.MathUtils.lerp(opening.rotation.z, -0.028, windup),
        );
        const lift = THREE.MathUtils.clamp((age - 0.13) / 0.82, 0, 1);
        const tail = lift - 1;
        gift.lidPivot.rotation.x = -1.72 * (1 + 2.28 * tail ** 3 + 1.28 * tail ** 2);
        const glow = THREE.MathUtils.smootherstep(age, 0.23, 0.70);
        gift.innerGlowMaterial.opacity = 0.59 * glow;
        gift.innerPointLight.intensity = 2.65 * glow;
        if (!still && seconds >= 0.46 && !opening.sparked) {
          opening.sparked = true;
          atmosphere.spawnBurst(gift.root.localToWorld(new THREE.Vector3(0, 0.68, 0.15)), 122, [1.6, 4.9], glints);
        }
      }
      applyProjection();
      camera.position.set(easedPointer.x * 0.14, rig.y + easedPointer.y * 0.085, rig.z);
      camera.lookAt(-easedPointer.x * 0.15, rig.look + easedPointer.y * 0.075, 0);

      if (currentMode === "intro") {
        gift.root.position.y = -0.10 + Math.sin(t * 1.55) * 0.075;
        gift.root.rotation.set(-easedPointer.y * 0.075, 0.34 + Math.sin(t * 0.62) * 0.16 + easedPointer.x * 0.18, -easedPointer.x * 0.067);
        const scale = THREE.MathUtils.damp(gift.root.scale.x, rig.scale * (giftHovered && !still ? 1.045 : 1), 8, dt);
        gift.root.scale.setScalar(scale);
      }
      if (currentMode === "story") models.story?.update(t);
      if (currentMode === "roblox" && models.roblox) {
        models.roblox.update(t);
        models.roblox.root.rotation.y = -0.14 + Math.sin(t * 0.41) * 0.10 + easedPointer.x * 0.22;
      }
      if (currentMode === "bouquet" && models.bouquet) {
        models.bouquet.update(t);
        models.bouquet.root.rotation.y = Math.sin(t * 0.37) * (latestRef.current.bouquetFinished ? 0.31 : 0.15) + easedPointer.x * 0.23;
      }
      if (currentMode === "cake" && models.cake) {
        models.cake.root.rotation.y = 0.17 + Math.sin(t * 0.32) * 0.20 + easedPointer.x * 0.16;
        models.cake.update(t);
      }

      scenery.update(elapsed, currentMode, portrait, gift.root, still);
      atmosphere.update(dt, elapsed, currentMode, portrait, still, dpr);
      renderer.render(world, camera);
    }

    function onContextLost(event) {
      event.preventDefault();
      contextLost = true;
      container.classList.add("stage-fallback");
    }
    function onContextRestored() {
      contextLost = false;
      container.classList.remove("stage-fallback");
    }

    stageRef.current = {
      media, atmosphere, scenery, gift, models,
      enter(mode) {
        currentMode = mode;
        giftHovered = false;
        container.style.cursor = "";
        gift.root.visible = mode === "intro" || mode === "opening";
        const model = modelFor(mode);
        if (mode === "roblox") model.layout(portrait);
        for (const entry of Object.values(models)) entry.root.visible = entry === model;
        const view = frameFor(mode, portrait, latestRef.current.bouquetFinished);
        opening = mode === "opening" ? {
          start: performance.now(), from: { ...rig }, to: view, rotation: gift.root.rotation.clone(), sparked: false,
        } : null;
        const duration = media.matches ? 0 : mode === "finale" ? 1.66 : 1.15;
        const movement = opening ? null : gsap.to(rig, { ...view, duration, ease: "power3.inOut", overwrite: true });
        return { model, movement, view, portrait };
      },
      focusBouquet() {
        if (currentMode === "bouquet") gsap.to(rig, {
          ...frameFor("bouquet", portrait, latestRef.current.bouquetFinished),
          ease: "power2.out", duration: media.matches ? 0 : 1.14, overwrite: true,
        });
      },
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("resize", layout);
    container.addEventListener("pointerdown", handlePointerDown);
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);
    renderer.domElement.addEventListener("webglcontextrestored", onContextRestored);
    frameId = requestAnimationFrame(animate);

    return () => {
      stageRef.current = null;
      cancelAnimationFrame(frameId);
      gsap.killTweensOf(rig);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("resize", layout);
      container.removeEventListener("pointerdown", handlePointerDown);
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      renderer.domElement.removeEventListener("webglcontextrestored", onContextRestored);
      models.bouquet?.stopAnimation();
      models.story?.stopConvergence();
      disposeObjects(world);
      environment.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const { media, gift, atmosphere, models } = stage;
    const { model, view, movement, portrait } = stage.enter(scene);
    const reduced = media.matches;
    const choreography = gsap.timeline();
    let fireworks;
    let firstFirework;

    if (scene === "intro") {
      gift.lidPivot.rotation.x = 0;
      gift.lidPivot.position.y = 0.64;
      gift.innerGlowMaterial.opacity = 0;
      gift.innerPointLight.intensity = 0;
      gift.root.scale.setScalar(view.scale);
    } else if (scene === "story") {
      model.playConvergence((origin) => {
        if (!reduced) atmosphere.spawnBurst(origin, 75, [1, 3.4], glints);
      }, reduced);
    } else if (model) {
      model.root.position.y = scene === "bouquet" && portrait ? -0.06 : 0;
      if (reduced) model.root.scale.setScalar(view.scale);
      else choreography.fromTo(model.root.scale, { x: 0.68 * view.scale, y: 0.68 * view.scale, z: 0.68 * view.scale }, {
        x: view.scale, y: view.scale, z: view.scale, duration: 1.24, ease: "power3.out",
      });
    } else if (scene === "finale" && !reduced) {
      const launch = () => atmosphere.spawnFirework(new THREE.Vector3((Math.random() - 0.5) * 7, 2.1 + Math.random() * 2, -4.6));
      firstFirework = setTimeout(launch, 620);
      fireworks = setInterval(launch, 2500);
    }

    return () => {
      choreography.kill();
      movement?.kill();
      if (scene === "story") models.story?.stopConvergence();
      clearTimeout(firstFirework);
      clearInterval(fireworks);
    };
  }, [scene]);

  useEffect(() => {
    const stage = stageRef.current;
    stage?.models.cake?.relight();
    stage?.models.bouquet?.clearFlowers();
    stage?.models.roblox?.resetStars();
  }, [replayKey]);

  useEffect(() => {
    const stage = stageRef.current;
    if (scene === "bouquet") stage?.models.bouquet?.setCharmUnlocked(bouquetCharmUnlocked);
  }, [scene, bouquetCharmUnlocked]);

  useEffect(() => {
    if (scene === "bouquet" && bouquetFinished) stageRef.current?.focusBouquet();
  }, [bouquetFinished, scene]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !bouquetAction) return;
    const bouquet = stage.models.bouquet;
    if (!bouquet) return;
    const reduced = stage.media.matches;
    if (bouquetAction.type === "add" && bouquetAction.flowerType) {
      const origin = bouquet.addFlower(bouquetAction.flowerType, reduced);
      if (!reduced) stage.atmosphere.spawnBurst(origin, 35, [1.1, 2.8], glints);
    } else if (bouquetAction.type === "finish") {
      bouquet.finishAnimation(reduced);
      if (!reduced) stage.atmosphere.spawnBurst(new THREE.Vector3(0, 1.35, 0.2), 90, [1.8, 4.4], glints);
    } else if (bouquetAction.type === "reset") bouquet.clearFlowers();
  }, [bouquetAction]);

  useEffect(() => {
    if (gardenBloom) stageRef.current?.scenery.bloom(gardenBloom.id - 1);
  }, [gardenBloom]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !chaosBurstTrigger || stage.media.matches) return;
    stage.atmosphere.spawnBurst(new THREE.Vector3((Math.random() - 0.5) * 3, 0.8, -1), 70, [1.8, 4.5], glints);
  }, [chaosBurstTrigger]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !wishMade || scene !== "cake") return;
    const { cake } = stage.models;
    cake.extinguish();
    if (!stage.media.matches) stage.atmosphere.spawnBurst(cake.getCandleTopWorldPos(), 100, [1.8, 4.8], glints);
    const shots = [
      [220, -2.4, 2.3, -2.6], [620, 2.5, 2.5, -2.8], [1050, 0.1, 2.9, -3.2],
    ];
    const timers = shots.map(([delay, x, y, z]) => setTimeout(() => {
      if (!stage.media.matches) stage.atmosphere.spawnFirework(new THREE.Vector3(x, y, z));
      audioEngine.playFireworkBurst();
    }, delay));
    return () => timers.forEach(clearTimeout);
  }, [wishMade, scene]);

  return <div ref={containerRef} className="three-stage" aria-hidden="true" />;
}
