import {
	handleApiError,
	useBookingSpecialDayControllerCreate,
	useBookingSpecialDayControllerFindOne,
	useBookingSpecialDayControllerUpdate,
} from '@esm-front/shared';
import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	FlexibleDateRangePicker,
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	Switch,
} from '@esm-front/shared-ui';
import type { TBookingSpecialDays } from '@esm-front/shared/types';
import { formatDateLocal } from '@esm-front/shared/utils';
import { AxiosError } from 'axios';
import { useEffect, type Dispatch, type SetStateAction } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../main';
import type { BookingSpecialDaysType } from '../_schema';

interface BookingSpecialDaysFormProps {
	setOpen: Dispatch<SetStateAction<boolean>>;
}

export const BookingSpecialDaysForm: React.FC<BookingSpecialDaysFormProps> = ({
	setOpen,
}) => {
	const form = useFormContext<BookingSpecialDaysType>();
	const { t } = useTranslation();
	const createMutation = useBookingSpecialDayControllerCreate();
	const updateMutation = useBookingSpecialDayControllerUpdate();

	const {
		formState: { isDirty, isValid },
	} = form;

	const [id, setId] = useQueryState('id', parseAsString);

	const { data: specialDay } =
		useBookingSpecialDayControllerFindOne<TBookingSpecialDays>(id!);

	useEffect(() => {
		if (specialDay) {
			form.reset({
				is_working: specialDay?.is_working,
				date: {
					from: new Date(specialDay?.from),
					to: new Date(specialDay?.to),
				},
			});
		}
	}, [specialDay]);

	function onSubmit(data: BookingSpecialDaysType) {
		const payload = {
			is_working: data?.is_working,
			from: data?.date?.from?.toISOString(),
			to: data?.date?.to?.toISOString(),
			formatted_date: `${formatDateLocal(
				data?.date?.from.toISOString(),
			)} - ${formatDateLocal(data?.date?.to.toISOString())}`,
		};
		if (id) {
			updateMutation.mutate(
				{ id: id, data: payload },
				{
					onSuccess: () => {
						setOpen(false);
						form.reset();
						toast.success(t('Muvaffaqiyatli yagilandi'));
						setId(null);
						queryClient.invalidateQueries({
							queryKey: ['booking-special-days'],
						});
					},
					onError: (err) => {
						if (err instanceof AxiosError) {
							toast.error(err.response?.data?.message);
						}
					},
				},
			);
		} else {
			createMutation.mutate(
				{ data: payload },
				{
					onSuccess: () => {
						setOpen(false);
						form.reset();
						toast.success(t('Successfully created'));
						queryClient.invalidateQueries({ queryKey: ['booking-special-days'] });
					},
					onError: (err) => handleApiError(err),
				},
			);
		}
	}

	return (
		<form
			onSubmit={form.handleSubmit(onSubmit)}
			className="flex h-full flex-col justify-around"
		>
			<div className="flex h-full max-h-full flex-col gap-4 px-4">
				<FormField
					control={form.control}
					name="date"
					render={({ field }) => (
						<FormItem className="w-full space-y-1">
							<FormLabel htmlFor="date" isRequired>
								{t('Boshlanish va tugash sanasi')}
							</FormLabel>
							<FormControl>
								<FlexibleDateRangePicker
									range={{ from: field.value?.from!, to: field.value?.to! }}
									onChange={(values) => field.onChange(values)}
								/>
							</FormControl>
						</FormItem>
					)}
				/>

				<FormField
					control={form.control}
					name="is_working"
					render={({ field }) => (
						<FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
							<div className="space-y-1.5">
								<FormLabel>{t('Ish kunlari')}</FormLabel>
								<FormDescription>
									{t('Ushbu maydon bu kun ish kuni (o‘qish kuni) ekanligini bildiradi.')}
								</FormDescription>
							</div>
							<FormControl>
								<Switch checked={field.value} onCheckedChange={field.onChange} />
							</FormControl>
						</FormItem>
					)}
				/>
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
						loading={false}
						disabled={!isDirty || !isValid}
					>
						{t('Saqlash')}
					</Button>
				</div>
			</CredenzaFooter>
		</form>
	);
};
