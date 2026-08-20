import { Card, CardHeader, CardTitle } from '@esm-front/shared-ui';
import { Loader } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface LoadingStateProps {
	title: string;
	subtitle?: string;
}

export const LoadingState = ({ title, subtitle }: LoadingStateProps) => {
	const { t } = useTranslation();
	return (
		<Card className="relative h-500 min-h-96 w-full overflow-hidden m-2">
			<div className="absolute inset-0 z-10 flex items-center justify-center bg-background/50 backdrop-blur-md">
				<div className="flex flex-col items-center space-y-2">
					<Loader className="animate-spin text-primary" />
					<span className="text-muted-foreground">{t('Yuklanmoqda...')}</span>
				</div>
			</div>
			<CardHeader className="flex flex-col items-start space-y-2 pb-6 opacity-50">
				<div className="flex w-full items-center justify-between">
					<CardTitle className="font-medium text-base">
						{title}
						{subtitle && (
							<span className="mx-1 font-normal text-muted-foreground">
								( {subtitle} )
							</span>
						)}
					</CardTitle>
				</div>
			</CardHeader>
		</Card>
	);
};
