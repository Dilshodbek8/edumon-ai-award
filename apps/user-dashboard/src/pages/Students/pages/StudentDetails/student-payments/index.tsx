import { parseAsString, useQueryState } from 'nuqs';
import { useTransactionControllerGetTransaction } from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import { EmptyPlaceholder, Pagination } from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type { Transactions } from '@esm-front/shared/types';
import { getDefaultDateRange } from '@esm-front/shared/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { Wallet } from 'lucide-react';
import { useEffect } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { StudentPaymentHeader } from './_components/student-payment-header';
import { StudentPaymentTable } from './_components/student-payment-table';
import { studentPaymentColumns } from './_components/student-payment-table/student-payment-columns';
import { type StudentPaymentSchema, studentPaymentSchema } from './schema';

export default function StudentPayments() {
	const { take, page } = usePagination();
	const [fromDate] = useQueryState('fromDate', parseAsString);
	const [toDate] = useQueryState('toDate', parseAsString);

	const { t } = useTranslation();
	const { userData } = useUserStore();

	const params = useParams<{ id: string }>();
	const { from_date: defaultFromDate, to_date: defaultToDate } =
		getDefaultDateRange();

	const form = useForm<StudentPaymentSchema>({
		resolver: zodResolver(studentPaymentSchema(t)),
		mode: 'onChange',
		defaultValues: {
			date: {
				from: fromDate ? new Date(fromDate) : defaultFromDate,
				to: toDate ? new Date(toDate) : defaultToDate,
			},
		},
	});

	// Get user data from the user store

	const { columns } = studentPaymentColumns();

	const query = {
		from_date: (fromDate ?? defaultFromDate?.toISOString()) as string,
		to_date: (toDate ?? defaultToDate?.toISOString()) as string,
		page,
		take,
		student_id: params?.id,
		branch_id: userData?.active_branch_id as string,
	};

	const { data, isLoading } = useTransactionControllerGetTransaction<
		APIResponse<Transactions>
	>(query, {
		query: {
			enabled: !!userData?.active_branch_id && !!params?.id,
			queryKey: ['transaction', query],
		},
	});

	const { reset } = form;

	useEffect(() => {
		if (fromDate || toDate) {
			reset({
				date: {
					from: fromDate ? new Date(fromDate) : undefined,
					to: toDate ? new Date(toDate) : undefined,
				},
			});
		}
	}, [fromDate, toDate]);

	const isEmpty = !isLoading && !data?.data?.length;

	return (
		<div className="pt-1">
			<FormProvider {...form}>
				<StudentPaymentHeader total={data?.meta?.total!} />
			</FormProvider>
			{isEmpty ? (
				<EmptyPlaceholder>
					<EmptyPlaceholder.Icon icon={<Wallet className="h-8 w-8" />} />
					<EmptyPlaceholder.Title>
						{t("To'lovlar ro'yxati mavjud emas")}
					</EmptyPlaceholder.Title>
					<EmptyPlaceholder.Description>
						{t("Tanlangan davr uchun to'lovlar topilmadi")}
					</EmptyPlaceholder.Description>
				</EmptyPlaceholder>
			) : (
				<StudentPaymentTable
					columns={columns}
					data={data?.data!}
					isLoading={isLoading}
				/>
			)}
			<Pagination total={data?.meta?.total} />
		</div>
	);
}
