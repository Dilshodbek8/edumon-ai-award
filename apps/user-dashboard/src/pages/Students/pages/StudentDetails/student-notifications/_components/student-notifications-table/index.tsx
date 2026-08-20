import {
	Button,
	DataTable,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import type { StudentNotifications } from '@esm-front/shared/types';
import { PenBox } from 'lucide-react';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { MobileNotificationCard } from '../mobile-notification-card';
interface Props {
	columns: ExtendedColumnDef<StudentNotifications, string[]>[];
	isLoading: boolean;
	data: StudentNotifications[];
	setActions: SetPageActions;
}

export const StudentNotificationsTable: FC<Props> = ({
	columns,
	isLoading,
	data,
	setActions,
}) => {
	const { t } = useTranslation();
	return (
		<DataTable
			columns={columns}
			empty={{
				title: t("Eslatmalar ro'yhati mavjud emas"),
				subtitle: t('Siz hali hech qanday eslatma qoʻshmagansiz'),
				icon: (
					<Button
						variant="outline"
						size="icon"
						className="my-2 h-14 w-14 rounded-full shadow-none bg-background [&_svg:not([class*='size-'])]:size-5"
					>
						<PenBox className="h-6 w-6" />
					</Button>
				),
			}}
			responsiveComponent={
				<MobileNotificationCard notifications={data} setActions={setActions} />
			}
			isLoading={isLoading}
			data={data || []}
		/>
	);
};
