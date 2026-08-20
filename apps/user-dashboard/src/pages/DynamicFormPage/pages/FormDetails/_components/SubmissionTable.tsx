import {
	Badge,
	Button,
	Credenza,
	CredenzaContent,
	CredenzaDescription,
	CredenzaHeader,
	CredenzaTitle,
	DataTable,
	type DataTableAction,
	DataTableActions,
	EllipsesText,
	EmptyPlaceholder,
	type ExtendedColumnDef,
	FullScreenLoader,
} from '@esm-front/shared-ui';
import type {
	FormResponse,
	FormSubmissionsType,
	TCourse,
} from '@esm-front/shared/types';
import { EyeIcon, MinusIcon, SendIcon } from 'lucide-react';

import { useCourseControllerGetResource } from '@esm-front/shared';
import type { APIResponse } from '@esm-front/shared/types';
import { DynamicFormTypeEnum } from '@esm-front/shared/enum';
import { PAGE_START, TAKE_DATA_LIMIT } from '@esm-front/shared/variables';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { formatPhoneNumberIntl } from 'react-phone-number-input';
import useUserStore from '../../../../../store/useUserDataStore';
import PreviewContent from './Preview';
import { MobileSubmissionCard } from './mobile-submission-card';

const SubmissionsTable = ({ form }: { form: FormResponse }) => {
	const [open, setIsOpen] = useState<boolean>(false);
	const [id, setId] = useState<string>('');
	const { userData } = useUserStore();

	const { t } = useTranslation();

	const handleOpenChange = useCallback(
		(isOpen: boolean) => setIsOpen(isOpen),
		[],
	);

	const handleButtonClick = useCallback((rowId: string) => {
		setIsOpen(true);
		setId(rowId);
	}, []);

	const { data, isLoading } = useCourseControllerGetResource<
		APIResponse<TCourse>
	>(
		{
			branch_id: userData?.active_branch_id as string,
			page: PAGE_START,
			take: TAKE_DATA_LIMIT,
			org_id: userData?.active_org_id as string,
		},
		{ query: { enabled: !!userData?.active_branch_id } },
	);

	const contentOfSubmissions = useMemo(
		() => form?.form_submissions?.filter((sub) => sub.id === id),
		[form?.form_submissions, id],
	);

	const inlineActions: DataTableAction<FormSubmissionsType>[] = [
		{
			icon: EyeIcon,
			label: t('Tafsilotlari'),
			onClick: (row) => handleButtonClick(row.id),
		},
	];

	const filteredCourses = (courseFieldValues: Array<string>) =>
		data?.data?.filter((course) => courseFieldValues.includes(course.id));

	const baseColumns: ExtendedColumnDef<FormSubmissionsType, string[]>[] = [
		{
			accessorKey: 'name_field_value',
			header: t('Ismi'),
			cell: (row) => (
				<div className="truncate">{row.row.original.name_field_value}</div>
			),
			cellId: '0',
			width: 250,
		},
		{
			accessorKey: 'surname_field_value',
			header: t('Familiya'),
			cell: (row) => <EllipsesText name={row.row.original.surname_field_value} />,
			cellId: '1',
			width: 250,
		},
		{
			accessorKey: 'phone_field_value',
			header: t('Tel'),
			width: 250,
			cell: (row) => {
				return <p>{formatPhoneNumberIntl(row.row.original.phone_field_value)}</p>;
			},
			cellId: '2',
		},
		{
			accessorKey: 'course_field_value',
			header: t('Kurs'),
			cell: ({ row }) => {
				const course = filteredCourses(row?.original?.course_field_value || []);

				if (course?.length === 0) return <MinusIcon />;
				return (
					<div className="flex flex-wrap gap-1">
						{course?.map((course) => (
							<Badge
								variant="outline"
								className="text-sm font-normal w-max"
								key={course.id}
							>
								{course?.name}
							</Badge>
						))}
					</div>
				);
			},
			cellId: '3',
			width: 300,
		},
		{
			accessorKey: 'comment',
			header: t('Izoh'),
			cell: ({ row }) => {
				if (row?.original?.comment) {
					return (
						<EllipsesText
							tooltipClassName="lg:max-w-sm"
							name={row?.original?.comment}
						/>
					);
				}
				return <MinusIcon />;
			},
			cellId: '4',
			width: 250,
		},
		{
			accessorKey: 'actions',
			header: () => <span className="block text-center">{t('Amallar')}</span>,
			fixed: 'right',
			cellId: '5',
			width: 100,
			cell: ({ row }) => (
				<DataTableActions row={row} actions={inlineActions} variant="inline" />
			),
		},
	];

	// Filter columns based on the form type
	const columns = useMemo(
		() =>
			baseColumns.filter((column) => {
				if (
					form?.type === DynamicFormTypeEnum.LEAD_STANDART &&
					'accessorKey' in column &&
					column.accessorKey === 'actions'
				) {
					return false;
				}
				return true;
			}),
		[baseColumns, form?.type],
	);

	if (isLoading) return <FullScreenLoader />;
	return (
		<>
			<DataTable
				isLoading={isLoading}
				responsiveComponent={
					<MobileSubmissionCard
						form_submissions={form?.form_submissions || []}
						handleButtonClick={handleButtonClick}
					/>
				}
				columns={columns}
				data={form?.form_submissions || []}
			/>
			{/* Render a detail Credenza for viewing submission details */}
			<Credenza open={open} onOpenChange={handleOpenChange}>
				<CredenzaContent className="w-full md:max-w-2xl max-w-full px-0 pb-0">
					<CredenzaHeader className="px-4">
						<Button
							variant="outline"
							size="icon"
							className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
						>
							<SendIcon className="h-5 w-5" />
						</Button>
						<CredenzaTitle className="my-2 font-medium">
							{t('Dinamik shakl tafsilotlari')}
						</CredenzaTitle>
						<CredenzaDescription>
							{t(
								"Bu yerda dinamik shakldan to'ldirilgan barcha qiymatlarni ko'rishingiz mumkin.",
							)}
						</CredenzaDescription>
					</CredenzaHeader>
					<div className="m-2 flex h-full flex-col gap-2 rounded px-2">
						{contentOfSubmissions?.map((content, index) => {
							const dynamicFields = JSON.parse(content?.content);
							const actualContent = dynamicFields[0]?.dynamicFields;
							const actualValues = dynamicFields[0]?.formValues;

							if (!actualContent?.length) {
								return (
									<EmptyPlaceholder className="w-full" key={index}>
										<EmptyPlaceholder.Icon icon={<SendIcon className="h-5 w-5" />} />
										<EmptyPlaceholder.Title>
											{t('Ushbu shaklda hech qanday dinamik elementlar mavjud emas')}
										</EmptyPlaceholder.Title>
										<EmptyPlaceholder.Description>
											{t("Ushbu shaklga hali hech qanday dinamik elementlar qo'shilmagan")}
										</EmptyPlaceholder.Description>
									</EmptyPlaceholder>
								);
							}

							return (
								<PreviewContent
									key={index}
									values={actualValues}
									content={actualContent}
								/>
							);
						})}
					</div>
				</CredenzaContent>
			</Credenza>
		</>
	);
};

export default SubmissionsTable;
