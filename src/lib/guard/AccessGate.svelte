<script lang="ts" module>
	export interface GateCopy {
		signIn: string
		password: string
		unlock: string
		wrongPassword: string
		deniedTitle: string
		denied: string
		errorTitle: string
		error: string
		back: string
		retry: string
	}

	const defaultCopy: GateCopy = {
		signIn: 'Sign in to see this',
		password: 'This needs a password.',
		unlock: 'Open',
		wrongPassword: "That password isn't right.",
		deniedTitle: 'No access',
		denied: 'Ask the owner for access.',
		errorTitle: "Couldn't connect",
		error: 'Check your connection and try again.',
		back: 'Go back',
		retry: 'Try again'
	}
</script>

<script lang="ts" generics="Open extends object">
	import { untrack, type Snippet } from 'svelte'
	import { goto } from '$app/navigation'
	import { resolve } from '$app/paths'
	import Dialog from '../components/Dialog.svelte'
	import LoadingBlocker from '../components/LoadingBlocker.svelte'
	import PasswordForm from '../components/PasswordForm.svelte'
	import type { ButtonComponent } from '../components/button/button.ts'
	import type { Access, OpenAccess } from './access.ts'
	import { rememberReturnTo } from './return-to.ts'

	interface Props {
		/** The app's button, built on `Button`, to draw this component's buttons with. */
		button: ButtonComponent
		/** Asked again whenever it, or what it reads before it first awaits, changes. */
		check: () => Promise<Access<Open>>
		/** Given the password and the place's name. Without it, a password is shown as no access. */
		unlock?: (password: string, name: string) => Promise<Access<Open>>
		onopen?: (open: OpenAccess<Open>) => void
		onleave?: () => void
		copy?: Partial<GateCopy>
		/** Shown in the sign-in dialog, under its heading; needed if `check` can answer `sign_in`. */
		signIn?: Snippet
		/** Shown while checking; a spinner by default. */
		checking?: Snippet
		children: Snippet<[OpenAccess<Open>]>
	}

	let {
		button: AppButton,
		check,
		unlock,
		onopen,
		onleave = leave,
		copy: copyOverrides,
		signIn,
		checking,
		children
	}: Props = $props()

	const copy = $derived({ ...defaultCopy, ...copyOverrides })

	let answer = $state<Access<Open> | null>(null)
	let latest = 0

	function leave() {
		if (window.history.length > 1) window.history.back()
		else void goto(resolve(''))
	}

	function admit(next: Access<Open>) {
		answer = next
		if (next.access === 'open') onopen?.(next as OpenAccess<Open>)
		if (next.access === 'sign_in') rememberReturnTo(location.pathname + location.search)
	}

	async function wait(asked: Promise<Access<Open>>) {
		const request = ++latest
		answer = null
		const next = await asked.catch((): Access<Open> => ({ access: 'error' }))
		if (request === latest) admit(next)
	}

	async function tryPassword(password: string, name: string): Promise<string | void> {
		if (!unlock) return
		const request = ++latest
		const next = await unlock(password, name).catch((): Access<Open> => ({ access: 'error' }))
		if (request !== latest) return
		if (next.access === 'password') return copy.wrongPassword
		admit(next)
	}

	const retry = () => wait(check())

	$effect(() => {
		const asked = check()
		untrack(() => void wait(asked))
	})
</script>

{#if answer?.access === 'open'}
	{@render children(answer as OpenAccess<Open>)}
{:else if answer}
	{@const state = answer.access === 'password' && !unlock ? 'denied' : answer.access}
	<Dialog labelledby="access-gate-title" oncancel={onleave}>
		<div
			class="flex w-full max-w-md flex-col items-center gap-6 rounded border bg-base p-8 text-center"
			data-testid="access-gate-{state}"
		>
			{#if answer.access === 'sign_in'}
				<h2 id="access-gate-title" class="text-2xl font-bold">{copy.signIn}</h2>
				{@render signIn?.()}
			{:else if answer.access === 'password' && unlock}
				{@const name = answer.name}
				<h2 id="access-gate-title" class="text-2xl font-bold">{name}</h2>
				<PasswordForm
					button={AppButton}
					id="access-gate-password"
					label={copy.password}
					action={copy.unlock}
					unlock={(password) => tryPassword(password, name)}
				/>
			{:else if state === 'denied'}
				<h2 id="access-gate-title" class="text-2xl font-bold">{copy.deniedTitle}</h2>
				<p>{copy.denied}</p>
				<AppButton onclick={onleave} data-testid="leave">{copy.back}</AppButton>
			{:else}
				<h2 id="access-gate-title" class="text-2xl font-bold">{copy.errorTitle}</h2>
				<p>{copy.error}</p>
				<AppButton onclick={retry} data-testid="retry">{copy.retry}</AppButton>
			{/if}
		</div>
	</Dialog>
{:else if checking}
	{@render checking()}
{:else}
	<div class="flex justify-center p-8" data-testid="access-gate-checking">
		<LoadingBlocker />
	</div>
{/if}
