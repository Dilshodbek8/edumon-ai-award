import {
	DynamicBreadcrumbs,
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { ArchivedStaff } from './_components/archived-staff';
import { StaffList } from './components/StaffList';
import { StaffAttendance } from './components/StaffAttendance';

const Staff = () => {
	const { t } = useTranslation();
	const [currentTab, setCurrentTab] = useQueryState('current', parseAsString);

	return (
		<>
			<div className="m-4">
				<DynamicBreadcrumbs
					items={[
						{
							title: t('Xodimlar'),
							link: window.location.pathname,
						},
					]}
				/>
			</div>
			<Tabs
				defaultValue={currentTab || 'staff-list'}
				value={currentTab || 'staff-list'}
				onValueChange={(value) => setCurrentTab(value)}
			>
				<TabsList className="m-4 flex responsive-mobile:h-14 items-start justify-start overflow-y-hidden responsive-mobile:overflow-x-auto md:w-max">
					<TabsTrigger value="staff-list">{t("Xodimlar ro'yhati")}</TabsTrigger>
					<TabsTrigger value="attendance">{t('Davomat')}</TabsTrigger>
					<TabsTrigger value="archived">{t('Arxiv')}</TabsTrigger>
				</TabsList>
				<TabsContent value="staff-list">
					<StaffList />
				</TabsContent>
				<TabsContent value="attendance">
					<StaffAttendance />
				</TabsContent>
				<TabsContent value="archived">
					<ArchivedStaff />
				</TabsContent>
			</Tabs>
		</>
	);
};

export default Staff;
