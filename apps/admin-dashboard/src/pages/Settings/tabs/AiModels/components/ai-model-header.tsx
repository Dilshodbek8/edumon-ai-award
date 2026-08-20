import { Button } from '@esm-front/shared-ui';
import { AiModelProvider } from '@esm-front/shared/enum';
import { FilterIcon, PlusIcon } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { AIModelSchema } from '../schema';

interface IAiModelHeaderProps {
	readonly total: number;
	readonly setOpen: Dispatch<SetStateAction<boolean>>;
	readonly setRefinerOpen: Dispatch<SetStateAction<boolean>>;
}

export default function AiModelHeader({
	setOpen,
	total,
	setRefinerOpen,
}: IAiModelHeaderProps) {
	const { t } = useTranslation();

	const { reset } = useFormContext<AIModelSchema>();

	function handleAdd() {
		setOpen(true);
		reset({
			model_name: '',
			model_version: '',
			description_uz: '',
			description_ru: '',
			description_en: '',
			provider: AiModelProvider.OPENAI,
		});
	}

	return (
		<header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-4 md:flex-nowrap">
			<div className="flex responsive-xs:flex-col responsive-xs:items-start items-center gap-2">
				<h1 className="font-medium md:text-xl text-lg">
					{t("Ai modellar ro'yhati")}
				</h1>
				<span
					className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary md:text-sm text-xs"
					aria-live="polite"
				>
					{total ? `${total} ${t('modellar')}` : `${t('Mavjud emas')}`}
				</span>
			</div>

			<div className="flex w-full flex-wrap items-center gap-4 md:w-max md:flex-nowrap">
				<Button
					size="md"
					onClick={() => setRefinerOpen((prev) => !prev)}
					variant="secondary"
					icon={<FilterIcon />}
				>
					{t('Filtr')}
				</Button>
				<Button
					aria-label={t("Yangi ai model qo'shish")}
					onClick={handleAdd}
					className="focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 md:w-auto"
				>
					<PlusIcon className="h-5 w-5" />
					<span className="ml-1">{t("Yangi ai model qo'shish")}</span>
				</Button>
			</div>
		</header>
	);
}
