import type { Editor } from '@tiptap/core';
import { useEditorState } from '@tiptap/react';
import { Type } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '../../select';
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from '../../tooltip';
import { useEditorContext } from '../context/editor-context';

const FONT_SIZES = [
	{ label: '12px', value: '12px' },
	{ label: '14px', value: '14px' },
	{ label: '16px', value: '16px' },
	{ label: '18px', value: '18px' },
	{ label: '20px', value: '20px' },
	{ label: '24px', value: '24px' },
	{ label: '28px', value: '28px' },
	{ label: '32px', value: '32px' },
	{ label: '36px', value: '36px' },
	{ label: '48px', value: '48px' },
	{ label: '64px', value: '64px' },
];

interface FontSizeSelectorProps {
	readOnly?: boolean;
}

const FontSizeSelector: React.FC<FontSizeSelectorProps> = ({ readOnly }) => {
	const { editor } = useEditorContext();
	const { t } = useTranslation();

	if (!editor) return null;

	const editorState = useEditorState({
		editor,
		selector: ({ editor: editorInstance }: { editor: Editor }) => {
			const { fontSize } = editorInstance.getAttributes('textStyle');
			return fontSize || '';
		},
	});

	const handleFontSizeChange = (size: string) => {
		if (size === 'default') {
			editor.chain().focus().unsetFontSize().run();
		} else {
			editor.chain().focus().setFontSize(size).run();
		}
	};

	if (readOnly) return null;

	return (
		<TooltipProvider>
			<Tooltip>
				<TooltipTrigger asChild>
					<div>
						<Select
							value={editorState || 'default'}
							onValueChange={handleFontSizeChange}
							disabled={readOnly}
						>
							<SelectTrigger className="h-8 w-max border-none text-xs font-normal">
								<Type className="mr-1 h-3 w-3" />
								<SelectValue placeholder={t('Shrift')} />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="default">{t('Standart')}</SelectItem>
								{FONT_SIZES.map((size) => (
									<SelectItem key={size.value} value={size.value}>
										{size.label}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
				</TooltipTrigger>
				<TooltipContent>
					<p className="text-xs">{t("Shrift o'lchamini o'zgartirish")}</p>
				</TooltipContent>
			</Tooltip>
		</TooltipProvider>
	);
};

export default FontSizeSelector;
