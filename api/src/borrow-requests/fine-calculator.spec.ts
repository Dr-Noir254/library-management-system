
import { calculateFine } from './fine-calculator'

describe('calculateFine', () => {
  it('returns 0 when a book is returned on time', () => {
    const dueDate = new Date('2026-01-10T00:00:00')
    const returnDate = new Date('2026-01-10T00:00:00')

    expect(calculateFine(dueDate, returnDate)).toBe(0)
  })

  it('charges for each day a book is returned late', () => {
    const dueDate = new Date('2026-01-10T00:00:00')
    const returnDate = new Date('2026-01-13T00:00:00')

    expect(calculateFine(dueDate, returnDate)).toBe(30)
  })

  it('returns 0 when a book is returned before its due date', () => {
    const dueDate = new Date('2026-01-10T00:00:00')
    const returnDate = new Date('2026-01-08T00:00:00')

    expect(calculateFine(dueDate, returnDate)).toBe(0)
  })

  it('rounds a partial late day up to one full day', () => {
    const dueDate = new Date('2026-01-10T00:00:00')
    const returnDate = new Date('2026-01-10T12:00:00')

    expect(calculateFine(dueDate, returnDate)).toBe(10)
  })

  it('supports a custom daily fine rate', () => {
    const dueDate = new Date('2026-01-10T00:00:00')
    const returnDate = new Date('2026-01-12T00:00:00')

    expect(calculateFine(dueDate, returnDate, 20)).toBe(40)
  })
})
