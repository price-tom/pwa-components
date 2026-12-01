<script lang="ts">
	import type { Snippet } from 'svelte'
	import GridHeading from './GridHeading.svelte'

	let { label, id, children }: { label: string; id?: string; children: Snippet } = $props()
</script>

<section class="flex flex-col gap-4" aria-labelledby={id}>
	<GridHeading {label} {id} level="h3" />
	{@render children()}
</section>
