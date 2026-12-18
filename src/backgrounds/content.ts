import type { Backdrop } from "./registry";
export const modes = [
  "Background only",
  "Hero section",
  "Portfolio",
  "SaaS landing page",
  "Custom content",
];
const templates = [
  ["", "", "", ""],
  ["Make it yours.", "A new canvas for your next idea.", "Get started", ""],
  [
    "Alex Morgan",
    "Independent designer and creative developer.",
    "See my work",
    "Contact me",
  ],
  [
    "Build better together.",
    "Bring projects, people and decisions into one place.",
    "Start for free",
    "Watch demo",
  ],
  ["Your headline", "Add your own message here.", "Explore", ""],
];
export function template(mode: string) {
  const [heading, description, primary, secondary] =
    templates[modes.indexOf(mode)];
  return {
    mode,
    heading,
    description,
    primary,
    secondary,
    align: mode === "Portfolio" ? "left" : "center",
  };
}
export type Content = ReturnType<typeof template>;
export function example(item: Backdrop, c: Content) {
  const jsx = (s: string) => "{" + JSON.stringify(s) + "}";
  return `import ${item.id} from "./${item.id}";

export default function Hero(){
 return <${item.id}>${
   c.mode === modes[0]
     ? ""
     : `
   <div style={{height:"100%", display:"grid", alignContent:"center", textAlign:"${c.align}", padding:"5%"}}>
     <h1>${jsx(c.heading)}</h1>
     <p>${jsx(c.description)}</p>
     <div>${[c.primary, c.secondary]
       .filter(Boolean)
       .map((s) => "<button>" + jsx(s) + "</button>")
       .join(" ")}</div>
   </div>`
 }
 </${item.id}>
}`;
}
