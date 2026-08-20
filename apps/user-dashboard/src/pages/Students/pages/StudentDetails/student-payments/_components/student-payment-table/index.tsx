import { DataTable, type ExtendedColumnDef } from '@esm-front/shared-ui';
import type { Transactions } from '@esm-front/shared/types';
import type { FC } from 'react';
import { MobileStudentPaymentCard } from './mobile-payment-card';
interface StudentPaymentTableProps {
	columns: ExtendedColumnDef<Transactions, string[]>[];
	isLoading: boolean;
	data: Transactions[];
}
export const StudentPaymentTable: FC<StudentPaymentTableProps> = ({
	columns,
	isLoading,
	data,
}) => {
	return (
		<DataTable
			responsiveComponent={<MobileStudentPaymentCard data={data || []} />}
			columns={columns}
			isLoading={isLoading}
			data={data || []}
		/>
	);
};
