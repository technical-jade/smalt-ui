import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/vue'
import { h } from 'vue'
import { userEvent } from 'vitest/browser'
import { SSelect } from '../index'

const options = [
  { label: 'New York', value: 'ny' },
  { label: 'Chicago', value: 'chi' },
]

/**
 * Floating layer: positioning is computed from the trigger's real size, which happy-dom lacks;
 * there the list always sits at zero coordinates.
 */
describe('SSelect · browser', () => {
  it('places the loading status before available options', async () => {
    render(SSelect, { props: { options, ariaLabel: 'City', loading: true } })
    await userEvent.click(screen.getByRole('combobox'))
    const listbox = await screen.findByRole('listbox')
    expect(listbox.textContent).toMatch(/^\s*Loading/)
    expect(screen.getByRole('option', { name: 'New York' })).toBeInTheDocument()
  })

  it('opens on click and selects an option with the mouse', async () => {
    const { emitted } = render(SSelect, {
      props: { options, ariaLabel: 'City' },
    })
    await userEvent.click(screen.getByRole('combobox'))
    await userEvent.click(await screen.findByText('Chicago'))
    expect(emitted('update:modelValue')?.at(-1)).toEqual(['chi'])
  })

  it('the list aligns with the field frame and opens below it', async () => {
    const { container } = render(SSelect, { props: { options, ariaLabel: 'City' } })
    await userEvent.click(screen.getByRole('combobox'))
    const listbox = await screen.findByRole('listbox')
    // The popup anchor is the whole frame (PopperAnchor.reference), not the narrow trigger in it.
    const control = container.querySelector('.s-select__control')!.getBoundingClientRect()
    const l = listbox.getBoundingClientRect()
    expect(l.width).toBeGreaterThan(0)
    expect(l.height).toBeGreaterThan(0)
    /**
     * Exact edge alignment is not checked: Reka keeps a margin from the window edges
     * (collision padding). What matters is that the popup overlaps the frame horizontally and
     * opens below it instead of flying off to a corner or covering the field.
     */
    expect(l.left).toBeLessThan(control.right)
    expect(l.right).toBeGreaterThan(control.left)
    expect(l.top).toBeGreaterThanOrEqual(control.bottom - 1)
  })

  it('a long list does not grow forever: the panel is capped and scrolls', async () => {
    const many = Array.from({ length: 300 }, (_, i) => ({
      label: `Option ${i + 1}`,
      value: String(i),
    }))
    render(SSelect, { props: { options: many, ariaLabel: 'Quantity' } })
    await userEvent.click(screen.getByRole('combobox'))
    await screen.findByRole('listbox')
    const viewport = document.querySelector<HTMLElement>('.s-select__viewport')!
    expect(viewport.getBoundingClientRect().height).toBeLessThanOrEqual(320)
    expect(viewport.scrollHeight).toBeGreaterThan(viewport.clientHeight)
  })

  it('square also removes the rounding from the dropdown panel', async () => {
    render(SSelect, { props: { options, ariaLabel: 'City', square: true } })
    await userEvent.click(screen.getByRole('combobox'))
    await screen.findByRole('listbox')
    const content = document.querySelector('.s-select__content')!
    expect(getComputedStyle(content).borderTopLeftRadius).toBe('0px')
  })

  it('searchable: a long list is virtualized, not all options are in the DOM', async () => {
    const many = Array.from({ length: 500 }, (_, i) => ({
      label: `Option ${i + 1}`,
      value: String(i),
    }))
    render(SSelect, { props: { options: many, ariaLabel: 'City', searchable: true } })
    await userEvent.click(screen.getByRole('button', { name: 'Show options' }))
    await screen.findByRole('option', { name: 'Option 1' })
    const rendered = document.querySelectorAll('.s-select__item').length
    expect(rendered).toBeGreaterThan(0)
    expect(rendered).toBeLessThan(many.length)
  })

  it.each([false, true])(
    'aligns a wide list with the field start (searchable %s)',
    async (searchable) => {
      const { container } = render(() =>
        h('div', { style: 'width: 171px; margin-inline-start: 120px' }, [
          h(SSelect, {
            options: [{ label: 'Community garden association access road', value: '1' }],
            ariaLabel: 'Street type',
            searchable,
          }),
        ]),
      )
      await userEvent.click(
        searchable
          ? screen.getByRole('button', { name: 'Show options' })
          : screen.getByRole('combobox'),
      )
      const control = container.querySelector('.s-select__control')!
      await screen.findByRole('listbox')
      const content = document.querySelector('.s-select__content')!
      expect(content.getBoundingClientRect().width).toBeGreaterThan(171)
      await expect
        .poll(() =>
          Math.abs(content.getBoundingClientRect().left - control.getBoundingClientRect().left),
        )
        .toBeLessThan(1)
    },
  )

  it.each([false, undefined])(
    'keeps long options from overlapping (virtualize %s)',
    async (virtualize) => {
      const longLabel = 'Community garden association private access road'
      const streets = Array.from({ length: 118 }, (_, index) => ({
        label: index % 20 === 0 ? longLabel : `Lane ${index}`,
        value: String(index),
      }))
      render(() =>
        h('div', { style: 'width: 171px' }, [
          h(SSelect, {
            options: streets,
            ariaLabel: 'Street type',
            searchable: true,
            virtualize,
          }),
        ]),
      )
      await userEvent.click(screen.getByRole('button', { name: 'Show options' }))
      const first = (await screen.findAllByRole('option', { name: longLabel }))[0]!
      if (virtualize === false) {
        document.querySelector<HTMLElement>('.s-select__content')!.style.maxInlineSize = '171px'
      }
      const next = screen.getByRole('option', { name: 'Lane 1' })
      await expect.poll(() => first.getBoundingClientRect().height).toBeGreaterThan(40)
      await expect
        .poll(() => next.getBoundingClientRect().top - first.getBoundingClientRect().bottom)
        .toBeGreaterThanOrEqual(-0.5)
      await userEvent.click(next)
      expect(screen.getByRole('combobox')).toHaveValue('Lane 1')
    },
  )

  it('remeasures rows after resizing, scrolling and filtering', async () => {
    const longLabel = 'Community garden association private access road'
    const streets = Array.from({ length: 118 }, (_, index) => ({
      label: index % 20 === 0 || index === 116 ? `${longLabel} ${index}` : `Lane ${index}`,
      value: String(index),
    }))
    const { container } = render(() =>
      h('div', { style: 'width: 171px' }, [
        h(SSelect, { options: streets, ariaLabel: 'Street type', searchable: true }),
      ]),
    )
    await userEvent.click(screen.getByRole('button', { name: 'Show options' }))
    const first = await screen.findByRole('option', { name: `${longLabel} 0` })
    const second = screen.getByRole('option', { name: 'Lane 1' })
    const expectAdjacent = (first: Element, second: Element) =>
      expect
        .poll(() =>
          Math.abs(second.getBoundingClientRect().top - first.getBoundingClientRect().bottom),
        )
        .toBeLessThan(1)

    await expectAdjacent(first, second)
    const narrowHeight = first.getBoundingClientRect().height
    const wrapper = container.firstElementChild as HTMLElement
    wrapper.style.width = '280px'
    await expect.poll(() => first.getBoundingClientRect().height).toBeLessThan(narrowHeight)
    await expectAdjacent(first, second)

    const viewport = document.querySelector('.s-select__viewport')!
    viewport.scrollTop = viewport.scrollHeight
    const penultimate = await screen.findByRole('option', { name: `${longLabel} 116` })
    const last = screen.getByRole('option', { name: 'Lane 117' })
    await expectAdjacent(penultimate, last)

    const input = screen.getByRole('combobox')
    await userEvent.click(input)
    await userEvent.fill(input, 'community')
    const firstMatch = await screen.findByRole('option', { name: `${longLabel} 0` })
    const secondMatch = await screen.findByRole('option', { name: `${longLabel} 20` })
    await expectAdjacent(firstMatch, secondMatch)
    // Reka highlights the first result again on the next frame and would override ArrowDown.
    await new Promise(requestAnimationFrame)
    await userEvent.keyboard('{ArrowDown}{Enter}')
    expect(input).toHaveValue(`${longLabel} 20`)
  })

  describe('searching virtualized options', () => {
    const streets = Array.from({ length: 120 }, (_, i) => ({
      label: i === 70 ? 'Oak Street' : `Option ${i + 1}`,
      value: String(i),
    }))
    const search = async (text: string) => {
      const input = screen.getByRole('combobox')
      await userEvent.click(input)
      await userEvent.fill(input, text)
    }
    const items = () =>
      [...document.querySelectorAll('.s-select__item')].map((el) => el.textContent)

    it('matches labels regardless of case', async () => {
      render(SSelect, { props: { options: streets, ariaLabel: 'Street', searchable: true } })
      await search('STRE')
      await expect.poll(() => items().map((text) => text?.trim())).toEqual(['Oak Street'])
    })

    it('selects a match outside the initial window with Enter', async () => {
      const { emitted } = render(SSelect, {
        props: { options: streets, ariaLabel: 'Street', searchable: true },
      })
      await search('stre')
      await expect.poll(() => items().length).toBe(1)
      await userEvent.keyboard('{Enter}')
      expect(emitted('update:modelValue')?.at(-1)).toEqual(['70'])
    })

    it('finds a match while typing at the end of the list and selects it with Enter', async () => {
      const { emitted } = render(SSelect, {
        props: { options: streets, ariaLabel: 'Street', searchable: true },
      })
      await userEvent.click(screen.getByRole('button', { name: 'Show options' }))
      await screen.findByRole('option', { name: 'Option 1' })
      const viewport = document.querySelector('.s-select__viewport')!
      viewport.scrollTop = viewport.scrollHeight
      await expect.poll(() => items().map((text) => text?.trim())).toContain('Option 120')
      await userEvent.click(screen.getByRole('combobox'))
      await userEvent.keyboard('stre')
      await expect.poll(() => items().map((text) => text?.trim())).toEqual(['Oak Street'])
      await userEvent.keyboard('{Enter}')
      expect(emitted('update:modelValue')?.at(-1)).toEqual(['70'])
    })

    it('shows the empty state when nothing matches', async () => {
      render(SSelect, {
        props: { options: streets, ariaLabel: 'Street', searchable: true, emptyText: 'No matches' },
      })
      await search('unknown')
      await screen.findByText('No matches')
      expect(items()).toEqual([])
    })

    it('restores the full list on reopening', async () => {
      render(SSelect, { props: { options: streets, ariaLabel: 'Street', searchable: true } })
      await search('stre')
      await expect.poll(() => items().length).toBe(1)
      await userEvent.keyboard('{Escape}')
      await expect.poll(() => document.querySelector('.s-select__content')).toBeNull()
      await userEvent.click(screen.getByRole('button', { name: 'Show options' }))
      await expect.poll(() => items().length).toBeGreaterThan(1)
    })

    it('filters after the option count falls below the threshold', async () => {
      const { rerender } = render(SSelect, {
        props: { options: streets, ariaLabel: 'Street', searchable: true },
      })
      await userEvent.click(screen.getByRole('button', { name: 'Show options' }))
      await screen.findByRole('option', { name: 'Option 1' })
      await userEvent.keyboard('{Escape}')
      await expect.poll(() => document.querySelector('.s-select__content')).toBeNull()
      await rerender({ options: streets.slice(60, 80) })
      await search('stre')
      await expect.poll(() => items().map((text) => text?.trim())).toEqual(['Oak Street'])
    })
  })

  it('the frame shrinks with a narrow container instead of overflowing it', async () => {
    const { container } = render(SSelect, {
      props: { options, ariaLabel: 'City' },
      attrs: { style: 'width: 120px' },
    })
    const control = container.querySelector('.s-select__control')!
    expect(control.getBoundingClientRect().width).toBeLessThanOrEqual(120)
  })

  function withEvents() {
    const events: string[] = []
    render(() => [
      h(SSelect, {
        options,
        label: 'City',
        onFocus: () => events.push('focus'),
        onBlur: () => events.push('blur'),
      }),
      h('button', { type: 'button' }, 'Next'),
    ])
    return events
  }
  const focusInList = () => document.activeElement?.closest('.s-select__content')

  it('opened with the mouse, the field reports focus at once and blur on leaving', async () => {
    const events = withEvents()
    // Reka opens the list on pointerdown and moves focus straight into it, past the trigger.
    await userEvent.click(screen.getByRole('combobox'))
    await expect.poll(focusInList).toBeTruthy()
    expect(events).toEqual(['focus'])
    await userEvent.click(await screen.findByText('Chicago'))
    await userEvent.tab()
    expect(events).toEqual(['focus', 'blur'])
  })

  it('opened from the keyboard, moving into the list and back is not a leave', async () => {
    const events = withEvents()
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    await expect.poll(focusInList).toBeTruthy()
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => document.querySelector('.s-select__content')).toBeNull()
    expect(events).toEqual(['focus'])
    await userEvent.tab()
    expect(events).toEqual(['focus', 'blur'])
  })
})
