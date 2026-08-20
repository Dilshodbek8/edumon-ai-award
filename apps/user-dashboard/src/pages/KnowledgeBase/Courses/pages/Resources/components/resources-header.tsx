import {
	Button,
	ReactSelect,
	SearchInputComponent,
} from '@esm-front/shared-ui';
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
}

export function ResourcesHeader({
	total,
	setActions,
	setSearchTerm,
	searchTerm,
	creatorType,
	onCreatorTypeChange,
}: Props) {
	const { t } = useTranslation();
	const { userData, coursePreset } = useResourceContext();
	const { reset } = useFormContext<ResourcesFormSchema>();

	const creatorTypeOptions = useMemo(
		() => [
			{ value: 'ADMINISTRATION', label: t('Tashqi') },
			{ value: 'CLIENT', label: t('Shaxsiy') },
		],
		[t],
	);

	const isClient = creatorType === 'CLIENT';

	return (
		<header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-4 md:flex-nowrap">
			<div className="responsive-mobile:mb-2 flex items-center gap-x-2 flex-wrap">
				<h1 className="font-medium md:text-xl text-lg">{t('Resurslar')}</h1>
				<span
					className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary md:text-sm text-xs"
					aria-live="polite"
				>
					{total ? `${total} ${t('resurs')}` : `${t('Mavjud emas')}`}
				</span>
			</div>
			<div className="flex flex-wrap items-center gap-2 md:flex-nowrap">
				<ReactSelect
					value={creatorType}
					onChange={(value) => onCreatorTypeChange(value as string)}
					placeholder={t('Turini tanlang')}
					isSearchable={false}
					options={creatorTypeOptions}
					className="w-full md:w-auto md:min-w-40"
				/>
				<SearchInputComponent
					aria-label={t('Resursni qidirish')}
					placeholder={t('Resursni qidirish')}
					className="w-full md:w-auto"
					value={searchTerm}
					onChange={(event) => setSearchTerm(event?.target?.value)}
				/>
				{isClient && (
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
								subject_id: coursePreset?.subject_id ?? undefined,
							});
						}}
					>
						<PlusIcon className="h-5 w-5" />
						<span className="ml-1">{t("Resurs qo'shish")}</span>
					</Button>
				)}
			</div>
		</header>
	);
}
