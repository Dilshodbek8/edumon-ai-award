import { gradients, images, solids } from '@esm-front/shared/variables';
import { PopoverTrigger } from '@radix-ui/react-popover';

import { Paintbrush } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib';
import { Button } from '../button';
import { Input } from '../input';
import { type Alignment, Popover, PopoverContent, type Side } from '../popover';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../tabs';

export interface GradientPickerProps {
	background: string;
	setBackground: (background: string | undefined) => void;
	className?: string;
	popoverPlacement?: Side;
	align?: Alignment;
	disabled?: boolean;
}

export function GradientColorPicker({
	background,
	setBackground,
	className,
	align = 'start',
	popoverPlacement = 'bottom',
	disabled,
}: GradientPickerProps) {
	const [open, setOpen] = useState<boolean>(false);
	const { t } = useTranslation();
	const [selected, setSelected] = useState<'solid' | 'gradient' | 'images'>(
		'solid',
	);

	function handleSave() {
		setOpen(false);
	}

	function handleCancel() {
		setOpen(false);
		setBackground(undefined);
	}

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger className="w-full" asChild>
				<Button
					disabled={disabled}
					variant="outline"
					className={cn(
						'w-full justify-start text-left font-normal',
						!background && 'text-muted-foreground',
						className,
					)}
				>
					<div className="flex w-full items-center gap-2">
						{background ? (
							<div
								className="!bg-center !bg-cover h-4 w-4 rounded transition-all"
								style={{ background }}
							/>
						) : (
							<Paintbrush className="h-4 w-4" />
						)}
						<div className="flex-1 truncate">
							{background ? background : t('Rangni tanglang')}
						</div>
					</div>
				</Button>
			</PopoverTrigger>
			<PopoverContent
				side={popoverPlacement}
				align={align}
				className="flex w-96 flex-col gap-3 bg-background p-2"
			>
				<Tabs
					defaultValue="solid"
					value={selected}
					onValueChange={(value) =>
						setSelected(value as 'solid' | 'gradient' | 'images')
					}
				>
					<TabsList>
						<TabsTrigger value="solid">{t('To‘q ranglar')}</TabsTrigger>
						<TabsTrigger value="gradient">{t('Gradientlar')}</TabsTrigger>
						<TabsTrigger value="images">{t('Grafik tasvir')}</TabsTrigger>
					</TabsList>

					<TabsContent value="solid" className="flex flex-wrap gap-1">
						{solids.map((s) => (
							<button
								key={s}
								type="button"
								style={{ background: s }}
								className="h-6 w-6 cursor-pointer rounded-md active:scale-105"
								onClick={() => setBackground(s)}
							/>
						))}
					</TabsContent>

					<TabsContent value="gradient">
						<div className="mb-2 flex flex-wrap gap-1">
							{gradients.map((s, index) => (
								<button
									type="button"
									key={index}
									style={{ background: s }}
									className="h-6 w-6 cursor-pointer rounded-md active:scale-105"
									onClick={() => setBackground(s)}
								/>
							))}
						</div>
					</TabsContent>

					<TabsContent value="images">
						<div className="mb-2 grid grid-cols-2 gap-1">
							{images.map((s) => (
								<button
									type="button"
									key={s}
									style={{ backgroundImage: s }}
									className="h-12 w-full cursor-pointer rounded-md bg-center bg-cover active:scale-105"
									onClick={() => setBackground(s)}
								/>
							))}
						</div>
					</TabsContent>
				</Tabs>

				<Input
					id="custom"
					value={background}
					placeholder={t('Rangni kiriting hex, rgba, rgb...')}
					className="col-span-2 mt-4 h-8"
					onChange={(e) => {
						e.preventDefault();
						setBackground(e.currentTarget.value);
					}}
					onKeyDown={(e) => {
						if (e.key === 'Enter') {
							setBackground(e.currentTarget.value);
							setOpen(false);
						}
					}}
				/>

				<div className="flex items-center justify-end gap-x-3">
					<Button
						type="button"
						onClick={handleSave}
						className="w-max"
						disabled={!background}
						size="md"
					>
						{t('Saqlash')}
					</Button>

					<Button
						className="w-max"
						onClick={handleCancel}
						size="md"
						variant="outline"
						type="button"
					>
						{t('Bekor qilish')}
					</Button>
				</div>
			</PopoverContent>
		</Popover>
	);
}
