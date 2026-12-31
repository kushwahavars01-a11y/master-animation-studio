# 3D, WebGL, WebGPU, Shaders & Blender Reference

Covers: **`threejs-shaders-webgl`**, **`blender-3d-animation`**.

> **License Note**: `codesiddhant/3d-animator-lite` explicitly forbids redistribution/rewriting and is **excluded**. Nothing here is derived from it.

---

## 1. `threejs-shaders-webgl`
*Source focus: `CloudAI-X/threejs-skills`, `gokayfem/shader-skills`, `iart-ai/webgl-animation-skills`, `scrolltide/shaders-skill`.*

### Three.js r182–r188 Boilerplate (`THREE.Timer`, `PCFShadowMap`, Safe Disposal)
```ts
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap; // r182+: NOT PCFSoftShadowMap
renderer.toneMapping = THREE.AgXToneMapping;

const timer = new THREE.Timer(); // r183+: NOT THREE.Clock
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
const controls = new OrbitControls(camera, renderer.domElement);

// Handle context loss gracefully
renderer.domElement.addEventListener("webglcontextlost", (e) => e.preventDefault());

function animate(timestamp?: number) {
  if (document.hidden) return;
  timer.update(timestamp);
  const dt = Math.min(0.05, timer.getDelta());
  controls.update();
  renderer.render(scene, camera);
}
renderer.setAnimationLoop(animate);

// Explicit VRAM disposal on unmount
export function disposeScene() {
  renderer.setAnimationLoop(null);
  timer.dispose();
  controls.dispose();
  scene.traverse((obj) => {
    if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
    const mat = (obj as THREE.Mesh).material;
    if (mat) (Array.isArray(mat) ? mat : [mat]).forEach((m) => m.dispose());
  });
  renderer.dispose();
}
```

### WebGPU / TSL Particle Rule
- On WebGPU, `THREE.Points` renders at **`1px`** fixed size.
- Always use **instanced `Sprite` + `PointsNodeMaterial`** for sized particle fields under `WebGPURenderer`:

```ts
import * as THREE from "three/webgpu";
import { instancedBufferAttribute, float } from "three/tsl";

// Prefer instanced Sprite + PointsNodeMaterial on WebGPU (instead of THREE.Points)
const count = 4096;
const positionArray = new Float32Array(count * 3);
const positionAttr = new THREE.InstancedBufferAttribute(positionArray, 3);
const material = new THREE.PointsNodeMaterial({
  transparent: true,
  depthWrite: false,
  sizeAttenuation: true,
});
material.positionNode = instancedBufferAttribute(positionAttr);
material.sizeNode = float(0.06);

const sprites = new THREE.Sprite(material);
sprites.count = count; // instanced draw across all particles
sprites.frustumCulled = false; // Sprite bounds only cover one quad at origin!
scene.add(sprites);
```

- Batch repeated meshes with `InstancedMesh` / `BatchedMesh`; optimize GLTF assets via `@gltf-transform`.

### GLSL Deterministic Integer-Cell Hash (Reject Sine Hashes!)
```glsl
// GOOD: Cross-GPU deterministic integer-cell hash (no fract(sin(dot(...))))
uint ihash(uvec2 p) {
  p = 1103515245u * ((p >> 1u) ^ p.yx);
  uint h = 1103515245u * (p.x ^ (p.y >> 3u));
  return h ^ (h >> 16u);
}

float valueNoise(vec2 x) {
  vec2 i = floor(x);
  vec2 f = fract(x);
  vec2 u = f * f * (3.0 - 2.0 * f);
  uvec2 ui = uvec2(ivec2(i) + ivec2(1024));
  float a = float(ihash(ui)) / 4294967295.0;
  float b = float(ihash(ui + uvec2(1u, 0u))) / 4294967295.0;
  float c = float(ihash(ui + uvec2(0u, 1u))) / 4294967295.0;
  float d = float(ihash(ui + uvec2(1u, 1u))) / 4294967295.0;
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

// Seamless periodic orbit domain (exact loop every u_period seconds)
vec2 periodicOffset(float u_time, float u_period, float radius) {
  float phase = 6.28318530718 * fract(u_time / u_period);
  return vec2(cos(phase), sin(phase)) * radius;
}

// 2D finite-difference curl velocity from scalar potential field
vec2 curlNoise2D(vec2 p) {
  const float e = 0.01;
  float dy = valueNoise(p + vec2(0.0, e)) - valueNoise(p - vec2(0.0, e));
  float dx = valueNoise(p + vec2(e, 0.0)) - valueNoise(p - vec2(e, 0.0));
  return vec2(dy, -dx) / (2.0 * e);
}
```

### Shader Compilation & Loop Checklist
- Always verify `gl.getShaderParameter(shader, gl.COMPILE_STATUS)` and `gl.getProgramParameter(prog, gl.LINK_STATUS)`; fall back to a clean CSS gradient if WebGL2 fails.
- **Reduced motion**: stop continuous loops when `prefers-reduced-motion: reduce` matches and render a single clean static frame.

---

## 2. `blender-3d-animation`
*Source focus: `remi-kailli/blender-procedural-animation-skill`, `EL4CTEO/blender-skills`, `mromidev/claude-blender-skills`, `RobLe3/cc-blender-skill`.*

### Blender 5.x Layered Action `channelbags` Recipe
```python
import bpy

# Blender 5.x: legacy action.fcurves is REMOVED — use layered Actions + channelbags
def ensure_fcurve(obj: bpy.types.Object, data_path: str, array_index: int = 0):
    ad = obj.animation_data_create()
    if ad.action is None:
        ad.action = bpy.data.actions.new(name=f"{obj.name}_Action")
    action = ad.action
    if not action.layers:
        action.layers.new(name="Layer")
    layer = action.layers[0]
    if not layer.strips:
        layer.strips.new(type="KEYFRAME")
    strip = layer.strips[0]
    slot = ad.action_slot or action.slots.new(id_type="OBJECT", name=obj.name)
    ad.action_slot = slot
    bag = strip.channelbag(slot, ensure=True)
    return bag.fcurves.find(data_path, index=array_index) or bag.fcurves.new(data_path, index=array_index)

# Render engine & particle emitter hygiene
bpy.context.scene.render.engine = "BLENDER_EEVEE"  # <=4.1 and >=5.0
# Hide emitter mesh from final renders:
# emitter_obj.show_instancer_for_render = False
```

- **Export safety**: **Never** enable `bake_space_transform=True` on rigged hierarchies (corrupts bone axes).
- **Rigging & 12 principles**: Block golden poses first, inspect arcs/follow-through/anticipation in spline tangents, and check silhouettes against the camera.

### 7-Gate Blender QA Table
| Gate | Check | Pass Condition |
|---|---|---|
| **B1** | API Compatibility | Layered Action `channelbags` used; zero `action.fcurves`; `'BLENDER_EEVEE'` valid |
| **B2** | Rig & Export Hygiene | Clean rest pose; `bake_space_transform=False` on rigged exports |
| **B3** | Contact Audit | Feet/props grounded accurately; zero floating or interpenetration |
| **B4** | Silhouette & Golden Poses | Action reads clearly in flat-shaded silhouette from hero camera |
| **B5** | Camera BBox Framing | Subject bounding box fits inside safe frame margins with headroom |
| **B6** | Lighting Ratio & Exposure | Distinct key/fill/rim separation; highlights not blown out |
| **B7** | Emitter & Output Hygiene | `show_instancer_for_render = False` on particle emitters; verified output codec/fps |
