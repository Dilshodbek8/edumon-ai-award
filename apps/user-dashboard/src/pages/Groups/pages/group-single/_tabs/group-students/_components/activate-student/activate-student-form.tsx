import {
	handleApiError,
	StudentStatusInGroup,
	useStudentAndGroupControllerUpdateStudentInGroup,
} from '@esm-front/shared';
import { parseAsString, useQueryState } from 'nuqs';
import {
	Button,
	DialogFooter,
	Form,
	FormControl,
	FormDatePickerComponent,
	FormField,
	FormItem,
	FormLabel,
	ReactSelect,
} from '@esm-front/shared-ui';
import { cannotSetBeforeToday } from '@esm-front/shared/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import { queryClient } from '@user-dashboard/main';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import type { SetGroupStudentActions } from '../../types';
import { studentActiveSchema, type studentActiveSchemaType } from './schema';
interface Props {
	readonly setActions: SetGroupStudentActions;
}

export function ActivateStudentForm({ setActions }: Props) {
	const { t } = useTranslation();
	const params = useParams();
	const [studentId, setStudentId] = useQueryState('student_id', parseAsString);
	const { userData } = useUserStore();

	const patchMutation = useStudentAndGroupControllerUpdateStudentInGroup({
		mutation: {
			onSuccess: () => {
				toast.success(t('Talaba muvaffaqiyatli aktivlashtirildi'));
				queryClient.invalidateQueries({ queryKey: ['/student-group/students'] });
				setStudentId(null);
				setActions({ isOpen: false, type: 'ACTIVATE_STUDENT' });
			},
			onError: (error) => handleApiError(error),
		},
	});

	// Form setup
	const form = useForm<studentActiveSchemaType>({
		resolver: zodResolver(studentActiveSchema(t)),
		defaultValues: {
			started_date: undefined,
			status_in_group: StudentStatusInGroup.ACTIVE,
		},
		mode: 'onChange',
	});

	const { control, handleSubmit } = form;

	function onSubmit(values: studentActiveSchemaType) {
		patchMutation.mutate({
			data: {
				started_date: values?.started_date?.toISOString()!,
				status_in_group: values.status_in_group,
				group_id: params?.id!,
				student_id: studentId!,
				updated_by: userData?.worker_id!,
				coins: 0,
			},
		});
	}

	const studentStatusOptions = [
		{
			value: StudentStatusInGroup.ACTIVE,
			label: t('Faol'),
			isDisabled: false,
		},
		{
			value: StudentStatusInGroup.FREEZED,
			label: t('Muzlatilgan'),
			isDisabled: true,
		},
		{
			value: StudentStatusInGroup.LEFT_ACTIVE_COURSE,
			label: t('Faol kursdan ketgan'),
			isDisabled: true,
		},
		{
			value: StudentStatusInGroup.LEFT_AFTER_TRIAL,
			label: t('Sinov darsdan ketgan'),
			isDisabled: true,
		},
	];

	return (
		<Form {...form}>
			<form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
				<FormDatePickerComponent
					name="started_date"
					calendarDisabled={cannotSetBeforeToday}
					label={t('Dan')}
					placeholderText={t('Boshlanish sanasini tanlang')}
				/>

				<FormField
					name="status_in_group"
					control={control}
					render={({ field }) => (
						<FormItem>
							<FormLabel>{t('Talaba holati')}</FormLabel>
							<FormControl>
								<ReactSelect
									{...field}
									placeholder={t('Talaba holatini tanlang')}
									isSearchable
									options={studentStatusOptions}
									isOptionDisabled={(option) => option.isDisabled!}
								/>
							</FormControl>
						</FormItem>
					)}
				/>
				<DialogFooter className="grid grid-cols-2">
					<Button
						disabled={patchMutation?.isPending}
						type="button"
						onClick={() => setActions({ isOpen: false, type: 'ACTIVATE_STUDENT' })}
						variant="outline"
						className="rounded-lg"
					>
						{t('Bekor qilish')}
					</Button>
					<Button
						type="submit"
						loading={patchMutation?.isPending}
						className="!bg-green-500 rounded-lg hover:bg-green-400"
					>
						{t('Albatta')}
					</Button>
				</DialogFooter>
			</form>
		</Form>
	);
}
