# Forma

Browse and copy standalone 3D React components. The gallery uses Vite, React, TypeScript and Three.js. No backend or external model hosting is needed.

## Local development

Use Node 24+ and npm. Run `npm ci`, then `npm run dev`. Press / to search. Bookmarks use local storage.

- `npm run lint` checks the codebase.
- `npm test` assembles each TSX export and compiles it separately from the gallery.
- `npm run build` type-checks the application and builds dist.
- `npm run thumbnails` regenerates PNG previews without a GPU.

## Reuse a design

Install three and @types/three in your React TypeScript app. Download a TSX file or use Copy code. Save it under the name shown in the inspector. Give the parent an explicit height.

```tsx
import PrismKnot from './PrismKnot'

export default function Hero() {
  return <div style={{ height: 400 }}><PrismKnot spin={false} /></div>
}
```

The component uses WebGL 2. Orbit controls support dragging. Automatic rotation respects reduced motion. Edit the nine hex stops in palette to customize the material.

## Add a design

1. Duplicate src/designs/Bloom.ts under a unique PascalCase name. Export palette and build. Keep imports on single lines and use only Three.js packages.
2. Register the name, category and finish in src/library/catalog.ts. The ID must match the filename.
3. Run the thumbnail generator, tests, lint and build. Commit the design, registration and generated preview together.

## Structure

- src/components contains gallery cards, clipboard controls, the inspector and the lazy live preview.
- src/library/model.ts shares geometry normalization and shading with scripts/previews.mjs.
- src/library/Viewport.tsx owns the canvas, controls and resource disposal.
- src/library/assemble.ts combines the design, model and viewport into a portable client component.
- public/previews contains the static gallery renders.
