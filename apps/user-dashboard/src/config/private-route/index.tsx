import type { FC, ReactNode } from 'react';
import { Navigate } from 'react-router-dom';

interface PrivateRouteProps {
	children: ReactNode;
}

const PrivateRoute: FC<PrivateRouteProps> = ({ children }) => {
	const verifyToken = localStorage.getItem('token');

	if (!verifyToken) {
		return <Navigate to="/login" />;
	}

	return children;
};

export default PrivateRoute;
