import type { FC, HTMLAttributes } from 'react';
import { EdumonLogo } from '../../icons';
import { cn } from '../../lib/utils';

interface Props extends HTMLAttributes<HTMLAnchorElement> {
	logoIcon?: string;
}

export const Logo: FC<Props> = ({ className, logoIcon, ...props }) => {
	return (
		<a
			href="/"
			{...props}
			className={cn(
				'py-1 transition-all duration-300 hover:opacity-90 whitespace-nowrap',
				className,
			)}
		>
			<span style={{ display: 'inline-block', verticalAlign: 'middle' }}>
				<EdumonLogo color="#6412cb" width={30} height={30} />
			</span>
			<span
				className="mb-1 font-semibold text-2xl tracking-wider font-mono"
				style={{
					display: 'inline-block',
					verticalAlign: 'middle',
					marginLeft: '0.5rem',
				}}
			>
				<span className="text-primary">edu</span>
				<span className="text-foreground">mon</span>
			</span>
		</a>
	);
};
