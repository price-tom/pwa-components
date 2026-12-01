import { prefersReducedMotion } from 'svelte/motion'
import { fade, scale, type TransitionConfig } from 'svelte/transition'
import { enter, exit } from './motion'

interface Direction {
	direction: 'in' | 'out' | 'both'
}

function move(node: HTMLElement, { direction }: Direction, delay = 0) {
	const leaving = direction === 'out'
	node.inert = leaving
	const { duration, easing } = leaving ? exit : enter
	const still = prefersReducedMotion.current
	return { duration: still ? 0 : duration, delay: still ? 0 : delay, easing }
}

export function pop(
	node: HTMLElement,
	{ delay = 0 }: { delay?: number } = {},
	direction: Direction
): TransitionConfig {
	return scale(node, { start: 0.95, ...move(node, direction, delay) })
}

export function veil(node: HTMLElement, _params: unknown, direction: Direction): TransitionConfig {
	return fade(node, move(node, direction))
}
