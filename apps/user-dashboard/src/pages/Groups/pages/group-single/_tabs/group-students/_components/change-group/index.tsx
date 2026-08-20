import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import { parseAsString, useQueryState } from 'nuqs';
import {
	handleApiError,
	useGroupControllerGetResource,
	useStudentAndGroupControllerChangeStudentGroup,
} from '@esm-front/shared';
import {
	Button,
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	ReactSelect,
	Sheet,
	SheetClose,
	SheetContent,
	SheetFooter,
	SheetHeader,
	SheetTitle,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type { GroupData } from '@esm-front/shared/types';
import { PAGE_START, TAKE_DATA_LIMIT } from '@esm-front/shared/variables';
import { zodResolver } from '@hookform/resolvers/zod';
import { UserRoundCog } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';

import { queryClient } from '@user-dashboard/main';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import useGroupInfo from '../../../../_shared/store/use-group-info';
import {
	formChangeStudentGroupSchema,
	type studentGroupFormSchemaType,
} from '../../_schema';
import { useGroupOfStudentsContext } from '../../context/group-of-students-context';

const ChangeStudentGroup = () => {
	const { groupInfo: groupData } = useGroupInfo();
	const { t } = useTranslation();
	const { actions, setActions } = useGroupOfStudentsContext();
	const { userData } = useUserStore();
	const [studentId, setStudentId] = useQueryState('student_id', parseAsString);
	const postChangeGroup = useStudentAndGroupControllerChangeStudentGroup();

	const { data, isLoading } = useGroupControllerGetResource<
		APIResponse<GroupData>
	>(
		{
			branch_id: userData?.active_branch_id as string,
			withoutStudent: studentId ?? undefined,
			subject_id: groupData?.course?.subject_id,
			page: PAGE_START,
			take: TAKE_DATA_LIMIT,
		},
		{
			query: {
				enabled: !!studentId && actions.isOpen,
			},
		},
	);

	const options = useCreateSelectOptions(data?.data, {
		valueKey: 'id',
		labelKey: 'name',
	});

	const form = useForm<studentGroupFormSchemaType>({
		resolver: zodResolver(formChangeStudentGroupSchema(t)),
		mode: 'onChange',
		defaultValues: {
			new_group_id: groupData?.id,
		},
	});

	useEffect(() => {
		if (groupData) {
			form.reset({ new_group_id: groupData?.id });
		}
	}, [groupData]);

	const onSubmit = (data: studentGroupFormSchemaType) => {
		const payload = {
			updated_by: userData?.worker_id!,
			new_group_id: data?.new_group_id,
			old_group_id: groupData?.id!,
			student_id: studentId!,
		};

		postChangeGroup.mutate(
			{ data: payload },
			{
				onSuccess: () => {
					toast.success(t('Muvaffaqiyatli yangilandi'));
					queryClient.invalidateQueries({ queryKey: ['/student-group/students'] });
					setStudentId(null);
					form.reset();
					setActions({ isOpen: false, type: 'CHANGE_GROUP' });
				},
				onError: (error) => handleApiError(error),
			},
		);
	};

	return (
		<Sheet
			open={actions.isOpen}
			onOpenChange={(open) => {
				setActions({ isOpen: open, type: 'CHANGE_GROUP' });
				if (!open) setStudentId(null);
			}}
		>
			<SheetContent className="px-0 pb-0">
				<SheetHeader className="px-4">
					<Button
						variant="outline"
						size="icon"
						className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
					>
						<UserRoundCog className="h-5 w-5" />
					</Button>
					<SheetTitle className="my-3 font-medium">
						{t("Talabani ni boshqa guruhga o'tkazish")}
					</SheetTitle>
				</SheetHeader>
				<Form {...form}>
					<form
						onSubmit={form.handleSubmit(onSubmit)}
						className="flex h-full flex-col justify-around gap-2"
					>
						<div className="h-full px-4">
							<FormField
								name="new_group_id"
								control={form.control}
								render={({ field }) => (
									<FormItem className="my-3">
										<FormLabel isRequired>{t('Guruhi')}</FormLabel>
										<FormControl>
											<ReactSelect
												{...field}
												isSearchable={true}
												isLoading={isLoading}
												options={options}
												isClearable={true}
												placeholder={t('Guruhni tanlang')}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						</div>
						<SheetFooter className="sticky bottom-0 left-0 w-full bg-background border-t">
							<div className="flex w-full justify-center gap-4 p-4 align-middle  ">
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
									loading={postChangeGroup.isPending}
									full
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

export default ChangeStudentGroup;
