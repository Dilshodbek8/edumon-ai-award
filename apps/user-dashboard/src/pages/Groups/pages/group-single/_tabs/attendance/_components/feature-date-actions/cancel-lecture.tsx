import {
	handleApiError,
	useGroupControllerCancelLesson,
} from '@esm-front/shared';
import { parseAsString, useQueryState } from 'nuqs';
import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	Textarea,
} from '@esm-front/shared-ui';
import { zodResolver } from '@hookform/resolvers/zod';
import { queryClient } from '@user-dashboard/main';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import type { FC } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import useAttendanceActionsStore from '../../store/useAttendanceDateActions';
import {
	type attendanceCancelLectureSchemaType,
	attendanceDateActionsSchemaCancelLecture,
} from './date-actions.schema';

export const CancelLecture: FC = () => {
	const { t } = useTranslation();
	const { userData } = useUserStore();
	const createMutation = useGroupControllerCancelLesson();
	const [cancelLectureDate] = useQueryState('cancelLectureDate', parseAsString);
	const params = useParams<{ id: string }>();
	const closeAction = useAttendanceActionsStore((state) => state.closeAction);
	const form = useForm<attendanceCancelLectureSchemaType>({
		resolver: zodResolver(attendanceDateActionsSchemaCancelLecture(t)),
		mode: 'onChange',
	});

	const {
		control,
		handleSubmit,
		formState: { isDirty, isValid },
	} = form;

	function onSubmit(data: attendanceCancelLectureSchemaType) {
		const payload = {
			created_by: userData?.worker_id!,
			description: data?.description!,
			group_id: params?.id!,
			formatted_date: cancelLectureDate!,
		};

		createMutation.mutate(
			{
				data: payload,
			},
			{
				onSuccess: () => {
					toast.success(t('Successfully canceled the lecture'));
					closeAction();
					queryClient.invalidateQueries({ queryKey: ['attendance-info'] });
					form.reset();
				},
				onError: (error) => handleApiError(error),
			},
		);
	}

	return (
		<Form {...form}>
			<form
				className="h-full justify-around overflow-y-auto"
				onSubmit={handleSubmit(onSubmit)}
			>
				<div className="flex h-full flex-col gap-4 px-4 pb-3">
					<FormField
						control={control}
						name="description"
						render={({ field }) => {
							return (
								<FormItem className="space-y-1">
									<FormLabel>{t('Izoh')}</FormLabel>
									<FormControl>
										<Textarea {...field} placeholder={t('Izohni kiriting')} />
									</FormControl>
									<FormMessage />
								</FormItem>
							);
						}}
					/>
				</div>
				<CredenzaFooter className="sticky bottom-0 left-0 w-full bg-background border-t">
					<div className="flex w-full justify-center gap-4 p-4 align-middle  ">
						<CredenzaClose asChild>
							<Button
								variant="outline"
								disabled={createMutation.isPending}
								full={true}
								type="reset"
							>
								{t('Bekor qilish')}
							</Button>
						</CredenzaClose>

						<Button
							className="w-full"
							loading={createMutation.isPending}
							disabled={!isDirty || !isValid}
							type="submit"
						>
							{t('Saqlash')}
						</Button>
					</div>
				</CredenzaFooter>
			</form>
		</Form>
	);
};
