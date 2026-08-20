import { useStudentDiscountControllerGetStudentDiscountByFilter } from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import { EmptyPlaceholder, Pagination } from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type { TStudentDiscountResult } from '@esm-front/shared/types';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { BadgePercent } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { StudentTabHeader } from '../_components/student-tab-header';
import { StudentDiscountTable } from './student-discount-table';
import { StudentDisCountColumns } from './student-discount-table/student-discount-columns';

export default function StudentDiscount() {
	const { t } = useTranslation();
	const params = useParams();
	const id = params?.id as string;

	const { take, page } = usePagination();
	const { userData } = useUserStore();

	const { data, isLoading } =
		useStudentDiscountControllerGetStudentDiscountByFilter<
			APIResponse<TStudentDiscountResult>
		>({
			branch_id: userData?.active_branch_id as string,
			page,
			take,
			student_id: id,
		});

	const { columns } = StudentDisCountColumns();

	const isEmpty = !isLoading && !data?.data?.length;

	return (
		<div>
			<StudentTabHeader
				title={t("Talaba chegirmalari ro'yxati")}
				count={data?.meta?.total}
				countLabel={t('chegirma')}
			/>
			{isEmpty ? (
				<EmptyPlaceholder>
					<EmptyPlaceholder.Icon icon={<BadgePercent className="h-8 w-8" />} />
					<EmptyPlaceholder.Title>
						{t("Chegirmalar ro'yhati mavjud emas")}
					</EmptyPlaceholder.Title>
					<EmptyPlaceholder.Description>
						{t('Sizga hali hech qanday chegirma qoʻshilmagan')}
					</EmptyPlaceholder.Description>
				</EmptyPlaceholder>
			) : (
				<StudentDiscountTable
					columns={columns}
					isLoading={isLoading}
					data={data?.data!}
				/>
			)}
			<Pagination total={data?.meta?.total} />
		</div>
	);
}
