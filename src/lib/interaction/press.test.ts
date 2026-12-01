import { describe, expect, it, vi } from 'vitest'
import { press, submit, untilPageReturns } from './press'

function deferred() {
	let resolve!: () => void
	const promise = new Promise<void>((r) => (resolve = r))
	return { promise, resolve }
}

const settle = () => new Promise((r) => setTimeout(r))

function button() {
	const node = document.createElement('button')
	document.body.append(node)
	return node
}

describe('press', () => {
	it('shows the button pressed as soon as the pointer goes down', () => {
		const node = button()
		press(() => {})(node)

		node.dispatchEvent(new Event('pointerdown'))
		expect(node.hasAttribute('data-pressed')).toBe(true)

		node.dispatchEvent(new Event('pointerup'))
		expect(node.hasAttribute('data-pressed')).toBe(false)
	})

	it('runs the action once and stays inactive until it settles', async () => {
		const node = button()
		const work = deferred()
		const action = vi.fn(() => work.promise)
		press(action)(node)

		node.click()
		node.click()

		expect(action).toHaveBeenCalledOnce()
		expect(node.getAttribute('aria-disabled')).toBe('true')
		expect(node.hasAttribute('data-pending')).toBe(true)

		work.resolve()
		await settle()

		expect(node.hasAttribute('aria-disabled')).toBe(false)
		expect(node.hasAttribute('data-pending')).toBe(false)
		node.click()
		expect(action).toHaveBeenCalledTimes(2)
	})

	it('never shows a synchronous action as pending', () => {
		const node = button()
		const action = vi.fn()
		press(action)(node)

		node.click()
		node.click()

		expect(action).toHaveBeenCalledTimes(2)
		expect(node.hasAttribute('data-pending')).toBe(false)
	})

	it('stops listening when detached', () => {
		const node = button()
		const action = vi.fn()
		const detach = press(action)(node) as () => void

		detach()
		node.click()

		expect(action).not.toHaveBeenCalled()
	})
})

describe('submit', () => {
	function form() {
		const node = document.createElement('form')
		node.innerHTML =
			'<input name="email" /><button type="submit">Continue</button><button type="button">Cancel</button>'
		document.body.append(node)
		const [submitButton, cancel] = node.querySelectorAll('button')
		return { node, submitButton, cancel }
	}

	it('submits once and shows its submit button pending until the action settles', async () => {
		const { node, submitButton, cancel } = form()
		const work = deferred()
		const action = vi.fn(() => work.promise)
		submit(action)(node)

		node.requestSubmit()
		node.requestSubmit()

		expect(action).toHaveBeenCalledOnce()
		expect(submitButton.getAttribute('aria-disabled')).toBe('true')
		expect(cancel.hasAttribute('aria-disabled')).toBe(false)

		work.resolve()
		await settle()

		expect(submitButton.hasAttribute('aria-disabled')).toBe(false)
	})

	it('shows the submit button pressed when the pointer goes down on it', () => {
		const { node, submitButton, cancel } = form()
		submit(() => {})(node)

		submitButton.dispatchEvent(new Event('pointerdown', { bubbles: true }))
		cancel.dispatchEvent(new Event('pointerdown', { bubbles: true }))

		expect(submitButton.hasAttribute('data-pressed')).toBe(true)
		expect(cancel.hasAttribute('data-pressed')).toBe(false)
	})
})

describe('untilPageReturns', () => {
	const pageshow = (persisted: boolean) =>
		window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted }))

	it('keeps a press that leaves the page pending until the page comes back from the cache', async () => {
		const node = button()
		press(() => untilPageReturns())(node)

		node.click()
		pageshow(false)
		await settle()
		expect(node.hasAttribute('data-pending')).toBe(true)

		pageshow(true)
		await settle()
		expect(node.hasAttribute('data-pending')).toBe(false)
	})
})
