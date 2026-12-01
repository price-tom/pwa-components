import { createRawSnippet, flushSync, mount, unmount } from 'svelte'
import { describe, expect, it, vi } from 'vitest'
import Button from './Button.svelte'
import RoundedButton from './RoundedButton.svelte'

const children = createRawSnippet(() => ({ render: () => '<span>Save</span>' }))
const settle = () => new Promise((r) => setTimeout(r))

function render(component: typeof Button, props: Record<string, unknown> = {}) {
	const target = document.createElement('div')
	document.body.append(target)
	const instance = mount(component, { target, props: { children, ...props } })
	flushSync()
	return { button: target.querySelector('button')!, done: () => unmount(instance) }
}

describe('Button', () => {
	it('is a plain button unless told to submit', () => {
		const { button, done } = render(Button)

		expect(button.type).toBe('button')
		done()
	})

	it('passes its attributes and content through', () => {
		const { button, done } = render(Button, { 'aria-label': 'Save it', disabled: true })

		expect(button.getAttribute('aria-label')).toBe('Save it')
		expect(button.disabled).toBe(true)
		expect(button.querySelector('span')).not.toBeNull()
		done()
	})

	it('stays inactive while its action runs', async () => {
		let finish!: () => void
		const onclick = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)))
		const { button, done } = render(Button, { onclick })

		button.click()
		button.click()
		expect(onclick).toHaveBeenCalledOnce()
		expect(button.getAttribute('aria-disabled')).toBe('true')

		finish()
		await settle()
		expect(button.hasAttribute('aria-disabled')).toBe(false)
		done()
	})
})

describe('RoundedButton', () => {
	it('adds its look to the classes it is given and keeps the shared behaviour', () => {
		const onclick = vi.fn()
		const { button, done } = render(RoundedButton, { class: 'w-full', onclick })

		expect(button.classList).toContain('rounded-button')
		expect(button.classList).toContain('w-full')
		button.click()
		expect(onclick).toHaveBeenCalledOnce()
		done()
	})
})
