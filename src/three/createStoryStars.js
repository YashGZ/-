import * as THREE from "three";
import gsap from "gsap";
import { facetedStar } from "./scenicMaterials";
import { createGlowTexture } from "./createMaterialsAndGeometries";

/**
 * Two radiant 3D stars representing two hearts coming together on 27 April.
 */
export function createStoryStars() {
  const root = new THREE.Group();
  root.name = "StoryStarsRoot";

  const glowTex = createGlowTexture(64);

  const makeStar = (colorHex) => {
    const g = new THREE.Group();
    const core = new THREE.Mesh(
      facetedStar(0.20, 4, 0.42),
      new THREE.MeshStandardMaterial({ color: "#fff6e2", metalness: 0.55, roughness: 0.30, emissive: colorHex, emissiveIntensity: 0.47 })
    );
    g.add(core);

    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: new THREE.Color(colorHex),
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    halo.scale.set(1.25, 1.25, 1);
    g.add(halo);

    return { g, halo };
  };

  const starPink = makeStar("#bae6fd");
  const starGold = makeStar("#f4d58d");

  starPink.g.position.set(-3.2, 0.85, -1.4);
  starGold.g.position.set(3.2, 0.85, -1.4);

  root.add(starPink.g);
  root.add(starGold.g);

  let isMerged = false;
  let convergence;

  function playConvergence(onMeet, reducedMotion) {
    stopConvergence();
    isMerged = false;
    gsap.killTweensOf(starPink.g.position);
    gsap.killTweensOf(starGold.g.position);

    starPink.g.position.set(-3.4, 0.7, -1.6);
    starGold.g.position.set(3.4, 0.7, -1.6);

    const tl = convergence = gsap.timeline();
    tl.to(starPink.g.position, {
      x: -0.22,
      y: 1.42,
      z: -0.9,
      duration: reducedMotion ? 0 : 2.1,
      ease: "power2.inOut",
    })
      .to(
        starGold.g.position,
        {
          x: 0.22,
          y: 1.42,
          z: -0.9,
          duration: reducedMotion ? 0 : 2.1,
          ease: "power2.inOut",
        },
        "<"
      )
      .add(() => {
        isMerged = true;
        if (onMeet) onMeet(new THREE.Vector3(0, 1.42, -0.9));
      });
  }

  function update(elapsed) {
    starPink.g.rotation.y = elapsed * 1.1;
    starGold.g.rotation.y = -elapsed * 1.1;

    const pulse = 1.22 + Math.sin(elapsed * 2.8) * 0.14;
    starPink.halo.scale.set(pulse, pulse, 1);
    starGold.halo.scale.set(pulse, pulse, 1);

    if (isMerged) {
      const orbit = elapsed * 0.9;
      starPink.g.position.x = Math.cos(orbit) * 0.24;
      starPink.g.position.z = -0.9 + Math.sin(orbit) * 0.18;
      starPink.g.position.y = 1.42 + Math.sin(elapsed * 1.6) * 0.06;

      starGold.g.position.x = -Math.cos(orbit) * 0.24;
      starGold.g.position.z = -0.9 - Math.sin(orbit) * 0.18;
      starGold.g.position.y = 1.42 - Math.sin(elapsed * 1.6) * 0.06;
    }
  }

  function stopConvergence() {
    convergence?.kill();
  }

  return {
    root,
    playConvergence,
    update,
    stopConvergence,
  };
}
