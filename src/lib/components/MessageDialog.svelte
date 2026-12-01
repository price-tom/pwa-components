<script lang="ts">
	import Dialog from './Dialog.svelte'
	import RoundedButton from './button/RoundedButton.svelte'
	import { submit } from '../interaction/press.ts'

	interface Props {
		title: string
		message: string
		confirm?: { label: string; action: () => Promise<unknown> }
		onclose: () => void
	}

	let { title, message, confirm, onclose }: Props = $props()

	let problem = $state('')

	async function accept() {
		if (!confirm) return onclose()
		problem = ''
		try {
			await confirm.action()
			onclose()
		} catch (error) {
			problem = error instanceof Error ? error.message : 'Something went wrong.'
		}
	}
</script>

<Dialog labelledby="message-dialog-title" oncancel={onclose}>
	<form
		class="flex w-full max-w-lg flex-col gap-5 p-8 border rounded bg-base"
		{@attach submit(accept)}
	>
		<h2 id="message-dialog-title" class="font-bold">{title}</h2>
		<p>{message}</p>

		{#if problem}
			<p role="alert" class="text-red">{problem}</p>
		{/if}

		<div class="flex gap-3">
			<RoundedButton type="submit">{confirm?.label ?? 'OK'}</RoundedButton>
			{#if confirm}
				<RoundedButton onclick={onclose}>Cancel</RoundedButton>
			{/if}
		</div>
	</form>
</Dialog>
