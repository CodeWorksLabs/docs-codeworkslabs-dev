import { starlightAnalytics } from '@codeworkslabs/astro-analytics/starlight';
import { analyticsOptions } from './analytics.config.mjs';
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";

export default defineConfig({
  site: "https://docs.codeworkslabs.dev",
  integrations: [
    starlight({
      plugins: [starlightAnalytics(analyticsOptions)],
      title: "CodeWorksLabs Docs",
      favicon: "/brand/favicon-v1.svg",
      lastUpdated: true,
      customCss: ["./src/styles/custom.css"],
      components: {
        Header: "./src/components/Header.astro",
        Footer: "./src/components/Footer.astro",
      },
      head: [
        { tag: "link", attrs: { rel: "icon", href: "/brand/favicon-v1-32.png", type: "image/png", sizes: "32x32" } },
        { tag: "link", attrs: { rel: "icon", href: "/brand/favicon-v1-16.png", type: "image/png", sizes: "16x16" } },
        { tag: "link", attrs: { rel: "shortcut icon", href: "/favicon.ico" } },
        { tag: "link", attrs: { rel: "apple-touch-icon", href: "/apple-touch-icon.png", sizes: "180x180" } },
        { tag: "meta", attrs: { property: "og:image", content: "https://docs.codeworkslabs.dev/media/codeworkslabs-systems-768.png" } },
        { tag: "meta", attrs: { property: "og:image:width", content: "768" } },
        { tag: "meta", attrs: { property: "og:image:height", content: "512" } },
        { tag: "meta", attrs: { property: "og:image:type", content: "image/png" } },
        { tag: "meta", attrs: { property: "og:image:alt", content: "Abstract CodeWorksLabs artwork depicting connected systems and product architecture." } },
        { tag: "meta", attrs: { name: "twitter:card", content: "summary_large_image" } },
        { tag: "meta", attrs: { name: "twitter:image", content: "https://docs.codeworkslabs.dev/media/codeworkslabs-systems-768.png" } },
        { tag: "meta", attrs: { name: "twitter:image:alt", content: "Abstract CodeWorksLabs artwork depicting connected systems and product architecture." } },
      ],
      social: [
        { icon: "blueSky", label: "CodeWorksLabs on Bluesky", href: "https://bsky.app/profile/codeworkslabs.bsky.social" },
        { icon: "discord", label: "CodeWorksLabs on Discord", href: "https://discord.gg/MuddQ27tME" },
        { icon: "github", label: "CodeWorksLabs on GitHub", href: "https://github.com/CodeWorksLabs" },
        { icon: "mastodon", label: "CodeWorksLabs on Mastodon", href: "https://mastodon.social/@CodeWorksLabs" },
        { icon: "reddit", label: "CodeWorksLabs on Reddit", href: "https://www.reddit.com/r/CodeWorksLabs/" },
        { icon: "x.com", label: "CodeWorksLabs on X", href: "https://x.com/codeworkslabs" },
        { icon: "youtube", label: "CodeWorksLabs on YouTube", href: "https://www.youtube.com/@codeworkslabs" },
      ],
      sidebar: [
        {
          label: "CodeWorksLabs",
          items: [
            { label: "Documentation home", slug: "index" },
            { label: "Products", link: "https://codeworkslabs.dev/products/" },
            { label: "Platforms", link: "https://codeworkslabs.dev/platforms/" },
            { label: "Demos", link: "https://demo.codeworkslabs.dev/" },
            { label: "Blog", link: "https://codeworkslabs.dev/blog/" },
            { label: "Support", link: "https://codeworkslabs.dev/support/" },
            { label: "Forum", link: "https://forum.codeworkslabs.dev/" },
          ],
        },
        {
          label: "Discourse",
          collapsed: true,
          items: [
            {
              label: "Brand Navigation",
              collapsed: true,
              items: [
                { label: "Overview", slug: "brand-navigation" },
                { label: "Preview", slug: "brand-navigation/preview" },
                { label: "Settings screenshots", slug: "brand-navigation/screenshots" },
                { label: "Install", slug: "brand-navigation/install" },
                { label: "Add links, menus and colors", slug: "brand-navigation/configure" },
                { label: "Back up or move settings", slug: "brand-navigation/configuration-bundles" },
                { label: "Update Brand Navigation", slug: "brand-navigation/updates-and-compatibility" },
                { label: "Replace another component", slug: "brand-navigation/migration-and-rollback" },
                { label: "Fix a problem", slug: "brand-navigation/troubleshooting" },
                { label: "Support", slug: "brand-navigation/support" },
                { label: "What's new", slug: "brand-navigation/release-notes" },
                { label: "Security", slug: "brand-navigation/security" },
                { label: "Attribution & license", slug: "brand-navigation/attribution-and-license" },
                {
                  label: "Technical reference",
                  collapsed: true,
                  items: [
                    { label: "Administrator guide", slug: "brand-navigation/source/administrator-guide" },
                    { label: "Product scope", slug: "brand-navigation/source/product-scope" },
                    { label: "Architecture", slug: "brand-navigation/source/architecture" },
                    { label: "Testing record", slug: "brand-navigation/source/testing-record" },
                    { label: "Migration record", slug: "brand-navigation/source/migration-record" },
                    { label: "Complete changelog", slug: "brand-navigation/source/complete-changelog" },
                    { label: "Known issues", slug: "brand-navigation/known-issues" },
                    { label: "Release procedure", slug: "brand-navigation/release-procedure" },
                    { label: "RC5 release record", slug: "brand-navigation/rc5-release-record" },
                    { label: "Attribution", slug: "brand-navigation/source/attribution" },
                    { label: "Provenance", slug: "brand-navigation/source/provenance" },
                    { label: "Security policy", slug: "brand-navigation/source/security-policy" },
                  ],
                },
              ],
            },
            { label: "DiscussionBridge docs", link: "https://docs.discussionbridge.dev/" },
          ],
        },
        {
          label: "Astro",
          collapsed: true,
          items: [
            {
              label: "Analytics for Astro",
              collapsed: false,
              items: [
                { label: "Overview", slug: "analytics-for-astro" },
                { label: "Getting started", slug: "analytics-for-astro/getting-started" },
                { label: "Configuration", slug: "analytics-for-astro/configuration" },
                { label: "API reference", slug: "analytics-for-astro/api-reference" },
                { label: "Custom events", slug: "analytics-for-astro/events" },
                { label: "Verify tracking and troubleshoot", slug: "analytics-for-astro/verification-and-troubleshooting" },
                { label: "Starlight", slug: "analytics-for-astro/starlight" },
                { label: "Pageviews and privacy", slug: "analytics-for-astro/runtime-and-safety" },
                { label: "Contributing and testing", slug: "analytics-for-astro/development" },
                { label: "Versions and availability", slug: "analytics-for-astro/versioning-and-releases" },
                { label: "Build updates", slug: "analytics-for-astro/build-updates" },
                { label: "Release notes", slug: "analytics-for-astro/release-notes" },
              ],
            },
            {
              label: "Bluesky Comments for Astro",
              collapsed: true,
              items: [
                { label: "Overview", slug: "astro-bluesky-comments" },
                { label: "Getting started", slug: "astro-bluesky-comments/getting-started" },
                { label: "Operator guide", slug: "astro-bluesky-comments/operator-guide" },
                { label: "Configuration", slug: "astro-bluesky-comments/configuration" },
                { label: "Starlight", slug: "astro-bluesky-comments/starlight" },
                { label: "Verify and troubleshoot", slug: "astro-bluesky-comments/troubleshooting" },
                { label: "Versions and availability", slug: "astro-bluesky-comments/availability" },
              ],
            },
          ],
        },
      ],
      editLink: {
        baseUrl: "https://github.com/CodeWorksLabs/docs-codeworkslabs-dev/edit/main/",
      },
    }),
  ],
});
