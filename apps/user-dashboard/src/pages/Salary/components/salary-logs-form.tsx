import {
	handleApiError,
	useOrgStaffControllerGetOrgStaff,
} from '@esm-front/shared';
import { customFetcherEsm } from '@esm-front/shared/utils';
import {
	Button,
	Credenza,
	CredenzaClose,
	CredenzaContent,
	CredenzaDescription,
	CredenzaFooter,
	CredenzaHeader,
	CredenzaTitle,
	Form,
	FormControl,
	FormField,
	FormItem,
	FormMessage,
	FormNumberInput,
	Input,
	NumberInput,
	ReactSelect,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import type { StaffType } from '@esm-front/shared/types';
import { PAGE_START, TAKE_DATA_LIMIT } from '@esm-front/shared/variables';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { zodResolver } from '@hookform/resolvers/zod';
import { HandCoins, SaveIcon, Users2, X } from 'lucide-react';
import {
	type Dispatch,
	type SetStateAction,
	useEffect,
	useMemo,
	useState,
} from 'react';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import useUserStore from '../../../store/useUserDataStore';
import { bulkAdvanceSchema, type BulkAdvanceTypeSchema } from '../schema';

interface Props {
	setOpen: Dispatch<SetStateAction<boolean>>;
	open: boolean;
}

const fmt = new Intl.NumberFormat('ru-RU');

export function SalaryLogsForm({ setOpen, open }: Props) {
	const { t } = useTranslation();
	const { userData } = useUserStore();
	const queryClient = useQueryClient();

	// Stop-gap until Orval regenerates against the new bulk endpoint.
	const bulkAdvanceMutation = useMutation({
		mutationFn: (payload: {
			branch_id: string;
			items: Array<{
				staff_id: string;
				amount: number;
				description?: string;
			}>;
		}) =>
			customFetcherEsm<{ count: number }>({
				url: '/api/salary/advance/bulk',
				method: 'POST',
				data: payload,
			}),
	});

	const form = useForm<BulkAdvanceTypeSchema>({
		resolver: zodResolver(bulkAdvanceSchema(t)),
		mode: 'onChange',
		defaultValues: { items: [] },
	});

	const { control, handleSubmit } = form;

	const { fields, append, remove, replace } = useFieldArray({
		control,
		name: 'items',
	});

	const staffQueryParams = {
		page: PAGE_START,
		take: TAKE_DATA_LIMIT,
		branch_id: userData?.active_branch_id,
		org_id: userData?.active_org_id,
	};

	const {
		data: staffResources,
		isLoading: isLoadingStaff,
		refetch: refetchStaff,
	} = useOrgStaffControllerGetOrgStaff<Array<StaffType>>(staffQueryParams, {
		query: {
			enabled: open,
			queryKey: ['org-staff', staffQueryParams],
		},
	});

	// Watch items so the totals + chip-select value re-render in real time.
	const watchedItems = useWatch({ control, name: 'items' });

	const staffOptions = useMemo(() => {
		if (!staffResources) return [];
		return staffResources.map((s) => ({
			value: s.id,
			label: `${s.first_name} ${s.last_name}`,
		}));
	}, [staffResources]);

	const selectedValue = useMemo(
		() => (watchedItems ?? []).map((i) => i.staff_id),
		[watchedItems],
	);

	const nameFor = (staff_id: string): string => {
		const s = staffResources?.find((x) => x.id === staff_id);
		return s ? `${s.first_name} ${s.last_name}` : staff_id;
	};

	const handleMultiChange = (val: unknown) => {
		const newIds = ((val as string[]) ?? []).filter(Boolean);
		const currentIds = (watchedItems ?? []).map((i) => i.staff_id);

		// Remove deselected staff — reverse order so indices stay stable.
		const removedIds = currentIds.filter((id) => !newIds.includes(id));
		const indicesToRemove = removedIds
			.map((id) => (watchedItems ?? []).findIndex((i) => i.staff_id === id))
			.filter((i): i is number => i >= 0)
			.sort((a, b) => b - a);
		for (const i of indicesToRemove) remove(i);

		// Append newly selected staff with empty defaults.
		for (const id of newIds) {
			if (!currentIds.includes(id)) {
				append({
					staff_id: id,
					staff_name: nameFor(id),
					amount: 0,
					description: '',
				});
			}
		}
	};

	// "Apply to all" — purely UI state, not part of the form schema.
	const [applyToAllAmount, setApplyToAllAmount] = useState<number | ''>('');

	const applyToAll = () => {
		const v = typeof applyToAllAmount === 'number' ? applyToAllAmount : NaN;
		if (!Number.isFinite(v) || v <= 0) return;
		replace(
			(watchedItems ?? []).map((row) => ({
				staff_id: row.staff_id,
				staff_name: row.staff_name,
				amount: v,
				description: row.description,
			})),
		);
	};

	// Reset the form whenever the modal closes so a stale draft doesn't reopen.
	useEffect(() => {
		if (!open) {
			form.reset({ items: [] });
			setApplyToAllAmount('');
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [open]);

	const total = useMemo(
		() =>
			(watchedItems ?? []).reduce(
				(acc, i) => acc + (Number.isFinite(i.amount) ? i.amount : 0),
				0,
			),
		[watchedItems],
	);

	const onSubmit = (values: BulkAdvanceTypeSchema) => {
		const branch_id = userData?.active_branch_id;
		if (!branch_id) {
			toast.error(t('Filial topilmadi'));
			return;
		}
		bulkAdvanceMutation.mutate(
			{
				branch_id,
				items: values.items.map((i) => ({
					staff_id: i.staff_id,
					amount: i.amount,
					description: i.description,
				})),
			},
			{
				onSuccess: () => {
					toast.success(t('Avans muvaffaqiyatli berildi'));
					queryClient.invalidateQueries({ queryKey: ['salary'] });
					queryClient.invalidateQueries({ queryKey: ['salary-record'] });
					queryClient.invalidateQueries({ queryKey: ['advance-summary'] });
					form.reset({ items: [] });
					setOpen(false);
				},
				onError: (err) => handleApiError(err),
			},
		);
	};

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty: form.formState.isDirty,
		onConfirm: ({ modalState }) => setOpen(modalState),
	});

	const count = fields.length;
	const hasInvalidRow = (watchedItems ?? []).some((i) => !(i.amount > 0));
	const canSubmit = count > 0 && !hasInvalidRow;

	return (
		<Form {...form}>
			<Credenza open={open} onOpenChange={handleStateChange}>
				<CredenzaContent className="px-0 pb-0 sm:max-w-3xl">
					<CredenzaHeader className="px-4">
						<Button
							type="button"
							variant="outline"
							size="icon"
							className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
						>
							<HandCoins className="h-5 w-5" />
						</Button>
						<div className="flex items-baseline justify-between gap-4">
							<CredenzaTitle className="my-2 font-medium">
								{t('Avans berish')}
							</CredenzaTitle>
							{count > 0 && (
								<span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground tabular-nums">
									<Users2 className="h-3 w-3" />
									{count}
								</span>
							)}
						</div>
						<CredenzaDescription>
							{t(
								'Bir nechta xodimga bir vaqtda avans berishingiz mumkin. Har bir xodim uchun summani alohida belgilang.',
							)}
						</CredenzaDescription>
					</CredenzaHeader>

					<form
						onSubmit={handleSubmit(onSubmit)}
						className="h-full overflow-y-auto flex-col justify-around"
					>
						<div className="flex h-full flex-col gap-4 px-4">
							{/* Multi-select chip picker */}
							<div className="space-y-1.5">
								<label
									htmlFor="bulk-staff"
									className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
								>
									{t('Xodimlar')}
								</label>
								<ReactSelect
									inputId="bulk-staff"
									isMulti={true}
									isSearchable={true}
									isClearable={false}
									isLoading={isLoadingStaff}
									options={staffOptions}
									value={selectedValue}
									onChange={handleMultiChange}
									refetchAfterRedirect={refetchStaff}
									createURL="/staff/create"
									placeholder={t('Xodimni tanlang')}
								/>
								{(form.formState.errors.items as { message?: string })?.message && (
									<p className="text-xs text-destructive">
										{(form.formState.errors.items as { message?: string })?.message}
									</p>
								)}
							</div>

							{count === 0 ? (
								<div className="rounded-lg border border-dashed bg-muted/20 px-6 py-10 text-center">
									<div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-background ring-1 ring-border">
										<Users2 className="h-4 w-4 text-muted-foreground" />
									</div>
									<p className="text-sm text-muted-foreground">
										{t('Avans berish uchun xodimni tanlang')}
									</p>
								</div>
							) : (
								<div className="overflow-hidden rounded-lg border bg-background">
									{/* Bulk action band */}
									<div className="flex flex-wrap items-end gap-3 border-b bg-muted/40 px-3 py-2.5">
										<div className="min-w-[180px] flex-1">
											<label
												htmlFor="apply-to-all"
												className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground"
											>
												{t("Hammasiga qo'llash")}
											</label>
											<div className="[&_input]:tabular-nums [&_input]:font-medium">
												<NumberInput
													id="apply-to-all"
													value={
														typeof applyToAllAmount === 'number'
															? applyToAllAmount
															: undefined
													}
													onValueChange={(v) =>
														setApplyToAllAmount(
															typeof v === 'number' && Number.isFinite(v) ? v : '',
														)
													}
													thousandSeparator=" "
													decimalScale={2}
													placeholder={t('Miqdor')}
													min={0}
												/>
											</div>
										</div>
										<Button
											type="button"
											variant="outline"
											size="sm"
											onClick={applyToAll}
											disabled={
												typeof applyToAllAmount !== 'number' || applyToAllAmount <= 0
											}
										>
											{t("Qo'llash")}
										</Button>
									</div>

									{/* Table */}
									<div className="max-h-[360px] overflow-y-auto">
										<table className="w-full border-collapse text-sm">
											<thead className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm">
												<tr className="border-b text-left">
													<th className="px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
														{t('Xodim')}
													</th>
													<th className="w-[200px] px-2 py-2 text-right text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
														{t('Miqdori')}{' '}
														<span className="font-normal normal-case text-muted-foreground/60">
															(so&apos;m)
														</span>
													</th>
													<th className="px-2 py-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
														{t('Izoh')}
													</th>
													<th className="w-9 px-1 py-2" />
												</tr>
											</thead>
											<tbody>
												{fields.map((row, index) => (
													<tr
														key={row.id}
														className="border-b last:border-b-0 transition-colors hover:bg-muted/30"
													>
														<td className="px-3 py-2 align-middle">
															<span className="block max-w-[200px] truncate text-sm font-medium">
																{watchedItems?.[index]?.staff_name ?? row.staff_name}
															</span>
														</td>
														<td className="px-2 py-1.5 align-middle">
															<div className="ml-auto w-full max-w-[180px] [&_input]:text-right [&_input]:tabular-nums [&_input]:font-medium [&_input]:pr-2">
																<FormNumberInput
																	control={control}
																	name={`items.${index}.amount`}
																	thousandSeparator=" "
																	placeholder="0"
																/>
															</div>
														</td>
														<td className="px-2 py-1.5 align-middle">
															<FormField
																control={control}
																name={`items.${index}.description`}
																render={({ field }) => (
																	<FormItem className="space-y-0">
																		<FormControl>
																			<Input
																				{...field}
																				value={field.value ?? ''}
																				placeholder={t('Ixtiyoriy')}
																				className="h-9"
																			/>
																		</FormControl>
																		<FormMessage />
																	</FormItem>
																)}
															/>
														</td>
														<td className="px-1 py-1.5 align-middle">
															<Button
																type="button"
																size="icon"
																variant="ghost"
																onClick={() => remove(index)}
																className="h-8 w-8 text-muted-foreground hover:text-destructive"
																aria-label={t("O'chirish")}
															>
																<X className="h-3.5 w-3.5" />
															</Button>
														</td>
													</tr>
												))}
											</tbody>
											<tfoot className="sticky bottom-0 bg-muted/60 backdrop-blur-sm">
												<tr className="border-t">
													<td className="px-3 py-2 text-xs font-medium text-muted-foreground">
														{t('Jami')}
														<span className="ml-2 tabular-nums">
															{count} {t('xodim')}
														</span>
													</td>
													<td
														className="px-2 py-2 text-right text-sm font-semibold tabular-nums"
														colSpan={3}
													>
														{fmt.format(Math.round(total))} {t("so'm")}
													</td>
												</tr>
											</tfoot>
										</table>
									</div>
								</div>
							)}
						</div>

						<CredenzaFooter className="sticky bottom-0 left-0 w-full bg-background border-t">
							<div className="flex w-full justify-center gap-4 p-4 align-middle">
								<CredenzaClose asChild>
									<Button
										type="button"
										variant="outline"
										className="w-full shadow-none hover:bg-background"
										disabled={bulkAdvanceMutation.isPending}
									>
										{t('Bekor qilish')}
									</Button>
								</CredenzaClose>
								<Button
									className="w-full"
									type="submit"
									icon={<SaveIcon />}
									disabled={!canSubmit}
									loading={bulkAdvanceMutation.isPending}
								>
									{t('Avansni berish')}
								</Button>
							</div>
						</CredenzaFooter>
					</form>
				</CredenzaContent>
			</Credenza>
		</Form>
	);
}
