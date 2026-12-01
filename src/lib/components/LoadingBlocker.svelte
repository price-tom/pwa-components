<script lang="ts">
	import type { ClassValue } from 'svelte/elements'

	/** The ring takes its colour from the text colour unless a border colour is given. */
	let { class: className = 'border-current' }: { class?: ClassValue } = $props()
</script>

<div
	role="status"
	aria-label="Loading"
	class={['size-8 animate-spin rounded-full border-4 border-t-transparent', className]}
></div>
