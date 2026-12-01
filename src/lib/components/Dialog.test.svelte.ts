import { createRawSnippet, flushSync, mount, unmount } from 'svelte'
import { describe, expect, it, vi } from 'vitest'
import Dialog from './Dialog.svelte'

HTMLDialogElement.prototype.showModal = function () {
	this.setAttribute('open', '')
}
HTMLDialogElement.prototype.close = function () {
	this.removeAttribute('open')
}
Element.prototype.animate = function () {
	return { onfinish: null, cancel() {}, finish() {} } as unknown as Animation
}

const children = createRawSnippet(() => ({
	render: () =>
		'<div><h2 id="heading">Heading</h2><input id="field" /><button id="save">Save</button></div>'
}))

function type(dialog: HTMLDialogElement, value: string) {
	const field = dialog.querySelector<HTMLInputElement>('#field')!
	field.value = value
	field.dispatchEvent(new Event('input', { bubbles: true }))
}

function open(props: { focus?: string; outsideClick?: 'closes' | 'closes-until-edited' } = {}) {
	const oncancel = vi.fn()
	const target = document.createElement('div')
	document.body.append(target)
	const component = mount(Dialog, {
		target,
		props: { labelledby: 'heading', oncancel, children, ...props }
	})
	flushSync()
	const dialog = target.querySelector('dialog')!
	return { oncancel, dialog, done: () => unmount(component) }
}

describe('Dialog', () => {
	it('opens as a modal labelled by its heading', () => {
		const { dialog, done } = open()

		expect(dialog.hasAttribute('open')).toBe(true)
		expect(dialog.getAttribute('aria-labelledby')).toBe('heading')
		done()
	})

	it('focuses the given element', () => {
		const { dialog, done } = open({ focus: '#field' })

		expect(document.activeElement).toBe(dialog.querySelector('#field'))
		done()
	})

	it('leaves closing to its owner on Escape', () => {
		const { oncancel, dialog, done } = open()
		const cancel = new Event('cancel', { cancelable: true })

		dialog.dispatchEvent(cancel)

		expect(oncancel).toHaveBeenCalled()
		expect(cancel.defaultPrevented).toBe(true)
		done()
	})

	it('asks its owner to close when clicked outside its content', () => {
		const { oncancel, dialog, done } = open()

		dialog.querySelector<HTMLElement>('#field')!.click()
		expect(oncancel).not.toHaveBeenCalled()

		dialog.click()
		expect(oncancel).toHaveBeenCalledOnce()
		done()
	})

	it('stays open when clicked outside once something in it has been edited', () => {
		const { oncancel, dialog, done } = open()

		type(dialog, 'Hail Mary')
		dialog.click()

		expect(oncancel).not.toHaveBeenCalled()
		done()
	})

	it('closes on a click outside once an edit has been undone', () => {
		const { oncancel, dialog, done } = open()

		type(dialog, 'Hail Mary')
		type(dialog, '')
		dialog.click()

		expect(oncancel).toHaveBeenCalledOnce()
		done()
	})

	it('closes on a click outside even after an edit when it always closes', () => {
		const { oncancel, dialog, done } = open({ outsideClick: 'closes' })

		dialog.querySelector('#field')!.dispatchEvent(new Event('input', { bubbles: true }))
		dialog.click()

		expect(oncancel).toHaveBeenCalledOnce()
		done()
	})

	it('gives focus back to what had it before it opened', () => {
		const trigger = document.createElement('button')
		document.body.append(trigger)
		trigger.focus()
		const { done } = open({ focus: '#field' })

		done()

		expect(document.activeElement).toBe(trigger)
	})

	it('keeps Tab and Shift-Tab cycling through its fields and buttons', () => {
		const { dialog, done } = open({ focus: '#field' })
		const tab = (shiftKey = false) =>
			dialog.dispatchEvent(
				new KeyboardEvent('keydown', { key: 'Tab', shiftKey, bubbles: true, cancelable: true })
			)

		tab()
		expect(document.activeElement?.id).toBe('save')
		tab()
		expect(document.activeElement?.id).toBe('field')
		tab(true)
		expect(document.activeElement?.id).toBe('save')
		done()
	})

	it('closes when removed', () => {
		const { dialog, done } = open()

		done()

		expect(dialog.hasAttribute('open')).toBe(false)
	})
})
