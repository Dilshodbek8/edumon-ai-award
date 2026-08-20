import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	FullScreenLoader,
	Switch,
	Textarea,
} from '@esm-front/shared-ui';

import { useDayOffsControllerFindOne } from '@esm-front/shared';
import type { RestDayType } from '@esm-front/shared/types';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { type Dispatch, type SetStateAction, useEffect } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { useDayOffsFormHandle } from '../../_hooks/useDayOffsFormHandle';
import type { dayOffFormSchemaType } from '../../_schema';
import { DayOffBranchesSelectField } from './fields/branches-select';
import { DayOffRangeSelectField } from './fields/range-select-field';

type Props = {
	readonly close: Dispatch<SetStateAction<boolean>>;
};

export default function RestDaysForm({ close }: Props) {
	const { t } = useTranslation();

	// Query
	const [id] = useQueryState('id', parseAsString);

	const form = useFormContext<dayOffFormSchemaType>();

	const { data: restDays, isLoading: isLoadingRestDays } =
		useDayOffsControllerFindOne<RestDayType>(id!, {
			query: {
				enabled: !!id,
			},
		});

	// User store
	const { userData } = useUserStore();

	const {
		reset,
		control,
		formState: { isDirty, isValid },
	} = form;

	useEffect(() => {
		if (id && restDays) {
			reset({
				...restDays,
				date: {
					from: new Date(restDays.from_date),
					to: new Date(restDays.to_date),
				},
			});
		} else {
			reset({
				description: '',
				branch_id: [userData?.active_branch_id],
				is_salary_calculated_on_holidays: true,
			});
		}
	}, [id, restDays]);

	const { onSubmit, isPending } = useDayOffsFormHandle({
		close,
	});

	return (
		<div className="h-full">
			{isLoadingRestDays ? (
				<FullScreenLoader />
			) : (
				<form
					onSubmit={form.handleSubmit(onSubmit)}
					className="flex h-full w-full flex-col justify-around"
				>
					<div className="flex h-full flex-col gap-2 px-4 pb-2">
						<FormField
							control={control}
							name="description"
							render={({ field }) => (
								<FormItem className="space-y-1">
									<FormLabel htmlFor="description" isRequired>
										{t('Sabab')}
									</FormLabel>
									<FormControl>
										<Textarea
											{...field}
											rows={8}
											id="description"
											placeholder={t('Sababini kiriting')}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						{/* Date Field */}
						<DayOffRangeSelectField />
						{/* Branches Field */}
						{userData?.isBusinessOwner ? <DayOffBranchesSelectField /> : null}
						<FormField
							control={control}
							name="is_salary_calculated_on_holidays"
							render={({ field }) => (
								<FormItem className="flex items-center justify-between rounded-md border px-3 py-2">
									<FormLabel
										htmlFor="is-salary-calculated-on-holidays"
										className="font-normal"
										hint={t(
											"Yoqilgan bo'lsa — soatlik (davomat) xodimlarga shu kunlar uchun kunlik norma bo'yicha maosh hisoblanadi, qat'iy maoshlilarga ta'sir qilmaydi. O'chirilgan bo'lsa — bu kunlar uchun maosh hisoblanmaydi.",
										)}
									>
										{t("Bayram kunlari uchun maosh to'lanadi")}
									</FormLabel>
									<FormControl>
										<Switch
											id="is-salary-calculated-on-holidays"
											checked={field.value ?? true}
											onCheckedChange={field.onChange}
										/>
									</FormControl>
								</FormItem>
							)}
						/>
					</div>
					<CredenzaFooter className="sticky bottom-0 left-0 w-full bg-background border-t">
						<div className="flex w-full justify-center gap-4 p-4 align-middle  ">
							<CredenzaClose asChild>
								<Button
									disabled={isPending}
									type="reset"
									variant="outline"
									className="w-full shadow-none hover:bg-background"
								>
									{t('Bekor qilish')}
								</Button>
							</CredenzaClose>
							<Button
								disabled={!isValid || !isDirty}
								loading={isPending}
								className="w-full"
								type="submit"
							>
								{t('Saqlash')}
							</Button>
						</div>
					</CredenzaFooter>
				</form>
			)}
		</div>
	);
}
