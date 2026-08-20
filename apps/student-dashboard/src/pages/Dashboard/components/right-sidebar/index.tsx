import {
	Button,
	cn,
	Credenza,
	CredenzaContent,
	CredenzaHeader,
	CredenzaTrigger,
	Separator,
} from '@esm-front/shared-ui';
import { AlignLeft } from 'lucide-react';
import { useState } from 'react';
import { MessagesSection } from './messages-section';
import { ProfileSection } from './profile-section';
import { UpcomingLecturesSection } from './upcomming-lectures';

export default function RightSidebar() {
	const [open, setOpen] = useState(false);

	return (
		<Credenza open={open} onOpenChange={setOpen}>
			<div className="absolute top-2 right-2 lg:hidden">
				<CredenzaTrigger asChild>
					<Button size="icon" onClick={() => setOpen(true)} variant="outline">
						<AlignLeft />
					</Button>
				</CredenzaTrigger>
			</div>

			<aside
				className={cn(
					'w-full max-w-sm rounded-xl border bg-background h-full',
					'hidden lg:block',
				)}
			>
				<ProfileSection />
				<UpcomingLecturesSection />
				<Separator className="my-2" />
				<MessagesSection />
			</aside>

			<CredenzaContent className="px-0 pb-0 md:max-w-56 max-w-full w-full h-full">
				<CredenzaHeader className="px-4 pt-6 pb-2">
					<ProfileSection />
				</CredenzaHeader>
				<div className="px-4 flex flex-col justify-around overflow-y-auto h-full">
					<div className="flex flex-col gap-3">
						<UpcomingLecturesSection />
						<Separator className="my-2" />
						<MessagesSection />
					</div>
				</div>
			</CredenzaContent>
		</Credenza>
	);
}
