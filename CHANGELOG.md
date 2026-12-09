# Changelog

## 0.4.0

### Breaking

- **Requires Sanity Studio v7.** Peer dependencies are now `sanity@^7.0.0`, `react@^19.3.1` and `react-dom@^19.3.1`, and `engines.node` is `>=22.21`. Studio v6 projects should stay on 0.3.x.

### Changed

- No change to the plugin's public API: `colorPicker()`, its options, the stored value and the exported helpers and types are the same as in 0.3.x.
- The preset reference row, preset list and search results render with public Studio APIs (`DefaultPreview`, `useDocumentPreviewStore`, `useDocumentStore`) instead of preview internals that v7 moved out of `sanity`. They look the same as before.
- `styled-components` (`^6.7.0`, the range Studio v7 itself requires) is now a peer dependency.
- The flat field wrapper still uses Studio's `FormField`, which v7 only exports from its private internals entry. It is now loaded on demand, so that entry stays out of the Studio's initial load. The first time a color field renders, Studio's default field shows for a moment while it loads.

### Fixed

- Text color and highlight marks now show their color in the Portable Text editor. Studio's default annotation sets its own text and background color, which hid the color the plugin set around it. The default annotation is otherwise unchanged: dashed underline, click to edit, toolbar, and the warning and error backgrounds, which still show over a highlight.

## 0.3.1

- Render the color field flat, like a string or select field, instead of as a nested object fieldset.

## 0.3.0

- Require Sanity 6. `@sanity/ui` and `@sanity/icons` are peer dependencies.
