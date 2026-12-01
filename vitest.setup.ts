// jsdom has no modal dialogs, Web Animations or media queries, which the components use.
HTMLDialogElement.prototype.showModal = function () {
	this.setAttribute('open', '')
}
HTMLDialogElement.prototype.close = function () {
	this.removeAttribute('open')
}
// jsdom lays nothing out, so give every element a box for the dialog's focus checks.
Element.prototype.getClientRects = () => [new DOMRect(0, 0, 1, 1)] as unknown as DOMRectList
Element.prototype.getAnimations = () => []
Element.prototype.animate = function () {
	const animation = { playState: 'finished', onfinish: null as (() => void) | null, cancel() {} }
	queueMicrotask(() => animation.onfinish?.())
	return animation as unknown as Animation
}
window.matchMedia ??= (media: string) =>
	({
		matches: false,
		media,
		addEventListener() {},
		removeEventListener() {}
	}) as unknown as MediaQueryList
