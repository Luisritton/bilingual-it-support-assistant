/**
 * AI Connect adapter — honest integration status.
 *
 * TensorPass AI Connect (@tensorpass/aiconnect) answers on each visitor's own
 * AI account (ChatGPT/Claude/Gemini via the AI Wallet extension/app) and needs
 * a TensorPass site key for the domain:
 *   npx @tensorpass/aiconnect site-key your-domain
 * then one script tag + <aiconnect-chat> element (see README).
 *
 * This demo was built without a site key/account, so it does NOT fake that
 * integration. It runs a local knowledge engine (src/engine.ts) behind the
 * same interface. Swap-in point: set VITE_AICONNECT_SITE_KEY and render
 * <aiconnect-chat> instead of the local chat — see README "AI Connect".
 */
import { findAnswer, buildTicket, type Ticket } from './engine'
import type { Lang } from './kb'

export interface AssistantReply {
  text: string
  resolved: boolean
  ticket?: Ticket
}

export interface Assistant {
  readonly mode: 'local-kb' | 'aiconnect'
  ask(query: string, lang: Lang): AssistantReply
}

const FALLBACK: Record<Lang, string> = {
  pt: 'Hmm, essa eu não tenho na base. Mas já deixei o chamado montado aqui embaixo, com categoria e urgência — é só conferir e mandar pra equipe.',
  en: "Hmm, that one is not in my base. I have already put the ticket together below, category and urgency included — just review it and send it to the team.",
}

export const localAssistant: Assistant = {
  mode: 'local-kb',
  ask(query, lang) {
    const match = findAnswer(query, lang)
    if (match) return { text: match.entry.answer[lang], resolved: true }
    return { text: FALLBACK[lang], resolved: false, ticket: buildTicket(query, lang) }
  },
}

export const siteKey: string | undefined = import.meta.env.VITE_AICONNECT_SITE_KEY
