import { parseAsString, useQueryState } from 'nuqs';
import {
	Button,
	DynamicBreadcrumbs,
	FlexibleDateRangePicker,
	Form,
	FormControl,
	FormField,
	FormItem,
	Wrapper,
} from '@esm-front/shared-ui';
import { getDefaultDateRange } from '@esm-front/shared/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import useUserStore from '../../../../store/useUserDataStore';
import { default as EnrollmentDropoutAnalytics } from './components/group-dropout-overview/group-dropout-analytics';
import SalesFunnelDashboard from './components/sales-funnel-stage-chart';
import StudentStatByBranches from './components/student-stat-by-branches';
import {
	studentStatFilterSchema,
	type StudentStatFilterType,
} from './schema/student-stat-filter';

const StudentReports = () => {
	const { t } = useTranslation();

	const { userData } = useUserStore();
	const [fromDate, setFromDate] = useQueryState('from_date', parseAsString);
	const [toDate, setToDate] = useQueryState('to_date', parseAsString);

	const { from_date, to_date } = getDefaultDateRange();

	const form = useForm<StudentStatFilterType>({
		resolver: zodResolver(
			studentStatFilterSchema(t, userData?.active_branch_id as string),
		),
		defaultValues: {
			branch_ids: [userData?.active_branch_id as string],
			date: {
				from_date: fromDate ? new Date(fromDate) : from_date,
				to_date: toDate ? new Date(toDate) : to_date,
			},
		},
	});

	function clearFilter() {
		form.reset({
			branch_ids: [userData?.active_branch_id as string],
			date: {
				from_date: from_date,
				to_date: to_date,
			},
		});
		setFromDate(null);
		setToDate(null);
	}

	return (
		<Form {...form}>
			<div className="m-4 flex items-center justify-between">
				<DynamicBreadcrumbs
					items={[
						{
							title: t('Talabalar statistikasi'),
							link: window.location.pathname,
						},
					]}
				/>

				{fromDate && toDate && (
					<Button variant="outline" onClick={clearFilter}>
						{t('Tozalash')}
					</Button>
				)}
			</div>

			<Wrapper>
				<div className="flex lg:items-center items-start justify-between md:flex-row flex-col gap-2 mb-2">
					<h1 className="lg:text-xl text-lg font-semibold">
						{t('Talabalar statistikasi')}
					</h1>
					<FormField
						control={form.control}
						name="date"
						render={({ field }) => {
							return (
								<FormItem className="w-max space-y-1">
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
				<SalesFunnelDashboard />
				<StudentStatByBranches />
				<EnrollmentDropoutAnalytics />
			</Wrapper>
		</Form>
	);
};

export default StudentReports;
