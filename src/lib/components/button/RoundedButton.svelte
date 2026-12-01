<script lang="ts">
	import type { ComponentProps } from 'svelte'
	import Button from './Button.svelte'

	let { class: className, ...rest }: ComponentProps<typeof Button> = $props()
</script>

<Button class={['rounded-button min-h-12', className]} {...rest} />
