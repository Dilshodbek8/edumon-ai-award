import { Logo } from '@esm-front/shared-ui';
import CancelDemoModal from './cancel-demo-modal';

export default function BookDemoNavbar() {
	return (
		<header className="flex h-14 w-full items-center justify-between bg-background/95 px-4 backdrop-blur">
			<Logo logoIcon="/images/logo-icon.png" />
			<CancelDemoModal />
		</header>
	);
}
