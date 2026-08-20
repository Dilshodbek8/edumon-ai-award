import {
	Button,
	cn,
	DataTable,
	Tooltip,
	TooltipContent,
	TooltipTrigger,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import { CloudUpload, MinusIcon, Trash } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { formatPhoneNumberIntl } from 'react-phone-number-input';
import type { TTransformattedStudent } from '../../types/worksheet-import-data';

interface Props {
	readonly uploadedStudents: TTransformattedStudent[];
	readonly checkEachFieldIsCorrect: () => Record<string, string>;
	readonly setUploadedStudents: Dispatch<
		SetStateAction<TTransformattedStudent[]>
	>;
}

export default function UploadedStudentsTable({
	uploadedStudents,
	checkEachFieldIsCorrect,
	setUploadedStudents,
}: Props) {
	const { t } = useTranslation();

	const getError = (field: string, rowIndex: number): string | undefined => {
		return checkEachFieldIsCorrect()[`${field}-${rowIndex}`];
	};

	const handleRemoveUploadedStudent = (rowIndex: number) => {
		const newStudents = [...uploadedStudents];
		newStudents.splice(rowIndex, 1);
		setUploadedStudents(newStudents);
	};

	const cols: ExtendedColumnDef<TTransformattedStudent, string>[] = [
		{
			accessorKey: 'order',
			header: 'Nº',
			cell: ({ row }) => row.index + 1,
			cellId: '0',
			width: 30,
		},
		{
			accessorKey: 'first_name',
			header: t('Ismi'),
			cellId: '1',
			cell: ({ row }) => {
				const { first_name } = row.original || {};
				const error = getError('first_name', row.index);

				return !first_name ? (
					<div className="text-destructive">{t('Majburiy maydon')}</div>
				) : (
					<p className={cn(error && 'text-destructive', 'font-normal text-sm')}>
						{first_name}
					</p>
				);
			},
		},
		{
			accessorKey: 'last_name',
			header: t('Familya'),
			cellId: '2',
			cell: ({ row }) => {
				const { last_name } = row.original || {};
				const error = getError('last_name', row.index);

				return !last_name ? (
					<div className="text-destructive">{t('Majburiy maydon')}</div>
				) : (
					<p className={cn(error && 'text-destructive', 'font-normal text-sm')}>
						{last_name}
					</p>
				);
			},
		},
		{
			accessorKey: 'phone_number',
			header: t('Tel'),
			cellId: '3',
			cell: ({ row }) => {
				const phone = row.original?.phone_number;
				const error = getError('phone_number', row.index);

				if (!phone) return <MinusIcon />;

				return (
					<Tooltip>
						<TooltipTrigger className="w-max" asChild>
							<div className="flex items-center gap-2">
								<p className={cn(error && 'text-destructive', 'font-normal text-sm')}>
									{error ? phone : formatPhoneNumberIntl(phone)}
								</p>
							</div>
						</TooltipTrigger>
						{error && <TooltipContent>{error}</TooltipContent>}
					</Tooltip>
				);
			},
		},
		{
			accessorKey: 'email',
			header: t('Email'),
			cellId: '4',
			cell: ({ row }) => {
				const email = row.original?.email;
				const error = getError('email', row.index);

				return !email ? (
					<MinusIcon />
				) : (
					<Tooltip>
						<TooltipTrigger className="w-max" asChild>
							<p className={cn(error && 'text-destructive', 'font-normal text-sm')}>
								{email}
							</p>
						</TooltipTrigger>
						{error && <TooltipContent>{error}</TooltipContent>}
					</Tooltip>
				);
			},
		},

		{
			accessorKey: 'actions',
			header: t('Amallar'),
			cell: ({ row }) => (
				<Button
					variant="ghost"
					size="icon"
					onClick={() => handleRemoveUploadedStudent(row.index)}
				>
					<Trash className="text-destructive" />
				</Button>
			),
			fixed: 'right',
			cellId: '5',
		},
	];

	return (
		<DataTable
			columns={cols}
			data={uploadedStudents || []}
			empty={{
				icon: <CloudUpload className="h-12 w-12" />,
				subtitle: t('Excel faylida hech qanday talabalar topilmadi'),
				title: t("Talabalar ro'yhati mavjud emas"),
			}}
		/>
	);
}
