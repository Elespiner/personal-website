// @ts-check
import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://pablo.pabloguzman.workers.dev',
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [rehypeKatex]
    }),
    syntaxHighlight: "shiki",
    shikiConfig: {
      langs: ["julia"],
      theme: "github-dark"
    }
  },

  integrations: [sitemap()]
});