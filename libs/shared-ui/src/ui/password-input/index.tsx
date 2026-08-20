import { EyeIcon, EyeOffIcon } from 'lucide-react';
import { forwardRef, useState } from 'react';
import { cn } from '../../lib/utils';
import { Input, type InputProps } from '../input';

interface Props extends InputProps {
	iconClassName?: string;
}

export const PasswordInput = forwardRef<HTMLInputElement, Props>(
	({ className, iconClassName, ...props }: Props, ref) => {
		const [passwordVisibility, setPasswordVisibility] = useState<boolean>(false);

		return (
			<div className="relative w-full">
				<Input
					type={passwordVisibility ? 'text' : 'password'}
					className={className}
					ref={ref}
					{...props}
				/>
				<div
					className="absolute right-0 bottom-0 top-0 flex cursor-pointer items-center p-3 text-muted-foreground"
					onClick={() => setPasswordVisibility(!passwordVisibility)}
				>
					{passwordVisibility ? (
						<EyeOffIcon
							aria-disabled={props.disabled}
							className={cn('h-5 w-5', iconClassName)}
						/>
					) : (
						<EyeIcon
							aria-disabled={props.disabled}
							className={cn('h-5 w-5', iconClassName)}
						/>
					)}
				</div>
			</div>
		);
	},
);
