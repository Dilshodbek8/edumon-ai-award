export default function CardShadow({ dragging }: { dragging: DOMRect }) {
	return (
		<div
			className="flex-shrink-0 rounded-lg bg-slate-600/40 border-2 border-dotted border-slate-500/50"
			style={{ height: dragging.height }}
		/>
	);
}
