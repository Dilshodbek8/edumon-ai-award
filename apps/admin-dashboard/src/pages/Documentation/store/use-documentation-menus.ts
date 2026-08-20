import type { DocsMenu } from '@esm-front/shared/types';
import { create } from 'zustand';

interface DocumentationMenusStore {
	menus: DocsMenu[];
	setMenus: (menus: DocsMenu[]) => void;
}

export const useDocumentationMenusStore = create<DocumentationMenusStore>(
	(set) => ({
		menus: [],
		setMenus: (menus) => set({ menus }),
	}),
);
