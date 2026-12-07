# vibe-project

This template should help get you started developing with Vue 3 in Vite.

## Recommended IDE Setup

[VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Recommended Browser Setup

- Chromium-based browsers (Chrome, Edge, Brave, etc.):
  - [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd)
  - [Turn on Custom Object Formatter in Chrome DevTools](http://bit.ly/object-formatters)
- Firefox:
  - [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
  - [Turn on Custom Object Formatter in Firefox DevTools](https://fxdx.dev/firefox-devtools-custom-object-formatters/)

## Type Support for `.vue` Imports in TS

TypeScript cannot handle type information for `.vue` imports by default, so we replace the `tsc` CLI with `vue-tsc` for type checking. In editors, we need [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) to make the TypeScript language service aware of `.vue` types.

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

## Project Setup

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Type-Check, Compile and Minify for Production

```sh
npm run build
```

### Lint with [ESLint](https://eslint.org/)

```sh
npm run lint
```

### Run unit tests

```sh
npm run test
```

## Adding a mini game

The welcome screen and router both render from the registry in `src/minigames/index.ts`, so adding a
game never means editing `WelcomeView.vue`. The file-structure rules live in
[`AGENTS.md`](./AGENTS.md); the short version is:

1. Add one registry object to `src/minigames/index.ts` (start as `coming-soon`).
2. Create `src/minigames/<game-slug>/` with `<GameName>View.vue`, its components under
   `components/`, and state/rules in `components/store/use<GameName>Store.ts`.
3. Flip the registry entry's `status` to `playable` once the game works.
4. Point the router at the game's view (replace the temporary `GamePlaceholderView` for
   `/play/:gameId` or add a dedicated route).

The folder name, `id` and URL slug must match. A registry entry looks like this:

```ts
// src/minigames/index.ts
{
  id: 'cricket', title: 'Cricket', tagline: 'Close the numbers, stack the marks.',
  icon: '🦗', status: 'coming-soon', players: { min: 2, max: 8 }, durationMinutes: 25,
  order: 20,
},
```

Then run `npm run test`, `npm run lint` and `npm run build`.
