import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { makeModel, finish, type Design } from "./model";
import type { Settings } from "./settings";
import { animator } from "./motion";

export function mount(
  host: HTMLElement,
  design: Design,
  id: string,
  options: Settings,
  external?: T.WebGLRenderer,
  pointerTilt = 0,
) {
  const renderer =
    external ?? new T.WebGLRenderer({ alpha: true, antialias: true });
  const canvas = renderer.domElement;
  if (!external) host.append(canvas);
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 30);
  camera.position.z = 5;
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.dampingFactor = 0.085;
  controls.minZoom = 0.55;
  controls.maxZoom = 2.5;
  const room = new RoomEnvironment(),
    pmrem = new T.PMREMGenerator(renderer);
  const env = pmrem.fromScene(room, 0.035);
  scene.environment = env.texture;
  room.dispose();
  pmrem.dispose();
  // Soft elliptical footprint in camera space, including transparent PNG captures.
  const shadowMap = new T.DataTexture(new Uint8Array(128 * 128 * 4), 128, 128);
  const bytes = shadowMap.image.data as Uint8Array;
  for (let i = 0; i < 128 * 128; i++) {
    const x = ((i % 128) - 64) / 64,
      y = (Math.floor(i / 128) - 64) / 64;
    bytes[4 * i + 3] = Math.round(255 * Math.exp(-5 * (x * x + y * y)));
  }
  shadowMap.needsUpdate = true;
  const shadow = new T.Sprite(
    new T.SpriteMaterial({
      map: shadowMap,
      transparent: true,
      depthWrite: false,
    }),
  );
  shadow.position.set(0, -0.84, -2);
  camera.add(shadow);
  scene.add(camera);
  const key = new T.DirectionalLight(),
    rim = new T.DirectionalLight(),
    ambient = new T.AmbientLight();
  rim.position.set(-4, 2, -4);
  scene.add(key, rim, ambient);
  const data = new Uint8Array(256 * 256 * 4);
  const map = new T.DataTexture(data, 256, 256);
  map.colorSpace = T.SRGBColorSpace;
  map.magFilter = T.LinearFilter;
  const studio = new T.MeshMatcapMaterial({ matcap: map });
  const physical = new T.MeshPhysicalMaterial();
  const dust = new T.PointsMaterial({ size: 0.012, transparent: true });
  const uniforms = {
    signature: { value: 0 },
    deform: { value: 0 },
    clock: { value: 0 },
    morph: { value: 0 },
    scatter: { value: 0 },
    strength: { value: 0 },
    pointer: { value: new T.Vector3() },
    effect: { value: 0 },
    tint: { value: new T.Color() },
    mixHue: { value: 0 },
  };
  dust.onBeforeCompile = (shader) => {
    shader.uniforms.scatter = uniforms.scatter;
    shader.vertexShader =
      "uniform float scatter;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
 #include <begin_vertex>
 vec3 seed=fract(sin(position.xyz*173.+position.zxy*37.)*8647.37);
 transformed+=(seed-.5)*scatter;
 `,
      );
  };
  for (const material of [studio, physical]) {
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader =
        // Gradient noise on a cubic lattice and a simplex lattice.
        `varying float pathCoord; uniform float clock,strength,morph,signature,deform; uniform vec3 pointer;
 vec2 gradient(vec2 p){
 float a=6.283185*fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);
 return vec2(cos(a),sin(a));
 }
 float perlin2(vec2 p){
 vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);
 vec2 x=vec2(1.,0.),y=x.yx;
 return mix(mix(dot(gradient(i),f),dot(gradient(i+x),f-x),u.x),
 mix(dot(gradient(i+y),f-y),dot(gradient(i+1.),f-1.),u.x),u.y);
 }
 float simplexCorner(vec2 p,vec2 d){
 float r=max(0.,.5-dot(d,d));return r*r*r*r*dot(gradient(p),d);
 }
 float simplex2(vec2 p){
 vec2 i=floor(p+(p.x+p.y)*.3660254);
 vec2 a=p-i+(i.x+i.y)*.2113249;
 vec2 stepDir=a.x>a.y?vec2(1.,0.):vec2(0.,1.);
 return 70.*(simplexCorner(i,a)+simplexCorner(i+stepDir,a-stepDir+.2113249)+simplexCorner(i+1.,a-.5773503));
 }
 ` +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          `
 #include <begin_vertex>
 vec4 localP=vec4(position,1.);
 #ifdef USE_INSTANCING
 localP=instanceMatrix*localP;
 #endif
 vec3 viewP=(modelViewMatrix*localP).xyz;
 float touch=pointer.z*exp(-6.*dot(viewP.xy-pointer.xy,viewP.xy-pointer.xy));
 float ripple=sin(position.y*5.+clock*2.)*cos(position.x*4.-clock+position.z*3.);
 if(strength>0.){
 vec2 uvNoise=position.xy*1.7+vec2(position.z,clock*.41);
 ripple+=.7*perlin2(uvNoise)+.43*simplex2(uvNoise*.8);
 }
 transformed+=normal*(strength*ripple+touch*.095);
 if(signature==1.){
 float angle=position.y*deform;
 transformed.xz=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*position.xz;
 }
 if(signature==2.){
 vec2 radial=normalize(position.xy);
 float a=atan(position.y,position.x);
 float turn=.28*sin(a*3.-clock*1.6)+deform*sin(a);
 vec2 crossSection=mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*vec2(length(position.xy)-1.,position.z);
 transformed=vec3(radial*(1.+crossSection.x),crossSection.y);
 }
${id === "LiquidCore" ? "float d=distance(viewP.xy,pointer.xy);transformed+=normal*pointer.z*.085*sin(29.*d-clock*8.)*exp(-3.*d);" : ""}
 if(signature==3.){
 transformed.z+=.2*(sin(4.*position.x-2.*position.y-clock*2.)-sin(4.*position.x-2.*position.y))*cos(3.*position.y)+touch*.48;
 }
 if(signature==4.)transformed.xy+=pointer.xy*.52*(1.-smoothstep(0.,1.15,abs(position.y)));
 pathCoord=uv.x;
 transformed=mix(transformed,position/max(length(position),.001)*.8,morph);
 `,
        );
      shader.fragmentShader =
        "varying float pathCoord;uniform float signature;uniform float clock,effect,mixHue; uniform vec3 tint;\n" +
        shader.fragmentShader.replace(
          "#include <opaque_fragment>",
          `
 float fres=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
 outgoingLight+=tint*fres*.17;
 if(signature==4.)outgoingLight+=vec3(2.5)*pow(.5+.5*cos(19.*pathCoord-clock*4.),12.);
 if(effect>0.5) outgoingLight=tint*(.15+2.4*fres+(effect<1.5?.45*sin(gl_FragCoord.y*1.6+clock*5.):0.));
 outgoingLight=mix(outgoingLight,outgoingLight.gbr,mixHue);
 #include <opaque_fragment>
 `,
        );
    };
  }
  let o = options;
  const root = makeModel(design, studio, false, o.segments);
  root.userData.unit = root.scale.x * 0.89;
  const animate = animator(root, id);
  scene.add(root);
  // Batch repeated shapes while retaining their source transforms for GLB export.
  const batches: { mesh: T.InstancedMesh; parts: T.Mesh[] }[] = [];
  if (
    [
      "InfinityTunnel",
      "GravitySphere",
      "IceCube",
      "WireOrbit",
      "FluxRing",
      "SolarCoil",
      "ChromeBurst",
      "Orrery",
    ].includes(id)
  ) {
    const sets = new Map<string, T.Mesh[]>();
    for (const child of root.children[0].children) {
      const m = child as T.Mesh;
      const geometry = m.geometry as T.BufferGeometry & { parameters?: object };
      const key = geometry.type + JSON.stringify(geometry.parameters);
      const siblings = sets.get(key) ?? [];
      siblings.push(m);
      sets.set(key, siblings);
    }
    for (const parts of sets.values()) {
      if (parts.length < 4) continue;
      const geometry = parts[0].geometry;
      for (const part of parts) {
        if (part.geometry !== geometry) part.geometry.dispose();
        part.geometry = geometry;
        part.layers.disable(0);
      }
      const mesh = new T.InstancedMesh(geometry, studio, parts.length);
      mesh.frustumCulled = false;
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      mesh.matrixAutoUpdate = false;
      scene.add(mesh);
      batches.push({ mesh, parts });
    }
  }
  const stars =
    id === "ParticleGalaxy"
      ? new T.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          blending: T.AdditiveBlending,
          uniforms: {
            clock: uniforms.clock,
            pointer: uniforms.pointer,
            outer: uniforms.tint,
            inner: { value: new T.Color() },
            alpha: { value: 1 },
            pixel: { value: 1 },
          },
          vertexShader: `uniform float clock,pixel; uniform vec3 pointer;varying float radius;
 void main(){
 radius=length(position.xy);
 float a=clock*(.16+.29/(.3+radius));
 vec3 pos=position;
 pos.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*pos.xy;
 vec4 view=modelViewMatrix*vec4(pos,1.);
 vec2 d=pointer.xy-view.xy;
 view.xy+=d*min(1.,pointer.z)*.72*exp(-10.*dot(d,d));
 gl_Position=projectionMatrix*view;
 gl_PointSize=pixel*(1.7+3.5*fract(position.z*395.));
 }`,
          fragmentShader: `uniform vec3 outer,inner;uniform float alpha;varying float radius;
 void main(){
 float r=length(gl_PointCoord-.5);
 vec3 color=mix(inner,outer,smoothstep(.12,.99,radius));
 gl_FragColor=vec4(mix(color,vec3(1.),exp(-radius*15.)),alpha*exp(-22.*r*r));
 #include <colorspace_fragment>
 }`,
        })
      : null;
  const points: T.Points[] = [];
  root.traverse((m) => {
    if (m instanceof T.Mesh)
      points.push(new T.Points(m.geometry, stars ?? dust));
  });
  let j = 0;
  for (const mesh of root.children[0].children.slice()) mesh.add(points[j++]);
  const target = new T.Vector3(),
    mouse = new T.Vector3();
  let shape = 0,
    downX = 0;
  function cycleShape(e: MouseEvent) {
    if (
      id !== "GlassMorph" ||
      !o.interactive ||
      Math.hypot(e.clientX - downX, e.clientY - start) > 6
    )
      return;
    shape = (shape + 1) % 3;
    root.userData.shape = shape;
    request();
  }
  let t = 0,
    last = 0,
    frame = 0,
    visible = false,
    dirty = true,
    drag = 0,
    start = 0,
    held = false,
    stretch = 0;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let explicit = false;
  const abort = new AbortController(),
    listener = { signal: abort.signal };
  canvas.addEventListener("click", cycleShape, listener);
  function request() {
    dirty = true;
    if (!frame && visible && !document.hidden)
      frame = requestAnimationFrame(draw);
  }
  function reset() {
    shape = 0;
    root.userData.shape = undefined;
    controls.reset();
    controls.update();
    t = 0;
    target.setScalar(0);
    mouse.setScalar(0);
    stretch = drag = 0;
    request();
  }
  function move(e: PointerEvent) {
    if (!o.interactive) return;
    const rect = canvas.getBoundingClientRect();
    const s = Math.min(rect.width, rect.height) * camera.zoom;
    target
      .set(
        (2 * (e.clientX - rect.left) - rect.width) / s,
        (rect.height - 2 * (e.clientY - rect.top)) / s,
        1,
      )
      .multiplyScalar(o.sensitivity);
    if (held) stretch = Math.min(1, Math.abs(e.clientY - start) / 150);
    request();
  }
  canvas.addEventListener("pointermove", move, listener);
  canvas.addEventListener(
    "pointerdown",
    (e) => {
      held = true;
      downX = e.clientX;
      start = e.clientY;
      move(e);
    },
    listener,
  );
  canvas.addEventListener(
    "pointerleave",
    () => {
      target.setScalar(0);
      request();
    },
    listener,
  );
  window.addEventListener(
    "pointerup",
    () => {
      held = false;
      stretch = 0;
      request();
    },
    listener,
  );
  canvas.addEventListener("dblclick", reset, listener);
  controls.addEventListener("change", request);
  window.addEventListener(
    "scroll",
    () => {
      if (o.animation === "Scroll") request();
    },
    listener,
  );
  function size() {
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    const m = Math.min(w, h);
    Object.assign(camera, {
      left: -w / m,
      right: w / m,
      top: h / m,
      bottom: -h / m,
    });
    camera.updateProjectionMatrix();
    if (!external) {
      renderer.setPixelRatio(
        Math.min(devicePixelRatio, 2, Math.sqrt(1800000 / (w * h))),
      );
      renderer.setSize(w, h);
    }
    request();
  }
  const resize = new ResizeObserver(size);
  resize.observe(host);
  function visibility() {
    if (document.hidden || !visible) {
      cancelAnimationFrame(frame);
      frame = last = 0;
    } else request();
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    visibility();
  });
  observer.observe(host);
  document.addEventListener("visibilitychange", visibility, listener);
  reduced.addEventListener("change", request, listener);
  let paletteKey = "";
  function update(next: Settings) {
    if (!o.playing && next.playing) explicit = true;
    o = next;
    controls.enabled = o.enableDrag && o.interactive;
    if (!o.interactive) target.setScalar(0);
    scene.background =
      o.background === "transparent" ? null : new T.Color(o.background);
    scene.environmentRotation.y =
      o.environment === "Sunset" ? 2.5 : o.environment === "Cool" ? 1 : 0;
    ambient.intensity = o.ambient;
    key.position.set(o.lightX, o.lightY, o.lightZ);
    key.intensity = 2.3;
    rim.intensity = 2.5 * o.reflection;
    rim.color.set(
      o.environment === "Sunset"
        ? "#ff9045"
        : o.environment === "Cool"
          ? "#80abff"
          : o.secondary,
    );
    const kind = o.material,
      glass = kind === "Glass" || kind === "Crystal";
    const mat = kind === "Studio" ? studio : physical;
    if (mat === studio && paletteKey !== o.color + o.secondary) {
      const stops = [...design.palette];
      stops[3] = o.color.slice(1);
      stops[5] = o.secondary.slice(1);
      const shade = finish(stops);
      for (let i = 0; i < 65536; i++)
        data.set(
          [
            ...shade((i % 256) / 127.5 - 1, Math.floor(i / 256) / 127.5 - 1),
            255,
          ],
          4 * i,
        );
      map.needsUpdate = true;
      paletteKey = o.color + o.secondary;
    }
    mat.wireframe = o.wireframe || kind === "Wireframe";
    mat.opacity = o.opacity * (kind === "X-ray" ? 0.65 : 1);
    mat.transparent = mat.opacity < 1;
    mat.depthWrite = !mat.transparent;
    physical.color.set(o.color);
    physical.metalness = glass ? 0 : o.metalness;
    physical.roughness = o.roughness;
    physical.transmission =
      glass || (id === "DNAHelix" && kind === "Iridescent")
        ? o.transmission
        : 0;
    physical.thickness = kind === "Crystal" ? 1.25 : 0.48;
    physical.ior = kind === "Crystal" ? 2.1 : 1.48;
    physical.anisotropy = id === "MobiusRibbon" ? 0.55 : 0;
    physical.iridescence = kind === "Iridescent" ? 1 : 0;
    physical.envMapIntensity = o.reflection;
    physical.emissive.set(o.secondary);
    physical.emissiveIntensity = kind === "Neon" ? 0.62 : 0;
    if (id === "InfinityTunnel" && kind === "Neon") {
      physical.transmission = o.transmission;
      physical.metalness = 0;
    }
    mat.needsUpdate = true;
    studio.color.setScalar(0.35 + 0.32 * o.ambient + 0.2 * o.reflection);
    uniforms.tint.value.set(o.secondary);
    uniforms.effect.value =
      kind === "Holographic" ? 1 : kind === "X-ray" ? 2 : 0;
    const glow = o.bloom + (kind === "Neon" ? 0.45 : 0);
    canvas.style.filter = glow
      ? "drop-shadow(0 0 " + glow * 22 + "px " + o.secondary + ")"
      : "";
    shadow.material.opacity = o.shadow;
    shadow.scale.set(1.7 * o.size, 0.19 * o.size, 1);
    for (const b of batches) b.mesh.material = mat;
    dust.color.set(o.secondary);
    for (const child of root.children[0].children) {
      const mesh = child as T.Mesh;
      mesh.material = mat;
    }
    request();
  }
  let delta = 0;
  function pose() {
    const mode = o.animation.toLowerCase();
    const liquid =
      mode === "liquid" ||
      o.material === "Liquid metal" ||
      (mode === "signature" &&
        ["PrismKnot", "LiquidMetal", "WireOrbit"].includes(id));
    uniforms.strength.value = liquid ? 0.105 : mode === "morph" ? 0.25 : 0;
    uniforms.clock.value = t;
    const signature = mode === "signature" || mode === "scroll";
    uniforms.signature.value = signature
      ? id === "DNAHelix"
        ? 1
        : id === "MobiusRibbon"
          ? 2
          : 0
      : 0;
    if (signature && id === "DigitalTerrain") uniforms.signature.value = 3;
    if (signature && id === "MagneticField") uniforms.signature.value = 4;
    uniforms.deform.value =
      o.twist +
      (id === "DNAHelix" ? 2.2 * drag + mouse.z * 0.52 : mouse.x * 1.4);
    uniforms.morph.value = mode === "morph" ? 0.32 * (1 - Math.cos(t)) : 0;
    uniforms.pointer.value.copy(mouse);
    uniforms.mixHue.value = liquid ? 0.25 * (1 - Math.cos(t)) : 0;
    animate(o, t, mouse, drag, delta);
    if (pointerTilt && !reduced.matches) {
      root.rotation.x -= mouse.y * pointerTilt;
      root.rotation.y += mouse.x * pointerTilt;
    }
    const particle = mode === "particles" ? (1 - Math.cos(t)) * 0.5 : 0;
    const mat = o.material === "Studio" ? studio : physical;
    mat.visible = !stars && particle < 0.7;
    for (const point of points) {
      point.visible = !!stars || particle > 0.1;
      point.scale.setScalar(1 + 0.4 * particle);
    }
    if (stars) {
      stars.uniforms.inner.value.set(o.color);
      stars.uniforms.alpha.value = o.opacity;
      stars.uniforms.pixel.value =
        renderer.getPixelRatio() * Math.min(1, host.clientHeight / 400);
    }
    dust.opacity = particle;
    uniforms.scatter.value = particle * 0.6;
    if (batches.length) {
      root.updateMatrixWorld(true);
      for (const { mesh, parts } of batches) {
        mesh.count = 0;
        for (const part of parts)
          if (part.visible) mesh.setMatrixAt(mesh.count++, part.matrixWorld);
        mesh.instanceMatrix.needsUpdate = true;
      }
    }
  }
  let rendered = 0;
  canvas.dataset.engine = "Three.js";
  canvas.addEventListener(
    "forma-seek",
    (event) => {
      t = Number((event as CustomEvent).detail) * o.speed * o.direction;
      request();
    },
    listener,
  );
  function draw(now: number) {
    frame = 0;
    const dt = Math.min(0.05, (now - last) / 1000) || 0.016;
    last = now;
    delta = dt;
    const running =
      o.playing && (!reduced.matches || explicit) && o.animation !== "Still";
    if (running)
      t =
        o.animation === "Scroll"
          ? (scrollY /
              Math.max(
                1,
                document.documentElement.scrollHeight - innerHeight,
              )) *
            Math.PI *
            2 *
            o.speed *
            o.direction
          : t + dt * o.speed * o.direction;
    const factor = 1 - Math.exp(-dt * 10);
    mouse.lerp(target, factor);
    drag += (stretch - drag) * factor;
    controls.update();
    if (dirty || running) {
      pose();
      renderer.render(scene, camera);
      rendered++;
      canvas.dataset.frames = String(rendered);
      if (rendered === 1 || rendered % 15 === 0 || !running) {
        canvas.dataset.draws = String(renderer.info.render.calls);
        canvas.dataset.triangles = String(renderer.info.render.triangles);
        canvas.dataset.textures = String(renderer.info.memory.textures);
      }
      dirty = false;
    }
    if (
      (running && o.animation !== "Scroll") ||
      mouse.distanceToSquared(target) > 0.00001 ||
      root.userData.settling ||
      Math.abs(drag - stretch) > 0.001
    )
      request();
  }
  update(o);
  size();
  return {
    root,
    update,
    reset,
    snapshot() {
      const bg = scene.background;
      scene.background = null;
      renderer.render(scene, camera);
      const png = canvas.toDataURL();
      scene.background = bg;
      request();
      return png;
    },
    dispose() {
      stars?.dispose();
      abort.abort();
      shadowMap.dispose();
      shadow.material.dispose();
      for (const batch of batches) batch.mesh.dispose();
      resize.disconnect();
      observer.disconnect();
      controls.dispose();
      cancelAnimationFrame(frame);
      root.traverse((obj) => {
        if (obj instanceof T.Mesh) obj.geometry.dispose();
      });
      for (const resource of [map, studio, physical, dust, env])
        resource.dispose();
      if (!external) {
        renderer.dispose();
        canvas.remove();
      }
    },
  };
}
