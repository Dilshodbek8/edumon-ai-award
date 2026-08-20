import { parseAsString, useQueryState } from 'nuqs';
import { useStudentUserControllerGetSingleStudent } from '@esm-front/shared';
import {
	DynamicBreadcrumbs,
	FullScreenLoader,
	Tabs,
	Wrapper,
} from '@esm-front/shared-ui';
import type { StudentType } from '@esm-front/shared/types';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { AxiosError } from 'axios';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useParams } from 'react-router-dom';
import StudentTabContent from './_components/student-tab-content';
import { StudentLists } from './_components/student-tabs';
import { StudentHeader } from './_components/students-header';
import { useStudentStore } from './store/student-store';

export default function StudentDetails() {
	const [current, setCurrent] = useQueryState('current', parseAsString);
	const { t } = useTranslation();
	const params = useParams();
	const location = useLocation();
	const { setStudent } = useStudentStore();

	const handleTabChange = (value: string) => {
		setCurrent(value);
	};

	const { userData } = useUserStore();

	const {
		data: student,
		error,
		isLoading,
	} = useStudentUserControllerGetSingleStudent<StudentType>(
		params?.id!,
		{
			branch_id: userData?.active_branch_id as string,
		},
		{
			query: {
				enabled: !!userData?.active_branch_id && !!params?.id,
				queryKey: [
					'student-user',
					{
						branch_id: userData?.active_branch_id as string,
						id: params?.id!,
					},
				],
			},
		},
	);

	useEffect(() => {
		if (student) {
			setStudent(student);
		}
	}, [student]);

	if (isLoading) return <FullScreenLoader />;

	if (error instanceof AxiosError) {
		throw new Error(error.response?.data.message);
	}

	return (
		<>
			<div className="m-4">
				<DynamicBreadcrumbs
					items={[
						{ link: '/students', title: t('Talabalar') },
						{ link: location.pathname, title: t("Talaba ma'lumotlari") },
					]}
				/>
			</div>
			<Wrapper>
				<StudentHeader />
				<Tabs onValueChange={handleTabChange} value={current || 'student-info'}>
					<StudentLists />
					<StudentTabContent />
				</Tabs>
			</Wrapper>
		</>
	);
}
