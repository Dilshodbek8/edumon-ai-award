import { useCallback, useEffect, useRef, useState } from 'react';
import { cn } from '../../lib/utils';
import { Tooltip, TooltipContent, TooltipTrigger } from '../tooltip';

interface Props extends React.HTMLAttributes<HTMLParagraphElement> {
	name: string;
	className?: string;
	onClick?: () => void;
	tooltipClassName?: string;
	side?: 'top' | 'right' | 'bottom' | 'left';
	align?: 'start' | 'center' | 'end';
	readOnly?: boolean;
}

export const EllipsesText: React.FC<Props> = ({
	name,
	className,
	onClick,
	tooltipClassName,
	side = 'bottom',
	align = 'start',
	readOnly = false,
	...restProps
}) => {
	const [isLongText, setIsLongText] = useState(false);
	const textRef = useRef<HTMLParagraphElement>(null);

	const checkTextOverflow = useCallback(() => {
		if (textRef.current) {
			setIsLongText(textRef.current.scrollWidth > textRef.current.clientWidth);
		}
	}, []);

	useEffect(() => {
		checkTextOverflow();
	}, [checkTextOverflow]);

	return (
		<div className="relative w-full">
			{isLongText ? (
				<Tooltip>
					<TooltipTrigger asChild>
						<p
							className={cn('cursor-pointer truncate', className, {
								'pointer-events-none': readOnly,
							})}
							ref={textRef}
							onClick={readOnly ? undefined : onClick}
							{...restProps}
						>
							{name}
						</p>
					</TooltipTrigger>
					<TooltipContent
						side={side}
						align={align}
						className={cn(
							'w-max max-w-xs max-h-350 overflow-y-auto p-2 text-sm break-words whitespace-normal overflow-hidden',
							tooltipClassName,
						)}
					>
						{name}
					</TooltipContent>
				</Tooltip>
			) : (
				<p
					className={cn('truncate', className, {
						'pointer-events-none': readOnly,
					})}
					ref={textRef}
					onClick={readOnly ? undefined : onClick}
					{...restProps}
				>
					{name}
				</p>
			)}
		</div>
	);
};
