import {
	DndContext,
	MouseSensor,
	TouchSensor,
	useSensor,
	useSensors,
} from '@dnd-kit/core';
import type {
	FormContentSketchType,
	FormResponse,
} from '@esm-front/shared/types';
import { handleBeforeUnload } from '@esm-front/shared/utils';
import { DYNAMIC_FORM_SAVE_LOCAL_STORAGE_KEY } from '@esm-front/shared/variables';
import { useEffect, useState } from 'react';
import { useBeforeUnload } from 'react-router-dom';
import useUserStore from '../../../../../../store/useUserDataStore';
import useDesigner from '../../_hooks/useDesigner';
import { checkElementsSave } from '../../utils/checkElementsSave';
import { ConfirmDialog } from '../builder-confirm-dialog';
import Designer from '../Designer';
import DragOverlayWrapper from '../drag-overlay-wrapper';
import FormBuilderNavbar from '../layout/builder-navbar';

interface FormBuilderProps {
	defaultCollapsed?: boolean;
	navCollapsedSize: number;
	defaultLayout: number[] | undefined;
	form: FormResponse;
}

export default function FormBuilder(props: FormBuilderProps) {
	const { userData } = useUserStore();

	const { elements } = useDesigner();

	const [showModal, setShowModal] = useState<boolean>(false);

	const mouseSensor = useSensor(MouseSensor, {
		activationConstraint: {
			distance: 10,
		},
	});

	const touchSensor = useSensor(TouchSensor, {
		activationConstraint: {
			delay: 300,
			tolerance: 5,
		},
	});

	const sensors = useSensors(mouseSensor, touchSensor);

	const shareURL = `${window.location.origin}/submit/${props.form?.shareURL}?activeBranchId=${userData?.active_branch_id}`;

	const parsedFormContent = JSON.parse(props.form.content as string);
	const dynamicFormContent = parsedFormContent[0]
		?.dynamicFields as FormContentSketchType;

	const dynamicFormContentString = JSON.stringify(dynamicFormContent);

	useEffect(() => {
		if (dynamicFormContent) {
			localStorage.setItem(
				DYNAMIC_FORM_SAVE_LOCAL_STORAGE_KEY,
				JSON.stringify(dynamicFormContent),
			);
		}
	}, [dynamicFormContent]);

	const isDirty = checkElementsSave(
		elements,
		JSON.parse(dynamicFormContentString),
	);

	useBeforeUnload((event) => handleBeforeUnload(event, isDirty));

	return (
		<DndContext sensors={sensors}>
			<div className="flex h-full w-full flex-col">
				<div className="shrink-0">
					<FormBuilderNavbar
						setShowModal={setShowModal}
						isDirty={isDirty}
						shareURL={shareURL}
						form={props.form}
					/>
				</div>
				<ConfirmDialog
					form={props.form}
					setShowModal={setShowModal}
					showModal={showModal}
					isDirty={isDirty}
				/>
				<div className="min-h-0 flex-1">
					<Designer
						form={props.form}
						defaultLayout={props.defaultLayout}
						navCollapsedSize={props.navCollapsedSize}
					/>
				</div>
			</div>
			<DragOverlayWrapper />
		</DndContext>
	);
}
