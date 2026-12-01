import { error, redirect } from '@sveltejs/kit'
import { rememberReturnTo, takeReturnTo } from './return-to.ts'

type Address = { pathname: string; search: string }

export interface SignInGuardOptions {
	/** Starts the app, such as fetching the signed-in user. Called on every load, so make it idempotent. */
	start: () => Promise<void>
	signedIn: () => boolean
	signInPath: string
	/** Pages a signed-out visitor may use. None by default. */
	open?: (url: Address) => boolean
}

/**
 * A layout `load` that starts the app, sends a signed-out visitor to sign in and back again
 * afterwards, and fails with a 503 when the app can't start.
 */
export function signInGuard({
	start,
	signedIn,
	signInPath,
	open = () => false
}: SignInGuardOptions) {
	return async ({ url }: { url: Address }): Promise<void> => {
		try {
			await start()
		} catch (cause) {
			error(503, cause instanceof Error ? cause.message : 'The app could not start.')
		}
		const here = url.pathname + url.search
		if (!signedIn()) {
			if (open(url)) return
			rememberReturnTo(here)
			redirect(307, signInPath)
		}
		const returnTo = takeReturnTo()
		if (returnTo && returnTo !== here) redirect(307, returnTo)
	}
}
