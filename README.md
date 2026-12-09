# pwa-components

Unstyled Svelte 5 behaviour (buttons, dialogs, access and sign-in guards) shared by SvelteKit 3 PWAs (cbrz and rosary).

## Install

```sh
npm install github:price-tom/pwa-components#v0.5.0
```

npm runs `prepare`, which builds `dist/` from the tag.

In the app's CSS, after `@import 'tailwindcss'`:

```css
@import 'pwa-components/theme.css';
```

The library gives behaviour only: nothing in it has a look. Each app styles what it draws, by
passing classes or wrapping a component, so changing a look never needs a change here.

## `pwa-components`

- `Button`: renders a `<button>`, or an `<a>` given `href`, and uses `press` to show it's pressed
  and to stay inactive while an action's promise is unsettled. Both carry `data-button`, so the app can
  style link buttons and buttons together. Apps build their buttons on it.
- `Dialog`: a modal `<dialog>` that keeps focus inside, closes on Escape and, unless edited, on a
  click outside, and puts focus back when it closes. Style it with `class` (the dialog, which
  covers the screen) and `frameClass` (the frame around the content).
- `press`, `submit` and `untilPageReturns`; the `pop` and `veil` transitions; the boot splash helpers

## `pwa-components/guard`

```ts
// routes/(signed-in)/+layout.ts
import { signInGuard } from 'pwa-components/guard'

export const load = signInGuard({
	start: () => app.initialize(),
	signedIn: () => app.state.isAuthenticated,
	signInPath: '/a/hello',
	open: (url) => url.pathname.startsWith('/a/home') // pages a signed-out visitor may use
})
```

Call `configureReturnTo({ key: 'my-app.return-to' })` once at startup.

`AccessGate` checks whether the visitor can come in to a place. It draws the app's `checking`
snippet while it checks, the place once they're in, and the app's `closed` snippet, given a
`Gate`, until then. A `Gate` says why they're waiting (`sign_in`, `password`, `denied` or
`error`) and carries what they can do: `leave`, `unlock(password)` (resolves false if wrong)
or `retry`.

```svelte
<AccessGate check={() => placeAccess(id)} unlock={(password) => unlockPlace(id, password)}>
	{#snippet checking()}<Spinner />{/snippet}
	{#snippet closed(gate)}<GateDialog {gate} />{/snippet}
	{#snippet children(open)}<Place name={open.name} />{/snippet}
</AccessGate>
```

`check` resolves to an `Access`: `sign_in`, `open` (plus the app's own fields), `password`
(with the place's `name`), `denied` or `error`. `refused(status)` turns a failed request
into `denied` (403/404) or `error`.

## Develop

```sh
npm run dev      # showcase at src/routes
npm test         # watch; `npm test -- --run` for once
npm run check
npm run lint
npm run build    # svelte-package and publint
```
