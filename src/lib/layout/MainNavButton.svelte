<script lang="ts">
	import type { MouseEventHandler } from 'svelte/elements'
	import type { NavItem } from './nav.ts'

	interface Props extends NavItem {
		onclick?: MouseEventHandler<HTMLAnchorElement>
	}

	let { href, label, icon: Icon, active, onclick }: Props = $props()
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -- callers pass resolved links -->
<a
	{href}
	{onclick}
	aria-label={label}
	aria-current={active ? 'page' : undefined}
	class="group relative flex size-12 items-center justify-center rounded-md transition-colors {active
		? 'text-text'
		: 'text-subtext-0 hover:text-text'}"
>
	<Icon size={24} weight={active ? 'fill' : 'regular'} />
	<span
		class="pointer-events-none absolute left-full ml-4 hidden whitespace-nowrap rounded bg-text px-2 py-1 text-[10px] text-base opacity-0 transition-opacity group-hover:opacity-100 2xl:block"
	>
		{label}
	</span>
</a>
