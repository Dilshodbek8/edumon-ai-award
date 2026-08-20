import {
	handleApiError,
	useRequestForDemoControllerFindOne,
	useRequestForDemoControllerUpdate,
} from '@esm-front/shared';
import {
	Button,
	CalendarWithTimeSlots,
	CredenzaClose,
	CredenzaFooter,
	FormDescription,
	FormField,
	FormInput,
	FormItem,
	FormLabel,
	FullScreenLoader,
	PhoneInput,
	ReactSelect,
} from '@esm-front/shared-ui';
import { ReqDemoOrgTypeEnum } from '@esm-front/shared/enum';
import type { RequestDemoResponse } from '@esm-front/shared/types';
import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import { useFormContext, type ControllerRenderProps } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { queryClient } from '../../../main';
import type { TRequestForDemoForm } from '../_schema';
import { NumberOfStudentsSelector } from './number-of-students-selector';

interface Props {
	setOpen: Dispatch<SetStateAction<boolean>>;
}

export function RequestDemoForm({ setOpen }: Props) {
	const { t } = useTranslation();
	const { isPending, mutateAsync } = useRequestForDemoControllerUpdate();
	const [selectedDate, setSelectedDate] = useState<string>('');

	const {
		reset,
		control,
		formState: { isDirty, isValid },
		handleSubmit,
	} = useFormContext<TRequestForDemoForm>();

	const [id] = useQueryState('id', parseAsString);

	const options = [
		{ label: t('Индивидуальный'), value: ReqDemoOrgTypeEnum.INDIVIDUAL },
		{ label: t('Учебный центр'), value: ReqDemoOrgTypeEnum.LEGAL_ENTITY },
	];

	const { data: demoRequest, isLoading: demoRequestLoading } =
		useRequestForDemoControllerFindOne<RequestDemoResponse>(id!, {
			query: {
				enabled: !!id,
				queryKey: ['request-for-demo', { id: id }],
			},
		});

	useEffect(() => {
		if (demoRequest?.slot?.start_time) {
			setSelectedDate(demoRequest?.slot?.start_time);
		}

		if (demoRequest) {
			reset(demoRequest as unknown as TRequestForDemoForm);
		}
	}, [demoRequest, id]);

	const onSubmit = (values: TRequestForDemoForm) => {
		mutateAsync(
			{
				id: id!,
				data: {
					first_name: values.first_name,
					last_name: values.last_name,
					phone: values.phone,
					number_of_students: values.number_of_students,
					org_name: values.org_name,
					org_type: values.org_type,
					slot_id: values.slot_id,
				},
			},
			{
				onSuccess: () => {
					setOpen(false);
					reset();
					queryClient.invalidateQueries({ queryKey: ['request-for-demo'] });
				},
				onError: (err) => handleApiError(err),
			},
		);
	};

	if (demoRequestLoading) {
		return <FullScreenLoader />;
	}

	return (
		<form
			className="flex h-full flex-col justify-around overflow-y-auto"
			onSubmit={handleSubmit(onSubmit)}
		>
			<div className="flex flex-col gap-3 px-4">
				<FormInput
					control={control}
					name="first_name"
					label={t('Ismi')}
					autoFocus
					placeholder={t('Ismni kiriting')}
				/>
				<FormInput
					control={control}
					name="last_name"
					label={t('Familiya')}
					placeholder={t('Familiyani kiriting')}
				/>

				<FormInput
					control={control}
					name="org_name"
					label={t("O'quv markazi")}
					placeholder={t("O'quv markazi nomini kiriting")}
				/>

				<FormField
					control={control}
					name="phone"
					render={({ field }) => (
						<FormItem className="space-y-1">
							<FormLabel htmlFor="phone">{t('Tel')}</FormLabel>
							<PhoneInput id="phone" {...field} />
						</FormItem>
					)}
				/>

				<FormField
					control={control}
					name="org_type"
					render={({ field }) => (
						<FormItem className="space-y-1">
							<FormLabel>{t('Tashkilot turi')}</FormLabel>
							<FormLabel>
								<ReactSelect
									{...field}
									options={options}
									placeholder={t('Tashkilot turi tanlang')}
								/>
							</FormLabel>
							<FormDescription>
								{t('Siz kim sifatida faoliyat yuritasiz?')} <br />
								{t("O'zingizga mos variantni tanlang")}
							</FormDescription>
						</FormItem>
					)}
				/>

				<NumberOfStudentsSelector
					defaultFieldValue={demoRequest?.number_of_students!}
				/>

				<FormField
					control={control}
					name="slot_id"
					render={({ field }) => {
						return (
							<CalendarWithTimeSlots
								field={field as unknown as ControllerRenderProps}
								type="date"
								initialDate={selectedDate ? new Date(selectedDate) : undefined}
								description={t("Demo ko'rsatish uchun qulay vaqtni tanlang")}
							/>
						);
					}}
				/>
			</div>

			<CredenzaFooter className="sticky bottom-0 left-0 w-full bg-background border-t z-20">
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
}
