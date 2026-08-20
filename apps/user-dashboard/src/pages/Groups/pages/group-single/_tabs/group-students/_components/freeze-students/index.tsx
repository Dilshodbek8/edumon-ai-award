import {
	handleApiError,
	StudentStatusInGroup,
	useStudentAndGroupControllerFreezeStudentInGroup,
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
	FormDatePickerComponent,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	Textarea,
} from '@esm-front/shared-ui';
import { cannotSetBeforeToday } from '@esm-front/shared/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import { queryClient } from '@user-dashboard/main';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { Pause } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
	formFreezeStudentSchema,
	type freezeStudentFormSchemaType,
} from '../../_schema';
import { useGroupOfStudentsContext } from '../../context/group-of-students-context';

const FreezeStudent = () => {
	const { t } = useTranslation();
	const { id } = useParams<{ id: string }>();
	const { userData } = useUserStore();
	const { actions, setActions } = useGroupOfStudentsContext();
	const freezeStudent = useStudentAndGroupControllerFreezeStudentInGroup();
	const [studentId, setStudentId] = useQueryState('student_id', parseAsString);

	const form = useForm<freezeStudentFormSchemaType>({
		resolver: zodResolver(formFreezeStudentSchema(t)),
		mode: 'onChange',
	});

	const {
		formState: { isDirty, isValid },
		handleSubmit,
	} = form;

	const onSubmit = (data: freezeStudentFormSchemaType) => {
		const payload = {
			created_by: userData?.worker_id!,
			description: data?.description!,
			freezed_date: data?.freezed_date?.toISOString()!,
			group_id: id!,
			status: StudentStatusInGroup.FREEZED,
			student_id: studentId!,
			updated_by: userData?.worker_id!,
		};

		freezeStudent.mutate({ data: payload } as any, {
			onSuccess: () => {
				toast.success(t('Muvaffaqiyatli saqlandi'));
				queryClient.invalidateQueries({ queryKey: ['/student-group/students'] });
				setStudentId(null);
				setActions({ isOpen: false, type: 'FREEZE' });
			},
			onError: (error) => handleApiError(error),
		});
	};

	function onOpenChange(open: boolean) {
		setActions({
			isOpen: open,
			type: 'FREEZE',
		});
		setStudentId(null);
	}

	useEffect(() => {
		if (studentId) {
			form.reset({
				description: undefined,
				freezed_date: new Date(),
				unfreezed_date: undefined,
			});
		}
	}, [studentId]);

	return (
		<Dialog open={actions?.isOpen} onOpenChange={(open) => onOpenChange(open)}>
			<DialogContent className="w-96 p-6">
				<Form {...form}>
					<form onSubmit={handleSubmit(onSubmit)}>
						<DialogHeader className="m-auto flex flex-col items-center">
							<div className="flex h-16 w-16 items-center justify-center rounded-full border-8 border-pink-100 bg-red-100 p-4">
								<Pause width={24} height={24} color="red" />
							</div>
							<h3 className="font-medium text-foreground text-lg">{t('Muzlatish')}</h3>
						</DialogHeader>
						<DialogDescription className="mb-5 text-center">
							{t('Talaba ni muzlatishni xoxlaysizmi')}
						</DialogDescription>
						<div className="flex w-full flex-col gap-2">
							<FormDatePickerComponent
								name="freezed_date"
								isRequired
								calendarDisabled={cannotSetBeforeToday}
								label={t('Dan')}
							/>

							<FormDatePickerComponent
								name="unfreezed_date"
								isRequired
								calendarDisabled={cannotSetBeforeToday}
								label={t('Gacha')}
							/>

							<FormField
								name="description"
								control={form.control}
								render={({ field }) => (
									<FormItem className="my-2 space-y-1">
										<FormLabel className="font-normal">{t('Sabab')}</FormLabel>
										<FormControl>
											<Textarea
												{...field}
												placeholder={t('Sababini kiriting')}
												disabled={freezeStudent?.isPending}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						</div>
						<DialogFooter className="grid grid-cols-2 pt-8">
							<DialogClose asChild>
								<Button
									disabled={freezeStudent?.isPending}
									variant="outline"
									className="rounded-lg"
								>
									{t('Bekor qilish')}
								</Button>
							</DialogClose>
							<Button
								type="submit"
								loading={freezeStudent?.isPending}
								disabled={!isDirty || !isValid}
								variant="destructive"
							>
								{t('Muzlatish')}
							</Button>
						</DialogFooter>
					</form>
				</Form>
			</DialogContent>
		</Dialog>
	);
};

export default FreezeStudent;
