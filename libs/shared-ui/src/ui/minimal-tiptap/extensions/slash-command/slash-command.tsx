import { type Editor, Extension } from '@tiptap/core';
import { PluginKey } from '@tiptap/pm/state';
import { ReactRenderer } from '@tiptap/react';
import Suggestion, {
	type SuggestionKeyDownProps,
	type SuggestionProps,
} from '@tiptap/suggestion';
import tippy, { animateFill } from 'tippy.js';

import type { RefAttributes } from 'react';
import { slashCommandMenuGroupsList } from './groups';
import { MenuList } from './menu-list';
import type { MenuListProps } from './types';

const EXTENSIONNAME = 'slashCommand';
type TippyInstance = ReturnType<typeof tippy>;

type MenuListComponent = ReactRenderer<
	MenuListProps & RefAttributes<unknown>,
	object
>;

let popup: TippyInstance | undefined;

function hasOnKeyDown(
	ref: unknown,
): ref is { onKeyDown: (props: SuggestionKeyDownProps) => boolean } {
	return (
		!!ref &&
		typeof ref === 'object' &&
		'onKeyDown' in ref &&
		typeof ref.onKeyDown === 'function'
	);
}

export const SlashCommand = Extension.create({
	name: EXTENSIONNAME,

	priority: 200,

	onCreate() {
		popup = tippy('body', {
			interactive: true,
			trigger: 'manual',
			placement: 'bottom-start',
			animation: 'fade',
			theme: 'light',
			maxWidth: '16rem',
			offset: [16, 8],
			touch: 'hold',
			animateFill: true,
			zIndex: 9999,
			allowHTML: true,
			popperOptions: {
				strategy: 'absolute',
				modifiers: [
					{
						name: 'flip',
						enabled: false,
					},
				],
			},
			plugins: [animateFill],
		});
	},

	addProseMirrorPlugins() {
		return [
			Suggestion({
				editor: this.editor,
				char: '/',
				allowSpaces: true,
				startOfLine: true,
				pluginKey: new PluginKey(EXTENSIONNAME),
				allow: ({ state, range }) => {
					const $from = state.doc.resolve(range.from);
					const isRootDepth = $from.depth === 1;
					const isParagraph = $from.parent.type.name === 'paragraph';
					const isStartOfNode = $from.parent.textContent?.charAt(0) === '/';
					const isInColumn = this.editor.isActive('column');

					const afterContent = $from.parent.textContent?.substring(
						$from.parent.textContent?.indexOf('/'),
					);
					const isValidAfterContent = !afterContent?.endsWith('  ');

					return (
						((isRootDepth && isParagraph && isStartOfNode) ||
							(isInColumn && isParagraph && isStartOfNode)) &&
						isValidAfterContent
					);
				},
				command: ({
					editor,
					props,
				}: {
					editor: Editor;
					props: {
						action: (editor: Editor) => void;
					};
				}) => {
					const { view, state } = editor;
					const { $head, $from } = view.state.selection;

					const end = $from.pos;
					const from = $head?.nodeBefore
						? end -
							($head.nodeBefore.text?.substring($head.nodeBefore.text?.indexOf('/'))
								.length ?? 0)
						: $from.start();

					const tr = state.tr.deleteRange(from, end);
					view.dispatch(tr);

					props.action(editor);
					view.focus();
				},
				items: ({ query }: { query: string }) => {
					const withFilteredCommands = slashCommandMenuGroupsList.map((group) => ({
						...group,
						commands: group.commands
							.filter((item) => {
								const labelNormalized = item.label.toLowerCase().trim();
								const queryNormalized = query.toLowerCase().trim();

								if (item.aliases) {
									const aliases = item.aliases.map((alias) =>
										alias.toLowerCase().trim(),
									);

									return (
										labelNormalized.includes(queryNormalized) ||
										aliases.includes(queryNormalized)
									);
								}

								return labelNormalized.includes(queryNormalized);
							})
							.filter((command) =>
								command.shouldBeHidden ? !command.shouldBeHidden(this.editor) : true,
							),
					}));

					const withoutEmptyGroups = withFilteredCommands.filter((group) => {
						if (group.commands.length > 0) {
							return true;
						}

						return false;
					});

					const withEnabledSettings = withoutEmptyGroups.map((group) => ({
						...group,
						commands: group.commands.map((command) => ({
							...command,
							isEnabled: true,
						})),
					}));

					return withEnabledSettings;
				},
				render: () => {
					let component: MenuListComponent | undefined;
					let scrollHandler: (() => void) | null = null;

					const elementOffsetHeight = (component?.element as HTMLElement)
						?.offsetHeight;
					return {
						onStart: (props: SuggestionProps) => {
							component = new ReactRenderer(MenuList, {
								props,
								editor: props.editor,
							}) as MenuListComponent;

							const { view } = props.editor;

							const getReferenceClientRect = () => {
								if (!props.clientRect) {
									return props.editor.storage[EXTENSIONNAME].rect;
								}

								const rect = props.clientRect();

								if (!rect) {
									return props.editor.storage[EXTENSIONNAME].rect;
								}

								let yPos = rect.y;

								if (rect.top + elementOffsetHeight + 40 > window.innerHeight) {
									const diff = rect.top + elementOffsetHeight - window.innerHeight + 40;
									yPos = rect.y - diff;
								}

								// @see https://developer.mozilla.org/en-US/docs/Web/API/DOMRect/DOMRect
								// A DOMRect describes the size and position of a rectangle.
								return new DOMRect(rect.x, yPos, rect.width, rect.height);
							};

							scrollHandler = () => {
								popup?.[0].setProps({
									getReferenceClientRect,
								});
							};

							view.dom.parentElement?.addEventListener('scroll', scrollHandler);

							popup?.[0].setProps({
								getReferenceClientRect,
								appendTo: () => document.body,
								content: component?.element,
							});

							popup?.[0].show();
						},

						onUpdate(props: SuggestionProps) {
							component?.updateProps(props);

							const { view } = props.editor;

							const getReferenceClientRect = () => {
								if (!props.clientRect) {
									return props.editor.storage[EXTENSIONNAME].rect;
								}

								const rect = props.clientRect();

								if (!rect) {
									return props.editor.storage[EXTENSIONNAME].rect;
								}

								let yPos = rect.y;

								if (rect.top + elementOffsetHeight + 40 > window.innerHeight) {
									const diff = rect.top + elementOffsetHeight - window.innerHeight + 40;
									yPos = rect.y - diff;
								}

								return new DOMRect(rect.x, yPos, rect.width, rect.height);
							};

							const scrollHandler = () => {
								popup?.[0].setProps({
									getReferenceClientRect,
								});
							};

							view.dom.parentElement?.addEventListener('scroll', scrollHandler);

							props.editor.storage[EXTENSIONNAME].rect = props.clientRect
								? getReferenceClientRect()
								: {
										width: 0,
										height: 0,
										left: 0,
										top: 0,
										right: 0,
										bottom: 0,
									};
							popup?.[0].setProps({
								getReferenceClientRect,
							});
						},

						onKeyDown(props: SuggestionKeyDownProps) {
							if (props.event.key === 'Escape') {
								popup?.[0].hide();
								return true;
							}

							if (!popup?.[0].state.isShown) {
								popup?.[0].show();
							}

							const ref = (component as MenuListComponent)?.ref;
							if (hasOnKeyDown(ref)) {
								return ref.onKeyDown(props);
							}

							return false;
						},

						onExit(props) {
							popup?.[0].hide();
							if (scrollHandler) {
								const { view } = props.editor;
								view.dom.parentElement?.removeEventListener('scroll', scrollHandler);
							}
							component?.destroy();
						},
					};
				},
			}),
		];
	},

	addStorage() {
		return {
			rect: {
				width: 0,
				height: 0,
				left: 0,
				top: 0,
				right: 0,
				bottom: 0,
			},
		};
	},
});

export default SlashCommand;
