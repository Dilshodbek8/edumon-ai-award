import { Minus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../button';
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from '../../tooltip';
import { useEditorContext } from '../context/editor-context';

interface ConvertToBlankButtonProps {
	readOnly?: boolean;
}

/**
 * Button to convert selected text to blank (______) for IELTS completion questions
 * Usage: Select text, click button, text becomes ______
 */
export function ConvertToBlankButton({ readOnly }: ConvertToBlankButtonProps) {
	const { editor } = useEditorContext();
	const { t } = useTranslation();

	if (!editor) return null;

	const handleConvertToBlank = () => {
		const { from, to, empty } = editor.state.selection;

		if (empty) {
			// If no text is selected, insert blank at cursor position
			editor
				.chain()
				.focus()
				.insertContentAt(from, {
					type: 'text',
					text: '______',
				})
				.run();
		} else {
			// If text is selected, replace it with blank
			// Get the selected text for potential future use (e.g., showing hints)
			// const selectedText = editor.state.doc.textBetween(from, to, ' ');

			editor
				.chain()
				.focus()
				.deleteRange({ from, to })
				.insertContentAt(from, {
					type: 'text',
					text: '______',
				})
				.run();
		}
	};

	return (
		<TooltipProvider>
			<Tooltip>
				<TooltipTrigger asChild>
					<Button
						onClick={handleConvertToBlank}
						size="icon"
						type="button"
						variant="ghost"
						aria-readonly={readOnly}
						disabled={readOnly}
						className="hover:bg-accent hover:text-accent-foreground"
						title={t("Bo'sh joy qo'shish")}
					>
						<Minus className="h-4 w-4" strokeWidth={3} />
					</Button>
				</TooltipTrigger>
				<TooltipContent>
					<p className="text-xs">
						{t("Bo'sh joy qo'shish (______)")}
						<br />
						<span className="text-muted-foreground">
							{t("Bosing yoki tanlangan matnni bo'sh joy bilan almashtiring")}
						</span>
					</p>
				</TooltipContent>
			</Tooltip>
		</TooltipProvider>
	);
}
