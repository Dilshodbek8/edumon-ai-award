import { ArrowLeft, ArrowRight, Repeat, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../../../lib/utils';
import { Button } from '../../../button';
import { Checkbox } from '../../../checkbox';
import { Input } from '../../../input';
import { Label } from '../../../label';
import { Popover, PopoverContent, PopoverTrigger } from '../../../popover';
import { Separator } from '../../../seperator';
import { useEditorContext } from '../../context/editor-context';
import type { SearchAndReplaceStorage } from '../../extensions';

interface Props {
	readOnly?: boolean;
}

export function SearchAndReplaceToolbar({ readOnly }: Props) {
	const [open, setOpen] = useState(false);
	const [replacing, setReplacing] = useState(false);
	const [searchText, setSearchText] = useState('');
	const [replaceText, setReplaceText] = useState('');
	const [checked, setChecked] = useState(false);

	const { t } = useTranslation();

	const { editor } = useEditorContext();

	if (!editor && !open) return null;

	const results = editor?.storage?.searchAndReplace
		.results as SearchAndReplaceStorage['results'];
	const selectedResult = editor?.storage?.searchAndReplace
		.selectedResult as SearchAndReplaceStorage['selectedResult'];

	const replace = () => editor?.chain().replace().run();
	const replaceAll = () => editor?.chain().replaceAll().run();
	const selectNext = () => editor?.chain().selectNextResult().run();
	const selectPrevious = () => editor?.chain().selectPreviousResult().run();

	useEffect(() => {
		editor?.chain().setSearchTerm(searchText).run();
	}, [searchText, editor]);

	useEffect(() => {
		editor?.chain().setReplaceTerm(replaceText).run();
	}, [replaceText, editor]);

	useEffect(() => {
		editor?.chain().setCaseSensitive(checked).run();
	}, [checked, editor]);

	useEffect(() => {
		if (!open) {
			setReplaceText('');
			setSearchText('');
			setReplacing(false);
		}
	}, [open]);

	return (
		<Popover open={open}>
			<PopoverTrigger asChild>
				<Button
					aria-label="Search and replace"
					variant="ghost"
					disabled={!editor || readOnly}
					size="icon"
					type="button"
					onClick={() => setOpen(!open)}
				>
					<Repeat />
				</Button>
			</PopoverTrigger>
			<PopoverContent
				align="end"
				onCloseAutoFocus={(e) => e.preventDefault()}
				onEscapeKeyDown={() => setOpen(false)}
				className="relative flex min-w-400 px-3 py-2.5"
			>
				{!replacing ? (
					<div className={cn('relative flex items-center gap-1.5')}>
						<Input
							value={searchText}
							className=" w-48"
							onChange={(e) => setSearchText(e.target.value)}
							placeholder={t('Qidirish')}
						/>
						<span className="text-gray-11 text-xs">
							{results?.length === 0 ? selectedResult : selectedResult + 1}/
							{results?.length}
						</span>
						<Button
							onClick={selectPrevious}
							size="icon"
							variant="ghost"
							className="size-7"
						>
							<ArrowLeft className="size-4" />
						</Button>
						<Button
							onClick={selectNext}
							size="icon"
							className="size-7"
							variant="ghost"
						>
							<ArrowRight className="h-4 w-4" />
						</Button>
						<Separator orientation="vertical" className="mx-0.5 h-7" />
						<Button
							onClick={() => setReplacing(true)}
							size="icon"
							className="size-7"
							variant="ghost"
						>
							<Repeat className="h-4 w-4" />
						</Button>
						<Button
							onClick={() => setOpen(false)}
							size="icon"
							className="size-7"
							variant="ghost"
						>
							<X className="h-5 w-5" />
						</Button>
					</div>
				) : (
					<div className={cn('relative w-full')}>
						<Button
							size="icon"
							className="absolute top-0 right-3 size-7 cursor-pointer"
							variant="ghost"
							onClick={() => setOpen(false)}
						>
							<X className="h-4 w-4" />
						</Button>
						<div className="flex w-full items-center gap-3">
							<Button
								size="icon"
								className="size-7 rounded-full"
								variant="ghost"
								onClick={() => {
									setReplacing(false);
								}}
							>
								<ArrowLeft className="h-4 w-4" />
							</Button>
							<h2 className="font-medium text-sm">{t('Qidirish va almashtirish')}</h2>
						</div>

						<div className="my-2 w-full">
							<div className="mb-3">
								<Label className="mb-1 text-gray-11 text-xs">{t('Qidirish')}</Label>
								<Input
									value={searchText}
									onChange={(e) => {
										setSearchText(e.target.value);
									}}
									placeholder={t('Qidirish')}
								/>
								<span className="text-gray-11 text-xs">
									{results?.length === 0 ? selectedResult : selectedResult + 1}
								</span>
								/<span className="text-gray-11 text-xs">{results?.length}</span>
							</div>
							<div className="mb-2">
								<Label className="mb-1 text-gray-11 text-xs">
									{t('Shu bilan almashtirish')}
								</Label>
								<Input
									disabled={readOnly}
									className="w-full"
									value={replaceText}
									onChange={(e) => setReplaceText(e.target.value)}
									placeholder={t('Almashtirish')}
								/>
							</div>
							<div className="mt-3 flex items-center space-x-2">
								<Checkbox
									checked={checked}
									onCheckedChange={(checked: boolean) => setChecked(checked)}
									id="match_case"
								/>
								<Label
									htmlFor="match_case"
									className="font-medium text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
								>
									{t("Katta/kichik harflarga e'tibor berish")}
								</Label>
							</div>
						</div>

						<div className="actions mt-6 flex items-center justify-between">
							<div className="flex items-center gap-2">
								<Button
									onClick={selectPrevious}
									size="icon"
									className="h-6 w-6"
									variant="secondary"
								>
									<ArrowLeft className="h-4 w-4" />
								</Button>
								<Button
									onClick={selectNext}
									size="icon"
									className="h-6 w-6"
									variant="secondary"
								>
									<ArrowRight className="h-4 w-4" />
								</Button>
							</div>

							<div className="main-actions flex items-center gap-2">
								<Button
									size="md"
									className="h-7 px-3 text-xs"
									disabled={readOnly}
									variant="secondary"
									onClick={replaceAll}
								>
									{t('Barchasini almashtirish')}
								</Button>
								<Button
									onClick={replace}
									disabled={readOnly}
									size="md"
									className="h-7 px-3 text-xs"
								>
									{t('Almashtirish')}
								</Button>
							</div>
						</div>
					</div>
				)}
			</PopoverContent>
		</Popover>
	);
}
