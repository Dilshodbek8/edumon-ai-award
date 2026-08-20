import { Code2, Terminal } from 'lucide-react';
import { isValidElement, Suspense, useMemo } from 'react';
import { cn } from '../../../lib/utils';
import { CopyButton } from '../../copy-button';
import HighlightedPre from './highlight-pre';

interface CodeBlockProps extends React.HTMLAttributes<HTMLDivElement> {
	children: React.ReactNode;
	className?: string;
	language: string;
}

const CodeBlock = ({
	children,
	className,
	language = 'text',
	...restProps
}: CodeBlockProps) => {
	const code = useMemo(() => {
		if (typeof children === 'string') return children;
		if (isValidElement(children)) {
			return children.props?.children?.toString() || '';
		}
		return children?.toString() || '';
	}, [children]);

	const getLanguageIcon = (lang: string) => {
		switch (lang.toLowerCase()) {
			case 'bash':
			case 'sh':
			case 'shell':
				return <Terminal className="w-4 h-4" />;
			default:
				return <Code2 className="w-4 h-4" />;
		}
	};

	const getLanguageColor = (lang: string) => {
		switch (lang.toLowerCase()) {
			case 'javascript':
			case 'js':
				return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300';
			case 'typescript':
			case 'ts':
				return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300';
			case 'python':
			case 'py':
				return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300';
			case 'bash':
			case 'sh':
			case 'shell':
				return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300';
			case 'json':
				return 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-300';
			default:
				return 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400';
		}
	};

	return (
		<div className="group/code relative my-6 overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-sm hover:shadow-md transition-all duration-200 w-full break-words break-after-all">
			{/* Header */}
			<div className="flex items-center justify-between px-4 py-3 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700 w-full">
				<div className="flex items-center gap-2">
					<div className="flex gap-1.5">
						<div className="w-3 h-3 rounded-full bg-red-400" />
						<div className="w-3 h-3 rounded-full bg-yellow-400" />
						<div className="w-3 h-3 rounded-full bg-green-400" />
					</div>
					{language && language !== 'text' && (
						<div
							className={cn(
								'flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium',
								getLanguageColor(language),
							)}
						>
							{getLanguageIcon(language)}
							{language}
						</div>
					)}
				</div>
				<CopyButton
					content={code}
					copyMessage="Copied!"
					className="opacity-0 group-hover/code:opacity-100 transition-opacity duration-200"
				/>
			</div>

			{/* Code Content */}
			<div className="overflow-x-auto w-full">
				<Suspense
					fallback={
						<div className="p-4 animate-pulse">
							<div className="space-y-2">
								<div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
								<div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
								<div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-5/6" />
							</div>
						</div>
					}
				>
					<HighlightedPre className="text-sm" language={language} {...restProps}>
						{code}
					</HighlightedPre>
				</Suspense>
			</div>
		</div>
	);
};

export default CodeBlock;
