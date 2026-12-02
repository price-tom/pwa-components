<script lang="ts">
	import type { Attachment } from 'svelte/attachments'
	import Dialog from './Dialog.svelte'
	import type { ButtonComponent } from './button/button.ts'
	import { submit } from '../interaction/press.ts'
	import { exit } from '../motion/motion.ts'
	import { pop } from '../motion/transitions.ts'

	interface Props {
		/** The app's button, built on `Button`, to draw this component's buttons with. */
		button: ButtonComponent
		sendCode: (email: string) => Promise<unknown>
		verifyCode: (email: string, code: string) => Promise<unknown>
		onsignedin: () => unknown
		oncancel: () => void
		title?: string
	}

	let {
		button: AppButton,
		sendCode,
		verifyCode,
		onsignedin,
		oncancel,
		title = 'Sign in with Email'
	}: Props = $props()

	type Form = { email: string; code: string }

	interface Step {
		id: keyof Form
		type: 'email' | 'text'
		label: string
		autocomplete: 'username' | 'one-time-code'
		validate: (form: Form) => boolean
		action: (form: Form) => Promise<unknown>
	}

	const isNonEmpty = (value: string) => value.trim().length > 0

	const steps: Step[] = [
		{
			id: 'email',
			type: 'email',
			label: 'EMAIL',
			autocomplete: 'username',
			validate: (form) => isNonEmpty(form.email) && form.email.includes('@'),
			action: (form) => sendCode(form.email)
		},
		{
			id: 'code',
			type: 'text',
			label: 'CODE',
			autocomplete: 'one-time-code',
			validate: (form) => isNonEmpty(form.code),
			action: (form) => verifyCode(form.email, form.code)
		}
	]

	let stepIndex = $state(0)
	let problem = $state('')
	let form = $state<Form>({ email: '', code: '' })

	const step = $derived(steps[stepIndex])
	const valid = $derived(step.validate(form))

	async function next() {
		if (!valid) return
		problem = ''
		try {
			await step.action(form)
			if (stepIndex === steps.length - 1) return await onsignedin()
			stepIndex++
		} catch (error) {
			problem =
				error instanceof Error ? error.message : 'Something went wrong. Please try again later.'
		}
	}

	const focusOnArrival: Attachment<HTMLElement> = (node) => node.focus()
</script>

<Dialog labelledby="email-sign-in-title" {oncancel}>
	<form
		class="flex w-full max-w-xs flex-col gap-5 rounded border bg-base p-8"
		data-testid="email-code-form"
		{@attach submit(next)}
		oninput={() => (problem = '')}
	>
		<h2 id="email-sign-in-title" class="font-bold">{title}</h2>

		<div class="grid">
			{#each steps as field, index (field.id)}
				{#if stepIndex === index}
					<div
						class="col-start-1 row-start-1 flex flex-col gap-4"
						in:pop={{ delay: exit.duration }}
						out:pop
					>
						<div class="relative">
							<input
								id={field.id}
								name={field.id}
								type={field.type}
								bind:value={form[field.id]}
								autocomplete={field.autocomplete}
								class="rounded-md border-2 border-text/70 text-center hover:border-text focus:border-text"
								{@attach focusOnArrival}
							/>
							<label
								for={field.id}
								class={[
									'pointer-events-none absolute inset-0 flex items-center justify-center text-overlay-1',
									form[field.id] && 'hidden'
								]}
							>
								{field.label}
							</label>
						</div>

						<div class="flex flex-col gap-2">
							<AppButton type="submit" disabled={!valid} data-testid="continue">CONTINUE</AppButton>
							<AppButton onclick={oncancel} data-testid="cancel">CANCEL</AppButton>
						</div>
					</div>
				{/if}
			{/each}
		</div>

		{#if problem}
			<p role="alert" class="text-red">{problem}</p>
		{/if}
	</form>
</Dialog>
