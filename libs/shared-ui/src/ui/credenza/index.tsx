import * as React from 'react';

import { useMediaQuery } from '@esm-front/shared/hooks';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import { cn } from '../../lib/utils';
import {
	Drawer,
	DrawerClose,
	DrawerContent,
	DrawerContentWithoutClose,
	DrawerContentWithoutOverlay,
	DrawerDescription,
	DrawerFooter,
	DrawerHeader,
	DrawerTitle,
	DrawerTrigger,
} from '../drawer';
import {
	Sheet,
	SheetClose,
	SheetContent,
	SheetContentWithoutClose,
	SheetContentWithoutOverlay,
	SheetDescription,
	SheetFooter,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from '../sheet';

interface BaseProps {
	children: React.ReactNode;
}

interface RootCredenzaProps extends BaseProps {
	open?: boolean;
	onOpenChange?: (open: boolean) => void;
	modal?: boolean;
}

interface CredenzaProps extends BaseProps {
	className?: string;
	asChild?: boolean;
	disabled?: boolean;
}

const CredenzaContext = React.createContext<{ isDesktop: boolean }>({
	isDesktop: false,
});

const useCredenzaContext = () => {
	const context = React.useContext(CredenzaContext);
	if (!context) {
		throw new Error(
			'Credenza components cannot be rendered outside the Credenza Context',
		);
	}
	return context;
};

const MATCHES = '(min-width: 768px)';

const Credenza = ({ children, ...props }: RootCredenzaProps) => {
	const isDesktop = useMediaQuery(MATCHES);
	const Credenza = isDesktop ? Sheet : Drawer;

	return (
		<CredenzaContext.Provider value={{ isDesktop }}>
			<Credenza {...props}>{children}</Credenza>
		</CredenzaContext.Provider>
	);
};

const CredenzaTrigger = ({
	className,
	children,
	disabled,
	...props
}: CredenzaProps) => {
	const { isDesktop } = useCredenzaContext();
	const CredenzaTrigger = isDesktop ? SheetTrigger : DrawerTrigger;

	return (
		<CredenzaTrigger disabled={disabled} className={className} {...props}>
			{children}
		</CredenzaTrigger>
	);
};

const CredenzaClose = ({ className, children, ...props }: CredenzaProps) => {
	const { isDesktop } = useCredenzaContext();
	const CredenzaClose = isDesktop ? SheetClose : DrawerClose;

	return (
		<CredenzaClose className={className} {...props}>
			{children}
		</CredenzaClose>
	);
};

const CredenzaContent = ({ className, children, ...props }: CredenzaProps) => {
	const { isDesktop } = useCredenzaContext();
	const CredenzaContent = isDesktop ? SheetContent : DrawerContent;

	return (
		<CredenzaContent className={className} {...props}>
			<VisuallyHidden>
				<CredenzaTitle>Dialog Content</CredenzaTitle>
				<CredenzaDescription>
					This is a hidden description for screen readers.
				</CredenzaDescription>
			</VisuallyHidden>
			{children}
		</CredenzaContent>
	);
};

const CredenzaDescription = ({
	className,
	children,
	...props
}: CredenzaProps) => {
	const { isDesktop } = useCredenzaContext();
	const CredenzaDescription = isDesktop ? SheetDescription : DrawerDescription;

	return (
		<CredenzaDescription className={className} {...props}>
			{children}
		</CredenzaDescription>
	);
};

const CredenzaHeader = ({ className, children, ...props }: CredenzaProps) => {
	const { isDesktop } = useCredenzaContext();
	const CredenzaHeader = isDesktop ? SheetHeader : DrawerHeader;

	return (
		<CredenzaHeader className={className} {...props}>
			{children}
		</CredenzaHeader>
	);
};

const CredenzaTitle = ({ className, children, ...props }: CredenzaProps) => {
	const { isDesktop } = useCredenzaContext();
	const CredenzaTitle = isDesktop ? SheetTitle : DrawerTitle;

	return (
		<CredenzaTitle className={className} {...props}>
			{children}
		</CredenzaTitle>
	);
};

const CredenzaBody = ({ className, children, ...props }: CredenzaProps) => {
	return (
		<div className={cn('px-4 md:px-0', className)} {...props}>
			{children}
		</div>
	);
};

const CredenzaFooter = ({ className, children, ...props }: CredenzaProps) => {
	const { isDesktop } = useCredenzaContext();
	const CredenzaFooter = isDesktop ? SheetFooter : DrawerFooter;

	return (
		<CredenzaFooter className={className} {...props}>
			{children}
		</CredenzaFooter>
	);
};

const CredenzaContentWithoutClose = ({
	className,
	children,
	...props
}: CredenzaProps) => {
	const { isDesktop } = useCredenzaContext();
	const CredenzaContentWithoutClose = isDesktop
		? SheetContentWithoutClose
		: DrawerContentWithoutClose;

	return (
		<CredenzaContentWithoutClose className={className} {...props}>
			{children}
		</CredenzaContentWithoutClose>
	);
};

const CredenzaContentWithoutOverlay = ({
	children,
	className,
}: CredenzaProps) => {
	const { isDesktop } = useCredenzaContext();
	const CredenzaContentWithoutOverlay = isDesktop
		? SheetContentWithoutOverlay
		: DrawerContentWithoutOverlay;

	return (
		<CredenzaContentWithoutOverlay className={className}>
			{children}
		</CredenzaContentWithoutOverlay>
	);
};

export {
	Credenza,
	CredenzaBody,
	CredenzaClose,
	CredenzaContent,
	CredenzaContentWithoutClose,
	CredenzaContentWithoutOverlay,
	CredenzaDescription,
	CredenzaFooter,
	CredenzaHeader,
	CredenzaTitle,
	CredenzaTrigger,
};
