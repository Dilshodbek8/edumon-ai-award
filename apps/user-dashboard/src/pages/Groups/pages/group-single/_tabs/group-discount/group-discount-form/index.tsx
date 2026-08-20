import {
	handleApiError,
	useStudentAndGroupControllerGetGroupStudents,
	useStudentDiscountControllerCreateStudentDiscount,
	useStudentDiscountControllerGetOneStudentDiscount,
	useStudentDiscountControllerUpdateStudentDiscount,
} from '@esm-front/shared';
import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	FlexibleDateRangePicker,
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	FormNumberInput,
	Loader,
	ReactSelect,
	Textarea,
} from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import type {
	StudentGroupType,
	TStudentDiscountResult,
} from '@esm-front/shared/types';
import { cannotSetBeforeToday } from '@esm-front/shared/utils';
import { queryClient } from '../../../../../../../main';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { parseAsString, useQueryState } from 'nuqs';
import { type FC, memo, useEffect, useMemo } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import useGroupInfo from '../../../_shared/store/use-group-info';
import type { groupDiscountFormSchemaType } from './group-discount-form.schema';

interface Props {
	readonly close: SetPageActions;
}

const GroupDiscountForm: FC<Props> = memo(({ close }: Props) => {
	const { groupInfo: groupData } = useGroupInfo();
	const { t } = useTranslation();
	const form = useFormContext<groupDiscountFormSchemaType>();
	const [identifier, setIdentifier] = useQueryState('id', parseAsString);
	const { userData } = useUserStore();
	const params = useParams<{ id: string }>();
	const { id } = params;
	//Query
	const { data: students, isLoading } =
		useStudentAndGroupControllerGetGroupStudents<StudentGroupType[]>({
			group_id: id!,
		});
	const { data: discountDetails, isLoading: isLoadingLead } =
		useStudentDiscountControllerGetOneStudentDiscount<TStudentDiscountResult>(
			identifier!,
			{
				query: {
					enabled: !!identifier,
				},
			},
		);

	const options = useMemo(() => {
		if (!students && students === undefined) return [];
		return students?.map((option) => ({
			value: option?.student_id,
			label: `${option?.student?.first_name} ${option?.student?.last_name}`,
		}));
	}, [students]);

	const { handleSubmit, control, reset } = form;

	/** create discount mutation method */
	const createMutation = useStudentDiscountControllerCreateStudentDiscount();

	/** update discount mutation method */
	const patchSingleGroupDiscountApi =
		useStudentDiscountControllerUpdateStudentDiscount();

	/** update discount fields */
	useEffect(() => {
		if (identifier && discountDetails) {
			reset({
				description: discountDetails?.description,
				date: {
					from_date: new Date(discountDetails?.from_date),
					to_date: new Date(discountDetails?.to_date),
				},
				discount_price: discountDetails?.discount_price,
				real_price: discountDetails?.real_price,
				student_id: discountDetails?.student_id?.id,
			});
		}
	}, [identifier, discountDetails]);

	/** submit form validation function for update & create */
	const onSubmit = (data: groupDiscountFormSchemaType) => {
		const payload = {
			description: data?.description!,
			discount_price: +data?.discount_price,
			from_date: data?.date?.from_date?.toISOString()!,
			to_date: data?.date?.to_date?.toISOString()!,
			real_price: groupData?.course_cost as number,
			student_id: data?.student_id,
			group_id: id!,
			created_by: userData?.worker_id!,
		};
		if (identifier) {
			patchSingleGroupDiscountApi.mutate(
				{
					id: identifier,
					data: payload,
				},
				{
					onSuccess: () => {
						queryClient.invalidateQueries({ queryKey: ['/api/student-discount'] });
						toast.success(t('Muvaffaqiyatli yangilandi'));
						setIdentifier(null);
						close({ isOpen: false, type: 'update' });
					},
					onError: (err) => handleApiError(err),
				},
			);
		} else {
			createMutation.mutate(
				{ data: payload },
				{
					onSuccess: () => {
						toast.success(t('Muvaffaqiyatli yaratildi'));
						queryClient.invalidateQueries({ queryKey: ['/api/student-discount'] });
						close({ isOpen: false, type: 'create' });
					},
					onError: (err) => handleApiError(err),
				},
			);
		}
	};

	const isPending =
		createMutation?.isPending || patchSingleGroupDiscountApi?.isPending;

	return (
		<Form {...form}>
			{isLoadingLead ? (
				<div className="flex h-screen flex-col items-center justify-center">
					<Loader />
				</div>
			) : (
				<form
					onSubmit={handleSubmit(onSubmit)}
					className="flex h-full flex-col justify-around gap-2 overflow-y-auto"
				>
					<div className="flex h-full flex-col gap-2 px-4 pb-2">
						<FormField
							name={'student_id'}
							control={control}
							render={({ field }) => (
								<FormItem>
									<FormLabel isRequired>{t('Talaba')}</FormLabel>
									<ReactSelect
										{...field}
										isSearchable={true}
										isLoading={isLoading}
										isClearable={true}
										options={options || []}
										placeholder={t('Talabani tanlang')}
									/>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormNumberInput
							label={t('Kurs narxi')}
							isRequired={true}
							placeholder={t('Kurs narxini kiriting')}
							control={form.control}
							thousandSeparator=" "
							suffix={" so'm"}
							name="real_price"
							disabled={true}
						/>

						<FormNumberInput
							label={t('Chegirmalik narxi')}
							isRequired={true}
							placeholder={t('Chegirmalik narxini kiriting')}
							control={form.control}
							suffix={" so'm"}
							thousandSeparator=" "
							name="discount_price"
							disabled={
								createMutation?.isPending || patchSingleGroupDiscountApi?.isPending
							}
						/>

						<FormField
							control={control}
							name="date"
							render={({ field }) => {
								return (
									<FormItem className="w-full space-y-1">
										<FormLabel isRequired htmlFor="date">
											{t('Boshlanish va tugash sanasi')}
										</FormLabel>
										<FormControl>
											<FlexibleDateRangePicker
												range={{
													from: field.value?.from_date!,
													to: field.value?.to_date!,
												}}
												onChange={(values) => {
													field.onChange({
														from_date: values?.from!,
														to_date: values?.to!,
													});
												}}
												calendarDisabled={cannotSetBeforeToday}
											/>
										</FormControl>
									</FormItem>
								);
							}}
						/>

						<FormField
							name="description"
							control={control}
							render={({ field }) => (
								<FormItem className="space-y-1">
									<FormLabel htmlFor="description">{t('Izoh')}</FormLabel>
									<FormControl>
										<Textarea
											{...field}
											placeholder={t('Izohni kiriting')}
											id="description"
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					</div>
					<CredenzaFooter className="sticky bottom-0 left-0 w-full bg-background border-t">
						<div className="flex w-full justify-center gap-4 p-4 align-middle  ">
							<CredenzaClose asChild>
								<Button
									type="reset"
									variant="outline"
									className="w-full shadow-none hover:bg-background"
									onClick={() => close({ isOpen: false, type: 'create' })}
									disabled={isPending}
								>
									{t('Bekor qilish')}
								</Button>
							</CredenzaClose>
							<Button loading={isPending} className="w-full" type="submit">
								{t('Saqlash')}
							</Button>
						</div>
					</CredenzaFooter>
				</form>
			)}
		</Form>
	);
});

export default GroupDiscountForm;
