import { useEffect, useRef, type ReactNode } from "react";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import * as T from "three";
import { makeModel, finish, type Design } from "./model";

export function Viewport({
  design,
  spin = true,
  fallback,
}: {
  design: Design;
  spin?: boolean;
  fallback?: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const message = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = ref.current!;
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2", {
      alpha: true,
      antialias: true,
    });
    if (!context) {
      message.current!.hidden = false;
      return;
    }
    message.current!.hidden = true;
    const renderer = new T.WebGLRenderer({
      canvas,
      context,
      alpha: true,
      antialias: true,
    });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    host.append(canvas);
    const scene = new T.Scene();
    const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 20);
    camera.position.z = 5;
    const shade = finish(design.palette);
    const data = new Uint8Array(256 * 256 * 4);
    for (let i = 0; i < 65536; i++)
      data.set(
        [...shade((i % 256) / 127.5 - 1, Math.floor(i / 256) / 127.5 - 1), 255],
        4 * i,
      );
    const map = new T.DataTexture(data, 256, 256);
    map.colorSpace = T.SRGBColorSpace;
    map.magFilter = T.LinearFilter;
    map.needsUpdate = true;
    const material = new T.MeshMatcapMaterial({
      matcap: map,
      vertexColors: true,
    });
    const root = makeModel(design, material);
    scene.add(root);
    const controls = new OrbitControls(camera, canvas);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.autoRotate =
      spin && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    controls.autoRotateSpeed = 0.85;
    const draw = () => renderer.render(scene, camera);
    controls.addEventListener("change", draw);
    const resize = new ResizeObserver(() => {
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
      renderer.setSize(w, h);
      draw();
    });
    resize.observe(host);
    const visibility = new IntersectionObserver(([entry]) => {
      renderer.setAnimationLoop(
        entry.isIntersecting && controls.autoRotate
          ? () => {
              controls.update();
            }
          : null,
      );
    });
    visibility.observe(host);
    return () => {
      resize.disconnect();
      visibility.disconnect();
      controls.dispose();
      root.traverse((obj) => {
        if (obj instanceof T.Mesh) obj.geometry.dispose();
      });
      map.dispose();
      material.dispose();
      renderer.dispose();
      canvas.remove();
    };
  }, [design, spin]);
  return (
    <div
      ref={ref}
      style={{ width: "100%", height: "100%", minHeight: 180, cursor: "grab" }}
    >
      <div hidden ref={message} style={{ height: "100%" }}>
        {fallback ?? "WebGL 2 is unavailable"}
      </div>
    </div>
  );
}
