import type { ReactNode } from 'react';

function GroupFormSection({ children }: { children: ReactNode }) {
	return (
		<div className="flex flex-col lg:flex-row gap-2 lg:gap-3 items-start lg:items-center">
			{children}
		</div>
	);
}

export default GroupFormSection;
