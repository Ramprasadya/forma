# Forma

An interactive library of 22 procedural Three.js designs and 15 animated backgrounds. The gallery shows lightweight posters, with one on-demand WebGL preview. Open a design for the full editor. Bookmarks stay on this device. Share links encode the editor settings in the URL fragment.

## Develop

Use Node 24+ with npm. Run npm ci and npm run dev. The Vite plugin uses Node's TypeScript stripping API for JavaScript source exports.

- npm run build checks TypeScript and creates the production site.
- npm run lint checks the codebase.
- npm test exercises transforms and compiles all framework and language exports.
- npm run thumbnails regenerates the static posters.
- npm run library creates a local tarball with React components and declarations. No publication is required.

## Use a component

Install three and the matching @types/three in a React TypeScript project. Either download a component from the Code tab or install the generated tarball with npm install ./forma-3d-components-0.3.0.tgz.

```tsx
import { PrismKnot } from 'forma-3d-components'

export default function Hero() {
  return <div style={{height: 420}}>
    <PrismKnot color="#8b5cf6" material="Iridescent" animation="Liquid"
      speed={0.5} interactive autoRotate enableDrag floatIntensity={0.12}
      background="transparent" />
  </div>
}
```

React and Next.js exports use client components. The Fiber option creates its own Canvas with manual rendering. Vanilla exports mount on a sized DOM node and return update, reset, snapshot and dispose methods. Dispose on unmount. The playground lists the dependencies and an example for each target. The canvas requires WebGL 2. Provide a static image fallback for unsupported devices in your own app.

## Backgrounds

Open /#backgrounds to browse 16:9 previews. Turn on Hero preview for sample copy or open Customize to edit the content. Copy code exports a React client wrapper with the current defaults. Copy the example separately to include your own headline and buttons. The wrapper only needs React when copied as a standalone file.

```tsx
import { AuroraFlow } from "forma-3d-components"

export default function Landing() {
  return <AuroraFlow speed={0.5} intensity={0.8} height="80svh"
    colors={["#BEF264","#06B6D4","#8B5CF6"]}>
    <a href="/start">Get started</a>
  </AuroraFlow>
}
```

Backgrounds use Canvas 2D or WebGL shaders. The rendering layer ignores pointer events and listens on the wrapper for passive movement. Reduced motion and disabled mobile animation produce a still frame. Hidden tabs and offscreen surfaces stop scheduling frames. A CSS gradient remains when rendering is unavailable. Parent height requires a parent with a defined height.

Add a renderer in src/backgrounds/effects and register it in src/backgrounds/registry.ts. Use the paint or shader helper and keep rendering code self-contained for portable exports.

## Scene tools and CLI

Open #playground or #hero-builder. Stack up to five backgrounds from bottom to top, configure each layer, and preview a complete scene. The standalone TSX option includes renderers. JSX, Next.js and Tailwind variants import from the local package. Share links contain your configuration in the URL fragment. Preview links are inert in the editor.

Build the package with npm run library. After installing the tarball in your application, run npx forma list or npx forma add PrismKnot. The CLI copies a standalone .tsx file into src/components/forma by default and refuses to overwrite existing files. Three.js designs require three and @types/three. The background wrappers and UI effects use React alone.

The Performance panel reports render rates by canvas. Three.js values come from renderer.info. Generated source sizes are UTF-8 byte counts before bundling. The device controls resize the preview without emulating touch hardware.

## Editor and rendering

- Drag to orbit. Double-click resets time and camera. Scroll mode tracks document progress in the destination page. Reduced motion suppresses autoplay.
- Studio uses a generated reflection texture. Physical finishes use a procedural room environment. Glow is a CSS effect. PNG captures the transparent WebGL frame without CSS effects. GLB exports a static approximation using a standard material. Shader deformations, particles and motion remain in the code exports.
- Geometry settings apply to parts. Spacing and part count have limited effect on single-mesh designs. Changing segment detail rebuilds the scene.
- The original posters are offline renders, so changing a finish affects the editor and its exports only.

## Architecture

- src/designs contains procedural builders. Each exports a nine-stop palette and build function. Register new designs in src/library/catalog.ts and give them a signature in settings.ts and motion.ts.
- src/library/model.ts handles framing and offline shading. engine.ts manages the renderer, interaction, materials, instancing and cleanup.
- src/library/assemble.ts combines source modules into portable exports. Keep local imports relative and external imports limited to documented dependencies.
- src/components contains the gallery and playground controls. src/editor.css contains the responsive workspace layout.
- scripts contains geometry tests, export validation, thumbnail generation and package assembly.
