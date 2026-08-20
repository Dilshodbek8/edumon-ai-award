import { useTranslationHook } from '@esm-front/shared/hooks';
import {
	DataTableColumnHeader,
	EllipsesText,
	type ExtendedColumnDef,
	GroupOfStudentBadge,
	cn,
} from '@esm-front/shared-ui';
import type { GroupOfStudentEnum } from '@esm-front/shared/enum';
import type { GroupHistory } from '@esm-front/shared/types';
import { formatCurrency, formatDateLocal } from '@esm-front/shared/utils';
import type { Row } from '@tanstack/react-table';
import { MinusIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

type Props = {
	data: GroupHistory[];
	previousRecord?: GroupHistory | null;
};

export function useGenerateGroupHistoryColumns({
	data,
	previousRecord,
}: Props) {
	const { t } = useTranslation();
	const { translate } = useTranslationHook();

	const normalizeClassDays = (raw: unknown): string => {
		try {
			const arr =
				typeof raw === 'string' ? JSON.parse(raw) : Array.isArray(raw) ? raw : [];
			return JSON.stringify(
				arr
					.map((d: { day: string; start_time: string; end_time: string }) => ({
						day: d.day,
						start_time: d.start_time,
						end_time: d.end_time,
					}))
					.sort((a: { day: string }, b: { day: string }) =>
						a.day.localeCompare(b.day),
					),
			);
		} catch {
			return '[]';
		}
	};

	const checkIfDifferentFromPrevious = (
		currentRow: GroupHistory,
		prevRow: GroupHistory | null | undefined,
		accessorKey: keyof GroupHistory,
	) => {
		if (!prevRow) return false;

		const currentValue = currentRow[accessorKey];
		const prevValue = prevRow[accessorKey];

		// Compare class_days by meaningful fields only (day, start_time, end_time)
		if (accessorKey === 'class_days') {
			return normalizeClassDays(currentValue) !== normalizeClassDays(prevValue);
		}

		// Handle null or undefined values
		if (currentValue == null || prevValue == null) {
			return currentValue !== prevValue;
		}

		// Handle objects (including arrays)
		if (typeof currentValue === 'object' && typeof prevValue === 'object') {
			return JSON.stringify(currentValue) !== JSON.stringify(prevValue);
		}

		// Handle primitive types
		return currentValue !== prevValue;
	};

	function getPreviewRow(row: Row<GroupHistory>) {
		if (row.index === 0) return previousRecord ?? null;
		return data?.[row.index - 1] ?? null;
	}

	const salaryTypeLabels: Record<string, string> = {
		FIXED_SALARY: t('Belgilangan ish haqi'),
		PERCENTAGE_FROM_STUDENT: t('Foizda'),
		FIXED_PER_STUDENT_MONTHLY: t('Har bir talaba uchun'),
		HOURLY_RATE: t('Soatlik tarif'),
	};

	const columns: ExtendedColumnDef<GroupHistory, string>[] = [
		{
			cellId: '0',
			accessorKey: 'order',
			header: 'Nº',
			width: 40,
			fixed: 'left',
			cell: ({ row }) => row.index + 1,
		},
		{
			accessorKey: 'changes_summary',
			header: t("O'zgarishlar"),
			width: 280,
			cellId: 'changes',
			cell: ({ row }) => {
				const prevRow = getPreviewRow(row);
				if (!prevRow) {
					return (
						<span className="text-xs text-muted-foreground italic">
							{t('Dastlabki holat')}
						</span>
					);
				}

				const fieldLabels: Record<string, string> = {
					name: t('Guruh nomi'),
					group_type: t('Guruh turi'),
					status: t('Holat'),
					syllabus_name: t('Dastur'),
					syllabus_id: t('Dastur'),
					teacher_full_name: t("O'qituvchi"),
					teacher_id: t("O'qituvchi"),
					started_at: t('Boshlanish'),
					completed_at: t('Tugash'),
					room_id: t('Xona'),
					course_id: t('Kurs'),
					course_cost: t('Narx'),
					payment_type_id: t("To'lov turi"),
					assistants_ids: t('Assistentlar'),
					custom_salary_calculation_type: t('Ish haqi turi'),
					fixed_salary: t('Ish haqi'),
					salary_percentage: t('Ish haqi foizi'),
					salary_for_each_student_monthly: t('Ish haqi'),
					hourly_rate: t('Soatlik tarif'),
					class_days: t('Dars kunlari'),
				};

				const changedFieldsSet = new Set<string>();
				for (const [field, label] of Object.entries(fieldLabels)) {
					if (
						checkIfDifferentFromPrevious(
							row.original,
							prevRow,
							field as keyof GroupHistory,
						)
					) {
						changedFieldsSet.add(label);
					}
				}
				const changedFields = [...changedFieldsSet];

				if (changedFields.length === 0) {
					return (
						<span className="text-xs text-muted-foreground italic">
							{t("O'zgarish yo'q")}
						</span>
					);
				}

				return (
					<div className="flex flex-wrap gap-1">
						{changedFields.map((field) => (
							<span
								key={field}
								className="inline-flex items-center rounded-md bg-vibrant-orange/10 px-1.5 py-0.5 text-xs font-medium text-vibrant-orange"
							>
								{field}
							</span>
						))}
					</div>
				);
			},
		},
		{
			accessorKey: 'name',
			header: ({ column }) => {
				return <DataTableColumnHeader column={column} title={t('Guruh nomi')} />;
			},
			width: 300,
			cellId: '1',
			cell: ({ row }) => {
				const prevRow = getPreviewRow(row);
				const isDifferent = checkIfDifferentFromPrevious(
					row.original,
					prevRow,
					'name',
				);
				return (
					<div className={cn({ 'text-vibrant-orange': isDifferent })}>
						{row?.original?.name}
					</div>
				);
			},
		},
		{
			accessorKey: 'group_type',
			header: t('Guruh turi'),
			width: 150,
			cellId: '1.5',
			cell: ({ row }) => {
				const prevRow = getPreviewRow(row);
				const isDifferent = checkIfDifferentFromPrevious(
					row.original,
					prevRow,
					'group_type',
				);
				return (
					<div className={cn({ 'text-vibrant-orange': isDifferent })}>
						{row?.original?.group_type === 'ONLINE' ? t('Online') : t('Offline')}
					</div>
				);
			},
		},
		{
			accessorKey: 'syllabus_name',
			header: t('Dastur nomi'),
			width: 300,
			cellId: '2',
			cell: ({ row }) => {
				const prevRow = getPreviewRow(row);
				const isDifferent = checkIfDifferentFromPrevious(
					row.original,
					prevRow,
					'syllabus_name',
				);

				if (!row?.original?.syllabus_name) return <MinusIcon className="h-4 w-4" />;
				return (
					<div className={cn(isDifferent && 'text-vibrant-orange')}>
						<EllipsesText
							name={row?.original?.syllabus_name}
							side="bottom"
							align="center"
						/>
					</div>
				);
			},
		},
		{
			accessorKey: 'status',
			header: t('Guruh holati'),
			width: 200,
			cellId: '3',
			cell: ({ row }) => {
				const prevRow = getPreviewRow(row);
				const isDifferent = checkIfDifferentFromPrevious(
					row.original,
					prevRow,
					'status',
				);
				const status = row?.original.status;
				return (
					<div className={cn({ 'bg-vibrant-orange/10 rounded-md': isDifferent })}>
						<GroupOfStudentBadge status={status as GroupOfStudentEnum} />
					</div>
				);
			},
		},
		{
			accessorKey: 'teacher_full_name',
			header: t("O'qituvchi"),
			width: 200,
			cellId: '4',
			cell: ({ row }) => {
				const prevRow = getPreviewRow(row);
				const isDifferent = checkIfDifferentFromPrevious(
					row.original,
					prevRow,
					'teacher_full_name',
				);
				if (!row?.original?.teacher_full_name)
					return <MinusIcon className="h-4 w-4" />;
				return (
					<div className={cn({ 'text-vibrant-orange': isDifferent })}>
						<EllipsesText
							name={row?.original?.teacher_full_name}
							side="bottom"
							align="center"
						/>
					</div>
				);
			},
		},
		{
			accessorKey: 'completed_at',
			cellId: '5',
			width: 240,
			header: ({ column }) => {
				return <DataTableColumnHeader column={column} title={t('Dan - Gacha')} />;
			},
			cell: ({ row }) => {
				const prevRow = getPreviewRow(row);
				const isDifferent = checkIfDifferentFromPrevious(
					row.original,
					prevRow,
					'started_at',
				);
				const isDifferenttime = checkIfDifferentFromPrevious(
					row.original,
					prevRow,
					'completed_at',
				);
				const startedAt = row?.original?.started_at;
				const completedAt = row?.original?.completed_at;
				if (!startedAt && !completedAt) return <MinusIcon className="h-4 w-4" />;
				return (
					<div className="flex items-center gap-2">
						<p className={cn({ 'text-vibrant-orange': isDifferent })}>
							{startedAt ? formatDateLocal(new Date(startedAt)) : '-'}
						</p>
						<MinusIcon
							className={cn({ 'text-vibrant-orange': isDifferent }, 'mx-1 h-4 w-4')}
						/>
						<p className={cn({ 'text-vibrant-orange': isDifferenttime })}>
							{completedAt ? formatDateLocal(new Date(completedAt)) : '-'}
						</p>
					</div>
				);
			},
		},
		{
			accessorKey: 'class_days',
			header: t('Dars kunlari'),
			width: 280,
			cellId: '5.5',
			cell: ({ row }) => {
				const prevRow = getPreviewRow(row);
				const isDifferent = checkIfDifferentFromPrevious(
					row.original,
					prevRow,
					'class_days',
				);
				const raw = row?.original?.class_days;
				if (!raw) return <MinusIcon className="h-4 w-4" />;

				const dayShort: Record<string, string> = {
					MONDAY: t('Du'),
					TUESDAY: t('Se'),
					WEDNESDAY: t('Cho'),
					THURSDAY: t('Pa'),
					FRIDAY: t('Ju'),
					SATURDAY: t('Sha'),
					SUNDAY: t('Ya'),
				};

				try {
					const days = typeof raw === 'string' ? JSON.parse(raw) : raw;
					if (!Array.isArray(days) || days.length === 0)
						return <MinusIcon className="h-4 w-4" />;
					return (
						<div
							className={cn(
								'flex flex-wrap gap-1',
								isDifferent && 'text-vibrant-orange',
							)}
						>
							{days.map(
								(
									d: { day: string; start_time: string; end_time: string },
									i: number,
								) => (
									<span
										key={i}
										className="inline-flex items-center rounded-md bg-muted px-1.5 py-0.5 text-xs"
									>
										{dayShort[d.day] || d.day} {d.start_time}-{d.end_time}
									</span>
								),
							)}
						</div>
					);
				} catch {
					return <MinusIcon className="h-4 w-4" />;
				}
			},
		},
		{
			accessorKey: 'room_id',
			header: t('Xona'),
			width: 200,
			cellId: '6',
			cell: ({ row }) => {
				const prevRow = getPreviewRow(row);
				const isDifferent = checkIfDifferentFromPrevious(
					row.original,
					prevRow,
					'room_id',
				);
				return (
					<div className={cn({ 'text-vibrant-orange': isDifferent })}>
						{row?.original?.room?.name || <MinusIcon className="h-4 w-4" />}
					</div>
				);
			},
		},
		{
			accessorKey: 'course_cost',
			header: t('Kurs narxi'),
			width: 200,
			cellId: '7',
			cell: ({ row }) => {
				const prevRow = getPreviewRow(row);
				const isDifferent = checkIfDifferentFromPrevious(
					row.original,
					prevRow,
					'course_cost',
				);
				if (!row?.original?.course_cost) return <MinusIcon className="h-4 w-4" />;
				return (
					<div className={cn({ 'text-vibrant-orange': isDifferent })}>
						{formatCurrency(row?.original?.course_cost, 'uz-UZ', 'UZS', 0)}
					</div>
				);
			},
		},
		{
			accessorKey: 'custom_salary_calculation_type',
			header: t('Ish haqi turi'),
			width: 200,
			cellId: '8',
			cell: ({ row }) => {
				const prevRow = getPreviewRow(row);
				const isDifferent = checkIfDifferentFromPrevious(
					row.original,
					prevRow,
					'custom_salary_calculation_type' as keyof GroupHistory,
				);
				const value = (row?.original as any)?.custom_salary_calculation_type;
				if (!value) return <MinusIcon className="h-4 w-4" />;
				return (
					<div className={cn({ 'text-vibrant-orange': isDifferent })}>
						{salaryTypeLabels[value] || value}
					</div>
				);
			},
		},
		{
			accessorKey: 'fixed_salary',
			header: t('Belgilangan ish haqi'),
			width: 200,
			cellId: '8.1',
			cell: ({ row }) => {
				const prevRow = getPreviewRow(row);
				const isDifferent = checkIfDifferentFromPrevious(
					row.original,
					prevRow,
					'fixed_salary',
				);
				if (!row?.original?.fixed_salary) return <MinusIcon className="h-4 w-4" />;
				return (
					<div className={cn({ 'text-vibrant-orange': isDifferent })}>
						{formatCurrency(row?.original?.fixed_salary, 'uz-UZ', 'UZS', 0)}
					</div>
				);
			},
		},
		{
			accessorKey: 'salary_percentage',
			header: t('Ish haqi foizi'),
			width: 160,
			cellId: '8.2',
			cell: ({ row }) => {
				const prevRow = getPreviewRow(row);
				const isDifferent = checkIfDifferentFromPrevious(
					row.original,
					prevRow,
					'salary_percentage',
				);
				if (row?.original?.salary_percentage == null)
					return <MinusIcon className="h-4 w-4" />;
				return (
					<div className={cn({ 'text-vibrant-orange': isDifferent })}>
						{row?.original?.salary_percentage}%
					</div>
				);
			},
		},
		{
			accessorKey: 'salary_for_each_student_monthly',
			header: t('Har bir talaba uchun'),
			width: 200,
			cellId: '8.3',
			cell: ({ row }) => {
				const prevRow = getPreviewRow(row);
				const isDifferent = checkIfDifferentFromPrevious(
					row.original,
					prevRow,
					'salary_for_each_student_monthly',
				);
				if (!row?.original?.salary_for_each_student_monthly)
					return <MinusIcon className="h-4 w-4" />;
				return (
					<div className={cn({ 'text-vibrant-orange': isDifferent })}>
						{formatCurrency(
							row?.original?.salary_for_each_student_monthly,
							'uz-UZ',
							'UZS',
							0,
						)}
					</div>
				);
			},
		},
		{
			accessorKey: 'hourly_rate',
			header: t('Soatlik tarif'),
			width: 200,
			cellId: '8.4',
			cell: ({ row }) => {
				const prevRow = getPreviewRow(row);
				const isDifferent = checkIfDifferentFromPrevious(
					row.original,
					prevRow,
					'hourly_rate' as keyof GroupHistory,
				);
				const value = (row?.original as any)?.hourly_rate;
				if (!value) return <MinusIcon className="h-4 w-4" />;
				return (
					<div className={cn({ 'text-vibrant-orange': isDifferent })}>
						{formatCurrency(value, 'uz-UZ', 'UZS', 0)}
					</div>
				);
			},
		},
		{
			accessorKey: 'created_by',
			header: t('Tomonidan yaratilgan'),
			width: 200,
			cellId: '9',
			cell: ({ row }) => {
				const prevRow = getPreviewRow(row);
				const isDifferent = checkIfDifferentFromPrevious(
					row.original,
					prevRow,
					'created_by',
				);

				if (!row?.original?.created_by) return <MinusIcon className="h-4 w-4" />;
				return (
					<div className={cn(isDifferent && 'text-vibrant-orange')}>
						{`${row?.original?.created_by?.first_name} ${row?.original?.created_by?.last_name}`}
					</div>
				);
			},
		},

		{
			accessorKey: 'payment_type_id',
			header: t("To'lov turi"),
			width: 240,
			cellId: '10',
			cell: ({ row }) => {
				const prevRow = getPreviewRow(row);
				const isDifferent = checkIfDifferentFromPrevious(
					row.original,
					prevRow,
					'payment_type_id',
				);
				return (
					<div className={cn({ 'text-vibrant-orange': isDifferent })}>
						{translate(row?.original?.payment_type, 'name')}
					</div>
				);
			},
		},
		{
			accessorKey: 'created_at',
			header: t('O\u2018zgartirilgan sana'),
			width: 200,
			cellId: '11',
			fixed: 'right',
			cell: ({ row }) => formatDateLocal(row?.original?.created_at!),
		},
	];

	return columns;
}
