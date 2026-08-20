import { useAdministrationControllerGetUsers } from '@esm-front/shared';
import {
	Button,
	cn,
	CredenzaClose,
	CredenzaFooter,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	GroupTimePicker,
	ReactSelect,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import { UserInfoEnum } from '@esm-front/shared/enum';
import type { SetPageActions } from '@esm-front/shared/interface';
import type { AdminUsersType } from '@esm-front/shared/types';
import {
	getDayOptions,
	PAGE_START,
	TAKE_DATA_LIMIT,
} from '@esm-front/shared/variables';
import { Clock, MinusIcon } from 'lucide-react';
import { useEffect, useMemo, type FC } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useSubmitAdminSettings } from '../_hooks/use-submit-admin-settings';
import type { TAdministrationSchema } from '../schema';
import { useSettingsStore } from '../store/use-settings-store';

interface Props {
	setActions: SetPageActions;
}

export const SettingsForm: FC<Props> = ({ setActions }) => {
	const formContext = useFormContext<TAdministrationSchema>();

	const {
		control,
		handleSubmit,
		formState: { isDirty, isValid },
	} = formContext;
	const { t } = useTranslation();

	const { onSubmit, isPending } = useSubmitAdminSettings({ setActions });

	const { settings } = useSettingsStore();

	const { data: moderators, isLoading: isLoadingModerators } =
		useAdministrationControllerGetUsers<APIResponse<AdminUsersType>>(
			{
				user_type: UserInfoEnum.MODERATOR,
				pageable: false,
			},
			{
				request: {
					params: {
						page: PAGE_START,
						take: TAKE_DATA_LIMIT,
					},
				},
			},
		);

	const moderatorOptions = useMemo(() => {
		if (!moderators?.data) return [];
		return moderators?.data?.map((moderator) => ({
			label: `${moderator?.first_name} ${moderator.last_name}`,
			value: moderator?.id,
		}));
	}, [moderators]);

	useEffect(() => {
		if (settings) {
			formContext.setValue('booking_moderators', settings.booking_moderators);
			formContext.setValue('working_days', settings.working_days);
			formContext.setValue('work_start_time', settings.work_start_time);
			formContext.setValue('work_end_time', settings.work_end_time);
		}
	}, [settings]);

	return (
		<form
			onSubmit={handleSubmit(onSubmit)}
			className="flex h-full flex-col justify-around"
		>
			<div className="flex h-full flex-col gap-2 px-4 pb-2">
				<FormField
					control={control}
					name="booking_moderators"
					render={({ field }) => {
						return (
							<FormItem>
								<FormLabel>{t('Nazoratchilar')}</FormLabel>
								<FormControl>
									<ReactSelect
										{...field}
										isMulti
										isLoading={isLoadingModerators}
										options={moderatorOptions}
										placeholder={t('Nazoratchilarni tanlang')}
									/>
								</FormControl>
							</FormItem>
						);
					}}
				/>

				<FormField
					control={control}
					name="working_days"
					render={({ field }) => {
						return (
							<FormItem>
								<FormLabel>{t('Ish kunlari')}</FormLabel>
								<FormControl>
									<ReactSelect
										{...field}
										isMulti
										options={getDayOptions(t)}
										placeholder={t('Ish kunlarini tanlang')}
									/>
								</FormControl>
							</FormItem>
						);
					}}
				/>

				<div className="justify-between rounded-md border p-2">
					<div className="mb-1 flex items-center gap-2 text-sm">
						<span>{t('Boshlanish vaqi')}</span>
						<MinusIcon className="h-4 w-4" />
						<span>{t('Tugash vaqti')}</span>
					</div>
					<div className="flex h-10 w-full justify-between rounded-md border">
						<div className="flex w-full items-center gap-2 p-2 px-3">
							<Clock size={'16'} />
							<FormField
								control={control}
								name="work_start_time"
								render={({ field }) => {
									return (
										<FormItem>
											<FormControl>
												<GroupTimePicker date={field.value!} setDate={field.onChange} />
											</FormControl>
											<FormMessage />
										</FormItem>
									);
								}}
							/>
						</div>
						<div className={cn('flex w-full items-center gap-2 border-l p-2 px-3')}>
							<Clock size={'16'} />
							<FormField
								control={control}
								name="work_end_time"
								render={({ field }) => {
									return (
										<FormItem>
											<FormControl>
												<GroupTimePicker date={field.value!} setDate={field.onChange} />
											</FormControl>
											<FormMessage />
										</FormItem>
									);
								}}
							/>
						</div>
					</div>
				</div>
			</div>
			<CredenzaFooter className="sticky bottom-0 left-0 w-full bg-background border-t">
				<div className="flex w-full justify-center gap-4 p-4 align-middle  ">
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
						loading={isPending}
						disabled={!isDirty || !isValid}
					>
						{t('Saqlash')}
					</Button>
				</div>
			</CredenzaFooter>
		</form>
	);
};
