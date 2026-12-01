<script lang="ts">
	import { MessageDialog, PillButton, RoundedButton } from '../lib/index.ts'

	let open = $state(false)
	const wait = () => new Promise((resolve) => setTimeout(resolve, 1000))
</script>

<main class="mx-auto flex max-w-md flex-col gap-4 p-8 text-text">
	<h1 class="text-2xl font-bold">pwa-components</h1>
	<RoundedButton onclick={wait}>Rounded (busy for a second)</RoundedButton>
	<PillButton onclick={() => (open = true)}>Open a dialog</PillButton>
</main>

{#if open}
	<MessageDialog title="Dialog" message="Press Escape or OK." onclose={() => (open = false)} />
{/if}
