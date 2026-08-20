import { Book } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export const EmptyLectures = () => {
	const { t } = useTranslation();
	return (
		<div className="mx-auto max-w-md rounded-lg bg-background p-8 border">
			<div className="flex flex-col items-center justify-center text-center">
				<div className="mb-4 rounded-full bg-secondary p-4">
					<Book className="h-6 w-6 text-foreground" />
				</div>
				<h3 className="mb-2 font-medium text-base text-gray-800 dark:text-gray-100">
					{t('Hech qanday kelgusi darslar yo‘q')}
				</h3>
				<p className="max-w-xs text-gray-500 text-sm dark:text-gray-200">
					{t(
						"Bugun sizda hech qanday dars yo‘q. Batafsil ma'lumot olish uchun boshqa kunni tanlang.",
					)}
				</p>
			</div>
		</div>
	);
};
