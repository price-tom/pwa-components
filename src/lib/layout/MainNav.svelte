<script lang="ts">
	import MainNavButton from './MainNavButton.svelte'
	import type { NavItem } from './nav.ts'

	let { items }: { items: NavItem[] } = $props()

	const activeIndex = $derived(items.findIndex((item) => item.active))
</script>

<nav
	aria-label="Main"
	class="fixed bottom-4 left-1/2 z-20 -translate-x-1/2 2xl:absolute 2xl:top-6 2xl:-left-14 2xl:translate-x-0 2xl:translate-y-4"
>
	<ul
		class="relative flex rounded-xl bg-base/75 shadow-sm backdrop-blur-sm 2xl:flex-col 2xl:bg-transparent 2xl:shadow-none 2xl:backdrop-blur-none"
		style:--nav-index={activeIndex}
	>
		{#each items as item (item.href)}
			<li class="list-none">
				<MainNavButton {...item} />
			</li>
		{/each}
		{#if activeIndex !== -1}
			<li
				aria-hidden="true"
				class="pointer-events-none absolute top-0 left-0 size-12 translate-x-[calc(var(--nav-index)*3rem)] list-none rounded-xl border transition-transform duration-500 ease-[cubic-bezier(0.34,1.2,0.64,1)] 2xl:translate-x-0 2xl:translate-y-[calc(var(--nav-index)*3rem)]"
			></li>
		{/if}
	</ul>
</nav>
