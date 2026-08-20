import { icons, type LucideIcon } from 'lucide-react';

export const IconPreviewByIconName = ({
	iconName,
	className,
}: {
	iconName: string;
	className?: string;
}) => {
	const Icon = icons[iconName as keyof typeof icons] as LucideIcon;

	if (!Icon) {
		console.warn(`Icon "${iconName}" not found in Lucide icons`);
		return null;
	}

	return <Icon className={className} />;
};
