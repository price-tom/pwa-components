import type { Component } from 'svelte'

export interface NavItem {
	href: string
	label: string
	icon: Component<{ size?: number; weight?: 'fill' | 'regular' }>
	active: boolean
}

/** Whether `pathname` is `href` or a page under it. */
export const isUnder = (pathname: string, href: string): boolean =>
	pathname === href || pathname.startsWith(`${href}/`)
