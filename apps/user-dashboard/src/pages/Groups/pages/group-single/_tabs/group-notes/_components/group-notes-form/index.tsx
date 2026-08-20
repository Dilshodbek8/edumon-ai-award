import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import { parseAsString, useQueryState } from 'nuqs';
import {
	handleApiError,
	useGroupNotesControllerCreateGroupNotes,
	useGroupNotesControllerGetOneGroupNotes,
	useGroupNotesControllerUpdateGroupNotes,
	useKanbanControllerGetBoardLists,
	useKanbanControllerGetBoards,
	useOrgStaffControllerGetOrgStaff,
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
import type {
	BoardType,
	GroupNotesType,
	StaffType,
} from '@esm-front/shared/types';
import { cannotSetBeforeToday } from '@esm-front/shared/utils';
import { PAGE_START, TAKE_DATA_LIMIT } from '@esm-front/shared/variables';
import { queryClient } from '@user-dashboard/main';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { type FC, memo, useEffect, useMemo } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import type { GroupNotesFormSchemaType } from '../../schema';

type KanbanListEntity = {
	id: string;
	title: string;
};

interface Props {
	readonly close: SetPageActions;
}

export const GroupNotesForm: FC<Props> = memo(({ close }) => {
	const { t } = useTranslation();
	const [paramId, setParamId] = useQueryState('id', parseAsString);
	const fullLocationPathNameWithQueryParams = `${window.location.pathname}${window.location.search}`;
	const { userData } = useUserStore();
	const { id } = useParams<{ id: string }>();

	const { data: note, isLoading: isLoadingNotes } =
		useGroupNotesControllerGetOneGroupNotes<GroupNotesType>(paramId!, {
			query: {
				enabled: !!paramId,
				queryKey: ['group-notes', { id: paramId }],
			},
		});

	const {
		handleSubmit,
		control,
		reset,
		formState: { isDirty, isValid },
		setValue,
	} = useFormContext<GroupNotesFormSchemaType>();

	const { with_task, board_id } = useWatch<GroupNotesFormSchemaType>({
		control,
	});

	const { data: employees, isLoading: isEmployeesLoading } =
		useOrgStaffControllerGetOrgStaff<Array<StaffType>>(
			{
				branch_id: userData?.active_branch_id,
			},
			{
				query: {
					enabled: !!userData?.active_branch_id,
				},
			},
		);

	const { data: boards, isLoading: isBoardsLoading } =
		useKanbanControllerGetBoards<APIResponse<BoardType>>(
			{
				branch_id: userData?.active_branch_id!,
				page: PAGE_START,
				take: TAKE_DATA_LIMIT,
			},
			{
				query: {
					enabled: !!userData?.active_branch_id,
				},
			},
		);

	const { data: lists, isLoading: isListsLoading } =
		useKanbanControllerGetBoardLists<Array<KanbanListEntity>>(
			{
				board_id: board_id as string,
			},
			{
				query: {
					enabled: !!board_id,
				},
			},
		);

	const createMutation = useGroupNotesControllerCreateGroupNotes();

	const patchSingleGroupNotesApi = useGroupNotesControllerUpdateGroupNotes();

	useEffect(() => {
		reset({
			note: note?.note,
			board_id: note?.board_id,
			list_id: note?.list_id,
			deadline: note?.deadline ? new Date(note?.deadline) : undefined,
			redirect_to: note?.redirect_to,
			with_task: note?.with_task,
			task_members: note?.task_members,
		});
	}, [note, paramId]);

	const boardsOptions = useCreateSelectOptions(boards?.data, {
		labelKey: 'title',
		valueKey: 'id',
	});

	const employeesOptions = useMemo(
		() =>
			employees?.map((employee) => ({
				label: `${employee.first_name ?? ''} ${employee.last_name ?? ''}`.trim(),
				value: employee.id,
			})) ?? [],
		[employees],
	);

	const listsOptions = useCreateSelectOptions(lists, {
		labelKey: 'title',
		valueKey: 'id',
	});

	const onSubmit = (data: GroupNotesFormSchemaType) => {
		const payload = {
			created_by: userData?.worker_id!,
			group_id: id!,
			note: data?.note,
			board_id: data?.board_id!,
			list_id: data?.list_id!,
			deadline: data?.deadline
				? new Date(data?.deadline).toISOString()
				: undefined,
			redirect_to: with_task ? fullLocationPathNameWithQueryParams : undefined,
			with_task: data?.with_task!,
			task_members: data?.task_members!,
		};
		if (paramId) {
			patchSingleGroupNotesApi.mutate(
				{
					id: paramId,
					data: payload,
				},
				{
					onSuccess: () => {
						queryClient.invalidateQueries({ queryKey: ['group-notes'] });
						toast.success(t('Muvaffaqiyatli yangilandi'));
						setParamId(null);
						reset({ note: undefined });
						close({ isOpen: false, type: 'update' });
					},
					onError: (err) => handleApiError(err),
				},
			);
		} else {
			createMutation.mutate(
				{
					data: payload,
				},
				{
					onSuccess: () => {
						toast.success(t("Muvaffaqiyatli qo'shildi"));
						queryClient.invalidateQueries({ queryKey: ['group-notes'] });
						close({ isOpen: false, type: 'create' });
						reset({ note: undefined });
					},
					onError: (err) => handleApiError(err),
				},
			);
		}
	};

	return (
		<>
			{isLoadingNotes ? (
				<FullScreenLoader />
			) : (
				<form
					onSubmit={handleSubmit(onSubmit)}
					className="flex h-full flex-col justify-around overflow-y-auto"
				>
					<div className="flex h-full flex-col gap-2 px-4 pb-3">
						<FormField
							control={control}
							name="note"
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

						{with_task && (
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
														setValue('list_id', undefined);
													}}
													isLoading={isBoardsLoading}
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
													value={field.value}
													inputId="lists"
													isDisabled={!board_id}
													key={`${board_id}-${field.value}`}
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
											<FormLabel htmlFor="task-members">{t("A'zolari")}</FormLabel>
											<FormControl>
												<ReactSelect
													inputId="task-members"
													{...field}
													options={employeesOptions}
													isMulti
													createURL="/staff"
													isLoading={isEmployeesLoading}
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
													date={field.value!}
													setDate={field.onChange}
													calendarDisabled={cannotSetBeforeToday}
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
								loading={
									createMutation?.isPending || patchSingleGroupNotesApi?.isPending
								}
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
