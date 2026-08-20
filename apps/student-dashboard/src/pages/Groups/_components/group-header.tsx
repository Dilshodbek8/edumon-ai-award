import { Label, Switch } from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';

interface Props {
	includeLeft: boolean;
	onIncludeLeftChange: (value: boolean) => void;
}

export function GroupHeader({ includeLeft, onIncludeLeftChange }: Props) {
	const { t } = useTranslation();

	return (
		<header className="flex flex-col items-start justify-between gap-3 lg:flex-row lg:items-center">
			<div className="mb-2">
				<h1 className="mb-1 sm:mb-2 font-medium text-lg sm:text-xl md:text-2xl">
					{t('Guruhlar')}
				</h1>
				<p className="text-sm sm:text-base text-gray-600 dark:text-gray-300">
					{t("Bu yerda siz barcha guruhlaringizni ko'rishingiz mumkin.")}
				</p>
			</div>
			<div className="flex items-center gap-2">
				<Switch
					id="include-left-groups"
					checked={includeLeft}
					onCheckedChange={onIncludeLeftChange}
				/>
				<Label
					htmlFor="include-left-groups"
					className="text-sm cursor-pointer select-none"
				>
					{t('Arxivlangan kurslar')}
				</Label>
			</div>
		</header>
	);
}
