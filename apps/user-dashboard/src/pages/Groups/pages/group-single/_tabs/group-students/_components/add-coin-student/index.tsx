import {
	handleApiError,
	StudentCoinOperation,
	useStudentCoinControllerCreateStudentCoin,
} from '@esm-front/shared';
import { parseAsString, useQueryState } from 'nuqs';
import {
	Button,
	cn,
	Form,
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	FormNumberInput,
	Sheet,
	SheetClose,
	SheetContent,
	SheetFooter,
	SheetHeader,
	SheetTitle,
	Textarea,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import { zodResolver } from '@hookform/resolvers/zod';
import { queryClient } from '@user-dashboard/main';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { Coins, MinusIcon, PlusIcon } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
	formAddStudentCoinSchema,
	type studentCoinFormSchemaType,
} from '../../_schema';
import { useGroupOfStudentsContext } from '../../context/group-of-students-context';

const AddCoinToStudent = () => {
	const { t } = useTranslation();
	const { userData } = useUserStore();
	const { id } = useParams<{ id: string }>();
	const { actions, setActions } = useGroupOfStudentsContext();

	const [, setId] = useQueryState('id', parseAsString);
	const [studentId, setStudentId] = useQueryState('student_id', parseAsString);
	const createStudentCoin = useStudentCoinControllerCreateStudentCoin();

	const form = useForm<studentCoinFormSchemaType>({
		resolver: zodResolver(formAddStudentCoinSchema(t)),
		mode: 'onChange',
		defaultValues: {
			coin: undefined,
			description: undefined,
			operation: undefined,
		},
	});

	useEffect(() => {
		if (actions.isOpen) form.reset();
	}, [actions.isOpen]);

	const {
		formState: { isDirty },
		reset,
	} = form;

	const onSubmit = (data: studentCoinFormSchemaType) => {
		const payload = {
			created_by: userData?.worker_id!,
			description: data?.description!,
			group_id: id!,
			student_id: studentId!,
			coin: +data?.coin,
			branch_id: userData?.active_branch_id as string,
			operation: data?.operation,
		};

		createStudentCoin.mutate(
			{ data: payload },
			{
				onSuccess: (_data, variables) => {
					toast.success(
						variables?.data?.operation === StudentCoinOperation.DECREASED
							? t('Coin muvaffaqiyatli olindi')
							: t("Coin muvaffaqiyatli qo'shildi"),
					);
					queryClient.invalidateQueries({ queryKey: ['/student-group/students'] });
					queryClient.invalidateQueries({ queryKey: ['attendance-info'] });
					setActions({ isOpen: false, type: 'ADD_COIN' });
					reset();
				},
				onError: (error) => handleApiError(error),
			},
		);
	};

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty,
		onConfirm: ({ modalState }) => {
			setActions({ isOpen: modalState, type: 'ADD_COIN' });
			if (!modalState) {
				setId(null);
				setStudentId(null);
			}
			reset();
		},
	});

	return (
		<Sheet open={actions.isOpen} onOpenChange={handleStateChange}>
			<SheetContent className="w-full max-w-full px-0 pb-0 md:max-w-sm">
				<SheetHeader className="px-4">
					<Button
						variant="outline"
						size="icon"
						className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
					>
						<Coins className="h-5 w-5" />
					</Button>
					<SheetTitle className="my-3 font-medium">
						{t("Coin qo'shish yoki olish")}
					</SheetTitle>
				</SheetHeader>
				<Form {...form}>
					<form
						onSubmit={form.handleSubmit(onSubmit)}
						className="flex h-full flex-col justify-around gap-2"
					>
						<div className="flex h-full flex-col gap-3 px-4">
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
						<SheetFooter className="sticky bottom-0 left-0 w-full bg-background border-t">
							<div className="flex w-full justify-center gap-4 px-4 py-6 align-middle  ">
								<SheetClose asChild>
									<Button
										variant="outline"
										className="w-full shadow-none hover:bg-background"
									>
										{t('Bekor qilish')}
									</Button>
								</SheetClose>
								<Button
									disabled={!form.formState.isValid || !form.formState.isDirty}
									loading={createStudentCoin?.isPending}
									className="w-full"
									type="submit"
								>
									{t('Saqlash')}
								</Button>
							</div>
						</SheetFooter>
					</form>
				</Form>
			</SheetContent>
		</Sheet>
	);
};

export default AddCoinToStudent;
