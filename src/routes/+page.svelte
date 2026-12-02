<script lang="ts">
	import { Button, MessageDialog } from '../lib/index.ts'

	let open = $state(false)
	const wait = () => new Promise((resolve) => setTimeout(resolve, 1000))
</script>

<main class="mx-auto flex max-w-md flex-col gap-4 p-8 text-text">
	<h1 class="text-2xl font-bold">pwa-components</h1>
	<Button class="underline aria-disabled:opacity-50" onclick={wait}>Busy for a second</Button>
	<Button class="underline" onclick={() => (open = true)}>Open a dialog</Button>
</main>

{#if open}
	<MessageDialog
		button={Button}
		title="Dialog"
		message="Press Escape or OK."
		onclose={() => (open = false)}
	/>
{/if}
