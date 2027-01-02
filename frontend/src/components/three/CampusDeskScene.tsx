import {useEffect, useRef, useState} from 'react';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {buildCampusDeskScene} from '@/src/components/three/campusDeskBuilder';
import {HERO_CAMPUS_IMAGE} from '@/src/data/products';

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function CampusDeskScene() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const testCanvas = document.createElement('canvas');
    if (!testCanvas.getContext('webgl2') && !testCanvas.getContext('webgl')) {
      setWebglUnavailable(true);
      return;
    }

    const isSoftwareGl = detectSoftwareGl();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.cursor = 'grab';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 60);
    camera.position.set(0.35, 3.65, 7.6);
    camera.lookAt(0, 0.72, 0);

    // Cinematic dark forest + crisp lime lighting rig
    const hemiLight = new THREE.HemisphereLight(0xd9f99d, 0x0b1f17, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(5, 8.5, 5.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    const d = 4.6;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const limeRim = new THREE.DirectionalLight(0xa3e635, 1.55);
    limeRim.position.set(-5.5, 3.6, -4.5);
    scene.add(limeRim);

    const underGlow = new THREE.PointLight(0x84cc16, 4.5, 8.0, 2);
    underGlow.position.set(0, -1.2, 0.8);
    scene.add(underGlow);

    const lampGlow = new THREE.PointLight(0xd9f99d, 3.2, 5.5, 2);
    lampGlow.position.set(0.8, 1.9, -0.35);
    scene.add(lampGlow);

    const maxAnisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
    const assets = buildCampusDeskScene(maxAnisotropy);
    scene.add(assets.root);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let targetYaw = -0.22;
    let currentYaw = -0.22;
    let targetPitch = 0.06;
    let currentPitch = 0.06;
    let isDragging = false;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let dragMomentum = 0;
    let mouseOffsetX = 0;

    const handlePointerDown = (event: PointerEvent) => {
      isDragging = true;
      lastPointerX = event.clientX;
      lastPointerY = event.clientY;
      renderer.domElement.style.cursor = 'grabbing';
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (isDragging) {
        const dx = event.clientX - lastPointerX;
        const dy = event.clientY - lastPointerY;
        lastPointerX = event.clientX;
        lastPointerY = event.clientY;
        dragMomentum = dx * 0.0068;
        targetYaw += dragMomentum;
        targetPitch = THREE.MathUtils.clamp(targetPitch + dy * 0.003, -0.14, 0.28);
      } else if (!reducedMotion) {
        const rect = container.getBoundingClientRect();
        const nx = (event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
        const ny = (event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
        mouseOffsetX = THREE.MathUtils.clamp(nx * 0.35, -0.22, 0.22);
        targetPitch = THREE.MathUtils.clamp(0.06 + ny * 0.14, -0.1, 0.22);
      }
    };

    const handlePointerUp = () => {
      isDragging = false;
      renderer.domElement.style.cursor = 'grab';
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove, {passive: true});
    window.addEventListener('pointerup', handlePointerUp);

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(entry.contentRect.width, 1);
      const h = Math.max(entry.contentRect.height, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let disposed = false;
    let frameId = 0;
    let timeoutId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync !== 'function') {
        timeoutId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          timeoutId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          timeoutId = window.setTimeout(cb, 80);
        }
      };
      timeoutId = window.setTimeout(poll, 6);
    }

    function renderFrame(now: number) {
      if (disposed) return;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      if (!reducedMotion && !isDragging) {
        targetYaw += dt * 0.14 + dragMomentum;
        dragMomentum *= 0.93;
      }

      currentYaw = THREE.MathUtils.damp(currentYaw, targetYaw + mouseOffsetX, 5.5, dt);
      currentPitch = THREE.MathUtils.damp(currentPitch, targetPitch, 5, dt);

      assets.root.rotation.y = currentYaw;
      assets.root.rotation.x = currentPitch;

      if (!reducedMotion) {
        assets.root.position.y = Math.sin(elapsed * 0.9) * 0.07;
        assets.orbitRing.rotation.z = 0.14 + elapsed * 0.22;
        assets.headphonesGroup.position.y = 0.85 + Math.sin(elapsed * 1.35 + 0.8) * 0.09;
        assets.controllerGroup.position.y = 0.36 + Math.sin(elapsed * 1.15 + 2.0) * 0.06;
        assets.lampHead.rotation.z = -0.32 + Math.sin(elapsed * 0.8) * 0.035;
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(() => {
          if (!disposed) renderFrame(performance.now());
        });
      } else {
        frameId = requestAnimationFrame(renderFrame);
      }
    }

    if (reducedMotion && isSoftwareGl) {
      assets.root.rotation.y = currentYaw;
      renderer.render(scene, camera);
    } else {
      frameId = requestAnimationFrame(renderFrame);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(timeoutId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      assets.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglUnavailable) {
    return (
      <div className="relative h-[280px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0b1c15] sm:h-[380px] lg:h-[500px]">
        <img
          src={HERO_CAMPUS_IMAGE}
          alt="Campus engineering student essentials including laptop, textbooks, calculator, and lamp"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="relative h-[280px] w-full touch-none select-none sm:h-[380px] lg:h-[500px]"
      aria-label="Interactive 3D circular platform showcasing a laptop, engineering books, headphones, gaming controller, and desk lamp"
      role="img"
    />
  );
}
