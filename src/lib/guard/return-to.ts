// sessionStorage, unlike page state, survives the round trip through an OAuth provider.
let key = 'return-to'

/** Sets the sessionStorage key, so apps on one origin don't take each other's paths. */
export function configureReturnTo(options: { key: string }): void {
	key = options.key
}

export function rememberReturnTo(path: string): void {
	try {
		sessionStorage.setItem(key, path)
	} catch {
		return
	}
}

/** The remembered path, once: only a path on this site, never `//elsewhere`. */
export function takeReturnTo(): string | null {
	try {
		const path = sessionStorage.getItem(key)
		sessionStorage.removeItem(key)
		return path?.startsWith('/') && !path.startsWith('//') ? path : null
	} catch {
		return null
	}
}
