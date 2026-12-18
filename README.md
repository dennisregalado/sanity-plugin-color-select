# sanity-plugin-color-select

A Sanity Studio color field built like a link picker: one input, a popover, and **shared color presets** your whole dataset references.

- **Color presets**: documents with a title and a color. Pick one and the field stores a weak reference _and_ a snapshot of the color, so GROQ never has to dereference.
- **Picker**: saturation/brightness area, hue and opacity sliders, HEX / RGB / HSL / OKLCH inputs, an eyedropper (Chromium) and copy to clipboard.
- **Search or paste**: type a preset's title or hex to search presets, or paste any CSS color (`#AE2525`, `rgb(…)`, `hsl(…)`, `oklch(…)`) to apply it immediately.
- **Save as preset** inline: turn the current color into a preset right from the field, then name it.
- **Modes**: presets only, picker only, or both.
- **Portable Text** text-color and highlight marks with the same UI.
- **A GROQ-friendly value**: `css`, `hex`, `alpha`, `rgb`, `hsl`, `hsv` and `oklch`, written by the Studio so your frontend doesn't convert anything.

## Install

```sh
npm install sanity-plugin-color-select
```

**Requirements:** Sanity Studio 7, React 19.3.1 or later and Node.js 22.21 or later. `@sanity/ui` (v4) and `@sanity/icons` (v5) are peer dependencies, and `sanity` already installs them, so there's nothing else to add. The plugin uses your Studio's copy.

| Studio   | Plugin version                                       |
| -------- | ---------------------------------------------------- |
| Sanity 7 | 0.4.x (latest)                                       |
| Sanity 6 | 0.3.x (`npm install sanity-plugin-color-select@0.3`) |
| Sanity 5 | 0.2.x (`npm install sanity-plugin-color-select@0.2`) |

```ts
// sanity.config.ts
import {defineConfig} from 'sanity'
import {colorPicker} from 'sanity-plugin-color-select'

export default defineConfig({
  // ...
  plugins: [colorPicker()],
})
```

## Usage

```ts
import {defineField} from 'sanity'

defineField({
  name: 'background',
  title: 'Background',
  type: 'colorPicker',
})
```

### Options

Pass options to the plugin to set defaults for every field. A field's `options` override them.

```ts
colorPicker({
  format: 'hex', // 'hex' | 'rgb' | 'hsl' | 'oklch'
  alpha: true,
  paletteOnly: false,
  pickerOnly: false,
  presetType: 'colorPreset',
})

defineField({
  name: 'brandColor',
  type: 'colorPicker',
  options: {paletteOnly: true},
})
```

| Option        | Default         |                                                                                                                                                             |
| ------------- | --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `format`      | `'hex'`         | How `value.css` is written, and the picker's starting input mode.                                                                                           |
| `alpha`       | `true`          | Show the opacity slider and keep alpha in the value.                                                                                                        |
| `paletteOnly` | `false`         | Only presets: no picker, no custom colors, no saving. A custom value fails validation.                                                                      |
| `pickerOnly`  | `false`         | Only the picker: no presets, search, saving or references. Wins over `paletteOnly`.                                                                         |
| `channels`    | all four        | Which of `rgb`, `hsl`, `hsv` and `oklch` to store next to `css`, `hex` and `alpha`. See [Stored value](#stored-value).                                      |
| `presetType`  | `'colorPreset'` | Name of the preset document type (plugin-level only).                                                                                                       |
| `presets`     | —               | Field-level only. Limit the field to these preset document IDs, in this order. Saving new presets from the field is off, and other presets fail validation. |

Limit a field to some presets, e.g. backgrounds that must stay dark under light text:

```ts
defineField({
  name: 'background',
  type: 'colorPicker',
  options: {paletteOnly: true, presets: ['colorPreset-charcoal', 'colorPreset-oxide']},
})
```

### Color presets

The plugin registers a `colorPreset` document type with a `title` and a `color`. Add it to your structure if you want a list of presets:

```ts
S.documentTypeListItem('colorPreset').title('Color presets')
```

Editors can also create presets from any color field: pick a color, click **Save as preset**, and name it.

### Portable Text marks

Add text color and highlight to a block's annotations:

```ts
defineArrayMember({
  type: 'block',
  marks: {
    annotations: [{type: 'colorText'}, {type: 'colorHighlight'}],
  },
})
```

In the Studio editor, text color marks show in their color and highlight marks show their background. Each mark stores the same object as a field.

## Stored value

```ts
{
  _type: 'colorPicker',
  // Only when a preset was picked:
  reference: {_type: 'reference', _ref: '…', _weak: true},
  value: {
    _type: 'colorPickerValue',
    css: '#AE2525', // in the field's `format`, ready to use
    hex: '#AE2525', // always 6-digit, without alpha
    alpha: 1,
    rgb: {r: 174, g: 37, b: 37, a: 1},
    hsl: {h: 0, s: 0.649, l: 0.414, a: 1},
    hsv: {h: 0, s: 0.787, v: 0.682, a: 1},
    oklch: {l: 0.492, c: 0.173, h: 26.4, a: 1},
  },
}
```

A preset's `color` has the same `colorPickerValue` shape.

Every stored path counts toward your plan's [attribute limit](https://www.sanity.io/docs/content-lake/attribute-limit), and each color field stores about 22. To keep only `css`, `hex` and `alpha` (5), pass `channels: []`, or list the formats your frontend reads (e.g. `['oklch']`):

```ts
colorPicker({channels: []})
```

Values written before keep their extra formats until the field is changed. Without `hsv`, a grey reopens in the picker with a red hue, because hex carries no hue for greys. The color itself doesn't change.

When a field references a preset, `value` is a snapshot of the preset's color, taken when the preset was picked. Opening a document never writes to it; it's refreshed the next time an editor changes the field. If a preset's color may change after it's been picked, read the live color first:

```groq
"background": coalesce(background.reference->color.css, background.value.css)
```

## GROQ

```groq
*[_type == "page"][0]{
  "background": coalesce(background.reference->color.css, background.value.css),
  "backgroundName": background.reference->title,
  "backgroundRgb": background.value.rgb,
}
```

Portable Text marks:

```groq
content[]{
  ...,
  markDefs[]{
    ...,
    _type in ["colorText", "colorHighlight"] => {"color": value.css}
  }
}
```

## Utilities

The color helpers the input uses are exported for frontends that need them:

```ts
import {parseColor, formatColor} from 'sanity-plugin-color-select'

formatColor(parseColor('#AE2525')!, 'oklch') // 'oklch(49.2% 0.173 26.4)'
```

## Releasing

Releases are published to npm by GitHub Actions ([`publish.yml`](.github/workflows/publish.yml)); nobody runs `npm publish` locally.

1. Bump `version` in `package.json` in your PR.
2. Merge it to `main`. The workflow runs lint, typecheck and build, publishes that version to npm with provenance, then tags `v<version>` and creates a GitHub release. Prerelease versions (e.g. `1.0.0-beta.1`) publish under the `next` dist-tag.

Merges that don't change the version publish nothing. To retry a failed publish, run the workflow from the Actions tab.

## License

MIT © Dennis Regalado
