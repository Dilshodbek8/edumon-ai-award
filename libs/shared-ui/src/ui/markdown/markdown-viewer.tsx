import { useMemo } from 'react';
import Markdown, { type Components } from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';
import { cn } from '../../lib';
import { CodeBlockAlert } from './components/code-block-alert';
import CodeBlock from './components/mark-down-code-block';

interface Props {
	children: string | string[];
	className?: string;
}

export function MarkdownRenderer({ children, className }: Props) {
	const content = useMemo(() => {
		if (!children) return '';
		return Array.isArray(children) ? children.join('\n') : String(children);
	}, [children]);

	return (
		<div
			className={cn('prose prose-neutral dark:prose-invert max-w-max', className)}
		>
			<Markdown
				remarkPlugins={[remarkGfm]}
				rehypePlugins={[rehypeRaw]}
				components={ENHANCED_COMPONENTS}
				skipHtml={false}
			>
				{content}
			</Markdown>
		</div>
	);
}

const ENHANCED_COMPONENTS: Components = {
	h1: ({ children, ...props }) => (
		<h1
			className="xl:text-2xl lg:text-xl md:text-xl text-lg font-bold mt-8 mb-6 text-gray-900 dark:text-gray-100 border-b border-gray-200 dark:border-gray-700 pb-3"
			{...props}
		>
			{children}
		</h1>
	),
	h2: ({ children, ...props }) => (
		<h2
			className="xl:text-xl lg:text-lg md:text-base text-sm font-semibold mt-8 mb-4 text-gray-900 dark:text-gray-100 border-b border-gray-200 dark:border-gray-700 pb-2"
			{...props}
		>
			{children}
		</h2>
	),
	h3: ({ children, ...props }) => (
		<h3
			className="xl:text-xl lg:text-lg md:text-base text-sm font-semibold mt-1 mb-3 text-gray-900 dark:text-gray-100"
			{...props}
		>
			{children}
		</h3>
	),
	h4: ({ children, ...props }) => (
		<h4
			className="xl:text-lg lg:text-base md:text-sm text-xs font-medium mt-0.5 mb-2 text-gray-900 dark:text-gray-100"
			{...props}
		>
			{children}
		</h4>
	),
	h5: ({ children, ...props }) => (
		<h5
			className="text-base font-medium mt-4 mb-2 text-gray-900 dark:text-gray-100"
			{...props}
		>
			{children}
		</h5>
	),
	h6: ({ children, ...props }) => (
		<h6 className="text-sm font-medium mt-1 mb-2 dark:text-gray-300" {...props}>
			{children}
		</h6>
	),
	p: ({ children, ...props }) => (
		<p className="mb-1 leading-5 text-sm dark:text-gray-300" {...props}>
			{children}
		</p>
	),
	strong: ({ children, ...props }) => (
		<strong className="font-semibold text-gray-900 dark:text-gray-100" {...props}>
			{children}
		</strong>
	),
	em: ({ children, ...props }) => (
		<em className="italic text-gray-800 dark:text-gray-200" {...props}>
			{children}
		</em>
	),
	a: ({ children, href, ...props }) => (
		<a
			href={href}
			className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 underline underline-offset-2 decoration-blue-400 hover:decoration-blue-600 transition-colors duration-200"
			{...props}
		>
			{children}
		</a>
	),
	blockquote: ({ children, ...props }) => (
		<blockquote
			className="my-6 border-l-4 border-blue-500 bg-blue-50 dark:bg-blue-950/20 pl-6 pr-4 py-4 italic text-blue-900 dark:text-blue-100 rounded-r-lg"
			{...props}
		>
			{children}
		</blockquote>
	),
	code: ({ children, className, node, ...rest }) => {
		const match = /language-(\w+)/.exec(className || '');
		const inline = !node?.position?.start.line || !node?.position?.end.line;

		if (inline) {
			return (
				<code
					className="bg-gray-100 dark:bg-gray-800 text-gray-800 w-full dark:text-gray-200 px-2 py-1 rounded-md font-mono text-sm border border-gray-200 dark:border-gray-700"
					{...rest}
				>
					{children}
				</code>
			);
		}

		const language = match?.[1] || 'text';
		const codeContent = String(children).replace(/\n$/, '');

		return (
			<CodeBlock className={className} language={language} {...rest}>
				{codeContent}
			</CodeBlock>
		);
	},
	pre: ({ children }) => children,
	ol: ({ children, ...props }) => (
		<ol
			className="list-none list-inside space-y-2 mb-4 dark:text-gray-300 pl-4"
			{...props}
		>
			{children}
		</ol>
	),
	ul: ({ children, ...props }) => (
		<ul
			className="list-disc list-inside space-y-2 mb-4 dark:text-gray-300 pl-4"
			{...props}
		>
			{children}
		</ul>
	),
	li: ({ children, ...props }) => (
		<li className="leading-7" {...props}>
			{children}
		</li>
	),
	table: ({ children, ...props }) => (
		<div className="my-6 overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
			<table
				className="w-full border-collapse bg-white dark:bg-gray-900"
				{...props}
			>
				{children}
			</table>
		</div>
	),
	thead: ({ children, ...props }) => (
		<thead className="bg-gray-50 dark:bg-gray-800" {...props}>
			{children}
		</thead>
	),
	th: ({ children, ...props }) => (
		<th
			className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider border-b border-gray-200 dark:border-gray-700"
			{...props}
		>
			{children}
		</th>
	),
	td: ({ children, ...props }) => (
		<td
			className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100 border-b border-gray-200 dark:border-gray-700"
			{...props}
		>
			{children}
		</td>
	),
	tr: ({ children, ...props }) => (
		<tr
			className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors duration-150"
			{...props}
		>
			{children}
		</tr>
	),
	hr: ({ ...props }) => (
		<hr
			className="my-8 border-0 h-px bg-gradient-to-r from-transparent via-gray-300 dark:via-gray-600 to-transparent"
			{...props}
		/>
	),
	img: ({ src, alt, ...props }) => (
		<div className="my-6">
			<img
				src={src}
				alt={alt || `Image: ${src?.split('/').pop() || 'unknown'}`}
				aria-label={
					alt ? undefined : `Image: ${src?.split('/').pop() || 'unknown'}`
				}
				loading="lazy"
				className="rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm max-w-full h-auto hover:shadow-md transition-shadow duration-200"
				{...props}
			/>

			{alt && (
				<p className="text-sm text-gray-500 dark:text-gray-400 text-center mt-0.5 italic">
					{alt}
				</p>
			)}
		</div>
	),
	div: ({ node, className, children, ...props }) => {
		if (className?.includes('callout')) {
			const type = className.includes('warning')
				? 'warning'
				: className.includes('error')
					? 'error'
					: className.includes('success')
						? 'success'
						: 'info';
			return <CodeBlockAlert type={type}>{children}</CodeBlockAlert>;
		}
		return (
			<div className={cn(className, 'prose')} {...props}>
				{children}
			</div>
		);
	},
};
