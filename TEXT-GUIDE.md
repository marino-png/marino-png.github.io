# Editing the text in Portfolio.dc.html

The page is one file with two parts:

- **Template** (top half, inside `<x-dc>...</x-dc>`) — the HTML/CSS layout.
  Anything written here as plain text shows up exactly as typed.
- **Logic** (bottom half, inside `<script data-dc-script>`) — a JS class
  that supplies the data the template fills in via `{{ name }}` placeholders.

Since this copy runs standalone (no Claude Design editor attached), the
`data-props` JSON near the top of the `<script>` tag is just metadata and
is **not** read at runtime — ignore it. Edit the `??` fallback values in
`renderVals()` instead; those are what actually render.

Open `Portfolio.dc.html` in any text editor and use these landmarks:

## 1. Header bar
Line ~45: `<span ...>marino_systems</span>` and the `// robotics_eng` tag
right after it — plain text, edit directly.

## 2. Hero section (the big H1)
- **Name**: line ~348, `name: this.props.name ?? 'Marino Calcagni'` —
  change the string after `??`.
- **Typed subtitle** (the line that types itself out under the name):
  line ~310, `const full = this.props.subtitle ?? '...';` — change the string.
- **Location / status badges**: lines ~69–71, `LONDON, UK` and
  `open to collab` — plain text in the template.

## 3. About section
- Section title `// about.txt` — line ~128, plain text.
- Paragraph — lines ~131–135, plain text, edit freely.
- Skill columns — line ~303, the `skills` array:
  ```js
  skills = [
    { head:'robotics', items:['ROS2 / ROS', 'Motion Planning', ...] },
    ...
  ];
  ```
  `head` is the column title, `items` is the bullet list. Add/remove
  entries or whole `{ head, items }` objects freely — the layout adapts.

## 4. Projects section
Line ~261, the `PROJECTS` array — one object per project card:
```js
{ id:'hexapod', idx:'01', title:'HEXAPOD-VII', sub:'Terrain-adaptive six-legged walker',
  tags:'ROS2 · GAIT · SLAM', year:'2025', role:'Lead Robotics Engineer',
  stack:['ROS2','C++','Gazebo','IMU Fusion','MPC'],
  desc:'... shown on the detail page ...',
  highlights:['bullet 1','bullet 2', ...] }
```
- `title`/`sub`/`tags`/`year` show in the list row.
- `role`/`year`/`stack` show in the detail page's right-hand sidebar.
- `desc` is the long paragraph on the detail page (`\n\n` = blank line).
- `highlights` are the "build_log" bullet points.
- `id` must stay unique and lowercase/no-spaces — it's used as a key.
- Reorder, add, or delete whole project objects; `idx` is just a display
  label, it doesn't have to be sequential.

Footer line ~174 (`— EOF — © {{ name }} ...`) pulls from `name` automatically.

## 5. Page-transition (CRT flicker) animation
This doesn't contain text, but if you want to tweak its color or timing:
line ~22, the `crtOn` keyframes, and line ~251 where the flicker overlay's
`rgba(28,113,216,...)` is set. It already follows the same accent color.

## 6. Accent color
One line controls it everywhere: line ~347,
`accent: this.props.accent ?? '#1c71d8'`. Change the hex and every
accent-colored element (links, glow, progress bars, numerals) updates —
no need to hunt through the rest of the file.

## Workflow
1. Edit the file, save.
2. Refresh the browser tab at `http://localhost:8765/Portfolio.dc.html`
   (the static server just serves whatever's on disk — no rebuild step).
