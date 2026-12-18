# PR walkthroughs

Interactive examples for engineers reviewing pull requests.

## Makeswift Style controls

[Explore all six properties](https://hunterbecton.github.io/pr-walkthroughs/style-controls/) · [Runtime](https://hunterbecton.github.io/pr-walkthroughs/style-controls/runtime/) · [Editor](https://hunterbecton.github.io/pr-walkthroughs/style-controls/editor/)

These pages accompany [Makeswift #1522](https://github.com/makeswift/makeswift/pull/1522). The card responds to real CSS container queries. The editor simulates changes in memory and shows the resulting data and active CSS for the selected breakpoint.

## Build

Use Node.js 22 and a temporary source checkout of [Visual Explainer](https://github.com/nicobailon/visual-explainer/tree/916b21212eac7ed002d00ef5dd12695099775521). Run `node style-controls/build.mjs /path/to/visual-explainer` from the repository root. The renderer embeds the Blueprint stylesheet and its MIT license in each page. No skill installation is required.

GitHub Pages serves the `docs` directory on `main`. Commit the rendered pages along with source changes.
