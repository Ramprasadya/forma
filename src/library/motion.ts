import * as T from "three";
import type { Settings } from "./settings";

export function animator(root: T.Group, id: string) {
  const group = root.children[0];
  const parts = group.children.map((m) => ({
    m,
    p: m.position.clone(),
    q: m.quaternion.clone(),
    s: m.scale.clone(),
  }));
  const springs = parts.map(() => ({ offset: 0, velocity: 0 }));
  const point = new T.Vector3();
  return (
    o: Settings,
    t: number,
    mouse: T.Vector3,
    drag: number,
    dt = 1 / 60,
  ) => {
    root.userData.settling = false;
    const type = o.animation.toLowerCase();
    const action = type === "signature" || type === "scroll" ? id : type;
    const hover = mouse.z;
    root.scale.setScalar(
      (root.userData.unit as number) *
        o.size *
        (1 + o.breathing * Math.sin(t * 1.65)),
    );
    root.position.set(
      mouse.x * 0.075,
      mouse.y * 0.075 + o.floatIntensity * Math.sin(t * 1.2),
      0,
    );
    root.rotation.set(0, 0, 0);
    if (o.autoRotate || type === "rotate")
      root.rotation[o.axis === "x" ? "x" : o.axis === "z" ? "z" : "y"] =
        t * 0.55;
    parts.forEach(({ m, p, q, s }, i) => {
      const phase = i / parts.length,
        wave = Math.sin(t * 2 - phase * 12.566);
      m.position.copy(p).multiplyScalar(o.spacing);
      m.scale.copy(s).multiplyScalar(o.thickness);
      m.quaternion.copy(q);
      m.rotateY(o.twist * (phase - 0.5));
      m.visible = phase < o.layers;
      point
        .copy(p)
        .applyQuaternion(group.quaternion)
        .multiplyScalar(root.scale.x);
      const near =
        hover *
        Math.exp(-4 * ((point.x - mouse.x) ** 2 + (point.y - mouse.y) ** 2));
      switch (action) {
        case "InfinityTunnel": {
          // Exponential depth produces continuous perspective in the orthographic viewport.
          const depth =
            (((i - t * 2.2) % parts.length) + parts.length) % parts.length;
          const zoom = Math.exp(-0.142 * depth);
          m.scale.setScalar(zoom * o.thickness);
          m.rotation.z = depth * 0.096 + 0.16 * Math.sin(t * 0.6);
          m.position.set(
            mouse.x * 0.38 * (1 - zoom),
            mouse.y * 0.38 * (1 - zoom),
            -depth * 0.08,
          );
          break;
        }
        case "MagneticField":
          m.rotateY(0.12 * Math.sin(t + i * 0.7));
          break;
        case "DNAHelix":
          m.rotateY(t * 0.8);
          m.scale.y *= 1 + drag * 0.28;
          break;
        case "CrystalCluster":
          m.scale.y *= 0.91 + 0.09 * Math.sin(t * 1.7 + i) + hover * 0.16;
          m.position.x *= 1 + hover * 0.35;
          m.position.z *= 1 + hover * 0.35;
          break;
        case "MobiusRibbon":
          m.rotateZ(t * 0.32);
          break;
        case "LiquidCore":
          m.rotateY(0.24 * t);
          break;
        case "GravitySphere": {
          const spring = springs[i],
            goal = (0.32 + Math.sin(i * 17) * 0.13) * hover + near * 0.25;
          const h = Math.min(dt, 0.035);
          spring.velocity +=
            (105 * (goal - spring.offset) - 13 * spring.velocity) * h;
          spring.offset += spring.velocity * h;
          if (
            Math.abs(spring.velocity) + Math.abs(goal - spring.offset) >
            0.002
          )
            root.userData.settling = true;
          m.position
            .multiplyScalar(1 + spring.offset + 0.05 * wave)
            .applyAxisAngle(T.Object3D.DEFAULT_UP, 0.32 * t);
          break;
        }
        case "GlassMorph": {
          const weights = (m as T.Mesh).morphTargetInfluences!;
          const cycle = root.userData.shape ?? (((t * 0.35) % 3) + 3) % 3;
          const k = Math.floor(cycle),
            mix = T.MathUtils.smoothstep(cycle - k, 0.33, 1);
          for (let j = 0; j < 2; j++) {
            const goal =
              (k === j ? 1 - mix : 0) + ((k + 1) % 3 === j ? mix : 0);
            weights[j] += (goal - weights[j]) * (1 - Math.exp(-dt * 9));
            if (Math.abs(goal - weights[j]) > 0.001)
              root.userData.settling = true;
          }
          m.rotateY(t * 0.2);
          break;
        }
        case "GlassStack": {
          const layer = Math.min(3, Math.round(p.y / 0.31));
          m.position.y +=
            p.y * 0.28 * hover + 0.067 * Math.sin(t * 1.45 + layer * 0.7);
          m.rotateY(0.22 * Math.sin(t + layer * 0.4) + layer * hover * 0.08);
          break;
        }
        case "IceCube": {
          const amount = 0.08 * (1 + Math.sin(t * 1.6)) + hover * 0.37;
          m.position.multiplyScalar(1 + amount);
          m.rotateX(amount * Math.sin(i * 17 + t));
          m.rotateY(amount * Math.cos(i * 13 + t));
          break;
        }
        case "Bloom":
          if (i < parts.length - 1) {
            const a = 0.25 * Math.sin(t * 1.55 + i * 0.08) + 0.38 * hover;
            m.rotateY(a - 0.16);
            m.scale.x *= 1 + a * 0.24;
            m.position.x += mouse.x * 0.19;
            m.position.y += mouse.y * 0.19;
          }
          break;
        case "FluxRing":
        case "wave":
          m.scale.multiplyScalar(1 + wave * 0.18 + near * 0.45);
          m.position.z += wave * 0.09;
          break;
        case "WireOrbit":
          m.rotateX(wave * 0.18);
          m.position.x += mouse.x * 0.22;
          m.position.y += mouse.y * 0.22;
          break;
        case "ChromeBurst":
        case "explode":
          m.position.multiplyScalar(1 + hover * 0.4);
          m.translateZ(0.44 * hover + 0.1 * Math.sin(t * 2 + i));
          m.scale.z *= 1 + 0.12 * wave;
          break;
        case "SolarCoil":
          m.position.y *=
            1 + 0.22 * Math.sin(t * 2) + drag * 0.66 + hover * 0.09;
          break;
        case "Orrery":
          m.position.applyAxisAngle(
            T.Object3D.DEFAULT_UP,
            t * 0.34 * (1 + Math.floor(i / 51)),
          );
          m.rotateOnWorldAxis(
            T.Object3D.DEFAULT_UP,
            t * 0.34 * (1 + Math.floor(i / 51)),
          );
          break;
        case "Ribbon":
          m.rotateZ(wave * 0.095);
          m.position.z += wave * 0.12;
          break;
        case "PearlShell":
          m.rotateZ(0.23 * Math.sin(t));
          m.rotateX(0.19 * Math.cos(t));
          break;
        case "LiquidMetal":
          if (i) m.position.y += 0.13 * wave;
          break;
      }
    });
  };
}
