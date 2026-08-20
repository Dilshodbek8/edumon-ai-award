import {
	Button,
	DataTable,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type { TStudentDiscountResult } from '@esm-front/shared/types';
import { Percent } from 'lucide-react';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { StudentDiscountMobile } from '../student-discount-mobile';
interface Props {
	readonly columns: ExtendedColumnDef<TStudentDiscountResult, string[]>[];
	readonly isLoading: boolean;
	readonly data: TStudentDiscountResult[];
}

export const StudentDiscountTable: FC<Props> = ({
	columns,
	isLoading,
	data,
}) => {
	const { t } = useTranslation();
	return (
		<DataTable
			columns={columns}
			empty={{
				title: t("Chegirmalar ro'yhati mavjud emas"),
				subtitle: t('Sizga hali hech qanday chegirma qoʻshilmagan'),
				icon: (
					<Button
						variant="outline"
						size="icon"
						className="my-2 h-14 w-14 rounded-full shadow-none bg-background [&_svg:not([class*='size-'])]:size-5"
					>
						<Percent className="h-6 w-6" />
					</Button>
				),
			}}
			responsiveComponent={<StudentDiscountMobile data={data || []} />}
			isLoading={isLoading}
			data={data || []}
		/>
	);
};
