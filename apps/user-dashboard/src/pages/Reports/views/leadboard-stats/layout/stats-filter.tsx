import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import { parseAsString, useQueryState } from 'nuqs';
import {
	useLeadSourceControllerGetLeadSource,
	useOrgStaffControllerGetOrgStaff,
} from '@esm-front/shared';
import {
	FlexibleDateRangePicker,
	Form,
	FormControl,
	FormField,
	FormItem,
	FormMessage,
	ReactSelect,
} from '@esm-front/shared-ui';
import type { LeadSourceType, StaffType } from '@esm-front/shared/types';
import { PAGE_START, TAKE_DATA_LIMIT } from '@esm-front/shared/variables';
import { zodResolver } from '@hookform/resolvers/zod';
import { startOfMonth } from 'date-fns';
import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import useUserStore from '../../../../../store/useUserDataStore';
import statsFilterSchema, {
	type TStatsFilter,
} from '../schema/stats-filter-schema';

export default function StatsFilter() {
	const { t } = useTranslation();

	const [fromDate, setFromDate] = useQueryState('from_date', parseAsString);
	const [toDate, setToDate] = useQueryState('to_date', parseAsString);
	const [leadSourceId, setLeadSourceId] = useQueryState(
		'lead_source_id',
		parseAsString,
	);
	const [managerId, setManagerId] = useQueryState('manager_id', parseAsString);
	const { userData } = useUserStore();

	const {
		data: employees,
		isLoading: isLoadingEmployees,
		refetch: refetchEmployees,
	} = useOrgStaffControllerGetOrgStaff<Array<StaffType>>(
		{
			org_id: userData?.active_org_id as string,
			branch_id: userData?.active_branch_id as string,
			page: PAGE_START,
			take: TAKE_DATA_LIMIT,
		},
		{
			query: {
				queryKey: [
					'org-staff',
					{
						org_id: userData?.active_org_id as string,
						branch_id: userData?.active_branch_id as string,
						page: PAGE_START,
						take: TAKE_DATA_LIMIT,
					},
				],
				refetchOnWindowFocus: false,
				refetchOnMount: false,
				enabled: !!userData?.active_org_id && !!userData?.active_branch_id,
			},
		},
	);

	const employeeOptions = useMemo(() => {
		if (!employees) {
			return [];
		}
		return employees?.map((employee) => ({
			label: `${employee.first_name} ${employee.last_name}`,
			value: employee.id,
		}));
	}, [employees]);

	const {
		data: leadSources,
		isLoading: isLoadingLeadSources,
		refetch: refetchLeadSources,
	} = useLeadSourceControllerGetLeadSource<Array<LeadSourceType>>(
		{
			branch_id: userData?.active_branch_id as string,
		},
		{
			query: {
				queryKey: ['lead-sources', { branch_id: userData?.active_branch_id }],
				enabled: !!userData?.active_branch_id,
			},
		},
	);

	const leadSourceOptions = useCreateSelectOptions(leadSources, {
		labelKey: 'name',
		valueKey: 'id',
	});

	const { defaultFromDate, defaultToDate } = useMemo(() => {
		const now = new Date();
		return { defaultFromDate: startOfMonth(now), defaultToDate: now };
	}, []);

	useEffect(() => {
		if (!fromDate) setFromDate(defaultFromDate.toISOString());
		if (!toDate) setToDate(defaultToDate.toISOString());
		// run once on mount to seed URL with the default range
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	const form = useForm<TStatsFilter>({
		resolver: zodResolver(statsFilterSchema(t)),
		mode: 'onChange',
		defaultValues: {
			date: {
				from_date: fromDate ? new Date(fromDate) : defaultFromDate,
				to_date: toDate ? new Date(toDate) : defaultToDate,
			},
		},
	});

	const { control, reset } = form;

	useEffect(() => {
		reset({
			date: {
				from_date: fromDate ? new Date(fromDate) : defaultFromDate,
				to_date: toDate ? new Date(toDate) : defaultToDate,
			},
			lead_source_id: leadSourceId,
			manager_id: managerId,
		});
	}, [fromDate, toDate, leadSourceId, managerId]);

	return (
		<Form {...form}>
			<div className="flex w-full flex-wrap items-center gap-4 md:w-max md:flex-nowrap">
				<FormField
					control={control}
					name="lead_source_id"
					render={({ field }) => {
						return (
							<FormItem className="w-full space-y-1">
								<FormControl>
									<ReactSelect
										options={leadSourceOptions}
										value={field.value as string}
										onChange={(value) => {
											if (!value) {
												setLeadSourceId(null);
												field.onChange(undefined);
												return;
											}
											setLeadSourceId(value as string);
											field.onChange(value);
										}}
										isClearable
										isLoading={isLoadingLeadSources}
										className="lg:min-w-64 min-w-full"
										createURL="/settings?current=lead-source"
										refetchAfterRedirect={refetchLeadSources}
										isSearchable
										placeholder={t("Mijozlar manbasi bo'yicha")}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						);
					}}
				/>

				<FormField
					control={control}
					name="manager_id"
					render={({ field }) => {
						return (
							<FormItem className="w-full space-y-1">
								<FormControl>
									<ReactSelect
										options={employeeOptions}
										value={field.value as string}
										refetchAfterRedirect={refetchEmployees}
										createURL="/staff/create"
										onChange={(value) => {
											if (!value) {
												setManagerId(null);
												field.onChange(undefined);
												return;
											}
											setManagerId(value as string);
											field.onChange(value);
										}}
										isClearable
										isLoading={isLoadingEmployees}
										className="lg:min-w-64 min-w-full"
										isSearchable
										placeholder={t("Xodim bo'yicha")}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						);
					}}
				/>

				<FormField
					control={control}
					name="date"
					render={({ field }) => {
						return (
							<FormItem className="w-full space-y-1">
								<FormControl>
									<FlexibleDateRangePicker
										removeRangeOnQuery={true}
										range={{
											from: field.value?.from_date!,
											to: field.value?.to_date!,
										}}
										placeholderText={t('Sanani tanlang')}
										onChange={(values) => {
											if (values?.from && values?.to) {
												setFromDate(values.from.toISOString());
												setToDate(values.to.toISOString());
											}
											field.onChange({
												from_date: values.from,
												to_date: values.to,
											});
										}}
									/>
								</FormControl>
							</FormItem>
						);
					}}
				/>
			</div>
		</Form>
	);
}
