<script lang="ts">
	import type { Snippet } from 'svelte'
	import RoundedButton from './button/RoundedButton.svelte'
	import { submit } from '../interaction/press.ts'

	interface Props {
		label: string
		action: string
		/** Resolves to a problem to show, or nothing when the password was accepted. */
		unlock: (password: string) => Promise<string | void>
		id?: string
		children?: Snippet
	}

	let { label, action, unlock, id = 'password', children }: Props = $props()

	let password = $state('')
	let problem = $state('')

	async function attempt() {
		if (!password) return
		problem = (await unlock(password)) ?? ''
	}
</script>

<form class="flex w-full flex-col gap-3" {@attach submit(attempt)} oninput={() => (problem = '')}>
	<label for={id} class="text-sm">{label}</label>
	<input {id} type="password" autocomplete="off" bind:value={password} class="border" />

	{#if problem}
		<p role="alert" class="text-red">{problem}</p>
	{/if}

	<div class="flex gap-3">
		<RoundedButton type="submit" disabled={!password}>{action}</RoundedButton>
		{@render children?.()}
	</div>
</form>
