# Web, Mobile & Vector Motion Reference

Covers: **`animation-principles`**, **`gsap-web-animation`**, **`mobile-motion-reanimated`**, **`svg-lottie-rive-motion`**.

Ready-to-drop starter files:
- CSS tokens & literal-bezier keyframes: [motion-tokens.css](../assets/motion-tokens.css)
- TS spring solver & Vector Law helper: [easing.ts](../assets/easing.ts)

---

## 1. `animation-principles`
*Source focus: `LottieFiles/motion-design-skill`, `kylezantos/design-motion-principles`, `Tejashmakwana/motionmaxxing`, `emilkowalski/skills`.*

### Motion Personalities
| Personality | Stiffness (`k`) | Damping (`c`) | Feel / Use Case |
|---|---:|---:|---|
| *Fluid Organic* | `220` | `20` | Gentle overshoot, expressive product/creative UI |
| *Snappy Editorial* | `380` | `30` | Crisp settle, publishing/SaaS workflows |
| *Kinetic Bold* | `460` | `14` | Playful bounce, launch reels & micro-celebrations |
| *Minimal Precision* | `290` | `34` | Overdamped zero-bounce, financial/data tools |

### Duration Scale & Curves
- Micro feedback (hover, press, focus, chip toggle): `120–160ms`.
- UI state (tab pill, drawer, modal, popover): `220–320ms`.
- Macro choreography (page/step transition, hero reveal): `380–560ms`.
- Default enter: `cubic-bezier(0.16, 1, 0.3, 1)` (expo-out).
- Tight exit: `cubic-bezier(0.76, 0, 0.24, 1)` (always faster than enter).

### Momentum & Gesture Safety
- Clamp drag velocity and apply rubberband resistance past bounds (`overshoot = delta / (1 + Math.abs(delta) * 0.015)`).
- Always handle **`pointercancel`** alongside `pointerup` so mobile vertical scrolling never freezes stale drag state.
- Set `touch-action: pan-y` on horizontal swipe containers.

### CLS Audit & 6-Mode Motion Refactor
1. **Audit Layout-Thrashing Properties**: Replace `top/left/width/height/margin` animations with `transform`, `opacity`, or `clip-path`.
2. **Reserve Dynamic Slots**: Give inline error messages `min-height`, counters `tabular-nums`, and media explicit `aspect-ratio`.
3. **Unify Curves & Durations**: Collapse ad-hoc timings into the shared tokens in [motion-tokens.css](../assets/motion-tokens.css).
4. **Update DOM In-Place**: For live sliders/charts, mutate existing element widths/transforms rather than rewriting `innerHTML` per tick (otherwise CSS transitions never interpolate).
5. **Cut Idle/Slop Motion**: Remove purposeless pulsing dots, floating hero cards, or staggered body paragraphs that slow reading.
6. **Enforce Reduced-Motion Parity**: Gate motion in **both** CSS (`@media (prefers-reduced-motion: reduce)`) and JS (`matchMedia` checked inside every `requestAnimationFrame` loop).

---

## 2. `gsap-web-animation`
*Source focus: `greensock/gsap-skills`, `199-biotechnologies/motion-dev-animations-skill`, `nateherkai/scroll-craft`, `oil-oil/oil-motion`, `Jakubantalik/transitions.dev`.*

- **All GSAP plugins are free** (`ScrollTrigger`, `Flip`, `SplitText`, `DrawSVGPlugin`, `MorphSVGPlugin`).
- **Always scope React timelines with `useGSAP()` + `gsap.matchMedia()`**:

```tsx
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger);

export function FeatureReveal() {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add(
      { isDesktop: "(min-width: 768px)", reduce: "(prefers-reduced-motion: reduce)" },
      (ctx) => {
        const { reduce } = ctx.conditions!;
        if (reduce) {
          gsap.set(".reveal-item", { opacity: 1, y: 0 });
          return;
        }
        gsap.from(".reveal-item", {
          opacity: 0,
          y: 20,
          duration: 0.45,
          ease: "power3.out",
          stagger: 0.06,
          scrollTrigger: { trigger: scope.current, start: "top 80%", once: true },
        });
      },
    );
    return () => mm.revert();
  }, { scope });

  return <section ref={scope}>{/* .reveal-item nodes */}</section>;
}
```

- **Radix / Dialog Exit Fix**: Keep Radix portals mounted until exit transition completes (`forceMount` + Motion.dev `AnimatePresence` or controlled `open` + `onAnimationEnd`), preventing instant pop-out on close:
```tsx
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "motion/react";

export function AnimatedDialog({ open, onOpenChange, children }: {
  open: boolean; onOpenChange: (v: boolean) => void; children: React.ReactNode;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            </Dialog.Overlay>
            <Dialog.Content asChild forceMount>
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97, y: 8 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              >{children}</motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
```
- **Flip Pattern**: Capture state with `Flip.getState(items)`, update DOM/classes, then `Flip.from(state, { duration: 0.35, ease: "power3.out", absolute: true })`.
- **Scroll-Craft Rule**: Tie scroll timelines to visual storytelling beats; never hijack native scrolling velocity on long-form pages or mobile.

---

## 3. `mobile-motion-reanimated`
*Source focus: `emilkowalski/skills`, `software-mansion-labs/skills`.*

- **Reanimated 4 Mandatory Fix**: `runOnJS` is **removed**. Always use `scheduleOnRN` from `react-native-worklets`:

```tsx
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import * as Haptics from "expo-haptics";

export function SnapCard({ onCommit }: { onCommit: () => void }) {
  const x = useSharedValue(0);

  const pan = Gesture.Pan()
    .onUpdate((e) => { x.value = e.translationX; })
    .onEnd(() => {
      if (Math.abs(x.value) > 120) {
        scheduleOnRN(Haptics.impactAsync, Haptics.ImpactFeedbackStyle.Medium);
        scheduleOnRN(onCommit);
      }
      x.value = withSpring(0, { stiffness: 320, damping: 28 });
    });

  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }],
  }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={style} />
    </GestureDetector>
  );
}
```

- Keep worklets UI-thread pure; never call React `setState` directly per frame.
- Use **React Native Skia** for shaders, blurs, and custom vector canvases.
- Always benchmark 120fps gesture pacing in a **release build** (debug builds hide real JS/UI contention).

---

## 4. `svg-lottie-rive-motion`
*Source focus: `diffusionstudio/lottie`, `nolangz/pixel2motion`, `JDhruv14/line-art-animation`, `lcspaiva87/claude-svg-animation-skill`, `BowTiedSwan/rive-skills`, `uianimation/rive-skill`.*

### Chromium Literal-Bezier Rule (Critical)
```css
/* BAD — silently drops to linear in Chromium! */
@keyframes badDraw { to { stroke-dashoffset: 0; animation-timing-function: var(--ease-out-expo); } }

/* GOOD — literal cubic-bezier on `from` (applies to the segment starting at 0%) */
@keyframes goodDraw {
  from { stroke-dashoffset: var(--len, 100); animation-timing-function: cubic-bezier(0.16, 1, 0.3, 1); }
  to   { stroke-dashoffset: 0; }
}
```

### Safe SVG / Lottie JSON Checklist
- Strip `<script>`, `on*` event attributes, external `href` URLs, and untrusted `foreignObject` nodes when importing or generating SVG assets.
- Measure real path lengths via `path.getTotalLength()` before assigning `stroke-dasharray` / `stroke-dashoffset`.
- For **Skottie / Lottie**: bake complex expressions to keyframes, verify shape-layer bounds, and avoid bloated base64 raster embeds.
- For **Rive**: drive interactive controls through **View Models** / state-machine inputs; keep Luau scripts minimal, deterministic, and decoupled from app state:
```tsx
// Drive Rive UI via View Model properties / state-machine inputs
const vm = riveInstance.defaultViewModel();
const vmi = vm?.instanceByIndex(0);
if (vmi) {
  vmi.boolean("isActive").value = true;
  vmi.number("progress").value = 0.72;
  riveInstance.bindViewModelInstance(vmi);
}
```
