import {Box, Button, Card, Flex, Skeleton, Spinner, Stack, Text, TextSkeleton} from '@sanity/ui'
import React, {useCallback, useEffect, useMemo, useState, type ReactNode} from 'react'
import {DefaultPreview, useClient} from 'sanity'

import {checkerboard, fromColorValue, storedCss, toHex, type StoredColor} from './color'

const searchableHex = (color: StoredColor) => {
  const parsed = fromColorValue(color)
  return parsed ? toHex(parsed, true).slice(1).toLowerCase() : ''
}
import type {ColorPreset} from './types'

const API_VERSION = '2025-02-19'

/**
 * Like the link picker: keep focus in the field while clicking inside the popover. Otherwise the
 * field's blur clears the search and swaps the popover content before the click lands.
 */
const keepInputFocus = (event: React.MouseEvent) => event.preventDefault()

/** Every published color preset, refetched on demand (palettes are small). */
export function usePresets(type: string, enabled = true, ids?: string[]) {
  const client = useClient({apiVersion: API_VERSION})
  const [colors, setColors] = useState<ColorPreset[] | null>(null)
  const idsKey = ids?.join(',') ?? ''

  const refresh = useCallback(() => {
    if (!enabled) return
    const only = idsKey ? idsKey.split(',') : null
    client
      .withConfig({perspective: 'published'})
      .fetch<ColorPreset[]>(
        '*[_type == $type && (!defined($ids) || _id in $ids)] | order(title asc) {_id, title, color}',
        {type, ids: only},
      )
      // A field's own preset list keeps its given order.
      .then((list) =>
        only ? [...list].sort((a, b) => only.indexOf(a._id) - only.indexOf(b._id)) : list,
      )
      .then(setColors)
      .catch(() => setColors([]))
  }, [client, enabled, idsKey, type])

  useEffect(refresh, [refresh])

  return {colors, refresh, client}
}

const COMPACT_MEDIA_SIZE = 25

/**
 * A one-line row sized like Studio's compact preview: a 25px media box and a truncated title.
 * Studio's own compact preview is internal in v7, and the public `DefaultPreview` is taller.
 */
export function CompactPreview({
  title,
  media,
  isPlaceholder,
}: {
  title?: ReactNode
  media?: ReactNode
  isPlaceholder?: boolean
}): React.JSX.Element {
  const mediaStyle = {width: COMPACT_MEDIA_SIZE, height: COMPACT_MEDIA_SIZE, flex: 'none'}
  return (
    <Flex
      align="center"
      gap={2}
      paddingLeft={1}
      paddingRight={2}
      paddingY={1}
      style={{height: COMPACT_MEDIA_SIZE, boxSizing: 'content-box'}}
    >
      {isPlaceholder ? (
        <Skeleton animated radius={2} style={mediaStyle} />
      ) : (
        media && <Box style={mediaStyle}>{media}</Box>
      )}
      <Box flex={1} style={{minWidth: 0}}>
        {isPlaceholder ? (
          <TextSkeleton animated radius={1} size={1} style={{maxWidth: 160, width: '80%'}} />
        ) : (
          <Text size={1} weight="medium" textOverflow="ellipsis" style={{color: 'inherit'}}>
            {title}
          </Text>
        )}
      </Box>
    </Flex>
  )
}

export function filterPresets(colors: ColorPreset[], query: string): ColorPreset[] {
  const q = query.trim().toLowerCase().replace(/^#/, '')
  if (!q) return colors
  return colors.filter(
    (c) =>
      c.title?.toLowerCase().includes(q) ||
      searchableHex(c.color).startsWith(q) ||
      Boolean(storedCss(c.color)?.toLowerCase().includes(q)),
  )
}

export function ColorSwatch({color, size = 16}: {color?: string | null; size?: number | string}) {
  return (
    <Card
      as="span"
      radius={2}
      shadow={1}
      style={{
        display: 'block',
        width: size,
        height: size,
        flex: 'none',
        background: color ? checkerboard(color) : 'transparent',
      }}
    />
  )
}

export function PresetList({
  colors,
  selectedId,
  onSelect,
}: {
  colors: ColorPreset[] | null
  selectedId?: string
  onSelect: (color: ColorPreset) => void
}) {
  return (
    <Stack gap={1}>
      <Box paddingX={2} paddingY={3}>
        <Text size={1} weight="medium">
          Presets
        </Text>
      </Box>
      {colors === null && (
        <Flex justify="center" padding={2}>
          <Spinner muted />
        </Flex>
      )}
      {colors?.length === 0 && (
        <Box paddingX={2} paddingBottom={3}>
          <Text size={1} muted>
            No presets yet
          </Text>
        </Box>
      )}
      {colors && colors.length > 0 && (
        <Stack gap={1}>
          {colors.map((c) => (
            <Button
              key={c._id}
              mode="bleed"
              width="fill"
              padding={1}
              selected={c._id === selectedId}
              onMouseDown={keepInputFocus}
              onClick={() => onSelect(c)}
            >
              <CompactPreview
                title={c.title || 'Untitled'}
                media={<ColorSwatch color={storedCss(c.color)} size="100%" />}
              />
            </Button>
          ))}
        </Stack>
      )}
    </Stack>
  )
}

/** Search results, laid out like the link picker's: a count header, then one row per match. */
export function PresetResults({
  colors,
  query,
  onSelect,
}: {
  colors: ColorPreset[] | null
  query: string
  onSelect: (color: ColorPreset) => void
}) {
  const matches = useMemo(() => (colors ? filterPresets(colors, query) : []), [colors, query])
  const label =
    colors === null
      ? 'Searching...'
      : `${matches.length} ${matches.length === 1 ? 'result' : 'results'}`

  return (
    <Stack gap={1}>
      <Box paddingX={2} paddingY={3}>
        <Text size={1} weight="medium">
          {label}
        </Text>
      </Box>
      {matches.length > 0 ? (
        <Stack gap={1} style={{maxHeight: 390, overflowY: 'auto'}}>
          {matches.map((c) => (
            <Button
              key={c._id}
              mode="bleed"
              width="fill"
              padding={1}
              onMouseDown={keepInputFocus}
              onClick={() => onSelect(c)}
            >
              <DefaultPreview
                title={c.title || 'Untitled'}
                subtitle={storedCss(c.color) || undefined}
                media={<ColorSwatch color={storedCss(c.color)} size="100%" />}
              />
            </Button>
          ))}
        </Stack>
      ) : (
        colors !== null && (
          <Box paddingX={2} paddingBottom={3}>
            <Text size={1} muted>
              No presets match “{query.trim()}”
            </Text>
          </Box>
        )
      )}
    </Stack>
  )
}
