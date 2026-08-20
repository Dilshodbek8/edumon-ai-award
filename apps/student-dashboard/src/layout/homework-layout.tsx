import { ErrorBoundary } from '@esm-front/shared-ui';
import { Outlet } from 'react-router-dom';
import StudentTelegram from '../components/telegram';

const HomeworkLayout = () => {
	return (
		<ErrorBoundary>
			<StudentTelegram />
			<main className="relative overflow-y-auto max-h-screen bg-gray-50 dark:bg-gray-900 px-1 sm:px-0">
				<Outlet />
			</main>
		</ErrorBoundary>
	);
};

export default HomeworkLayout;
