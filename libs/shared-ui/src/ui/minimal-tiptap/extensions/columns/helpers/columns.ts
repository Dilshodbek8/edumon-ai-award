import { findParentNode } from '@tiptap/core';
import { Node, type NodeType, type Schema } from '@tiptap/pm/model';
import {
	type EditorState,
	TextSelection,
	type Transaction,
} from '@tiptap/pm/state';
import { Column } from '../column';
import { MultiColumn } from '../multi-column';

export function createColumn(
	colType: NodeType,
	index: number,
	colContent = null,
) {
	if (colContent) {
		return colType.createChecked({ index }, colContent);
	}

	return colType.createAndFill({ index });
}

export function getColumnsNodeTypes(schema: Schema<any, any>): {
	columns: NodeType;
	column: NodeType;
} {
	if (schema.cached.columnsNodeTypes) {
		return schema.cached.columnsNodeTypes;
	}

	const roles = {
		columns: schema.nodes.columns,
		column: schema.nodes.column,
	};

	schema.cached.columnsNodeTypes = roles;

	return roles;
}

export function createColumns(
	schema: Schema<any, any>,
	colsCount: number,
	colContent = null,
) {
	const types = getColumnsNodeTypes(schema);
	const cols = [];

	for (let index = 0; index < colsCount; index += 1) {
		const col = createColumn(types.column, index, colContent);

		if (col) {
			cols.push(col);
		}
	}

	return types.columns.createChecked({ cols: colsCount }, cols);
}

export function addOrDeleteCol({
	state,
	dispatch,
	type,
}: {
	state: EditorState;
	dispatch: any;
	type: 'addBefore' | 'addAfter' | 'delete';
}) {
	const maybeColumns = findParentNode(
		(node: Node) => node.type.name === MultiColumn.name,
	)(state.selection);
	const maybeColumn = findParentNode(
		(node: Node) => node.type.name === Column.name,
	)(state.selection);

	if (dispatch && maybeColumns && maybeColumn) {
		const cols = maybeColumns.node;
		const colIndex = maybeColumn.node.attrs.index;
		const colsJSON = cols.toJSON();

		let nextIndex = colIndex;

		if (type === 'delete') {
			nextIndex = colIndex - 1;
			colsJSON.content.splice(colIndex, 1);
		} else {
			nextIndex = type === 'addBefore' ? colIndex : colIndex + 1;
			colsJSON.content.splice(nextIndex, 0, {
				type: 'column',
				attrs: {
					index: colIndex,
				},
				content: [
					{
						type: 'paragraph',
					},
				],
			});
		}

		colsJSON.attrs.cols = colsJSON.content.length;

		colsJSON.content.forEach((colJSON: any, index: any) => {
			colJSON.attrs.index = index;
		});

		const nextCols = Node.fromJSON(state.schema, colsJSON);

		let nextSelectPos = maybeColumns.pos;
		nextCols.content.forEach((col, _pos, index) => {
			if (index < nextIndex) {
				nextSelectPos += col.nodeSize;
			}
		});

		const tr = state.tr.setTime(Date.now());

		tr
			.replaceWith(
				maybeColumns.pos,
				maybeColumns.pos + maybeColumns.node.nodeSize,
				nextCols,
			)
			.setSelection(TextSelection.near(tr.doc.resolve(nextSelectPos)));

		dispatch(tr);
	}

	return true;
}

export function gotoCol({
	state,
	dispatch,
	type,
}: {
	state: EditorState;
	dispatch: (tr: Transaction) => void;
	type: 'before' | 'after';
}) {
	const maybeColumns = findParentNode(
		(node: Node) => node.type.name === MultiColumn.name,
	)(state.selection);
	const maybeColumn = findParentNode(
		(node: Node) => node.type.name === Column.name,
	)(state.selection);

	if (dispatch && maybeColumns && maybeColumn) {
		const cols = maybeColumns.node;
		const colIndex = maybeColumn.node.attrs.index;

		let nextIndex = 0;

		if (type === 'before') {
			nextIndex = (colIndex - 1 + cols.attrs.cols) % cols.attrs.cols;
		} else {
			nextIndex = (colIndex + 1) % cols.attrs.cols;
		}

		let nextSelectPos = maybeColumns.pos;
		cols.content.forEach((col, _pos, index) => {
			if (index < nextIndex) {
				nextSelectPos += col.nodeSize;
			}
		});

		const tr = state.tr.setTime(Date.now());

		tr.setSelection(TextSelection.near(tr.doc.resolve(nextSelectPos)));
		dispatch(tr);
		return true;
	}

	return false;
}
