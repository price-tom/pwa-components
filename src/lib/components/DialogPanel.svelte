<script lang="ts">
	import type { Snippet } from 'svelte'
	import Dialog from './Dialog.svelte'
	import HeaderBar from './HeaderBar.svelte'

	interface Props {
		id: string
		heading: string
		count?: string
		/** The header's button, given the function that closes the panel. */
		closeButton: Snippet<[close: () => void]>
		oncancel: () => void
		focus?: string
		outsideClick?: 'closes' | 'closes-until-edited'
		onkeydown?: (event: KeyboardEvent) => void
		size?: 'md' | 'lg' | '3xl'
		children: Snippet
	}

	let {
		id,
		heading,
		count,
		closeButton,
		oncancel,
		focus,
		outsideClick,
		onkeydown,
		size = 'md',
		children
	}: Props = $props()
</script>

<Dialog labelledby={id} {focus} {outsideClick} {oncancel} {onkeydown}>
	<div
		class={[
			'flex max-h-full w-full flex-col gap-8 overflow-y-auto rounded-xl bg-base p-6 shadow-2xl outline-none *:shrink-0',
			{ md: 'max-w-md', lg: 'max-w-lg', '3xl': 'max-w-3xl' }[size]
		]}
	>
		<HeaderBar>
			{#snippet actions()}
				{@render closeButton(oncancel)}
			{/snippet}
			{#snippet title()}
				<h2 {id} class="truncate text-2xl leading-none">{heading}</h2>
				{#if count}
					<span class="caption shrink-0">{count}</span>
				{/if}
			{/snippet}
		</HeaderBar>
		{@render children()}
	</div>
</Dialog>
