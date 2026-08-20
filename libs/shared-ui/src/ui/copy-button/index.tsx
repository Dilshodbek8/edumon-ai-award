import { useClipboard } from '@esm-front/shared/hooks';
import { Check, Copy } from 'lucide-react';
import { cn } from '../../lib';

type CopyButtonProps = {
	content: string;
	copyMessage?: string;
	className?: string;
};

export function CopyButton({
	content,
	copyMessage,
	className,
}: CopyButtonProps) {
	const { isCopied, copyToClipboard } = useClipboard();

	return (
		<button
			type="button"
			onClick={() => copyToClipboard(content, copyMessage)}
			className={cn(
				'inline-flex items-center gap-1.5 px-2 py-1.5 text-xs font-medium rounded-md transition-all duration-200',
				'bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700',
				'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100',
				'border border-gray-200 dark:border-gray-700',
				'hover:shadow-sm active:scale-95',
				className,
			)}
		>
			{isCopied ? (
				<>
					<Check className="w-3 h-3 text-green-600" />
					<span className="text-green-600">{copyMessage}</span>
				</>
			) : (
				<>
					<Copy className="w-3 h-3" />
					<span>Copy</span>
				</>
			)}
		</button>
	);
}
