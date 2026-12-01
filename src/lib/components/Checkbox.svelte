<!--
	A checkbox drawn to match the text inputs: transparent with the same border, corners and focus
	ring, instead of the browser's own dark fill. Size it with a class, such as size-4 or size-5.
-->
<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements'

	interface Props extends Omit<HTMLInputAttributes, 'type' | 'checked' | 'class'> {
		checked?: boolean
		/** Shows a dash, for a box that stands for some but not all of a group. */
		indeterminate?: boolean
		class?: string
	}

	let {
		checked = $bindable(false),
		indeterminate = false,
		class: className = '',
		...rest
	}: Props = $props()
</script>

<span class={['grid shrink-0', className]}>
	<input
		type="checkbox"
		bind:checked
		{indeterminate}
		{...rest}
		class="peer col-start-1 row-start-1 size-full cursor-pointer appearance-none rounded border bg-transparent outline-none checked:border-text checked:bg-text indeterminate:border-text indeterminate:bg-text focus-visible:ring-2 focus-visible:ring-text/50 disabled:cursor-not-allowed disabled:opacity-50"
	/>
	<!-- Drawn over the box, so clicks pass through to it. -->
	<svg
		viewBox="0 0 16 16"
		fill="none"
		stroke-width="2.5"
		stroke-linecap="round"
		stroke-linejoin="round"
		aria-hidden="true"
		class="pointer-events-none col-start-1 row-start-1 hidden size-full stroke-base peer-checked:block peer-indeterminate:hidden"
	>
		<path d="M3.5 8.5l3 3 6-7" />
	</svg>
	<svg
		viewBox="0 0 16 16"
		fill="none"
		stroke-width="2.5"
		stroke-linecap="round"
		aria-hidden="true"
		class="pointer-events-none col-start-1 row-start-1 hidden size-full stroke-base peer-indeterminate:block"
	>
		<path d="M4 8h8" />
	</svg>
</span>
