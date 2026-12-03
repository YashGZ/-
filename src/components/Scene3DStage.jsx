import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { createGiftBox } from "../three/createGiftBox";
import { createBirthdayCake } from "../three/createBirthdayCake";
import { createBouquet } from "../three/createBouquet";
import { createStoryStars } from "../three/createStoryStars";
import { createRobloxWorld } from "../three/createRobloxWorld";
import { createAtmosphere } from "../three/createAtmosphere";
import { detectQualityTier } from "../three/createMaterialsAndGeometries";
import { birthdayConfig } from "../config/birthdayConfig";
import { audioEngine } from "../utils/audioEngine";

export default function Scene3DStage({
  scene,
  wishMade,
  bouquetAction,
  bouquetFinished,
  bouquetCharmUnlocked,
  onGiftClick,
  onButterflyTap,
  onRobloxStarCollect,
  chaosBurstTrigger,
  replayKey,
}) {
  const containerRef = useRef(null);
  const sceneRef = useRef(scene);
  const bouquetFinishedRef = useRef(bouquetFinished);
  const onGiftClickRef = useRef(onGiftClick);
  const onButterflyTapRef = useRef(onButterflyTap);
  const onRobloxStarCollectRef = useRef(onRobloxStarCollect);

  const objectsRef = useRef(null);
  const fireworkIntervalRef = useRef(null);

  useEffect(() => {
    sceneRef.current = scene;
  }, [scene]);

  useEffect(() => {
    bouquetFinishedRef.current = bouquetFinished;
  }, [bouquetFinished]);

  useEffect(() => {
    onGiftClickRef.current = onGiftClick;
  }, [onGiftClick]);

  useEffect(() => {
    onButterflyTapRef.current = onButterflyTap;
  }, [onButterflyTap]);

  useEffect(() => {
    onRobloxStarCollectRef.current = onRobloxStarCollect;
  }, [onRobloxStarCollect]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      container.classList.add("stage-fallback");
      return;
    }

    const quality = detectQualityTier();
    const maxDpr = quality === "high" ? 2 : quality === "medium" ? 1.5 : 1;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.16;
    container.appendChild(renderer.domElement);

    const threeScene = new THREE.Scene();

    const isPortrait = container.clientWidth < container.clientHeight;
    const camera = new THREE.PerspectiveCamera(
      isPortrait ? 52 : 44,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      120
    );
    camera.position.set(0, 0.65, isPortrait ? 8.2 : 6.4);

    const cameraTarget = new THREE.Vector3(0, 0, 0);
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };

    // Warm blue & pearl-white romantic lighting
    const hemiLight = new THREE.HemisphereLight("#f0f8ff", "#13294b", 1.25);
    threeScene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight("#fff8f0", 1.72);
    keyLight.position.set(4, 6, 5);
    threeScene.add(keyLight);

    const rimLight = new THREE.PointLight("#93c5fd", 2.35, 25);
    rimLight.position.set(-4.5, 2.6, -2.5);
    threeScene.add(rimLight);

    const silverFillLight = new THREE.PointLight("#e0f2fe", 1.5, 20);
    silverFillLight.position.set(4, -1.2, 3);
    threeScene.add(silverFillLight);

    const atmosphere = createAtmosphere(quality);
    threeScene.add(atmosphere.root);

    const giftBox = createGiftBox();
    giftBox.root.position.set(0, isPortrait ? 0.35 : 0.1, 0);
    threeScene.add(giftBox.root);

    const storyStars = createStoryStars();
    storyStars.root.visible = false;
    threeScene.add(storyStars.root);

    const robloxWorld = createRobloxWorld(birthdayConfig.roblox?.avatarImageUrl);
    robloxWorld.root.visible = false;
    robloxWorld.root.scale.setScalar(0.001);
    threeScene.add(robloxWorld.root);

    const bouquet = createBouquet();
    bouquet.root.position.set(0, isPortrait ? 0.05 : -0.15, 0);
    bouquet.root.scale.setScalar(0.001);
    bouquet.root.visible = false;
    threeScene.add(bouquet.root);

    const cake = createBirthdayCake();
    cake.root.position.set(0, isPortrait ? 0.15 : -0.1, 0);
    cake.root.scale.setScalar(0.001);
    cake.root.visible = false;
    threeScene.add(cake.root);

    objectsRef.current = {
      threeScene,
      camera,
      cameraTarget,
      atmosphere,
      giftBox,
      storyStars,
      robloxWorld,
      bouquet,
      cake,
      renderer,
      isPortrait,
    };

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let isHovered = false;

    const updatePointerCoords = (clientX, clientY) => {
      const rect = container.getBoundingClientRect();
      const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((clientY - rect.top) / rect.height) * 2 + 1;
      pointer.targetX = THREE.MathUtils.clamp(nx, -1, 1);
      pointer.targetY = THREE.MathUtils.clamp(ny, -1, 1);
      ndc.set(nx, ny);
    };

    const handlePointerMove = (e) => {
      updatePointerCoords(e.clientX, e.clientY);
      if (sceneRef.current === "intro" && giftBox.root.visible) {
        raycaster.setFromCamera(ndc, camera);
        const hits = raycaster.intersectObjects(giftBox.hitMeshes, false);
        const nowHovered = hits.length > 0;
        if (nowHovered !== isHovered) {
          isHovered = nowHovered;
          container.style.cursor = isHovered ? "pointer" : "default";
          gsap.to(giftBox.root.scale, {
            x: isHovered ? 1.07 : 1,
            y: isHovered ? 1.07 : 1,
            z: isHovered ? 1.07 : 1,
            duration: 0.35,
            ease: "power2.out",
          });
        }
      } else if (sceneRef.current === "roblox" && robloxWorld.root.visible) {
        raycaster.setFromCamera(ndc, camera);
        const hits = raycaster.intersectObjects(robloxWorld.starHitMeshes, false);
        container.style.cursor = hits.length > 0 ? "pointer" : "default";
      } else if (isHovered) {
        isHovered = false;
        container.style.cursor = "default";
      }
    };

    const handlePointerDown = (e) => {
      updatePointerCoords(e.clientX, e.clientY);
      raycaster.setFromCamera(ndc, camera);

      if (sceneRef.current === "intro" && giftBox.root.visible) {
        const hits = raycaster.intersectObjects(giftBox.hitMeshes, false);
        if (hits.length > 0 && onGiftClickRef.current) {
          onGiftClickRef.current();
          return;
        }
      }

      if (sceneRef.current === "roblox" && robloxWorld.root.visible) {
        const starHits = raycaster.intersectObjects(robloxWorld.starHitMeshes, false);
        if (starHits.length > 0) {
          const starIdx = starHits[0].object.userData.robloxStarIndex;
          const pos = robloxWorld.collectStar(starIdx);
          if (pos) {
            atmosphere.spawnBurst(pos, 55, [1.5, 3.8], [
              "#f4d58d",
              "#ffffff",
              "#bae6fd",
            ]);
            audioEngine.playButterflyCatch(starIdx + 1);
            if (onRobloxStarCollectRef.current) {
              onRobloxStarCollectRef.current(starIdx);
            }
            return;
          }
        }
      }

      // Interactive 3D butterflies across the sky!
      const bHits = raycaster.intersectObjects(atmosphere.butterflyHitMeshes, false);
      if (bHits.length > 0) {
        const bIdx = bHits[0].object.userData.butterflyIndex;
        const pos = atmosphere.flutterButterfly(bIdx);
        if (pos) {
          atmosphere.spawnBurst(pos, 32, [1.0, 2.8], [
            "#bae6fd",
            "#ffffff",
            "#ddd6fe",
          ]);
          audioEngine.playButterflyCatch(bIdx + 1);
          if (onButterflyTapRef.current) {
            onButterflyTapRef.current();
          }
        }
      }
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    container.addEventListener("pointerdown", handlePointerDown);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      const portrait = w < h;
      objectsRef.current.isPortrait = portrait;

      camera.fov = portrait ? 52 : 44;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener("resize", handleResize);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      pointer.x += (pointer.targetX - pointer.x) * 0.06;
      pointer.y += (pointer.targetY - pointer.y) * 0.06;

      const currentScene = sceneRef.current;

      if (giftBox.root.visible && currentScene === "intro") {
        giftBox.root.position.y =
          (objectsRef.current.isPortrait ? 0.35 : 0.1) +
          Math.sin(elapsed * 1.45) * 0.12;
        giftBox.root.rotation.y += 0.28 * dt;
        giftBox.root.rotation.x = THREE.MathUtils.lerp(
          giftBox.root.rotation.x,
          -pointer.y * 0.14,
          0.08
        );
        giftBox.root.rotation.z = THREE.MathUtils.lerp(
          giftBox.root.rotation.z,
          -pointer.x * 0.1,
          0.08
        );
      }

      if (storyStars.root.visible) {
        storyStars.update(elapsed);
      }

      if (robloxWorld.root.visible) {
        robloxWorld.update(elapsed);
        robloxWorld.root.rotation.y =
          Math.sin(elapsed * 0.22) * 0.18 + pointer.x * 0.26;
      }

      if (bouquet.root.visible) {
        bouquet.update(elapsed);
        const showcaseSpin = bouquetFinishedRef.current
          ? Math.sin(elapsed * 0.45) * 0.32
          : Math.sin(elapsed * 0.28) * 0.16;
        bouquet.root.rotation.y = THREE.MathUtils.lerp(
          bouquet.root.rotation.y,
          showcaseSpin + pointer.x * 0.28,
          0.08
        );
        bouquet.root.rotation.x = THREE.MathUtils.lerp(
          bouquet.root.rotation.x,
          -pointer.y * 0.08,
          0.08
        );
      }

      if (cake.root.visible) {
        cake.root.rotation.y = Math.sin(elapsed * 0.25) * 0.22 + pointer.x * 0.22;
        cake.update(elapsed);
      }

      atmosphere.update(dt, elapsed, currentScene);

      const parallaxScale =
        currentScene === "cards" ||
        currentScene === "artstudio" ||
        currentScene === "memory"
          ? 0.22
          : 0.42;
      camera.lookAt(
        cameraTarget.x + pointer.x * parallaxScale,
        cameraTarget.y + pointer.y * parallaxScale * 0.65,
        cameraTarget.z
      );

      renderer.render(threeScene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      if (fireworkIntervalRef.current) {
        clearInterval(fireworkIntervalRef.current);
      }
      window.removeEventListener("pointermove", handlePointerMove);
      container.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("resize", handleResize);

      atmosphere.dispose();
      storyStars.dispose();
      bouquet.clearFlowers();
      threeScene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Sync unlocked silver star charm on bouquet
  useEffect(() => {
    const objs = objectsRef.current;
    if (!objs) return;
    objs.bouquet.setCharmUnlocked(bouquetCharmUnlocked);
  }, [bouquetCharmUnlocked]);

  // Scene camera & 3D centerpiece choreography
  useEffect(() => {
    const objs = objectsRef.current;
    if (!objs) return;

    const {
      camera,
      cameraTarget,
      giftBox,
      storyStars,
      robloxWorld,
      bouquet,
      cake,
      atmosphere,
      isPortrait,
    } = objs;

    if (fireworkIntervalRef.current) {
      clearInterval(fireworkIntervalRef.current);
      fireworkIntervalRef.current = null;
    }

    if (scene !== "intro" && scene !== "opening") {
      giftBox.root.visible = false;
    }
    if (scene !== "story") storyStars.root.visible = false;
    if (scene !== "roblox") {
      robloxWorld.root.visible = false;
      robloxWorld.root.scale.setScalar(0.001);
    }
    if (scene !== "bouquet") {
      bouquet.root.visible = false;
      bouquet.root.scale.setScalar(0.001);
    }
    if (scene !== "cake") {
      cake.root.visible = false;
      cake.root.scale.setScalar(0.001);
    }

    if (scene === "intro") {
      giftBox.root.visible = true;
      cake.relight();
      bouquet.clearFlowers();
      robloxWorld.resetStars();

      gsap.to(giftBox.root.scale, { x: 1, y: 1, z: 1, duration: 0.7 });
      gsap.to(giftBox.lidPivot.rotation, { x: 0, duration: 0.5 });
      gsap.to(giftBox.lidPivot.position, { y: 0.64, duration: 0.5 });
      gsap.to(giftBox.innerGlowMaterial, { opacity: 0, duration: 0.4 });
      giftBox.innerPointLight.intensity = 0;

      gsap.to(camera.position, {
        x: 0,
        y: 0.65,
        z: isPortrait ? 8.2 : 6.4,
        duration: 1.25,
        ease: "power3.inOut",
      });
      gsap.to(cameraTarget, { x: 0, y: 0, z: 0, duration: 1.15 });
    } else if (scene === "opening") {
      const tl = gsap.timeline();
      tl.to(giftBox.root.rotation, {
        y: Math.round(giftBox.root.rotation.y / (Math.PI * 2)) * (Math.PI * 2),
        x: 0,
        z: 0,
        duration: 0.55,
        ease: "power2.out",
      })
        .to(
          giftBox.lidPivot.rotation,
          { x: -Math.PI * 0.74, duration: 0.95, ease: "back.out(1.4)" },
          "-=0.15"
        )
        .to(
          giftBox.lidPivot.position,
          { y: 0.85, duration: 0.7, ease: "power2.out" },
          "<"
        )
        .to(giftBox.innerGlowMaterial, { opacity: 0.95, duration: 0.5 }, "<")
        .to(giftBox.innerPointLight, { intensity: 5.5, duration: 0.5 }, "<")
        .add(() => {
          atmosphere.spawnBurst(
            new THREE.Vector3(0, 0.8, 0),
            115,
            [2.4, 6.0],
            ["#bae6fd", "#ffffff", "#93c5fd", "#f4d58d"]
          );
        }, "-=0.55")
        .to(
          camera.position,
          {
            x: 0,
            y: 1.25,
            z: isPortrait ? 4.8 : 3.6,
            duration: 1.35,
            ease: "power2.inOut",
          },
          "-=0.35"
        )
        .to(
          giftBox.root.scale,
          {
            x: 0.01,
            y: 0.01,
            z: 0.01,
            duration: 0.65,
            ease: "power2.in",
            onComplete: () => {
              giftBox.root.visible = false;
            },
          },
          "-=0.35"
        );
    } else if (scene === "story") {
      storyStars.root.visible = true;
      gsap.to(camera.position, {
        x: 0,
        y: 0.7,
        z: isPortrait ? 8.8 : 7.0,
        duration: 1.3,
        ease: "power3.out",
      });
      gsap.to(cameraTarget, { x: 0, y: 0.9, z: -0.6, duration: 1.15 });

      storyStars.playConvergence((meetPos) => {
        atmosphere.spawnBurst(meetPos, 85, [1.4, 3.8], [
          "#f4d58d",
          "#bae6fd",
          "#ffffff",
        ]);
      });
    } else if (scene === "roblox") {
      robloxWorld.root.visible = true;
      robloxWorld.root.position.set(0, isPortrait ? 0.25 : 0.05, 0);
      gsap.fromTo(
        robloxWorld.root.scale,
        { x: 0.01, y: 0.01, z: 0.01 },
        {
          x: isPortrait ? 0.72 : 0.95,
          y: isPortrait ? 0.72 : 0.95,
          z: isPortrait ? 0.72 : 0.95,
          duration: 1.05,
          ease: "back.out(1.25)",
        }
      );
      gsap.to(camera.position, {
        x: 0,
        y: 1.9,
        z: isPortrait ? 9.5 : 7.4,
        duration: 1.35,
        ease: "power3.out",
      });
      gsap.to(cameraTarget, { x: 0, y: 0.35, z: 0, duration: 1.2 });
    } else if (scene === "bouquet") {
      bouquet.root.visible = true;
      bouquet.root.position.set(0, isPortrait ? 0.22 : 0.05, 0);

      gsap.fromTo(
        bouquet.root.scale,
        { x: 0.01, y: 0.01, z: 0.01 },
        {
          x: isPortrait ? 0.88 : 1.04,
          y: isPortrait ? 0.88 : 1.04,
          z: isPortrait ? 0.88 : 1.04,
          duration: 1.05,
          ease: "back.out(1.3)",
        }
      );

      gsap.to(camera.position, {
        x: 0,
        y: 1.15,
        z: isPortrait ? 8.6 : 6.5,
        duration: 1.35,
        ease: "power3.out",
      });
      gsap.to(cameraTarget, { x: 0, y: 0.65, z: 0, duration: 1.2 });
    } else if (scene === "cake") {
      cake.root.visible = true;
      cake.root.position.set(0, isPortrait ? 0.15 : -0.15, 0);

      gsap.fromTo(
        cake.root.scale,
        { x: 0.01, y: 0.01, z: 0.01 },
        {
          x: isPortrait ? 0.84 : 1.0,
          y: isPortrait ? 0.84 : 1.0,
          z: isPortrait ? 0.84 : 1.0,
          duration: 1.15,
          ease: "back.out(1.3)",
        }
      );

      gsap.to(camera.position, {
        x: 0,
        y: 0.95,
        z: isPortrait ? 9.4 : 7.3,
        duration: 1.4,
        ease: "power3.out",
      });
      gsap.to(cameraTarget, { x: 0, y: 0.35, z: 0, duration: 1.2 });
    } else if (scene === "finale") {
      gsap.to(camera.position, {
        x: 0,
        y: 1.35,
        z: isPortrait ? 9.2 : 7.8,
        duration: 1.9,
        ease: "power2.inOut",
      });
      gsap.to(cameraTarget, { x: 0, y: 1.85, z: -2, duration: 1.9 });

      const launchSkyFirework = () => {
        const fx = (Math.random() - 0.5) * 7.5;
        const fy = 2.0 + Math.random() * 2.5;
        const fz = -3.5 - Math.random() * 3.0;
        atmosphere.spawnFirework(new THREE.Vector3(fx, fy, fz));
      };

      setTimeout(launchSkyFirework, 600);
      fireworkIntervalRef.current = setInterval(launchSkyFirework, 2400);
    } else {
      // reveal, dreamworld, catchgame, artstudio, chaos, memory, garden, wishes, cards, universe
      gsap.to(camera.position, {
        x: 0,
        y: scene === "dreamworld" ? 1.1 : 0.45,
        z: isPortrait ? 8.6 : 7.0,
        duration: 1.3,
        ease: "power3.out",
      });
      gsap.to(cameraTarget, {
        x: 0,
        y: scene === "dreamworld" ? 1.15 : 0.25,
        z: 0,
        duration: 1.2,
      });
    }
  }, [scene, replayKey]);

  // Bouquet camera gentle focus when finished
  useEffect(() => {
    const objs = objectsRef.current;
    if (!objs || scene !== "bouquet") return;
    const { camera, cameraTarget, isPortrait } = objs;

    if (bouquetFinished) {
      gsap.to(camera.position, {
        x: 0,
        y: 1.38,
        z: isPortrait ? 7.6 : 5.7,
        duration: 1.3,
        ease: "power2.out",
      });
      gsap.to(cameraTarget, { x: 0, y: 0.85, z: 0, duration: 1.1 });
    }
  }, [bouquetFinished, scene]);

  // Bouquet flower additions & resets
  useEffect(() => {
    const objs = objectsRef.current;
    if (!objs || !bouquetAction) return;
    const { bouquet, atmosphere } = objs;

    if (bouquetAction.type === "add" && bouquetAction.flowerType) {
      const worldOrigin = bouquet.addFlower(bouquetAction.flowerType);
      atmosphere.spawnBurst(worldOrigin, 38, [1.1, 2.8], [
        "#bae6fd",
        "#ffffff",
        "#f4d58d",
        "#93c5fd",
      ]);
    } else if (bouquetAction.type === "finish") {
      bouquet.finishAnimation();
      atmosphere.spawnBurst(new THREE.Vector3(0, 1.35, 0.2), 95, [1.8, 4.4], [
        "#bae6fd",
        "#ffffff",
        "#f4d58d",
        "#93c5fd",
      ]);
    } else if (bouquetAction.type === "reset") {
      bouquet.clearFlowers();
    }
  }, [bouquetAction]);

  // Chaos Corner surprise burst
  useEffect(() => {
    const objs = objectsRef.current;
    if (!objs || !chaosBurstTrigger) return;
    objs.atmosphere.spawnBurst(
      new THREE.Vector3((Math.random() - 0.5) * 3, 0.8, -1),
      70,
      [1.8, 4.5],
      ["#bae6fd", "#ffffff", "#f4d58d", "#ddd6fe"]
    );
  }, [chaosBurstTrigger]);

  // Cake 16th birthday wish triggered
  useEffect(() => {
    const objs = objectsRef.current;
    if (!objs || !wishMade || scene !== "cake") return;

    const { cake, atmosphere } = objs;
    cake.extinguish();

    const origin = cake.getCandleTopWorldPos();
    atmosphere.spawnBurst(origin, 100, [1.8, 4.8], [
      "#bae6fd",
      "#ffffff",
      "#f4d58d",
      "#93c5fd",
    ]);

    const shots = [
      { delay: 220, pos: new THREE.Vector3(-2.4, 2.3, -2.6) },
      { delay: 620, pos: new THREE.Vector3(2.5, 2.5, -2.8) },
      { delay: 1050, pos: new THREE.Vector3(0.1, 2.9, -3.2) },
    ];

    const timers = shots.map((shot) =>
      setTimeout(() => {
        atmosphere.spawnFirework(shot.pos);
        audioEngine.playFireworkBurst();
      }, shot.delay)
    );

    return () => timers.forEach(clearTimeout);
  }, [wishMade, scene]);

  return <div ref={containerRef} className="three-stage" />;
}
