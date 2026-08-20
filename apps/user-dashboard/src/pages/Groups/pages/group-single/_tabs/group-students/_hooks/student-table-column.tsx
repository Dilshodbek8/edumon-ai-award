import { useDeviceWidth } from '@esm-front/shared/hooks';
import {
	type ExtendedColumnDef,
	FinancialSituationBadge,
	GroupOfStudentBadge,
	StudentNameCell,
} from '@esm-front/shared-ui';
import {
	CurrencyEnums,
	type FinancialStatusEnum,
	type GroupOfStudentEnum,
} from '@esm-front/shared/enum';
import type { GroupStudent } from '@esm-front/shared/types';
import { formatAmount, formatNumberWithSpace } from '@esm-front/shared/utils';
import { CoinsIcon, MinusIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatPhoneNumberIntl } from 'react-phone-number-input';
import { StudentColumnsActions } from '../_components/student-columns-actions';

export default function useGroupStudentsCols() {
	const { t } = useTranslation();

	const { isMobile } = useDeviceWidth();

	const columns: ExtendedColumnDef<GroupStudent, string>[] = [
		{
			cellId: '0',
			accessorKey: 'order',
			header: 'Nº',
			width: 30,
			fixed: 'left',
			cell: ({ row }) => row.index + 1,
		},
		{
			cellId: '1',
			accessorKey: 'first_name',
			header: t('FIO'),
			cell: ({ row }) => {
				const student = row.original.student;
				return (
					<StudentNameCell
						firstName={student?.first_name}
						lastName={student?.last_name}
					/>
				);
			},
		},
		{
			cellId: '2',
			accessorKey: 'phone_number',
			header: t('Tel'),
			cell: ({ row }) => {
				const student = row.original.student;
				return <p>{formatPhoneNumberIntl(student?.phone_number as string)}</p>;
			},
		},
		{
			cellId: '3',
			accessorKey: 'status_in_group',
			header: t('Holati'),
			cell: ({ row }) => {
				return (
					<GroupOfStudentBadge
						status={row.original.status_in_group as GroupOfStudentEnum}
					/>
				);
			},
		},
		{
			cellId: '4',
			accessorKey: 'financial_status_in_group',
			header: t('Moliyaviy holati'),
			cell: ({ row }) => {
				return (
					<FinancialSituationBadge
						financial_status_in_group={
							row.original.financial_status_in_group as FinancialStatusEnum
						}
					/>
				);
			},
		},
		{
			cellId: '6',
			accessorKey: 'coins',
			header: t('Coinlar'),
			cell: ({ row }) => {
				const coins = row.original.coins;
				if (!coins && coins !== 0)
					return <MinusIcon className="text-muted-foreground/40" />;
				return (
					<div className="flex items-center gap-1.5">
						<CoinsIcon className="h-4 w-4 text-amber-500" />
						<span className="font-semibold tabular-nums text-amber-700 dark:text-amber-400">
							{formatNumberWithSpace(coins)}
						</span>
					</div>
				);
			},
		},
		{
			cellId: '5',
			accessorKey: 'balance',
			header: t('Talaba balansi'),
			cell: ({ row }) => {
				if (!row.original.balance) return <MinusIcon />;
				return (
					<p
						className={`${row?.original?.balance! < 0 ? 'text-destructive' : 'text-green-500'} font-bold`}
					>
						{formatAmount(row?.original?.balance!, CurrencyEnums.UZS)}
					</p>
				);
			},
		},
		{
			cellId: '7',
			accessorKey: 'actions',
			header: t('Amallar'),
			fixed: 'right',
			cell: ({ row }) => {
				return <StudentColumnsActions row={row?.original} />;
			},
		},
	];
	return { columns };
}
