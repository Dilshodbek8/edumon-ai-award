'use client';

import { Button } from '@esm-front/shared-ui';
import { AlertCircle, ArrowLeft, RefreshCw } from 'lucide-react';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

export default function Error({
	error,
	reset,
}: {
	error: Error & { digest?: string };
	reset: () => void;
}) {
	const { t } = useTranslation();

	useEffect(() => {
		// Log the error to an error reporting service
		console.error(error);
	}, [error]);

	return (
		<div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4 dark:bg-gray-900">
			<div className="w-full max-w-md rounded-lg border bg-white p-6 shadow-lg dark:border-gray-800 dark:bg-gray-800">
				<div className="mb-6 flex flex-col items-center text-center">
					<div className="mb-4 rounded-full bg-red-100 p-3 text-red-600 dark:bg-red-900/30 dark:text-red-400">
						<AlertCircle size={32} />
					</div>
					<h1 className="mb-2 font-semibold text-2xl text-gray-900 tracking-tight dark:text-white">
						{t('Nimadir noto‘g‘ri ketdi')}
					</h1>
					<p className="text-gray-500 dark:text-gray-400">
						{t('Uzr so‘raymiz, tizimda kutilmagan xatolik yuz berdi.')}
					</p>
					{error.digest && (
						<p className="mt-2 text-gray-400 text-xs dark:text-gray-500">
							Error ID: {error.digest}
						</p>
					)}
				</div>
				<div className="flex flex-col gap-3 sm:flex-row">
					<Button
						className="flex w-full items-center justify-center gap-2"
						onClick={() => reset()}
					>
						<RefreshCw size={16} />
						<span>{t('Qayta urinib ko‘ring')}</span>
					</Button>
					<Button
						variant="outline"
						className="flex w-full items-center justify-center gap-2"
						onClick={() => (window.location.href = '/')}
					>
						<ArrowLeft size={16} />
						<span>{t('Bosh sahifaga qaytish')}</span>
					</Button>
				</div>
			</div>
		</div>
	);
}
