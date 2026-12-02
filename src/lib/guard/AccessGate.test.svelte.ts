import { createRawSnippet, flushSync, mount, unmount } from 'svelte'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Button from '../components/button/Button.svelte'
import AccessGate from './AccessGate.svelte'
import type { Access } from './access.ts'
import { configureReturnTo, takeReturnTo } from './return-to.ts'

vi.mock('$app/navigation', () => ({ goto: vi.fn() }))

type Place = { name: string }

const signIn = createRawSnippet(() => ({ render: () => '<p data-testid="sign-in"></p>' }))
const children = createRawSnippet((open: () => Place) => ({
	render: () => `<p data-testid="inside">${open().name}</p>`
}))

let cleanup: (() => void) | null = null
afterEach(() => {
	cleanup?.()
	cleanup = null
	document.body.innerHTML = ''
})

const byTestId = (id: string) => document.querySelector(`[data-testid="${id}"]`)

function gate(props: {
	check: () => Promise<Access<Place>>
	unlock?: (password: string, name: string) => Promise<Access<Place>>
	onopen?: (open: Place) => void
	onleave?: () => void
}) {
	const target = document.createElement('div')
	document.body.append(target)
	const component = mount(AccessGate<Place>, {
		target,
		props: { button: Button, signIn, children, ...props }
	})
	flushSync()
	cleanup = () => unmount(component)
	return component
}

const settle = () => vi.waitFor(() => expect(byTestId('access-gate-checking')).toBeNull())

describe('AccessGate', () => {
	it('shows a spinner while it checks, then lets the visitor in', async () => {
		const onopen = vi.fn()
		gate({ check: async () => ({ access: 'open', name: 'Tuesday' }), onopen })

		expect(byTestId('access-gate-checking')).not.toBeNull()
		await settle()

		expect(byTestId('inside')?.textContent).toBe('Tuesday')
		expect(onopen).toHaveBeenCalledWith({ access: 'open', name: 'Tuesday' })
	})

	it('asks a signed-out visitor to sign in and remembers where they were', async () => {
		configureReturnTo({ key: 'gate-test' })
		window.history.replaceState(null, '', '/tuesday?x=1')
		gate({ check: async () => ({ access: 'sign_in' }) })
		await settle()

		expect(byTestId('access-gate-sign_in')).not.toBeNull()
		expect(byTestId('sign-in')).not.toBeNull()
		expect(takeReturnTo()).toBe('/tuesday?x=1')
	})

	it('sends a visitor without access away', async () => {
		const onleave = vi.fn()
		gate({ check: async () => ({ access: 'denied' }), onleave })
		await settle()

		byTestId('leave')!.dispatchEvent(new MouseEvent('click', { bubbles: true }))

		expect(onleave).toHaveBeenCalledOnce()
	})

	it('treats a password it cannot take as no access', async () => {
		gate({ check: async () => ({ access: 'password', name: 'Tuesday' }) })
		await settle()

		expect(byTestId('access-gate-denied')).not.toBeNull()
	})

	it('checks again after a failure', async () => {
		const check = vi
			.fn<() => Promise<Access<Place>>>()
			.mockRejectedValueOnce(new Error('offline'))
			.mockResolvedValueOnce({ access: 'open', name: 'Tuesday' })
		gate({ check })
		await settle()
		expect(byTestId('access-gate-error')).not.toBeNull()

		byTestId('retry')!.dispatchEvent(new MouseEvent('click', { bubbles: true }))

		await vi.waitFor(() => expect(byTestId('inside')).not.toBeNull())
		expect(check).toHaveBeenCalledTimes(2)
	})

	it('keeps asking for the password until it is right', async () => {
		const unlock = vi
			.fn<(password: string, name: string) => Promise<Access<Place>>>()
			.mockResolvedValueOnce({ access: 'password', name: 'Tuesday' })
			.mockResolvedValueOnce({ access: 'open', name: 'Tuesday' })
		gate({ check: async () => ({ access: 'password', name: 'Tuesday' }), unlock })
		await settle()

		const attempt = async (password: string) => {
			const input = document.getElementById('access-gate-password') as HTMLInputElement
			input.value = password
			input.dispatchEvent(new Event('input', { bubbles: true }))
			flushSync()
			input.form!.requestSubmit()
		}

		await attempt('wrong')
		await vi.waitFor(() => expect(document.querySelector('[role="alert"]')).not.toBeNull())
		expect(byTestId('inside')).toBeNull()

		await attempt('ave maria')
		await vi.waitFor(() => expect(byTestId('inside')).not.toBeNull())
		expect(unlock).toHaveBeenLastCalledWith('ave maria', 'Tuesday')
	})

	it('checks again when what it checks changes', async () => {
		const place = $state({ name: 'Tuesday' })
		const check = vi.fn(async () => ({ access: 'open' as const, name: place.name }))
		gate({ check: () => check() })
		await settle()

		place.name = 'Wednesday'
		flushSync()

		expect(check).toHaveBeenCalledTimes(2)
	})

	it('checks again for a new place and ignores the old answer', async () => {
		let answerTuesday: (access: Access<Place>) => void = () => {}
		let answerWednesday: (access: Access<Place>) => void = () => {}
		const onopen = vi.fn()
		const props = $state({
			button: Button,
			signIn,
			children,
			onopen,
			check: () => new Promise<Access<Place>>((resolve) => (answerTuesday = resolve))
		})
		const target = document.createElement('div')
		document.body.append(target)
		const component = mount(AccessGate<Place>, { target, props })
		cleanup = () => unmount(component)
		flushSync()

		props.check = () => new Promise<Access<Place>>((resolve) => (answerWednesday = resolve))
		flushSync()
		answerWednesday({ access: 'open', name: 'Wednesday' })
		await vi.waitFor(() => expect(byTestId('inside')).not.toBeNull())

		answerTuesday({ access: 'open', name: 'Tuesday' })
		await new Promise((resolve) => setTimeout(resolve))
		flushSync()

		expect(onopen).toHaveBeenCalledExactlyOnceWith({ access: 'open', name: 'Wednesday' })
	})
})
