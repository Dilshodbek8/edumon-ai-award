import { useTranslationHook } from '@esm-front/shared/hooks';
import {
	Button,
	ButtonGroup,
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '@esm-front/shared-ui';
import type { DocsContent } from '@esm-front/shared/types';
import {
	ChevronDown,
	Copy,
	Download,
	ExternalLink,
	MoreHorizontal,
	Printer,
	Share,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';

interface DocumentationActionsDropdownProps {
	content: DocsContent;
	onCopy?: () => void;
	onShare?: () => void;
}

export default function DocumentationActionsDropdown({
	content,
	onCopy,
	onShare,
}: DocumentationActionsDropdownProps) {
	const { t } = useTranslation();
	const { translate } = useTranslationHook();

	const convertToMarkdown = (html: string): string => {
		return html
			.replace(/<h1[^>]*>(.*?)<\/h1>/gi, '# $1\n\n')
			.replace(/<h2[^>]*>(.*?)<\/h2>/gi, '## $1\n\n')
			.replace(/<h3[^>]*>(.*?)<\/h3>/gi, '### $1\n\n')
			.replace(/<p[^>]*>(.*?)<\/p>/gi, '$1\n\n')
			.replace(/<strong[^>]*>(.*?)<\/strong>/gi, '**$1**')
			.replace(/<em[^>]*>(.*?)<\/em>/gi, '*$1*')
			.replace(/<code[^>]*>(.*?)<\/code>/gi, '`$1`')
			.replace(/<[^>]*>/g, '')
			.replace(/\n{3,}/g, '\n\n')
			.trim();
	};

	const convertToPlainText = (html: string): string => {
		return html.replace(/<[^>]*>/g, '');
	};

	const handleCopyThisPage = async () => {
		try {
			const markdownContent = `# ${translate(content, 'title')}\n\n${convertToMarkdown(translate(content, 'content'))}`;

			await navigator.clipboard.writeText(markdownContent);
			toast.success(t('Sahifa mazmuni Markdown sifatida nusxalandi!'));
			onCopy?.();
		} catch (error) {
			const textArea = document.createElement('textarea');
			textArea.value = `# ${translate(content, 'title')}\n\n${convertToMarkdown(translate(content, 'content'))}`;
			document.body.appendChild(textArea);
			textArea.select();
			document.execCommand('copy');
			document.body.removeChild(textArea);
			toast.success(t('Sahifa mazmuni Markdown sifatida nusxalandi!'));
			onCopy?.();
		}
	};

	const handleViewAsMarkdown = () => {
		const markdownContent = `# ${translate(content, 'title')}\n\n${convertToMarkdown(translate(content, 'content'))}`;

		const newWindow = window.open();
		if (newWindow) {
			newWindow.document.write(`
				<!DOCTYPE html>
				<html>
				<head>
					<title>${translate(content, 'title')} - Markdown</title>
					<style>
						.container { max-width: 1500px; margin: 0 auto; }
						pre { word-break: break-all;}
					</style>
				</head>
				<body>
					<div class="container">
						<pre>${markdownContent}</pre>
					</div>
				</body>
				</html>
			`);
			newWindow.document.close();
		}
	};

	const handleOpenInChatGPT = async () => {
		const pageContent = `Title: ${translate(content, 'title')}\nContent: ${convertToPlainText(translate(content, 'content'))}`;

		try {
			await navigator.clipboard.writeText(pageContent);
			toast.success(
				t('Kontent buferga nusxalandi! Endi ChatGPT-ga joylashtirishingiz mumkin.'),
			);
			window.open('https://chat.openai.com/', '_blank');
		} catch (error) {
			toast.error(t('Kontentni buferga nusxalab bo`lmadi.'));
		}
	};

	const handleDownloadMarkdown = () => {
		const markdownContent = `# ${translate(content, 'title')}\n\n${convertToMarkdown(translate(content, 'content'))}`;
		const blob = new Blob([markdownContent], { type: 'text/markdown' });
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = `${translate(content, 'title').toLowerCase().replace(/\s+/g, '-')}.md`;
		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);
		URL.revokeObjectURL(url);
		toast.success(t('Markdown fayli yuklab olindi!'));
	};

	const handlePrint = () => {
		const printContent = `
			<!DOCTYPE html>
			<html>
			<head>
				<title>${translate(content, 'title')}</title>
				<style>
					body { font-family: Arial, sans-serif; padding: 40px; line-height: 1.6; }
					h1 { color: #333; border-bottom: 2px solid #333; padding-bottom: 10px; }
					.content { margin-top: 20px; }
				</style>
			</head>
			<body>
				<h1>${translate(content, 'title')}</h1>
				<div class="content">${translate(content, 'content')}</div>
			</body>
			</html>
		`;

		const printWindow = window.open('', '_blank');
		if (printWindow) {
			printWindow.document.write(printContent);
			printWindow.document.close();
			printWindow.focus();
			printWindow.print();
			printWindow.close();
		}
	};

	const handleShare = async () => {
		if (navigator.share) {
			try {
				await navigator.share({
					title: translate(content, 'title'),
					text: `${convertToPlainText(translate(content, 'content')).substring(0, 100)}...`,
					url: window.location.href,
				});
				onShare?.();
			} catch (error) {}
		} else {
			try {
				await navigator.clipboard.writeText(window.location.href);
				toast.success(t('Havola buferga nusxalandi!'));
				onShare?.();
			} catch (error) {
				toast.error(t('Havolani buferga nusxalab bo`lmadi.'));
			}
		}
	};

	return (
		<ButtonGroup>
			{/* The label is for the room to show it; on a phone the dropdown beside
			    it carries the same action as its first item. */}
			<Button
				onClick={handleCopyThisPage}
				size="sm"
				variant="outline"
				className="hidden rounded-sm sm:inline-flex"
			>
				{t('Sahifani nusxalash')}
			</Button>
			<DropdownMenu>
				<DropdownMenuTrigger asChild>
					<Button
						variant="outline"
						size="icon"
						className="gap-2 rounded-sm bg-transparent"
						aria-label={t('Sahifa amallari')}
					>
						<MoreHorizontal className="h-4 w-4 opacity-60 sm:hidden" />
						<ChevronDown className="hidden h-4 w-4 opacity-50 sm:block" />
					</Button>
				</DropdownMenuTrigger>
				<DropdownMenuContent align="end" className="w-72">
					<DropdownMenuItem
						onClick={handleCopyThisPage}
						className="py-3 cursor-pointer"
					>
						<div className="flex items-start gap-3 w-full">
							<Copy className="h-5 w-5 mt-0.5 text-muted-foreground" />
							<div className="flex flex-col gap-0.5 flex-1">
								<span className="font-medium text-sm">{t('Sahifani nusxalash')}</span>
								<span className="text-xs text-muted-foreground leading-relaxed">
									{t('Sahifani LLMlar uchun Markdown sifatida nusxalash')}
								</span>
							</div>
						</div>
					</DropdownMenuItem>

					<DropdownMenuItem
						onClick={handleViewAsMarkdown}
						className="py-3 cursor-pointer"
					>
						<div className="flex items-start gap-3 w-full">
							<picture>
								<source srcSet="/icons/markdown.svg" type="image/svg+xml" />
								<img
									className="w-5 h-6"
									src="/icons/markdown.svg"
									alt="markdown icon"
									loading="lazy"
								/>
							</picture>
							<div className="flex flex-col gap-0.5 flex-1">
								<div className="flex items-center gap-1.5">
									<span className="font-medium text-sm">
										{t('Markdown sifatida ko`rish')}
									</span>
									<ExternalLink className="h-3 w-3 text-muted-foreground" />
								</div>
								<span className="text-xs text-muted-foreground leading-relaxed">
									{t('Ushbu sahifani oddiy matn sifatida ko`rish')}
								</span>
							</div>
						</div>
					</DropdownMenuItem>

					<DropdownMenuItem
						onClick={handleDownloadMarkdown}
						className="py-3 cursor-pointer"
					>
						<div className="flex items-start gap-3 w-full">
							<Download className="h-5 w-5 mt-0.5 text-muted-foreground" />
							<div className="flex flex-col gap-0.5 flex-1">
								<span className="font-medium text-sm">
									{t('Markdown yuklab olish')}
								</span>
								<span className="text-xs text-muted-foreground leading-relaxed">
									{t('.md fayl sifatida yuklab olish')}
								</span>
							</div>
						</div>
					</DropdownMenuItem>

					<DropdownMenuItem
						onClick={handleOpenInChatGPT}
						className="py-3 cursor-pointer"
					>
						<div className="flex items-start gap-3 w-full">
							<picture>
								<source src="/icons/chatgpt.svg" type="image/svg" />
								<img className="w-5 h-6" src="/icons/chatgpt.svg" alt="chatgpt-svg" />
							</picture>
							<div className="flex flex-col gap-0.5 flex-1">
								<div className="flex items-center gap-1.5">
									<span className="font-medium text-sm">{t('ChatGPT-da ochish')}</span>
									<ExternalLink className="h-3 w-3 text-muted-foreground" />
								</div>
								<span className="text-xs text-muted-foreground leading-relaxed">
									{t('Ushbu sahifa haqida savol bering')}
								</span>
							</div>
						</div>
					</DropdownMenuItem>

					<DropdownMenuItem onClick={handleShare} className="py-3 cursor-pointer">
						<div className="flex items-start gap-3 w-full">
							<Share className="h-5 w-5 mt-0.5 text-muted-foreground" />
							<div className="flex flex-col gap-0.5 flex-1">
								<span className="font-medium text-sm">{t('Ulashish')}</span>
								<span className="text-xs text-muted-foreground leading-relaxed">
									{t('Ushbu sahifani boshqalar bilan ulashish')}
								</span>
							</div>
						</div>
					</DropdownMenuItem>

					<DropdownMenuItem onClick={handlePrint} className="py-3 cursor-pointer">
						<div className="flex items-start gap-3 w-full">
							<Printer className="h-5 w-5 mt-0.5 text-muted-foreground" />
							<div className="flex flex-col gap-0.5 flex-1">
								<span className="font-medium text-sm">{t('Chop etish')}</span>
								<span className="text-xs text-muted-foreground leading-relaxed">
									{t('Ushbu sahifani chop etish')}
								</span>
							</div>
						</div>
					</DropdownMenuItem>
				</DropdownMenuContent>
			</DropdownMenu>
		</ButtonGroup>
	);
}
