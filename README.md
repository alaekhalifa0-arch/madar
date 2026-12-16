# MADAR homepage – setup
1. `npx create-next-app@latest madar --ts --tailwind --app --no-src-dir --import-alias "@/*"`
2. `cd madar && npm i three @react-three/fiber @react-three/drei @react-three/postprocessing && npm i -D @types/three`
3. Copy this folder's `app/`, `components/`, `lib/`, `public/` over the project (overwrite).
4. Textures (free, 2k): download from solarsystemscope.com/textures (check licence, CC BY 4.0 needs credit) into `public/textures/`:
   2k_sun.jpg 2k_mercury.jpg 2k_venus_surface.jpg 2k_earth_daymap.jpg 2k_mars.jpg 2k_jupiter.jpg 2k_saturn.jpg 2k_saturn_ring_alpha.png 2k_uranus.jpg 2k_neptune.jpg
5. SOUND: put your file at `public/audio/ambient.mp3` (or change `SRC` in `components/AmbientSound.tsx`).
6. `npm run dev`
Videos are in `public/video/` (solar, saturn, blackhole). Images in `public/img/` are for use as hero/poster art.
