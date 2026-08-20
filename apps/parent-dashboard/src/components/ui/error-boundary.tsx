import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Glass } from './primitives';
import { Icon } from './icon';

interface Props {
	children: ReactNode;
	fallback?: ReactNode;
}

interface State {
	hasError: boolean;
	error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
	state: State = { hasError: false, error: null };

	static getDerivedStateFromError(error: Error): State {
		return { hasError: true, error };
	}

	componentDidCatch(error: Error, info: ErrorInfo) {
		// eslint-disable-next-line no-console
		console.error('[parent-dashboard] render error', error, info.componentStack);
	}

	private retry = () => {
		this.setState({ hasError: false, error: null });
	};

	render() {
		if (!this.state.hasError) return this.props.children;
		if (this.props.fallback) return this.props.fallback;

		return (
			<div className="grid min-h-[60vh] place-items-center p-6">
				<Glass padding={28} className="max-w-[440px] text-center">
					<div
						className="mx-auto grid h-12 w-12 place-items-center rounded-2xl"
						style={{ background: 'var(--danger-soft)' }}
					>
						<Icon name="x" size={24} color="var(--danger)" strokeWidth={2.2} />
					</div>
					<div className="mono mt-4 text-[10px] uppercase tracking-[0.05em] text-muted">
						RENDER ERROR
					</div>
					<div className="mt-1 text-[20px] font-light tracking-tight text-ink">
						Something went wrong
					</div>
					<p className="mt-2 text-[13px] leading-snug text-ink-2">
						{this.state.error?.message ?? 'Unknown error'}
					</p>
					<button
						type="button"
						onClick={this.retry}
						className="btn-primary mt-5 w-full"
					>
						Try again
					</button>
				</Glass>
			</div>
		);
	}
}
