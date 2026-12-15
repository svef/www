import { describe, expect, it } from 'vitest'

// The migration's splitter, tested here because Payload loads every file in src/migrations.
import { splitAtHeadings } from '@/migrations/20261215_005505_jury_sections'

const text = (t: string) => ({ type: 'text', text: t })
const heading = (t: string) => ({ type: 'heading', tag: 'h2', children: [text(t)] })
const para = (t: string) => ({ type: 'paragraph', children: [text(t)] })

describe('splitAtHeadings', () => {
  it('turns each heading into a section titled by it, holding what follows until the next', () => {
    const root = {
      type: 'root',
      direction: 'ltr',
      children: [para('Before any heading'), heading(' Dómnefndin '), para('A'), para('B'), heading('Tómt'), heading('Trúnaður'), para('C')],
    }
    const out = splitAtHeadings({ root })
    expect(out.map((s) => s.title)).toEqual(['Dómnefndin', 'Trúnaður'])
    expect(out[0]?.text.root.children).toEqual([para('A'), para('B')])
    // The root's own properties carry over, so each section is a complete editor state.
    expect(out[1]?.text.root).toMatchObject({ type: 'root', direction: 'ltr', children: [para('C')] })
  })
})
