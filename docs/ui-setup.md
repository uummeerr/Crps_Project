# UI component setup

The project originally used JavaScript and custom CSS. It now supports TypeScript, Tailwind CSS v4, and the shadcn component directory and aliases. Existing JavaScript remains supported through `allowJs: true`; new components can use `.tsx`.

## Paths

| Purpose | Path |
| --- | --- |
| Application components | `src/components/` |
| Reusable UI components | `src/components/ui/` |
| Global styles and Tailwind imports | `src/app/globals.css` |
| Semantic UI colors | `src/app/ui-theme.css` |
| Component utilities | `src/lib/utils.ts` |
| shadcn CLI configuration | `components.json` |
| TypeScript and import aliases | `tsconfig.json` |

The existing `@/*` alias resolves to `src/*`. Therefore the requested `/components/ui` belongs at **`src/components/ui`**, imported as `@/components/ui/...`. Creating this directory keeps shared primitives separate from page sections and gives the shadcn CLI a consistent destination. A second root-level `components/ui` folder would not match this project's imports.

## DotMatrix

- Component: `src/components/ui/dot-matrix.tsx`
- Required companion CSS: `src/components/ui/dot-matrix-utils/DotMatrix.css`
- Standalone example: `src/components/ui/dot-matrix-demo.tsx`
- Live integration: `/doctor`

The provided component's props are retained. Its defaults now use blue-grey dots (`#b6c4d5`), an off-white background (`#fafbfc`), a 1px dot radius, 22px spacing, and 0.6 opacity. `fade={false}` disables the edge mask. The decorative layer is hidden from assistive technology and does not intercept clicks.

```tsx
import { DotMatrix } from "@/components/ui/dot-matrix";

export default function Example() {
  return (
    <section className="ui-light relative isolate min-h-screen bg-background">
      <DotMatrix className="absolute inset-0 -z-10" />
      <div>Your content</div>
    </section>
  );
}
```

## Setup commands for an unconfigured checkout

These steps have already been applied here; `npm install` restores the recorded dependencies.

1. Install TypeScript and its types:

   ```bash
   npm install -D typescript @types/node @types/react @types/react-dom
   ```

   Add `tsconfig.json` with `allowJs`, `moduleResolution: "bundler"`, `jsx: "react-jsx"`, and `paths: { "@/*": ["./src/*"] }`. Move the alias out of `jsconfig.json` and remove that superseded file. Next.js generates `next-env.d.ts` during development/build.

2. Install Tailwind CSS v4:

   ```bash
   npm install -D tailwindcss@^4 @tailwindcss/postcss@^4 postcss
   ```

   Configure `postcss.config.mjs`:

   ```js
   export default { plugins: { "@tailwindcss/postcss": {} } };
   ```

   Import Tailwind's theme and utilities at the top of `src/app/globals.css`:

   ```css
   @layer theme, base, components, utilities;
   @import "tailwindcss/theme.css" layer(theme);
   @import "tailwindcss/utilities.css" layer(utilities);
   @import "./ui-theme.css";
   ```

   This existing site keeps its custom base styles, so Tailwind Preflight is intentionally omitted. Legacy unlayered CSS takes precedence over utilities on the same element; use a dedicated wrapper when integrating utilities with existing page classes. Semantic classes such as `bg-background` are supplied by `ui-theme.css`; `ui-light` selects the light palette.

3. For a fresh project without `components.json`, initialize shadcn:

   ```bash
   npx shadcn@latest init
   ```

   Choose TypeScript, `src/app/globals.css` for global styles, `@/components` for components, `@/components/ui` for UI components, and `@/lib/utils` for utilities. This checkout is already configured manually, so it does not need initialization again. Add future components with:

   ```bash
   npx shadcn@latest add button
   ```

   The CLI installs dependencies needed by each added component. The `cn` helper is already installed and exported from `src/lib/utils.ts`; DotMatrix itself does not require a UI library or client-side JavaScript.

On Windows PowerShell with script execution disabled, use `npm.cmd` and `npx.cmd` instead of `npm` and `npx`.

## Validation

```bash
npm run build
npm run typecheck
```

Sources: [Tailwind's Next.js setup](https://tailwindcss.com/docs/installation/framework-guides/nextjs), [integrating Tailwind without Preflight](https://tailwindcss.com/docs/preflight#disabling-preflight), [shadcn manual setup](https://ui.shadcn.com/docs/installation/manual), and [shadcn CLI](https://ui.shadcn.com/docs/cli).
