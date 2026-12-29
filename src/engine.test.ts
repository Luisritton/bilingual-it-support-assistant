import { describe, it, expect } from 'vitest'
import { findAnswer, buildTicket, guessCategory, guessUrgency, normalize } from './engine'
import { localAssistant } from './aiconnect'
import { KB } from './kb'

describe('knowledge base', () => {
  it('has ~30 bilingual entries', () => {
    expect(KB.length).toBeGreaterThanOrEqual(30)
    for (const e of KB) {
      expect(e.question.pt.length).toBeGreaterThan(3)
      expect(e.question.en.length).toBeGreaterThan(3)
      expect(e.answer.pt.length).toBeGreaterThan(20)
      expect(e.answer.en.length).toBeGreaterThan(20)
    }
  })
  it('covers all categories', () => {
    const cats = new Set(KB.map((e) => e.category))
    expect(cats.size).toBe(7)
  })
})

describe('matching', () => {
  it('matches printer in PT', () => {
    expect(findAnswer('a impressora não imprime nada', 'pt')?.entry.id).toBe('prt-not-print')
  })
  it('matches printer in EN', () => {
    expect(findAnswer('the printer will not print', 'en')?.entry.id).toBe('prt-not-print')
  })
  it('matches password PT without accents', () => {
    expect(findAnswer('esqueci minha senha', 'pt')?.entry.category).toBe('access')
  })
  it('matches wifi EN', () => {
    expect(findAnswer('wifi signal is weak', 'en')?.entry.id).toBe('net-wifi')
  })
  it('matches phishing PT', () => {
    expect(findAnswer('recebi um email suspeito de golpe', 'pt')?.entry.id).toBe('mail-phishing')
  })
  it('returns null for unknown', () => {
    expect(findAnswer('qual o horario do onibus', 'pt')).toBeNull()
  })
  it('normalize strips accents', () => {
    expect(normalize('Formatação ÁÉÍ')).toBe('formatacao aei')
  })
})

describe('triage', () => {
  it('guesses category', () => {
    expect(guessCategory('monitor sem imagem')).toBe('hardware')
    expect(guessCategory('senha bloqueada')).toBe('access')
  })
  it('urgency high with two signals', () => {
    expect(guessUrgency('urgente, estou parado sem trabalhar', 'pt')).toBe('high')
  })
  it('urgency low by default', () => {
    expect(guessUrgency('duvida sobre impressora', 'pt')).toBe('low')
  })
  it('builds PT ticket summary', () => {
    const t = buildTicket('sistema de ponto quebrou', 'pt')
    expect(t.summary).toContain('triagem automática')
    expect(t.summary).toContain('sistema de ponto quebrou')
  })
  it('builds EN ticket summary', () => {
    const t = buildTicket('time clock system broke', 'en')
    expect(t.summary).toContain('auto-triaged')
  })
})

describe('assistant adapter', () => {
  it('resolves known question', () => {
    const r = localAssistant.ask('estou sem internet', 'pt')
    expect(r.resolved).toBe(true)
    expect(r.ticket).toBeUndefined()
  })
  it('falls back to ticket for unknown', () => {
    const r = localAssistant.ask('o ar condicionado pinga no servidor', 'pt')
    expect(r.resolved).toBe(false)
    expect(r.ticket?.summary.length).toBeGreaterThan(30)
  })
  it('answers in English when asked in English', () => {
    const r = localAssistant.ask('I forgot my password', 'en')
    expect(r.resolved).toBe(true)
    expect(r.text).toContain('password')
  })
})
