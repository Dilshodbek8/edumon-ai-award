import {
	PermissionAction,
	PermissionType,
	useOrgStaffControllerGetSingleStaff,
} from '@esm-front/shared';
import {
	DynamicBreadcrumbs,
	FullScreenLoader,
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
	Wrapper,
} from '@esm-front/shared-ui';
import type { StaffType } from '@esm-front/shared/types';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { parseAsString, useQueryState } from 'nuqs';
import { StaffGroups } from './staff-groups';
import { StaffInfoForm } from './staff-information';
import { StaffSalary } from './staff-salary';

const StaffDetails = () => {
	const { t } = useTranslation();
	const [staffContent, setStaffContent] = useQueryState(
		'staffContent',
		parseAsString,
	);
	const { id } = useParams<{ id: string }>() as { id: string };

	// Service
	const { data: emoloyee, isLoading } =
		useOrgStaffControllerGetSingleStaff<StaffType>(id, {
			query: {
				enabled: !!id,
				queryKey: ['org-staff', { id }],
			},
		});

	// Staff is a teacher when they hold the TEACHING/DO permission
	const isTeacher = (
		emoloyee?.permissions as
			| Array<{ permission_type?: string; permission_action?: string }>
			| undefined
	)?.some(
		(p) =>
			p?.permission_type === PermissionType.TEACHING &&
			p?.permission_action === PermissionAction.DO,
	);

	const staffSections = [
		{
			title: t('Xodim malumotlari'),
			value: 'staff-info',
		},
		{
			title: t('Xodim maoshlari'),
			value: 'staff-salary',
		},
		// The groups tab is only relevant for teachers
		...(isTeacher
			? [
					{
						title: t('Xodim guruhlari'),
						value: 'staff-groups',
					},
				]
			: []),
	];

	if (isLoading) {
		return <FullScreenLoader />;
	}

	return (
		<>
			<div className="p-4">
				<DynamicBreadcrumbs
					items={[
						{
							title: t('Xodimlar'),
							link: '/staff',
						},
						{
							title: t('Xodim tafsilotlari'),
							link: window.location.pathname,
						},
					]}
				/>
			</div>
			<Wrapper>
				<h1 className="my-4 font-medium text-lg">
					{`${emoloyee?.first_name} ${emoloyee?.last_name}`}
				</h1>
				<Tabs
					onValueChange={(value) => setStaffContent(value)}
					value={
						// Avoid a blank panel when a non-teacher lands on a stale groups tab
						staffContent === 'staff-groups' && !isTeacher
							? 'staff-info'
							: staffContent || 'staff-info'
					}
				>
					<TabsList className="flex items-start justify-start overflow-y-hidden responsive-mobile:overflow-x-auto md:w-max w-full">
						{staffSections?.map((section) => {
							return (
								<TabsTrigger value={section.value} key={section.value}>
									{section.title}
								</TabsTrigger>
							);
						})}
					</TabsList>
					<TabsContent value="staff-info">
						<StaffInfoForm staff={emoloyee!} />
					</TabsContent>
					<TabsContent value="staff-salary">
						<StaffSalary />
					</TabsContent>
					{isTeacher && (
						<TabsContent value="staff-groups">
							<StaffGroups />
						</TabsContent>
					)}
				</Tabs>
			</Wrapper>
		</>
	);
};

export default StaffDetails;
