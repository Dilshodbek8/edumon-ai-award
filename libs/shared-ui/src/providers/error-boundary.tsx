import { t } from 'i18next';
import { AlertTriangle, ArrowLeft, Home, RefreshCw } from 'lucide-react';
import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Button } from '../ui/button';

interface ErrorBoundaryProps {
	children: ReactNode;
	fallback?: ReactNode;
}

interface ErrorBoundaryState {
	hasError: boolean;
	error?: Error;
}

export class ErrorBoundary extends Component<
	ErrorBoundaryProps,
	ErrorBoundaryState
> {
	constructor(props: ErrorBoundaryProps) {
		super(props);
		this.state = { hasError: false, error: undefined };
	}

	static getDerivedStateFromError(error: Error) {
		return { hasError: true, error };
	}

	componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
		console.error('[ErrorBoundary]', error, errorInfo.componentStack);
	}

	handleRetry = () => {
		this.setState({ hasError: false });
		window.location.reload();
	};

	render(): ReactNode {
		if (this.state.hasError) {
			return (
				this.props.fallback ?? (
					<div className="min-h-screen bg-background flex flex-col">
						<main className="flex-1 flex items-center justify-center p-6">
							<div className="max-w-2xl w-full text-center">
								<div className="inline-flex items-center justify-center p-4 bg-destructive/10 rounded-full mb-6">
									<AlertTriangle className="h-10 w-10 text-destructive" />
								</div>

								<h1 className="text-3xl font-semibold mb-4">
									{t('Nimadir xato ketdi')}
								</h1>

								<p className="text-xl text-muted-foreground mb-8">
									{t(
										'Ushbu sahifani tasvirlashda xatolikka duch keldik. Qayta urinib ko‘ring yoki muammo davom etsa, qo‘llab-quvvatlash xizmatiga murojaat qiling.',
									)}
								</p>

								{this.state.error && (
									<div className="mb-8 p-4 bg-muted rounded-lg text-left overflow-auto max-h-48">
										<p className="font-medium mb-2">{t('Xato tafsilotlari')}</p>
										<p className="font-mono text-sm">{this.state.error.message}</p>
									</div>
								)}

								<div className="flex flex-col sm:flex-row gap-4 justify-center">
									<Button
										onClick={() => window.history.back()}
										variant="outlined"
										icon={<ArrowLeft />}
									>
										{t('Ortga qaytish')}
									</Button>
									<Button onClick={this.handleRetry} icon={<RefreshCw />}>
										{t('Qayta urinib ko‘ring')}
									</Button>
									<Button
										variant="outline"
										icon={<Home />}
										onClick={() => (window.location.href = '/')}
									>
										{t('Bosh sahifa')}
									</Button>
								</div>
							</div>
						</main>
					</div>
				)
			);
		}

		return this.props.children;
	}
}
