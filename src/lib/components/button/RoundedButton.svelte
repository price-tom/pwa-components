<script lang="ts">
	import type { ComponentProps } from 'svelte'
	import Button from './Button.svelte'

	let { class: className, ...rest }: ComponentProps<typeof Button> = $props()
</script>

<Button
	class={[
		'flex min-h-12 items-center justify-center rounded-md bg-text/70 px-4 py-2 font-semibold text-base shadow hover:bg-text hover:text-base',
		'disabled:bg-overlay-0 disabled:text-overlay-2 disabled:shadow-none',
		'aria-disabled:bg-overlay-0 aria-disabled:text-overlay-2 aria-disabled:shadow-none',
		'focus-visible:ring-2 focus-visible:ring-text/50 focus-visible:ring-offset-2 focus-visible:ring-offset-base',
		'transition-[scale,background-color,color] duration-100 data-pressed:scale-98 motion-reduce:transition-none',
		className
	]}
	{...rest}
/>
