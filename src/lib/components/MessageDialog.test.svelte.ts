import { flushSync, mount, unmount } from 'svelte'
import { describe, expect, it, vi } from 'vitest'
import Button from './button/Button.svelte'
import MessageDialog from './MessageDialog.svelte'

HTMLDialogElement.prototype.showModal = function () {
	this.setAttribute('open', '')
}
HTMLDialogElement.prototype.close = function () {
	this.removeAttribute('open')
}
Element.prototype.animate = function () {
	return { onfinish: null, cancel() {}, finish() {} } as unknown as Animation
}

const settle = () => new Promise((r) => setTimeout(r))

function open(props: Record<string, unknown> = {}) {
	const onclose = vi.fn()
	const target = document.createElement('div')
	document.body.append(target)
	const component = mount(MessageDialog, {
		target,
		props: {
			button: Button,
			title: 'Delete Comics?',
			message: 'Members lose access.',
			onclose,
			...props
		}
	})
	flushSync()
	const cancel = () => target.querySelector<HTMLButtonElement>('button[type="button"]')
	const submit = () => {
		target.querySelector('form')!.dispatchEvent(new SubmitEvent('submit', { cancelable: true }))
		flushSync()
	}
	return { onclose, target, cancel, submit, done: () => unmount(component) }
}

describe('MessageDialog', () => {
	it('shows a notice that its one button closes', () => {
		const { onclose, target, submit, done } = open()

		expect(target.querySelectorAll('button')).toHaveLength(1)
		submit()

		expect(onclose).toHaveBeenCalledOnce()
		done()
	})

	it('runs its action and closes once the action succeeds', async () => {
		const action = vi.fn().mockResolvedValue(undefined)
		const { onclose, cancel, submit, done } = open({ confirm: { label: 'Delete', action } })

		expect(cancel()).not.toBeNull()
		submit()
		await settle()

		expect(action).toHaveBeenCalledOnce()
		expect(onclose).toHaveBeenCalledOnce()
		done()
	})

	it('stays open and says why when the action fails', async () => {
		const action = vi.fn().mockRejectedValue(new Error('Could not delete it.'))
		const { onclose, target, submit, done } = open({ confirm: { label: 'Delete', action } })

		submit()
		await settle()
		flushSync()

		expect(onclose).not.toHaveBeenCalled()
		expect(target.querySelector('[role="alert"]')?.textContent).toBe('Could not delete it.')
		done()
	})

	it('closes from Cancel without running the action', () => {
		const action = vi.fn()
		const { onclose, cancel, done } = open({ confirm: { label: 'Delete', action } })

		cancel()!.click()

		expect(action).not.toHaveBeenCalled()
		expect(onclose).toHaveBeenCalledOnce()
		done()
	})
})
