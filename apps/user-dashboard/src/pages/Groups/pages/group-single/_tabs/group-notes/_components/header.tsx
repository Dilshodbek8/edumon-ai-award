import { Button, HintCoverInfo } from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import { NotebookPenIcon, Plus } from 'lucide-react';
import type { FC } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';
import type { GroupNotesFormSchemaType } from '../schema';

interface Props {
	readonly total: number;
	readonly setActions: SetPageActions;
}

export const GroupNotesHeader: FC<Props> = ({ total, setActions }) => {
	const { t } = useTranslation();
	const { reset } = useFormContext<GroupNotesFormSchemaType>();
	const location = useLocation();
	function handleCreate() {
		setActions({
			isOpen: true,
			type: 'create',
		});
		reset({ note: undefined, redirect_to: location.pathname });
	}

	return (
		<header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border/60 bg-card px-5 py-4 shadow-sm md:flex-nowrap">
			<div className="flex items-center gap-3">
				<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary shadow-md shadow-primary/30">
					<NotebookPenIcon className="h-5 w-5 text-primary-foreground" />
				</div>
				<div>
					<div className="flex items-center gap-2">
						<h1 className="text-lg font-semibold tracking-tight md:text-xl">
							{t("Izohlar ro'yhati")}
						</h1>
						<HintCoverInfo
							suggestText={t(
								"Bu bo'limda xodimlar guruhga oid eslatma yoki muhim ma'lumotlarni yozib qoldirishlari mumkin. Har bir yozilgan izoh asosida boshqa xodimlarga vazifa yaratish ham mumkin. Bu guruh faoliyatini muvofiqlashtirish va hamkorlikni osonlashtiradi.",
							)}
						/>
					</div>
					<p className="text-xs text-muted-foreground" aria-live="polite">
						{total > 0 ? `${total} ${t('izoh')}` : t('Mavjud emas')}
					</p>
				</div>
			</div>

			<Button
				aria-label={t("Izoh qo'shish")}
				onClick={handleCreate}
				className="gap-2 rounded-xl"
			>
				<Plus className="h-4 w-4" />
				{t("Izoh qo'shish")}
			</Button>
		</header>
	);
};
