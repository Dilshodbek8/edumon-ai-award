import { ToastContainer, type ToastContainerProps } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './toaster.css';

export function Toaster({
	position = 'top-center',
	autoClose = 3000,
	hideProgressBar = false,
	newestOnTop = false,
	closeOnClick = false,
	rtl = false,
	pauseOnFocusLoss = true,
	draggable = true,
	pauseOnHover = true,
	className,
	...props
}: ToastContainerProps) {
	return (
		<ToastContainer
			position={position}
			autoClose={autoClose}
			hideProgressBar={hideProgressBar}
			newestOnTop={newestOnTop}
			closeOnClick={closeOnClick}
			rtl={rtl}
			pauseOnFocusLoss={pauseOnFocusLoss}
			draggable={draggable}
			className="text-sm text-foreground"
			pauseOnHover={pauseOnHover}
			{...props}
		/>
	);
}
