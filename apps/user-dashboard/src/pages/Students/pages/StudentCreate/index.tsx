import { DynamicBreadcrumbs, Wrapper } from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';
import { StudentForm } from './components/student-form';

const StudentCreatePage = () => {
	const location = useLocation();
	const { t } = useTranslation();
	return (
		<>
			<div className="mx-4 my-4">
				<DynamicBreadcrumbs
					items={[
						{ title: t('Talabalar'), link: '/students' },
						{ title: t("Talaba qo'shish"), link: location.pathname },
					]}
				/>
			</div>
			<h1 className="my-2 border-b px-4 py-3 font-medium text-lg">
				{t("Talaba qo'shish")}
			</h1>
			<Wrapper>
				<StudentForm />
			</Wrapper>
		</>
	);
};

export default StudentCreatePage;
