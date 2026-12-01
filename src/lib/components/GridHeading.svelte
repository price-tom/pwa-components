<script lang="ts">
	import PillButton from './button/PillButton.svelte'
	let {
		label,
		href,
		level = 'h2',
		id
	}: { label: string; href?: string; level?: 'h2' | 'h3'; id?: string } = $props()
</script>

<div class="w-full flex items-baseline justify-between">
	<svelte:element this={level} {id} class="text-subtext-1 text-2xl font-bold">
		{label}
	</svelte:element>
	{#if href}
		<PillButton {href}>View all</PillButton>
	{/if}
</div>
