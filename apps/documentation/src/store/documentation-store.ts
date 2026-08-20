import type { IDocumentationMenuHierarchy } from '@esm-front/shared/types';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface DocsMenuState {
	menuHierarchy: Array<IDocumentationMenuHierarchy>;
	setMenuHierarchy: (menuHierarchy: Array<IDocumentationMenuHierarchy>) => void;
	findMenuBySlug: (slug: string) => IDocumentationMenuHierarchy | undefined;
}

const useDocsMenuStore = create<DocsMenuState>()(
	persist(
		(set, get) => ({
			menuHierarchy: [],
			setMenuHierarchy: (menuHierarchy) => set({ menuHierarchy }),
			findMenuBySlug: (slug: string) => {
				const { menuHierarchy } = get();

				const findRecursive = (
					menus: Array<IDocumentationMenuHierarchy>,
				): IDocumentationMenuHierarchy | undefined => {
					for (const menu of menus) {
						if (menu.slug === slug) {
							return menu;
						}

						if (menu.children && menu.children.length > 0) {
							const found = findRecursive(menu.children);
							if (found) return found;
						}
					}
					return undefined;
				};

				return findRecursive(menuHierarchy);
			},
		}),
		{
			name: 'docs-menu-storage',
			partialize: (state) => ({ menus: state.menuHierarchy }),
		},
	),
);

export default useDocsMenuStore;
