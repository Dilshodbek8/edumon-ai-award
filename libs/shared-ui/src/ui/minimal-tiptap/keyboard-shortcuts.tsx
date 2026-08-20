import { Keyboard } from 'lucide-react';
import * as React from 'react';
import { Button } from '../button';
import { Input } from '../input';
import { Kbd } from '../kbd.tsx';
import { Popover, PopoverContent, PopoverTrigger } from '../popover';
import { ScrollArea } from '../scroll-area';
import shortcutSections, {
	type ShortcutSection,
} from './data/keyboard-shortcuts';

export function KeyboardShortcutsPopover() {
	const [platform, setPlatform] = React.useState<'windows' | 'mac'>('windows');
	const [searchQuery, setSearchQuery] = React.useState('');
	const inputRef = React.useRef<HTMLInputElement>(null);

	React.useEffect(() => {
		const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
		setPlatform(isMac ? 'mac' : 'windows');
	}, []);

	const filteredSections: ShortcutSection[] = React.useMemo(() => {
		return shortcutSections
			.map((section) => ({
				...section,
				shortcuts: section.shortcuts.filter(
					(shortcut) =>
						shortcut.command.toLowerCase().includes(searchQuery.toLowerCase()) ||
						shortcut.windows.toLowerCase().includes(searchQuery.toLowerCase()) ||
						shortcut.mac.toLowerCase().includes(searchQuery.toLowerCase()),
				),
			}))
			.filter((section) => section.shortcuts.length > 0);
	}, [shortcutSections, searchQuery]);

	return (
		<Popover>
			<PopoverTrigger asChild>
				<Button variant="ghost" className="w-8 h-8 rounded-sm">
					<Keyboard className="h-4 w-4" />
					<span className="sr-only">Keyboard shortcuts</span>
				</Button>
			</PopoverTrigger>
			<PopoverContent side="bottom" className="w-500 p-0" align="end">
				<div className="flex items-center justify-between border-b border-border px-4 py-3">
					<h3 className="font-semibold text-sm">Keyboard Shortcuts</h3>
					<div className="flex gap-1">
						<Button
							variant={platform === 'windows' ? 'secondary' : 'ghost'}
							size="sm"
							className="h-7 px-2 text-xs"
							onClick={() => setPlatform('windows')}
						>
							Windows/Linux
						</Button>
						<Button
							variant={platform === 'mac' ? 'secondary' : 'ghost'}
							size="sm"
							className="h-7 px-2 text-xs"
							onClick={() => setPlatform('mac')}
						>
							macOS
						</Button>
					</div>
				</div>

				<div className="p-4 border-b border-border">
					<Input
						ref={inputRef}
						placeholder="Search shortcuts..."
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
						className="w-full"
					/>
				</div>

				<ScrollArea className="h-400">
					<div className="p-4 space-y-6">
						{filteredSections.length > 0 ? (
							filteredSections.map((section) => (
								<div key={section.title} className="space-y-3">
									<h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
										{section.title}
									</h4>
									<div className="space-y-2">
										{section.shortcuts.map((shortcut) => (
											<div
												key={shortcut.command}
												className="flex items-center justify-between py-1.5 px-2 rounded-md hover:bg-muted/50 transition-colors"
											>
												<span className="text-sm text-foreground">{shortcut.command}</span>
												<div className="flex gap-1">
													{(platform === 'windows' ? shortcut.windows : shortcut.mac)
														.split('/')
														.map((combo, idx) => (
															<React.Fragment key={idx}>
																{idx > 0 && (
																	<span className="text-muted-foreground text-xs mx-1">or</span>
																)}
																<div className="flex gap-1">
																	{combo
																		.trim()
																		.split(' + ')
																		.map((key, keyIdx) => (
																			<React.Fragment key={keyIdx}>
																				{keyIdx > 0 && (
																					<span className="text-muted-foreground text-xs">+</span>
																				)}
																				<Kbd>{key}</Kbd>
																			</React.Fragment>
																		))}
																</div>
															</React.Fragment>
														))}
												</div>
											</div>
										))}
									</div>
								</div>
							))
						) : (
							<div className="text-center py-8 text-muted-foreground">
								No shortcuts found for "{searchQuery}"
							</div>
						)}
					</div>
				</ScrollArea>
			</PopoverContent>
		</Popover>
	);
}
