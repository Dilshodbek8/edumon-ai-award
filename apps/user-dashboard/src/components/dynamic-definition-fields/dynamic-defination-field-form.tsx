import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import {
	CreateDynamicFieldDefinitionDtoType,
	DynamicFieldDefinitionControllerFindAllTargetEntity,
	handleApiError,
	useDynamicFieldDefinitionControllerCreate,
	useDynamicFieldDefinitionControllerFindOne,
	useDynamicFieldDefinitionControllerUpdate,
	useOrganizationControllerGetAllBranchesByOrgId,
	type CreateDynamicFieldDefinitionDto,
} from '@esm-front/shared';
import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	FullScreenLoader,
	Input,
	Label,
	ReactSelect,
	Switch,
	ToggleBranchSelection,
} from '@esm-front/shared-ui';
import type { TBranch } from '@esm-front/shared/types';
import { useQueryClient } from '@tanstack/react-query';
import { PlusIcon, XIcon } from 'lucide-react';
import { useEffect } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { toast } from 'react-toastify';
import useUserStore from '../../store/useUserDataStore';
import {
	definitionTypeOptions,
	targetEntityOptions,
} from './constants/definition-field-options';
import DynamicDefinitionField from './preview-fields';
import type { DynamicFieldSchemaType } from './schema';

interface Props {
	readonly targetEntity: DynamicFieldDefinitionControllerFindAllTargetEntity | null;
	readonly handleCloseDrawer: () => void;
}

export interface DynamicFieldDefinitionControllerFindOneDtoType {
	readonly id: string;
	readonly created_at: string;
	options: Array<{
		id: string;
		value: string;
		label: string;
		field_id: string;
	}>;
	target_entity: DynamicFieldDefinitionControllerFindAllTargetEntity;
	required: boolean;
	is_active: boolean;
	label: string;
	type: CreateDynamicFieldDefinitionDtoType;
	branch_ids: Array<string>;
}

export default function DynamicDefinitionFieldForm({
	targetEntity,
	handleCloseDrawer,
}: Props) {
	const form = useFormContext<DynamicFieldSchemaType>();
	const { control, handleSubmit, reset, setError, clearErrors } = form;

	const queryClient = useQueryClient();

	const watchedFields = useWatch({
		control,
	});

	const { t } = useTranslation();
	const [dynamicDefinitionFieldId] = useQueryState(
		'dynamicDefinitionFieldId',
		parseAsString,
	);
	const { userData } = useUserStore();
	const isEdit = dynamicDefinitionFieldId;

	const {
		data: dynamicFieldDefinition,
		isLoading: isLoadingDynamicFieldDefinition,
	} =
		useDynamicFieldDefinitionControllerFindOne<DynamicFieldDefinitionControllerFindOneDtoType>(
			dynamicDefinitionFieldId!,
			{
				include: 'options',
			},
			{
				query: {
					enabled: !!dynamicDefinitionFieldId,
					queryKey: ['dynamic-field-definition', { id: dynamicDefinitionFieldId }],
				},
			},
		);
	const createDynamicFieldDefinitionMutation =
		useDynamicFieldDefinitionControllerCreate({
			mutation: {
				onSuccess: () => {
					queryClient.invalidateQueries({
						queryKey: ['dynamic-field-definition'],
					});
					toast.success(t('Dinamik maydon yaratildi'));
					reset();
					handleCloseDrawer();
				},
				onError: (err) => {
					handleApiError(err);
				},
			},
		});

	const updateDynamicFieldDefinitionMutation =
		useDynamicFieldDefinitionControllerUpdate({
			mutation: {
				onSuccess: () => {
					queryClient.invalidateQueries({
						queryKey: ['dynamic-field-definition'],
					});
					toast.success(t('Dinamik maydon yangilandi'));
					reset();
					handleCloseDrawer();
				},
				onError: (err) => {
					handleApiError(err);
				},
			},
		});

	const {
		data: branches,
		isLoading: isLoadingBranches,
		refetch: refetchBranches,
	} = useOrganizationControllerGetAllBranchesByOrgId<Array<TBranch>>(
		userData?.active_org_id!,
		{
			query: {
				enabled: !!userData?.active_org_id,
				queryKey: ['branches', { branchId: userData?.active_org_id }],
			},
		},
	);

	useEffect(() => {
		if (isEdit && dynamicFieldDefinition) {
			reset({
				...dynamicFieldDefinition,
				branch_ids: dynamicFieldDefinition?.branch_ids?.map((branch) => branch),
			});
		}
	}, [isEdit, dynamicFieldDefinition]);

	const branchOptions = useCreateSelectOptions(branches, {
		labelKey: 'name',
		valueKey: 'id',
	});

	const baseTargetEntity =
		targetEntity === null ? watchedFields?.target_entity : targetEntity;

	function onSubmit(data: DynamicFieldSchemaType) {
		if (targetEntity === null && !data?.target_entity) {
			setError('target_entity', {
				type: 'manual',
				message: t('Majburiy maydon'),
			});
			return;
		}

		if (
			data?.type === CreateDynamicFieldDefinitionDtoType.SELECT ||
			data?.type === CreateDynamicFieldDefinitionDtoType.MULTI_SELECT
		) {
			if (!data?.options || data?.options?.length === 0) {
				setError('options', {
					type: 'manual',
					message: t('Majburiy maydon'),
				});
				return;
			}
		}

		const payload: CreateDynamicFieldDefinitionDto = {
			label: data?.label,
			type: data?.type,
			required: data?.required,
			is_active: data?.is_active,
			// Required only for SELECT and MULTI_SELECT type. So we need a optional `options` field & field_id is not required on create
			// @ts-expect-error
			options: data?.options?.map((option) => ({
				...option,
			})),
			target_entity:
				baseTargetEntity ||
				DynamicFieldDefinitionControllerFindAllTargetEntity.LEAD,
			branch_ids: data.branch_ids.map((branch) => branch) as Array<string>,
		};

		if (isEdit) {
			updateDynamicFieldDefinitionMutation.mutateAsync({
				id: dynamicDefinitionFieldId!,
				data: {
					...payload,
					//   @ts-expect-error what a fuck, why branch_ids is not assignable to string[]
					branch_ids: payload.branch_ids?.map((branch) => branch) as Array<string>,
				},
			});
		} else {
			createDynamicFieldDefinitionMutation.mutateAsync({
				data: payload,
			});
		}
	}

	const isPending =
		createDynamicFieldDefinitionMutation.isPending ||
		updateDynamicFieldDefinitionMutation.isPending;

	return (
		<form
			onSubmit={handleSubmit(onSubmit)}
			className="flex flex-1 min-h-0 flex-col"
		>
			{isLoadingDynamicFieldDefinition ? (
				<FullScreenLoader />
			) : (
				<div className="flex-1 overflow-y-auto flex flex-col gap-2 w-full px-4 pb-3">
					<FormField
						control={control}
						name="label"
						render={({ field }) => (
							<FormItem>
								<FormLabel isRequired htmlFor="label">
									{t('Maydon nomi')}
								</FormLabel>
								<FormControl>
									<Input placeholder={t('Maydon nomini kiriting')} {...field} />
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={control}
						name="type"
						render={({ field }) => (
							<FormItem>
								<FormLabel isRequired htmlFor="type">
									{t('Turi')}
								</FormLabel>
								<FormControl>
									<ReactSelect
										value={field.value}
										onChange={(selectedOption) => {
											field.onChange(selectedOption);
											clearErrors();
										}}
										options={definitionTypeOptions}
										isSearchable={false}
										placeholder={t('Dinamik maydon turini tanlang')}
										isMulti={false}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					{targetEntity === null && (
						<FormField
							control={control}
							name="target_entity"
							render={({ field }) => (
								<FormItem>
									<FormLabel isRequired htmlFor="target_entity">
										{t("Biriktiriladigan bo'lim")}
									</FormLabel>
									<FormControl>
										<ReactSelect
											options={targetEntityOptions}
											isSearchable={false}
											placeholder={t("Biriktiriladigan bo'limni tanlang")}
											isMulti={false}
											{...field}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					)}

					<FormField
						control={control}
						name="required"
						render={({ field }) => (
							<FormItem className="flex items-center justify-between rounded-lg border p-3 shadow-sm">
								<div className="space-y-1.5">
									<FormLabel htmlFor="required-number-field">
										{t('Majburiy maydon')}
									</FormLabel>
									<FormDescription className="text-muted-foreground">
										{t("Bu amal belgilansa ushbu maydonni to'ldirish majburiy bo'ladi.")}
									</FormDescription>
								</div>
								<FormControl>
									<Switch
										id="required-number-field"
										checked={field.value}
										onCheckedChange={field.onChange}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={control}
						name="is_active"
						render={({ field }) => (
							<FormItem className="flex items-center justify-between rounded-lg border p-3 shadow-sm">
								<div className="space-y-1.5">
									<FormLabel htmlFor="is_active">{t('Maydon holati')}</FormLabel>
								</div>
								<FormControl>
									<Switch
										id="is_active"
										checked={field.value}
										onCheckedChange={field.onChange}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={control}
						name="branch_ids"
						render={({ field }) => (
							<FormItem className="w-full">
								<FormLabel isRequired>{t('Filial')}</FormLabel>
								<FormControl>
									<ReactSelect
										{...field}
										createURL="/branches"
										options={branchOptions}
										placeholder={t('Filiallarini tanlang')}
										isLoading={isLoadingBranches}
										isClearable={true}
										inputId="branches"
										refetchAfterRedirect={refetchBranches}
										isMulti={true}
									/>
								</FormControl>
								<ToggleBranchSelection field={field} options={branchOptions} />
								<FormMessage />
							</FormItem>
						)}
					/>

					<div className="flex flex-col gap-2 pt-2">
						<div>
							{watchedFields?.label && (
								<Label>
									{watchedFields?.label}
									{watchedFields?.required && <span className="text-red-500">*</span>}
								</Label>
							)}
							<DynamicDefinitionField
								dynamicDefinitionFieldType={watchedFields.type}
								options={watchedFields?.options}
							/>
						</div>

						{(watchedFields.type === CreateDynamicFieldDefinitionDtoType.SELECT ||
							watchedFields.type ===
								CreateDynamicFieldDefinitionDtoType.MULTI_SELECT) && (
							<div className="flex flex-col gap-2">
								<FormField
									control={form.control}
									name="options"
									render={({ field }) => (
										<FormItem>
											<div className="flex items-center justify-between">
												<FormLabel>{t('Variantlar')}</FormLabel>
												<Button
													className="gap-2"
													size="sm"
													onClick={(e) => {
														e.preventDefault();
														const currentOptions = field.value || [];
														form.setValue('options', [
															...currentOptions,
															{
																value: 'new-option',
																label: t('Yangi variant'),
															},
														]);
														clearErrors('options');
													}}
												>
													<PlusIcon />
													{t('Yangi variant')}
												</Button>
											</div>
											<div className="flex flex-col gap-2">
												{field.value?.map((option, index) => (
													<div
														key={`option-${index}`}
														className="my-2 flex items-center justify-between gap-1"
													>
														<div className="flex flex-col gap-1 w-full">
															<Input
																value={option.label}
																onChange={(e) => {
																	const updatedOptions = [...(field.value || [])];
																	updatedOptions[index] = {
																		...option,
																		value: e.target.value,
																		label: e.target.value,
																	};
																	form.setValue('options', updatedOptions);
																}}
																placeholder={t('Variantni kiriting')}
																autoFocus
															/>

															{form?.formState?.errors?.options?.[index]?.value && (
																<p className="text-sm text-destructive mt-1">
																	{form?.formState?.errors?.options?.[index]?.value?.message}
																</p>
															)}
														</div>

														<Button
															variant="outline"
															size={'icon'}
															onClick={(e) => {
																e.preventDefault();
																const updatedOptions = [...(field.value || [])];
																updatedOptions.splice(index, 1);
																form.setValue('options', updatedOptions);
															}}
															className="w-8 h-8"
														>
															<XIcon className="h-5 w-5" />
														</Button>
													</div>
												))}
											</div>
											<FormMessage />
										</FormItem>
									)}
								/>
							</div>
						)}
					</div>
				</div>
			)}
			<CredenzaFooter className="w-full bg-background border-t">
				<div className="flex w-full justify-center gap-4 p-4 align-middle">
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
						className="w-full"
						loading={isPending}
						type="button"
						onClick={() => handleSubmit(onSubmit)()}
					>
						{t('Saqlash')}
					</Button>
				</div>
			</CredenzaFooter>
		</form>
	);
}
