import { useEffect, useRef, useState } from 'react'
import { localAssistant, siteKey } from './aiconnect'
import { KB, CATEGORY_LABEL, type Lang } from './kb'
import type { Ticket } from './engine'
import './App.css'

interface Msg { role: 'user' | 'bot'; text: string; ticket?: Ticket }

const STR = {
  pt: {
    desk: 'Mesa de suporte',
    place: 'Resende, RJ — Brasil',
    open: 'Aberto agora',
    h1a: 'Quebrou?',
    h1b: 'A gente resolve.',
    sub: 'Assistente de suporte de TI em português e inglês, feito por Luis Ritton. Resolve o básico na hora — e quando não resolve, já deixa o chamado montado pra equipe, sem você repetir tudo de novo.',
    stats: [
      ['31', 'respostas prontas na base'],
      ['PT · EN', 'dois idiomas, mesmo atendimento'],
      ['0', 'formulários pra preencher'],
    ],
    frequent: 'O que mais chega por aqui',
    agent: 'Luis — suporte de TI',
    agentSub: 'responde em português e inglês',
    placeholder: 'Conta o que aconteceu… ex.: impressora não imprime',
    send: 'Enviar',
    ticket: 'Chamado aberto',
    copy: 'Copiar resumo',
    copied: 'Copiado ✓',
    hello: 'Oi, tudo bem? Me conta o que aconteceu — impressora, senha, rede, o que for. Se eu não resolver aqui mesmo, já monto o chamado pra você.',
    typing: 'digitando…',
    you: 'Você',
    footer: siteKey
      ? 'Rodando com AI Connect · feito por Luis Ritton'
      : 'Motor local por enquanto · adapter do AI Connect pronto, aguardando site key · feito por Luis Ritton',
  },
  en: {
    desk: 'Support desk',
    place: 'Resende, RJ — Brazil',
    open: 'Open now',
    h1a: 'Broken?',
    h1b: "Let's fix it.",
    sub: 'An IT support assistant in English and Portuguese, built by Luis Ritton. It handles the basics on the spot — and when it cannot, it hands the team a ready-made ticket so you never repeat yourself.',
    stats: [
      ['31', 'ready answers in the base'],
      ['EN · PT', 'two languages, same desk'],
      ['0', 'forms to fill out'],
    ],
    frequent: 'What lands here most',
    agent: 'Luis — IT support',
    agentSub: 'answers in English and Portuguese',
    placeholder: 'Tell me what happened… e.g. printer will not print',
    send: 'Send',
    ticket: 'Ticket opened',
    copy: 'Copy summary',
    copied: 'Copied ✓',
    hello: "Hi there. Tell me what's going on — printer, password, network, whatever it is. If I can't fix it here, I'll open the ticket for you.",
    typing: 'typing…',
    you: 'You',
    footer: siteKey
      ? 'Running on AI Connect · built by Luis Ritton'
      : 'Local engine for now · AI Connect adapter ready, waiting on a site key · built by Luis Ritton',
  },
} as const

export default function App() {
  const [lang, setLang] = useState<Lang>('pt')
  const [input, setInput] = useState('')
  const [msgs, setMsgs] = useState<Msg[]>([{ role: 'bot', text: STR.pt.hello }])
  const [typing, setTyping] = useState(false)
  const [copied, setCopied] = useState(false)
  const chatRef = useRef<HTMLDivElement>(null)
  const t = STR[lang]

  useEffect(() => {
    chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior: 'smooth' })
  }, [msgs, typing])

  const ask = (q: string) => {
    if (!q.trim() || typing) return
    setMsgs((m) => [...m, { role: 'user', text: q }])
    setInput('')
    setTyping(true)
    const reply = localAssistant.ask(q, lang)
    window.setTimeout(() => {
      setTyping(false)
      setMsgs((m) => [...m, { role: 'bot', text: reply.text, ticket: reply.ticket }])
    }, 650)
  }

  const switchLang = (l: Lang) => {
    setLang(l)
    setTyping(false)
    setMsgs([{ role: 'bot', text: STR[l].hello }])
  }

  return (
    <div className="page">
      <div className="topbar">
        <span className="brand"><span className="brand-mark">LR</span> {t.desk}</span>
        <span className="topbar-place">{t.place}</span>
        <span className="topbar-open"><span className="dot" /> {t.open}</span>
        <div className="lang" role="group" aria-label="Language">
          <button className={lang === 'pt' ? 'on' : ''} onClick={() => switchLang('pt')}>PT</button>
          <button className={lang === 'en' ? 'on' : ''} onClick={() => switchLang('en')}>EN</button>
        </div>
      </div>

      <main className="layout">
        <section className="intro">
          <h1>{t.h1a}<br /><em>{t.h1b}</em></h1>
          <p className="sub">{t.sub}</p>
          <dl className="stats">
            {t.stats.map(([n, label]) => (
              <div key={label}><dt>{n}</dt><dd>{label}</dd></div>
            ))}
          </dl>
          <h2 className="frequent-title">{t.frequent}</h2>
          <ol className="frequent">
            {KB.slice(0, 8).map((e, i) => (
              <li key={e.id}>
                <button onClick={() => ask(e.question[lang])}>
                  <span className="num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="q">{e.question[lang]}</span>
                  <span className="arrow" aria-hidden="true">→</span>
                </button>
              </li>
            ))}
          </ol>
        </section>

        <section className="panel" aria-label={t.agent}>
          <header className="panel-head">
            <span className="avatar">LR</span>
            <div>
              <strong>{t.agent}</strong>
              <small>{t.agentSub}</small>
            </div>
            <span className="panel-open"><span className="dot" /> {t.open}</span>
          </header>

          <div className="chat" ref={chatRef}>
            {msgs.map((m, i) => (
              <div key={i} className={`msg ${m.role}`}>
                <span className="who">{m.role === 'bot' ? 'Luis' : t.you}</span>
                <div className="bubble">
                  <p>{m.text}</p>
                  {m.ticket && (
                    <div className="ticket">
                      <div className="ticket-head">
                        <strong>{t.ticket}</strong>
                        <span>{CATEGORY_LABEL[m.ticket.category][lang]} · {m.ticket.urgency}</span>
                      </div>
                      <code>{m.ticket.summary}</code>
                      <button onClick={() => { navigator.clipboard?.writeText(m.ticket!.summary); setCopied(true) }}>
                        {copied ? t.copied : t.copy}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {typing && (
              <div className="msg bot">
                <span className="who">Luis</span>
                <div className="bubble typing"><span /><span /><span /></div>
              </div>
            )}
          </div>

          <form onSubmit={(ev) => { ev.preventDefault(); ask(input) }} className="composer">
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={t.placeholder} aria-label={t.placeholder} />
            <button type="submit">{t.send} →</button>
          </form>
        </section>
      </main>

      <footer>{t.footer}</footer>
    </div>
  )
}
