import type { Register, ThemeSetArgs } from 'claude-code'

import { SCENE, STRIP } from './art'
import { COLORS } from './colors'

// The snow at the strip's foot, and in the gap between it and the message box.
const SNOW = '#d5d8fb'

// A winter dusk: indigo night, lilac snow, warm cabin light.
const BASE: ThemeSetArgs = {
  colors: COLORS,
  overrideColorScheme: 'dark',
  // No blur: frosting a moving scene again on every frame is what made it stutter.
  backdrop: { scene: 'kis', glass: { blur: 0, tint: '#12163a', opacity: 0.72 } },
}

const LOOK: ThemeSetArgs = {
  ...BASE,
  style: {
    // Frosted ice for the person's words, deep night glass for the replies.
    UserMessage: {
      color: '#1a2150',
      backgroundColor: '#dfe8ff',
      fill: { gradient: { angle: 160, stops: ['#f7faff', '#dbe6ff', '#c9d3f8'] } },
      radius: [18, 18, 4, 18],
      borderColor: '#ffffff',
      borderWidth: 1,
      shadow: { y: 4, blur: 16, color: '#0a0e2c88' },
      paddingX: 16,
      paddingY: 10,
    },
    AssistantMessage: {
      color: '#f1f4ff',
      backgroundColor: '#161b42f0',
      radius: 16,
      borderColor: '#8fa3e03d',
      borderWidth: 1,
      paddingX: 16,
      paddingY: 12,
    },
    ToolUse: { color: '#cdd4f2', backgroundColor: '#161b42e6', radius: 10, paddingX: 8 },
  },
  sound: {
    ambience: {
      // Wind over snow, and a rare far bell.
      layers: [
        { wave: 'pink', drone: true, gain: 0.16, filter: { type: 'lowpass', hz: 260, to: 620 }, tremolo: { hz: 0.07, depth: 0.5 } },
        { wave: 'bell', notes: ['E5', 'G5', 'B5', 'D6'], scatter: 0.04, gain: 0.05, release: 3 },
      ],
      reverb: 0.5,
    },
    cues: {
      send: { layers: [{ wave: 'white', gain: 0.12, attack: 0.04, release: 0.25, filter: { type: 'bandpass', hz: 2400 } }] },
      done: { layers: [{ wave: 'bell', notes: ['B5', 'E6'], step: 0.12, gain: 0.16, release: 1.4 }], reverb: 0.4 },
    },
  },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    try {
      await $.theme.set(LOOK)
    } catch (error) {
      // An older app takes no `style` or `sound`: the scene and colors still go.
      $.ui.log(String(error))
      await $.theme.set(BASE)
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'kis') {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Kar yağan bir akşamda ışıkları yanan dağ evi" isInteractive />
  })

  on('ui.render', { component: 'AbovePrompt' }, ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.hasSurvey || e.props.isCollapsed) {
      return next(e)
    }
    const { Box, Svg } = $.ui.resolve(e)

    // The frame needs both sizes: without them it falls back to 300 by 150.
    // It hangs into the band's own padding, to its edges.
    return (
      <Box width="100%" height={2}>
        <Box position="absolute" left={-2} right={-2} bottom={-0.7} overflow="hidden">
          <Svg
            source={STRIP}
            alt="Sohbet çubuğunun üstünde karlı çamlar, küçük bir ev ve yuvarlanan bir kartopu"
            width={1660}
            height={68}
            isInteractive
          />
        </Box>
      </Box>
    )
  })

  // The band ends a few points above the message box. A floating Box shows only in
  // that gap: the app cuts it at the band and at the message box itself.
  on('ui.render', { component: 'BesidePrompt' }, ($, e, next) => {
    if (e.surface !== 'desktop') {
      return next(e)
    }
    const { Box } = $.ui.resolve(e)
    // Measured in the app: the cell starts 1.23 columns right of the message box,
    // and the box is 4.4 columns narrower than the pane until its gutters widen.
    const { floatColumns, maxColumns } = e.props
    const width = Math.max(20, floatColumns - (maxColumns > 4 ? 2 * maxColumns + 0.4 : 4.4))

    return (
      <Box width={0}>
        <Box position="absolute" right={1.23} bottom={2} width={width} height={7} backgroundColor={SNOW} />
      </Box>
    )
  })
}
