<script lang="ts">
	import type { Snippet } from 'svelte'

	let {
		label,
		action,
		level = 'h2',
		id
	}: { label: string; action?: Snippet; level?: 'h2' | 'h3'; id?: string } = $props()
</script>

<div class="w-full flex items-baseline justify-between">
	<svelte:element this={level} {id} class="text-subtext-1 text-2xl font-bold">
		{label}
	</svelte:element>
	{@render action?.()}
</div>
