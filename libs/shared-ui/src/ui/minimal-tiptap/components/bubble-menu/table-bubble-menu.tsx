import type { Editor } from '@tiptap/core';
import { isActive } from '@tiptap/core';
import { BubbleMenu } from '@tiptap/react';
import { Combine, Minus, Plus, Split, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { GetReferenceClientRect } from 'tippy.js';
import { sticky } from 'tippy.js';
import { Separator } from '../../../seperator';
import { ActionButton, type ActionButtonProps } from '../action-button';

export interface TableBubbleMenuProps {
	editor: Editor;
	disabled?: boolean;
	actions?: ActionButtonProps[];
	hiddenActions?: string[];
}

function TableBubbleMenu({
	editor,
	disabled,
	actions,
	hiddenActions = [],
}: TableBubbleMenuProps) {
	const { t } = useTranslation();

	const shouldShow = ({ editor }: { editor: Editor }) => {
		return isActive(editor.view.state, 'table');
	};

	const isHidden = (key: string) => hiddenActions.includes(key);

	const tableActions = {
		column: [
			{
				key: 'addColumnBefore',
				action: () => editor.chain().focus().addColumnBefore().run(),
				canExecute: () => editor?.can()?.addColumnBefore?.(),
				icon: <Plus className="w-4 h-4" />,
				tooltip: t("Chapga ustun qo'shish"),
			},
			{
				key: 'addColumnAfter',
				action: () => editor.chain().focus().addColumnAfter().run(),
				canExecute: () => editor?.can()?.addColumnAfter?.(),
				icon: <Plus className="w-4 h-4" />,
				tooltip: t("O'ngga ustun qo'shish"),
			},
			{
				key: 'deleteColumn',
				action: () => editor.chain().focus().deleteColumn().run(),
				canExecute: () => editor?.can()?.deleteColumn?.(),
				icon: <Minus className="w-4 h-4" />,
				tooltip: t("Ustunni o'chirish"),
			},
		],
		row: [
			{
				key: 'addRowAbove',
				action: () => editor.chain().focus().addRowBefore().run(),
				canExecute: () => editor?.can()?.addRowBefore?.(),
				icon: <Plus className="w-4 h-4" />,
				tooltip: t("Yuqoriga qator qo'shish"),
			},
			{
				key: 'addRowBelow',
				action: () => editor.chain().focus().addRowAfter().run(),
				canExecute: () => editor?.can()?.addRowAfter?.(),
				icon: <Plus className="w-4 h-4" />,
				tooltip: t("Pastga qator qo'shish"),
			},
			{
				key: 'deleteRow',
				action: () => editor.chain().focus().deleteRow().run(),
				canExecute: () => editor?.can()?.deleteRow?.(),
				icon: <Minus className="w-4 h-4" />,
				tooltip: t("Qatorni o'chirish"),
			},
		],
		cell: [
			{
				key: 'mergeCells',
				action: () => editor.chain().focus().mergeCells().run(),
				canExecute: () => editor?.can()?.mergeCells?.(),
				icon: <Combine className="w-4 h-4" />,
				tooltip: t('Katakchalarni birlashtirish'),
			},
			{
				key: 'splitCells',
				action: () => editor.chain().focus().splitCell().run(),
				canExecute: () => editor?.can()?.splitCell?.(),
				icon: <Split className="w-4 h-4" />,
				tooltip: t('Katakchani ajratish'),
			},
		],
		table: [
			{
				key: 'deleteTable',
				action: () => editor.chain().focus().deleteTable().run(),
				canExecute: () => editor?.can()?.deleteTable?.(),
				icon: <Trash2 className="w-4 h-4" />,
				tooltip: t("Jadvalni o'chirish"),
			},
		],
	};

	const getReferenceClientRect: GetReferenceClientRect = () => {
		const {
			view,
			state: {
				selection: { from },
			},
		} = editor;
		const node = view.domAtPos(from).node as HTMLElement;

		const tableWrapper = node?.closest?.('.tableWrapper');
		if (!tableWrapper) {
			return new DOMRect(-1000, -1000, 0, 0);
		}

		return tableWrapper.getBoundingClientRect();
	};

	const renderActionGroup = (
		actions: typeof tableActions.column,
		showSeparator = true,
	) => {
		const visibleActions = actions.filter((action) => !isHidden(action.key));

		if (visibleActions.length === 0) return null;

		return (
			<>
				{visibleActions.map((action) => (
					<ActionButton
						key={action.key}
						action={action.action}
						disabled={!action.canExecute()}
						icon={action.icon}
						tooltip={action.tooltip}
						tooltipOptions={{ side: 'bottom', sideOffset: 8 }}
					/>
				))}
				{showSeparator && (
					<Separator className="mx-1 my-2 h-4" orientation="vertical" />
				)}
			</>
		);
	};

	if (disabled) {
		return null;
	}

	return (
		<BubbleMenu
			editor={editor}
			pluginKey="table"
			shouldShow={shouldShow}
			updateDelay={0}
			tippyOptions={{
				offset: [0, 8],
				popperOptions: {
					modifiers: [{ name: 'flip', enabled: false }],
				},
				maxWidth: 'auto',
				getReferenceClientRect,
				plugins: [sticky],
				sticky: 'popper',
			}}
		>
			<div className="flex size-full min-w-32 flex-row items-center gap-0.5 rounded-lg border border-border bg-background p-2 leading-none shadow-sm">
				{renderActionGroup(tableActions.column)}
				{renderActionGroup(tableActions.row)}
				{renderActionGroup(tableActions.cell)}

				{tableActions.table
					.filter((action) => !isHidden(action.key))
					.map((action) => (
						<ActionButton
							key={action.key}
							action={action.action}
							disabled={!action.canExecute()}
							icon={action.icon}
							tooltip={action.tooltip}
							tooltipOptions={{ side: 'bottom', sideOffset: 8 }}
						/>
					))}

				{actions?.map((item, index) => (
					<ActionButton key={index} {...item} />
				))}
			</div>
		</BubbleMenu>
	);
}

export { TableBubbleMenu };
