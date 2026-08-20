import { useStudentUserControllerGetStudents } from '@esm-front/shared';
import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	DatePicker,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	ReactSelect,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import { StudentStatusInGroup } from '@esm-front/shared';
import type { SetPageActions } from '@esm-front/shared/interface';
import type { GroupStudent, StudentType } from '@esm-front/shared/types';
import { cannotSetBeforeToday } from '@esm-front/shared/utils';
import { PAGE_START, TAKE_DATA_LIMIT } from '@esm-front/shared/variables';
import { useMemo } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { useSubmitGroupOfStudents } from '../_hooks/use-group-on-students-handler';
import type { formSchemaType } from '../_schema';

type Props = {
	readonly groupStudents: GroupStudent[];
	readonly close: SetPageActions;
};

export function AddNewStudentForm({ groupStudents, close }: Props) {
	const form = useFormContext<formSchemaType>();
	const { t } = useTranslation();
	const { userData } = useUserStore();

	const {
		data: allStudents,
		isLoading,
		refetch: refetchStudents,
	} = useStudentUserControllerGetStudents<APIResponse<StudentType>>(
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

	const studentsOutsideGroup = useMemo(() => {
		return allStudents?.data?.filter(
			(student: StudentType) =>
				!groupStudents?.find(
					(groupStudent: GroupStudent) => groupStudent.student_id === student.id,
				),
		);
	}, [allStudents, groupStudents]);

	const statusTranslationMap = {
		NOT_ACTIVE: t('Faol emas'),
		IN_TRIAL_LESSON: t('Sinov darsida'),
		ACTIVE: t('Faol'),
	} as const;

	const statusOptions = Object.entries(statusTranslationMap).map(
		([value, label]) => ({
			value,
			label,
		}),
	);

	const fields = useWatch({ control: form?.control });

	const studentOptions = studentsOutsideGroup?.map((student: StudentType) => ({
		label: `${student.first_name} ${student.last_name}`,
		value: student.id,
	}));

	const { onSubmit, isPending } = useSubmitGroupOfStudents({ close });

	const {
		formState: { isDirty, isValid, errors },
	} = form;

	return (
		<form
			onSubmit={form.handleSubmit(onSubmit)}
			className="flex h-full flex-col justify-around"
		>
			<div className="flex h-full flex-col gap-4 px-4 pb-2">
				<FormField
					control={form.control}
					name="student_id"
					render={({ field }) => (
						<FormItem className="w-full">
							<FormLabel isRequired>{t('Talaba')}</FormLabel>
							<FormControl>
								<ReactSelect
									{...field}
									placeholder={t('Talabani tanlang')}
									options={studentOptions!}
									isLoading={isLoading}
									isClearable={true}
									refetchAfterRedirect={refetchStudents}
									createURL="/students-create"
									isSearchable={true}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormField
					control={form.control}
					name="status_in_group"
					render={({ field }) => (
						<FormItem className="w-full">
							<FormLabel isRequired>{t('Holati')}</FormLabel>
							<FormControl>
								<ReactSelect
									{...field}
									value={field.value!}
									placeholder={t('Holatini tanlang')}
									options={statusOptions}
									isClearable={true}
									menuPlacement="top"
									isSearchable={false}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				{fields?.status_in_group === StudentStatusInGroup.ACTIVE && (
					<FormField
						control={form.control}
						name="started_date"
						render={({ field }) => (
							<FormItem className="w-full">
								<FormLabel isRequired>{t('Dan')}</FormLabel>
								<FormControl>
									<DatePicker
										selected={field.value}
										onSelect={(date) => field.onChange(date)}
										calendarDisabled={cannotSetBeforeToday}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
				)}
			</div>
			<CredenzaFooter className="sticky bottom-0 left-0 w-full bg-background border-t ">
				<div className="flex w-full justify-center gap-4 p-4 align-middle  ">
					<CredenzaClose className="w-full">
						<Button
							variant="outline"
							type="reset"
							disabled={isPending}
							className="w-full rounded-lg shadow-none hover:bg-background"
						>
							{t('Bekor qilish')}
						</Button>
					</CredenzaClose>
					<Button
						className="w-full rounded-lg"
						type="submit"
						loading={isPending}
						disabled={!isValid || !isDirty}
					>
						{t('Saqlash')}
					</Button>
				</div>
			</CredenzaFooter>
		</form>
	);
}
