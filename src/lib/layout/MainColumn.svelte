<script lang="ts">
	import type { Snippet } from 'svelte'

	interface Props {
		/** Width of the column in pixels; it fills the screen when left out. */
		width?: number
		/** Room left at the top for a fixed header, in pixels. */
		topOffset?: number
		nav?: Snippet
		children: Snippet
	}

	let { width, topOffset = 0, nav, children }: Props = $props()
</script>

<div class="relative flex h-dvh bg-base text-text">
	<main
		id="content"
		class="z-10 order-1 mx-auto px-3 md:relative md:order-2"
		style:width={width === undefined ? '100%' : `${width}px`}
	>
		{@render nav?.()}
		<div class="h-full" style:padding-top="{topOffset}px">
			{@render children()}
		</div>
	</main>
</div>
