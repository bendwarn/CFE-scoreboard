import { expect, userEvent, waitFor } from 'storybook/test'

export async function expectMenuTransition(trigger: Element, option: Element) {
  let started = 0
  const onStart = (event: Event) => {
    if (event.target === option && (event as TransitionEvent).propertyName === 'translate') started++
  }

  option.addEventListener('transitionrun', onStart)
  try {
    // Let the initial hidden state and its translation styles reach the browser
    // before triggering Vue's enter transition.
    await waitFor(() => {
      expect(getComputedStyle(option).display).toBe('none')
      expect(getComputedStyle(option).translate).not.toBe('none')
    })
    const openTranslate = getComputedStyle(option).translate
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))

    for (const opening of [true, false]) {
      const previousStarted = started
      await userEvent.click(trigger)
      await waitFor(() => {
        expect(started).toBeGreaterThan(previousStarted)
        if (opening) {
          expect(option).toBeVisible()
          expect(getComputedStyle(option).translate).toBe(openTranslate)
        } else {
          // Vue can hide the option before the browser dispatches transitionend.
          expect(getComputedStyle(option).display).toBe('none')
        }
      })
    }
  } finally {
    option.removeEventListener('transitionrun', onStart)
  }
}
