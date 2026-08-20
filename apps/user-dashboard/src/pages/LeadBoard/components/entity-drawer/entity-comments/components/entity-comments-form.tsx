import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import { parseAsString, useQueryState } from 'nuqs';
import {
	handleApiError,
	useKanbanControllerGetBoardLists,
	useKanbanControllerGetBoards,
	useLeadCommentsControllerCreateLeadComments,
	useLeadCommentsControllerGetSingleLeadComments,
	useLeadCommentsControllerUpdateLeadComments,
} from '@esm-front/shared';
import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	DateTimePicker24h,
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	FullScreenLoader,
	HintCoverInfo,
	ReactSelect,
	Switch,
	Textarea,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type { SetPageActions } from '@esm-front/shared/interface';
import type { BoardType, LeadCommentType } from '@esm-front/shared/types';
import { cannotSetBeforeToday } from '@esm-front/shared/utils';
import { PAGE_START, TAKE_DATA_LIMIT } from '@esm-front/shared/variables';
import { useQueryClient } from '@tanstack/react-query';
import { type FC, memo, useEffect } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import useUserStore from '../../../../../../store/useUserDataStore';
import useStaffsData from '../../../store/useStaffsData';
import type { LeadCommentsFormSchemaType } from '../schema';

type KanbanListEntity = {
	id: string;
	title: string;
};

interface Props {
	close: SetPageActions;
}

const LeadCommentsForm: FC<Props> = memo(({ close }) => {
	const form = useFormContext<LeadCommentsFormSchemaType>();
	const { t } = useTranslation();
	const [commentId, setCommentId] = useQueryState('id', parseAsString);
	const [leadId] = useQueryState('lead_id', parseAsString);
	const { userData } = useUserStore();

	const { data: leadComment, isLoading: isLoadingLead } =
		useLeadCommentsControllerGetSingleLeadComments<LeadCommentType>(commentId!, {
			query: {
				enabled: !!commentId,
				queryKey: ['lead-comments', { id: commentId }],
			},
		});

	const {
		handleSubmit,
		control,
		reset,
		formState: { isValid, isDirty },
	} = form;

	const { staffs } = useStaffsData();

	const fields = useWatch<LeadCommentsFormSchemaType>({ control });

	const employeesOptions = useCreateSelectOptions(staffs, {
		labelKey: 'first_name',
		valueKey: 'id',
	});

	const queryClient = useQueryClient();

	const {
		data: boards,
		isLoading: isBoardsLoading,
		refetch: refetchBoards,
	} = useKanbanControllerGetBoards<APIResponse<BoardType>>(
		{
			branch_id: userData?.active_branch_id!,
			page: PAGE_START,
			take: TAKE_DATA_LIMIT,
		},
		{
			query: {
				enabled: !!userData?.active_branch_id,
				queryKey: ['kanban-boards', { branch_id: userData?.active_branch_id }],
			},
		},
	);

	const {
		data: lists,
		isLoading: isListsLoading,
		refetch: refetchLists,
	} = useKanbanControllerGetBoardLists<Array<KanbanListEntity>>(
		{
			board_id: fields.board_id as string,
		},
		{
			query: {
				enabled: !!fields.board_id,
				queryKey: ['kanban-lists', { board_id: fields.board_id }],
			},
		},
	);

	const boardsOptions = useCreateSelectOptions(boards?.data, {
		labelKey: 'title',
		valueKey: 'id',
	});

	const listsOptions = useCreateSelectOptions(lists, {
		labelKey: 'title',
		valueKey: 'id',
	});

	const createMutation = useLeadCommentsControllerCreateLeadComments();

	const patchSingleLeadCommentApi =
		useLeadCommentsControllerUpdateLeadComments();

	useEffect(() => {
		if (leadComment) {
			reset({
				text: leadComment?.text,
				board_id: leadComment?.board_id,
				list_id: leadComment?.list_id,
				task_members: leadComment?.task_members,
				deadline: leadComment?.deadline
					? new Date(leadComment?.deadline)
					: undefined,
				redirect_to: leadComment?.redirect_to,
				with_task: leadComment?.with_task,
			});
		}
	}, [commentId, leadComment]);

	const onSubmit = (data: LeadCommentsFormSchemaType) => {
		const payload = {
			lead_id: leadId!,
			text: data.text!,
			board_id: data.board_id!,
			list_id: data.list_id!,
			task_members: data.task_members!,
			deadline: data.deadline ? data.deadline?.toISOString() : undefined,
			redirect_to: data.redirect_to!,
			with_task: data.with_task!,
			created_by: userData?.worker_id!,
		};

		if (commentId) {
			patchSingleLeadCommentApi.mutateAsync(
				{
					id: commentId,
					data: payload,
				},
				{
					onSuccess: () => {
						queryClient.invalidateQueries({ queryKey: ['lead-comments'] });
						toast.success(t('Muvaffaqiyatli yangilandi'));
						setCommentId(null);
						form.reset();
						close({ isOpen: false, type: 'update' });
					},
					onError: (err) => handleApiError(err),
				},
			);
		} else {
			createMutation.mutateAsync(
				// TODO: make optional deadline field
				{ data: payload },
				{
					onSuccess: () => {
						toast.success(t('Muvaffaqiyatli yaratildi'));
						queryClient.invalidateQueries({ queryKey: ['lead-comments'] });
						close({ isOpen: false, type: 'create' });
						form.reset();
					},
					onError: (err) => handleApiError(err),
				},
			);
		}
	};

	const isPending =
		createMutation?.isPending || patchSingleLeadCommentApi?.isPending;

	return (
		<>
			{isLoadingLead ? (
				<FullScreenLoader />
			) : (
				<form
					onSubmit={handleSubmit(onSubmit)}
					className="flex h-full flex-col justify-around overflow-y-auto"
				>
					<div className="flex h-full flex-col gap-2 px-4 pb-3">
						<FormField
							control={control}
							name="text"
							render={({ field }) => (
								<FormItem className="space-y-1">
									<FormLabel htmlFor="note" isRequired>
										{t('Izoh')}
									</FormLabel>
									<FormControl>
										<Textarea
											rows={3}
											{...field}
											id="note"
											placeholder={t('Izoh kiriting')}
										/>
									</FormControl>
									<FormDescription>
										{t(
											"Topshiriq bilan izoh yozilsa, u qisqa va tushunarli bo'lishi kerak.",
										)}
									</FormDescription>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={control}
							name="with_task"
							render={({ field }) => (
								<FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
									<div className="space-y-0.5 flex items-center gap-2">
										<FormLabel>{t("Vazifa qo'shish")}</FormLabel>
										<HintCoverInfo
											suggestText={t('Eslatma asosida topshiriq ham yaratiladi.')}
										/>
									</div>
									<FormControl>
										<Switch checked={field.value} onCheckedChange={field.onChange} />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						{fields.with_task && (
							<div className="flex flex-col gap-2">
								<FormField
									name="board_id"
									render={({ field }) => (
										<FormItem>
											<FormLabel htmlFor="boards">{t('Doskalar')}</FormLabel>
											<FormControl>
												<ReactSelect
													inputId="boards"
													options={boardsOptions}
													onChange={(value) => {
														field.onChange(value as string);
														form.setValue('list_id', undefined);
													}}
													isLoading={isBoardsLoading}
													refetchAfterRedirect={refetchBoards}
													createURL="/kanban"
													placeholder={t('Doskalardan tanlang')}
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>

								<FormField
									name="list_id"
									render={({ field }) => (
										<FormItem>
											<FormLabel htmlFor="lists">{t('Ustunlar')}</FormLabel>
											<FormControl>
												<ReactSelect
													options={listsOptions}
													inputId="lists"
													value={field.value}
													refetchAfterRedirect={refetchLists}
													isDisabled={!fields.board_id}
													createURL={`/kanban/${fields.board_id}`}
													key={`${fields.board_id}-${field.value}`}
													onChange={(value) => field.onChange(value as string)}
													isLoading={isListsLoading}
													placeholder={t('Ustunlardan tanlang')}
												/>
											</FormControl>
											<FormMessage />
											<FormDescription>
												{t(
													"Avval doskani tanlang. Shundan so'ng, shu doskaga tegishli ustunlar ro'yxati avtomatik yuklanadi.",
												)}
											</FormDescription>
										</FormItem>
									)}
								/>

								<FormField
									control={control}
									name="task_members"
									render={({ field }) => (
										<FormItem>
											<FormLabel>{t("A'zolari")}</FormLabel>
											<FormControl>
												<ReactSelect
													{...field}
													options={employeesOptions}
													isMulti
													createURL="/staff"
													placeholder={t("A'zolarni tanlang")}
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>

								<FormField
									control={control}
									name="deadline"
									render={({ field }) => (
										<FormItem>
											<FormLabel htmlFor="deadline">{t('Muddat')}</FormLabel>
											<FormControl>
												<DateTimePicker24h
													calendarDisabled={cannotSetBeforeToday}
													date={field.value!}
													setDate={field.onChange}
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
							</div>
						)}
					</div>
					<CredenzaFooter className="sticky bottom-0 left-0 w-full bg-background border-t">
						<div className="flex w-full justify-center gap-4 p-4 align-middle  ">
							<CredenzaClose asChild>
								<Button
									variant="outline"
									type="reset"
									className="w-full shadow-none hover:bg-background"
									onClick={() => close({ isOpen: false, type: 'create' })}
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
		</>
	);
});

export default LeadCommentsForm;
