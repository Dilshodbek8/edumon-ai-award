import { Button, ReactSelect, type OptionType } from '@esm-front/shared-ui';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import { Plus, UploadIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import UploadQuestionsExcel from './upload-questions-excel';
import { useSingleCourseStore } from '@user-dashboard/pages/KnowledgeBase/Courses/store/single-course-store';

type Props = {
	totalTests: number;
	creatorType: string;
	onCreatorTypeChange: (value: string) => void;
	folderId?: string;
	setFolderId?: (value: string | null) => void;
	folderOptions?: OptionType[];
};

export function TestsHeader({
	totalTests,
	creatorType,
	onCreatorTypeChange,
	folderId,
	setFolderId,
	folderOptions = [],
}: Props) {
	const { t } = useTranslation();
	const { course } = useSingleCourseStore();
	const navigate = useNavigate();
	const [isUploadOpen, setIsUploadOpen] = useState(false);

	const creatorTypeOptions = useMemo(
		() => [
			{ value: 'ADMINISTRATION', label: t('Tashqi') },
			{ value: 'CLIENT', label: t('Shaxsiy') },
		],
		[t],
	);

	return (
		<>
			<header className="flex flex-col gap-4 rounded-md border p-4 md:flex-row md:items-center md:justify-between">
				<div className="flex gap-2 md:flex-row md:items-center md:gap-4">
					<h1 id="tests-header" className="font-medium md:text-xl text-lg">
						{t("Testlar ro'yhati")}
					</h1>
					<span
						className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary lg:text-sm text-xs"
						aria-live="polite"
					>
						{totalTests ? `${totalTests} ${t('testlar')}` : `${t('Mavjud emas')}`}
					</span>
				</div>
				<div className="flex flex-wrap items-center lg:justify-end gap-2 sm:gap-3 md:gap-4">
					<ReactSelect
						value={creatorType}
						onChange={(value) => {
							onCreatorTypeChange(value as string);
							setFolderId?.(null);
						}}
						placeholder={t('Turini tanlang')}
						isSearchable={false}
						options={creatorTypeOptions}
						className="w-full md:w-48"
					/>
					<ReactSelect
						value={folderId || undefined}
						onChange={(value) => setFolderId?.((value as string) || null)}
						placeholder={t("To'plamni tanlang")}
						isSearchable
						isClearable
						options={folderOptions}
						className="w-full md:w-48"
					/>
					<Button
						variant="outline"
						icon={<UploadIcon className="h-4 w-4" />}
						onClick={() => setIsUploadOpen(true)}
						size="md"
					>
						<span className="hidden sm:inline">{t('Yuklash')}</span>
					</Button>

					<Button
						icon={<Plus size={ACTIONS_ICON_SIZE} />}
						size="md"
						onClick={() =>
							navigate(
								`/learning-hub/tests/create${course?.id ? `?course_id=${course.id}` : ''}`,
							)
						}
						className="w-max focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 md:w-auto"
						aria-label={t("Yangi test qo'shish")}
					>
						<span className="hidden xs:inline">{t("Yangi test qo'shish")}</span>
					</Button>
				</div>
			</header>

			{isUploadOpen && (
				<UploadQuestionsExcel isOpen={isUploadOpen} setIsOpen={setIsUploadOpen} />
			)}
		</>
	);
}
