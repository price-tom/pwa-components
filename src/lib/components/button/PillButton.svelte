<script lang="ts">
	import type { ComponentProps } from 'svelte'
	import Button from './Button.svelte'

	let { class: className, ...rest }: ComponentProps<typeof Button> = $props()
</script>

<Button class={['interactive-2 min-h-12', className]} {...rest} />
