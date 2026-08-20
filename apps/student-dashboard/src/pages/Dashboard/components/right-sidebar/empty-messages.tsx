import { BookOpen } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export const EmptyMessages = () => {
	const { t } = useTranslation();
	return (
		<div>
			<div className="flex flex-col items-center justify-center rounded-lg border bg-background p-8 text-center">
				<div className="mb-4 rounded-full bg-secondary p-4">
					<BookOpen className="h-6 w-6" />
				</div>
				<h3 className="mb-2 font-medium text-base text-foreground">
					{t('Xabarlar mavjud emas')}
				</h3>
				<p className="text-gray-500 text-sm dark:text-gray-200">
					{t("Bugun sizda hali hech qanday xabar yo'q")}
				</p>
			</div>
		</div>
	);
};
