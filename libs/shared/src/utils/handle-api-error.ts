import { AxiosError } from 'axios';
import { t } from 'i18next';
import { toast } from 'react-toastify';

export const handleApiError = (
	error: unknown,
	fallbackMessage = "Nimadir noto'g'ri ketdi",
) => {
	if (error instanceof AxiosError) {
		if (!error.response?.data) {
			// Likely a CORS error or network failure
			toast.error(t('CORS yoki tarmoq xatosi: serverga ulanish muvaffaqiyatsiz.'));
		} else if (typeof error.response.data === 'string') {
			toast.error(error.response.data?.toString());
		} else if (Array.isArray(error.response.data?.message)) {
			// Handle case where message is an array of strings
			for (const msg of error.response.data.message as string[]) {
				toast.error(msg);
			}
		} else if (typeof error.response.data?.message === 'string') {
			const msg = error.response.data.message;
			toast.error(t(msg, { defaultValue: msg }));
		} else if (error.response.data?.error) {
			// Some APIs use 'error' instead of 'message'
			toast.error(error.response.data.error?.toString());
		} else {
			toast.error(t(fallbackMessage));
		}
	} else {
		toast.error(t(fallbackMessage));
	}
};
