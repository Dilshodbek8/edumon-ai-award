import { usePagination } from '@esm-front/shared/hooks';
import { Badge, Button, type ExtendedColumnDef } from '@esm-front/shared-ui';
import type { SalaryCalculationResult } from '@esm-front/shared/types';
import {
	calculatePaginatedRowIndex,
	formatCurrency,
} from '@esm-front/shared/utils';
import { CheckCircle2, DollarSign, FileText } from 'lucide-react';
import { useTranslation } from 'react-i18next';

type PayrollStatusType = 'DRAFT' | 'APPROVED' | 'PAID';

const STATUS_CONFIG: Record<
	PayrollStatusType,
	{
		variant: 'default' | 'secondary' | 'outline' | 'destructive';
		className: string;
		icon: typeof FileText;
	}
> = {
	DRAFT: {
		variant: 'outline',
		className: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
		icon: FileText,
	},
	APPROVED: {
		variant: 'default',
		className:
			'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
		icon: CheckCircle2,
	},
	PAID: {
		variant: 'default',
		className:
			'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
		icon: DollarSign,
	},
};

const STATUS_LABELS: Record<PayrollStatusType, string> = {
	DRAFT: 'Qoralama',
	APPROVED: 'Tasdiqlangan',
	PAID: "To'langan",
};

export function PayrollStatusBadge({
	status,
}: {
	readonly status: PayrollStatusType;
}) {
	const { t } = useTranslation();
	const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.DRAFT;
	const Icon = config.icon;

	return (
		<Badge variant={config.variant} className={`${config.className} gap-1`}>
			<Icon className="h-3 w-3" />
			{t(STATUS_LABELS[status] ?? status)}
		</Badge>
	);
}

type UsePayrollTableColsProps = {
	onViewDetails?: (id: string) => void;
};

export function usePayrollTableCols({
	onViewDetails,
}: UsePayrollTableColsProps = {}) {
	const { page, take } = usePagination();
	const { t } = useTranslation();

	const cols: ExtendedColumnDef<
		SalaryCalculationResult & {
			id?: string;
			status?: PayrollStatusType;
			confirmed_amount?: number;
			projected_amount?: number;
		},
		string
	>[] = [
		{
			cellId: 'order',
			accessorKey: 'order',
			header: 'No',
			width: 30,
			cell: ({ row }) =>
				calculatePaginatedRowIndex({ rowIndex: row.index, take, page }),
		},
		{
			cellId: 'staff_name',
			accessorKey: 'staff',
			width: 200,
			header: t('Xodim'),
			cell: ({ row }) => (
				<p>
					{row.original?.staff?.first_name} {row.original?.staff?.last_name}
				</p>
			),
		},
		{
			cellId: 'status',
			accessorKey: 'status',
			width: 140,
			header: t('Holati'),
			cell: ({ row }) => {
				const status =
					(row.original as { status?: PayrollStatusType }).status ?? 'DRAFT';
				return <PayrollStatusBadge status={status} />;
			},
		},
		{
			cellId: 'confirmed',
			accessorKey: 'confirmed_amount',
			width: 160,
			header: t('Tasdiqlangan'),
			cell: ({ row }) => {
				const amount =
					(row.original as { confirmed_amount?: number }).confirmed_amount ?? 0;
				return (
					<span className="text-blue-600 dark:text-blue-400 font-medium">
						{formatCurrency(amount, 'uz-UZ', 'UZS', 0)}
					</span>
				);
			},
		},
		{
			cellId: 'projected',
			accessorKey: 'projected_amount',
			width: 160,
			header: t('Prognoz'),
			cell: ({ row }) => {
				const amount =
					(row.original as { projected_amount?: number }).projected_amount ?? 0;
				return (
					<span className="text-amber-600 dark:text-amber-400 font-medium">
						{formatCurrency(amount, 'uz-UZ', 'UZS', 0)}
					</span>
				);
			},
		},
		{
			cellId: 'total',
			accessorKey: 'net_amount',
			width: 160,
			header: t('Umumiy'),
			cell: ({ row }) => (
				<span className="font-semibold">
					{formatCurrency(row.original?.net_amount ?? 0, 'uz-UZ', 'UZS', 0)}
				</span>
			),
		},
		{
			cellId: 'actions',
			accessorKey: 'actions',
			header: t('Amallar'),
			width: 80,
			cell: ({ row }) => (
				<Button
					variant="ghost"
					size="icon"
					className="h-max w-max"
					onClick={() => onViewDetails?.((row.original as { id?: string }).id ?? '')}
				>
					<FileText className="size-4" />
				</Button>
			),
		},
	];

	return cols;
}
