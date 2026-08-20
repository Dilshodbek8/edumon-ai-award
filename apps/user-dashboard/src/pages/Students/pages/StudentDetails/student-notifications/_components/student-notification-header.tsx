import { Button } from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import { Plus } from 'lucide-react';
import type { FC } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { StudentNotificationsFormSchemaType } from '../_schema';

interface Props {
	total: number;
	setActions: SetPageActions;
}
export const StudentNotificationsHeader: FC<Props> = ({
	total,
	setActions,
}) => {
	const { t } = useTranslation();
	const { reset } = useFormContext<StudentNotificationsFormSchemaType>();

	function handleAdd() {
		setActions({
			isOpen: true,
			type: 'create',
		});
		reset({
			description: undefined,
		});
	}

	return (
		<header
			className={
				'my-2 flex flex-col gap-4 rounded-md border p-4 md:flex-row md:items-center md:justify-between'
			}
		>
			<div className={'flex gap-2 md:flex-row md:items-center md:gap-4'}>
				<h1 className="font-medium lg:text-lg text-base">
					{t("Eslatmalar ro'yhati")}
				</h1>
				<span
					className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary md:text-sm text-xs"
					aria-live="polite"
				>
					{total ? `${total} ${t('eslatma')}` : `${t('Mavjud emas')}`}
				</span>
			</div>

			<Button
				icon={<Plus size={ACTIONS_ICON_SIZE} />}
				onClick={handleAdd}
				size="md"
				className="w-max focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 md:w-auto"
				aria-label={t("Yangi eslatma qo'shish")}
			>
				{t("Yangi eslatma qo'shish")}
			</Button>
		</header>
	);
};
