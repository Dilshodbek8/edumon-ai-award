import type { Meta, StoryObj } from '@storybook/react';
import { LayoutTemplate } from 'lucide-react';
import type { ExtendedColumnDef } from '../types';
import { DataTable, DataTableColumnHeader } from '../ui/data-table';

interface User {
	id: number;
	name: string;
	age: number;
	country: string;
	aperiesAt: Date;
}

const sampleData: User[] = [
	{
		id: 1,
		name: 'Alice',
		age: 28,
		country: 'USA',
		aperiesAt: new Date('2023-01-01'),
	},
	{
		id: 2,
		name: 'Bob',
		age: 35,
		country: 'Canada',
		aperiesAt: new Date('2023-02-01'),
	},
	{
		id: 3,
		name: 'Charlie',
		age: 22,
		country: 'UK',
		aperiesAt: new Date('2023-03-01'),
	},
];

const columns: ExtendedColumnDef<User, any>[] = [
	{
		accessorKey: 'id',
		header: 'ID',
		cell: (info) => info.getValue(),
	},
	{
		accessorKey: 'name',
		header: 'Name',
		cell: (info) => <strong>{info.row?.original?.name}</strong>,
	},
	{
		accessorKey: 'age',
		header: 'Age',
		cell: (info) => `${info.getValue()} years`,
	},
	{
		accessorKey: 'country',
		header: 'Country',
		cell: (info) => info.getValue(),
	},
];

const meta: Meta<typeof DataTable<User, any>> = {
	title: 'Organisms/DataTable',
	component: DataTable<User, any>,
	args: {
		columns,
		data: sampleData,
		isLoading: false,
		empty: {
			icon: <LayoutTemplate />,
			subtitle: 'No data available',
			title: 'No data',
		},
		onRowClick: (row) => alert(`Clicked row: ${JSON.stringify(row)}`),
	},
};

export default meta;

export const Basic: StoryObj<typeof DataTable<User, any>> = {};

export const WithRowClickHandler: StoryObj<typeof DataTable<User, any>> = {
	args: {
		onRowClick: (row) => alert(`You clicked on ${row.name}`),
	},
};

export const DataTableLoadingState: StoryObj<typeof DataTable<User, any>> = {
	args: {
		isLoading: true,
	},
};

export const EmptyState: StoryObj<typeof DataTable<User, any>> = {
	args: {
		data: [],
	},
};

export const LargeDataset: StoryObj<typeof DataTable<User, any>> = {
	args: {
		data: Array.from({ length: 100 }, (_, i) => ({
			id: i + 1,
			name: `User ${i + 1}`,
			age: 20 + (i % 50),
			country: ['USA', 'Canada', 'UK', 'Germany'][i % 4],
			aperiesAt: new Date('2023-01-01'),
		})),
	},
};

export const CustomCellRenderers: StoryObj<typeof DataTable<User, any>> = {
	args: {
		columns: [
			...columns,
			{
				accessorKey: 'actions',
				header: 'Actions',
				cell: ({ row }) => (
					<button
						type="button"
						onClick={(event) => {
							event.stopPropagation();
							alert(`Editing user ${row.original.name}`);
						}}
						className="rounded bg-blue-500 px-2 py-1 text-white"
					>
						Edit
					</button>
				),
			},
		],
	},
};

export const WithSorting: StoryObj<typeof DataTable<User, any>> = {
	args: {
		columns: [
			{
				accessorKey: 'id',
				header: 'ID',
				cell: (info) => info.getValue(),
			},
			{
				accessorKey: 'name',
				header: 'Name',
				cell: (info) => <strong>{info.row?.original?.name}</strong>,
			},
			{
				accessorKey: 'age',
				header: ({ column }) => {
					return <DataTableColumnHeader column={column} title="Age" />;
				},
				cell: (info) => `${info.getValue()} years`,
			},
			{
				accessorKey: 'country',
				header: 'Country',
				cell: (info) => info.getValue(),
			},
		],
	},
};

export const WithFixedColumn: StoryObj<typeof DataTable<User, any>> = {
	args: {
		columns: [
			{
				accessorKey: 'id',
				header: 'ID',
				cell: (info) => info.getValue(),
				cellId: '0',
				width: 100,
			},
			{
				accessorKey: 'name',
				header: 'Name',
				cell: (info) => <strong>{info.row?.original?.name}</strong>,
				cellId: '1',
			},
			{
				accessorKey: 'age',
				header: ({ column }) => {
					return <DataTableColumnHeader column={column} title="Age" />;
				},
				cellId: '2',
				cell: (info) => `${info.getValue()} years`,
			},
			{
				accessorKey: 'country',
				header: 'Country',
				cell: (info) => info.getValue(),
				cellId: '3',
			},
			{
				accessorKey: 'apperiesAt',
				header: 'Apperias At',
				cell: (info) => {
					return <>{info.getValue()}</>;
				},
				cellId: '4',
			},
			{
				accessorKey: 'actions',
				header: 'Actions',
				fixed: 'right',
				cellId: '5',
				width: 100,
				cell: ({ row }) => (
					<button
						type="button"
						onClick={(event) => {
							event.stopPropagation();
							alert(`Editing user ${row.original.name}`);
						}}
						className="rounded bg-blue-500 px-2 py-1 text-white"
					>
						Edit
					</button>
				),
			},
		],
	},
};
