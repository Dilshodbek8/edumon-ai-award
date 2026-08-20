import { usePagination } from '@esm-front/shared/hooks';
import {
	EllipsesText,
	type ExtendedColumnDef,
	type OptionType,
	cn,
} from '@esm-front/shared-ui';
import type { EntHistoryType, TCourse } from '@esm-front/shared/types';
import {
	calculatePaginatedRowIndex,
	formatDateLocal,
	parseJSON,
} from '@esm-front/shared/utils';
import type { Row } from '@tanstack/react-table';
import { format } from 'date-fns';
import { MinusIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatPhoneNumberIntl } from 'react-phone-number-input';
import EntStatusBadge from '../../entity-status';
import checkIfDifferentFromPrevious from '../_utils/check-diffent-from-prev';

type Props = {
	courses: TCourse[];
	data: EntHistoryType[];
	genderOptions: OptionType[];
};

type EntHistoryColReturn = ExtendedColumnDef<EntHistoryType, string>[];

export function EntHistoryColumns(props: Props): EntHistoryColReturn {
	const { page, take } = usePagination();
	const { courses, data, genderOptions } = props;
	const { t } = useTranslation();

	function getPreviousRow(row: Row<EntHistoryType>): EntHistoryType | null {
		const prevRow = row.index > 0 ? data[row.index - 1] : null;
		return prevRow;
	}

	const columns: ExtendedColumnDef<EntHistoryType, string>[] = [
		{
			cellId: '0',
			accessorKey: 'order',
			header: 'Nº',
			width: 30,
			fixed: 'left',
			cell: ({ row }) =>
				calculatePaginatedRowIndex({ page, take, rowIndex: row?.index }),
		},
		{
			cellId: '1',
			accessorKey: 'name',
			header: t('FIO'),
			width: 235,
			cell: ({ row }) => {
				const prevRow = getPreviousRow(row);
				const isDifferent = checkIfDifferentFromPrevious(
					row.original,
					prevRow!,
					'name',
				);
				if (!row.original.name || !row.original.surname) return <MinusIcon />;
				return (
					<div className={cn({ 'text-vibrant-orange': isDifferent })}>
						<EllipsesText
							name={`${row?.original?.name} ${row?.original?.surname}`}
							side="bottom"
							align="center"
						/>
					</div>
				);
			},
		},
		{
			cellId: '2',
			accessorKey: 'email',
			header: t('Email'),
			width: 200,
			cell: ({ row }) => {
				const prevRow = getPreviousRow(row);
				const isDifferent = checkIfDifferentFromPrevious(
					row.original,
					prevRow!,
					'email',
				);

				if (!row.original.email) return <MinusIcon />;
				return (
					<div className={cn({ 'text-vibrant-orange': isDifferent })}>
						{row?.original?.email}
					</div>
				);
			},
		},
		{
			cellId: '3',
			accessorKey: 'phone_number',
			header: t('Tel'),
			width: 200,
			cell: ({ row }) => {
				const prevRow = getPreviousRow(row);
				const isDifferent = checkIfDifferentFromPrevious(
					row.original,
					prevRow!,
					'phone_number',
				);

				if (!row?.original?.phone_number) return <MinusIcon />;

				return (
					<div className={cn({ 'text-vibrant-orange': isDifferent })}>
						{formatPhoneNumberIntl(row?.original?.phone_number)}
					</div>
				);
			},
		},
		{
			cellId: '4',
			accessorKey: 'telegram_username',
			header: t('Telegram'),
			width: 235,
			cell: ({ row }) => {
				const prevRow = getPreviousRow(row);
				const isDifferent = checkIfDifferentFromPrevious(
					row.original,
					prevRow!,
					'telegram_username',
				);

				if (!row.original.telegram_username) return <MinusIcon />;

				return (
					<div className={cn({ 'text-vibrant-orange': isDifferent })}>
						{row?.original?.telegram_username}
					</div>
				);
			},
		},
		{
			cellId: '5',
			accessorKey: 'gender',
			header: t('Jinsi'),
			width: 180,
			cell: ({ row }) => {
				const prevRow = getPreviousRow(row);
				const isDifferent = checkIfDifferentFromPrevious(
					row.original,
					prevRow!,
					'gender',
				);

				if (!row.original.gender) return <MinusIcon />;

				return (
					<div className={cn({ 'text-vibrant-orange': isDifferent })}>
						{
							genderOptions.find((gender) => gender.value === row?.original?.gender)
								?.label
						}
					</div>
				);
			},
		},
		{
			cellId: '6',
			accessorKey: 'birth_day',
			header: t("Tug'ilgan kuni"),
			width: 150,
			cell: ({ row }) => {
				const prevRow = getPreviousRow(row);
				const isDifferent = checkIfDifferentFromPrevious(
					row.original,
					prevRow!,
					'birth_day',
				);

				if (!row.original.birth_day) return <MinusIcon />;

				return (
					<div className={cn({ 'text-vibrant-orange': isDifferent })}>
						{row?.original?.birth_day ? (
							formatDateLocal(row?.original?.birth_day)
						) : (
							<MinusIcon />
						)}
					</div>
				);
			},
		},
		{
			cellId: '7',
			accessorKey: 'status',
			header: t('Holati'),
			width: 235,
			cell: ({ row }) => {
				if (!row?.original?.status) return <MinusIcon />;
				return <EntStatusBadge status={row?.original?.status} />;
			},
		},
		{
			cellId: '8',
			accessorKey: 'manager_id',
			header: t('Xodim'),
			width: 235,
			cell: ({ row }) => {
				const prevRow = getPreviousRow(row);
				const isDifferent = checkIfDifferentFromPrevious(
					row.original,
					prevRow!,
					'manager_id',
				);
				if (!row?.original?.manager) return <MinusIcon />;
				return (
					<div className={cn({ 'text-vibrant-orange': isDifferent })}>
						{`${row?.original?.manager?.first_name} ${row?.original?.manager?.last_name}`}
					</div>
				);
			},
		},
		{
			cellId: '9',
			accessorKey: 'lead_section',
			header: t("Bo'lim"),
			width: 235,
			cell: ({ row }) => {
				const prevRow = getPreviousRow(row);
				const isDifferent = checkIfDifferentFromPrevious(
					row.original,
					prevRow!,
					'lead_section',
				);
				if (!parseJSON(row?.original?.lead_section)) return <MinusIcon />;
				return (
					<div className={cn({ 'text-vibrant-orange': isDifferent })}>
						{parseJSON(row?.original?.lead_section)?.title}
					</div>
				);
			},
		},
		{
			cellId: '10',
			accessorKey: 'lead_source',
			header: t('Manba'),
			width: 235,
			cell: ({ row }) => {
				const prevRow = getPreviousRow(row);
				const isDifferent = checkIfDifferentFromPrevious(
					row.original,
					prevRow!,
					'lead_source',
				);
				if (!parseJSON(row?.original?.lead_source)) return <MinusIcon />;
				return (
					<div className={cn({ 'text-vibrant-orange': isDifferent })}>
						{parseJSON(row?.original?.lead_source)?.name}
					</div>
				);
			},
		},
		{
			cellId: '11',
			accessorKey: 'course_id',
			header: t('Kurs'),
			width: 235,
			cell: ({ row }) => {
				const prevRow = row.index > 0 ? data[row.index - 1] : null;
				const isDifferent = checkIfDifferentFromPrevious(
					row.original,
					prevRow!,
					'course_id',
				);
				const course = courses?.find(
					(course) => course?.id === row?.original?.course_id,
				);
				if (!course) return <MinusIcon />;
				return (
					<div className={cn({ 'text-vibrant-orange': isDifferent })}>
						<EllipsesText side="bottom" align="start" name={course?.name} />
					</div>
				);
			},
		},
		{
			cellId: '12',
			accessorKey: 'updated_by',
			header: t('Tomonidan yangilangan'),
			width: 235,
			fixed: 'right',
			cell: ({ row }) => {
				const prevRow = getPreviousRow(row);
				const isDifferent = checkIfDifferentFromPrevious(
					row.original,
					prevRow!,
					'updated_by',
				);
				if (!row?.original?.updated_by) return <MinusIcon />;
				return (
					<div className={cn({ 'text-vibrant-orange': isDifferent })}>
						{row?.original?.updated_by?.first_name}&nbsp;
						{row?.original?.updated_by?.last_name}
					</div>
				);
			},
		},
		{
			cellId: '13',
			accessorKey: 'created_at',
			header: t("So'nggi holati"),
			width: 180,
			fixed: 'right',
			cell: ({ row }) => {
				return format(row?.original?.created_at, 'dd.MM.yyyy HH:mm:ss');
			},
		},
	];

	return columns;
}
