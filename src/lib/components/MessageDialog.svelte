<script lang="ts">
	import Dialog from './Dialog.svelte'
	import type { ButtonComponent } from './button/button.ts'
	import { submit } from '../interaction/press.ts'

	interface Props {
		/** The app's button, built on `Button`, to draw this component's buttons with. */
		button: ButtonComponent
		title: string
		message: string
		confirm?: { label: string; action: () => Promise<unknown> }
		onclose: () => void
	}

	let { button: AppButton, title, message, confirm, onclose }: Props = $props()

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
			<AppButton type="submit">{confirm?.label ?? 'OK'}</AppButton>
			{#if confirm}
				<AppButton onclick={onclose}>Cancel</AppButton>
			{/if}
		</div>
	</form>
</Dialog>
