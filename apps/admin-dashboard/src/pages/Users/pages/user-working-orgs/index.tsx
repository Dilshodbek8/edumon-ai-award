import { useTranslationHook } from '@esm-front/shared/hooks';
import {
	DataTable,
	EllipsesText,
	type ExtendedColumnDef,
	GroupOfStudentBadge,
} from '@esm-front/shared-ui';
import type { GroupOfStudentEnum } from '@esm-front/shared/enum';
import type {
	AdminUsersType,
	StaffWorkingOrganization,
} from '@esm-front/shared/types';
import { formatNumberWithSpace } from '@esm-front/shared/utils';
import { MinusIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const renderNumericValue = (
	value: number | null | undefined,
	suffix?: string,
) =>
	value ? (
		`${formatNumberWithSpace(value)}${suffix ? ` ${suffix}` : ''}`
	) : (
		<MinusIcon />
	);

export default function UserRoles({ user }: { user: AdminUsersType }) {
	const { t } = useTranslation();
	const { translate } = useTranslationHook();

	const columns: ExtendedColumnDef<StaffWorkingOrganization, string>[] = [
		{
			accessorKey: 'email',
			header: t('Email'),
			cell: ({ row }) => row.original.email || <MinusIcon />,
			cellId: '0',
			width: 200,
		},
		{
			accessorKey: 'status',
			header: t('Holati'),
			cell: ({ row }) => (
				<GroupOfStudentBadge status={row.original.status as GroupOfStudentEnum} />
			),
			width: 200,
			cellId: '1',
		},
		{
			accessorKey: 'salary_calculation_type',
			header: t('Maosh turi'),
			cellId: '2',
			width: 250,
			cell: ({ row }) => {
				const type = row.original.salary_calculation_type;
				switch (type) {
					case 'FIXED_SALARY':
						return t("Qat'iy maosh");
					case 'PERCENTAGE_FROM_STUDENT':
						return t("Foiz ko'rinishida");
					case 'FIXED_PER_STUDENT_MONTHLY':
						return t('Har bir talaba uchun oylik');
					case 'HOURLY_RATE':
						return t('Soatlik tarif');
					default:
						return <MinusIcon />;
				}
			},
		},
		{
			accessorKey: 'salary_amount',
			header: t('Maosh miqdori'),
			cell: ({ row }) => {
				const type = row.original.salary_calculation_type;
				switch (type) {
					case 'FIXED_SALARY':
						return renderNumericValue(row.original.fixed_salary, "so'm");
					case 'PERCENTAGE_FROM_STUDENT':
						return renderNumericValue(row.original.salary_percentage, '%');
					case 'FIXED_PER_STUDENT_MONTHLY':
						return renderNumericValue(
							row.original.salary_for_each_student_monthly,
							"so'm",
						);
					case 'HOURLY_RATE':
						return renderNumericValue(row.original.hourly_rate, "so'm");
					default:
						return <MinusIcon />;
				}
			},
			width: 200,
			cellId: '3',
		},
		{
			accessorKey: 'hourly_calculation_method',
			header: t('Soatlik hisoblash usuli'),
			cell: ({ row }) => {
				if (row.original.salary_calculation_type !== 'HOURLY_RATE') {
					return <MinusIcon />;
				}
				const method = row.original.hourly_calculation_method;
				switch (method) {
					case 'BY_TEACHING_HOURS':
						return t("Dars soatlariga ko'ra");
					case 'BY_ATTENDANCE_HOURS':
						return t("Davomat soatlariga ko'ra");
					default:
						return <MinusIcon />;
				}
			},
			width: 250,
			cellId: '4',
		},
		{
			accessorKey: 'virtual_role.name_uz',
			header: t('Roli'),
			cell: ({ row }) =>
				translate(row.original.virtual_role, 'name') || <MinusIcon />,
			cellId: '8',
			width: 200,
		},
		{
			accessorKey: 'virtual_role.description_uz',
			header: t('Roli tavsifi'),
			cell: ({ row }) => {
				const description = translate(row.original.virtual_role, 'description');
				return description ? (
					<EllipsesText side="bottom" align="start" name={description} />
				) : (
					<MinusIcon />
				);
			},
			cellId: '9',
			width: 400,
		},
	];

	return (
		<DataTable
			empty={{
				title: t('Foydalanuvchi tashkilorlari topilmadi'),
				subtitle: t('Foydalanuvchi tashkilorlari mavjud emas'),
			}}
			columns={columns}
			data={user?.user_working_organizations ?? []}
		/>
	);
}
