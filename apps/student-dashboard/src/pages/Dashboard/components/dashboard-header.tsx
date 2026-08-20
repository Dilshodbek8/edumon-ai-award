import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import { useStudentAndGroupControllerGetStudentGroups } from '@esm-front/shared';
import {
	FormControl,
	FormField,
	FormItem,
	FormMessage,
	RangePickerWithPresets,
	ReactSelect,
	type TSelectEvent,
} from '@esm-front/shared-ui';
import { useQueryStates } from 'nuqs';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { dashboardSearchParams } from '../../../hooks/query-params';
import { useStudentStore } from '../../../store/student-store';
import type { DashboardSchemaType } from '../schema';

export function DashboardHeader() {
	const { t } = useTranslation();

	const { control, setValue } = useFormContext<DashboardSchemaType>();
	const { studentData } = useStudentStore();

	const query = {
		branch_id: studentData?.active_branch_id!,
		is_populated: false,
		student_id: studentData?.student_id!,
	};

	const { data, isLoading } = useStudentAndGroupControllerGetStudentGroups(
		query,
		{
			query: {
				enabled: !!studentData?.active_branch_id && !!studentData?.student_id,
				queryKey: ['student-groups', query],
			},
		},
	);

	const [, setParams] = useQueryStates(dashboardSearchParams);

	const options = useCreateSelectOptions(data, {
		labelKey: 'name',
		valueKey: 'id',
	});

	function onSelect(value: TSelectEvent) {
		if (value) {
			setParams({ group_id: value as string });
			setValue('group_id', value as string);
		} else if (!value) {
			setParams({ group_id: null });
			setValue('group_id', undefined);
		}
	}

	return (
		<header className="my-2 flex flex-col items-start justify-between gap-2 xl:flex-row xl:items-center">
			<div className="w-full">
				<h1 className="mb-2 font-medium md:text-2xl text-xl">
					{t('Sizning boshqaruv panelingiz')}
				</h1>
				<p className="my-2 md:text-base text-sm text-gray-600 dark:text-gray-300">
					{t("Bu yerda siz kunlik statistikangizni ko'rishingiz mumkin.")}
				</p>
			</div>
			<div className="flex w-full gap-2 flex-col md:flex-row items-center">
				<FormField
					control={control}
					name="group_id"
					render={({ field }) => (
						<FormItem className="w-full">
							<FormControl>
								<ReactSelect
									options={options}
									isLoading={isLoading}
									isClearable={true}
									className="w-full"
									placeholder={t('Guruhni tanlang')}
									isSearchable={true}
									value={field.value}
									onChange={(value) => onSelect(value)}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
				<FormField
					control={control}
					name="date"
					render={({ field }) => (
						<FormItem className="w-full">
							<FormControl>
								<RangePickerWithPresets
									className="w-full"
									initialDateFrom={
										field?.value?.from ? new Date(field?.value?.from) : undefined
									}
									initialDateTo={
										field?.value?.to ? new Date(field?.value?.to) : undefined
									}
									removeRangeOnQuery={true}
									onUpdate={(currentState) => {
										if (!currentState?.range?.to) return;
										// Add query if range is selected
										setParams({
											from_date: currentState.range?.from?.toISOString(),
											to_date: currentState.range.to?.toISOString(),
										});

										// Update Form
										field.onChange(currentState);
									}}
								/>
							</FormControl>
						</FormItem>
					)}
				/>
			</div>
		</header>
	);
}
