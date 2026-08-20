import type { ToolbarPlugin, ToolbarSlot } from '@react-pdf-viewer/toolbar';
import {
	ChevronsDown,
	ChevronsUp,
	DownloadCloud,
	Maximize2,
	ZoomInIcon,
	ZoomOutIcon,
} from 'lucide-react';
import { Button } from '../../button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '../../dropdown-menu';
import { Tooltip, TooltipContent, TooltipTrigger } from '../../tooltip';
interface Props {
	toolbarPluginInstance: ToolbarPlugin;
}

const DocumentViewerToolbar = ({ toolbarPluginInstance }: Props) => {
	const { Toolbar } = toolbarPluginInstance;
	return (
		<div className="absolute top-2 right-5 md:left-1/2 md:transform md:-translate-x-1/2 z-10 bg-background border border-gray-200 rounded-md shadow-xs p-1 dark:bg-gray-800 dark:border-gray-700 w-max">
			<Toolbar>
				{(props: ToolbarSlot) => {
					const {
						Download,
						GoToNextPage,
						GoToPreviousPage,
						NumberOfPages,
						ZoomIn,
						ZoomOut,
						CurrentPageLabel,
						EnterFullScreen,
					} = props;

					return (
						<>
							{/* Mobile dropdown (shown only on small screens) - right aligned */}
							<div className="md:hidden">
								<DropdownMenu>
									<DropdownMenuTrigger asChild>
										<Button
											variant="outline"
											size="sm"
											className="flex items-center gap-2"
										>
											<span>Tools</span>
										</Button>
									</DropdownMenuTrigger>
									<DropdownMenuContent className="w-56" align="end">
										<DropdownMenuLabel>Tools</DropdownMenuLabel>
										<DropdownMenuSeparator />
										<DropdownMenuGroup>
											<ZoomOut>
												{({ onClick }) => (
													<DropdownMenuItem onClick={onClick}>
														<ZoomOutIcon className="h-4 w-4 mr-2" />
														<span>Zoom Out</span>
													</DropdownMenuItem>
												)}
											</ZoomOut>
											<ZoomIn>
												{({ onClick }) => (
													<DropdownMenuItem onClick={onClick}>
														<ZoomInIcon className="h-4 w-4 mr-2" />
														<span>Zoom In</span>
													</DropdownMenuItem>
												)}
											</ZoomIn>
											<Download>
												{({ onClick }) => (
													<DropdownMenuItem onClick={onClick}>
														<DownloadCloud className="h-4 w-4 mr-2" />
														<span>Download</span>
													</DropdownMenuItem>
												)}
											</Download>
										</DropdownMenuGroup>
									</DropdownMenuContent>
								</DropdownMenu>
							</div>

							{/* Desktop toolbar (shown only on larger screens) - centered */}
							<div className="hidden md:flex items-center gap-1 min-w-max">
								<EnterFullScreen>
									{({ onClick }) => (
										<Tooltip>
											<TooltipTrigger asChild>
												<Button
													variant="outline"
													size="icon"
													onClick={onClick}
													className="h-10 w-10"
												>
													<Maximize2 className="h-4 w-4" />
												</Button>
											</TooltipTrigger>
											<TooltipContent>Fullscreen</TooltipContent>
										</Tooltip>
									)}
								</EnterFullScreen>

								<ZoomOut>
									{({ onClick }) => (
										<Tooltip>
											<TooltipTrigger asChild>
												<Button
													variant="outline"
													size="icon"
													onClick={onClick}
													className="h-10 w-10"
												>
													<ZoomOutIcon className="h-4 w-4" />
												</Button>
											</TooltipTrigger>
											<TooltipContent>Zoom Out</TooltipContent>
										</Tooltip>
									)}
								</ZoomOut>

								<ZoomIn>
									{({ onClick }) => (
										<Tooltip>
											<TooltipTrigger asChild>
												<Button
													variant="outline"
													size="icon"
													onClick={onClick}
													className="h-10 w-10"
												>
													<ZoomInIcon className="h-4 w-4" />
												</Button>
											</TooltipTrigger>
											<TooltipContent>Zoom In</TooltipContent>
										</Tooltip>
									)}
								</ZoomIn>

								<GoToPreviousPage>
									{({ onClick }) => (
										<Tooltip>
											<TooltipTrigger asChild>
												<Button
													variant="outline"
													size="icon"
													onClick={onClick}
													className="h-10 w-10"
												>
													<ChevronsUp className="h-4 w-4" />
												</Button>
											</TooltipTrigger>
											<TooltipContent>Previous Page</TooltipContent>
										</Tooltip>
									)}
								</GoToPreviousPage>

								<Button variant="outline" className="h-10 px-3 text-sm font-medium">
									<CurrentPageLabel /> / <NumberOfPages />
								</Button>

								<GoToNextPage>
									{({ onClick }) => (
										<Tooltip>
											<TooltipTrigger asChild>
												<Button
													variant="outline"
													size="icon"
													onClick={onClick}
													className="h-10 w-10"
												>
													<ChevronsDown className="h-4 w-4" />
												</Button>
											</TooltipTrigger>
											<TooltipContent>Next Page</TooltipContent>
										</Tooltip>
									)}
								</GoToNextPage>

								<Download>
									{({ onClick }) => (
										<Tooltip>
											<TooltipTrigger asChild>
												<Button
													variant="outline"
													size="icon"
													onClick={onClick}
													className="h-10 w-10"
												>
													<DownloadCloud className="h-4 w-4" />
												</Button>
											</TooltipTrigger>
											<TooltipContent>Download</TooltipContent>
										</Tooltip>
									)}
								</Download>
							</div>
						</>
					);
				}}
			</Toolbar>
		</div>
	);
};

export default DocumentViewerToolbar;
