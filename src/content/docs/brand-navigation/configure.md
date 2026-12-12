---
title: Add links, menus and colors
description: Add your first link, create a submenu, and choose header placement and colors.
editUrl: https://github.com/CodeWorksLabs/docs-codeworkslabs-dev/edit/main/src/content/docs/brand-navigation/configure.md
---

Open Brand Navigation under **Admin → Appearance → Themes & components**. Work on your [preview theme](../install/) first.

## Settings screenshots

Select a preview to view the full-size screenshot in the [screenshot gallery](../screenshots/), with documentation navigation and return links. These focused views were captured on CodeWorksLabs Forum on December 12, 2026 without changing its settings. The layout can vary with your Discourse version and theme.

<div style="display: flex; flex-wrap: wrap; gap: 1rem;">
  <figure style="margin: 0; flex: 1 1 14rem; max-width: 20rem;">
    <a href="/brand-navigation/screenshots/#placement-and-brand-identity">
      <img src="/images/brand-navigation/brand-navigation-settings.png" alt="Brand Navigation placement and brand identity settings" width="735" height="551" loading="lazy" style="display: block; width: 100%; height: 12rem; object-fit: cover; object-position: top; border: 1px solid var(--sl-color-gray-5); border-radius: 0.5rem;" />
    </a>
    <figcaption>Placement and brand identity settings</figcaption>
  </figure>
  <figure style="margin: 0; flex: 1 1 14rem; max-width: 20rem;">
    <a href="/brand-navigation/screenshots/#navigation-items-editor">
      <img src="/images/brand-navigation/brand-navigation-menu-editor.png" alt="Native navigation-items editor with a parent menu and submenu links" width="735" height="542" loading="lazy" style="display: block; width: 100%; height: 12rem; object-fit: cover; object-position: top; border: 1px solid var(--sl-color-gray-5); border-radius: 0.5rem;" />
    </a>
    <figcaption>Native editor: parent and submenu links</figcaption>
  </figure>
  <figure style="margin: 0; flex: 1 1 14rem; max-width: 20rem;">
    <a href="/brand-navigation/screenshots/#individual-icon-colors">
      <img src="/images/brand-navigation/brand-navigation-icon-colors.png" alt="Individual icon colors with independent normal and hover/focus sources" width="735" height="580" loading="lazy" style="display: block; width: 100%; height: 12rem; object-fit: cover; object-position: top; border: 1px solid var(--sl-color-gray-5); border-radius: 0.5rem;" />
    </a>
    <figcaption>Individual icon colors: normal and hover/focus</figcaption>
  </figure>
</div>

## Brand identity

Set your brand name, destination and optional logo in the component settings. You can provide separate light- and dark-scheme logos. Check both color schemes and give the brand a meaningful name, including when you display only a logo.

Turn `show_brand` off if you want navigation without a separate brand area.

## Navigation items

Open **navigation_items**. The editor's **+ Menu item** button adds a top-level entry; **+ Submenu item** adds a link beneath one. The supplied configuration already contains examples, so edit an existing entry instead of adding a duplicate.

Select an item and use **↑ Move up** or **↓ Move down** to change its order. Items in the same area (**Surface**) appear in the order listed; submenu items have their own order. Save, then refresh the forum.

In the navigation-items editor, the [post-RC6 Git update](../release-notes/#post-rc6-git-updates) makes clearing **Icon color source** or **Icon hover/focus color source** select **Theme** for that state. Clearing one does not reset the other. This is the object editor's clear control, not a new clear button in Appearance's Individual icon colors panel.

### Add your first link

1. Select the existing **Community** entry, or choose **+ Menu item** if starting empty.
2. Set **Label** to `Community` and **URL** to `/latest`.
3. Choose **Surface** `bar`, **Top-level behavior** `link`, and **Target** `_self`.
4. Select **Save Changes**. The editor stays open so you can continue working.
5. Refresh the forum preview and select Community. It should open the latest topics in the same tab.

Use a path such as `/latest` for a page on your forum, or a full `https://` address for another website. Do not use `#` as a placeholder destination.

### Create a submenu

1. Select the Community entry and choose **+ Submenu item**.
2. Set the child's **Label** to `FAQ`, **URL** to `/faq`, and **Target** to `_self`.
3. Select **Save Changes**, then refresh the preview.

Community still opens `/latest`; its separate arrow opens the submenu containing FAQ. For a heading that only opens a menu, choose **Top-level behavior** `group` instead. Group mode keeps the saved parent URL but does not use it.

Only one submenu level is supported. Every child needs its own label and URL.

## Palette and custom colors

Return to the component's main settings page and find **Appearance**. Start with the theme's colors: leave **Custom** off so Brand Navigation follows its light and dark palettes.

Enter a six-digit hex color directly in its setting field (for example, `#002147`) and save it, or use the optional picker in **Appearance**: turn on **Custom**, choose a color, then select **Save colors**.

All eleven color settings have pickers: navigation-bar background and text/icons; menu highlight background; dropdown background, text/icons and hover/focus text/icons; header icons, link text and their hover/focus colors; and header hover/focus background.

Both methods change the same saved colors. A blank field or an unchecked **Custom** row uses the default. **Inherit all** immediately clears and saves all eleven color overrides; it does not reset sizes. Colors accept a leading `#` or no `#` and are included when you [export a settings backup](../configuration-bundles/).

## Individual icon colors (RC6)

In **Appearance → Individual icon colors**, choose a color source separately for **Normal** and **Hover/focus** on each configured icon, including submenu icons and Discourse-header links.

- **Theme** follows the component’s existing colors.
- **Social brand color** uses a recognized brand swatch; other icons fall back to Theme.
- **Custom** accepts a six-digit hex color, entered directly or selected with the color picker.

Select **Save icon colors** to apply these changes, or **Discard icon-color edits** to abandon them. Save navigation-item edits before changing icon colors; if navigation changes while color edits are pending, discard those edits and start again.

New items default to Social brand color for both states. Upgrading existing items and importing older bundles preserves their previous Theme appearance. Normal and hover/focus remain independent choices. Per-item colors override the shared icon colors; link text, backgrounds and submenu carets keep their existing styling. Brand and custom colors stay fixed across light and dark palettes.

Recognized brands are Bluesky, Discord, Facebook, GitHub, Instagram, Mastodon, Reddit, Twitch, X and YouTube. Other icons can use Theme or Custom.

If saving navigation fails, read the error before retrying. The later Git update brings the navigation editor's save error into view and focuses it; it does not turn a rejected save into a successful one. See [save-error troubleshooting](../troubleshooting/#navigation-will-not-save).

## Discourse header links and icons

For a `site_header` item, choose its **Site-header presentation**:

- `label_only`: text, with no icon required.
- `icon_and_label`: an icon and text. The text remains available if the optional icon is unavailable.
- `icon_only`: a compact icon link. This requires an icon; if that icon is unavailable, the link is omitted until it becomes available.

Keep a clear Label even for icon-only links: it is the link's accessible name. Enter a Font Awesome 6 icon name and include it in `custom_font_awesome_icons` so Discourse loads it. Header entries need a URL and cannot contain children or use `group` behavior.

### Header colors

In **Appearance**, use **Discourse header — icons** and **icons on hover/focus** for icon colors. Use the separate **link text** and **link text on hover/focus** pickers for text. **Link and icon background on hover/focus** controls the highlight behind both. You can also enter colors directly in the corresponding settings above.

Leave each value inherited to follow your theme. Custom colors stay fixed across light/dark palettes, so check readability in both.

### Header sizes

**Header icon size desktop/mobile** and **Header text size desktop/mobile** set independent pixel sizes. Enter `1`–`48`, or use **Reset** / `0` for the theme default. A value of `1` really means 1px and can make an icon look missing. Mobile means Discourse's mobile view, not just a narrow desktop window.

### Add a text link to the Discourse header

Create a separate top-level **Menu item**, with no submenu children:

| Field | Example value |
| --- | --- |
| Label | `Versions & Status` |
| URL | Your actual status-page address; `/about` is a safe example for trying this on your own forum. |
| Top-level behavior | `link` |
| Surface | `site_header` |
| Site-header presentation | `label_only` |
| Site-header alignment | `right` |
| Target | `_self` |

Save and refresh the preview. The text link appears before the header controls, ahead of Sign Up and Log In. Choose alignment `left` to put it beside the forum logo instead. Left and right follow the reading direction on RTL sites.

The option menus display identifiers such as `site_header` and `label_only`; use the values shown above. **Section** moves entries within the brand bar. It does not position links in the Discourse header; use **Site-header alignment** for those.

### Open a link in a new tab

Choose **Target** `_blank`, select **Save Changes**, then refresh the forum page before testing. Use `_self` to keep navigation in the same tab. A forum tab that was already open can retain its previous settings until refreshed.

## Choose who sees a link

**Audience** can be `everyone`, `anonymous` (signed out), or `authenticated` (signed in). **Device visibility** can be `both`, `desktop`, or `mobile`. Check parent and child items separately.

Audience controls visibility, not permission to access the destination. Protect restricted pages with Discourse permissions. Device visibility follows Discourse's device classification; narrowing a desktop browser window does not make it a phone.

## Mobile presentation

Use `mobile_mode` `menu` for a compact menu button, `bar` for the full wrapping bar, or `hidden` to hide Brand Navigation on mobile, including its header links.

For a small screen, start with `menu`, short labels and a few essential header links. Mark less important destinations desktop-only and put the full set in a submenu that mobile visitors can reach. Long header labels may be truncated and logos compact; adding more links does not create more header space.

Before sharing the configuration, test every link while signed in and signed out, on desktop and a phone, and in light and dark modes. Tab through the menus and use Escape to close them. [Fix a problem](../troubleshooting/) if the result is not what you expect, or open the [complete administrator reference](../source/administrator-guide/#settings-reference) for every setting and its [Theme translations section](../source/administrator-guide/#theme-translations) for changing interface wording.
