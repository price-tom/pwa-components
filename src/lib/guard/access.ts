/** What a gate learns about whether the visitor can come in. */
export type Access<Open extends object = object> =
	| { access: 'sign_in' }
	| ({ access: 'open' } & Open)
	| { access: 'password'; name: string }
	| { access: 'denied' }
	| { access: 'error' }

export type OpenAccess<Open extends object = object> = Extract<Access<Open>, { access: 'open' }>

/** A failed check: not found or forbidden means no access, anything else couldn't be checked. */
export const refused = (status?: number): Access<never> =>
	status === 403 || status === 404 ? { access: 'denied' } : { access: 'error' }
