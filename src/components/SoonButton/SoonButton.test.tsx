import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { SoonButton } from './SoonButton'

describe('SoonButton', () => {
  it('is a focusable button marked disabled, described by its hint', () => {
    render(<SoonButton label="Nominate for the jury" hint="Opens soon" />)
    const button = screen.getByRole('button', { name: 'Nominate for the jury' })
    expect(button).toHaveAttribute('aria-disabled', 'true')
    expect(button).not.toBeDisabled()
    expect(button).toHaveAccessibleDescription('Opens soon')
  })

  it('shows the tooltip on focus and hover, and Escape closes it', () => {
    render(<SoonButton label="L" hint="Opens soon" />)
    const button = screen.getByRole('button')
    const tip = screen.getByRole('tooltip', { hidden: true })
    expect(tip).not.toHaveAttribute('data-open')
    fireEvent.focus(button)
    expect(tip).toHaveAttribute('data-open')
    fireEvent.keyDown(button, { key: 'Escape' })
    expect(tip).not.toHaveAttribute('data-open')
    fireEvent.pointerEnter(button.parentElement!)
    expect(tip).toHaveAttribute('data-open')
    fireEvent.pointerLeave(button.parentElement!)
    expect(tip).not.toHaveAttribute('data-open')
  })
})
