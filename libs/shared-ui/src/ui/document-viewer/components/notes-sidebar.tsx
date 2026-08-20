import type { HighlightArea } from '@react-pdf-viewer/highlight';
import {
	Bookmark,
	ChevronLeft,
	FileText,
	RefreshCcw,
	Search,
	Trash,
} from 'lucide-react';
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge } from '../../badge';
import { Button } from '../../button';
import { Input } from '../../input';
import type { DocumentNote } from '../types/note';

interface Props {
	isSidebarOpen: boolean;
	setIsSidebarOpen: (open: boolean) => void;
	notes: DocumentNote[];
	handleDeleteNote: (id: number) => void;
	handleRefreshNotes: () => void;
	searchQuery: string;
	setSearchQuery: (query: string) => void;
	jumpToHighlightArea: (area: HighlightArea) => void;
}

const NotesSidebar: React.FC<Props> = React.memo(
	({
		isSidebarOpen,
		setIsSidebarOpen,
		notes,
		handleDeleteNote,
		handleRefreshNotes,
		searchQuery,
		setSearchQuery,
		jumpToHighlightArea,
	}) => {
		const { t } = useTranslation();

		const filteredNotes = useMemo(() => {
			if (!searchQuery) return notes;
			return notes.filter(
				(note) =>
					note.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
					note.quote.toLowerCase().includes(searchQuery.toLowerCase()),
			);
		}, [notes, searchQuery]);

		return (
			<div
				className={`h-full bg-background border-r transition-all overflow-x-hidden no-scrollbar duration-300 overflow-y-auto ${
					isSidebarOpen ? 'w-80' : 'w-0 border-r-0'
				}`}
			>
				<div className="h-full flex flex-col">
					{/* Header */}
					<div className="p-3 border-b sticky top-0 bg-background z-10">
						<div className="flex justify-between items-center mb-3">
							<div className="flex items-center gap-2">
								<Bookmark className="h-4 w-4 text-blue-600" />
								<h2 className="text-sm font-semibold text-gray-800 dark:text-gray-200">
									{t('Eslatmalar')}
								</h2>
								<span className="ml-auto text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full dark:bg-gray-700 dark:text-gray-200 w-5 h-5 flex items-center justify-center">
									{notes.length}
								</span>
							</div>
							<div className="flex gap-1">
								{notes?.length > 0 && (
									<Button
										variant="ghost"
										size="icon"
										onClick={handleRefreshNotes}
										className="text-gray-500 hover:bg-gray-100 w-8 h-8 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
										title={t('Refresh notes')}
									>
										<RefreshCcw className="h-3.5 w-3.5" />
									</Button>
								)}
								<Button
									variant="ghost"
									size="icon"
									onClick={() => setIsSidebarOpen(false)}
									className="w-8 h-8 text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
									title={t('Close sidebar')}
								>
									<ChevronLeft className="h-4 w-4" />
								</Button>
							</div>
						</div>

						{/* Search bar */}
						{notes.length > 0 && (
							<div className="relative">
								<Input
									type="search"
									placeholder={t('Search notes...')}
									className="w-full pl-8"
									value={searchQuery}
									onChange={(e) => setSearchQuery(e.target.value)}
								/>
								<Search className="absolute left-2.5 top-2.5 h-4 w-4" />
							</div>
						)}
					</div>

					{/* Notes list */}
					{filteredNotes.length === 0 ? (
						<div className="flex-1 flex flex-col items-center justify-center text-center p-4">
							{searchQuery ? (
								<>
									<FileText className="h-8 w-8 text-gray-300 mb-2 dark:text-gray-400" />
									<p className="text-xs text-gray-500">
										{t('No notes found matching your search')}
									</p>
									<Button
										variant="ghost"
										size="sm"
										className="mt-2 text-xs"
										onClick={() => setSearchQuery('')}
									>
										{t('Qidiruvni tozalash')}
									</Button>
								</>
							) : (
								<>
									<FileText className="h-8 w-8 text-gray-300 mb-2 dark:text-gray-400" />
									<p className="text-xs text-gray-500">{t('Eslatmalar mavjud emas')}</p>
									<p className="text-xs text-gray-400 mt-1">
										{t("Matnni belgilab eslatma qo'shingiz mumkun")}
									</p>
								</>
							)}
						</div>
					) : (
						<div className="flex-1 overflow-y-auto">
							<div className="divide-y">
								{filteredNotes.map((note) => (
									<div
										key={note.id}
										onClick={() => jumpToHighlightArea(note.highlightAreas[0])}
										className="p-3 hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer transition-colors"
									>
										<div className="flex justify-between items-start gap-2">
											<div className="flex-1 min-w-0 space-y-4">
												<div className="flex items-center gap-2 mb-1">
													<Badge variant="outline" className="text-xs">
														{t('Page')} {note.pageIndex + 1}
													</Badge>
													<span className="text-xs text-muted-foreground">
														{new Date(note.createdAt).toLocaleString()}
													</span>
												</div>

												<blockquote className="text-sm text-gray-700 mb-2 px-2 py-1 bg-gray-50 rounded border-l-2 border-blue-200 dark:bg-gray-700 dark:border-blue-600 dark:text-gray-200 break-words">
													{note.quote}
												</blockquote>

												<p className="text-sm text-gray-800 dark:text-gray-200 break-words">
													{note.content}
												</p>
											</div>

											<Button
												variant="ghost"
												size="icon"
												className="flex-shrink-0 text-red-500 hover:bg-destructive/10 hover:text-destructive dark:text-red-400 dark:hover:text-red-300"
												onClick={(e) => {
													e.stopPropagation();
													handleDeleteNote(note.id);
												}}
												title={t('Delete note')}
											>
												<Trash className="h-4 w-4" />
											</Button>
										</div>
									</div>
								))}
							</div>
						</div>
					)}
				</div>
			</div>
		);
	},
);

export default NotesSidebar;
