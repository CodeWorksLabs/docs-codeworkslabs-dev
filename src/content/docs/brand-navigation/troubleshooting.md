---
title: Fix a problem
description: Find missing links, apply saved changes, fix placement and restore inherited colors.
editUrl: https://github.com/CodeWorksLabs/docs-codeworkslabs-dev/edit/main/src/content/docs/brand-navigation/troubleshooting.md
---

## The component does not appear

Check that **Enabled?** is on and Brand Navigation is attached to the theme you are actually viewing. On a preview theme, reopen its Preview. Add a usable navigation item or visible brand name/logo, then refresh the page.

On mobile, `mobile_mode` `hidden` hides the navigation bar and its Discourse-header links. Brand Navigation is also intentionally absent from supported embedded discussions.

## I saved a change but the forum looks the same

Select **Save Changes** in `navigation_items`, then refresh the forum or preview tab. An already-open page can keep its old navigation settings. Confirm you edited the component attached to the theme you are viewing.

For new-tab behavior, **Target** `_blank` opens a new tab; `_self` uses the same tab. Save and refresh before testing either choice.

## Navigation will not save

Read the validation or save error and correct the reported problem before trying again. The [post-RC6 Git update](../release-notes/#post-rc6-git-updates) brings navigation-editor save errors into view and focuses them. This makes the failure easier to find; it does not mean the attempted changes were saved.

If a request was interrupted, inspect the persisted settings before resubmitting. Include the exact component commit and Discourse version in a support report; the fixed RC6 download and a newer Git-installed component can differ.

## Return an individual icon to Theme colors

In **Appearance → Individual icon colors**, choose **Theme** for Normal, Hover/focus, or both, then select **Save icon colors**. Those native selects do not have a clear button. Separately, in the navigation-items object editor, the later Git update makes clearing **Icon color source** or **Icon hover/focus color source** select Theme for that state. It does not clear the other state's choice. The fixed RC6 tag predates that object-editor fix.

## Section does not move my header link

**Section** controls left/right placement in the brand bar. For a link with **Surface** `site_header`, use **Site-header alignment**: `left` beside the logo or `right` before the header controls. Both positions precede Sign Up and Log In. Save and refresh.

## A link or submenu is missing

Check its **Audience**, **Device visibility** and URL. Every child needs a label and URL. An item can be hidden by its own rule even when its parent is visible.

A `site_header` item must be a direct link: no children and no `group` behavior. Text-only links use **Site-header presentation** `label_only` and do not need an icon. For `icon_only`, check the icon name and `custom_font_awesome_icons`; an unavailable icon hides that link. Keep a meaningful Label for every presentation.

## Changing icon colors does not change the text

Use **Discourse header — link text** and **link text on hover/focus** in Appearance for text colors. The **icons** rows control icons separately. Enter a hex value directly in the corresponding setting, or turn on **Custom**, choose a color and select **Save colors**.

To follow the theme again, clear the setting or turn Custom off for that row and save. **Inherit all** clears and saves all eleven color overrides. Check light and dark palettes; a custom color remains fixed in both.

## Submenu text disappears on the highlight

Choose a contrasting **Submenu hover text color**. For example, normal navy text (`#002147`) needs a different color such as white (`#FFFFFF`) over a navy highlight. Leaving this setting blank keeps the normal submenu text color on hover and keyboard focus.

## Header icons look missing or too small

Check **Header icon size desktop** and **Header icon size mobile**. Values are pixels: `1` means 1px. Use **Reset** or `0` to restore the theme default.

## Mobile controls feel crowded

Use `mobile_mode` `menu`, shorten labels and show fewer header links on phones. Move lower-priority destinations into a submenu or set them desktop-only. Long text can be truncated and logos compact; the header still needs room for Discourse's own controls.

## A bundle will not import

Use a `.json` file exported by Brand Navigation and read the validation message before changing any values. It should contain the complete bundle, not just the navigation array. Upload logos separately; their identifiers do not transfer between sites.

If the import response was interrupted, reload the component settings and inspect the saved values before trying again. See [Back up or move settings](../configuration-bundles/) for the complete workflow and limits.

## Ask for help

Start with [Brand Navigation community Support](https://forum.codeworkslabs.dev/c/47) for setup help or troubleshooting. The [administrator reference](/brand-navigation/source/administrator-guide/#troubleshooting) has more detail.

When reporting a problem, include your component version or commit, Discourse version, active theme, browser/device, sign-in state, expected result and steps to reproduce. Share only settings or console output with sensitive information removed.

Use [Brand Navigation GitHub Issues](https://github.com/CodeWorksLabs/brand-navigation/issues) for bug reports, compatibility problems and documentation corrections. Do not report an undisclosed vulnerability in a public topic or issue; use the [private security-reporting route](/brand-navigation/security/) instead.
