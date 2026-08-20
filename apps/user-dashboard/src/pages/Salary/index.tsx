import { useSalaryControllerGetStaffSalary } from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import {
	DataTable,
	DynamicBreadcrumbs,
	Form,
	Pagination,
	Wrapper,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type { SalaryType } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import useUserStore from '../../store/useUserDataStore';
import { SalaryHeader } from './components/salary-header';
import SalaryMobileForm from './components/salary-mobile-form';
import { useSalaryTableCols } from './hooks/use-salary-table-cols';
import { parseAsString, useQueryState } from 'nuqs';
import { salaryFilterSchema } from './schema';

export default function Salary() {
	const { userData } = useUserStore();
	const { page, take } = usePagination();
	const navigate = useNavigate();

	const { t } = useTranslation();

	const [from_date] = useQueryState('from_date', parseAsString);
	const [to_date] = useQueryState('to_date', parseAsString);

	const queryOptions = {
		page,
		take,
		branch_id: userData?.active_branch_id as string,
		from_date: from_date ?? undefined,
		to_date: to_date ?? undefined,
	};

	const { data, isLoading } = useSalaryControllerGetStaffSalary<
		APIResponse<SalaryType>
	>(queryOptions, {
		query: {
			enabled: !!userData?.active_branch_id,
			queryKey: ['salary', queryOptions],
		},
	});

	const cols = useSalaryTableCols();

	const form = useForm({
		resolver: zodResolver(salaryFilterSchema(t)),
		mode: 'onChange',
		defaultValues: {
			date: {
				from: from_date ? new Date(from_date) : undefined,
				to: to_date ? new Date(to_date) : undefined,
			},
		},
	});

	return (
		<Form {...form}>
			<div className="m-4">
				<DynamicBreadcrumbs
					items={[
						{
							title: t('Ish haqi'),
							link: window.location.pathname,
						},
					]}
				/>
			</div>

			<Wrapper>
				<SalaryHeader total={data?.meta?.total || 0} />
				<DataTable
					onRowClick={(row) => navigate(`/salary/${row?.id}`)}
					responsiveComponent={<SalaryMobileForm salaryResult={data?.data || []} />}
					columns={cols}
					data={data?.data || []}
					isLoading={isLoading}
				/>
				<Pagination total={data?.meta?.total || 0} />
			</Wrapper>
		</Form>
	);
}
