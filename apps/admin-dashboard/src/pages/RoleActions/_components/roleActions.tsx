import { Button, useConfirm } from '@esm-front/shared-ui';
import { hasTruthyValues } from '@esm-front/shared/utils';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

interface Props {
	isPending: boolean;
}

export function RoleActionButtons({ isPending }: Props) {
	const { t } = useTranslation();
	const {
		formState: { isDirty, isValid, dirtyFields },
	} = useFormContext();

	const confirm = useConfirm();
	const navigate = useNavigate();

	return (
		<div className="flex w-full justify-end gap-3 border-t bg-background px-4 py-4 shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
			<Button
				type="button"
				variant={'outline'}
				onClick={() => {
					const hasTrue = hasTruthyValues(dirtyFields);
					if (hasTrue) {
						confirm({
							title: t("Bu amal o'zgarishlarni bekor qiladi"),
							body: t("Saqlanmagan o'zgarishlarni o'chirmoqchimisiz?"),
							actionButton: t('Yopish'),
							cancelButton: t('Bekor qilish'),
						}).then(() => {
							navigate('/roles');
						});
					} else navigate('/roles');
				}}
			>
				{t('Bekor qilish')}
			</Button>
			<Button type="submit" loading={isPending} disabled={!isDirty || !isValid}>
				{t('Saqlash')}
			</Button>
		</div>
	);
}
