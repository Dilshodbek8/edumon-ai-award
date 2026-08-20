import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import { checkEmailIsValid, correctPhoneNumber } from '@esm-front/shared/utils';
import clsx from 'clsx';
import { MinusIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
	formatPhoneNumberIntl,
	isValidPhoneNumber,
} from 'react-phone-number-input';
import type { TEntFileResult } from '../components/upload-excel/uploaded-leads';

interface ValidationErrors {
	[rowIndex: number]: {
		[fieldName: string]: boolean;
	};
}

export function useUploadedLeadsCols() {
	const { t } = useTranslation();
	const [errors, setErrors] = useState<ValidationErrors>({});

	const renderRequiredField = (
		value: string | null | undefined,
		rowIndex: number,
		fieldName: string,
	) => {
		const hasError = !value;
		updateErrorState(rowIndex, fieldName, hasError);

		return (
			<Tooltip>
				<TooltipTrigger className="w-full">
					<div className={clsx('w-full p-2 text-start', hasError && 'text-red-500')}>
						{value || t('Majburiy maydon')}
					</div>
				</TooltipTrigger>
				<TooltipContent className={clsx(!hasError && 'hidden')}>
					<p>{t('Majburiy maydon')}</p>
				</TooltipContent>
			</Tooltip>
		);
	};

	const updateErrorState = (
		rowIndex: number,
		fieldName: string,
		hasError: boolean,
	) => {
		setErrors((prev) => {
			const newErrors = { ...prev };
			if (!newErrors[rowIndex]) newErrors[rowIndex] = {};
			newErrors[rowIndex][fieldName] = hasError;
			return newErrors;
		});
	};

	const cols: ExtendedColumnDef<TEntFileResult, string>[] = useMemo(
		() => [
			{
				cellId: '0',
				accessorKey: 'order',
				header: 'Nº',
				width: 30,
				cell: ({ row }) => row.index + 1,
			},
			{
				accessorKey: 'Ismi',
				header: t('Ismi'),
				cellId: '1',
				width: 200,
				cell: ({ cell, row }) =>
					renderRequiredField(cell.getValue(), row.index, 'Ismi'),
			},
			{
				accessorKey: 'Familyasi',
				header: t('Familyasi'),
				cellId: '2',
				width: 200,
				cell: ({ cell, row }) =>
					renderRequiredField(cell.getValue(), row.index, 'Familyasi'),
			},
			{
				accessorKey: 'Tel',
				header: t('Tel'),
				cellId: '3',
				width: 250,
				cell: ({ cell, row }) => {
					const rawValue = String(cell.getValue() || '');

					const phoneNumber = correctPhoneNumber(rawValue);

					const isInvalid = !phoneNumber || !isValidPhoneNumber(phoneNumber, 'UZ');
					updateErrorState(row.index, 'Tel', isInvalid);

					if (isInvalid) {
						return (
							<Tooltip>
								<TooltipTrigger className="w-full">
									<div
										className={clsx('w-full p-2 text-start', isInvalid && 'text-red-500')}
									>
										{phoneNumber
											? formatPhoneNumberIntl(phoneNumber)
											: t('Majburiy maydon')}
									</div>
								</TooltipTrigger>
								<TooltipContent className={clsx(!isInvalid && 'hidden')}>
									<p>{t("Telefon raqam noto'g'ri")}</p>
								</TooltipContent>
							</Tooltip>
						);
					}

					return (
						<p className="text-start text-sm">{formatPhoneNumberIntl(phoneNumber)}</p>
					);
				},
			},
			{
				accessorKey: 'Email',
				header: t('Email'),
				cellId: '4',
				width: 250,
				cell: ({ cell, row }) => {
					const value = cell.getValue();
					const isInvalid = value ? !checkEmailIsValid(value) : false;
					updateErrorState(row.index, 'Email', isInvalid);

					return (
						<Tooltip>
							<TooltipTrigger className="w-full">
								<div
									className={clsx('w-full p-2 text-start', isInvalid && 'text-red-500')}
								>
									{value}
								</div>
							</TooltipTrigger>
							<TooltipContent className={clsx(!isInvalid && 'hidden')}>
								<p>{t("Email formati noto'g'ri")}</p>
							</TooltipContent>
						</Tooltip>
					);
				},
			},

			{
				accessorKey: 'actions',
				header: t('Telegram account'),
				cellId: '5',
				width: 150,
				cell: ({ row }) => {
					if (row?.original?.['Telegram account']) {
						return (
							<p className="text-start text-sm">
								{row?.original?.['Telegram account']}
							</p>
						);
					}

					return <MinusIcon />;
				},
			},
		],
		[t],
	);

	const hasErrors = useMemo(() => {
		return Object.values(errors).some((rowErrors) =>
			Object.values(rowErrors).some((error) => error),
		);
	}, [errors]);

	return {
		cols,
		errors,
		hasErrors,
	};
}
