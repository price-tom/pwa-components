import type { Attachment } from 'svelte/attachments'

type Pressable = (target: EventTarget | null) => HTMLElement | undefined

const pressKeys = new Set(['Enter', ' '])
const isPending = (node: Element) => node.hasAttribute('data-pending')

function showPending(nodes: HTMLElement[], pending: boolean) {
	for (const node of nodes) {
		node.toggleAttribute('data-pending', pending)
		if (pending) node.setAttribute('aria-disabled', 'true')
		else node.removeAttribute('aria-disabled')
	}
}

async function pendingUntilSettled(nodes: HTMLElement[], result: unknown) {
	if (!(result instanceof Promise)) return
	showPending(nodes, true)
	try {
		await result
	} finally {
		showPending(nodes, false)
	}
}

function trackPressed(node: HTMLElement, pressable: Pressable) {
	const show = (pressed: boolean) => (event: Event) => {
		if (event instanceof KeyboardEvent && !pressKeys.has(event.key)) return
		pressable(event.target)?.toggleAttribute('data-pressed', pressed)
	}
	const listeners = {
		pointerdown: show(true),
		keydown: show(true),
		pointerup: show(false),
		pointercancel: show(false),
		pointerleave: show(false),
		keyup: show(false),
		blur: show(false)
	}
	for (const [type, listener] of Object.entries(listeners)) {
		node.addEventListener(type, listener, true)
	}
	return () => {
		for (const [type, listener] of Object.entries(listeners)) {
			node.removeEventListener(type, listener, true)
		}
	}
}

export function press(action: (event: MouseEvent) => unknown): Attachment<HTMLElement> {
	return (node) => {
		const click = (event: MouseEvent) => {
			if (isPending(node)) {
				event.preventDefault()
				event.stopImmediatePropagation()
				return
			}
			void pendingUntilSettled([node], action(event))
		}
		node.addEventListener('click', click)
		const untrack = trackPressed(node, () => node)
		return () => {
			node.removeEventListener('click', click)
			untrack()
		}
	}
}

const submitButtons = (form: HTMLFormElement) =>
	Array.from(form.querySelectorAll<HTMLElement>('button[type="submit"], button:not([type])'))

export function submit(action: (event: SubmitEvent) => unknown): Attachment<HTMLFormElement> {
	return (form) => {
		const onSubmit = (event: SubmitEvent) => {
			event.preventDefault()
			const buttons = submitButtons(form)
			if (buttons.some(isPending)) return
			void pendingUntilSettled(buttons, action(event))
		}
		form.addEventListener('submit', onSubmit)
		const untrack = trackPressed(form, (target) =>
			submitButtons(form).find((button) => target instanceof Node && button.contains(target))
		)
		return () => {
			form.removeEventListener('submit', onSubmit)
			untrack()
		}
	}
}

export function untilPageReturns(): Promise<void> {
	return new Promise((resolve) => {
		const returned = (event: PageTransitionEvent) => {
			if (!event.persisted) return
			removeEventListener('pageshow', returned)
			resolve()
		}
		addEventListener('pageshow', returned)
	})
}
