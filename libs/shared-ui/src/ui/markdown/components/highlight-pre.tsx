import React, { useEffect, useState } from 'react';
import { cn } from '../../../lib/utils';

interface HighlightedPreProps extends React.HTMLAttributes<HTMLDivElement> {
	children: string;
	language: string;
}

const HighlightedPre = React.memo(
	({ children, language, className, ...props }: HighlightedPreProps) => {
		const [html, setHtml] = useState<string | null>(null);
		const [error, setError] = useState<Error | null>(null);

		useEffect(() => {
			let mounted = true;
			const abortController = new AbortController();

			const highlightCode = async () => {
				try {
					const { codeToHtml } = await import('shiki');
					const code = String(children || '');

					const result = await codeToHtml(code, {
						lang: language,
						theme: 'dracula',
						transformers: [
							{
								pre(node) {
									this.addClassToHast(
										node,
										'p-4 bg-black border border-gray-800 overflow-x-auto w-full font-mono',
									);
								},
								line(node) {
									this.addClassToHast(node, 'px-4 leading-relaxed');
								},
								span(node) {
									this.addClassToHast(node, 'font-mono');
								},
								code(node) {
									this.addClassToHast(node, 'font-mono');
								},
							},
						],
						mergeWhitespaces: true,
					});

					if (mounted && !abortController.signal.aborted) {
						setHtml(result);
					}
				} catch (err) {
					if (mounted && !abortController.signal.aborted) {
						setError(err as Error);
					}
				}
			};

			highlightCode();

			return () => {
				mounted = false;
				abortController.abort();
			};
		}, [children, language]);

		if (error) {
			return (
				<pre
					className={cn(
						'bg-red-50 dark:bg-red-950/20 text-red-900 font-mono dark:text-red-100 p-4 rounded-lg border border-red-200 dark:border-red-800 w-full',
						className,
					)}
				>
					{children}
				</pre>
			);
		}

		if (!html) {
			return (
				<div className="animate-pulse">
					<div className="bg-gray-900 h-20 border w-full" />
				</div>
			);
		}

		return (
			<div
				dangerouslySetInnerHTML={{ __html: html }}
				className={cn('border overflow-hidden w-full', className)}
				{...props}
			/>
		);
	},
);

HighlightedPre.displayName = 'HighlightedPre';

export default HighlightedPre;
