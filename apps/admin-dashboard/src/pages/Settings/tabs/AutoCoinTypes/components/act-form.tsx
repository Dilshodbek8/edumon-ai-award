import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	Form,
	FormControl,
	FormField,
	FormInput,
	FormItem,
	FormLabel,
	FormMessage,
	FullScreenLoader,
	ReactSelect,
} from '@esm-front/shared-ui';

import { parseAsString, useQueryState } from 'nuqs';
import {
	AutoCoinTypeEnum,
	useAutoCoinTypeControllerFindOne,
} from '@esm-front/shared';
import type { AutoCoinTypeType } from '@esm-front/shared/types';
import { useEffect } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useSubmitAutoCoinTypeForm } from '../hooks/useSubmitForm';
import type { AutoCoinFormSchemaType } from '../schema';

export default function ActForm({
	close,
}: {
	close: (value: boolean) => void;
}) {
	const { t } = useTranslation();
	const form = useFormContext<AutoCoinFormSchemaType>();
	const [id] = useQueryState('id', parseAsString);

	const { data: autoCoinType, isLoading: autoCoinLoading } =
		useAutoCoinTypeControllerFindOne<AutoCoinTypeType>(id!, {
			query: {
				enabled: !!id,
			},
		});

	const { onSubmit } = useSubmitAutoCoinTypeForm({
		close,
	});

	useEffect(() => {
		if (autoCoinType) {
			form.reset({
				...autoCoinType,
				type: autoCoinType.type as AutoCoinTypeEnum,
			});
		}
	}, [autoCoinType, id]);

	const {
		formState: { isDirty, isValid, isLoading },
	} = form;

	const typeOptions = [
		{
			label: t("Talaba yo'qlamasi"),
			value: AutoCoinTypeEnum.STUDENT_ATTANDENCE,
		},
		{ label: t('Talaba faolligi'), value: AutoCoinTypeEnum.STUDENT_ACTIVENESS },
	];

	return (
		<Form {...form}>
			{autoCoinLoading ? (
				<FullScreenLoader />
			) : (
				<form
					onSubmit={form.handleSubmit(onSubmit)}
					className="flex h-full flex-col gap-1 overflow-y-auto"
				>
					<div className="flex h-full flex-col gap-3 px-4">
						<FormField
							control={form.control}
							name="type"
							render={({ field }) => {
								return (
									<FormItem className="w-full">
										<FormLabel htmlFor="type" isRequired>
											{t('Turi')}
										</FormLabel>
										<FormControl className="w-full">
											<ReactSelect
												{...field}
												inputId="type"
												placeholder={t('Turini tanlash')}
												isSearchable={false}
												options={typeOptions}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								);
							}}
						/>
						<div className="grid grid-cols-1 md:grid-cols-3 md:gap-10">
							<FormInput
								label={t('Nomi (uz)')}
								placeholder={t('Nomi')}
								name="name_uz"
								isRequired={true}
								autoFocus
							/>
							<FormInput
								label={t('Nomi (ru)')}
								placeholder={t('Nomi')}
								name="name_ru"
								isRequired={true}
							/>
							<FormInput
								label={t('Nomi (en)')}
								placeholder={t('Nomi')}
								name="name_en"
								isRequired={true}
							/>
						</div>
						<div className="grid grid-cols-1 md:grid-cols-3 md:gap-10">
							<FormInput
								label={t('Tavsifi (uz)')}
								placeholder={t('Tavsifi')}
								name="description_uz"
								isRequired={true}
							/>
							<FormInput
								label={t('Tavsifi (en)')}
								placeholder={t('Tavsifi')}
								name="description_en"
								isRequired={true}
							/>
							<FormInput
								label={t('Tavsifi (ru)')}
								placeholder={t('Tavsifi')}
								name="description_ru"
								isRequired={true}
							/>
						</div>
					</div>

					<CredenzaFooter className="sticky bottom-0 left-0 w-full bg-background border-t">
						<div className="flex w-full justify-center gap-4 p-4 align-middle  ">
							<CredenzaClose asChild>
								<Button
									type="reset"
									variant="outline"
									className="w-full shadow-none hover:bg-background"
								>
									{t('Bekor qilish')}
								</Button>
							</CredenzaClose>
							<Button
								disabled={!isValid || !isDirty}
								loading={isLoading}
								className="w-full"
								type="submit"
							>
								{t('Saqlash')}
							</Button>
						</div>
					</CredenzaFooter>
				</form>
			)}
		</Form>
	);
}
