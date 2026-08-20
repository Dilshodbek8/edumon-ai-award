import { Button, HintCoverInfo } from '@esm-front/shared-ui';
import { Plus } from 'lucide-react';
import type { Dispatch, FC, SetStateAction } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { CourseSchemaType } from '../../_schema/course-schema';

interface Props {
	readonly total: number;
	readonly setOpen: Dispatch<SetStateAction<boolean>>;
}

export const SyllabusHeader: FC<Props> = ({ total, setOpen }) => {
	const { t } = useTranslation();
	const { reset } = useFormContext<CourseSchemaType>();
	return (
		<div
			role="banner"
			className="mb-2 flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-4 md:flex-nowrap"
		>
			<div className="flex items-center gap-2 flex-wrap">
				<h1 className="font-medium text-lg md:text-xl">
					{t("O'quv rejalar ro'yhati")}
				</h1>
				<HintCoverInfo
					suggestText={t(
						"Bu bo'limda kurs uchun o'quv rejalari qo'shiladi. Har bir kurs uchun bir nechta o'quv reja qo'shish mumkin.",
					)}
				/>
				<span
					className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary lg:text-sm text-xs"
					aria-live="polite"
				>
					{total ? `${total} ${t("o'quv rejasi")}` : `${t('Mavjud emas')}`}
				</span>
			</div>
			<Button
				className="w-full focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 md:w-auto"
				icon={<Plus className="h-5 w-5" />}
				onClick={() => {
					setOpen(true);
					reset({
						can_be_shared: true,
						name: '',
					});
				}}
			>
				{t("O'quv rejasi qo'shish")}
			</Button>
		</div>
	);
};
