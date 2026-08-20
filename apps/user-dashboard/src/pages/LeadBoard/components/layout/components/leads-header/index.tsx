import {
	type GetFilteredLeadBoardInfoDto,
	handleApiError,
	type LeadStatus,
	useLeadBoardControllerGetFilteredLeadBoardInfoExcell,
} from '@esm-front/shared';
import {
	Button,
	type ButtonProps,
	Credenza,
	CredenzaContent,
	CredenzaDescription,
	CredenzaHeader,
	CredenzaTitle,
} from '@esm-front/shared-ui';
import {
	Archive,
	ArchiveIcon,
	CloudUpload,
	Download,
	Filter,
} from 'lucide-react';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { toast } from 'react-toastify';
import useUserStore from '../../../../../../store/useUserDataStore';
import ArchivedList from '../archived-leads/archived-table';
import LeadsRefiner from '../leads-refiner';
import FileUpload from '../upload-excel/upload-dialog';

function DisplayHeaderLeadboard() {
	const { t } = useTranslation();
	const [fullName] = useQueryState('full_name', parseAsString);
	const [phoneNumber] = useQueryState('phone_number', parseAsString);
	const [toDate] = useQueryState('to_date', parseAsString);
	const [status] = useQueryState('status', parseAsString);
	const [fromDate] = useQueryState('from_date', parseAsString);
	const [leadSectionId] = useQueryState('lead_section_id', parseAsString);
	const [managerId] = useQueryState('manager_id', parseAsString);
	const [leadSourceId] = useQueryState('lead_source_id', parseAsString);
	const [courseId] = useQueryState('course_id', parseAsString);
	const [dynamicFieldFilters] = useQueryState(
		'dynamic_field_filters',
		parseAsString,
	);
	const { userData } = useUserStore();

	const filterParams = [
		fullName,
		phoneNumber,
		toDate,
		status,
		fromDate,
		leadSectionId,
		managerId,
		leadSourceId,
		courseId,
		dynamicFieldFilters,
	];

	const hasFilterParams = filterParams?.some(Boolean);

	const [isFilterOpen, setIsFilterOpen] = useState(hasFilterParams || false);
	const [isUploadOpen, setIsUploadOpen] = useState(false);
	const [isArchiveOpen, setIsArchiveOpen] = useState(false);

	const createMutation = useLeadBoardControllerGetFilteredLeadBoardInfoExcell();

	const downloadBase64File = useCallback(
		(base64Data: string, fileName: string) => {
			const linkSource = `data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,${base64Data}`;
			const downloadLink = document.createElement('a');
			downloadLink.href = linkSource;
			downloadLink.download = fileName;
			downloadLink.click();
		},
		[],
	);

	const handleDownload = useCallback(() => {
		createMutation.mutateAsync(
			{
				// Only send filters the user actually set — unset criteria are
				// omitted instead of '' / null placeholders.
				data: {
					branch_id: userData?.active_branch_id as string,
					...(fullName && { name: fullName }),
					...(phoneNumber && { phone_number: phoneNumber }),
					...(toDate && { to_date: new Date(toDate).toISOString() }),
					...(fromDate && { from_date: new Date(fromDate).toISOString() }),
					...(leadSectionId && { lead_section_id: leadSectionId }),
					...(managerId && { manager_id: managerId }),
					...(leadSourceId && { lead_source_id: leadSourceId }),
					...(courseId && { course_id: courseId }),
					...(status && { status: status as LeadStatus }),
				} as GetFilteredLeadBoardInfoDto,
			},
			{
				onSuccess: async (data) => {
					const base64Data = data as unknown as string;
					const fileName = 'leads.xlsx';
					downloadBase64File(base64Data, fileName);
					toast.success(t('Muvaffaqiyatli yuklab olindi'));
				},
				onError: (error) => {
					handleApiError(error);
				},
			},
		);
	}, [
		fullName,
		phoneNumber,
		toDate,
		fromDate,
		leadSectionId,
		managerId,
		leadSourceId,
		courseId,
		status,
		userData,
		createMutation,
		t,
		downloadBase64File,
	]);

	// Button configs to reduce repetition
	const actionButtons = [
		{
			icon: <Filter className="w-4" />,
			text: t('Filtr'),
			variant: isFilterOpen ? 'default' : 'outline',
			onClick: () => setIsFilterOpen((prev) => !prev),
			extra:
				filterParams?.filter(Boolean).length > 0 ? (
					<p className="flex h-5 w-5 border items-center justify-center rounded-full bg-background px-1 font-medium text-primary text-sm">
						{filterParams?.filter(Boolean).length > 0
							? filterParams?.filter(Boolean).length
							: 0}
					</p>
				) : null,
		},
		{
			icon: <CloudUpload className="w-4" />,
			text: t('Yuklash'),
			variant: 'outline',
			onClick: () => setIsUploadOpen((prev) => !prev),
		},
		{
			icon: <Archive className="w-4" />,
			text: t('Arxiv'),
			variant: 'outline',
			onClick: () => setIsArchiveOpen((prev) => !prev),
		},
		{
			icon: <Download className="w-4" />,
			text: t('Yuklab olish'),
			variant: 'outline',
			loading: createMutation.isPending,
			onClick: handleDownload,
		},
	];

	return (
		<>
			<div className="flex flex-wrap items-center justify-start gap-2">
				{actionButtons.map((button, index) => (
					<Button
						key={index}
						icon={button.icon}
						variant={button.variant as ButtonProps['variant']}
						onClick={button.onClick}
						loading={button.loading}
						title={button.text}
						className="flex items-center gap-2"
					>
						{button.text}
						{button.extra}
					</Button>
				))}
			</div>

			<div className="my-2">
				{isFilterOpen ? (
					<LeadsRefiner open={isFilterOpen} setFilterOpen={setIsFilterOpen} />
				) : null}
			</div>

			<FileUpload isOpen={isUploadOpen} setIsOpen={setIsUploadOpen} />

			<Credenza open={isArchiveOpen} onOpenChange={setIsArchiveOpen}>
				<CredenzaContent className="w-full lg:max-w-6xl px-0 pb-0 max-w-full">
					<CredenzaHeader className="px-4">
						<Button
							variant="outline"
							size="icon"
							className="[&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
						>
							<ArchiveIcon className="h-5 w-5" />
						</Button>
						<CredenzaTitle className="font-medium xl:text-lg text-base">
							{t("Arxivlangan ma'lumotlar")}
						</CredenzaTitle>
						<CredenzaDescription>
							{t(
								"Bu yerda arxivlangan mijozlar ma'lumotlarni ko'rishingiz va ularni arxivdan chiqarishingiz mumkin",
							)}
						</CredenzaDescription>
					</CredenzaHeader>
					<ArchivedList />
				</CredenzaContent>
			</Credenza>
		</>
	);
}

export default DisplayHeaderLeadboard;
