import { useStudentUserControllerGetStudents } from '@esm-front/shared';
import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	DatePicker,
	FormControl,
	FormField,
	FormItem,
	FormMessage,
	ReactSelect,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import { StudentStatusInGroup } from '@esm-front/shared';
import type { SetPageActions } from '@esm-front/shared/interface';
import type { GroupStudent, StudentType } from '@esm-front/shared/types';
import { cannotSetBeforeToday } from '@esm-front/shared/utils';
import { PAGE_START, TAKE_DATA_LIMIT } from '@esm-front/shared/variables';
import { X } from 'lucide-react';
import { useMemo } from 'react';
import { useFieldArray, useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { useSubmitBulkGroupOfStudents } from '../_hooks/use-group-on-students-handler';
import type { bulkFormSchemaType } from '../_schema';

type Props = {
	readonly groupStudents: GroupStudent[];
	readonly close: SetPageActions;
};

export function BulkAddStudentForm({ groupStudents, close }: Props) {
	const form = useFormContext<bulkFormSchemaType>();
	const { t } = useTranslation();
	const { userData } = useUserStore();

	const { data: allStudents, isLoading } = useStudentUserControllerGetStudents<
		APIResponse<StudentType>
	>(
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

	const { fields, append, remove } = useFieldArray({
		control: form.control,
		name: 'students',
	});

	const studentsOutsideGroup = useMemo(() => {
		return (
			allStudents?.data?.filter(
				(student: StudentType) =>
					!groupStudents?.find(
						(groupStudent: GroupStudent) => groupStudent.student_id === student.id,
					),
			) || []
		);
	}, [allStudents, groupStudents]);

	const watchedStudents = useWatch({
		control: form.control,
		name: 'students',
	});

	const allStudentOptions = useMemo(() => {
		return studentsOutsideGroup.map((student: StudentType) => ({
			label: `${student.first_name} ${student.last_name}`,
			value: student.id,
		}));
	}, [studentsOutsideGroup]);

	const statusOptions = useMemo(
		() => [
			{ value: 'NOT_ACTIVE', label: t('Faol emas') },
			{ value: 'IN_TRIAL_LESSON', label: t('Sinov darsida') },
			{ value: 'ACTIVE', label: t('Faol') },
		],
		[t],
	);

	const selectedValue = useMemo(
		() => watchedStudents?.map((s) => s.student_id) || [],
		[watchedStudents],
	);

	const { onSubmit, isPending } = useSubmitBulkGroupOfStudents({ close });

	const {
		formState: { isValid },
	} = form;

	return (
		<form
			onSubmit={form.handleSubmit(onSubmit)}
			className="flex h-full flex-col justify-between"
		>
			<div className="flex flex-1 flex-col gap-3 px-4 pb-2">
				<ReactSelect
					placeholder={t('Talabalarni tanlang...')}
					options={allStudentOptions}
					isLoading={isLoading}
					isClearable={false}
					isSearchable={true}
					isMulti={true}
					value={selectedValue}
					onChange={(val) => {
						const newIds = (val as string[]) || [];
						const currentIds = watchedStudents?.map((s) => s.student_id) || [];

						// Remove deselected students (reverse order for stable indices)
						const removedIds = currentIds.filter((id) => !newIds.includes(id));
						const indicesToRemove = removedIds
							.map((id) => watchedStudents?.findIndex((s) => s.student_id === id))
							.filter((i): i is number => i !== undefined && i >= 0)
							.sort((a, b) => b - a);
						for (const i of indicesToRemove) {
							remove(i);
						}

						// Add newly selected students
						const addedIds = newIds.filter((id) => !currentIds.includes(id));
						for (const id of addedIds) {
							const student = studentsOutsideGroup.find(
								(s: StudentType) => s.id === id,
							);
							if (student) {
								append({
									student_id: student.id,
									student_name: `${student.first_name} ${student.last_name}`,
									status_in_group: null,
									started_date: undefined,
								});
							}
						}
					}}
					createURL="/students-create"
				/>

				{fields.length > 0 && (
					<div className="max-h-[350px] overflow-y-auto rounded-lg border">
						<table className="w-full">
							<thead className="sticky top-0 z-10 bg-muted/80 backdrop-blur-sm">
								<tr className="text-left text-xs text-muted-foreground">
									<th className="px-3 py-2 font-medium">{t('Talaba')}</th>
									<th className="px-2 py-2 font-medium">{t('Holati')}</th>
									<th className="px-2 py-2 font-medium">{t('Sana')}</th>
									<th className="w-8 px-1 py-2" />
								</tr>
							</thead>
							<tbody>
								{fields.map((field, index) => {
									const studentData = watchedStudents?.[index];
									return (
										<tr
											key={field.id}
											className="border-t transition-colors hover:bg-muted/30"
										>
											<td className="align-top px-3 py-2">
												<span className="block max-w-[140px] truncate pt-1.5 text-sm font-medium">
													{studentData?.student_name || field.student_name}
												</span>
											</td>
											<td className="align-top px-2 py-1.5">
												<FormField
													control={form.control}
													name={`students.${index}.status_in_group`}
													render={({ field: statusField }) => (
														<FormItem className="min-w-[130px]">
															<FormControl>
																<ReactSelect
																	{...statusField}
																	value={statusField.value!}
																	placeholder={t('Tanlang')}
																	options={statusOptions}
																	isClearable={false}
																	isSearchable={false}
																	menuPlacement="auto"
																	onChange={(val) => {
																		statusField.onChange(val);
																		if (val === StudentStatusInGroup.ACTIVE) {
																			form.setValue(`students.${index}.started_date`, new Date(), {
																				shouldValidate: true,
																			});
																		}
																	}}
																/>
															</FormControl>
															<FormMessage />
														</FormItem>
													)}
												/>
											</td>
											<td className="px-2 py-1.5">
												{studentData?.status_in_group === StudentStatusInGroup.ACTIVE ? (
													<FormField
														control={form.control}
														name={`students.${index}.started_date`}
														render={({ field: dateField }) => (
															<FormItem className="min-w-[130px]">
																<FormControl>
																	<DatePicker
																		selected={dateField.value}
																		onSelect={(date) => dateField.onChange(date)}
																		calendarDisabled={cannotSetBeforeToday}
																	/>
																</FormControl>
																<FormMessage />
															</FormItem>
														)}
													/>
												) : (
													<span className="text-xs text-muted-foreground">—</span>
												)}
											</td>
											<td className="px-1 py-1.5">
												<Button
													type="button"
													variant="ghost"
													size="icon"
													className="h-7 w-7"
													onClick={() => remove(index)}
												>
													<X className="h-3.5 w-3.5" />
												</Button>
											</td>
										</tr>
									);
								})}
							</tbody>
						</table>
					</div>
				)}
			</div>

			<CredenzaFooter className="sticky bottom-0 left-0 w-full border-t bg-background">
				<div className="flex w-full justify-center gap-4 p-4 align-middle">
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
						disabled={!isValid || fields.length === 0}
					>
						{t('Saqlash')}
						{fields.length > 0 && ` (${fields.length})`}
					</Button>
				</div>
			</CredenzaFooter>
		</form>
	);
}
