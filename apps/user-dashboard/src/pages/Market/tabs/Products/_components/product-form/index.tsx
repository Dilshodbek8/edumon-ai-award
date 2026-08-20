import { parseAsString, useQueryState } from 'nuqs';
import {
	type GetProductByFilterDto,
	useProductControllerFindOne,
} from '@esm-front/shared';
import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	FileUploader,
	FormControl,
	FormField,
	FormInput,
	FormItem,
	FormLabel,
	FormMessage,
	FormNumberInput,
	FullScreenLoader,
	Textarea,
	cn,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type { SetPageActions } from '@esm-front/shared/interface';
import type { ProductType } from '@esm-front/shared/types';
import type { UseMutateAsyncFunction } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import useUserStore from '../../../../../../store/useUserDataStore';
import { useProductFormHandler } from '../../hooks/useProductFormHandler';
import type { FormSchemaType } from '../../schema';
import BranchSelectField from './fields/branch-select';

interface Props {
	readonly setActions: SetPageActions;
	readonly fetchProducts: UseMutateAsyncFunction<
		unknown,
		APIResponse<ProductType>,
		{
			data: GetProductByFilterDto;
		},
		unknown
	>;
}

export function ProductForm({ setActions, fetchProducts }: Props) {
	const { t } = useTranslation();

	const { userData } = useUserStore();

	const [id] = useQueryState('id', parseAsString);
	const { handleSubmit, control, reset } = useFormContext<FormSchemaType>();

	const isEdit = id;
	const { data: product, isLoading } = useProductControllerFindOne<ProductType>(
		isEdit!,
		{},
		{
			query: {
				enabled: !!isEdit,
			},
		},
	);

	useEffect(() => {
		if (isEdit && product) {
			reset({
				branches: product?.branches,
				description: product?.description,
				price: product?.cost_coin,
				title: product?.title,
				logo: product?.image_id,
			});
		}
	}, [product, isEdit]);

	const { onSubmit, isPending } = useProductFormHandler({
		setActions,
		reset,
		fetchProducts,
	});

	return (
		<>
			{isLoading ? (
				<FullScreenLoader />
			) : (
				<form
					autoComplete="off"
					className="flex h-full flex-col justify-around overflow-y-auto"
					onSubmit={handleSubmit(onSubmit)}
				>
					<div className="flex h-full flex-col gap-4 px-4">
						<FormInput
							control={control}
							name="title"
							placeholder={t('Mahsulot nomini kiriting')}
							isRequired={true}
							label={t('Mahsulot nomi')}
						/>

						<FormNumberInput
							control={control}
							name="price"
							label={t('Mahsulot narxi')}
							isRequired={true}
							min={1}
							thousandSeparator=","
							suffix="coin"
							placeholder={t('Mahsulot narxini kiriting')}
						/>

						<FormField
							name="logo"
							control={control}
							render={({ field }) => (
								<FormItem className="space-y-1">
									<FormLabel htmlFor="logo" isRequired>
										{t('Mahsulot rasmi')}
									</FormLabel>
									<FormControl>
										<FileUploader
											onValueChange={(file) => {
												if (file) {
													field.onChange(file);
												} else {
													field.onChange(undefined);
												}
											}}
											file_identifier={field?.value as string}
											isDeletePermissionGranted={!id}
											uploadedFileInfo={product?.image}
											accept={{ 'image/*': ['.jpg', '.jpeg', '.png'] }}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						{userData?.isBusinessOwner && <BranchSelectField />}
						<FormField
							control={control}
							name="description"
							render={({ field, fieldState: { error } }) => (
								<FormItem className="mb-2 space-y-1">
									<FormLabel htmlFor="description" isRequired>
										{t('Mahsulot haqida izoh')}
									</FormLabel>
									<FormControl>
										<Textarea
											{...field}
											id="description"
											className={cn(
												'block w-full resize-none',
												error && 'border-destructive',
											)}
											placeholder={t('Mahsulot haqida Izoh kiriting')}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					</div>
					<CredenzaFooter className="sticky bottom-0 left-0 w-full bg-background border-t">
						<div className="flex w-full justify-center gap-4 p-4 align-middle">
							<CredenzaClose asChild>
								<Button
									type="reset"
									disabled={isPending}
									variant="outline"
									className="w-full shadow-none hover:bg-background"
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
		</>
	);
}
