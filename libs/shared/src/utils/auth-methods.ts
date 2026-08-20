export const addTokenToAxios = (token: string) => {
	localStorage.setItem('token', token);
};

export const removeAccessToken = () => {
	localStorage.removeItem('token');
};

export const getRefreshToken = () => {
	return localStorage.getItem('refresh-token');
};
export const getAccessToken = () => {
	return localStorage.getItem('token');
};

export const addRefreshToken = (token: string) => {
	localStorage.setItem('refresh-token', token);
};

export const removeRefreshToken = () => {
	localStorage.removeItem('refresh-token');
};
