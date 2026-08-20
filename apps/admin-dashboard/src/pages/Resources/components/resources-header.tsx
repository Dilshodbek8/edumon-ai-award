import {
	type SubjectResponseDto,
	useSubjectControllerFindAll,
} from '@esm-front/shared';
import {
	Button,
	ReactSelect,
	SearchInputComponent,
} from '@esm-front/shared-ui';
import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import type { SetPageActions } from '@esm-front/shared/interface';
import { PlusIcon } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useMemo } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useResourceContext } from '@esm-front/shared/hooks';
import type { ResourcesFormSchema } from '../schema';

interface Props {
	total: number;
	setActions: SetPageActions;
	setSearchTerm: Dispatch<SetStateAction<string | undefined>>;
	searchTerm: string | undefined;
	creatorType: string;
	onCreatorTypeChange: (value: string) => void;
	subjectId: string | null;
	onSubjectChange: (value: string | null) => void;
}

export function ResourcesHeader({
	total,
	setActions,
	setSearchTerm,
	searchTerm,
	creatorType,
	onCreatorTypeChange,
	subjectId,
	onSubjectChange,
}: Props) {
	const { t } = useTranslation();
	const { userData } = useResourceContext();
	const { reset } = useFormContext<ResourcesFormSchema>();

	const creatorTypeOptions = useMemo(
		() => [
			{ value: 'ADMINISTRATION', label: t('Administratsiya') },
			{ value: 'CLIENT', label: t('Filiallar') },
		],
		[t],
	);

	const { data: subjects } = useSubjectControllerFindAll<
		Array<SubjectResponseDto>
	>(undefined, {
		query: {
			enabled: true,
			queryKey: ['subject'],
		},
	});

	const subjectOptions = useCreateSelectOptions(subjects, {
		labelKey: 'name_uz',
		valueKey: 'id',
	});

	return (
		<header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-4 md:flex-nowrap">
			<div className="flex shrink-0 items-center gap-2">
				<h1 className="font-medium md:text-xl text-lg whitespace-nowrap">
					{t("O'quv materiallari")}
				</h1>
				<span
					className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary lg:text-sm text-xs"
					aria-live="polite"
				>
					{total ? `${total} ${t("o'quv material")}` : `${t('Mavjud emas')}`}
				</span>
			</div>
			<div className="flex w-full flex-wrap items-center justify-end gap-4 md:w-max md:flex-nowrap">
				<ReactSelect
					value={creatorType}
					onChange={(value) => onCreatorTypeChange(value as string)}
					placeholder={t('Turini tanlang')}
					isSearchable={false}
					options={creatorTypeOptions}
					className="w-full md:w-auto md:min-w-48"
				/>
				<ReactSelect
					value={subjectId || undefined}
					onChange={(value) => onSubjectChange((value as string) || null)}
					placeholder={t('Fanni tanlang')}
					isSearchable
					isClearable
					options={subjectOptions}
					className="w-full md:min-w-48"
				/>
				<SearchInputComponent
					aria-label={t("O'quv materialni qidirish")}
					placeholder={t("O'quv materialni qidirish")}
					className="w-full md:w-auto"
					value={searchTerm}
					onChange={(event) => setSearchTerm(event?.target?.value)}
				/>
				<Button
					aria-label="Add resource"
					className="w-max"
					size="md"
					onClick={() => {
						setActions({ isOpen: true, type: 'create' });
						reset({
							author: undefined,
							branch_ids: [userData?.active_branch_id],
							file_id: undefined,
							is_downloadable: false,
							is_open_for_all: false,
							name: undefined,
							make_ai_readable: false,
							logo_id: undefined,
							subject_id: undefined,
						});
					}}
				>
					<PlusIcon className="h-5 w-5" />
					<span className="ml-1">{t("O'quv material qo'shish")}</span>
				</Button>
			</div>
		</header>
	);
}
