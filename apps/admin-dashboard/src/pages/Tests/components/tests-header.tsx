import { Button, ReactSelect, type OptionType } from '@esm-front/shared-ui';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import { Plus } from 'lucide-react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

type Props = {
	totalTests: number;
	creatorType: string;
	onCreatorTypeChange: (value: string) => void;
	folderId?: string;
	setFolderId?: (value: string | null) => void;
	folderOptions?: OptionType[];
	selectedFolderCourseId?: string;
	selectedFolderSubjectId?: string;
};

export function TestsHeader({
	totalTests,
	creatorType,
	onCreatorTypeChange,
	folderId,
	setFolderId,
	folderOptions = [],
	selectedFolderCourseId,
	selectedFolderSubjectId,
}: Props) {
	const { t } = useTranslation();
	const navigate = useNavigate();

	const creatorTypeOptions = useMemo(
		() => [
			{ value: 'ADMINISTRATION', label: t('Administratsiya') },
			{ value: 'CLIENT', label: t('Filiallar') },
		],
		[t],
	);

	return (
		<header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-4 md:flex-nowrap">
			<div className="flex shrink-0 items-center gap-2">
				<h1 className="font-medium md:text-xl text-lg whitespace-nowrap">
					{t("Testlar ro'yhati")}
				</h1>
				<span
					className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary lg:text-sm text-xs"
					aria-live="polite"
				>
					{totalTests
						? `${totalTests} ${t('testlar')}`
						: `${t('Mavjud emas')}`}
				</span>
			</div>
			<div className="flex w-full flex-wrap items-center justify-end gap-4 md:w-max md:flex-nowrap">
				<ReactSelect
					value={creatorType}
					onChange={(value) => {
						onCreatorTypeChange(value as string);
						setFolderId?.(null);
					}}
					placeholder={t('Turini tanlang')}
					isSearchable={false}
					options={creatorTypeOptions}
					className="w-full md:w-auto md:min-w-48"
				/>
				<ReactSelect
					value={folderId || undefined}
					onChange={(value) => setFolderId?.((value as string) || null)}
					placeholder={t("To'plamni tanlang")}
					isSearchable
					isClearable
					options={folderOptions}
					className="w-full md:min-w-48"
				/>
				<Button
					icon={<Plus size={ACTIONS_ICON_SIZE} />}
					size="md"
					onClick={() => {
						const params = new URLSearchParams();
						if (folderId) params.set('test_folder_id', folderId);
						if (selectedFolderCourseId) params.set('course_id', selectedFolderCourseId);
						if (selectedFolderSubjectId) params.set('subject_id', selectedFolderSubjectId);
						const query = params.toString();
						navigate(`/tests/create${query ? `?${query}` : ''}`);
					}}
				>
					{t("Yangi test qo'shish")}
				</Button>
			</div>
		</header>
	);
}
