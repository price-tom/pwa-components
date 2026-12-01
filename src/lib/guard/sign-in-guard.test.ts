import { isHttpError, isRedirect } from '@sveltejs/kit'
import { beforeEach, describe, expect, it } from 'vitest'
import { configureReturnTo, rememberReturnTo, takeReturnTo } from './return-to.ts'
import { signInGuard } from './sign-in-guard.ts'

const at = (address: string) => {
	const url = new URL(address, 'https://app.invalid')
	return { url: { pathname: url.pathname, search: url.search } }
}

async function outcome(load: Promise<void>) {
	try {
		await load
		return { stays: true }
	} catch (thrown) {
		if (isRedirect(thrown)) return { redirect: thrown.location }
		if (isHttpError(thrown)) return { status: thrown.status }
		throw thrown
	}
}

describe('signInGuard', () => {
	let signedIn: boolean
	const guard = (open?: (url: { pathname: string }) => boolean) =>
		signInGuard({
			start: async () => {},
			signedIn: () => signedIn,
			signInPath: '/a/hello',
			open
		})

	beforeEach(() => {
		configureReturnTo({ key: 'guard-test' })
		sessionStorage.clear()
		signedIn = false
	})

	it('lets a signed-in user stay', async () => {
		signedIn = true

		expect(await outcome(guard()(at('/a/create-group')))).toEqual({ stays: true })
	})

	it('sends a signed-out visitor to sign in, and back once they have', async () => {
		expect(await outcome(guard()(at('/a/create-group?x=1')))).toEqual({ redirect: '/a/hello' })

		signedIn = true
		expect(await outcome(guard()(at('/a/home')))).toEqual({ redirect: '/a/create-group?x=1' })
		expect(takeReturnTo()).toBeNull()
	})

	it('lets a signed-out visitor use an open page, and keeps their return path for later', async () => {
		rememberReturnTo('/tuesday')

		expect(await outcome(guard(() => true)(at('/a/home')))).toEqual({ stays: true })
		expect(takeReturnTo()).toBe('/tuesday')
	})

	it('fails with a 503 when the app cannot start', async () => {
		const load = signInGuard({
			start: () => Promise.reject(new Error('offline')),
			signedIn: () => true,
			signInPath: '/a/hello'
		})

		expect(await outcome(load(at('/a/home')))).toEqual({ status: 503 })
	})
})

describe('takeReturnTo', () => {
	it('refuses a path to another site', () => {
		rememberReturnTo('//elsewhere.invalid/phish')

		expect(takeReturnTo()).toBeNull()
	})
})
