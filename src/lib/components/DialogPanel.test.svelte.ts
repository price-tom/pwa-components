import { createRawSnippet, flushSync, mount, unmount } from 'svelte'
import { describe, expect, it, vi } from 'vitest'
import DialogPanel from './DialogPanel.svelte'

HTMLDialogElement.prototype.showModal = function () {
	this.setAttribute('open', '')
}
HTMLDialogElement.prototype.close = function () {
	this.removeAttribute('open')
}
Element.prototype.animate = function () {
	return { onfinish: null, cancel() {}, finish() {} } as unknown as Animation
}

const children = createRawSnippet(() => ({ render: () => '<p>Body</p>' }))

describe('DialogPanel', () => {
	it('gives the app’s close button the function that cancels it', () => {
		const oncancel = vi.fn()
		let close: (() => void) | undefined
		const closeButton = createRawSnippet((given: () => () => void) => {
			close = given()
			return { render: () => '<button data-testid="close">Done</button>' }
		})
		const target = document.createElement('div')
		document.body.append(target)
		const panel = mount(DialogPanel, {
			target,
			props: { id: 'panel', heading: 'Filters', oncancel, closeButton, children }
		})
		flushSync()

		expect(target.querySelector('[data-testid="close"]')).not.toBeNull()
		close?.()
		expect(oncancel).toHaveBeenCalledOnce()
		unmount(panel)
	})
})
