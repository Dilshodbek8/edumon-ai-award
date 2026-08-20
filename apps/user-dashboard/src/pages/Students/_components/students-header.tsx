import { PermissionAction, PermissionType } from '@esm-front/shared';
import { parseAsString, useQueryState } from 'nuqs';
import {
	Button,
	FilterToggleButton,
	Form,
	SearchInputComponent,
} from '@esm-front/shared-ui';
import type { StudentType } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { CloudDownload, PlusIcon, UploadCloudIcon } from 'lucide-react';
import {
	type Dispatch,
	type FC,
	type SetStateAction,
	useCallback,
	useEffect,
	useMemo,
	useState,
} from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import PermissionWrapper from '../../../components/permission-handler/permissionWrapper';
import { downloadStudentsTemplate } from '../utils/excel-upload';
import { useStudentDynamicFiltersStore } from './filter-students/use-student-dynamic-filters';
import { StudentFilter } from './filter-students';
import UploadStudentsFromExcel from './upload-students-from-excel/excel-upload-dialog';

interface StudentHeaderProps {
	total: number;
	students: StudentType[];
	setSearchTerm: Dispatch<SetStateAction<string | undefined>>;
}

const dynamicFieldFilterSchema = z.object({
	field_id: z.string().optional(),
	string_operator: z
		.enum([
			'contains',
			'not_contains',
			'equals',
			'not_equals',
			'starts_with',
			'ends_with',
		])
		.optional(),
	string_value: z.string().optional(),
	number_operator: z
		.enum(['equals', 'not_equals', 'greater_than', 'less_than', 'between'])
		.optional(),
	number_value: z.number().optional(),
	number_value_upper: z.number().optional(),
	boolean_value: z.boolean().optional(),
	date_from: z.string().optional(),
	date_to: z.string().optional(),
	options: z.array(z.string()).optional(),
});

const filterStudentFormSchema = z.object({
	tags_id: z.string().optional(),
	status: z.string().optional(),
	financial_status: z.string().optional(),
	dynamic_field_filters: z.array(dynamicFieldFilterSchema).optional(),
});

export type FilterStudentFormType = z.infer<typeof filterStudentFormSchema>;

export const StudentHeader: FC<StudentHeaderProps> = ({
	total,
	setSearchTerm,
	students = [],
}) => {
	const { t } = useTranslation();
	const [tagsId] = useQueryState('tags_id', parseAsString);
	const [status] = useQueryState('status', parseAsString);
	const [financialStatus] = useQueryState('financial_status', parseAsString);
	const navigate = useNavigate();

	// State management
	const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
	const [isFilterOpen, setIsFilterOpen] = useState(false);

	// Form handling
	const form = useForm<FilterStudentFormType>({
		resolver: zodResolver(filterStudentFormSchema),
		defaultValues: {
			tags_id: '',
			status: '',
			financial_status: '',
		},
		mode: 'onChange',
	});

	const { setValue } = form;

	// Memoized values
	const studentCountText = useMemo(
		() => (total ? `${total} ${t('talaba')}` : t('Mavjud emas')),
		[total, t],
	);

	const dynamicFiltersCount = useStudentDynamicFiltersStore(
		(s) => s.filters.length,
	);

	// Active filter count derived directly from URL params (source of truth)
	// plus the in-memory dynamic-field filters from the Zustand store.
	const activeFilterCount = useMemo(
		() =>
			[tagsId, status, financialStatus].filter(Boolean).length +
			dynamicFiltersCount,
		[tagsId, status, financialStatus, dynamicFiltersCount],
	);

	// Keep the URL-synced filter fields in step with query params without
	// touching `dynamic_field_filters` — a full `reset()` here would wipe the
	// dynamic filters the user is actively editing.
	useEffect(() => {
		setValue('tags_id', tagsId ?? undefined);
		setValue('status', status ?? undefined);
		setValue('financial_status', financialStatus ?? undefined);
	}, [tagsId, status, financialStatus, setValue]);

	// Auto-open the panel when any filter is active. Separate effect so
	// changes to `activeFilterCount` don't re-run the field sync above.
	useEffect(() => {
		if (activeFilterCount > 0) setIsFilterOpen(true);
	}, [activeFilterCount]);

	const toggleFilter = useCallback(() => setIsFilterOpen((prev) => !prev), []);
	const openUploadModal = useCallback(() => setIsUploadModalOpen(true), []);

	return (
		<Form {...form}>
			<header className="flex flex-col gap-4 rounded-xl border px-4 py-4 lg:flex-nowrap flex-wrap">
				<div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
					<div className="flex items-center gap-x-2 flex-wrap">
						<h1 className="text-lg font-medium">{t("Talabalar ro'yhati")}</h1>
						<span
							className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 text-sm font-medium text-primary"
							aria-live="polite"
						>
							{studentCountText}
						</span>
					</div>

					{/* Action Buttons */}
					<div className="flex flex-wrap items-center justify-between gap-2">
						<div className="flex flex-wrap items-center gap-2">
							<PermissionWrapper
								action={PermissionAction.CREATE}
								type={PermissionType.STUDENT}
							>
								<Button
									aria-label="Add student"
									className="w-max text-sm font-medium"
									onClick={() => navigate('/students-create')}
									size="md"
								>
									<PlusIcon className="h-5 w-5" />
									<span className="ml-1">{t("Talaba qo'shish")}</span>
								</Button>
							</PermissionWrapper>
							<FilterToggleButton
								activeCount={activeFilterCount}
								onClick={toggleFilter}
							/>

							<Button
								variant="outline"
								aria-label="upload students from excel"
								onClick={openUploadModal}
								className="w-max text-sm font-medium"
								size="md"
							>
								<UploadCloudIcon className="h-5 w-5" />
								<span className="ml-1 hidden xs:inline">{t('Yuklash')}</span>
							</Button>

							<Button
								variant="outline"
								aria-label="download students template"
								onClick={() => downloadStudentsTemplate(students, t)}
								className="w-max text-sm font-medium"
								size="md"
							>
								<CloudDownload className="h-5 w-5" />
								<span className="ml-1 hidden xs:inline">{t('Yuklab olish')}</span>
							</Button>
						</div>
					</div>
				</div>

				<div className="w-full">
					<SearchInputComponent
						onChange={(e) => setSearchTerm(e.target.value)}
						placeholder={t('Ism sharifi va telefon raqami orqali izlash')}
						className="w-full text-base"
					/>
				</div>
			</header>

			{isFilterOpen && <StudentFilter />}

			<UploadStudentsFromExcel
				isOpen={isUploadModalOpen}
				setIsOpen={setIsUploadModalOpen}
			/>
		</Form>
	);
};
