import { type ReactNode, useState } from 'react';

import { Button } from '../../../button';
import { Checkbox } from '../../../checkbox';
import { Label } from '../../../label';
import { Popover, PopoverContent, PopoverTrigger } from '../../../popover';
import { ScrollArea } from '../../../scroll-area';
import {
	TABLE_DEFAULT_SELECTED_GRID_SIZE,
	TABLE_INIT_GRID_SIZE,
	TABLE_MAX_GRID_SIZE,
} from '../../constants/general';
import { isMobile } from '../../utils/is-mobile';

const createArray = (length: number) =>
	Array.from({ length }).map((_, index) => index + 1);

const QUICK_PRESETS = [
	{ rows: 3, cols: 3, label: '3×3', description: 'Standard 9-square grid' },
	{ rows: 5, cols: 5, label: '5×5', description: 'Large 25-square grid' },
	{ rows: 8, cols: 4, label: '8×4', description: 'Wide 32-rectangle grid' },
];

export interface CreateTableFnOptions {
	rows?: number;
	cols?: number;
	withHeaderRow?: boolean;
}

interface IPropsCreateTablePopover {
	createTable: (options: CreateTableFnOptions) => void;
	children: ReactNode;
}

export interface GridSize {
	rows: number;
	cols: number;
}

export interface CreateTablePayload extends GridSize {
	withHeaderRow: boolean;
}

function CreateTablePopover(props: IPropsCreateTablePopover) {
	const [withHeaderRow, setWithHeaderRow] = useState<boolean>(true);
	const [tableGridSize, setTableGridSize] = useState<GridSize>({
		rows: isMobile() ? TABLE_MAX_GRID_SIZE : TABLE_INIT_GRID_SIZE,
		cols: isMobile() ? TABLE_MAX_GRID_SIZE : TABLE_INIT_GRID_SIZE,
	});

	const [selectedTableGridSize, setSelectedTableGridSize] = useState<GridSize>({
		rows: TABLE_DEFAULT_SELECTED_GRID_SIZE,
		cols: TABLE_DEFAULT_SELECTED_GRID_SIZE,
	});

	function selectTableGridSize(rows: number, cols: number): void {
		if (rows === tableGridSize.rows) {
			setTableGridSize((prev) => {
				return {
					...prev,
					rows: Math.min(rows + 1, TABLE_MAX_GRID_SIZE),
				};
			});
		}

		if (cols === tableGridSize.cols) {
			setTableGridSize((prev) => {
				return {
					...prev,
					cols: Math.min(cols + 1, TABLE_MAX_GRID_SIZE),
				};
			});
		}

		setSelectedTableGridSize({
			rows,
			cols,
		});
	}

	function onMouseDown(rows: number, cols: number) {
		props?.createTable({ rows, cols, withHeaderRow });
		resetTableGridSize();
	}

	function handlePresetSelect(rows: number, cols: number) {
		props?.createTable({ rows, cols, withHeaderRow });
		resetTableGridSize();
	}

	function resetTableGridSize(): void {
		setWithHeaderRow(true);

		setTableGridSize({
			rows: TABLE_INIT_GRID_SIZE,
			cols: TABLE_INIT_GRID_SIZE,
		});

		setSelectedTableGridSize({
			rows: TABLE_DEFAULT_SELECTED_GRID_SIZE,
			cols: TABLE_DEFAULT_SELECTED_GRID_SIZE,
		});
	}

	return (
		<Popover modal>
			<PopoverTrigger asChild>{props?.children}</PopoverTrigger>

			<PopoverContent align="start" className="w-auto p-4" side="bottom">
				<ScrollArea className="h-72">
					<div className="flex flex-col gap-4">
						<div className="space-y-1">
							<h4 className="text-sm font-medium leading-none">Insert Table</h4>
							<p className="text-xs text-muted-foreground">
								Hover to select table size
							</p>
						</div>

						<div className="table-grid-size-editor">
							<div className="flex flex-col gap-1">
								{createArray(tableGridSize?.rows)?.map((row) => {
									return (
										<div className="flex gap-1" key={`r-${row}`}>
											{createArray(tableGridSize?.cols)?.map((col) => {
												const isSelected =
													col <= selectedTableGridSize.cols &&
													row <= selectedTableGridSize.rows;
												const isHeaderRow = row === 1 && withHeaderRow && isSelected;

												return (
													<button
														key={`c-${col}`}
														type="button"
														onMouseDown={() => onMouseDown(row, col)}
														onMouseOver={() => selectTableGridSize(row, col)}
														onFocus={() => selectTableGridSize(row, col)}
														className={`
    group cursor-pointer rounded-sm border-2 transition-all duration-150
    ${
					isSelected
						? isHeaderRow
							? 'border-primary bg-primary/20'
							: 'border-primary/60 bg-primary/10'
						: 'border-border bg-background hover:border-muted-foreground/30'
				}
  `}
													>
														<div className="size-5"></div>
													</button>
												);
											})}
										</div>
									);
								})}
							</div>

							<div className="mt-3 flex items-center justify-center gap-1 text-sm font-medium text-foreground">
								<span className="tabular-nums">{selectedTableGridSize.rows}</span>
								<span className="text-muted-foreground">×</span>
								<span className="tabular-nums">{selectedTableGridSize.cols}</span>
							</div>
						</div>

						<div className="flex items-center space-x-2 rounded-md border border-border bg-muted/30 px-3 py-2">
							<Checkbox
								id="header-row"
								checked={withHeaderRow}
								onCheckedChange={(checked) => setWithHeaderRow(checked as boolean)}
							/>
							<Label
								htmlFor="header-row"
								className="text-sm font-normal leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
							>
								Include header row
							</Label>
						</div>

						<div className="space-y-2">
							<Label className="text-xs text-muted-foreground">Quick presets</Label>
							<div className="flex gap-2">
								{QUICK_PRESETS.map((preset) => (
									<Button
										key={preset.label}
										variant="outline"
										size="sm"
										title={preset.description}
										onClick={() => handlePresetSelect(preset.rows, preset.cols)}
										className="flex-1 text-xs"
									>
										{preset.label}
									</Button>
								))}
							</div>
						</div>
					</div>
				</ScrollArea>
			</PopoverContent>
		</Popover>
	);
}

export default CreateTablePopover;
