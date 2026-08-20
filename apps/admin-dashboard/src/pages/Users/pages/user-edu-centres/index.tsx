import { useLocale } from '@esm-front/shared/hooks';
import {
	Avatar,
	AvatarFallback,
	AvatarImage,
	DataTable,
	EllipsesText,
	type ExtendedColumnDef,
	FinancialSituationBadge,
	GroupOfStudentBadge,
	defaultProfileImage,
} from '@esm-front/shared-ui';
import type { GroupOfStudentEnum } from '@esm-front/shared/enum';
import type { AdminUsersType, EduCenterType } from '@esm-front/shared/types';
import {
	formatCurrency,
	formatDateLocal,
	formatNumberWithSpace,
} from '@esm-front/shared/utils';
import { BASE_URL } from '@esm-front/shared/variables';
import { MinusIcon, UserIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function UserEduCentres({ user }: { user: AdminUsersType }) {
	const { t } = useTranslation();
	const { currentLocalDateStringLang } = useLocale();

	function isStudentPhotoAvailable(photo: string): string {
		if (photo) return `${BASE_URL}file/${photo}`;
		return defaultProfileImage;
	}

	const columns: ExtendedColumnDef<EduCenterType, string>[] = [
		{
			accessorKey: 'first_name',
			header: t('FIO'),
			cell: ({ row }) => (
				<div className="flex items-center gap-4">
					<Avatar className="h-12 w-12">
						<AvatarImage src={isStudentPhotoAvailable(row.original.photo)} />
						<AvatarFallback>
							<UserIcon />
						</AvatarFallback>
					</Avatar>
					<div>
						<EllipsesText
							side="bottom"
							name={`${row?.original?.first_name} ${row?.original?.last_name}`}
							align="center"
							className="max-w-52 font-medium text-sm"
						/>
					</div>
				</div>
			),
			cellId: '0',
			width: 300,
		},
		{
			accessorKey: 'coins',
			header: t('Coinlar soni'),
			cellId: '1',
			cell: ({ row }) => `${formatNumberWithSpace(row.original.coins)} coin`,
			width: 200,
		},
		{
			accessorKey: 'email',
			header: t('Email'),
			cellId: '2',
			cell: ({ row }) => {
				if (!row?.original?.email) return <MinusIcon />;
				return <p>{row?.original?.email}</p>;
			},
			width: 200,
		},
		{
			accessorKey: 'status',
			header: t('Holati'),
			cellId: '3',
			width: 230,
			cell: ({ row }) => {
				return (
					<GroupOfStudentBadge
						status={row.original.status[0] as GroupOfStudentEnum}
					/>
				);
			},
		},
		{
			accessorKey: 'balance',
			header: t('Balans'),
			width: 200,
			cellId: '4',
			cell: ({ row }) => {
				return formatCurrency(
					row?.original?.balance,
					currentLocalDateStringLang,
					'UZS',
					0,
				);
			},
		},
		{
			accessorKey: 'financial_status',
			header: t('Moliyaviy holati'),
			width: 230,
			cellId: '5',
			cell: ({ row }) => {
				return (
					<FinancialSituationBadge
						financial_status_in_group={row.original.financial_status}
					/>
				);
			},
		},
		{
			accessorKey: 'birth_day',
			header: t("Tug'ilgan kuni"),
			width: 200,
			cellId: '6',
			cell: ({ row }) => {
				if (!row?.original?.birth_day) return <MinusIcon />;
				return <p>{formatDateLocal(row?.original?.birth_day)}</p>;
			},
		},
		{
			accessorKey: 'branch.name',
			header: t('Filial nomi'),
			width: 220,
			cellId: '7',
			cell: ({ row }) => (
				<EllipsesText
					side="bottom"
					name={row?.original?.branch?.name}
					align="center"
				/>
			),
		},
	];

	return (
		<DataTable
			empty={{
				title: t('Foydalanuvchi markazlari topilmadi'),
				subtitle: t('Foydalanuvchi markazlari mavjud emas'),
			}}
			columns={columns}
			data={user?.student_education_centers || []}
		/>
	);
}
