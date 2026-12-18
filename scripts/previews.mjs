// Offline orthographic triangle renderer. Gallery thumbnails need no WebGL contexts.
import { crc32, deflateSync } from "node:zlib";
import { readdirSync, writeFileSync } from "node:fs";
import * as T from "three";
import { finish, makeModel } from "../src/library/model.ts";
const N = 640;
function int(value) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(value);
  return b;
}
function chunk(name, data) {
  const bytes = Buffer.concat([Buffer.from(name), data]);
  return Buffer.concat([int(data.length), bytes, int(crc32(bytes))]);
}
function galaxy(mesh, pixels) {
  const attr = mesh.geometry.attributes.position;
  for (let i = 0; i < attr.count; i++) {
    const v = new T.Vector3()
      .fromBufferAttribute(attr, i)
      .applyMatrix4(mesh.matrixWorld);
    const r = Math.hypot(v.x, v.y);
    const x = Math.round(((1 + v.x) * N) / 2),
      y = Math.round(((1 - v.y) * N) / 2);
    const size = i % 19 === 0 ? 2.3 : 1.1;
    for (let a = -5; a <= 5; a++)
      for (let b = -5; b <= 5; b++) {
        const k = (y + b) * (4 * N + 1) + 4 * (x + a) + 1;
        const intensity = Math.exp(-(a * a + b * b) / (size * size));
        if (intensity < 0.03) continue;
        const color = [136 + r * 119, 79, 255 - r * 82];
        for (let c = 0; c < 3; c++)
          pixels[k + c] = Math.min(
            255,
            Math.max(color[c], pixels[k + c] + intensity * 50),
          );
        pixels[k + 3] = Math.min(255, pixels[k + 3] + 245 * intensity);
      }
  }
}
function raster(mesh, depth, pixels, shade, wire = false) {
  const {
    attributes: { position, normal },
    index,
  } = mesh.geometry;
  const transform = new T.Matrix3().getNormalMatrix(mesh.matrixWorld);
  const vertices = Array.from({ length: position.count }, (_, i) => {
    const p = new T.Vector3()
      .fromBufferAttribute(position, i)
      .applyMatrix4(mesh.matrixWorld);
    const n = new T.Vector3()
      .fromBufferAttribute(normal, i)
      .applyMatrix3(transform)
      .normalize();
    return {
      x: ((1 + p.x) * N) / 2,
      y: ((1 - p.y) * N) / 2,
      z: p.z,
      n,
      light: mesh.geometry.attributes.color.getX(i),
    };
  });
  const point = (i) => vertices[index ? index.getX(i) : i];
  for (let i = 0; i < (index?.count ?? position.count); i += 3) {
    const a = point(i),
      b = point(i + 1),
      c = point(i + 2);
    const dx = b.x - a.x,
      dy = b.y - a.y,
      ex = c.x - a.x,
      ey = c.y - a.y,
      det = dx * ey - dy * ex;
    if (det >= 0) continue;
    for (
      let y = Math.ceil(Math.min(a.y, b.y, c.y));
      y <= Math.max(a.y, b.y, c.y);
      y++
    )
      for (
        let x = Math.ceil(Math.min(a.x, b.x, c.x));
        x <= Math.max(a.x, b.x, c.x);
        x++
      ) {
        const u = ((x - a.x) * ey - (y - a.y) * ex) / det,
          v = ((y - a.y) * dx - (x - a.x) * dy) / det,
          w = 1 - u - v;
        if (Math.min(u, v, w) < 0 || (wire && Math.min(u, v, w) > 0.066))
          continue;
        const z = a.z * w + b.z * u + c.z * v,
          k = y * N + x;
        if (depth[k] >= z) continue;
        depth[k] = z;
        const n = a.n
          .clone()
          .multiplyScalar(w)
          .addScaledVector(b.n, u)
          .addScaledVector(c.n, v)
          .normalize();
        const brightness =
          (a.light * w + b.light * u + c.light * v) ** (1 / 2.2);
        pixels.set(
          [
            ...(wire
              ? [177, 252, 99]
              : shade(n.x, n.y).map((c) => c * brightness)),
            255,
          ],
          4 * k + y + 1,
        );
      }
  }
}
for (const file of readdirSync("src/designs").filter(
  (f) =>
    f.endsWith(".ts") &&
    (process.argv.length === 2 || process.argv.includes(f.slice(0, -3))),
)) {
  const design = await import("../src/designs/" + file);
  const root = makeModel(
    design,
    new T.MeshBasicMaterial(),
    file !== "ParticleGalaxy.ts",
  );
  const depth = new Float32Array(N * N).fill(-Infinity),
    pixels = Buffer.alloc(N * (4 * N + 1));
  const shade = finish(design.palette);
  root.traverse((m) => {
    if (file === "ParticleGalaxy.ts" && m.isMesh) galaxy(m, pixels);
    else if (m.isMesh)
      raster(m, depth, pixels, shade, file === "DigitalTerrain.ts");
  });
  writeFileSync(
    "public/previews/" + file.replace(".ts", ".png"),
    Buffer.concat([
      Buffer.from("89504e470d0a1a0a", "hex"),
      chunk(
        "IHDR",
        Buffer.concat([int(N), int(N), Buffer.from([8, 6, 0, 0, 0])]),
      ),
      chunk("IDAT", deflateSync(pixels)),
      chunk("IEND", Buffer.alloc(0)),
    ]),
  );
}
