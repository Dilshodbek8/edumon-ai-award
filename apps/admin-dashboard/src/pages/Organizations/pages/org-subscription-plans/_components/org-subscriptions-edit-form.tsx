import {
	handleApiError,
	SubscriptionStatus,
	useSubscriptionControllerUpdateSubscriptionByAdmin,
} from '@esm-front/shared';
import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	FormControl,
	FormDatePickerComponent,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	type OptionType,
	ReactSelect,
} from '@esm-front/shared-ui';
import type { OrgSubscriptionType } from '@esm-front/shared/types';
import { type Dispatch, type SetStateAction, useMemo } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../main';
import type { OrgSubscriptionEditSchema } from '../_schema';

interface Props {
	setOpen: Dispatch<SetStateAction<boolean>>;
	subscription: OrgSubscriptionType;
}

export function OrgSubscriptionsEditForm({ setOpen, subscription }: Props) {
	const { t } = useTranslation();
	const form = useFormContext<OrgSubscriptionEditSchema>();
	const updateMutation = useSubscriptionControllerUpdateSubscriptionByAdmin();

	const statusOptions: OptionType[] = useMemo(
		() => [
			{ value: SubscriptionStatus.ACTIVE, label: t('Faol') },
			{ value: SubscriptionStatus.CANCELED, label: t('Bekor qilingan') },
			{ value: SubscriptionStatus.PAST_DUE, label: t("To'lov muddati o'tgan") },
		],
		[t],
	);

	function onSubmit(values: OrgSubscriptionEditSchema) {
		updateMutation.mutate(
			{
				id: subscription.id,
				data: {
					status: values.status,
					end_date: values.end_date.toISOString(),
				},
			},
			{
				onSuccess: () => {
					form.reset();
					setOpen(false);
					queryClient.invalidateQueries({
						queryKey: ['/subscription/organization'],
					});
					toast.success(t('Muvaffaqiyatli yangilandi'));
				},
				onError: (err) => handleApiError(err),
			},
		);
	}

	return (
		<form
			className="flex h-full flex-col justify-around"
			onSubmit={form.handleSubmit(onSubmit)}
		>
			<div className="flex h-full flex-col gap-4 px-4">
				<FormField
					control={form.control}
					name="status"
					render={({ field }) => (
						<FormItem>
							<FormLabel isRequired>{t('Holati')}</FormLabel>
							<FormControl>
								<ReactSelect
									{...field}
									options={statusOptions}
									isSearchable={false}
									isClearable={false}
									placeholder={t('Holatni tanlang')}
									onChange={(value) => field.onChange(value)}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormDatePickerComponent
					name="end_date"
					label={t('Tugash sanasi')}
					isRequired
					placeholderText={t('Tugash sanasini tanlang')}
					calendarDisabled={{ before: new Date() }}
				/>
			</div>
			<CredenzaFooter className="sticky bottom-0 left-0 w-full border-t bg-background">
				<div className="flex w-full justify-center gap-4 p-4 align-middle">
					<CredenzaClose asChild>
						<Button
							type="button"
							variant="outline"
							className="w-full shadow-none hover:bg-background"
						>
							{t('Bekor qilish')}
						</Button>
					</CredenzaClose>
					<Button
						className="w-full"
						type="submit"
						loading={updateMutation.isPending}
					>
						{t('Saqlash')}
					</Button>
				</div>
			</CredenzaFooter>
		</form>
	);
}
