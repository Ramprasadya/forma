export const materials = [
  "Studio",
  "Chrome",
  "Glass",
  "Iridescent",
  "Holographic",
  "Neon",
  "Wireframe",
  "Matte",
  "Liquid metal",
  "Crystal",
  "X-ray",
];
export const motions = [
  "Signature",
  "Rotate",
  "Liquid",
  "Wave",
  "Explode",
  "Particles",
  "Morph",
  "Scroll",
  "Still",
];
export const signatures: Record<string, string> = {
  DNAHelix: "Unwind",
  CrystalCluster: "Grow",
  MobiusRibbon: "Twist",
  ParticleGalaxy: "Star drift",
  DigitalTerrain: "Elevation",
  InfinityTunnel: "Fly through",
  MagneticField: "Energy flow",
  LiquidCore: "Ripples",
  GravitySphere: "Spring orbit",
  GlassMorph: "Shape shift",
  GlassStack: "Levitate",
  IceCube: "Scatter",
  Bloom: "Blossom",
  FluxRing: "Wave",
  PrismKnot: "Liquid",
  WireOrbit: "Magnet",
  ChromeBurst: "Explode",
  SolarCoil: "Spring",
  Orrery: "Orbit",
  Ribbon: "Weave",
  PearlShell: "Tide",
  LiquidMetal: "Ripple",
};
export function initial(id: string, colors: string) {
  const stops = colors.split(" ");
  return {
    color: "#" + stops[3],
    secondary: "#" + stops[5],
    material: id === "GlassStack" ? "Glass" : "Studio",
    metalness: 0.72,
    roughness: 0.21,
    opacity: 1,
    transmission: 0.72,
    wireframe: false,
    background: "transparent",
    animation: "Signature",
    speed: 1,
    axis: "y",
    floatIntensity: 0.035,
    breathing: 0.035,
    direction: 1,
    sensitivity: 1,
    interactive: true,
    enableDrag: true,
    autoRotate: false,
    playing: true,
    ambient: 1.25,
    lightX: 3,
    lightY: 5,
    lightZ: 4,
    environment: "Studio",
    shadow: 0.38,
    reflection: 1.3,
    bloom: 0,
    size: 1,
    thickness: 1,
    spacing: 1,
    twist: 0,
    layers: 1,
    segments: 1,
    ...(
      {
        ParticleGalaxy: { material: "Neon" },
        DigitalTerrain: { material: "Neon", wireframe: true, bloom: 0.18 },
        InfinityTunnel: { material: "Neon", bloom: 0.38, transmission: 0.35 },
        MagneticField: { material: "Neon", bloom: 0.35 },
        DNAHelix: {
          material: "Iridescent",
          transmission: 0.42,
          metalness: 0.2,
        },
        CrystalCluster: {
          material: "Crystal",
          transmission: 0.68,
          roughness: 0.075,
        },
        MobiusRibbon: { material: "Chrome", metalness: 0.95, roughness: 0.31 },
        LiquidCore: {
          material: "Liquid metal",
          roughness: 0.115,
          metalness: 1,
        },
        GravitySphere: { material: "Chrome", metalness: 0.18, roughness: 0.23 },
        GlassMorph: { material: "Glass", roughness: 0.28, transmission: 0.75 },
      } as Record<
        string,
        Partial<{
          material: string;
          wireframe: boolean;
          bloom: number;
          roughness: number;
          metalness: number;
          transmission: number;
        }>
      >
    )[id],
  };
}
export type Settings = ReturnType<typeof initial>;
export function readOptions(base: Settings, value: unknown) {
  const next = { ...base };
  if (!value || typeof value !== "object") return next;
  for (const [k, v] of Object.entries(value)) {
    if (
      !Object.hasOwn(base, k) ||
      typeof v !== typeof base[k as keyof Settings]
    )
      continue;
    if (typeof v === "number" && (!Number.isFinite(v) || Math.abs(v) > 12))
      continue;
    if (typeof v === "string" && !/^(#[a-f0-9]{6}|[a-z -]{1,20})$/i.test(v))
      continue;
    Object.assign(next, { [k]: v });
  }
  next.segments = Math.min(1, Math.max(0.3, next.segments));
  next.layers = Math.min(1, Math.max(0.1, next.layers));
  return next;
}
