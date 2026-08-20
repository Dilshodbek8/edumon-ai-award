/// <reference types="vite/client" />

// This is used only for Vite projects in the monorepo
interface ImportMetaEnv {
	readonly [key: `VITE_${string}`]: string;
}

interface ImportMeta {
	readonly env: ImportMetaEnv;
}
