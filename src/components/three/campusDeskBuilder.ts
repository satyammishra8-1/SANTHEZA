import * as THREE from 'three';

export interface CampusShowcaseAssets {
  root: THREE.Group;
  lampHead: THREE.Group;
  headphonesGroup: THREE.Group;
  controllerGroup: THREE.Group;
  orbitRing: THREE.Mesh;
  dispose: () => void;
}

function createLaptopScreenTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 512, 320);
  grad.addColorStop(0, '#07140f');
  grad.addColorStop(0.55, '#0d261c');
  grad.addColorStop(1, '#091b14');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 320);

  // Subtle glowing lime grid accents
  ctx.fillStyle = 'rgba(163, 230, 53, 0.16)';
  ctx.beginPath();
  ctx.arc(380, 140, 120, 0, Math.PI * 2);
  ctx.fill();

  // Minimal UI window cards on screen
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fillRect(36, 40, 440, 32);
  ctx.fillStyle = '#a3e635';
  ctx.beginPath();
  ctx.arc(58, 56, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 18px sans-serif';
  ctx.fillText('Santheza', 78, 62);

  // Card tiles
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(36, 94, 210, 118);
  ctx.fillRect(266, 94, 210, 118);
  ctx.fillStyle = '#a3e635';
  ctx.fillRect(52, 178, 84, 14);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(52, 152, 140, 10);
  ctx.fillRect(282, 152, 126, 10);
  ctx.fillStyle = '#a3e635';
  ctx.fillRect(282, 178, 64, 14);

  // Lower strip
  ctx.fillStyle = 'rgba(163, 230, 53, 0.22)';
  ctx.fillRect(36, 234, 440, 46);
  ctx.fillStyle = '#d9f99d';
  ctx.font = '600 18px monospace';
  ctx.fillText('GCEM · 0% FEE EXCHANGE', 58, 263);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createBookCoverTexture(
  bgHex: string,
  line1: string,
  line2: string,
  accentHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = 'rgba(255,255,255,0.04)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 512; i += 8) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
  }

  ctx.strokeStyle = accentHex;
  ctx.globalAlpha = 0.8;
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 48, 416, 416);
  ctx.globalAlpha = 1;

  ctx.fillStyle = accentHex;
  ctx.font = '700 44px sans-serif';
  ctx.fillText(line1, 80, 190);
  ctx.font = '500 32px sans-serif';
  ctx.fillText(line2, 80, 236);

  ctx.font = '500 18px monospace';
  ctx.fillText('GCEM · VOL', 80, 426);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createPlatformSurfaceTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(256, 256, 20, 256, 256, 256);
  grad.addColorStop(0, '#18382a');
  grad.addColorStop(0.65, '#0e221a');
  grad.addColorStop(1, '#081410');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle concentric machined grooves
  ctx.strokeStyle = 'rgba(163, 230, 53, 0.14)';
  ctx.lineWidth = 1.5;
  for (const r of [90, 145, 200, 240]) {
    ctx.beginPath();
    ctx.arc(256, 256, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function buildCampusDeskScene(maxAnisotropy: number): CampusShowcaseAssets {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };

  const root = new THREE.Group();

  // Shared PBR Materials
  const limeEmissiveMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xa3e635,
      emissive: 0x84cc16,
      emissiveIntensity: 1.4,
      roughness: 0.25,
      metalness: 0.15,
    })
  );
  const darkMetalMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x161f1b,
      roughness: 0.34,
      metalness: 0.85,
      clearcoat: 0.35,
    })
  );
  const brushedAluminumMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x8ea098,
      roughness: 0.26,
      metalness: 0.92,
      clearcoat: 0.2,
    })
  );
  const matteForestMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x144935,
      roughness: 0.42,
      metalness: 0.25,
      clearcoat: 0.35,
    })
  );
  const matteCharcoalMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1c2320,
      roughness: 0.58,
      metalness: 0.22,
    })
  );
  const creamPageMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xede8dc,
      roughness: 0.92,
      metalness: 0.0,
    })
  );

  // --- FLOATING CIRCULAR PLATFORM ---
  const platformTex = trackTex(createPlatformSurfaceTexture(maxAnisotropy));
  const platformTopMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: platformTex,
      roughness: 0.32,
      metalness: 0.48,
      clearcoat: 0.4,
      clearcoatRoughness: 0.25,
    })
  );
  const platformBase = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(2.75, 2.52, 0.28, 72)),
    [darkMetalMat, platformTopMat, darkMetalMat]
  );
  platformBase.position.y = -0.14;
  platformBase.receiveShadow = true;
  platformBase.castShadow = true;
  root.add(platformBase);

  // Under-glow disc
  const platformGlowRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(2.76, 0.022, 16, 128)),
    limeEmissiveMat
  );
  platformGlowRing.rotation.x = Math.PI / 2;
  platformGlowRing.position.y = 0.0;
  root.add(platformGlowRing);

  const lowerRimRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(2.5, 0.02, 16, 96)),
    brushedAluminumMat
  );
  lowerRimRing.rotation.x = Math.PI / 2;
  lowerRimRing.position.y = -0.26;
  root.add(lowerRimRing);

  // Subtle floating angled orbital halo
  const orbitRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(3.15, 0.014, 16, 144)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xa3e635,
        emissive: 0x65a30d,
        emissiveIntensity: 0.75,
        transparent: true,
        opacity: 0.62,
        roughness: 0.3,
      })
    )
  );
  orbitRing.position.set(0, 1.35, 0);
  orbitRing.rotation.set(1.24, 0.24, 0.14);
  root.add(orbitRing);

  // --- 1. SLEEK OPEN LAPTOP (Center-Back) ---
  const laptopGroup = new THREE.Group();
  laptopGroup.position.set(-0.22, 0.01, -0.45);
  laptopGroup.rotation.y = 0.24;

  const laptopBase = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.05, 0.08, 1.38)),
    brushedAluminumMat
  );
  laptopBase.position.y = 0.04;
  laptopBase.castShadow = true;
  laptopBase.receiveShadow = true;
  laptopGroup.add(laptopBase);

  const deck = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.82, 0.02, 0.72)),
    matteCharcoalMat
  );
  deck.position.set(0, 0.085, -0.14);
  laptopGroup.add(deck);

  // Trackpad
  const trackpad = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.56, 0.012, 0.34)),
    darkMetalMat
  );
  trackpad.position.set(0, 0.085, 0.44);
  laptopGroup.add(trackpad);

  // Instanced Laptop Keys (36 subtle chiclet keys)
  const laptopKeyGeo = trackGeo(new THREE.BoxGeometry(0.12, 0.016, 0.11));
  const laptopKeys = new THREE.InstancedMesh(laptopKeyGeo, darkMetalMat, 36);
  const dummy = new THREE.Object3D();
  let kIdx = 0;
  for (let r = 0; r < 4; r += 1) {
    for (let c = 0; c < 9; c += 1) {
      dummy.position.set(-0.72 + c * 0.18, 0.098, -0.36 + r * 0.155);
      dummy.updateMatrix();
      laptopKeys.setMatrixAt(kIdx, dummy.matrix);
      kIdx += 1;
    }
  }
  laptopKeys.instanceMatrix.needsUpdate = true;
  laptopKeys.computeBoundingSphere();
  laptopGroup.add(laptopKeys);

  // Hinged screen lid
  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, 0.08, -0.68);
  lidGroup.rotation.x = -0.3;

  const lidBack = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.05, 1.32, 0.055)),
    brushedAluminumMat
  );
  lidBack.position.set(0, 0.66, 0);
  lidBack.castShadow = true;
  lidGroup.add(lidBack);

  const screenTex = trackTex(createLaptopScreenTexture(maxAnisotropy));
  const screenMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: screenTex,
      emissive: 0x1a3829,
      emissiveMap: screenTex,
      emissiveIntensity: 0.95,
      roughness: 0.16,
      metalness: 0.05,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const screenFace = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(1.9, 1.18)),
    screenMat
  );
  screenFace.position.set(0, 0.66, 0.032);
  lidGroup.add(screenFace);

  laptopGroup.add(lidGroup);
  root.add(laptopGroup);

  // --- 2. ENGINEERING BOOKS STACK (Front-Left) ---
  const bookStack = new THREE.Group();
  bookStack.position.set(-1.35, 0.0, 0.72);

  const makeBook = (
    w: number,
    h: number,
    d: number,
    colorHex: string,
    l1: string,
    l2: string,
    accentHex: string
  ) => {
    const g = new THREE.Group();
    const sideMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(colorHex),
        roughness: 0.7,
        metalness: 0.08,
      })
    );
    const topTex = trackTex(
      createBookCoverTexture(colorHex, l1, l2, accentHex, maxAnisotropy)
    );
    const topMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: topTex,
        roughness: 0.65,
        metalness: 0.06,
      })
    );

    const bBot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 0.035, d)), sideMat);
    bBot.position.y = 0.0175;
    bBot.castShadow = true;
    g.add(bBot);

    const bTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 0.035, d)), [
      sideMat,
      sideMat,
      topMat,
      sideMat,
      sideMat,
      sideMat,
    ]);
    bTop.position.y = h - 0.0175;
    bTop.castShadow = true;
    g.add(bTop);

    const spine = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.055, h, d)), sideMat);
    spine.position.set(-w / 2 + 0.028, h / 2, 0);
    g.add(spine);

    const pages = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(w - 0.1, h - 0.06, d - 0.08)),
      creamPageMat
    );
    pages.position.set(0.02, h / 2, 0);
    pages.castShadow = true;
    g.add(pages);

    const band = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.065, h + 0.004, 0.06)),
      limeEmissiveMat
    );
    band.position.set(-w / 2 + 0.028, h / 2, -d * 0.25);
    g.add(band);

    return g;
  };

  const b1 = makeBook(1.42, 0.26, 1.06, '#144935', 'ALGORITHMS', 'CS · 4TH SEM', '#a3e635');
  b1.rotation.y = 0.42;
  bookStack.add(b1);

  const b2 = makeBook(1.3, 0.24, 0.98, '#202e28', 'CIRCUITS', 'ECE CORE', '#e4ead9');
  b2.position.set(0.05, 0.26, 0.02);
  b2.rotation.y = 0.18;
  bookStack.add(b2);

  const b3 = makeBook(1.18, 0.2, 0.88, '#e8e4da', 'DESIGN', 'GRAPHICS', '#144935');
  b3.position.set(0.02, 0.5, -0.02);
  b3.rotation.y = 0.56;
  bookStack.add(b3);

  root.add(bookStack);

  // --- 3. MODERN DESK LAMP (Back-Right) ---
  const lampGroup = new THREE.Group();
  lampGroup.position.set(1.52, 0.0, -0.68);
  lampGroup.rotation.y = -0.65;

  const baseProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.5, 0),
    new THREE.Vector2(0.48, 0.06),
    new THREE.Vector2(0.4, 0.12),
    new THREE.Vector2(0.11, 0.14),
    new THREE.Vector2(0, 0.14),
  ];
  const lampBase = new THREE.Mesh(
    trackGeo(new THREE.LatheGeometry(baseProfile, 40)),
    darkMetalMat
  );
  lampBase.castShadow = true;
  lampGroup.add(lampBase);

  const lowerStemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.14, 0),
    new THREE.Vector3(0.28, 1.0, 0),
    new THREE.Vector3(0.1, 1.88, 0),
  ]);
  lampGroup.add(
    new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(lowerStemCurve, 22, 0.04, 16, false)),
      brushedAluminumMat
    )
  );

  const elbow = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.075, 20, 20)),
    limeEmissiveMat
  );
  elbow.position.set(0.1, 1.88, 0);
  lampGroup.add(elbow);

  const upperStemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.1, 1.88, 0),
    new THREE.Vector3(-0.34, 2.22, 0),
    new THREE.Vector3(-0.82, 2.02, 0),
  ]);
  lampGroup.add(
    new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(upperStemCurve, 22, 0.036, 16, false)),
      brushedAluminumMat
    )
  );

  const lampHead = new THREE.Group();
  lampHead.position.set(-0.85, 2.0, 0);
  lampHead.rotation.z = -0.32;

  const shadeProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.1, 0),
    new THREE.Vector2(0.16, -0.16),
    new THREE.Vector2(0.42, -0.52),
    new THREE.Vector2(0.45, -0.56),
    new THREE.Vector2(0.41, -0.58),
    new THREE.Vector2(0.13, -0.18),
    new THREE.Vector2(0, -0.14),
  ];
  const shade = new THREE.Mesh(
    trackGeo(new THREE.LatheGeometry(shadeProfile, 40)),
    matteForestMat
  );
  shade.castShadow = true;
  lampHead.add(shade);

  const bulb = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.125, 20, 16)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf4ffd4,
        emissive: 0xd9f99d,
        emissiveIntensity: 2.2,
        roughness: 0.2,
      })
    )
  );
  bulb.position.y = -0.34;
  lampHead.add(bulb);

  lampGroup.add(lampHead);
  root.add(lampGroup);

  // --- 4. OVER-EAR HEADPHONES (Right-Front floating gently) ---
  const headphonesGroup = new THREE.Group();
  headphonesGroup.position.set(1.48, 0.85, 0.62);
  headphonesGroup.rotation.set(0.12, -0.45, -0.18);

  const band = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.44, 0.065, 18, 48, Math.PI)),
    matteCharcoalMat
  );
  band.castShadow = true;
  headphonesGroup.add(band);

  for (const side of [-1, 1]) {
    const cupGroup = new THREE.Group();
    cupGroup.position.set(side * 0.44, -0.08, 0);
    cupGroup.rotation.z = side * -0.12;

    const shell = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.24, 0.21, 0.16, 32)),
      darkMetalMat
    );
    shell.rotation.z = Math.PI / 2;
    shell.castShadow = true;
    cupGroup.add(shell);

    const accentRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.2, 0.016, 12, 32)),
      limeEmissiveMat
    );
    accentRing.rotation.y = Math.PI / 2;
    accentRing.position.x = side * 0.085;
    cupGroup.add(accentRing);

    const cushion = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.19, 0.065, 16, 32)),
      matteCharcoalMat
    );
    cushion.rotation.y = Math.PI / 2;
    cushion.position.x = side * -0.065;
    cupGroup.add(cushion);

    headphonesGroup.add(cupGroup);
  }
  root.add(headphonesGroup);

  // --- 5. GAMING CONTROLLER (Front Center) ---
  const controllerGroup = new THREE.Group();
  controllerGroup.position.set(0.18, 0.36, 1.48);
  controllerGroup.rotation.set(0.26, -0.22, 0.06);

  // Sculpted main body
  const body = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.06, 0.22, 0.56)),
    darkMetalMat
  );
  body.castShadow = true;
  controllerGroup.add(body);

  // Dual ergonomic grips
  for (const side of [-1, 1]) {
    const grip = new THREE.Mesh(
      trackGeo(new THREE.CapsuleGeometry(0.15, 0.34, 12, 20)),
      matteCharcoalMat
    );
    grip.position.set(side * 0.45, -0.08, 0.22);
    grip.rotation.set(Math.PI / 2.2, 0, side * 0.35);
    grip.castShadow = true;
    controllerGroup.add(grip);

    // Analog sticks
    const stickBase = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.085, 0.095, 0.08, 20)),
      matteCharcoalMat
    );
    stickBase.position.set(side * 0.22, 0.14, side === -1 ? -0.05 : 0.11);
    controllerGroup.add(stickBase);

    const stickCap = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.075, 0.075, 0.025, 20)),
      side === -1 ? limeEmissiveMat : brushedAluminumMat
    );
    stickCap.position.set(side * 0.22, 0.19, side === -1 ? -0.05 : 0.11);
    controllerGroup.add(stickCap);
  }

  // Glowing central touchbar
  const touchbar = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.32, 0.025, 0.16)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xa3e635,
        emissive: 0x65a30d,
        emissiveIntensity: 0.9,
        roughness: 0.25,
      })
    )
  );
  touchbar.position.set(0, 0.115, -0.1);
  controllerGroup.add(touchbar);

  // Action buttons
  const btnOffsets: Array<[number, number, boolean]> = [
    [0.34, -0.1, true],
    [0.42, -0.02, false],
    [0.34, 0.06, false],
    [0.26, -0.02, true],
  ];
  for (const [bx, bz, isLime] of btnOffsets) {
    const btn = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.032, 0.032, 0.035, 16)),
      isLime ? limeEmissiveMat : brushedAluminumMat
    );
    btn.position.set(bx, 0.125, bz);
    controllerGroup.add(btn);
  }

  root.add(controllerGroup);

  return {
    root,
    lampHead,
    headphonesGroup,
    controllerGroup,
    orbitRing,
    dispose: () => {
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
      for (const t of textures) t.dispose();
    },
  };
}
