import { useDndMonitor, useDraggable, useDroppable } from '@dnd-kit/core';
import { useCallback, useMemo, useRef, useState } from 'react';

import { useDeviceWidth } from '@esm-front/shared/hooks';
import {
	Button,
	ResizableHandle,
	ResizablePanel,
	ResizablePanelGroup,
	cn,
} from '@esm-front/shared-ui';
import type { PanelImperativeHandle } from 'react-resizable-panels';
import { DynamicFormTypeEnum } from '@esm-front/shared/enum';
import type { FormResponse } from '@esm-front/shared/types';
import { AlertCircle, Trash2 } from 'lucide-react';
import { nanoid } from 'nanoid';
import { useTranslation } from 'react-i18next';
import useDesigner from '../../_hooks/useDesigner';
import { handleOnDropElement } from '../../utils/handleOnDropElement';
import DesignerSidebar from '../DesigerSidebar';
import {
	type ElementsType,
	type FormElementInstance,
	FormElements,
} from '../FormElements';
import { DefaultFields } from './default-fields';

interface Props {
	defaultLayout: number[] | undefined;
	defaultCollapsed?: boolean;
	navCollapsedSize: number;
	form: FormResponse;
}

function Designer({
	defaultLayout,
	defaultCollapsed,
	navCollapsedSize,
	form,
}: Props) {
	const {
		elements,
		addElement,
		selectedElement,
		setSelectedElement,
		removeElement,
	} = useDesigner();

	const { t } = useTranslation();

	const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);
	const sidebarPanelRef = useRef<PanelImperativeHandle>(null);

	const droppable = useDroppable({
		id: 'designer-drop-area',
		data: {
			isDesignerDropArea: true,
		},
	});

	const handleDropNewElement = useCallback(
		(type: ElementsType, index: number) => {
			const newElement = FormElements[type].construct(nanoid());
			addElement(index, newElement);
		},
		[addElement],
	);

	// move element
	const handleMoveElement = useCallback(
		(activeId: string, index: number) => {
			const activeElementIndex = elements.findIndex((el) => el.id === activeId);
			if (activeElementIndex === -1) throw new Error('element not found');

			const activeElement = { ...elements[activeElementIndex] };
			removeElement(activeId);
			addElement(index, activeElement);
		},
		[elements, removeElement, addElement],
	);

	const { isMobile } = useDeviceWidth();

	useDndMonitor({
		onDragEnd: (event) =>
			handleOnDropElement({
				event,
				elements,
				handleDropNewElement,
				handleMoveElement,
			}),
	});

	const handleDesignerClick = useCallback(() => {
		if (selectedElement) setSelectedElement(null);
	}, [selectedElement, setSelectedElement]);

	const renderedElements = useMemo(
		() =>
			elements.length > 0 && (
				<div className="flex w-full flex-col gap-2 p-1">
					{elements.map((element) => (
						<DesignerElementWrapper key={element.id} element={element} />
					))}
				</div>
			),
		[elements, t],
	);

	return (
		<ResizablePanelGroup
			direction="horizontal"
			className="h-full"
			onLayoutChange={(layout) => {
				localStorage.setItem('esm:builder-layout-v2', JSON.stringify(layout));
			}}
		>
			{/* Designer */}

			<ResizablePanel
				onClick={handleDesignerClick}
				className={cn(
					isCollapsed && 'h-full transition-all duration-300 ease-in-out',
				)}
				defaultSize={defaultLayout?.[0] ?? 70}
				minSize={50}
				maxSize={80}
			>
				<div className="h-full w-full p-1">
					<div
						ref={droppable.setNodeRef}
						className={cn(
							'no-scrollbar m-auto flex h-full w-full flex-1 flex-grow flex-col items-center justify-start overflow-y-auto rounded-xl bg-background p-1 transition-colors',
							droppable.isOver && 'bg-primary/5 ring-2 ring-primary/60 ring-inset',
						)}
					>
						{form.type === DynamicFormTypeEnum.LEAD_STANDART && (
							<div className="mx-auto mb-4 flex w-full max-w-2xl items-center gap-3 rounded-lg border border-yellow-500/50 bg-yellow-50 p-4 dark:bg-yellow-950/20">
								<AlertCircle className="h-5 w-5 flex-shrink-0 text-yellow-600 dark:text-yellow-500" />
								<div className="flex-1">
									<p className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
										{t('Standart shakl')}
									</p>
									<p className="mt-1 text-xs text-yellow-700 dark:text-yellow-300">
										{t(
											"Standart shaklda maydonlarni o'zgartirish mumkin emas. Faqat ko'rish rejimida.",
										)}
									</p>
								</div>
							</div>
						)}

						<DefaultFields form={form} />
						{renderedElements}
					</div>
				</div>
			</ResizablePanel>

			{/* Sidebar - only show for non-standard forms */}
			{form.type !== DynamicFormTypeEnum.LEAD_STANDART && (
				<>
					<ResizableHandle withHandle />
					<ResizablePanel
						className={cn(
							isCollapsed && 'h-full transition-all duration-300 ease-in-out',
						)}
						panelRef={sidebarPanelRef}
						onResize={() => {
							setIsCollapsed(sidebarPanelRef.current?.isCollapsed() ?? false);
						}}
						defaultSize={defaultLayout?.[1] ?? 30}
						collapsible
						collapsedSize={navCollapsedSize}
						minSize={isMobile ? 30 : 20}
						maxSize={isMobile ? 100 : 50}
					>
						<DesignerSidebar form={form} isCollapsed={isCollapsed!} />
					</ResizablePanel>
				</>
			)}
		</ResizablePanelGroup>
	);
}

function DesignerElementWrapper({ element }: { element: FormElementInstance }) {
	const { removeElement, setSelectedElement } = useDesigner();

	const [mouseIsOver, setMouseIsOver] = useState<boolean>(false);

	const { t } = useTranslation();

	const topHalf = useDroppable({
		id: `${element.id}-top`,
		data: {
			type: element.type,
			elementId: element.id,
			isTopHalfDesignerElement: true,
		},
	});

	const bottomHalf = useDroppable({
		id: `${element.id}-bottom`,
		data: {
			type: element.type,
			elementId: element.id,
			isBottomHalfDesignerElement: true,
		},
	});

	const draggable = useDraggable({
		id: `${element.id}-drag-handler`,
		data: {
			type: element.type,
			elementId: element.id,
			isDesignerElement: true,
		},
	});

	if (draggable.isDragging) return null;

	const DesignerElement = FormElements[element.type].designerComponent;

	return (
		<div
			ref={draggable.setNodeRef}
			{...draggable.listeners}
			{...draggable.attributes}
			className="group/element relative flex flex-col rounded-md border border-border/70 bg-card text-foreground transition-all hover:cursor-pointer hover:border-primary/50 hover:shadow-sm"
			onMouseEnter={() => {
				setMouseIsOver(true);
			}}
			onMouseLeave={() => {
				setMouseIsOver(false);
			}}
			onClick={(e) => {
				e.stopPropagation();
				setSelectedElement(element);
			}}
		>
			<div
				ref={topHalf.setNodeRef}
				className="absolute h-1/2 w-full rounded-t-md"
			/>
			<div
				ref={bottomHalf.setNodeRef}
				className="absolute bottom-0 h-1/2 w-full rounded-b-md"
			/>
			{mouseIsOver && (
				<div className="absolute top-2 right-2 z-20">
					<Button
						variant="ghost"
						size="icon"
						aria-label={t("O'chirish")}
						className="h-7 w-7 rounded-md bg-background/90 text-destructive shadow-sm backdrop-blur-sm hover:bg-destructive hover:text-destructive-foreground"
						onClick={(e) => {
							e.stopPropagation();
							removeElement(element.id);
							setSelectedElement(null);
						}}
					>
						<Trash2 className="h-3.5 w-3.5" />
					</Button>
				</div>
			)}
			{topHalf.isOver && (
				<div className="absolute top-0 z-10 h-1 w-full rounded-t-md bg-primary" />
			)}
			<div className="pointer-events-none flex h-[120px] w-full items-center rounded-md px-4 py-2">
				<DesignerElement elementInstance={element} />
			</div>
			{bottomHalf.isOver && (
				<div className="absolute bottom-0 z-10 h-1 w-full rounded-b-md bg-primary" />
			)}
		</div>
	);
}

export default Designer;
