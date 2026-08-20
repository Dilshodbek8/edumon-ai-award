import { useColorMode } from '@esm-front/shared/hooks';
import { MoonIcon, SunIcon } from 'lucide-react';

export function ThemeSwitch() {
	const [colorMode, setColorMode] = useColorMode();
	return (
		<button
			type="button"
			className="fixed right-5 bottom-5 flex h-[3rem] w-[3rem] items-center justify-center rounded-full border border-opacity-40 bg-background bg-opacity-80 shadow-2xl backdrop-blur-[0.5rem] transition-all hover:scale-[1.15] dark:bg-gray-950"
			onClick={() => {
				if (typeof setColorMode === 'function') {
					setColorMode(colorMode === 'light' ? 'dark' : 'light');
				}
			}}
		>
			{colorMode === 'light' ? <MoonIcon /> : <SunIcon />}
		</button>
	);
}
