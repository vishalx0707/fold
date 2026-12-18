# Fold

[Open the gallery](https://vishalkaithoju.com/fold/) · [Try Symbiote](https://vishalkaithoju.com/fold/#designs/symbiote) · [Spin Tidal Loop](https://vishalkaithoju.com/fold/#designs/sculpture)

Fold is where I keep my experiments with interaction and motion. There are 33 working demos here, including a reversible dark mode switch, a poster editor, liquid glass controls and six shapes you can spin, tint and export.

[![Fold gallery showing Symbiote, Tidal Loop, Tabs and Poster brief](docs/fold.png)](https://vishalkaithoju.com/fold/)

## Run the gallery

Use Node.js 22.13 or newer and npm.

```sh
git clone https://github.com/vishalx0707/fold.git
cd fold
npm ci
npm run dev
```

Open [localhost on port 4173](http://127.0.0.1:4173/). The preview builds once on startup. Run `npm run build` after edits and refresh. To host the gallery, serve the contents of `dist/` from a directory with a trailing slash. All assets use relative paths.

## Take one component

Click **Copy prompt** under a demo to get its source path, export command, integration notes and a test you can give to a coding agent. Shuffle the sculpture first to copy the instructions for the visible shape.

You can also export a component directly from the repository.

```sh
npm run export -- select
```

Copy `exports/select.html` to your site’s public `fold/` directory and embed it.

```html
<iframe title="Select" src="/fold/select.html" loading="lazy"
  style="display:block;width:100%;height:380px;border:0;border-radius:16px"
  allow="clipboard-write"></iframe>
```

Each HTML file contains its own scripts, styles and required font data. Serve it over HTTP or HTTPS. The demos keep their own state in the browser. The standalone search opens results in the live gallery. Replace its `onPick` callback to use your routes.

Use a slug from [the gallery order](src/order.js) or a shape name such as `night-orchid`. Run `npm run export -- all` to produce all 38 variants. Each export includes the shared runtime, so for a page with many controls, use the React source to share dependencies.

## Work with the source

| What you want | Where to start |
| --- | --- |
| One React demo without the gallery | [Standalone entry](src/standalone.jsx) |
| Glass controls and their event handlers | [Examples](src/Prism.jsx) and [glass source](src/glass/) |
| Settings, forms and poster editor | [Projects](src/Projects.jsx) and [Brief](src/Brief.jsx) |
| 3D shapes and materials | [Controls](src/Sculpture.jsx) and [renderer](src/art.js) |
| Perspective grid, lighting and grain | [Room](src/Room.jsx) and [texture](src/room.js) |
| Copy prompt behavior | [Prompt builder](src/agent-prompts.js) |
| Site-wide dark mode | [Symbiote](https://github.com/vishalx0707/symbiote) and the [round button demo](static/symbiote/index.html) |

The embedded Symbiote demo changes only its frame. To change your entire site, mount the toggle in the page itself. For native glass components, keep the matching styles in [static](static/) and the Tailwind v4 setup in [src/tail.css](src/tail.css).

Run `npm test` to check that every prompt resolves to the right source and export name.

## License

Fold is released under the [MIT license](LICENSE). The glass controls adapt [Liquid Glass](https://github.com/bilalgursen/liquid-glass) by Bilal Abdullah Gürşen under its [MIT license](licenses/glass-license.txt). The [licenses directory](licenses/) includes notices for Geist, Lucide, React, Tailwind CSS, Three.js and UI SDK. Keep the applicable notices with any code you reuse.
