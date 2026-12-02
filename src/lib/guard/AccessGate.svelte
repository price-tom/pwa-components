<script lang="ts" module>
	/** Where a visitor who isn't let in stands, with what they can do about it. */
	export type Gate =
		| { state: 'sign_in'; leave: () => void }
		| {
				state: 'password'
				name: string
				/** Resolves false when the password is wrong; otherwise the gate moves on. */
				unlock: (password: string) => Promise<boolean>
				leave: () => void
		  }
		| { state: 'denied'; leave: () => void }
		| { state: 'error'; retry: () => void; leave: () => void }
</script>

<script lang="ts" generics="Open extends object">
	import { untrack, type Snippet } from 'svelte'
	import { goto } from '$app/navigation'
	import { resolve } from '$app/paths'
	import type { Access, OpenAccess } from './access.ts'
	import { rememberReturnTo } from './return-to.ts'

	interface Props {
		/** Asked again whenever it, or what it reads before it first awaits, changes. */
		check: () => Promise<Access<Open>>
		/** Given the password and the place's name. Without it, a password is shown as no access. */
		unlock?: (password: string, name: string) => Promise<Access<Open>>
		onopen?: (open: OpenAccess<Open>) => void
		onleave?: () => void
		/** Drawn while checking. */
		checking?: Snippet
		/** Drawn when the visitor isn't let in. */
		closed: Snippet<[Gate]>
		children: Snippet<[OpenAccess<Open>]>
	}

	let { check, unlock, onopen, onleave = leave, checking, closed, children }: Props = $props()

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

	async function tryPassword(password: string, name: string): Promise<boolean> {
		if (!unlock) return true
		const request = ++latest
		const next = await unlock(password, name).catch((): Access<Open> => ({ access: 'error' }))
		if (request !== latest) return true
		if (next.access === 'password') return false
		admit(next)
		return true
	}

	const retry = () => wait(check())

	function gateFor(answer: Access<Open>): Gate {
		switch (answer.access) {
			case 'sign_in':
				return { state: 'sign_in', leave: onleave }
			case 'password': {
				const name = answer.name
				return unlock
					? { state: 'password', name, unlock: (p) => tryPassword(p, name), leave: onleave }
					: { state: 'denied', leave: onleave }
			}
			case 'denied':
				return { state: 'denied', leave: onleave }
			default:
				return { state: 'error', retry, leave: onleave }
		}
	}

	$effect(() => {
		const asked = check()
		untrack(() => void wait(asked))
	})
</script>

{#if answer?.access === 'open'}
	{@render children(answer as OpenAccess<Open>)}
{:else if answer}
	{@render closed(gateFor(answer))}
{:else}
	{@render checking?.()}
{/if}
