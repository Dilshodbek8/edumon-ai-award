import { DynamicBreadcrumbs } from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';
import { CreateNewStaffForm } from './_components/create-new-staff-form';

const CreateNewStaff = () => {
	const { t } = useTranslation();

	return (
		<div className="flex flex-1 flex-col overflow-hidden">
			<div className="p-4">
				<DynamicBreadcrumbs
					items={[
						{
							title: t('Xodimlar'),
							link: '/staff',
						},
						{
							title: t("Yangi Xodim qo'shish"),
							link: window.location.pathname,
						},
					]}
				/>
			</div>

			<CreateNewStaffForm />
		</div>
	);
};

export default CreateNewStaff;
