import { Button } from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import type { GroupData } from '@esm-front/shared/types';
import { PercentIcon, Plus } from 'lucide-react';
import type { FC } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { groupDiscountFormSchemaType } from './group-discount-form/group-discount-form.schema';

interface GroupDiscountHeaderProps {
	total: number;
	setActions: SetPageActions;
	groupData: GroupData;
}

export const GroupDiscountHeader: FC<GroupDiscountHeaderProps> = ({
	total,
	setActions,
	groupData,
}) => {
	const { t } = useTranslation();
	const { reset } = useFormContext<groupDiscountFormSchemaType>();
	return (
		<header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border/60 bg-card px-5 py-4 shadow-sm md:flex-nowrap">
			<div className="flex items-center gap-3">
				<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary shadow-md shadow-primary/30">
					<PercentIcon className="h-5 w-5 text-primary-foreground" />
				</div>
				<div>
					<h1 className="text-lg font-semibold tracking-tight md:text-xl">
						{t("Chegirmalar ro'yhati")}
					</h1>
					<p className="text-xs text-muted-foreground" aria-live="polite">
						{total > 0 ? `${total} ${t('chegirmalar')}` : t('Mavjud emas')}
					</p>
				</div>
			</div>

			<Button
				aria-label={t("Chegirma qo'shish")}
				className="gap-2 rounded-xl"
				onClick={() => {
					reset({
						real_price: groupData.course_cost,
						date: undefined,
						discount_price: undefined,
						description: undefined,
						student_id: undefined,
					});
					setActions({ isOpen: true, type: 'create' });
				}}
			>
				<Plus className="h-4 w-4" />
				{t("Chegirma qo'shish")}
			</Button>
		</header>
	);
};
