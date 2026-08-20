import {
	type Edge,
	attachClosestEdge,
	extractClosestEdge,
} from '@atlaskit/pragmatic-drag-and-drop-hitbox/closest-edge';
import { combine } from '@atlaskit/pragmatic-drag-and-drop/combine';
import {
	draggable,
	dropTargetForElements,
} from '@atlaskit/pragmatic-drag-and-drop/element/adapter';
import { preserveOffsetOnSource } from '@atlaskit/pragmatic-drag-and-drop/element/preserve-offset-on-source';
import { setCustomNativeDragPreview } from '@atlaskit/pragmatic-drag-and-drop/element/set-custom-native-drag-preview';
import { parseAsString, useQueryState } from 'nuqs';
import {
	type CreateStudentFromLeadDto,
	type StudentStatusInGroup,
	handleApiError,
	useLeadBoardControllerCreateLeadFromLead,
} from '@esm-front/shared';
import { DynamicTooltip, Form, cn } from '@esm-front/shared-ui';
import type { EntType, StaffType } from '@esm-front/shared/types';
import { formatCreatedAtWithTimeMinutes } from '@esm-front/shared/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import { CalendarRange, Minus, Phone, UserRound } from 'lucide-react';
import {
	type Dispatch,
	type SetStateAction,
	useEffect,
	useRef,
	useState,
} from 'react';
import { createPortal } from 'react-dom';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { formatPhoneNumberIntl } from 'react-phone-number-input';
import { toast } from 'react-toastify';
import invariant from 'tiny-invariant';
import { PermissionAction, PermissionType } from '@esm-front/shared/enum';
import PermissionChecker from '../../../../components/permission-handler/permissionChecker';
import useUserStore from '../../../../store/useUserDataStore';
import useRefreshLeadBoard from '../../hooks/useRefreshLeadBoard';
import {
	getLeadData,
	getLeadDropTargetData,
	isDraggingALead,
	isLeadData,
	isShallowEqual,
} from '../../utils';
import EntAddToGroup from '../entity-drawer/ent-assign-group';
import useStaffsData from '../store/useStaffsData';
import Menu from './components/entity-menu-actions';
import EntPreview from './components/preview-entity';
import { type TEntSchema, entSchema } from './schema';

type TLeadState =
	| {
			type: 'idle';
	  }
	| {
			type: 'is-dragging';
			rect: DOMRect;
	  }
	| {
			type: 'is-dragging-and-left-self';
			rect: DOMRect;
	  }
	| {
			type: 'is-over';
			dragging: DOMRect;
			closestEdge: Edge;
	  }
	| {
			type: 'preview';
			container: HTMLElement;
			dragging: DOMRect;
	  };

const idle: TLeadState = { type: 'idle' };

// Trello-style drag preview styling. CSS transforms on *native* drag previews
// are broken in Safari (per Atlaskit's drag-preview guidance), so the 4deg
// tilt — Trello's exact angle — is applied only on Chrome/Firefox. The lift
// shadow is safe across browsers, so it always applies.
const isSafari =
	typeof navigator !== 'undefined' &&
	navigator.userAgent.includes('AppleWebKit') &&
	!navigator.userAgent.includes('Chrome');

// Trello "lifted card" effect, shared with the section card: a 4deg tilt
// (Trello's exact angle) plus a lift shadow. The tilt is applied only on
// Chrome/Firefox — see the isSafari note above.
export const dragPreviewTiltClass = cn(
	'shadow-2xl',
	!isSafari && 'rotate-[4deg]',
);

// Lead-specific: unassigned leads use a translucent `bg-purple-500/20` fill in
// the list, which would make the lifted preview look see-through, so force an
// opaque surface (the purple border still flags "no manager assigned").
const leadPreviewClass = cn(dragPreviewTiltClass, 'bg-background');

export function LeadShadow({ dragging }: { dragging: DOMRect }) {
	return (
		<div
			className={
				'rounded-sm border-2 border-dotted border-slate-500/50 bg-slate-600/40'
			}
			style={{ height: dragging.height }}
		/>
	);
}

interface Props {
	readonly columnId: string;
	readonly sectionId: string;
	readonly sectionIndex: number;
	readonly columnIndex: number;
	readonly leadIndex: number;

	readonly setEntityOpen: Dispatch<SetStateAction<boolean>>;
	readonly lead: EntType;
}

export default function Lead({
	lead,
	setEntityOpen,
	columnId,
	sectionId,
	columnIndex,
	sectionIndex,
	leadIndex,
}: Props) {
	const { staffs } = useStaffsData();
	const { t } = useTranslation();
	const createMutation = useLeadBoardControllerCreateLeadFromLead();
	const [, setLeadId] = useQueryState('lead_id', parseAsString);
	const refreshLeadBoard = useRefreshLeadBoard();
	const [isOpenModal, setIsOpenModal] = useState<boolean>(false);
	const staff = staffs?.find((staff) => staff.id === lead.manager_id);
	const { userData } = useUserStore();
	const canUpdate = PermissionChecker({
		action: PermissionAction.UPDATE,
		type: PermissionType.LEAD_BOARD_LEAD,
	});
	const leadRef = useRef<HTMLDivElement>(null);
	const [state, setState] = useState<TLeadState>(idle);

	const updateLead = (id: string) => {
		setLeadId(id);
		setEntityOpen(true);
	};

	const form = useForm<TEntSchema>({
		resolver: zodResolver(entSchema(t)),
		mode: 'onChange',
		defaultValues: {
			lead_id: lead?.id,
		},
	});

	const createStudentFromLead = (data: TEntSchema) => {
		const submitData: CreateStudentFromLeadDto = {
			created_by: userData?.worker_id!,
			branch_id: userData?.active_branch_id as string,
			lead_id: lead?.id,
			group_id: data?.group_id,
			status_in_group: data?.status as StudentStatusInGroup,
			started_date: data?.start_date?.toISOString() as string,
		};
		createMutation.mutateAsync(
			{ data: submitData },
			{
				onSuccess: () => {
					refreshLeadBoard();
					toast.success(t("Muvaffaqiyatli qo'shildi"));
					setIsOpenModal(false);
				},
				onError: (error) => handleApiError(error),
			},
		);
	};

	// The hard coded main logic for drag and drop functionality
	// TODO: Refactor this logic
	useEffect(() => {
		if (!canUpdate) return;
		const outer = leadRef.current;
		invariant(outer);

		return combine(
			draggable({
				element: outer,
				getInitialData: ({ element }) =>
					getLeadData({
						lead,
						columnId,
						sectionId,
						columnIndex,
						sectionIndex,
						leadIndex,
						rect: element.getBoundingClientRect(),
					}),
				onGenerateDragPreview({ location, source, nativeSetDragImage }) {
					const data = source.data;

					invariant(isLeadData(data));
					setCustomNativeDragPreview({
						nativeSetDragImage,
						getOffset: preserveOffsetOnSource({
							element: outer,
							input: location.current.input,
						}),
						render({ container }) {
							// Demonstrating using a react portal to generate a preview
							setState({
								type: 'preview',
								container,
								dragging: outer.getBoundingClientRect(),
							});
						},
					});
					return;
				},
				onDragStart() {
					setState({ type: 'is-dragging', rect: outer.getBoundingClientRect() });
					return;
				},
				onDrop() {
					setState(idle);
					return;
				},
			}),
			dropTargetForElements({
				element: outer,
				getIsSticky: () => true,
				canDrop: isDraggingALead,
				getData: ({ element, input }) => {
					const data = getLeadDropTargetData({
						columnId,
						lead,
						sectionId,
						columnIndex,
						leadIndex,
						sectionIndex,
						dragType: state.type === 'is-over' ? state.closestEdge : 'top',
					});
					return attachClosestEdge(data, {
						element,
						input,
						allowedEdges: ['top', 'bottom'],
					});
				},
				onDragEnter({ source, self }) {
					if (!isLeadData(source.data)) {
						return;
					}
					if (source.data.lead.id === lead.id) {
						return;
					}
					const closestEdge = extractClosestEdge(self.data);
					if (!closestEdge) {
						return;
					}

					setState({
						type: 'is-over',
						dragging: source.data.rect,
						closestEdge,
					});
					return;
				},
				onDrag({ source, self }) {
					if (!isLeadData(source.data)) {
						return;
					}
					if (source.data.lead.id === lead.id) {
						return;
					}
					const closestEdge = extractClosestEdge(self.data);
					if (!closestEdge) {
						return;
					}
					// optimization - Don't update react state if we don't need to.
					const proposed: TLeadState = {
						type: 'is-over',
						dragging: source.data.rect,
						closestEdge,
					};
					setState((current) => {
						if (isShallowEqual(proposed, current)) {
							return current;
						}
						return proposed;
					});
				},
				onDragLeave({ source }) {
					if (!isLeadData(source.data)) {
						return;
					}
					if (source.data.lead.id === lead.id) {
						setState({
							type: 'is-dragging-and-left-self',
							rect: source.data.rect,
						});
						return;
					}
					setState(idle);
					return;
				},
				onDrop() {
					setState(idle);

					return;
				},
			}),
		);
	}, [lead, canUpdate]);

	const isDraggingSelf =
		state.type === 'is-dragging' || state.type === 'is-dragging-and-left-self';

	return (
		<div className="flex flex-col gap-2">
			{state.type === 'is-over' && state.closestEdge === 'top' ? (
				<LeadShadow dragging={state.dragging} />
			) : null}
			{/* Trello-style source placeholder: a grey hole where the lifted card was. */}
			{state.type === 'is-dragging' ||
			state.type === 'is-dragging-and-left-self' ? (
				<LeadShadow dragging={state.rect} />
			) : null}
			<div>
				{/* Kept mounted (display:none, not unmounted) while dragging so the
				    draggable element stays alive and keeps receiving drag events. */}
				<div
					className={cn(
						'mb-2 flex cursor-pointer flex-col gap-2 rounded-sm border text-foreground',
						{
							'border-primary bg-purple-500 bg-opacity-20': !lead.manager_id,
							'bg-background': lead.manager_id,
						},
						isDraggingSelf && 'hidden',
					)}
					ref={leadRef}
				>
					<div
						className={cn(
							'flex w-full items-center justify-between border-b-2 px-2 py-1',
							{ 'border-lavender border-b-primary/35': !lead.manager_id },
						)}
					>
						{lead?.name?.length >= 19 ? (
							<DynamicTooltip
								content={
									<p className="max-w-md">
										{lead?.name}&nbsp;{lead?.surname}
									</p>
								}
								side="bottom"
								withArrow
								className="max-w-xs"
								align="center"
							>
								<p className="truncate font-medium text-sm">
									{lead?.name}&nbsp;{lead?.surname}
								</p>
							</DynamicTooltip>
						) : (
							<p className="font-medium text-sm">
								{lead?.name}&nbsp;{lead?.surname}
							</p>
						)}
						<div className="flex items-start justify-end">
							<Menu
								lead={lead}
								setIsOpenModal={setIsOpenModal}
								updateLead={updateLead}
							/>
						</div>
					</div>
					<div
						className="flex flex-col gap-2 px-2 py-1.5"
						onClick={() => canUpdate && updateLead(lead?.id)}
					>
						<div className="flex items-center gap-2">
							<Phone width={14} height={14} color="#667085" />
							<p className="text-sm">{formatPhoneNumberIntl(lead.phone_number)}</p>
						</div>
						<div className="flex items-center gap-2">
							<UserRound width={14} height={14} color="#667085" />
							{staff ? (
								<div className="flex items-center gap-1.5">
									<div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-center">
										<p className="font-normal text-xs text-white">
											{staff.first_name?.slice(0, 1)}
										</p>
									</div>
									<p className="text-sm">
										{staff.first_name} {staff.last_name}
									</p>
								</div>
							) : (
								<Minus width={14} height={14} />
							)}
						</div>
						<div className="flex items-center gap-2">
							<CalendarRange width={14} height={14} color="#667085" />
							<p className="text-sm text-muted-foreground">
								{formatCreatedAtWithTimeMinutes(lead.created_at)}
							</p>
						</div>
					</div>
				</div>
			</div>
			{isOpenModal && (
				<Form {...form}>
					<EntAddToGroup
						isOpen={isOpenModal}
						onSubmit={form.handleSubmit(createStudentFromLead)}
						setIsOpen={setIsOpenModal}
						requestStates={{
							isSuccess: createMutation?.isSuccess,
							isError: createMutation?.isError,
							isPending: createMutation?.isPending,
						}}
						title={t("Mijozlarni guruhga qo'shish")}
					/>
				</Form>
			)}
			{state.type === 'is-over' && state.closestEdge === 'bottom' ? (
				<LeadShadow dragging={state.dragging} />
			) : null}
			{state.type === 'preview'
				? (createPortal(
						<EntPreview
							lead={lead}
							staff={staff as StaffType}
							className={leadPreviewClass}
						/>,
						state.container,
					) as React.ReactPortal)
				: null}
		</div>
	);
}
