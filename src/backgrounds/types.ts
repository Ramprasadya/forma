export type Options = {
  colors: string[];
  speed: number;
  count: number;
  interactive: boolean;
  intensity: number;
  opacity: number;
  blur: number;
  noise: number;
  direction: "Horizontal" | "Vertical" | "Diagonal";
  quality: "Auto" | "Low" | "Medium" | "High";
  overlay: "Dark" | "Light" | "Transparent";
  height: string;
  mobile: boolean;
  pixelRatio: number;
};
export type Frame = {
  w: number;
  h: number;
  t: number;
  x: number;
  y: number;
  power: number;
  scroll: number;
  options: Options;
};
export type Renderer = (
  canvas: HTMLCanvasElement,
) => { draw: (frame: Frame) => void; dispose?: () => void } | null;
