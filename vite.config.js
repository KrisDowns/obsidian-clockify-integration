import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import sveltePreprocess from 'svelte-preprocess';
import path from 'path';

// This is the final, robust configuration that includes the
// svelte preprocessor for handling component styles.
export default defineConfig({
    plugins: [
        svelte({
            // This is the crucial line that enables style processing.
            preprocess: sveltePreprocess(),
        }),
    ],
    build: {
        lib: {
            entry: path.resolve(process.cwd(), 'src/main.ts'),
                            fileName: () => 'main.js',
                            formats: ['cjs'],
        },
        rollupOptions: {
            external: ['obsidian', 'moment'],
            output: {
                assetFileNames: (assetInfo) => {
                    if (assetInfo.name === 'style.css') {
                        return 'styles.css';
                    }
                    return assetInfo.name;
                },
            },
        },
        emptyOutDir: false,
        outDir: '.',
    },
});
