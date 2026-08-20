import {
	Button,
	ReactSelect,
	SearchInputComponent,
} from '@esm-front/shared-ui';
import type { OptionType } from '../../types/react-select';
import { FolderPlus } from 'lucide-react';
import type { Dispatch, FC, SetStateAction } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

interface TestFolderHeaderProps {
	readonly total: number;
	readonly setSearchTerm: (value: string | null) => void;
	readonly setOpen: Dispatch<SetStateAction<boolean>>;
	readonly creatorType?: string;
	readonly onCreatorTypeChange?: (value: string) => void;
	readonly creatorTypeOptions?: OptionType[];
	readonly subjectId?: string;
	readonly onSubjectChange?: (value: string) => void;
	readonly subjectOptions?: OptionType[];
}

export const TestFolderHeader: FC<TestFolderHeaderProps> = ({
	total,
	setSearchTerm,
	setOpen,
	creatorType,
	onCreatorTypeChange,
	creatorTypeOptions,
	subjectId,
	onSubjectChange,
	subjectOptions,
}) => {
	const { t } = useTranslation();
	const { reset } = useFormContext();

	const handleOpen = () => {
		setOpen(true);
		reset();
	};

	return (
		<div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-4 md:flex-nowrap">
			<div className="flex shrink-0 items-center gap-2">
				<h1 className="font-medium text-lg md:text-xl whitespace-nowrap">
					{t("Test to'plamlari")}
				</h1>
				<span
					className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary md:text-sm text-xs"
					aria-live="polite"
				>
					{total
						? `${total} ${t("to'plam")}`
						: `${t('Mavjud emas')}`}
				</span>
			</div>

			<div className="flex w-full flex-wrap items-center justify-end gap-4 md:w-max md:flex-nowrap">
				{creatorTypeOptions && onCreatorTypeChange && (
					<ReactSelect
						value={creatorType}
						onChange={(value) => onCreatorTypeChange(value as string)}
						placeholder={t('Turini tanlang')}
						isSearchable={false}
						options={creatorTypeOptions}
						className="w-full md:w-auto md:min-w-48"
					/>
				)}

				{subjectOptions && onSubjectChange && (
					<ReactSelect
						value={subjectId}
						onChange={(value) => onSubjectChange(value as string)}
						placeholder={t('Fan tanlang')}
						isClearable
						options={subjectOptions}
						className="w-full md:min-w-48"
					/>
				)}

				<SearchInputComponent
					className="w-full text-base md:w-auto"
					placeholder={t("To'plamlarni izlash...")}
					onChange={(event) => {
						const value = event.target.value;
						setSearchTerm(value || null);
					}}
				/>

				<Button
					onClick={handleOpen}
					icon={<FolderPlus className="h-5 w-5" />}
					className="my-2 w-full focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 md:my-0 md:w-auto"
				>
					{t("Yangi to'plam")}
				</Button>
			</div>
		</div>
	);
};
