import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/vue'
import { SInput } from '../index'

describe('SInput tag loading', () => {
  it('holds the frame until the tags load without changing the model', async () => {
    const { container, emitted } = render(SInput, {
      props: { useTags: true, modelValue: ['vue'], label: 'Stack' },
    })
    const placeholder = container.querySelector('.s-input__control')!
    expect(placeholder.attributes).toHaveLength(1)
    expect(screen.queryByText('vue')).toBeNull()

    expect(await screen.findByText('vue')).toBeInTheDocument()
    expect(screen.getByLabelText('Stack')).toHaveClass('s-input__tags-field')
    expect(emitted('update:modelValue')).toBeUndefined()
  })
})
