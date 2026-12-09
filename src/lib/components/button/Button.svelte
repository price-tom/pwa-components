<script lang="ts">
	import type { HTMLAnchorAttributes, HTMLButtonAttributes } from 'svelte/elements'
	import { press } from '../../interaction/press.ts'

	type Props = (
		| (Omit<HTMLButtonAttributes, 'onclick'> & { href?: undefined })
		| (Omit<HTMLAnchorAttributes, 'onclick'> & { href: string })
	) & {
		onclick?: (event: MouseEvent) => unknown
	}

	let { onclick, children, ...rest }: Props = $props()
</script>

{#if rest.href === undefined}
	<button type="button" data-button {...rest} {@attach press((event) => onclick?.(event))}>
		{@render children?.()}
	</button>
{:else}
	<a data-button {...rest} {@attach press((event) => onclick?.(event))}>
		{@render children?.()}
	</a>
{/if}
