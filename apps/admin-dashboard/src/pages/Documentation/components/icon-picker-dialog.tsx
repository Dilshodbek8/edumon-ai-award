import {
	Button,
	buttonVariants,
	cn,
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	Input,
} from '@esm-front/shared-ui';
import { useVirtualizer, type VirtualItem } from '@tanstack/react-virtual';
import type { LucideIcon } from 'lucide-react';
import { icons, Search, X } from 'lucide-react';
import * as React from 'react';
import { Suspense, useCallback, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

interface IconPickerDialogProps {
	onSelect: (iconName: string) => void;
	selectedIcon?: string;
}

const IconListGrid = React.memo(
	({
		search,
		onSelect,
		selectedIcon,
		setOpen,
	}: {
		search: string;
		onSelect: (iconName: string) => void;
		selectedIcon?: string;
		setOpen: (open: boolean) => void;
	}) => {
		const IconsKeyList = Object.keys(icons);
		console.log(IconsKeyList, 8);
		const filterIcons = useCallback(
			(searchText: string) => {
				if (searchText === '') {
					return IconsKeyList;
				}
				return IconsKeyList.filter((iconName) =>
					iconName.toLowerCase().includes(searchText.toLowerCase()),
				);
			},
			[IconsKeyList],
		);

		const parentRef = React.useRef<HTMLDivElement>(null);

		const filteredIcons = filterIcons(search);
		const rowVirtualizer = useVirtualizer({
			count: Math.ceil(filteredIcons.length / 6),
			getScrollElement: () => parentRef.current,
			estimateSize: () => 72,
			overscan: 5,
		});

		const rowItems = rowVirtualizer.getVirtualItems();

		return (
			<div
				ref={parentRef}
				className="h-400 overflow-auto relative scrollbar-hide"
				style={{
					contain: 'strict',
				}}
			>
				<div
					style={{
						height: `${rowVirtualizer.getTotalSize()}px`,
						width: '100%',
						position: 'relative',
					}}
				>
					{rowItems.map((virtualRow: VirtualItem) => {
						const startIndex = virtualRow.index * 6;
						const rowIcons = filteredIcons.slice(startIndex, startIndex + 6);

						return (
							<div
								key={virtualRow.index}
								className="absolute top-0 left-0 w-full grid grid-cols-6 gap-2"
								style={{
									transform: `translateY(${virtualRow.start}px)`,
								}}
							>
								{rowIcons.length > 0 &&
									rowIcons.map((iconName) => {
										const Icon = icons[iconName as keyof typeof icons] as LucideIcon;
										const isSelected = selectedIcon === iconName;

										if (!Icon) {
											return null;
										}

										return (
											<Button
												variant="outline"
												key={iconName}
												className={cn(
													'h-12 w-12',
													isSelected && 'bg-accent text-accent-foreground',
												)}
												onClick={() => {
													onSelect(iconName);
													setOpen(false);
												}}
												title={iconName}
											>
												<Icon className="size-6" strokeWidth={isSelected ? 1.5 : 1.2} />
											</Button>
										);
									})}
							</div>
						);
					})}
				</div>
			</div>
		);
	},
);

IconListGrid.displayName = 'IconListGrid';

export default function IconPickerDialog({
	onSelect,
	selectedIcon,
}: IconPickerDialogProps) {
	const [open, setOpen] = React.useState(false);
	const searchInputRef = useRef<HTMLInputElement>(null);
	const [selectedIconText, setSelectedIconText] = React.useState<string>();
	const [selectedIconIcon, setSelectedIconIcon] = React.useState<LucideIcon>();
	const [searchValue, setSearchValue] = React.useState('');

	const { t } = useTranslation();

	useEffect(() => {
		setSelectedIconText(selectedIcon || '');
		setSelectedIconIcon(icons[selectedIcon as keyof typeof icons] as LucideIcon);
	}, [selectedIcon]);

	const handleSearchChange = useCallback(
		(e: React.ChangeEvent<HTMLInputElement>) => {
			setSearchValue(e.target.value);
		},
		[],
	);

	const onIconSelect = useCallback(
		(iconName: string) => {
			setSelectedIconText(iconName);
			setSelectedIconIcon(icons[iconName as keyof typeof icons] as LucideIcon);
			onSelect(iconName);
			setOpen(false);
		},
		[onSelect],
	);

	const onIconDeselect = useCallback(() => {
		setSelectedIconText('');
		setSelectedIconIcon(undefined);
		onSelect('');
		setOpen(false);
	}, [onSelect]);

	const handleOpenChange = useCallback((isOpen: boolean) => {
		setOpen(isOpen);
		// Reset search when dialog closes
		if (!isOpen) {
			setSearchValue('');
			if (searchInputRef.current) {
				searchInputRef.current.value = '';
			}
		}
	}, []);

	const Icon = selectedIconIcon ? selectedIconIcon : null;

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<div className="flex flex-col items-start gap-2">
				<div
					className={cn(
						'flex flex-row items-center gap-2 cursor-pointer min-w-32 w-full justify-between hover:outline hover:outline-2 hover:outline-offset-2 hover:outline-gray-200',
						buttonVariants({ variant: 'secondary', size: 'sm' }),
						'text-sm font-normal text-left',
					)}
					onClick={(e) => {
						e.stopPropagation();
						setOpen(true);
					}}
				>
					<div className="flex items-center justify-between">
						{Icon ? <Icon className="size-4" /> : t('Menu belgisini (icon) tanlang')}
					</div>
					<p className="text-sm font-medium text-left">{selectedIconText}</p>
					{selectedIconText && (
						<button
							title="deselect icon"
							className="flex items-center justify-center cursor-pointer hover:text-red-700 text-destructive border rounded-full border-destructive p-0.5 w-5 h-5"
							onClick={(e) => {
								e.stopPropagation();
								onIconDeselect();
							}}
							type="button"
						>
							<X className="size-3" />
						</button>
					)}
				</div>
			</div>
			<DialogContent className="sm:max-w-[480px]">
				<DialogHeader>
					<DialogTitle>{t('Menu belgisini (icon) tanlang')}</DialogTitle>
				</DialogHeader>
				<div className="relative">
					<Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
					<Input
						ref={searchInputRef}
						placeholder={t('Menu belgisini (icon) qidirish...')}
						onChange={handleSearchChange}
					/>
				</div>
				<Suspense fallback={<div>{t('Yuklanmoqda...')}</div>}>
					<IconListGrid
						search={searchValue}
						onSelect={onIconSelect}
						setOpen={setOpen}
						selectedIcon={selectedIcon}
					/>
					<div
						className={cn(
							'absolute inset-x-0 bottom-6 h-12 z-10 bg-gradient-from-transparent bg-gradient-to-t from-white to-transparent',
						)}
					/>
				</Suspense>
			</DialogContent>
		</Dialog>
	);
}
