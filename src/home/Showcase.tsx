import { lazy, Suspense, useState, type ReactNode } from "react";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, MoveHorizontal, Sparkles } from "lucide-react";
import { type Entry } from "../library/catalog";
import { design } from "./design";
import { Surface } from "../backgrounds/Surface";
import { backgrounds } from "../backgrounds/registry";
import { renderer } from "../backgrounds/effects/AuroraFlow";

export const Live = lazy(() => import("../components/Live"));

const objects = ["Bloom", "GlassStack", "PrismKnot", "IceCube"].map(design);
const aurora = backgrounds.find(item => item.id === "AuroraFlow")!;
type Navigation = { go: (page: string) => void };

function Sculpture({item, size = 1}: {item: Entry; size?: number}) {
  return <Suspense fallback={<img src={item.image} alt={item.name} />}>
    <Live pointerTilt={0.24} key={item.id} item={item} options={{
      ...item.defaults, size, autoRotate: true, speed: .42, floatIntensity: .06
    }} />
  </Suspense>;
}

export function Intro({go}: Navigation) {
  const [index, setIndex] = useState(0);
  const cycle = (step: number) => setIndex(i => (i + step + objects.length) % objects.length);
  return <section className="intro">
    <div>
      <span className="eyebrow"><Sparkles /> Interactive React Component Library</span>
      <h1><span>Build beyond</span><span>the <em>ordinary.</em></span></h1>
      <p>Beautiful 3D components, animated backgrounds and interactive effects for React. Customize visually and copy the code.</p>
      <div className="actions">
        <button className="primary" onClick={() => go("Components")}>Explore Components <ArrowRight /></button>
        <button onClick={() => go("Playground")}>Open Playground</button>
      </div>
      <div className="stack">React &middot; Three.js &middot; TypeScript &middot; WebGL</div>
    </div>
    <div>
      <div className="sculpture"><Sculpture item={objects[index]} size={1.21} /></div>
      <div className="switcher">
        <button aria-label="Previous object" onClick={() => cycle(-1)}><ChevronLeft /></button>
        <strong aria-live="polite">{objects[index].name}</strong>
        <button aria-label="Next object" onClick={() => cycle(1)}><ChevronRight /></button>
        <small><MoveHorizontal /> Drag to rotate</small>
      </div>
    </div>
  </section>;
}

function Tile({page, title, detail, children, go}: Navigation & {
  page: string; title: string; detail: string; children: ReactNode;
}) {
  return <article onPointerMove={event => {
    const node = event.currentTarget;
    const rect = node.getBoundingClientRect();
    node.style.setProperty("--x", event.clientX - rect.left + "px");
    node.style.setProperty("--y", event.clientY - rect.top + "px");
  }}>
    <div className="home-sample">{children}</div>
    <button onClick={() => go(page)}>
      <span><small>{page}</small><strong>{title}</strong>{detail}</span>
      <ArrowUpRight />
    </button>
  </article>;
}

export function Features({go}: Navigation) {
  const [speed, setSpeed] = useState(1);
  const [hue, setHue] = useState(85);
  const [center, setCenter] = useState(false);
  return <section>
    <h2>Explore the library</h2>
    <div className="bento">
      <Tile go={go} page="Components" title="Interactive 3D" detail="Drag the sculpture to see it from every angle.">
        <Sculpture item={design("PearlShell")} />
      </Tile>
      <Tile go={go} page="Backgrounds" title="Aurora Flow" detail="Move your pointer through the light.">
        <Surface renderer={renderer} defaults={aurora.defaults} height="100%" pixelRatio={1} />
      </Tile>
      <Tile go={go} page="Playground" title="Motion controls" detail="Adjust the pulse and hue in real time.">
        <div className="dial">
          <i style={{color: "hsl("+hue+" 85% 68%)", animationDuration: 2/speed+"s"}} />
          <div>
            <label>Speed<input type="range" min=".2" max="3" step=".1" value={speed} onChange={e => setSpeed(+e.target.value)} /></label>
            <label>Hue<input type="range" max="360" value={hue} onChange={e => setHue(+e.target.value)} /></label>
          </div>
        </div>
      </Tile>
      <Tile go={go} page="Hero Builder" title="Compose a landing page" detail="Click the preview to switch alignment.">
        <button className="mini-site" aria-label="Center hero text" aria-pressed={center} onClick={() => setCenter(!center)}>
          <span>Studio &nbsp; / &nbsp; 01</span><b>Shape the future.</b><span>Discover <ArrowRight /></span>
        </button>
      </Tile>
    </div>
  </section>;
}
