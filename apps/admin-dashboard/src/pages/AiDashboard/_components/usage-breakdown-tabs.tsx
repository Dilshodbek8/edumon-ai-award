import type { AiUsageAnalyticsView } from '@esm-front/shared';
import {
	Badge,
	DataTable,
	type ExtendedColumnDef,
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from '@esm-front/shared-ui';
import { useMemo } from 'react';
import { formatTokens, formatUsd } from '../utils';

type OrgRow = AiUsageAnalyticsView['by_organization'][number];
type ActionRow = AiUsageAnalyticsView['by_action'][number];
type ModelRow = AiUsageAnalyticsView['by_model'][number];

const usd = (getValue: () => unknown) => (
	<div className="text-right text-sm font-medium">
		{formatUsd(getValue() as number)}
	</div>
);
const tokens = (getValue: () => unknown) => (
	<div className="text-right text-sm">{formatTokens(getValue() as number)}</div>
);

export const UsageBreakdownTabs = ({
	data,
}: {
	data: AiUsageAnalyticsView;
}) => {
	const orgRows = useMemo(
		() =>
			[...data.by_organization].sort((a, b) =>
				a.is_admin === b.is_admin ? b.real_cost - a.real_cost : a.is_admin ? -1 : 1,
			),
		[data.by_organization],
	);

	const orgColumns: ExtendedColumnDef<OrgRow, unknown>[] = [
		{
			accessorKey: 'organization_name',
			header: 'Organization',
			cell: ({ row }) => (
				<div className="flex items-center gap-2 text-sm font-medium">
					{row.original.organization_name ?? row.original.organization_id}
					{row.original.is_admin && <Badge variant="secondary">Admin</Badge>}
				</div>
			),
		},
		{
			accessorKey: 'input_tokens',
			header: 'Input',
			cell: ({ getValue }) => tokens(getValue),
		},
		{
			accessorKey: 'output_tokens',
			header: 'Output',
			cell: ({ getValue }) => tokens(getValue),
		},
		{
			accessorKey: 'real_cost',
			header: 'Real cost',
			cell: ({ getValue }) => usd(getValue),
		},
		{
			accessorKey: 'billed',
			header: 'Billed',
			cell: ({ getValue }) => usd(getValue),
		},
		{
			accessorKey: 'profit',
			header: 'Profit',
			cell: ({ getValue }) => usd(getValue),
		},
	];

	const actionColumns: ExtendedColumnDef<ActionRow, unknown>[] = [
		{
			accessorKey: 'action_type',
			header: 'Action',
			cell: ({ getValue }) => (
				<div className="text-sm font-medium">{(getValue() as string) ?? '—'}</div>
			),
		},
		{
			accessorKey: 'input_tokens',
			header: 'Input',
			cell: ({ getValue }) => tokens(getValue),
		},
		{
			accessorKey: 'output_tokens',
			header: 'Output',
			cell: ({ getValue }) => tokens(getValue),
		},
		{
			accessorKey: 'real_cost',
			header: 'Real cost',
			cell: ({ getValue }) => usd(getValue),
		},
		{
			accessorKey: 'billed',
			header: 'Billed',
			cell: ({ getValue }) => usd(getValue),
		},
		{
			accessorKey: 'profit',
			header: 'Profit',
			cell: ({ getValue }) => usd(getValue),
		},
	];

	const modelColumns: ExtendedColumnDef<ModelRow, unknown>[] = [
		{
			accessorKey: 'model_name',
			header: 'Model',
			cell: ({ row }) => (
				<div className="text-sm font-medium">
					{row.original.provider} · {row.original.model_name}
				</div>
			),
		},
		{
			accessorKey: 'input_tokens',
			header: 'Input',
			cell: ({ getValue }) => tokens(getValue),
		},
		{
			accessorKey: 'output_tokens',
			header: 'Output',
			cell: ({ getValue }) => tokens(getValue),
		},
		{
			accessorKey: 'real_cost',
			header: 'Real cost',
			cell: ({ getValue }) => usd(getValue),
		},
		{
			accessorKey: 'billed',
			header: 'Billed',
			cell: ({ getValue }) => usd(getValue),
		},
		{
			accessorKey: 'profit',
			header: 'Profit',
			cell: ({ getValue }) => usd(getValue),
		},
	];

	const empty = {
		title: 'No usage',
		subtitle: 'No AI usage in the selected range.',
	};

	return (
		<Tabs defaultValue="org" className="mt-4">
			<TabsList>
				<TabsTrigger value="org">By organization</TabsTrigger>
				<TabsTrigger value="action">By action</TabsTrigger>
				<TabsTrigger value="model">By model</TabsTrigger>
			</TabsList>
			<TabsContent value="org">
				<DataTable columns={orgColumns} data={orgRows} empty={empty} />
			</TabsContent>
			<TabsContent value="action">
				<DataTable columns={actionColumns} data={data.by_action} empty={empty} />
			</TabsContent>
			<TabsContent value="model">
				<DataTable columns={modelColumns} data={data.by_model} empty={empty} />
			</TabsContent>
		</Tabs>
	);
};
