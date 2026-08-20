import { AlertCircle } from 'lucide-react';
import React from 'react';
import { useTranslation } from 'react-i18next';

interface Props {
	date: string;
	emphasisText?: string;
	feedBack?: string;
}

export function EmptyChartMessage({
	date,
	emphasisText,
	feedBack = 'Change the date for more results',
}: Props) {
	const { t } = useTranslation();

	// Function to render feedback with optional highlighting
	const renderFeedback = () => {
		if (!emphasisText) return t(feedBack);

		const translatedFeedback = t(feedBack);
		const parts = translatedFeedback.split(emphasisText);

		return (
			<>
				{parts.map((part, index) => (
					<React.Fragment key={`feedback-part-${index}`}>
						{part}
						{index < parts.length - 1 && (
							<span key={`emphasis-${index}`} className="font-medium">
								{emphasisText}
							</span>
						)}
					</React.Fragment>
				))}
			</>
		);
	};

	return (
		<div className="flex h-full min-h-64 items-center justify-center">
			<div className="text-center">
				<AlertCircle className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-600" />
				<h3 className="mt-2 font-medium lg:text-base text-sm text-gray-900 dark:text-gray-300">
					{t("Oxirgi marta sizdan hech qanday ma'lumot topilmadi")}
					<span className="mx-2 font-medium text-primary text-sm">{date}</span>
				</h3>
				<p className="mt-1 text-gray-500 text-sm">{renderFeedback()}</p>
			</div>
		</div>
	);
}
