import { AlertTriangle, CheckCircle, Info, XCircle } from 'lucide-react';
import { cn } from '../../../lib/utils';

export const CodeBlockAlert = ({
	type,
	children,
}: {
	type: 'info' | 'warning' | 'error' | 'success';
	children: React.ReactNode;
}) => {
	const config = {
		info: {
			icon: Info,
			className:
				'bg-blue-50 border-blue-200 text-blue-900 dark:bg-blue-950/20 dark:border-blue-800 dark:text-blue-100',
			iconClassName: 'text-blue-600 dark:text-blue-400',
		},
		warning: {
			icon: AlertTriangle,
			className:
				'bg-yellow-50 border-yellow-200 text-yellow-900 dark:bg-yellow-950/20 dark:border-yellow-800 dark:text-yellow-100',
			iconClassName: 'text-yellow-600 dark:text-yellow-400',
		},
		error: {
			icon: XCircle,
			className:
				'bg-red-50 border-red-200 text-red-900 dark:bg-red-950/20 dark:border-red-800 dark:text-red-100',
			iconClassName: 'text-red-600 dark:text-red-400',
		},
		success: {
			icon: CheckCircle,
			className:
				'bg-green-50 border-green-200 text-green-900 dark:bg-green-950/20 dark:border-green-800 dark:text-green-100',
			iconClassName: 'text-green-600 dark:text-green-400',
		},
	};

	const { icon: Icon, className, iconClassName } = config[type];

	return (
		<div className={cn('flex gap-3 p-4 my-4 rounded-lg border', className)}>
			<Icon className={cn('w-5 h-5 mt-0.5 flex-shrink-0', iconClassName)} />
			<div className="flex-1">{children}</div>
		</div>
	);
};
