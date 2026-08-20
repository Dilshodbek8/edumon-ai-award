import {
	Button,
	DataTableColumnHeader,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type { SalaryCalculationResult } from '@esm-front/shared/types';
import { formatCurrency } from '@esm-front/shared/utils';
import { CalendarClock, TriangleAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { TabelStaffInfo } from '../components/staff-tabel-drawer';

export interface AttendanceStaffMeta extends TabelStaffInfo {
	/** Expected hours for the selected period (working days × daily norm × stavka). */
	periodNormHours: number;
}

interface Options {
	attendanceStaff?: Map<string, AttendanceStaffMeta>;
	onOpenTabel?: (info: TabelStaffInfo) => void;
}

export function useSalaryDetailsCols({
	attendanceStaff,
	onOpenTabel,
}: Options = {}) {
	const { t } = useTranslation();

	const cols: ExtendedColumnDef<SalaryCalculationResult, string>[] = [
		{
			cellId: '0',
			accessorKey: 'order',
			header: 'Nº',
			width: 30,
			cell: ({ row }) => {
				return row?.index + 1;
			},
		},

		{
			cellId: '1',
			accessorKey: 'staff',
			width: 200,
			header: t('Xodim ismi'),
			cell: ({ row }) => {
				return <p>{row?.original?.staff?.first_name}</p>;
			},
		},
		{
			cellId: '2',
			accessorKey: 'staff.last_name',
			header: t('Xodim familyasi'),
			width: 200,
			cell: ({ row }) => {
				return <p>{row?.original?.staff?.last_name}</p>;
			},
		},

		{
			cellId: '3a',
			accessorKey: 'breakdown.worker_component.total',
			width: 160,
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title={t("Qat'iy maosh")} />
			),
			cell: ({ row }) => (
				<p>
					{formatCurrency(
						row?.original?.breakdown?.worker_component?.total ?? 0,
						'uz-UZ',
						'UZS',
						0,
					)}
				</p>
			),
		},
		{
			cellId: '3b',
			accessorKey: 'breakdown.group_components_total',
			width: 160,
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title={t('Guruhlar bo’yicha')} />
			),
			cell: ({ row }) => (
				<p>
					{formatCurrency(
						row?.original?.breakdown?.group_components_total ?? 0,
						'uz-UZ',
						'UZS',
						0,
					)}
				</p>
			),
		},
		{
			cellId: '3c',
			accessorKey: 'attendance_hours',
			width: 170,
			header: t('Davomat soatlari'),
			cell: ({ row }) => {
				const meta = attendanceStaff?.get(row.original?.staff_id);
				if (!meta) return <p className="text-muted-foreground">—</p>;

				const paidAmount =
					row.original?.breakdown?.worker_component?.attendance_hourly ?? 0;
				const hours =
					meta.hourlyRate > 0
						? Math.round((paidAmount / meta.hourlyRate) * 100) / 100
						: 0;
				const isLow =
					meta.periodNormHours > 0 && hours < meta.periodNormHours * 0.3;

				return (
					<div className="flex items-center gap-1.5">
						<span className="tabular-nums">
							{hours} / {Math.round(meta.periodNormHours)} {t('soat')}
						</span>
						{isLow && (
							<TriangleAlert
								className="size-4 text-amber-500"
								aria-label={t('Davomat soatlari kam — soatlarni kiriting')}
							/>
						)}
						{onOpenTabel && (
							<Button
								type="button"
								variant="ghost"
								size="icon"
								className="size-7"
								title={t('Soatlarni tahrirlash')}
								onClick={(event) => {
									event.stopPropagation();
									onOpenTabel(meta);
								}}
							>
								<CalendarClock className="size-4" />
							</Button>
						)}
					</div>
				);
			},
		},
		{
			cellId: '3',
			accessorKey: 'net_amount',
			width: 180,
			header: ({ column }) => {
				return (
					<DataTableColumnHeader column={column} title={t('Umumiy ish haqi')} />
				);
			},
			cell: ({ row }) => {
				const total = row?.original?.net_amount ?? 0;
				return <p>{formatCurrency(total, 'uz-UZ', 'UZS', 0)}</p>;
			},
		},
	];

	return {
		cols,
	};
}
