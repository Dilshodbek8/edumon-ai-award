import { Hash } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../button';
import { Popover, PopoverContent, PopoverTrigger } from '../../popover';
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from '../../tooltip';
import { useEditorContext } from '../context/editor-context';

interface InsertHeadingMarkerButtonProps {
	readOnly?: boolean;
}

/**
 * Button to insert [HEADING: X] markers for IELTS Matching Headings questions
 * Usage: Click button, select letter (A, B, C...), marker is inserted at cursor
 */
export function InsertHeadingMarkerButton({
	readOnly,
}: InsertHeadingMarkerButtonProps) {
	const { editor } = useEditorContext();
	const { t } = useTranslation();
	const [open, setOpen] = useState(false);

	if (!editor) return null;

	const handleInsertMarker = (letter: string) => {
		const { from } = editor.state.selection;

		// Insert the heading marker at cursor position
		editor
			.chain()
			.focus()
			.insertContentAt(from, {
				type: 'text',
				text: `[HEADING: ${letter}]`,
			})
			.run();

		setOpen(false);
	};

	// Generate alphabet letters A-Z
	const letters = Array.from({ length: 26 }, (_, i) =>
		String.fromCharCode(65 + i),
	);

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<TooltipProvider>
				<Tooltip>
					<TooltipTrigger asChild>
						<PopoverTrigger asChild>
							<Button
								size="icon"
								type="button"
								variant="ghost"
								aria-readonly={readOnly}
								disabled={readOnly}
								className="hover:bg-accent hover:text-accent-foreground"
								title={t('Insert Heading Marker')}
							>
								<Hash className="h-4 w-4" />
							</Button>
						</PopoverTrigger>
					</TooltipTrigger>
					<TooltipContent>
						<p className="text-xs">
							{t('Insert Heading Marker')}
							<br />
							<span className="text-muted-foreground">
								{t('Insert [HEADING: X] to mark paragraphs')}
							</span>
						</p>
					</TooltipContent>
				</Tooltip>
			</TooltipProvider>

			<PopoverContent className="w-80 p-3" align="start">
				<div className="space-y-3">
					<div>
						<h4 className="font-semibold text-sm mb-1">Insert Heading Marker</h4>
						<p className="text-xs text-muted-foreground">
							Select a letter to insert [HEADING: X] at the cursor position
						</p>
					</div>

					<div className="grid grid-cols-6 gap-1">
						{letters.map((letter) => (
							<Button
								key={letter}
								type="button"
								variant="outline"
								size="sm"
								onClick={() => handleInsertMarker(letter)}
								className="h-8 w-full text-xs font-mono hover:bg-blue-100 hover:text-blue-900 hover:border-blue-300"
							>
								{letter}
							</Button>
						))}
					</div>

					<div className="pt-2 border-t">
						<p className="text-xs text-muted-foreground">
							💡 Tip: Use consecutive letters (A, B, C...) to mark each paragraph
						</p>
					</div>
				</div>
			</PopoverContent>
		</Popover>
	);
}
