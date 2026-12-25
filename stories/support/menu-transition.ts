export async function expectMenuTransition(
  { user, expect, waitFor }: MuseaPlayContext,
  trigger: Element,
  option: Element,
) {
  let started = 0
  const onStart = (event: Event) => {
    if (
      event.target === option &&
      (event as TransitionEvent).propertyName === 'translate'
    )
      started++
  }

  option.addEventListener('transitionrun', onStart)
  try {
    await waitFor(() => {
      expect(getComputedStyle(option).display).toBe('none')
      expect(getComputedStyle(option).translate).not.toBe('none')
    })
    const openTranslate = getComputedStyle(option).translate
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))

    for (const opening of [true, false]) {
      const previousStarted = started
      await user.click(trigger)
      await waitFor(() => {
        expect(started > previousStarted).toBe(true)
        if (opening) {
          expect(option).toBeVisible()
          expect(getComputedStyle(option).translate).toBe(openTranslate)
        } else {
          expect(getComputedStyle(option).display).toBe('none')
        }
      })
    }
  } finally {
    option.removeEventListener('transitionrun', onStart)
  }
}
