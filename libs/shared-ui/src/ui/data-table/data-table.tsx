import {
	flexRender,
	getCoreRowModel,
	getFacetedRowModel,
	getFacetedUniqueValues,
	getFilteredRowModel,
	getSortedRowModel,
	useReactTable,
	type ColumnFiltersState,
	type HeaderGroup,
	type Row,
	type SortingState,
	type VisibilityState,
} from '@tanstack/react-table';
import React, { useState } from 'react';
import { getCommonPinningStyles, type FixedColType } from '../../lib';
import { cn } from '../../lib/utils';
import type { DataTableProps, ExtendedColumnDef } from '../../types';
import { Skeleton } from '../skeleton';
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
	TableSpan,
} from '../table';
import { useDragToScroll } from './_hooks/useDragToScroll';
import useFixedColumns from './_hooks/useFixedColumns';
import { EmptyContent } from './empty-content';

interface TableRowProps<TData, TValue> {
	row: Row<TData>;
	onRowClick?: (data: TData) => void;
	fixedColumn: Record<number, FixedColType>;
	columns: ExtendedColumnDef<TData, TValue>[];
}

const MemoizedTableRow = React.memo(
	<TData, TValue>({
		row,
		onRowClick,
		fixedColumn,
		columns,
	}: TableRowProps<TData, TValue>) => {
		return (
			<TableRow
				className={cn('even:bg-layout-background bg-background group', {
					'cursor-pointer': onRowClick,
				})}
				onClick={() => onRowClick?.(row.original)}
				data-state={row.getIsSelected() && 'selected'}
			>
				{row.getVisibleCells().map((cell, i: number) => {
					const styles = getCommonPinningStyles(fixedColumn, columns, i);
					return (
						<TableCell style={styles} key={cell.id}>
							<TableSpan className="font-normal">
								{flexRender(cell.column.columnDef.cell, cell.getContext())}
								{fixedColumn[i]?.fixed === 'left' ? (
									<span className="-z-[1] absolute top-0 right-0 h-full w-full bg-inherit shadow-[20px_0px_27px_-26px_rgba(34,60,80,0.8)] lg:shadow-none" />
								) : (
									<span className="-z-[1] absolute top-0 right-0 h-full w-full bg-inherit shadow-[-20px_0px_27px_-26px_rgba(34,60,80,0.8)] lg:shadow-none" />
								)}
							</TableSpan>
						</TableCell>
					);
				})}
			</TableRow>
		);
	},
) as <TData, TValue>(props: TableRowProps<TData, TValue>) => JSX.Element;

interface TableHeaderProps<TData, TValue> {
	headerGroup: HeaderGroup<TData>;
	fixedColumn: Record<number, FixedColType>;
	columns: ExtendedColumnDef<TData, TValue>[];
}

const MemoizedTableHeader = React.memo(
	<TData, TValue>({
		headerGroup,
		fixedColumn,
		columns,
	}: TableHeaderProps<TData, TValue>) => (
		<TableRow className="bg-layout-background">
			{headerGroup.headers.map((header, i: number) => {
				const styles = getCommonPinningStyles(fixedColumn, columns, i);

				return (
					<TableHead key={header.id} className="font-medium" style={styles}>
						<TableSpan>
							{header.isPlaceholder
								? null
								: flexRender(header.column.columnDef.header, header.getContext())}
							{fixedColumn[i]?.fixed === 'left' ? (
								<span className="-z-[2] absolute top-0 right-0 h-full w-full bg-inherit shadow-[20px_0px_34px_-26px_rgba(50,80,100,0.9)] lg:shadow-none" />
							) : (
								<span className="-z-[1] absolute top-0 right-0 h-full w-full bg-inherit shadow-[20px_0px_34px_-26px_rgba(34,60,80,0.8)] lg:shadow-none" />
							)}
						</TableSpan>
					</TableHead>
				);
			})}
		</TableRow>
	),
) as <TData, TValue>(props: TableHeaderProps<TData, TValue>) => JSX.Element;

function DataTableComponent<TData, TValue>(
	props: DataTableProps<TData, TValue>,
) {
	const [sorting, setSorting] = useState<SortingState>([]);
	const {
		columns,
		data = [],
		isLoading,
		empty,
		onRowClick,
		responsiveComponent,
		enableDragScroll = true,
	} = props;

	const [rowSelection, setRowSelection] = React.useState({});
	const [columnVisibility, setColumnVisibility] =
		React.useState<VisibilityState>({});
	const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
		[],
	);

	const fixedColumn = useFixedColumns(columns);
	const { containerRef, dragHandlers } = useDragToScroll();

	const tableData = data || [];

	const table = useReactTable({
		data: tableData,
		columns,
		state: {
			sorting,
			columnVisibility,
			rowSelection,
			columnFilters,
		},
		enableRowSelection: true,
		onRowSelectionChange: setRowSelection,
		onSortingChange: setSorting,
		onColumnFiltersChange: setColumnFilters,
		onColumnVisibilityChange: setColumnVisibility,
		getCoreRowModel: getCoreRowModel(),
		getFilteredRowModel: getFilteredRowModel(),
		getSortedRowModel: getSortedRowModel(),
		getFacetedRowModel: getFacetedRowModel(),
		getFacetedUniqueValues: getFacetedUniqueValues(),
	});

	const hasData = tableData.length > 0;

	return (
		<div className="my-2 w-full">
			{responsiveComponent && (
				<div className="block sm:hidden" key="mobile-view">
					{responsiveComponent}
				</div>
			)}

			<div
				className={
					responsiveComponent ? 'hidden sm:block relative' : 'block relative'
				}
				key="desktop-view"
			>
				{!isLoading && !hasData && <EmptyContent empty={empty} />}

				{hasData && !isLoading && (
					<div
						ref={enableDragScroll ? containerRef : undefined}
						className="rounded-md border overflow-auto"
						{...(enableDragScroll ? dragHandlers : {})}
					>
						<Table>
							<TableHeader>
								{table.getHeaderGroups().map((headerGroup) => (
									<MemoizedTableHeader
										key={headerGroup.id}
										headerGroup={headerGroup}
										fixedColumn={fixedColumn}
										columns={columns}
									/>
								))}
							</TableHeader>
							<TableBody>
								{table.getRowModel().rows.map((row) => (
									<MemoizedTableRow
										key={row.id}
										row={row}
										onRowClick={onRowClick}
										fixedColumn={fixedColumn}
										columns={columns}
									/>
								))}
							</TableBody>
						</Table>
					</div>
				)}

				{isLoading && (
					<div className="rounded-md border">
						<div className="border-b bg-layout-background px-4 py-3">
							<div className="flex gap-4">
								{Array.from({ length: columns.length }).map((_, i) => (
									<Skeleton key={i} className="h-4 flex-1" />
								))}
							</div>
						</div>
						{Array.from({ length: 5 }).map((_, i) => (
							<div key={i} className="border-b px-4 py-3 last:border-b-0">
								<div className="flex gap-4">
									{Array.from({ length: columns.length }).map((_, j) => (
										<Skeleton key={j} className="h-4 flex-1" />
									))}
								</div>
							</div>
						))}
					</div>
				)}
			</div>
		</div>
	);
}

export const DataTable = React.memo(DataTableComponent) as <TData, TValue>(
	props: DataTableProps<TData, TValue>,
) => JSX.Element;
