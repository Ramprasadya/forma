import { Suspense, useState } from "react";
import { ArrowRight } from "lucide-react";
import { CopyButton } from "../components/CopyButton";
import { Card } from "../components/Card";
import { materials } from "../library/settings";
import type { Entry } from "../library/catalog";
import { Intro, Features, Live } from "./Showcase";
import { design } from "./design";
import "./home.css";

const featured = ["PrismKnot","IceCube","Bloom","GlassStack","GravitySphere","LiquidCore"].map(design);
const sample = design("PrismKnot");

function Playground() {
  const [options, set] = useState({...sample.defaults, autoRotate:true, material:"Iridescent"});
  const example = `import PrismKnot from "./PrismKnot"

export default function Hero() {
  return (
    <div style={{ height: 420 }}>
      <PrismKnot
        material="${options.material}"
        color="${options.color}"
        speed={${options.speed}}
        autoRotate
      />
    </div>
  )
}`;
  return <>
    <section>
      <h2>Try the playground</h2>
      <div className="sandbox">
        <div className="home-sample">
          <Suspense fallback={<img alt={sample.name} src={sample.image} />}>
            <Live item={sample} options={options} />
          </Suspense>
        </div>
        <div className="tuning">
          <strong>Prism Knot</strong>
          <label>Material
            <select value={options.material} onChange={e => set({...options,material:e.target.value})}>
              {materials.map(m => <option key={m}>{m}</option>)}
            </select>
          </label>
          <label>Color<input type="color" value={options.color} onChange={e => set({...options,color:e.target.value})} /></label>
          <label>Speed {options.speed.toFixed(1)}x
            <input type="range" min="0" max="3" step=".1" value={options.speed} onChange={e => set({...options,speed:+e.target.value})} />
          </label>
          <CopyButton text={() => sample.code(options)} label="Copy PrismKnot.tsx" />
        </div>
      </div>
    </section>
    <section className="integration">
      <div>
        <h2>How it works</h2>
        <ol>
          <li><strong>Browse</strong><p>Choose a design and try it in the browser.</p></li>
          <li><strong>Customize</strong><p>Adjust its finish, color and speed above.</p></li>
          <li><strong>Copy</strong><p>Save the component as PrismKnot.tsx beside Hero.tsx. Install three and @types/three, then use this example.</p></li>
        </ol>
      </div>
      <div className="home-snippet">
        <div>Hero.tsx <CopyButton text={() => example} label="Copy example" /></div>
        <pre>{example}</pre>
      </div>
    </section>
  </>;
}

type Props = {
  go: (page:string) => void;
  open: (item:Entry) => void;
  saved: string[];
  toggle: (id:string) => void;
  paused: boolean;
};

export default function Home({go, open, saved, toggle, paused}:Props) {
  const [active, activate] = useState("");
  return <div className="landing">
    <Intro go={go} />
    <Features go={go} />
    <section>
      <h2>Featured components</h2>
      <div className="grid">
        {featured.map(item => <Card key={item.id} item={item} saved={saved.includes(item.id)}
          toggle={() => toggle(item.id)} open={() => open(item)} paused={paused}
          active={!paused && active === item.id} activate={on => activate(on ? item.id : "")} />)}
      </div>
    </section>
    <Playground />
    <section className="closing">
      <h2>Find your next component.</h2>
      <div className="actions"><button className="primary" onClick={() => go("Components")}>Explore Components <ArrowRight /></button></div>
    </section>
    <footer>
      <b>Forma</b>
      {["Documentation","Playground","Hero Builder"].map(page => <button key={page} onClick={() => go(page)}>{page}</button>)}
      <a href="https://github.com/Ramprasadya/forma">GitHub</a>
    </footer>
  </div>;
}
