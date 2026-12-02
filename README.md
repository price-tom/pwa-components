# pwa-components

Svelte 5 components, layout and sign-in guards shared by SvelteKit 3 PWAs (cbrz and rosary).

## Install

```sh
npm install github:price-tom/pwa-components#v0.3.0
```

npm runs `prepare`, which builds `dist/` from the tag.

In the app's CSS, after `@import 'tailwindcss'`:

```css
@import 'pwa-components/theme.css';
@source '../node_modules/pwa-components/dist';
```

The components use the app's Catppuccin colour tokens: `base`, `text`, `red`, `surface-0`,
`surface-1`, `subtext-0`, `subtext-1` and `overlay-0` to `overlay-2`. If the app defines
`caption`, that is used; otherwise it falls back to `overlay-1`.

## `pwa-components`

- Dialogs: `Dialog`, `DialogPanel` (its header button is the app's `closeButton` snippet, given the function that closes the panel), `DialogSection`, `MessageDialog`
- Forms: `EmailCodeForm` (the API calls are passed in), `PasswordForm`, `Checkbox`
- Buttons: `Button` has no look of its own. It renders a `<button>`, or an `<a>` given `href`, and uses `press` to show it's pressed and to stay inactive while an action's promise is unsettled. Apps build their styled buttons on it. `MessageDialog`, `EmailCodeForm`, `PasswordForm` and `AccessGate` draw their buttons with the app's button, passed as `button` (a `ButtonComponent`).
- Layout: `MainColumn`, `MainNav` (given `NavItem`s), `MainNavButton`, `HeaderBar`, `GridHeading` (with an optional `action` snippet beside the heading), `LoadingBlocker`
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

`AccessGate` checks whether the visitor can come in to a place, and shows a sign-in, password,
no access or retry dialog until they can:

```svelte
<AccessGate
	button={RoundedButton}
	check={() => placeAccess(id)}
	unlock={(password) => unlockPlace(id, password)}
>
	{#snippet signIn()}<SignIn />{/snippet}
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
