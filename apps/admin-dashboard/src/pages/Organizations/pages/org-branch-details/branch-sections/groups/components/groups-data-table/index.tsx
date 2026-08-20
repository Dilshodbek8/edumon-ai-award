import { DataTable, GroupsIcon } from '@esm-front/shared-ui';
import type { GroupData } from '@esm-front/shared/types';
import { useTranslation } from 'react-i18next';
import groupDataTableColumns from './groups-table-columns';
import { GroupMobile } from './mobile-group/group-mobile';

type Props = {
	isLoading: boolean;
	data: GroupData[];
};

export default function GroupDataTable({ data, isLoading }: Props) {
	const { columns } = groupDataTableColumns();
	const { t } = useTranslation();

	return (
		<DataTable
			isLoading={isLoading}
			columns={columns}
			empty={{
				icon: <GroupsIcon width={27} height={27} />,
				title: t("Guruhlar ro'yhati topilmadi"),
				subtitle: t('Bu tashkilotda hali hech qanday guruh mavjud emas'),
			}}
			data={data}
			responsiveComponent={<GroupMobile data={data} />}
		/>
	);
}
