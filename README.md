# Git Visualizer

A desktop git client that draws your repository's whole commit graph and lets you work right on
it. It sits somewhere between GitHub Desktop and VS Code's Git Graph. It started at nwHacks 2026.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/graph-dark.png">
  <img alt="The commit graph of a demo repository: branches in coloured lanes, a tag, a merge, and LittleMan standing next to HEAD" src="docs/screenshots/graph-light.png">
</picture>

## Features

- **See every branch at once.** Local branches, remote branches and tags are drawn in lanes, with
  `main` pinned to the left. The graph refreshes by itself, so changes you make in your editor or
  terminal show up within a few seconds.
- **Switch branches from the graph.** Hover a branch tip to preview it, then double-click it or
  press **Switch**. Clicking a branch's name in a card switches to it too.
- **Meet LittleMan.** The character standing on `HEAD` holds the commit box and the push, pull,
  stash and unstash buttons. He also acts out what's happening: he pulls a rope during push and
  pull, holds a box while you have uncommitted changes, and carries luggage when something is
  stashed.
- **Branch and reset.** Start a new branch from any commit. Reset the current branch to an earlier
  commit, keeping or discarding the changes, after a confirmation that shows the exact git command.
- **See what git did.** The status bar shows every command the app runs and how it went, and a
  failed command opens a dialog with git's full output.
- **Feels familiar.** GitHub Desktop's look in a Light, Dark or System theme, a list of recent
  repositories, and buttons that open the repository in VS Code or your file manager. Tab and the
  arrow keys move between branches and through each card's buttons.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/card-dark.png">
  <img alt="HEAD's card open on the graph: a commit box showing 2 files changed, then Push, Pull, Stash, Unstash and New branch" src="docs/screenshots/card-light.png">
</picture>

## Getting started

You need [Node.js](https://nodejs.org) 18 or newer, and `git` on your `PATH`; the app runs your
own git.

```bash
npm install
npm run dev
```

`npm run dev` starts the Vite dev server, builds the Electron main and preload scripts into
`dist-electron/`, and opens the app with hot reload. Click **Open Repository…** and pick any local
repository.

## Scripts

| Command             | What it does                                                                |
| ------------------- | --------------------------------------------------------------------------- |
| `npm run dev`       | Run the app in development (Vite + Electron)                                |
| `npm run build`     | Type-check, build the renderer and Electron bundles, and package installers |
| `npm run typecheck` | Type-check the renderer and Electron code                                   |
| `npm run lint`      | Lint with ESLint (fails on any warning)                                     |
| `npm run format`    | Format everything with Prettier                                             |
| `npm run preview`   | Preview the built renderer in a browser (no Electron APIs)                  |

## Building installers

`npm run build` packages the app with electron-builder into `release/<version>/`: an NSIS
installer on Windows, a DMG on macOS and an AppImage on Linux (see `electron-builder.json5`). The
app icon comes from `build/`.

## How it works

- Electron's main process (`electron/`) runs every git command with `execFile`, never through a
  shell, and exposes them to the window through a typed preload bridge.
- The React renderer (`src/`) polls the repository every five seconds, parses `git log` into a
  commit graph and lays it out in lanes (`src/services/dagLayout.ts`).
- Styling is Tailwind CSS v4, with GitHub Desktop's Primer colours as theme tokens in
  `src/index.css`.

Built with Electron, React, TypeScript, Vite and Tailwind CSS.
