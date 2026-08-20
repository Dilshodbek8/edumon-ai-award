import {
	handleApiError,
	type UpdateFormDto,
	useFormControllerUpdateOne,
} from '@esm-front/shared';
import {
	Loader,
	Switch,
	Tooltip,
	TooltipContent,
	TooltipTrigger,
	cn,
} from '@esm-front/shared-ui';
import type { FormResponse } from '@esm-front/shared/types';
import { type FC, memo } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../../main';
import useUserStore from '../../../../../../store/useUserDataStore';

interface PublishFormBtnProps {
	form: FormResponse;
}

const PublishFormBtn: FC<PublishFormBtnProps> = memo(({ form }) => {
	const { t } = useTranslation();
	const { mutateAsync, isPending } = useFormControllerUpdateOne();
	const { userData } = useUserStore();

	const published = !!form?.published;

	const handlePublishForm = () => {
		const updatedForm: UpdateFormDto = {
			banner_img: form?.banner_img?.id!,
			lead_section_id: form?.lead_section_id,
			created_by_id: userData?.worker_id!,
			type: form.type,
			branch_id: form?.branch_id,
			name: form.name,
			description: form.description,
			lead_source_id: form.lead_source_id,
			published: !published,
			content: form.content as string,
		};

		mutateAsync(
			{
				id: form?.id,
				data: updatedForm,
			},
			{
				onSuccess: () => {
					toast(published ? t("Havola o'chirildi") : t('Havola faolashtirildi'));
					queryClient.invalidateQueries({
						queryKey: ['builder'],
					});
				},
				onError: (err) => handleApiError(err),
			},
		);
	};

	return (
		<Tooltip>
			<TooltipTrigger asChild>
				<button
					type="button"
					role="switch"
					aria-checked={published}
					aria-label={published ? t("Havola o'chirish") : t('Havola faolashtirish')}
					disabled={isPending}
					onClick={handlePublishForm}
					className={cn(
						'group inline-flex items-center gap-3 rounded-full border px-4 py-1.5',
						'font-mono text-[10.5px] uppercase tracking-[0.22em]',
						'transition-colors duration-300',
						'disabled:cursor-not-allowed disabled:opacity-60',
						published
							? 'border-emerald-500/40 bg-emerald-500/[0.06] text-emerald-700 dark:text-emerald-300'
							: 'border-border bg-background text-muted-foreground hover:text-foreground',
					)}
				>
					<span
						className={cn(
							'relative inline-flex h-1.5 w-1.5 rounded-full',
							published ? 'bg-emerald-500' : 'bg-muted-foreground/50',
						)}
					>
						{published && (
							<span className="absolute inset-0 inline-flex h-full w-full animate-ping rounded-full bg-emerald-500/60" />
						)}
					</span>
					<span>{published ? t('Efirda') : t('Qoralama')}</span>
					{isPending ? (
						<Loader className="h-3 w-3 animate-spin" />
					) : (
						<Switch
							checked={published}
							className="pointer-events-none scale-[0.8] data-[state=checked]:bg-emerald-500"
						/>
					)}
				</button>
			</TooltipTrigger>
			<TooltipContent>
				{published ? t("Havola o'chirish") : t('Havola faolashtirish')}
			</TooltipContent>
		</Tooltip>
	);
});

export default PublishFormBtn;
