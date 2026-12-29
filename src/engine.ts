import { KB, CATEGORY_LABEL, type Category, type KbEntry, type Lang } from './kb'

export const normalize = (s: string): string =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\s-]/g, ' ')

export interface Match { entry: KbEntry; score: number }

export function findAnswer(query: string, lang: Lang): Match | null {
  const q = ` ${normalize(query)} `
  let best: Match | null = null
  for (const entry of KB) {
    let score = 0
    for (const kw of [...entry.keywords[lang], ...entry.keywords[lang === 'pt' ? 'en' : 'pt']]) {
      if (q.includes(normalize(kw))) score += kw.includes(' ') ? 3 : 2
    }
    if (score > 0 && (!best || score > best.score)) best = { entry, score }
  }
  return best && best.score >= 2 ? best : null
}

export type Urgency = 'low' | 'medium' | 'high'

const URGENT: Record<Lang, string[]> = {
  pt: ['urgente', 'parado', 'nao consigo trabalhar', 'queimado', 'cheiro', 'todos', 'geral', 'agora'],
  en: ['urgent', 'blocked', 'cannot work', 'burning', 'smell', 'everyone', 'outage', 'now'],
}

const CATEGORY_HINTS: Record<Category, string[]> = {
  windows: ['windows', 'tela azul', 'blue screen', 'atualiz', 'update', 'lento', 'slow'],
  formatting: ['format', 'reinstal', 'wipe'],
  network: ['internet', 'wifi', 'rede', 'network', 'vpn', 'cabo', 'cable'],
  printer: ['impress', 'print', 'toner', 'papel', 'paper'],
  access: ['senha', 'password', 'acesso', 'access', 'login', 'bloquead', 'locked'],
  email: ['email', 'e-mail', 'anexo', 'attachment', 'phishing'],
  hardware: ['monitor', 'teclado', 'keyboard', 'mouse', 'liga', 'power', 'barulho', 'noise'],
}

export function guessCategory(query: string): Category {
  const q = normalize(query)
  let best: Category = 'windows'
  let bestScore = 0
  ;(Object.keys(CATEGORY_HINTS) as Category[]).forEach((cat) => {
    const score = CATEGORY_HINTS[cat].filter((h) => q.includes(normalize(h))).length
    if (score > bestScore) { bestScore = score; best = cat }
  })
  return best
}

export function guessUrgency(query: string, lang: Lang): Urgency {
  const q = normalize(query)
  const hits = [...URGENT[lang], ...URGENT[lang === 'pt' ? 'en' : 'pt']]
    .filter((w) => q.includes(normalize(w))).length
  if (hits >= 2) return 'high'
  if (hits === 1) return 'medium'
  return 'low'
}

export interface Ticket {
  category: Category
  urgency: Urgency
  summary: string
}

export function buildTicket(query: string, lang: Lang): Ticket {
  const category = guessCategory(query)
  const urgency = guessUrgency(query, lang)
  const cat = CATEGORY_LABEL[category][lang]
  const urg = { low: lang === 'pt' ? 'baixa' : 'low', medium: lang === 'pt' ? 'média' : 'medium', high: lang === 'pt' ? 'alta' : 'high' }[urgency]
  const summary = lang === 'pt'
    ? `[${cat} | urgência ${urg}] Usuário relata: "${query.trim()}". Assistente não encontrou resposta na base; triagem automática para a fila de suporte.`
    : `[${cat} | ${urg} urgency] User reports: "${query.trim()}". Assistant found no knowledge-base answer; auto-triaged to the support queue.`
  return { category, urgency, summary }
}
