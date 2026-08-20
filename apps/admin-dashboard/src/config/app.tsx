import { useMemo } from 'react';

import { FullScreenLoader } from '@esm-front/shared-ui';
import { applicationRoutes } from './configureRoute';

import { UserAccessLevelEnum } from '@esm-front/shared/enum';
import { useFetchUserData } from '../hooks/useFetchUserData';
import AppRouter from '../routes/appRouter';
import useUserStore from '../store/useUserDataStore';
import { filterRoutesByRole } from '../utils/filterRoutes';

export default function App() {
	const { isLoading } = useFetchUserData();
	const { userData } = useUserStore();

	const extractedRoutes = useMemo(() => {
		return filterRoutesByRole(applicationRoutes, UserAccessLevelEnum.SUPER_ADMIN);
	}, [applicationRoutes]);

	if (isLoading && !userData) return <FullScreenLoader />;

	return <AppRouter routes={extractedRoutes} />;
}
