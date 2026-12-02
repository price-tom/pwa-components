<script lang="ts">
	import { Button, Dialog } from '../lib/index.ts'

	let open = $state(false)
	const wait = () => new Promise((resolve) => setTimeout(resolve, 1000))
</script>

<!-- The components have no look; these classes are only for trying them here. -->
<main class="mx-auto flex max-w-md flex-col gap-4 p-8">
	<h1 class="text-2xl font-bold">pwa-components</h1>
	<Button class="underline aria-disabled:opacity-50" onclick={wait}>Busy for a second</Button>
	<Button class="underline" onclick={() => (open = true)}>Open a dialog</Button>
</main>

{#if open}
	<Dialog
		labelledby="showcase-dialog"
		oncancel={() => (open = false)}
		class="size-full max-w-none items-center justify-center bg-black/40 open:flex"
		frameClass="flex justify-center"
	>
		<div class="flex flex-col gap-4 rounded bg-white p-6">
			<h2 id="showcase-dialog">Dialog</h2>
			<Button class="underline" onclick={() => (open = false)}>Close</Button>
		</div>
	</Dialog>
{/if}
