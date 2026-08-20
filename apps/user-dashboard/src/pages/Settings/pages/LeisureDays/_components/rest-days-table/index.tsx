import { Button, DataTable } from '@esm-front/shared-ui';
import type { RestDayType } from '@esm-front/shared/types';
import { CalendarRange } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import MobileDayOffs from '../mobile-day-offs';
import DayOffColumns from './dayoffs-table-columns';

type DayoffsTableType = {
	setOpen: Dispatch<SetStateAction<boolean>>;
	data: RestDayType[];
	isLoading: boolean;
};

function DayoffsTable(props: DayoffsTableType) {
	const { setOpen, data, isLoading } = props;
	const { columns } = DayOffColumns({ setOpen });

	const { t } = useTranslation();

	return (
		<DataTable
			columns={columns}
			data={data ? data : []}
			isLoading={isLoading}
			responsiveComponent={
				<MobileDayOffs setOpen={setOpen} data={data ? data : []} />
			}
			empty={{
				title: t("Dam olish kunlari ro'yhati mavjud emas"),
				subtitle: t("Siz hali hech qanday dam olish kuni qo'shmagansiz"),
				icon: (
					<Button
						variant="outline"
						size="icon"
						className="my-2 h-14 w-14 rounded-full shadow-none bg-background [&_svg:not([class*='size-'])]:size-5"
					>
						<CalendarRange className="h-6 w-6" />
					</Button>
				),
			}}
		/>
	);
}

export default DayoffsTable;
