import {
	createContext,
	type ReactNode,
	useContext,
	useMemo,
	useState,
} from 'react';
import { boardFields, type TBoardFields, type TBoardSettings } from '../config';

export type TBoardSettingsContext = {
	boardFields: TBoardFields;
	settings: TBoardSettings;
	update: (args: Partial<TBoardSettings>) => void;
	reset: () => void;
};

const defaultSettings: TBoardSettings = {
	isBoardMoreObvious: false,
	isOverElementAutoScrollEnabled: true,
	boardScrollSpeed: 'standard',
	columnScrollSpeed: 'standard',
	isFPSPanelEnabled: false,
	isCPUBurnEnabled: false,
	isOverflowScrollingEnabled: true,
};

export const BoardSettingsContext = createContext<TBoardSettingsContext>({
	boardFields,
	settings: defaultSettings,
	update: () => {},
	reset: () => {},
});

export default function BoardSettingsContextProvider({
	children,
}: {
	children: ReactNode;
}) {
	const [settings, setSettings] = useState<TBoardSettings>(defaultSettings);

	const value = useMemo(() => {
		function update(partial: Partial<TBoardSettings>) {
			const updated = { ...settings, ...partial };
			setSettings(updated);
		}

		return {
			boardFields,
			settings,
			update,
			reset: () => update(defaultSettings),
		};
	}, [settings]);

	return (
		<BoardSettingsContext.Provider value={value}>
			{children}
		</BoardSettingsContext.Provider>
	);
}

export function useBoardSettingsContext() {
	const context = useContext(BoardSettingsContext);

	if (!context) {
		throw new Error(
			'useBoardSettingsContext must be used within a BoardSettingsContextProvider.',
		);
	}

	return context;
}
