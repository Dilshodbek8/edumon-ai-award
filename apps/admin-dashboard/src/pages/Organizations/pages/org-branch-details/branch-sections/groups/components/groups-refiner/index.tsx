import { useOrgStaffControllerGetOrgStaff } from '@esm-front/shared';
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	ReactSelect,
} from '@esm-front/shared-ui';
import {
	GroupOfStudentEnum,
	PermissionType,
} from '@esm-front/shared/enum';
import type { StaffType } from '@esm-front/shared/types';
import { PAGE_START, TAKE_DATA_LIMIT } from '@esm-front/shared/variables';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { parseAsString, useQueryState } from 'nuqs';
import { z } from 'zod';
import { generateGroupConstants } from '../../constants';

interface Props {
	filterOpen: boolean;
}

export function GroupFilter({ filterOpen }: Props) {
	const [groupStatusArr, setGroupStatusArr] = useQueryState('group_status_arr', parseAsString);
	const [teacherId, setTeacherId] = useQueryState('teacher_id', parseAsString);
	const params = useParams<{
		id: string;
		branchId: string;
	}>();

	const {
		data: staff,
		isLoading: staffLoading,
		refetch,
	} = useOrgStaffControllerGetOrgStaff<Array<StaffType>>(
		{
			page: PAGE_START,
			take: TAKE_DATA_LIMIT,
			branch_id: params?.branchId!,
			org_id: params?.id,
			permission_type: PermissionType.TEACHING,
		},
		{
			query: {
				enabled: !!filterOpen,
			},
		},
	);

	const formGroupFilterSchema = z.object({
		with_statuses: z.array(z.string()),
		teacher_id: z.string().optional(),
	});

	const staffOptions = useMemo(() => {
		if (!Array.isArray(staff) || !staff) {
			return [];
		}
		return staff?.map((el) => {
			return {
				value: el.id,
				label: `${el.first_name} ${el.last_name}`,
			};
		});
	}, [staff]);

	const { t } = useTranslation();

	const { statusOptions } = generateGroupConstants(t);

	// Default form values
	const form = useForm<z.infer<typeof formGroupFilterSchema>>({
		resolver: zodResolver(formGroupFilterSchema),
		defaultValues: {
			with_statuses: [GroupOfStudentEnum.ACTIVE, GroupOfStudentEnum.PENDING],
		},
	});

	// Reset group status array when query params change
	useEffect(() => {
		form.setValue(
			'with_statuses',
			JSON.parse(groupStatusArr || '[]'),
		);
		form.setValue('teacher_id', teacherId as string | undefined);
		if (!groupStatusArr) {
			form.setValue('with_statuses', [
				GroupOfStudentEnum.ACTIVE,
				GroupOfStudentEnum.PENDING,
			]);
		}
	}, [groupStatusArr, teacherId]);

	return (
		<Form {...form}>
			<form className="flex flex-wrap items-center gap-2 rounded-md border p-4 md:flex-nowrap">
				<FormField
					control={form.control}
					name="with_statuses"
					render={({ field }) => {
						return (
							<FormItem className="w-full">
								<FormLabel>{t("Guruh holati bo'yicha")}</FormLabel>
								<FormControl>
									<ReactSelect
										isMulti={true}
										isClearable={false}
										isSearchable
										value={field.value}
										onChange={(value) => {
											if (typeof value === 'string') {
												if (!value?.length) {
													setGroupStatusArr(null);
													return;
												}
											}
											setGroupStatusArr(JSON.stringify(value));
											field.onChange(value);
										}}
										options={statusOptions}
										placeholder={t('Guruh holatini tanlang')}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						);
					}}
				/>

				<FormField
					control={form.control}
					name="teacher_id"
					render={({ field }) => {
						return (
							<FormItem className="w-full">
								<FormLabel>{t("O'qituvchi bo'yicha")}</FormLabel>
								<FormControl>
									<ReactSelect
										isClearable={true}
										isSearchable
										createURL="/staff/create"
										refetchAfterRedirect={refetch}
										value={field.value}
										onChange={(value) => {
											setTeacherId(value as string || null);
											field.onChange(value);
										}}
										isLoading={staffLoading}
										options={staffOptions}
										placeholder={t("O'qituvchini tanlang")}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						);
					}}
				/>
			</form>
		</Form>
	);
}
