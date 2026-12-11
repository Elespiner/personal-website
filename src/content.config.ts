import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { defineConfig } from 'astro/config';

const posts = defineCollection({
    loader: glob({
        base: "./src/content/posts",
        pattern: "**/*.md"
    }),

    schema: z.object({
        title: z.string(),
        description: z.string(),
        pubDate: z.coerce.date(),
        writeDate: z.coerce.date().optional(),
        tags: z.array(z.string()).default([]),
        type: z.enum(["essay", "article", "note", "project", "review"]),
        lang: z.enum(["es", "en"])
    })
});

export default defineConfig({
    i18n: {
        locales: ['es', 'en'],
        defaultLocale: 'es',
        routing: {
            prefixDefaultLocale: true
        }
    }
});

export const collections = { posts };
