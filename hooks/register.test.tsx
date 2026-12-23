import { expect, test } from 'claude-code/testing'

test('sets the look, draws the scene, and puts the strip above the prompt', async ($, on) => {
  let calls = 0
  on('theme.set', () => {
    calls += 1
    return { value: { isDrawn: true, requestId: 'backdrop' } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(calls).toBe(1)

  for (const surface of ['desktop', 'mobile'] as const) {
    const back = await $.ui.mount({
      plugin: 'kis-masali', component: 'Backdrop', requestId: 'backdrop', surface,
      props: { scene: 'kis', plugin: 'kis-masali', glass: false },
    } as never)
    expect((await back.find({ type: 'Svg' })) !== undefined).toBe(true)
    await back.unmount()

    const band = await $.ui.mount({
      plugin: 'kis-masali', component: 'AbovePrompt', requestId: 'above-prompt', surface,
      props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 20, bodyColumns: 100, scroll: { offset: 0, bodyRows: 20 }, view: {} },
    } as never)
    expect((await band.find({ type: 'Svg' })) !== undefined).toBe(true)
    await band.unmount()
  }
})
