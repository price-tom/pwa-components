import { cubicIn, cubicOut } from 'svelte/easing'

export const enter = { duration: 200, easing: cubicOut }
export const exit = { duration: 150, easing: cubicIn }
