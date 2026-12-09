import type {CSSProperties, JSX} from 'react'
import type {BlockAnnotationProps} from 'sanity'
import {styled} from 'styled-components'

import type {ColorPickerValue} from './types'

const COLOR_VAR = '--color-select-mark'

/**
 * Studio's default annotation (`renderDefault`) is a span that sets its own `color` and
 * `background-color` from the theme, so a color on a wrapper never reaches the text. These rules
 * target that span, the wrapper's only child. `:where()` keeps them at one class and one element:
 * enough to beat the span's own class, but not its `[data-warning]`, `[data-error]` and
 * `[data-custom-markers]` backgrounds, so validation tints still show over a highlight. The dashed
 * underline, click to open and the annotation toolbar are untouched.
 *
 * The color travels in a custom property on the wrapper, which paints nothing itself: setting
 * `background-color` on both spans would paint a translucent color twice. Without a color the
 * wrapper has no `data-mode`, the rules don't apply, and the mark looks like any annotation.
 */
const Mark = styled.span`
  &:where([data-mode='text']) > span {
    color: var(${COLOR_VAR});
  }
  &:where([data-mode='highlight']) > span {
    background-color: var(${COLOR_VAR});
  }
`

/** Renders a color mark in the Portable Text editor in its actual color. */
export function ColorAnnotation(
  props: BlockAnnotationProps & {mode: 'text' | 'highlight'},
): JSX.Element {
  const {mode, ...rest} = props
  const css = (rest.value as ColorPickerValue | undefined)?.value?.css
  // Always the same wrapper, so the default annotation isn't remounted when a color is first set.
  return (
    <Mark
      data-mode={css ? mode : undefined}
      style={css ? ({[COLOR_VAR]: css} as CSSProperties) : undefined}
    >
      {rest.renderDefault(rest)}
    </Mark>
  )
}
