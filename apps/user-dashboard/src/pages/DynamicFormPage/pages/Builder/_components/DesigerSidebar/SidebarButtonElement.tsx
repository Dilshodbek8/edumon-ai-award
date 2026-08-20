import { useDraggable } from '@dnd-kit/core';
import { Button, cn } from '@esm-front/shared-ui';
import { DynamicFormTypeEnum } from '@esm-front/shared/enum';
import type { FormResponse } from '@esm-front/shared/types';
import React, { useMemo } from 'react';
import type { FormElement } from '../FormElements';

interface SidebarBtnElementProps {
	formElement: FormElement;
	disabled?: boolean;
	form: FormResponse;
}

function SidebarBtnElement({
	formElement,
	disabled,
	form,
}: SidebarBtnElementProps) {
	const draggable = useDraggable({
		id: `designer-btn-${formElement.type}`,
		data: useMemo(
			() => ({
				type: formElement.type,
				isDesignerBtnElement: true,
			}),
			[formElement.type],
		),
	});
	const draggableProps = useMemo(() => {
		if (disabled) {
			return {};
		}
		return {
			ref: draggable.setNodeRef,
			...draggable.listeners,
			...draggable.attributes,
		};
	}, [disabled, draggable]);

	return (
		<Button
			variant="outline"
			className={cn(
				'flex h-24 w-full cursor-grab flex-col items-center justify-center gap-2 p-2 text-sm shadow-sm transition-all',
				'hover:border-primary/70 hover:bg-primary/5 hover:shadow-md',
				disabled &&
					'cursor-not-allowed opacity-50 hover:border-muted hover:bg-transparent hover:shadow-sm',
				draggable.isDragging && 'ring-2 ring-primary ring-offset-2',
			)}
			draggable={!disabled}
			disabled={form.type === DynamicFormTypeEnum.LEAD_STANDART}
			{...draggableProps}
		>
			{formElement.designerBtnElement?.icon && (
				<formElement.designerBtnElement.icon />
			)}

			<p
				className="truncate text-center font-medium text-xs md:text-sm max-w-[95%]"
				title={formElement?.designerBtnElement?.label}
			>
				{formElement?.designerBtnElement?.label}
			</p>
		</Button>
	);
}

export function SidebarBtnElementDragOverlay({
	formElement,
}: {
	formElement: FormElement;
}) {
	const { icon: Icon } = formElement.designerBtnElement;

	return (
		<Button className="flex h-24 w-full cursor-grab flex-col items-center justify-center gap-2 p-2 text-sm shadow-md ring-2 ring-primary ring-offset-2">
			{formElement?.designerBtnElement && (
				<div className="flex flex-col items-center justify-center text-center">
					<Icon className="h-8 w-8 cursor-grab" />
					<h1
						className="truncate text-center font-medium text-xs md:text-sm max-w-[95%]"
						title={formElement?.designerBtnElement?.label}
					>
						{formElement?.designerBtnElement?.label}
					</h1>
				</div>
			)}
		</Button>
	);
}

export default React.memo(SidebarBtnElement);
