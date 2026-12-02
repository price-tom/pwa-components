<script lang="ts">
	import { onMount, type Snippet } from 'svelte'
	import type { ClassValue } from 'svelte/elements'
	import { pop, veil } from '../motion/transitions.ts'

	interface Props {
		labelledby: string
		/** The dialog, which covers the screen; the app draws its backdrop here. */
		class?: ClassValue
		/** The frame around the content, which a click outside of counts as outside. */
		frameClass?: ClassValue
		focus?: string
		outsideClick?: 'closes' | 'closes-until-edited'
		oncancel: () => void
		onkeydown?: (event: KeyboardEvent) => void
		children: Snippet
	}

	let {
		labelledby,
		focus,
		outsideClick = 'closes-until-edited',
		class: className,
		frameClass,
		oncancel,
		onkeydown,
		children
	}: Props = $props()

	let dialog: HTMLDialogElement
	let frame: HTMLDivElement
	let edited = $state(false)

	const controls =
		'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

	function isFocusable(el: HTMLElement): boolean {
		if (!el.isConnected) return false
		if (el.closest('[inert], [aria-hidden="true"]')) return false
		if (el.getClientRects().length === 0) return false
		const style = getComputedStyle(el)
		return style.visibility !== 'hidden' && style.display !== 'none'
	}

	onMount(() => {
		const returnTo = document.activeElement
		dialog.showModal()

		const target = focus ? dialog.querySelector<HTMLElement>(focus) : null
		if (target && isFocusable(target)) {
			target.focus()
		}

		return () => {
			if (dialog.open) {
				dialog.close()
			}
			if (returnTo instanceof HTMLElement && isFocusable(returnTo)) {
				returnTo.focus()
			}
		}
	})

	function cancel(event: Event) {
		event.preventDefault()
		oncancel()
	}

	function keepTabInside(event: KeyboardEvent) {
		if (event.key !== 'Tab') return
		const reachable = Array.from(dialog.querySelectorAll<HTMLElement>(controls)).filter(isFocusable)
		if (reachable.length === 0) return

		event.preventDefault()
		const current = reachable.indexOf(document.activeElement as HTMLElement)
		const step = event.shiftKey ? -1 : 1
		const next = current === -1 ? (event.shiftKey ? reachable.length - 1 : 0) : current + step
		reachable[(next + reachable.length) % reachable.length].focus()
	}

	function handleKeydown(event: KeyboardEvent) {
		keepTabInside(event)
		onkeydown?.(event)
	}

	function handleClick(event: MouseEvent) {
		if (event.target !== dialog && event.target !== frame) return
		if (outsideClick === 'closes' || !edited) {
			oncancel()
		}
	}

	function handleInput(event: Event) {
		const target = event.target
		if (
			target instanceof HTMLInputElement ||
			target instanceof HTMLTextAreaElement ||
			target instanceof HTMLSelectElement
		) {
			edited = target.value.length > 0
		} else {
			edited = true
		}
	}
</script>

<dialog
	bind:this={dialog}
	aria-labelledby={labelledby}
	oncancel={cancel}
	onkeydown={handleKeydown}
	onclick={handleClick}
	oninput={handleInput}
	class={className}
	in:veil
	out:veil
>
	<div bind:this={frame} class={frameClass} in:pop out:pop>
		{@render children()}
	</div>
</dialog>
