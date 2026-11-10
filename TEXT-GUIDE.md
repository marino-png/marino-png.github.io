# Editing the site

The site is a fake terminal built from four small files. No build step, no
dependencies: what is on disk is what gets served.

| File | What it is | Edit it when |
|---|---|---|
| `content.js` | **All the text**: about, skills, contact, projects | you want to change words, add a project, add a link |
| `index.html` | The page shell: title, welcome block, name banner, command buttons | you want to change the name, subtitle, status line or buttons |
| `style.css` | Colours, layout, themes | you want to change how it looks |
| `terminal.js` | The commands and behaviour | you want to add or change a command |

`support.js` is left over from the old site and is no longer loaded.

## Preview

```
cd ~/website
python3 -m http.server 8000
```

Open http://localhost:8000 and hard-refresh (Ctrl+Shift+R) after each edit.
The boot animation plays once per browser tab; open a new tab to see it again.

## Changing text (`content.js`)

- `ABOUT`: the paragraph printed by `about`.
- `SKILLS`: one `{ head, items }` object per column. Add or remove freely.
- `CONTACT`: one `{ text, href }` per link. `text` is shown, `href` is the target.
- `PROJECTS`: one object per project, in display order:
  - `title`, `sub`, `tags`, `year`: the row in the `projects` list.
  - `role`, `stack`, `desc`, `highlights`: the project page.
  - `images`: file paths inside `images/`. Leave as `[]` for none.
  - `id`: lowercase, no spaces. Used by `open <id>` and in links (`#open/<id>`).
  - `idx`: the display label ("01"). The number used by `projects <n>` is
    simply the position in the list.

Inside `'single quotes'` write an apostrophe as `\'` (e.g. `'King\'s'`).

## Welcome block and banner (`index.html`)

- Name, subtitle and status line are plain text in the `welcome` section.
- The `<title>` and `<meta name="description">` at the top are what search
  engines and browser tabs show.
- The MARINO banner is static text inside `<pre>`. To regenerate it:
  `npx figlet-cli -f "ANSI Shadow" MARINO` and paste the result. If the new
  banner has a different width, update the `3.2cqi` number in `style.css`
  to roughly 160 divided by the number of characters per line (160 / 49 ≈ 3.2).

## Adding a command button

In `index.html`, inside `<nav class="cmdbar">`, add
`<button data-cmd="about">about</button>`. Anything with a `data-cmd`
attribute runs that command when clicked.

## Adding a command (`terminal.js`)

Add an entry to the `commands` object:

```js
hello: {
  about: 'say hello',            // shown by `help`
  run(args) { print('hello!'); } // args = words typed after the command
},
```

It automatically appears in `help` and in tab completion. Always pass text
through `esc()` before giving it to `print()`.

## Colours and themes (`style.css`)

The variables at the top (`--bg`, `--text`, `--accent`, ...) control every
colour of the default dark theme. The `light` and `green` themes just below
redefine the same variables.

## Images

Keep photos as `.jpg` (about 2000 px on the long side is plenty) and
diagrams or screenshots with flat colours as `.png`. Images only download
when a visitor opens that project.
