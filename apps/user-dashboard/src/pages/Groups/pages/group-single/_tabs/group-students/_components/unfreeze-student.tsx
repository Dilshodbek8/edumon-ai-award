import {
	FreezedStudentsEntity,
	handleApiError,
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
	FormMessage,
	Textarea,
} from '@esm-front/shared-ui';
import { cannotSetBeforeToday } from '@esm-front/shared/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import { queryClient } from '../../../../../../../main';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { Play } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
	formFreezeStudentSchema,
	type freezeStudentFormSchemaType,
} from '../_schema';
import { useGroupOfStudentsContext } from '../context/group-of-students-context';

const UnFreezeStudent = () => {
	const { t } = useTranslation();
	const { id } = useParams<{ id: string }>();
	const { userData } = useUserStore();
	const freezeStudent = useStudentAndGroupControllerFreezeStudentInGroup();
	const [studentId, setStudentId] = useQueryState('student_id', parseAsString);
	const [freezingDataId, setFreezingDataId] = useQueryState(
		'freezing_data_id',
		parseAsString,
	);
	const { actions, setActions } = useGroupOfStudentsContext();

	const form = useForm<freezeStudentFormSchemaType>({
		resolver: zodResolver(formFreezeStudentSchema(t)),
		mode: 'onChange',
	});

	const {
		formState: { isDirty, isValid },
		handleSubmit,
	} = form;

	const onSubmit = (data: freezeStudentFormSchemaType) => {
		const payloadUnFreeze = {
			created_by: userData?.worker_id!,
			group_id: id!,
			status: FreezedStudentsEntity.UNFREEZED,
			student_id: studentId!,
			unfreezed_date: data?.freezed_date?.toISOString()!,
			updated_by: userData?.worker_id!,
			freezing_data_id: freezingDataId!,
			freezed_date: data?.freezed_date?.toISOString()!,
		};

		freezeStudent.mutate(
			{ data: payloadUnFreeze },
			{
				onSuccess: () => {
					toast.success(t('Talaba aktivlashtirildi'));
					queryClient.invalidateQueries({ queryKey: ['/student-group/students'] });
					setStudentId(null);
					setFreezingDataId(null);
					setActions({ isOpen: false, type: 'UNFREEZE' });
				},
				onError: (error) => handleApiError(error),
			},
		);
	};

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
		<Dialog
			open={actions?.isOpen}
			onOpenChange={(open) => {
				setActions({
					isOpen: open,
					type: 'UNFREEZE',
				});
				setStudentId(null);
				setFreezingDataId(null);
			}}
		>
			<DialogContent className="my-10 w-96 p-6">
				<Form {...form}>
					<form onSubmit={handleSubmit(onSubmit)}>
						<DialogHeader className="m-auto flex flex-col items-center">
							<div className="flex h-16 w-16 items-center justify-center rounded-full border-8 border-green-100 bg-green-200 p-4 dark:border-green-400">
								<Play width={24} height={24} color="#079455" />
							</div>
							<h3 className="font-medium text-foreground text-lg">
								{t('Aktivlashtirish')}
							</h3>
						</DialogHeader>
						<DialogDescription className="mb-5 text-center">
							{t('Talaba ni asliga qaytarishni xoxlaysizmi')}
						</DialogDescription>
						<FormDatePickerComponent
							name="unfreezed_date"
							label={t('Aktivlashtirish kuni')}
							calendarDisabled={cannotSetBeforeToday}
						/>
						<FormField
							control={form.control}
							name="description"
							render={({ field }) => (
								<FormItem className="my-2 w-full">
									<FormControl>
										<Textarea
											{...field}
											placeholder={t('Sababini kiriting')}
											className="p-1.5"
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						<DialogFooter className="grid grid-cols-2">
							<DialogClose asChild>
								<Button variant="outline">{t('Bekor qilish')}</Button>
							</DialogClose>
							<Button
								className="!bg-green-500"
								loading={freezeStudent?.isPending}
								disabled={!isDirty || !isValid}
								type="submit"
							>
								{t('Albatta')}
							</Button>
						</DialogFooter>
					</form>
				</Form>
			</DialogContent>
		</Dialog>
	);
};

export default UnFreezeStudent;
