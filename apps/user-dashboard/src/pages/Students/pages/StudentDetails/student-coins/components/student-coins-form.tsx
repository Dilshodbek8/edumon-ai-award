import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import {
	handleApiError,
	StudentCoinOperation,
	useStudentAndGroupControllerGetStudentGroups,
	useStudentCoinControllerCreateStudentCoin,
} from '@esm-front/shared';
import {
	Button,
	cn,
	CredenzaClose,
	CredenzaFooter,
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	FormNumberInput,
	ReactSelect,
	Textarea,
} from '@esm-front/shared-ui';
import type { StudentOfGroup } from '@esm-front/shared/types';
import { useQueryClient } from '@tanstack/react-query';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { MinusIcon, PlusIcon } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import type { StudentAddCoinSchemaType } from '../schema';

interface Props {
	readonly setOpen: Dispatch<SetStateAction<boolean>>;
}

export default function StudentCoinsForm({ setOpen }: Props) {
	const { t } = useTranslation();
	const form = useFormContext<StudentAddCoinSchemaType>();
	const { userData } = useUserStore();
	const { id } = useParams<{ id: string }>() as { id: string };
	const queryClient = useQueryClient();

	const createStudentCoin = useStudentCoinControllerCreateStudentCoin({
		mutation: {
			onSuccess: (_data, variables) => {
				setOpen(false);
				form.reset();
				queryClient.invalidateQueries({ queryKey: ['student-coin'] });
				toast.success(
					variables?.data?.operation === StudentCoinOperation.DECREASED
						? t('Coin muvaffaqiyatli olindi')
						: t("Coin muvaffaqiyatli qo'shildi"),
				);
			},
			onError: (error) => {
				handleApiError(error);
			},
		},
	});

	const { data: studentStudyGroups, isLoading: groupOfStudentLoading } =
		useStudentAndGroupControllerGetStudentGroups<Array<StudentOfGroup>>(
			{
				branch_id: userData?.active_branch_id as string,
				is_populated: true,
				student_id: id!,
			},
			{
				query: {
					enabled: !!userData?.active_branch_id && !!id,
					queryKey: [
						'group-of-student',
						{
							branch_id: userData?.active_branch_id as string,
							is_populated: false,
							student_id: id!,
						},
					],
				},
			},
		);

	const groupOptions = useCreateSelectOptions(studentStudyGroups, {
		labelKey: 'name',
		valueKey: 'id',
	});

	function onSubmit(data: StudentAddCoinSchemaType) {
		createStudentCoin.mutateAsync({
			data: {
				...data,
				group_id: data?.group_id!,
				created_by: userData?.worker_id!,
				branch_id: userData?.active_branch_id as string,
				student_id: id!,
				coin: +data?.coin,
				description: data?.description!,
				operation: data?.operation!,
			},
		});
	}

	return (
		<form
			onSubmit={form.handleSubmit(onSubmit)}
			className="flex h-full flex-col justify-around gap-2"
		>
			<div className="flex h-full flex-col gap-3 px-4 pb-2">
				<FormField
					name="operation"
					control={form.control}
					render={({ field }) => {
						const isAdd = field.value === StudentCoinOperation.INCREASED;
						const isRemove = field.value === StudentCoinOperation.DECREASED;
						return (
							<FormItem className="space-y-1.5">
								<FormLabel isRequired>{t('Amal turi')}</FormLabel>
								<FormControl>
									<div
										role="radiogroup"
										aria-label={t('Amal turi')}
										className="grid grid-cols-2 gap-1 rounded-xl border border-border/60 bg-muted/40 p-1"
									>
										<button
											type="button"
											role="radio"
											aria-checked={isAdd}
											onClick={() => field.onChange(StudentCoinOperation.INCREASED)}
											className={cn(
												'flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all',
												isAdd
													? 'bg-background text-emerald-600 shadow-sm ring-1 ring-emerald-500/25 dark:text-emerald-400'
													: 'text-muted-foreground hover:text-foreground',
											)}
										>
											<PlusIcon className="h-4 w-4" />
											{t("Coin qo'shish")}
										</button>
										<button
											type="button"
											role="radio"
											aria-checked={isRemove}
											onClick={() => field.onChange(StudentCoinOperation.DECREASED)}
											className={cn(
												'flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all',
												isRemove
													? 'bg-background text-rose-600 shadow-sm ring-1 ring-rose-500/25 dark:text-rose-400'
													: 'text-muted-foreground hover:text-foreground',
											)}
										>
											<MinusIcon className="h-4 w-4" />
											{t('Coin olish')}
										</button>
									</div>
								</FormControl>
								<FormDescription className="text-xs text-muted-foreground">
									{t("Talabaga coin qo'shish yoki undan olishni tanlang")}
								</FormDescription>
								<FormMessage />
							</FormItem>
						);
					}}
				/>

				<FormNumberInput
					label={t('Coin')}
					isRequired={true}
					thousandSeparator=" "
					placeholder={t('Coin sonini kiriting')}
					control={form.control}
					name="coin"
				/>

				<FormField
					name="group_id"
					control={form.control}
					render={({ field }) => (
						<FormItem className="space-y-1">
							<FormLabel htmlFor="group_id" isRequired>
								{t('Guruh')}
							</FormLabel>
							<FormControl>
								<ReactSelect
									isLoading={groupOfStudentLoading}
									placeholder={t('Guruhni tanlang')}
									inputId="group_id"
									isClearable
									{...field}
									options={groupOptions}
								/>
							</FormControl>
							<FormMessage />
							<FormDescription className="text-sm font-normal text-muted-foreground">
								{t('Talabaning qaysi guruhidan tanga biriktirilishini tanlang')}
							</FormDescription>
						</FormItem>
					)}
				/>

				<FormField
					name="description"
					control={form.control}
					render={({ field }) => (
						<FormItem className="space-y-1">
							<FormLabel htmlFor="description" isRequired>
								{t('Sabab')}
							</FormLabel>
							<FormControl>
								<Textarea
									id="description"
									placeholder={t('Sababini kiriting')}
									{...field}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
			</div>

			<CredenzaFooter className="sticky bottom-0 left-0 w-full bg-background border-t">
				<div className="flex w-full justify-center gap-4 px-4 py-3 align-middle">
					<CredenzaClose asChild>
						<Button
							variant="outline"
							className="w-full shadow-none hover:bg-background"
						>
							{t('Bekor qilish')}
						</Button>
					</CredenzaClose>
					<Button
						disabled={!form.formState.isValid || !form.formState.isDirty}
						loading={createStudentCoin?.isPending}
						className="w-full"
						type="submit"
					>
						{t('Saqlash')}
					</Button>
				</div>
			</CredenzaFooter>
		</form>
	);
}
