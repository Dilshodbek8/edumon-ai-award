import { FullScreenLoader } from '@esm-front/shared-ui';
import { NuqsAdapter } from 'nuqs/adapters/react-router/v6';
import { Suspense } from 'react';
import { RouterProvider } from 'react-router-dom';
import { useFetchStudentData } from '../hooks/use-student-data';
import { routes } from '../routes/routes';

const App = () => {
	const { isLoading } = useFetchStudentData();

	if (isLoading) return <FullScreenLoader />;

	return (
		<Suspense fallback={<FullScreenLoader />}>
			<NuqsAdapter>
				<RouterProvider router={routes} />
			</NuqsAdapter>
		</Suspense>
	);
};

export default App;
