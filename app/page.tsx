'use client'

import { useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, Check, ChevronDown, CircleHelp, Copy, Dices, Plus, ShieldCheck, Sparkles, Ticket, Trash2, Trophy, Users } from 'lucide-react'

type Game = number[]

const demoEntries = [
  { name: 'Mariana Costa', initials: 'MC', games: [[4, 12, 23, 31, 44, 58], [7, 16, 28, 35, 49, 53]], paid: false },
  { name: 'Rafael Mendes', initials: 'RM', games: [[2, 15, 19, 33, 46, 60]], paid: true },
  { name: 'Camila Oliveira', initials: 'CO', games: [[8, 14, 27, 36, 41, 55], [3, 11, 25, 39, 48, 57], [1, 18, 22, 34, 43, 59]], paid: false },
]

const caixaRules = {
  6: { price: 6, minShares: 2, maxShares: 8, minSharePrice: 7, minPool: 18, maxPool: 60, maxBets: 10 },
  7: { price: 42, minShares: 2, maxShares: 50, minSharePrice: 8, minPool: 42, maxPool: 420, maxBets: 10 },
  8: { price: 168, minShares: 2, maxShares: 100, minSharePrice: 8, minPool: 168, maxPool: 1680, maxBets: 10 },
  9: { price: 504, minShares: 2, maxShares: 100, minSharePrice: 8, minPool: 504, maxPool: 5040, maxBets: 10 },
  10: { price: 1260, minShares: 2, maxShares: 100, minSharePrice: 12.6, minPool: 1260, maxPool: 12600, maxBets: 10 },
  11: { price: 2772, minShares: 2, maxShares: 100, minSharePrice: 27.72, minPool: 2772, maxPool: 27720, maxBets: 10 },
  12: { price: 5544, minShares: 2, maxShares: 100, minSharePrice: 55.44, minPool: 5544, maxPool: 55440, maxBets: 10 },
  13: { price: 10296, minShares: 2, maxShares: 100, minSharePrice: 102.96, minPool: 10296, maxPool: 102960, maxBets: 10 },
  14: { price: 18018, minShares: 2, maxShares: 100, minSharePrice: 180.18, minPool: 18018, maxPool: 180180, maxBets: 10 },
  15: { price: 30030, minShares: 2, maxShares: 100, minSharePrice: 300.3, minPool: 30030, maxPool: 210210, maxBets: 7 },
  16: { price: 48048, minShares: 2, maxShares: 100, minSharePrice: 480.48, minPool: 48048, maxPool: 192192, maxBets: 4 },
  17: { price: 74256, minShares: 2, maxShares: 100, minSharePrice: 742.56, minPool: 74256, maxPool: 222768, maxBets: 3 },
  18: { price: 111384, minShares: 2, maxShares: 100, minSharePrice: 1113.84, minPool: 111384, maxPool: 222768, maxBets: 2 },
  19: { price: 162792, minShares: 2, maxShares: 100, minSharePrice: 1627.92, minPool: 162792, maxPool: 162792, maxBets: 1 },
  20: { price: 232560, minShares: 2, maxShares: 100, minSharePrice: 2325.6, minPool: 232560, maxPool: 232560, maxBets: 1 },
} as const

const money = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
const priceForGame = (numberCount: number) => caixaRules[numberCount as keyof typeof caixaRules].price
const totalEntryPrice = (games: Game[]) => games.reduce((total, game) => total + priceForGame(game.length), 0)
const simpleBetCount = (numberCount: number) => {
  let result = 1
  for (let index = 1; index <= 6; index += 1) result = (result * (numberCount - 6 + index)) / index
  return Math.round(result)
}

export default function Home() {
  const [isAdmin, setIsAdmin] = useState(false)
  const [gameCount, setGameCount] = useState(1)
  const [numbersPerGame, setNumbersPerGame] = useState(6)
  const [games, setGames] = useState<Game[]>([[]])
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [saved, setSaved] = useState(false)
  const [activeGame, setActiveGame] = useState(0)
  const [notice, setNotice] = useState('')
  const rules = caixaRules[numbersPerGame as keyof typeof caixaRules]
  const pricePerGame = rules.price
  const price = gameCount * pricePerGame
  const selection = games[activeGame] ?? []

  function changeCount(next: number) {
    const count = Math.min(rules.maxBets, Math.max(1, next))
    setGameCount(count)
    setGames((current) => Array.from({ length: count }, (_, index) => current[index] ?? []))
    setActiveGame((current) => Math.min(current, count - 1))
    setSaved(false)
  }

  function changeNumbersPerGame(next: number) {
    const count = Math.min(20, Math.max(6, next))
    const nextRules = caixaRules[count as keyof typeof caixaRules]
    setNumbersPerGame(count)
    setGameCount((current) => Math.min(current, nextRules.maxBets))
    setGames((current) => Array.from({ length: Math.min(current.length, nextRules.maxBets) }, (_, index) => (current[index] ?? []).slice(0, count)))
    setActiveGame((current) => Math.min(current, nextRules.maxBets - 1))
    setSaved(false)
  }

  function toggleNumber(number: number) {
    setGames((current) => current.map((game, index) => {
      if (index !== activeGame) return game
      if (game.includes(number)) return game.filter((item) => item !== number)
      return game.length < numbersPerGame ? [...game, number] : game
    }))
    setSaved(false)
  }

  function randomize() {
    const numbers = Array.from({ length: 60 }, (_, i) => i + 1)
    const shuffled = numbers.sort(() => Math.random() - 0.5).slice(0, numbersPerGame).sort((a, b) => a - b)
    setGames((current) => current.map((game, index) => index === activeGame ? shuffled : game))
    setSaved(false)
  }

  function submitEntry() {
    if (!name.trim() || !phone.trim()) { setNotice('Preencha seu nome e WhatsApp para continuar.'); return }
    if (games.some((game) => game.length !== numbersPerGame)) { setNotice(`Complete ${numbersPerGame} números em cada jogo antes de confirmar.`); return }
    setSaved(true)
    setNotice('Palpite registrado neste protótipo!')
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="#inicio" aria-label="Virada, início"><span className="brand-mark"><Sparkles size={19} /></span><span>virada<span className="brand-dot">.</span></span></a>
          <div className="draw-pill"><span className="live-dot" /> MEGA DA VIRADA <span className="pill-year">2026</span></div>
          <button className="admin-toggle" onClick={() => setIsAdmin(!isAdmin)} aria-label={isAdmin ? 'Voltar para participante' : 'Abrir visão do organizador'}>
            {isAdmin ? <><ArrowLeft size={16} /> <span>Participante</span></> : <><ShieldCheck size={16} /> <span>Organizador</span></>}
          </button>
        </div>
      </header>

      {!isAdmin ? <section id="inicio" className="page-shell">
        <div className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-star">✳</span> NOSSO BOLÃO, NOSSO PALPITE</div>
            <h1>Quem sabe a<br /><span>virada é nossa.</span></h1>
            <p className="hero-description">Escolha seus números, confirme seus jogos e pronto. Sem complicação — só a torcida.</p>
            <div className="draw-meta"><span><Trophy size={15} /> Sorteio 31 dez, 2026</span><i /> <span><Users size={15} /> 12 participantes</span></div>
          </div>
          <div className="hero-ticket" aria-label="Bilhete da Mega da Virada">
            <div className="ticket-top"><span>LOTERIAS CAIXA</span><span>EDIÇÃO ESPECIAL</span></div>
            <div className="ticket-title">MEGA<br />DA VIRADA</div>
            <div className="ticket-balls"><b>2</b><b>0</b><b>2</b><b>6</b></div>
            <div className="ticket-bottom"><span>SEU PALPITE. SUA VIRADA.</span><Sparkles size={16} /></div>
          </div>
        </div>

        <div className="content-grid">
          <section className="builder panel">
            <div className="section-heading"><div><span className="step-label">SEU BOLÃO</span><h2>Monte seus jogos</h2></div><span className="price-chip">{money(price)} <small>total</small></span></div>
            <div className="count-row"><div><strong>Dezenas por aposta</strong><span>A CAIXA permite marcar de 6 a 20</span></div><div className="stepper"><button onClick={() => changeNumbersPerGame(numbersPerGame - 1)} aria-label="Diminuir dezenas" disabled={numbersPerGame <= 6}>−</button><span>{numbersPerGame}</span><button onClick={() => changeNumbersPerGame(numbersPerGame + 1)} aria-label="Adicionar dezena" disabled={numbersPerGame >= 20}>+</button></div></div>
            <div className="count-row"><div><strong>Quantas apostas?</strong><span>Limite para {numbersPerGame} dezenas: {rules.maxBets} {rules.maxBets === 1 ? 'aposta' : 'apostas'}</span></div><div className="stepper"><button onClick={() => changeCount(gameCount - 1)} aria-label="Diminuir apostas" disabled={gameCount <= 1}>−</button><span>{gameCount}</span><button onClick={() => changeCount(gameCount + 1)} aria-label="Aumentar quantidade de apostas" disabled={gameCount >= rules.maxBets}>+</button></div></div>
            <div className="game-tabs" role="tablist" aria-label="Escolha a aposta para editar">{games.map((game, index) => <button key={index} role="tab" aria-selected={activeGame === index} className={activeGame === index ? 'game-tab active' : 'game-tab'} onClick={() => setActiveGame(index)}>Aposta {index + 1}<span className={game.length === numbersPerGame ? 'tab-check done' : 'tab-check'}>{game.length === numbersPerGame ? <Check size={11} /> : game.length}</span></button>)}<button className="add-game" onClick={() => changeCount(gameCount + 1)} disabled={gameCount >= rules.maxBets} aria-label="Adicionar outra aposta"><Plus size={17} /></button></div>
            <div className="pick-instruction"><span>Marque <b>{numbersPerGame - selection.length}</b> {numbersPerGame - selection.length === 1 ? 'dezena' : 'dezenas'} para esta aposta</span><button onClick={randomize}><Dices size={15} /> Surpresinha</button></div>
            <div className="number-grid" aria-label="Números disponíveis">{Array.from({ length: 60 }, (_, index) => index + 1).map((number) => <button key={number} className={`number-ball ${selection.includes(number) ? 'selected' : ''}`} onClick={() => toggleNumber(number)} aria-pressed={selection.includes(number)} aria-label={`Número ${number}${selection.includes(number) ? ', selecionado' : ''}`}>{String(number).padStart(2, '0')}</button>)}</div>
            <div className="selection-footer"><div className="selected-preview">{selection.length ? selection.slice().sort((a, b) => a - b).map((number) => <span key={number}>{String(number).padStart(2, '0')}</span>) : <span className="empty-selection">Seus números aparecem aqui</span>}</div><span className="selection-count">{selection.length}/{numbersPerGame}</span></div>
            <div className="price-note"><CircleHelp size={15} /><span>{numbersPerGame} dezenas formam {simpleBetCount(numbersPerGame).toLocaleString('pt-BR')} combinações de 6 · preço CAIXA: <b>{money(pricePerGame)} por aposta</b></span></div>
            <details className="caixa-rules"><summary><ShieldCheck size={15} /> Regras do Bolão CAIXA <ChevronDown size={14} /></summary><div className="caixa-rules-body"><p>Para um bolão oficial com {numbersPerGame} dezenas: <b>{rules.minShares} a {rules.maxShares} cotas</b>, cota mínima de <b>{money(rules.minSharePrice)}</b>, bolão entre <b>{money(rules.minPool)} e {money(rules.maxPool)}</b> e até <b>{rules.maxBets} {rules.maxBets === 1 ? 'aposta' : 'apostas'} por recibo</b>.</p><p>As apostas do mesmo bolão oficial devem ter a mesma quantidade de dezenas. A CAIXA informa tarifa de serviço de até 35% em cotas vendidas nos canais indicados; essa tarifa não está incluída neste cálculo.</p><a href="https://loterias.caixa.gov.br/Paginas/Mega-Sena.aspx" target="_blank" rel="noreferrer">Consultar regras e tabela diretamente na CAIXA <ArrowRight size={13} /></a><small>Este site é apenas um organizador de palpites: não registra apostas, não emite recibos oficiais e não recebe pagamentos.</small></div></details>
          </section>

          <aside className="summary-column">
            <section className="summary-card panel"><span className="step-label">QUASE LÁ</span><h3>Seus dados</h3><p>Para o organizador identificar seu palpite.</p><label htmlFor="participant-name">Seu nome</label><input id="participant-name" value={name} onChange={(event) => { setName(event.target.value); setSaved(false) }} placeholder="Como podemos te chamar?" autoComplete="name" /><label htmlFor="participant-phone">WhatsApp</label><input id="participant-phone" value={phone} onChange={(event) => { setPhone(event.target.value); setSaved(false) }} placeholder="(11) 99999-9999" inputMode="tel" autoComplete="tel" /><div className="summary-total"><span>{gameCount} {gameCount === 1 ? 'aposta' : 'apostas'} <small>× {money(pricePerGame)}</small></span><strong>{money(price)}</strong></div><button className="submit-button" onClick={submitEntry}>{saved ? <><Check size={17} /> Palpite registrado</> : <>Confirmar meu palpite <ArrowRight size={17} /></>}</button><p className="privacy-note"><ShieldCheck size={14} /> Seus dados ficam visíveis apenas ao organizador.</p>{notice && <p className={saved ? 'form-notice success' : 'form-notice'} role="status">{notice}</p>}</section>
            <section className="how-card"><div className="how-icon"><Ticket size={18} /></div><div><strong>Simples assim</strong><p>O site organiza os palpites e informa o valor. O pagamento é combinado diretamente com o organizador.</p></div><ChevronDown size={16} className="how-chevron" /></section>
            <button className="share-link" onClick={() => { void navigator.clipboard?.writeText(window.location.href); setNotice('Link copiado para compartilhar!') }}><Copy size={15} /> Compartilhar este bolão</button>
          </aside>
        </div>
        <footer className="site-footer"><span>Feito pra sonhar junto <span className="footer-star">✳</span></span><span>Este site não realiza apostas nem pagamentos.</span></footer>
      </section> : <AdminView onBack={() => setIsAdmin(false)} />}
      <div className="mobile-bottom"><span><small>TOTAL DO SEU PALPITE</small><strong>{money(price)}</strong></span><button onClick={() => document.getElementById('participant-name')?.focus()}>Continuar <ArrowRight size={16} /></button></div>
    </main>
  )
}

function AdminView({ onBack }: { onBack: () => void }) {
  const [filter, setFilter] = useState<'todos' | 'pendente' | 'confirmado'>('todos')
  const [entries, setEntries] = useState(demoEntries)
  const [copied, setCopied] = useState(false)
  const allBets = entries.reduce((total, entry) => total + entry.games.length, 0)
  const total = entries.reduce((sum, entry) => sum + totalEntryPrice(entry.games), 0)
  const shownEntries = entries.filter((entry) => filter === 'todos' || (filter === 'confirmado' ? entry.paid : !entry.paid))
  return <section className="admin-shell"><div className="admin-top"><button className="back-link" onClick={onBack}><ArrowLeft size={16} /> Voltar ao bolão</button><span className="admin-badge"><ShieldCheck size={14} /> VISÃO DO ORGANIZADOR</span></div><div className="admin-heading"><div><span className="step-label">PAINEL DO BOLÃO</span><h1>Oi, organizador<span>.</span></h1><p>Acompanhe os palpites e organize tudo em um só lugar.</p></div><button className="share-admin" onClick={() => { void navigator.clipboard?.writeText(window.location.href); setCopied(true) }}><Copy size={15} /> {copied ? 'Link copiado' : 'Convidar pessoas'}</button></div><div className="stats-grid"><div className="stat-card"><span>PARTICIPANTES</span><strong>{entries.length.toString().padStart(2, '0')}</strong><small><Users size={13} /> neste bolão</small></div><div className="stat-card"><span>APOSTAS MARCADAS</span><strong>{allBets.toString().padStart(2, '0')}</strong><small><Ticket size={13} /> palpites enviados</small></div><div className="stat-card total-stat"><span>VALOR ESTIMADO</span><strong>{money(total)}</strong><small><CircleHelp size={13} /> {money(6)} por jogo</small></div></div><section className="entries-panel panel"><div className="entries-head"><div><span className="step-label">PALPITES</span><h2>Participantes</h2></div><div className="filter-tabs">{(['todos', 'pendente', 'confirmado'] as const).map((item) => <button key={item} onClick={() => setFilter(item)} className={filter === item ? 'filter-tab active' : 'filter-tab'}>{item === 'todos' ? 'Todos' : item === 'pendente' ? 'Pendente' : 'Confirmado'}</button>)}</div></div><div className="entry-list">{shownEntries.map((entry) => <article className="entry" key={entry.name}><div className="entry-person"><span className="avatar">{entry.initials}</span><span><strong>{entry.name}</strong><small>{entry.games.length} {entry.games.length === 1 ? 'aposta' : 'apostas'} · {money(totalEntryPrice(entry.games))}</small></span></div><div className="entry-games">{entry.games.map((game, i) => <div className="entry-game" key={i}><span className="game-number">J{i + 1}</span>{game.map((number) => <b key={number}>{String(number).padStart(2, '0')}</b>)}</div>)}</div><div className="entry-actions"><span className={entry.paid ? 'status confirmed' : 'status pending'}><i />{entry.paid ? 'Confirmado' : 'Pendente'}</span><button aria-label={`Alternar status de ${entry.name}`} onClick={() => setEntries((current) => current.map((person) => person.name === entry.name ? { ...person, paid: !person.paid } : person))}><Check size={15} /></button><button aria-label={`Remover ${entry.name}`} onClick={() => setEntries((current) => current.filter((person) => person.name !== entry.name))}><Trash2 size={15} /></button></div></article>)}</div><div className="admin-footnote"><CircleHelp size={15} /> Status apenas para organização. Nenhum pagamento é processado pelo site.</div></section><div className="admin-tip"><div className="tip-icon"><Sparkles size={17} /></div><p><strong>Dica de organizador</strong><br />Compartilhe o link do bolão com a turma. Cada pessoa marca os próprios números e você acompanha tudo por aqui.</p><ArrowDown size={16} /></div><footer className="site-footer"><span>Feito pra sonhar junto <span className="footer-star">✳</span></span><span>Este site não realiza apostas nem pagamentos.</span></footer></section>
}
