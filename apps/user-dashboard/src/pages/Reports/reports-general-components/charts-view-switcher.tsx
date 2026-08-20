import { BarChart3, TableIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function ChartsViewSwitcher({
	viewMode,
	setViewMode,
}: {
	viewMode: string;
	setViewMode: React.Dispatch<React.SetStateAction<string>>;
}) {
	const { t } = useTranslation();
	const viewModeOptions = [
		{ value: 'chart', label: t('Grafik'), icon: BarChart3 },
		{ value: 'table', label: t('Jadval'), icon: TableIcon },
	] as const;

	return (
		<div className="flex bg-gray-100 rounded-lg p-1 dark:bg-gray-800">
			{viewModeOptions.map((option) => (
				<button
					key={option.value}
					type="button"
					onClick={() => setViewMode(option.value)}
					className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-500 flex items-center ${
						viewMode === option.value
							? 'bg-white text-blue-600 shadow-sm dark:bg-gray-700 dark:text-blue-400 font-bold'
							: 'text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white'
					}`}
				>
					<option.icon className="w-4 h-4 mr-2" />
					{option.label}
				</button>
			))}
		</div>
	);
}
