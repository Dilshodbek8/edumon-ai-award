import { Viewer, Worker } from '@react-pdf-viewer/core';
import '@react-pdf-viewer/core/lib/styles/index.css';
import {
	highlightPlugin,
	MessageIcon,
	Trigger,
	type RenderHighlightContentProps,
	type RenderHighlightsProps,
	type RenderHighlightTargetProps,
} from '@react-pdf-viewer/highlight';
import '@react-pdf-viewer/highlight/lib/styles/index.css';
import { toolbarPlugin } from '@react-pdf-viewer/toolbar';
import '@react-pdf-viewer/toolbar/lib/styles/index.css';
import { ChevronRight, Plus } from 'lucide-react';
import { Fragment, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '../button';
import { FullScreenLoader } from '../loader';
import { Textarea } from '../textarea';
import { Tooltip, TooltipContent, TooltipTrigger } from '../tooltip';
import DocumentViewerToolbar from './components/document-toolbar';
import NotesSidebar from './components/notes-sidebar';
import PdfLoading from './components/pdf-loading';
import './styles/customize-pdf-view.css';
import type { DocumentNote } from './types/note';

interface GlobalPdfViewerProps {
	fileUrl: string;
	isLoading?: boolean;
	initialPage?: number;
	containerClass?: string;
	enabledSelection?: boolean;
	onMessageSelection?: (message: string) => void;
}

export const GlobalPdfViewer: React.FC<GlobalPdfViewerProps> = ({
	fileUrl,
	isLoading,
	initialPage = 1,
	containerClass = '',
	enabledSelection = true, // Default to true for backward compatibility
	onMessageSelection,
}) => {
	const toolbarPluginInstance = toolbarPlugin();
	const [message, setMessage] = useState('');
	const noteElements: Map<number, HTMLElement> = new Map();
	const [notes, setNotes] = useState<DocumentNote[]>([]);
	const [scale, setScale] = useState<number>(1.2);
	const [searchQuery, setSearchQuery] = useState('');

	const [isSidebarOpen, setIsSidebarOpen] = useState(false);
	let noteId = notes.length;
	const { t } = useTranslation();

	const renderHighlightContent = (props: RenderHighlightContentProps) => {
		const addNote = () => {
			if (message !== '') {
				const note: DocumentNote = {
					id: ++noteId,
					content: message,
					highlightAreas: props.highlightAreas,
					quote: props.selectedText,
					pageIndex: props.selectionRegion.pageIndex,
					createdAt: new Date(),
				};
				setNotes(notes.concat([note]));
				setMessage('');
				setSearchQuery('');
				props.cancel();
			}
		};

		return (
			<div
				style={{
					left: `${props.selectionRegion.left}%`,
					top: `${props.selectionRegion.top + props.selectionRegion.height}%`,
				}}
				className="absolute flex flex-col items-start border border-gray-200 shadow-lg gap-2 bg-background p-3 rounded-lg z-[1002] w-64"
			>
				<div className="w-full">
					<Textarea
						rows={3}
						value={message}
						onChange={(e) => setMessage(e.target.value)}
						className="text-sm"
						placeholder={t("Izoh qo'shish")}
					/>
				</div>
				<div className="flex justify-end gap-2 w-full">
					<Button
						variant="outline"
						size="sm"
						onClick={props.cancel}
						className="h-8 px-3 text-xs"
					>
						{t('Bekor qilish')}
					</Button>
					<Button
						variant="default"
						size="sm"
						onClick={addNote}
						className="h-8 px-3 text-xs gap-1"
					>
						<Plus />
						{t('Saqlash')}
					</Button>
				</div>
			</div>
		);
	};

	const renderHighlightTarget = ({
		selectionRegion,
		toggle,
		selectedText,
	}: RenderHighlightTargetProps) => {
		return (
			<div
				style={{
					left: `${selectionRegion.left}%`,
					top: `${selectionRegion.top + selectionRegion.height}%`,
					transform: 'translate(0, 8px)',
				}}
				className="absolute flex items-center gap-2 bg-background dark:bg-gray-800 p-1 rounded-md shadow-sm z-[1001] border border-gray-200 dark:border-gray-700"
			>
				<div className="flex items-center gap-2 w-full">
					<Tooltip>
						<TooltipTrigger>
							<Button onClick={toggle} className="cursor-pointer" size="icon">
								<MessageIcon />
							</Button>
						</TooltipTrigger>
						<TooltipContent>{t("Eslatma qo'shish")}</TooltipContent>
					</Tooltip>

					<Tooltip>
						<TooltipTrigger>
							<Button
								variant="outline"
								onClick={() => onMessageSelection?.(selectedText)}
								size="sm"
								className="cursor-pointer"
							>
								{t("Ai yordamchidan so'rash")}
							</Button>
						</TooltipTrigger>
						<TooltipContent>{t('AI bilan suhbatlash')}</TooltipContent>
					</Tooltip>
				</div>
			</div>
		);
	};

	const renderHighlights = (props: RenderHighlightsProps) => (
		<div>
			{notes.map((note) => (
				<Fragment key={note.id}>
					{note.highlightAreas
						.filter((area) => area.pageIndex === props.pageIndex)
						.map((area, idx) => (
							<div
								key={idx}
								style={Object.assign(
									{},
									{
										background: 'yellow',
										opacity: 0.4,
									},
									props.getCssProperties(area, props.rotation),
								)}
								onClick={() => jumpToNote(note)}
								ref={(ref): void => {
									noteElements.set(note.id, ref as HTMLElement);
								}}
							/>
						))}
				</Fragment>
			))}
		</div>
	);

	const jumpToNote = (note: DocumentNote) => {
		if (noteElements.has(note.id)) {
			noteElements.get(note.id)?.scrollIntoView();
		}
	};

	const highlightPluginInstance = highlightPlugin({
		renderHighlightTarget: enabledSelection ? renderHighlightTarget : () => <></>,
		renderHighlightContent: enabledSelection
			? renderHighlightContent
			: () => <></>,
		renderHighlights: enabledSelection ? renderHighlights : () => <></>,
		trigger: enabledSelection ? Trigger.TextSelection : Trigger.None,
	});

	const { jumpToHighlightArea } = highlightPluginInstance;

	const handleDeleteNote = (id: number) => {
		setNotes(notes.filter((note) => note.id !== id));
	};

	const handleRefreshNotes = () => {
		setNotes([]);
	};

	if (isLoading) return <FullScreenLoader />;

	return (
		<div
			className={`relative h-full w-full flex flex-col bg-background overflow-hidden ${containerClass}`}
		>
			<div className="flex-1 overflow-hidden flex">
				{enabledSelection && (
					<NotesSidebar
						isSidebarOpen={isSidebarOpen}
						setIsSidebarOpen={setIsSidebarOpen}
						notes={notes}
						handleDeleteNote={handleDeleteNote}
						handleRefreshNotes={handleRefreshNotes}
						searchQuery={searchQuery}
						setSearchQuery={setSearchQuery}
						jumpToHighlightArea={jumpToHighlightArea}
					/>
				)}

				{/* Main PDF viewer area */}
				<div className="flex-1 relative overflow-hidden bg-gray-100 dark:bg-gray-800">
					{!isSidebarOpen && enabledSelection && (
						<Button
							className="absolute top-3 left-3 z-10"
							variant="secondary"
							size="icon"
							onClick={() => {
								setIsSidebarOpen(true);
								setScale(1);
							}}
						>
							<ChevronRight className="h-3 w-3" />
						</Button>
					)}

					<DocumentViewerToolbar toolbarPluginInstance={toolbarPluginInstance} />
					<Worker workerUrl="https://unpkg.com/pdfjs-dist@2.15.349/build/pdf.worker.min.js">
						<Viewer
							fileUrl={fileUrl}
							theme="dark"
							enableSmoothScroll={true}
							defaultScale={scale}
							initialPage={initialPage === 0 ? 1 : initialPage - 1}
							renderLoader={() => <PdfLoading />}
							plugins={[
								...(enabledSelection ? [highlightPluginInstance] : []),
								toolbarPluginInstance,
							]}
						/>
					</Worker>
				</div>
			</div>
		</div>
	);
};
