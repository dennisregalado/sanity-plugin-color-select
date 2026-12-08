import type {JSX} from 'react'
import type {ObjectFieldProps} from 'sanity'
// No public equivalent: v7's docs suggest `props.renderDefault(props)`, which brings back the
// nested object fieldset this component exists to avoid. Not semver-protected; loaded lazily.
import {FormField} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'

/**
 * Renders the color object like a primitive field: a flat `FormField` around the input,
 * instead of the default object `FormFieldSet` with its indented left rule.
 */
export function ColorField(props: ObjectFieldProps): JSX.Element {
  return (
    <FormField
      __internal_comments={props.__internal_comments}
      __internal_slot={props.__internal_slot}
      __unstable_presence={props.presence}
      changedFromBaseVariant={props.changedFromBaseVariant}
      deprecated={props.schemaType.deprecated}
      description={props.description}
      inputId={props.inputId}
      level={props.level}
      path={props.path}
      title={props.title}
      validation={props.validation}
    >
      {props.children}
    </FormField>
  )
}
