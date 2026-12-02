import { createRawSnippet, flushSync, mount, unmount } from 'svelte'
import { afterEach, describe, expect, it, vi } from 'vitest'
import AccessGate, { type Gate } from './AccessGate.svelte'
import type { Access } from './access.ts'
import { configureReturnTo, takeReturnTo } from './return-to.ts'

vi.mock('$app/navigation', () => ({ goto: vi.fn() }))

type Place = { name: string }

const children = createRawSnippet((open: () => Place) => ({
	render: () => `<p data-testid="inside">${open().name}</p>`
}))
const checking = createRawSnippet(() => ({ render: () => '<p data-testid="checking"></p>' }))

let shown: Gate | null = null
const closed = createRawSnippet((gate: () => Gate) => {
	shown = gate()
	return { render: () => `<p data-testid="gate-${gate().state}"></p>` }
})

let cleanup: (() => void) | null = null
afterEach(() => {
	cleanup?.()
	cleanup = null
	shown = null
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
		props: { checking, closed, children, ...props }
	})
	flushSync()
	cleanup = () => unmount(component)
	return component
}

const settle = () => vi.waitFor(() => expect(byTestId('checking')).toBeNull())

function current<S extends Gate['state']>(state: S) {
	expect(shown?.state).toBe(state)
	return shown as Extract<Gate, { state: S }>
}

describe('AccessGate', () => {
	it('draws the app’s checking snippet while it checks, then lets the visitor in', async () => {
		const onopen = vi.fn()
		gate({ check: async () => ({ access: 'open', name: 'Tuesday' }), onopen })

		expect(byTestId('checking')).not.toBeNull()
		await settle()

		expect(byTestId('inside')?.textContent).toBe('Tuesday')
		expect(onopen).toHaveBeenCalledWith({ access: 'open', name: 'Tuesday' })
	})

	it('asks a signed-out visitor to sign in and remembers where they were', async () => {
		configureReturnTo({ key: 'gate-test' })
		window.history.replaceState(null, '', '/tuesday?x=1')
		gate({ check: async () => ({ access: 'sign_in' }) })
		await settle()

		expect(byTestId('gate-sign_in')).not.toBeNull()
		expect(takeReturnTo()).toBe('/tuesday?x=1')
	})

	it('lets a visitor without access leave', async () => {
		const onleave = vi.fn()
		gate({ check: async () => ({ access: 'denied' }), onleave })
		await settle()

		current('denied').leave()

		expect(onleave).toHaveBeenCalledOnce()
	})

	it('treats a password it cannot take as no access', async () => {
		gate({ check: async () => ({ access: 'password', name: 'Tuesday' }) })
		await settle()

		expect(byTestId('gate-denied')).not.toBeNull()
	})

	it('checks again after a failure', async () => {
		const check = vi
			.fn<() => Promise<Access<Place>>>()
			.mockRejectedValueOnce(new Error('offline'))
			.mockResolvedValueOnce({ access: 'open', name: 'Tuesday' })
		gate({ check })
		await settle()

		current('error').retry()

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
		const password = current('password')
		expect(password.name).toBe('Tuesday')

		expect(await password.unlock('wrong')).toBe(false)
		expect(byTestId('inside')).toBeNull()

		expect(await password.unlock('ave maria')).toBe(true)
		flushSync()
		expect(byTestId('inside')).not.toBeNull()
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
			closed,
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
