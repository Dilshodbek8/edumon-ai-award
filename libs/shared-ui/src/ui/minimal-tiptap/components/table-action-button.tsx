import type { Editor } from '@tiptap/core';
import type { ReactNode } from 'react';
import type { ButtonViewReturnComponentProps } from '../types';
import { ActionButton } from './action-button';
import CreateTablePopover, {
	type CreateTableFnOptions,
} from './table/create-table-popover';

interface IPropsTableActionButton {
	editor: Editor;
	icon?: ReactNode;
	tooltip?: string;
	disabled?: boolean;
	color?: string;
	action?: ButtonViewReturnComponentProps['action'];
	isActive?: ButtonViewReturnComponentProps['isActive'];
}

function TableActionButton(props: IPropsTableActionButton) {
	function createTable(options: CreateTableFnOptions) {
		if (!props.disabled) {
			props.editor
				.chain()
				.focus()
				.insertTable({ ...options, withHeaderRow: false })
				.run();
		}
	}

	return (
		<CreateTablePopover createTable={createTable}>
			<ActionButton
				icon={props?.icon}
				tooltip={props?.tooltip}
				disabled={props?.disabled}
				color={props?.color}
				action={props?.action}
				isActive={props?.isActive}
			/>
		</CreateTablePopover>
	);
}

export default TableActionButton;
