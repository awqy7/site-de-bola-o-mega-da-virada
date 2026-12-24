'use client'

import { useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, Check, ChevronDown, CircleHelp, Copy, Dices, Plus, ShieldCheck, Sparkles, Ticket, Trash2, Trophy, Users } from 'lucide-react'

type Game = number[]

const demoEntries = [
  { name: 'Mariana Costa', initials: 'MC', games: [[4, 12, 23, 31, 44, 58], [7, 16, 28, 35, 49, 53]], paid: false },
  { name: 'Rafael Mendes', initials: 'RM', games: [[2, 15, 19, 33, 46, 60]], paid: true },
  { name: 'Camila Oliveira', initials: 'CO', games: [[8, 14, 27, 36, 41, 55], [3, 11, 25, 39, 48, 57], [1, 18, 22, 34, 43, 59]], paid: false },
]

const money = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export default function Home() {
  const [isAdmin, setIsAdmin] = useState(false)
  const [gameCount, setGameCount] = useState(1)
  const [games, setGames] = useState<Game[]>([[]])
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [saved, setSaved] = useState(false)
  const [activeGame, setActiveGame] = useState(0)
  const [notice, setNotice] = useState('')
  const pricePerGame = 6
  const price = gameCount * pricePerGame
  const selection = games[activeGame] ?? []

  function changeCount(next: number) {
    const count = Math.min(10, Math.max(1, next))
    setGameCount(count)
    setGames((current) => Array.from({ length: count }, (_, index) => current[index] ?? []))
    setActiveGame((current) => Math.min(current, count - 1))
    setSaved(false)
  }

  function toggleNumber(number: number) {
    setGames((current) => current.map((game, index) => {
      if (index !== activeGame) return game
      if (game.includes(number)) return game.filter((item) => item !== number)
      return game.length < 6 ? [...game, number] : game
    }))
    setSaved(false)
  }

  function randomize() {
    const numbers = Array.from({ length: 60 }, (_, i) => i + 1)
    const shuffled = numbers.sort(() => Math.random() - 0.5).slice(0, 6).sort((a, b) => a - b)
    setGames((current) => current.map((game, index) => index === activeGame ? shuffled : game))
    setSaved(false)
  }

  function submitEntry() {
    if (!name.trim() || !phone.trim()) { setNotice('Preencha seu nome e WhatsApp para continuar.'); return }
    if (games.some((game) => game.length !== 6)) { setNotice('Complete 6 números em cada jogo antes de confirmar.'); return }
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
            <div className="count-row"><div><strong>Quantos jogos?</strong><span>Cada jogo tem 6 números</span></div><div className="stepper"><button onClick={() => changeCount(gameCount - 1)} aria-label="Diminuir jogos" disabled={gameCount <= 1}>−</button><span>{gameCount}</span><button onClick={() => changeCount(gameCount + 1)} aria-label="Adicionar jogo" disabled={gameCount >= 10}>+</button></div></div>
            <div className="game-tabs" role="tablist" aria-label="Escolha o jogo para editar">{games.map((game, index) => <button key={index} role="tab" aria-selected={activeGame === index} className={activeGame === index ? 'game-tab active' : 'game-tab'} onClick={() => setActiveGame(index)}>Jogo {index + 1}<span className={game.length === 6 ? 'tab-check done' : 'tab-check'}>{game.length === 6 ? <Check size={11} /> : game.length}</span></button>)}<button className="add-game" onClick={() => changeCount(gameCount + 1)} disabled={gameCount >= 10} aria-label="Adicionar jogo"><Plus size={17} /></button></div>
            <div className="pick-instruction"><span>Escolha <b>{6 - selection.length}</b> {6 - selection.length === 1 ? 'número' : 'números'}</span><button onClick={randomize}><Dices size={15} /> Surpreenda-me</button></div>
            <div className="number-grid" aria-label="Números disponíveis">{Array.from({ length: 60 }, (_, index) => index + 1).map((number) => <button key={number} className={`number-ball ${selection.includes(number) ? 'selected' : ''}`} onClick={() => toggleNumber(number)} aria-pressed={selection.includes(number)} aria-label={`Número ${number}${selection.includes(number) ? ', selecionado' : ''}`}>{String(number).padStart(2, '0')}</button>)}</div>
            <div className="selection-footer"><div className="selected-preview">{selection.length ? selection.slice().sort((a, b) => a - b).map((number) => <span key={number}>{String(number).padStart(2, '0')}</span>) : <span className="empty-selection">Seus números aparecem aqui</span>}</div><span className="selection-count">{selection.length}/6</span></div>
            <div className="price-note"><CircleHelp size={15} /><span>Valor estimado: <b>{money(pricePerGame)} por jogo</b> · sem pagamento pelo site</span></div>
          </section>

          <aside className="summary-column">
            <section className="summary-card panel"><span className="step-label">QUASE LÁ</span><h3>Seus dados</h3><p>Para o organizador identificar seu palpite.</p><label htmlFor="participant-name">Seu nome</label><input id="participant-name" value={name} onChange={(event) => { setName(event.target.value); setSaved(false) }} placeholder="Como podemos te chamar?" autoComplete="name" /><label htmlFor="participant-phone">WhatsApp</label><input id="participant-phone" value={phone} onChange={(event) => { setPhone(event.target.value); setSaved(false) }} placeholder="(11) 99999-9999" inputMode="tel" autoComplete="tel" /><div className="summary-total"><span>{gameCount} {gameCount === 1 ? 'jogo' : 'jogos'} <small>× {money(pricePerGame)}</small></span><strong>{money(price)}</strong></div><button className="submit-button" onClick={submitEntry}>{saved ? <><Check size={17} /> Palpite registrado</> : <>Confirmar meu palpite <ArrowRight size={17} /></>}</button><p className="privacy-note"><ShieldCheck size={14} /> Seus dados ficam visíveis apenas ao organizador.</p>{notice && <p className={saved ? 'form-notice success' : 'form-notice'} role="status">{notice}</p>}</section>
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
  const allGames = entries.reduce((total, entry) => total + entry.games.length, 0)
  const total = allGames * 6
  const shownEntries = entries.filter((entry) => filter === 'todos' || (filter === 'confirmado' ? entry.paid : !entry.paid))
  return <section className="admin-shell"><div className="admin-top"><button className="back-link" onClick={onBack}><ArrowLeft size={16} /> Voltar ao bolão</button><span className="admin-badge"><ShieldCheck size={14} /> VISÃO DO ORGANIZADOR</span></div><div className="admin-heading"><div><span className="step-label">PAINEL DO BOLÃO</span><h1>Oi, organizador<span>.</span></h1><p>Acompanhe os palpites e organize tudo em um só lugar.</p></div><button className="share-admin" onClick={() => { void navigator.clipboard?.writeText(window.location.href); setCopied(true) }}><Copy size={15} /> {copied ? 'Link copiado' : 'Convidar pessoas'}</button></div><div className="stats-grid"><div className="stat-card"><span>PARTICIPANTES</span><strong>{entries.length.toString().padStart(2, '0')}</strong><small><Users size={13} /> neste bolão</small></div><div className="stat-card"><span>JOGOS MARCADOS</span><strong>{allGames.toString().padStart(2, '0')}</strong><small><Ticket size={13} /> combinações</small></div><div className="stat-card total-stat"><span>VALOR ESTIMADO</span><strong>{money(total)}</strong><small><CircleHelp size={13} /> {money(6)} por jogo</small></div></div><section className="entries-panel panel"><div className="entries-head"><div><span className="step-label">PALPITES</span><h2>Participantes</h2></div><div className="filter-tabs">{(['todos', 'pendente', 'confirmado'] as const).map((item) => <button key={item} onClick={() => setFilter(item)} className={filter === item ? 'filter-tab active' : 'filter-tab'}>{item === 'todos' ? 'Todos' : item === 'pendente' ? 'Pendente' : 'Confirmado'}</button>)}</div></div><div className="entry-list">{shownEntries.map((entry) => <article className="entry" key={entry.name}><div className="entry-person"><span className="avatar">{entry.initials}</span><span><strong>{entry.name}</strong><small>{entry.games.length} {entry.games.length === 1 ? 'jogo' : 'jogos'} · {money(entry.games.length * 6)}</small></span></div><div className="entry-games">{entry.games.map((game, i) => <div className="entry-game" key={i}><span className="game-number">J{i + 1}</span>{game.map((number) => <b key={number}>{String(number).padStart(2, '0')}</b>)}</div>)}</div><div className="entry-actions"><span className={entry.paid ? 'status confirmed' : 'status pending'}><i />{entry.paid ? 'Confirmado' : 'Pendente'}</span><button aria-label={`Alternar status de ${entry.name}`} onClick={() => setEntries((current) => current.map((person) => person.name === entry.name ? { ...person, paid: !person.paid } : person))}><Check size={15} /></button><button aria-label={`Remover ${entry.name}`} onClick={() => setEntries((current) => current.filter((person) => person.name !== entry.name))}><Trash2 size={15} /></button></div></article>)}</div><div className="admin-footnote"><CircleHelp size={15} /> Status apenas para organização. Nenhum pagamento é processado pelo site.</div></section><div className="admin-tip"><div className="tip-icon"><Sparkles size={17} /></div><p><strong>Dica de organizador</strong><br />Compartilhe o link do bolão com a turma. Cada pessoa marca os próprios números e você acompanha tudo por aqui.</p><ArrowDown size={16} /></div><footer className="site-footer"><span>Feito pra sonhar junto <span className="footer-star">✳</span></span><span>Este site não realiza apostas nem pagamentos.</span></footer></section>
}
