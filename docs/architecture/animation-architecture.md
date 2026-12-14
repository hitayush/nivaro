# Animation Architecture — Nivaro

**Status:** Architecture Specification (Pre-Implementation)  
**Libraries:**
- **Lenis** (`lenis` / `lenis/react`) — Smooth scrolling for marketing & storytelling surfaces
- **Motion / Framer Motion** (`motion/react` & `motion/react-m`) — Declarative UI transitions, micro-interactions, and shared RAF loop

---

## 1. Library Responsibilities

| Library | Responsibility | Scope |
| :--- | :--- | :--- |
| **Lenis (`lenis/react`)** | Smooth wheel-driven page scrolling, anchor scrolling, and scroll-progress synchronization for editorial/marketing pages. | **Marketing route group only** (`app/(marketing)/`). |
| **Motion (`motion/react-m`)** | Component mount/unmount transitions (`AnimatePresence`), micro-interactions, onboarding step transitions, sidebar/drawer motion, and chart/card reveals. | **Global** (lightweight `LazyMotion` + `domAnimation` + `MotionConfig`). |
| **Native Browser Scroll** | Standard OS scroll physics for high-density productivity UIs, tables, modals, and forms. | **Dashboard, Auth, and Onboarding routes** (`app/(dashboard)/`, `app/(auth)/`). |

---

## 2. Next.js App Router Integration Strategy

### 2.1 Route-Group Scoping
Do **not** mount Lenis in the root `app/layout.tsx`. Separate scroll behavior using Next.js App Router route groups:

- `app/layout.tsx` (Server Component): Mounts the global `<MotionProvider>` (`'use client'`) containing `LazyMotion` (`domAnimation`, `strict`) and `MotionConfig` (`reducedMotion="user"`).
- `app/(marketing)/layout.tsx` (Server Component): Mounts `<MarketingSmoothScroll>` (`'use client'`) + imports `lenis/dist/lenis.css`.
- `app/(dashboard)/layout.tsx` & `app/(auth)/layout.tsx`: Native scrolling only; zero Lenis listeners or CSS overrides.

### 2.2 Shared RAF Loop (Preventing Lenis ↔ Motion Conflicts)
Running two independent `requestAnimationFrame` loops causes frame jitter and layout thrashing when Motion's `useScroll` / `useTransform` reads scroll position.

- Configure `ReactLenis` with `options={{ autoRaf: false, lerp: 0.1, smoothWheel: true }}`.
- Drive `lenisRef.current?.lenis?.raf(timestamp)` inside Motion's `frame.update(update, true)` and clean up via `cancelFrame(update)`.
- Motion's `useScroll` and `useTransform` hooks then read synchronized scroll coordinates on the exact same frame tick.

### 2.3 Nested Scroll & Overlay Protection
- Import `lenis/dist/lenis.css` in the marketing layout so `html.lenis` and `.lenis.lenis-smooth` enforce `scroll-behavior: auto !important` (preventing CSS `scroll-behavior: smooth` from fighting Lenis).
- Mark any independently scrollable container inside marketing routes (modals, drawers, dropdowns, code previews) with `data-lenis-prevent` so Lenis ignores wheel/touch events inside them and prevents scroll chaining.
- Call `lenis.stop()` / `lenis.start()` (or rely on `.lenis-stopped` when body scroll is locked) when full-screen marketing modals open.

---

## 3. Lenis Strategy (Where Enabled vs. Untouched)

### Enabled (Marketing & Storytelling)
- Marketing landing page (`/`)
- Long-form product & feature storytelling pages
- Pricing and comparison pages with section-to-section anchor navigation

### Strictly Prohibited (Native Scroll Only)
- **Analytics dashboards:** Multi-pane layouts, sticky toolbars, and KPI grids need instant, predictable native scroll.
- **Data tables:** Horizontal/vertical `overflow-x-auto` tables must never be intercepted by smooth-scroll wheel listeners.
- **Nested scroll containers:** Scrollable sidebars, filter panels, and audit logs.
- **Modals & drawers:** Dialog bodies must scroll natively.
- **Touch devices:** Keep `smoothTouch` disabled (default `false`) so mobile/tablet users retain native OS momentum and accessibility gestures.

---

## 4. Framer Motion Patterns by UI Surface

All patterns align with [DESIGN.md](../../DESIGN.md) timing tokens (`120ms`, `180ms`, `260ms`) and easing (`cubic-bezier(0.16, 1, 0.3, 1)`).

| UI Surface | Recommended Pattern | Timing & Properties |
| :--- | :--- | :--- |
| **Page Transitions** | Subtle opacity cross-fade in `template.tsx` (dashboard/onboarding); avoid blocking route navigation with long exit animations. | `150ms`, `opacity: 0 → 1` (no large `y` shifts on data-heavy pages). |
| **Sidebar Interactions** | Width/collapse or mobile drawer slide via `AnimatePresence`; active nav pill highlight using shared `layoutId="sidebar-active"`. | `180ms`–`220ms`, `transform` / `opacity` / `layoutId`. |
| **Dropdowns & Popovers** | `AnimatePresence` + origin-aware micro-scale (`0.97 → 1`) + `opacity` + `4px` vertical offset. | `120ms`–`150ms` enter, `100ms` exit. |
| **Dialogs & Drawers** | Backdrop `opacity` (`0 → 1`) + dialog surface `scale(0.98 → 1)` + `opacity` (or `translateX` for slide-over drawers). | `220ms`–`260ms` enter, `160ms` exit. |
| **Dashboard Cards** | Subtle initial mount reveal (`opacity: 0, y: 6 → opacity: 1, y: 0`) with max `30ms` stagger capped at the first 4 KPI cards—no stagger on below-fold cards. | `180ms`, `opacity` + `transform`. |
| **Chart Entrances** | Container fades in smoothly (`180ms`) while Recharts handles crisp line/bar draw (`isAnimationActive` disabled when `reducedMotion` is active). | `180ms` container; ≤ `400ms` Recharts draw. |
| **Loading States** | Lightweight CSS/opacity pulse on skeleton placeholders matching final card geometry; smooth `150ms` opacity swap when data resolves. | `1.5s` gentle opacity loop (`0.5 ↔ 1`). |
| **Onboarding Transitions** | Horizontal step slide (`x: ±16px` + `opacity`) inside `AnimatePresence mode="wait"` for Meta OAuth → Page Selection → Audit Launch. | `220ms`, `cubic-bezier(0.16, 1, 0.3, 1)`. |
| **Hover & Tap Interactions** | Subtle `scale(0.98)` on button press (`whileTap`); `150ms` border/shadow CSS transition on interactive cards. Never bounce. | `120ms` tap, `150ms` hover. |

---

## 5. Component Boundaries (Server vs. Client)

Keep React Server Components (RSC) as the default and push `'use client'` to thin leaf boundaries:

- **Server Components (default):** Pages, layouts, data-fetching wrappers, static marketing sections, and table shells.
- **Client Providers (thin wrappers):**
  - `MotionProvider` (`'use client'`): Wraps `LazyMotion` + `MotionConfig`.
  - `MarketingSmoothScroll` (`'use client'`): Wraps `ReactLenis` + `frame.update` sync + reduced-motion check.
- **Client Animated Leaves:** Small reusable primitives (e.g., `FadeIn`, `AnimatedModal`, `StepTransition`) imported into Server pages using `m.*` from `motion/react-m`.

---

## 6. Performance Considerations

- **Bundle Optimization:** Use `LazyMotion` with `features={domAnimation}` and `strict` mode, importing `m` from `motion/react-m` (avoids shipping the full `motion` bundle and drag/3D features until needed).
- **Compositor-Only Animations:** Animate **only** `transform` (`translate`, `scale`) and `opacity`. Never animate `width`, `height`, `top`, `left`, `margin`, or `padding` on large containers.
- **No Layout-Shift Staggers:** Keep initial `y` offsets small (`6px–12px`) and never delay interactive controls behind long `staggerChildren` chains.
- **Zero Per-Frame React State:** Never store scroll progress in `useState`; pass `MotionValue`s (`useScroll` + `useTransform`) directly to `m.div` `style` props.

---

## 7. Accessibility & Reduced-Motion Behavior

- **Motion (`MotionConfig reducedMotion="user"`):** Automatically respects OS "Reduce Motion" settings by snapping geometric transforms (`x`, `y`, `scale`, `rotate`) immediately while preserving safe `opacity` fades.
- **Lenis Reduced-Motion Guard:** Check `window.matchMedia('(prefers-reduced-motion: reduce)')` inside `MarketingSmoothScroll` (and subscribe to media query changes). When `matches === true`, **do not initialize Lenis**—render children with native instant scroll.
- **Recharts Accessibility:** Read `useReducedMotion()` from `motion/react` and set `isAnimationActive={!shouldReduceMotion}` on chart series.
- **Keyboard & Focus Safety:** Ensure `Tab` focus scrolling and skip-links are never intercepted or delayed by smooth-scroll overrides.

---

## 8. Recommended Conventions

- **Centralized Motion Tokens:** Define shared `TRANSITION` and `EASE` constants (matching `DESIGN.md`) in a single `src/lib/motion.ts` module rather than scattering magic numbers across components.
- **Prefer CSS for Simple Hover/Focus:** Use Tailwind CSS transitions (`transition-colors duration-150`) for button hover, input focus rings, and card border shifts; reserve Motion for mount/unmount (`AnimatePresence`), `layoutId`, scroll-linked effects, and multi-step flows.
