// @ts-check

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';

// https://astro.build/config
export default defineConfig({
	site: 'https://yona-blog.vercel.app',
	output: 'server',
	adapter: vercel(),
	integrations: [mdx(), sitemap({ filter: (page) => !new URL(page).pathname.replace(/\/$/, "").endsWith("/my-shuoshuo") })],
});