import type React from 'react';

import { Search, X } from 'lucide-react';
import { forwardRef, useState } from 'react';
import { cn } from '../../lib/utils';
import { Button } from '../button';
import { Input } from '../input';

interface SearchInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
	iconProps?: {
		left?: boolean;
		right?: boolean;
	};
}

const SearchInputComponent = forwardRef<HTMLInputElement, SearchInputProps>(
	(
		{
			iconProps = { left: false, right: true },
			placeholder = 'Search',
			className,
			onChange,
			value,
			...rest
		},
		ref,
	) => {
		const [isExpanded, setIsExpanded] = useState(false);

		const handleToggle = () => {
			setIsExpanded(!isExpanded);
		};

		const handleClose = () => {
			setIsExpanded(false);
		};

		return (
			<>
				<div className="block sm:hidden">
					{!isExpanded ? (
						<Button
							variant="ghost"
							size="icon"
							onClick={handleToggle}
							className={cn(
								'h-9 w-9 transition-all duration-200 ease-out',
								'hover:scale-110 hover:bg-accent/80',
								'active:scale-95',
								'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
							)}
							aria-label="Open search"
						>
							<Search className="h-4 w-4 transition-transform duration-200" />
						</Button>
					) : (
						<div
							className={cn(
								'fixed inset-0 z-50 transition-all duration-300 ease-out',
								isExpanded ? 'opacity-100' : 'opacity-0 pointer-events-none',
							)}
						>
							<div
								onClick={handleClose}
								className={cn(
									'absolute inset-0 bg-background/10 backdrop-blur-xs transition-all duration-300',
									isExpanded ? 'opacity-100' : 'opacity-0',
								)}
							/>

							<div
								className={cn(
									'absolute top-0 left-0 right-0 bg-background border-b shadow-lg',
									'transform transition-all duration-300 ease-out',
									isExpanded
										? 'translate-y-0 opacity-100'
										: '-translate-y-full opacity-0',
								)}
							>
								<div className="p-4">
									<div className="flex items-center gap-3">
										<div
											className={cn(
												'relative flex-1 transform transition-all duration-300 ease-out',
												isExpanded
													? 'translate-x-0 opacity-100 delay-100'
													: '-translate-x-4 opacity-0',
											)}
										>
											<Input
												{...rest}
												ref={ref}
												value={value}
												type="search"
												className={cn(
													'border-0 bg-muted/50 focus:bg-background',
													'transition-all duration-200 ease-out',
													'focus:shadow-md focus:scale-[1.02]',
													className,
												)}
												onChange={onChange}
												placeholder={placeholder}
												autoFocus
											/>
										</div>

										<Button
											variant="ghost"
											size="icon"
											onClick={handleClose}
											title="Close search"
											aria-label="Close search"
										>
											<X className="h-4 w-4 transition-transform duration-200" />
										</Button>
									</div>
								</div>
							</div>
						</div>
					)}
				</div>

				<div className="hidden sm:block lg:hidden w-full">
					<div className="relative flex items-center transition-all duration-300 ease-out">
						<Input
							{...rest}
							ref={ref}
							value={value}
							type="search"
							className={cn(
								'flex-1 transition-all duration-200 ease-out group',
								'focus:shadow-md focus:scale-[1.02] focus:bg-background',
								'hover:bg-muted/50',
								className,
								{
									'pl-10': iconProps?.left,
									'pr-10': iconProps?.right && !iconProps?.left,
								},
							)}
							onChange={onChange}
							placeholder={placeholder}
						/>
					</div>
				</div>

				<div className="hidden lg:block w-full">
					<div
						className={cn(
							'relative flex items-center transition-all duration-300 ease-out',
							'w-full',
						)}
					>
						<Input
							{...rest}
							ref={ref}
							value={value}
							type="search"
							className={cn(
								'flex-1 transition-all duration-200 ease-out group',
								'focus:scale-[1.01] focus:bg-background',
								'hover:bg-muted/30 hover:shadow-sm w-full',
								className,
								{
									'pl-10': iconProps?.left,
									'pr-10': iconProps?.right && !iconProps?.left,
								},
							)}
							onChange={onChange}
							placeholder={placeholder}
						/>
					</div>
				</div>
			</>
		);
	},
);

SearchInputComponent.displayName = 'SearchInputComponent';

export { SearchInputComponent };
