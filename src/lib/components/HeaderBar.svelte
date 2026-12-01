<script lang="ts">
	import type { Snippet } from 'svelte'

	let { actions, title }: { actions?: Snippet; title: Snippet } = $props()
</script>

<div class="flex items-center gap-4">
	<div class="flex min-w-0 flex-1 basis-0 items-center gap-2">
		{@render actions?.()}
	</div>
	<div class="flex min-w-0 items-baseline gap-2">
		{@render title()}
	</div>
	<div class="flex-1 basis-0"></div>
</div>
