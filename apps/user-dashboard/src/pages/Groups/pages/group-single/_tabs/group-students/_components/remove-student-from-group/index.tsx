import {
	handleApiError,
	useStudentAndGroupControllerRemoveStudentFromGroup,
} from '@esm-front/shared';
import { parseAsString, useQueryState } from 'nuqs';
import {
	Button,
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	ReactSelect,
	Textarea,
} from '@esm-front/shared-ui';
import { StudentStatusInGroup } from '@esm-front/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { queryClient } from '@user-dashboard/main';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
	type RemoveStudentFromGroupSchemaType,
	removeStudentFromGroupSchema,
} from '../../_schema';
import { useGroupOfStudentsContext } from '../../context/group-of-students-context';

const RemoveStudentFromGroup = () => {
	const { t } = useTranslation();
	const { id } = useParams<{ id: string }>();
	const { actions, setActions } = useGroupOfStudentsContext();
	const { userData } = useUserStore();
	const removeStudentFromGroupMutation =
		useStudentAndGroupControllerRemoveStudentFromGroup();
	const [studentId, setStudentId] = useQueryState('student_id', parseAsString);
	const [, setStudentStatus] = useQueryState('student_status', parseAsString);

	// Remove student from group form setup
	const form = useForm<RemoveStudentFromGroupSchemaType>({
		resolver: zodResolver(removeStudentFromGroupSchema(t)),
		mode: 'onChange',
		defaultValues: {
			description: '',
		},
	});

	const {
		formState: { isDirty, isValid },
		handleSubmit,
		reset,
	} = form;

	const onSubmit = (data: RemoveStudentFromGroupSchemaType) => {
		const payload = {
			created_by: userData?.worker_id!,
			description: data?.description!,
			group_id: id!,
			student_id: studentId!,
			student_status: data?.student_status!,
		};

		removeStudentFromGroupMutation.mutate(
			{ data: payload },
			{
				onSuccess: () => {
					toast.success(t('Talabani guruhdan chiqarildi'));
					queryClient.invalidateQueries({ queryKey: ['/student-group/students'] });
					queryClient.invalidateQueries({ queryKey: ['attendance-info'] });
					setStudentId(null);
					setStudentStatus(null);
					reset();
					setActions({ isOpen: false, type: 'REMOVE_STUDENT_FROM_GROUP' });
				},
				onError: (error) => handleApiError(error),
			},
		);
	};

	const studentStatusOptions = [
		{
			value: StudentStatusInGroup.LEFT_ACTIVE_COURSE,
			label: t('Faol kursdan ketgan'),
		},
		{
			value: StudentStatusInGroup.LEFT_AFTER_TRIAL,
			label: t('Sinov darsidan keyin ketgan'),
		},
	];

	return (
		<Dialog
			open={actions?.isOpen}
			onOpenChange={(open) => {
				setActions({
					isOpen: open,
					type: 'REMOVE_STUDENT_FROM_GROUP',
				});
				setStudentId(null);
			}}
		>
			<DialogContent className="w-96 p-6">
				<Form {...form}>
					<form onSubmit={handleSubmit(onSubmit)}>
						<DialogHeader className="m-auto flex flex-col items-center">
							<div className="flex h-16 w-16 items-center justify-center rounded-full border-8 border-pink-100 bg-red-100 p-4">
								<Trash2 width={24} height={24} color="red" />
							</div>
							<h3 className="font-medium text-foreground text-lg">
								{t('Guruhdan chiqarish')}
							</h3>
						</DialogHeader>
						<DialogDescription className="mb-5 text-center">
							{t('Ushbu talabani guruhdan chiqarishni xoxlaysizmi?')}
						</DialogDescription>
						<div className="flex w-full flex-col gap-2">
							<FormField
								name="student_status"
								control={form.control}
								render={({ field }) => (
									<FormItem className="my-2 space-y-1">
										<FormLabel isRequired>{t('Talaba holati')}</FormLabel>
										<FormControl>
											<ReactSelect
												options={studentStatusOptions}
												{...field}
												placeholder={t('Talaba holatini tanlang')}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
							<FormField
								name="description"
								control={form.control}
								render={({ field }) => (
									<FormItem className="my-2 space-y-1">
										<FormLabel isRequired>{t('Sabab')}</FormLabel>
										<FormControl>
											<Textarea
												{...field}
												placeholder={t('Sababini kiriting')}
												disabled={removeStudentFromGroupMutation?.isPending}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						</div>
						<DialogFooter className="grid grid-cols-2 pt-8">
							<DialogClose asChild>
								<Button variant="outline" className="rounded-lg">
									{t('Bekor qilish')}
								</Button>
							</DialogClose>
							<Button
								type="submit"
								loading={removeStudentFromGroupMutation?.isPending}
								disabled={!isDirty || !isValid}
								variant="destructive"
							>
								{t('Chiqarish')}
							</Button>
						</DialogFooter>
					</form>
				</Form>
			</DialogContent>
		</Dialog>
	);
};

export default RemoveStudentFromGroup;
