import { Button, useConfirm } from '@esm-front/shared-ui';
import type { FC } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import type { TSyllabusFormValuesSchema } from './schema';
interface FormSubmissionFooterProps {
	isPending?: boolean;
}
export const FormSubmissionFooter: FC<FormSubmissionFooterProps> = ({
	isPending,
}) => {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const {
		control,
		formState: { isDirty, isValid },
	} = useFormContext<TSyllabusFormValuesSchema>();
	const confirm = useConfirm();

	const fields = useWatch({
		control,
		name: 'themes',
	});

	const handleReset = () => {
		if (isDirty || isValid) {
			confirm({
				title: t("Bu amal o'zgarishlarni bekor qiladi"),
				body: t("Saqlanmagan o'zgarishlarni o'chirmoqchimisiz?"),
				actionButton: t('Yopish'),
				cancelButton: t('Bekor qilish'),
			}).then(() => {
				navigate(-1);
			});
		} else {
			navigate(-1);
		}
	};

	return (
		<div className="sticky bottom-0 z-10 mt-auto border-t border-border/40 bg-background/60 backdrop-blur-xl backdrop-saturate-150">
			<div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:justify-end">
				<Button
					onClick={handleReset}
					type="reset"
					variant="ghost"
					size="sm"
					className="rounded-lg text-muted-foreground hover:text-foreground"
				>
					{t('Bekor qilish')}
				</Button>
				<Button
					type="submit"
					disabled={fields.length === 0}
					loading={isPending}
					size="sm"
					className="min-w-[120px] rounded-lg shadow-sm shadow-primary/20"
				>
					{t('Saqlash')}
				</Button>
			</div>
		</div>
	);
};
