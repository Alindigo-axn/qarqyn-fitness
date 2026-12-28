"use client"

import NumberFlow from "@number-flow/react"
import * as React from "react"
import { BarbellHero, calm, Icon, VisitCalendar } from "./blocks"
import FinanceBento from "./finance-bento"
import type { Branch } from "./content"
import { BRANCHES, BRAND, CLASSES, CONTACT, DEMO_NOTE, AUTHOR, FACTS, FAQ, FORMATS, GOAL_IDS, HERO, LOAD, NAV, PERIODS, PERKS, PLANS, PROGRESS, QUIZ, STEPS } from "./content"

export type Lead = { name: string; phone: string; interest: string }
type Ask = (interest?: string) => void

const money = (n: number) => Math.round(n).toLocaleString("ru-RU") + " ₸"
const wa = (text: string) => "https://wa.me/" + CONTACT.whatsapp + "?text=" + encodeURIComponent(text)
const Images = React.createContext("images/")
const Photo = ({ src, alt = "" }: { src: string; alt?: string }) => <img src={React.useContext(Images) + src} alt={alt} loading="lazy" decoding="async" />
const Logo = () => <span className="logo"><svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor"><circle cx="16" cy="16" r="12" strokeWidth="5" /><circle cx="16" cy="16" r="3.500" strokeWidth="2.500" /></svg>{BRAND}</span>

/** Мягкое появление блока, когда он входит на экран. */
function Rise({ children, className = "", as: Tag = "div", ...rest }: { children: React.ReactNode; className?: string; as?: "div" | "section"; id?: string }) {
  const ref = React.useRef(null as HTMLElement | null)
  React.useEffect(() => {
    const el = ref.current
    if (!el || calm() || el.getBoundingClientRect().top < innerHeight * 0.9) return
    el.dataset.wait = ""
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { delete el.dataset.wait; io.disconnect() } }, { rootMargin: "0px 0px -8% 0px" })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return <Tag ref={ref as React.RefObject<HTMLDivElement>} className={"rise " + className} {...rest}>{children}</Tag>
}

function Quiz({ ask }: { ask: Ask }) {
  const [step, setStep] = React.useState(0)
  const [ans, setAns] = React.useState([] as number[])
  const done = step >= QUIZ.length
  const goal = GOAL_IDS[ans[0]] || "fit"
  const fits = CLASSES.filter((c) => c.goals.includes(goal) && (ans[1] === 0 || c.beginner)).slice(0, 3)
  const careful = ans[2] === 1
  const plan = careful || ans[1] === 2 ? PLANS[2] : PLANS[1]
  return (
    <div className="quiz">
      <div className="quiz-card">
        {!done ? (
          <div key={step} className="swap">
            <p className="muted">Вопрос {step + 1} из {QUIZ.length}</p>
            <h3>{QUIZ[step].q}</h3>
            <div className="answers">{QUIZ[step].a.map((a, i) => <button key={a} aria-pressed={ans[step] === i} onClick={() => { setAns((x) => x.slice(0, step).concat(i)); setStep(step + 1) }}>{a}<Icon name="right" size={18} /></button>)}</div>
            <button className="link" style={{ visibility: step ? "visible" : "hidden" }} onClick={() => setStep(step - 1)}>Назад</button>
          </div>
        ) : (
          <div key="end" className="swap" aria-live="polite">
            <p className="muted">Готово</p>
            <h3>Вам подойдёт карта «{plan.name}»</h3>
            <p>Начните с этих тренировок: {fits.map((c) => c.name.toLowerCase()).join(", ")}.</p>
            {careful && <p>При травме сначала спросите врача, какие нагрузки можно, и расскажите о ней тренеру до первой тренировки.</p>}
            <div className="btns"><button className="btn" onClick={() => ask("Подбор: " + ans.map((a, i) => QUIZ[i].a[a].toLowerCase()).join("; "))}>Получить консультацию</button><button className="btn line" onClick={() => { setAns([]); setStep(0) }}>Пройти ещё раз</button></div>
          </div>
        )}
      </div>
    </div>
  )
}

function LoadChart() {
  const now = new Date().getHours()
  const [hot, setHot] = React.useState(-1)
  const cur = LOAD.find((l) => l[0] === (hot >= 0 ? hot : 15)) || LOAD[0]
  return (
    <div className="load">
      <p><b>{cur[0]}:00</b> {cur[1] < 40 ? "свободно" : cur[1] < 75 ? "средне" : "людно"}</p>
      <div className="bars" onPointerLeave={() => setHot(-1)} role="img" aria-label="Свободнее всего с 10 до 12 и с 14 до 16 часов, люднее всего с 18 до 21">
        {LOAD.map(([h, v]) => <span key={h} onPointerEnter={() => setHot(h)}><i data-on={cur[0] === h} data-calm={v < 40} style={{ height: v + "%" }} />{h % 3 === 0 && <small>{h}</small>}</span>)}
      </div>
      <p className="muted small">Пример для филиала «Центр»{now >= 6 ? ". Сейчас " + now + ":00" : ""}</p>
    </div>
  )
}

const mapQuery = (b: Branch) => (b.place ? "q=" + encodeURIComponent(b.place) : "ll=" + b.at.join(",")) + "&z=" + (b.place ? 16 : 14)
const mapLink = (b: Branch) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(b.place || b.at.join(","))

/** Google Карта. Где площадка запрещает встраивание, вместо неё показывается ссылка. */
function GoogleMap({ branch }: { branch: Branch }) {
  const [blocked, setBlocked] = React.useState(false)
  React.useEffect(() => {
    const no = (e: SecurityPolicyViolationEvent) => { if (/frame|child|default/.test(e.effectiveDirective) && /google/.test(e.blockedURI)) setBlocked(true) }
    document.addEventListener("securitypolicyviolation", no)
    return () => document.removeEventListener("securitypolicyviolation", no)
  }, [])
  return (
    <div className="map">
      {blocked
        ? <div className="map-off"><h3>Карта откроется на вашем сайте</h3><p>В этом предпросмотре Google Карты отключены.</p><a className="btn" href={mapLink(branch)} target="_blank" rel="noopener">Открыть в Google Картах</a></div>
        : <iframe key={branch.id} title={"Google Карта: " + branch.name} src={"https://maps.google.com/maps?" + mapQuery(branch) + "&hl=ru&output=embed"} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />}
    </div>
  )
}

function Branches({ ask }: { ask: Ask }) {
  const [only, setOnly] = React.useState("all")
  const [id, setId] = React.useState(BRANCHES[0].id)
  const list = BRANCHES.filter((b) => only === "all" || (only === "sauna" ? b.sauna : b.bank === only))
  const cur = list.find((b) => b.id === id) || list[0]
  return (
    <>
      <div className="chips" role="group" aria-label="Показать филиалы">{[["all", "Все"], ["Правый берег", "Правый берег"], ["Левый берег", "Левый берег"], ["sauna", "С сауной"]].map(([k, l]) => <button key={k} aria-pressed={only === k} onClick={() => setOnly(k)}>{l}</button>)}</div>
      <div className="branches">
        <ul className="blist">
          {list.map((b) => (
            <li key={b.id} data-on={b.id === cur.id}>
              <button aria-expanded={b.id === cur.id} onClick={() => setId(b.id)}><strong>{b.name}</strong><span>{b.address}</span></button>
              {b.id === cur.id && (
                <div>
                  <p>{b.bank}, {b.hours}<br />{b.area} м², карта на год от {money(b.price)} в месяц</p>
                  <p>{b.zones.concat(b.sauna ? ["финская сауна"] : []).join(", ").toLowerCase().replace(/^./, (x) => x.toUpperCase())}</p>
                  <div className="btns"><button className="btn" onClick={() => ask("Филиал «" + b.name + "»")}>Записаться</button><a className="btn line" href={mapLink(b)} target="_blank" rel="noopener">Маршрут</a></div>
                </div>
              )}
            </li>
          ))}
        </ul>
        <GoogleMap branch={cur} />
      </div>
    </>
  )
}

function formatPhone(v: string) {
  let d = v.replace(/\D/g, "")
  if (!d) return ""
  if (d[0] === "8") d = "7" + d.slice(1)
  if (d[0] !== "7") d = "7" + d
  return ["+7", d.slice(1, 4), d.slice(4, 7), d.slice(7, 9), d.slice(9, 11)].filter(Boolean).join(" ")
}

function LeadForm({ interest, onLead, onClose }: { interest: string; onLead?: (l: Lead) => unknown; onClose: () => void }) {
  const box = React.useRef(null as HTMLDialogElement | null)
  const [f, setF] = React.useState({ name: "", phone: "", interest })
  const [note, setNote] = React.useState({ bad: false, text: "" })
  const [busy, setBusy] = React.useState(false)
  React.useEffect(() => { const d = box.current; if (d && !d.open) d.showModal() }, [])
  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!f.name.trim()) return setNote({ bad: true, text: "Напишите, как к вам обращаться." })
    if (f.phone.replace(/\D/g, "").length < 11) return setNote({ bad: true, text: "Проверьте номер: нужно 11 цифр." })
    if (!onLead) return setNote({ bad: false, text: "Форма заполнена верно. Это демо, поэтому заявка никуда не отправлена." })
    setBusy(true)
    const ok = await Promise.resolve().then(() => onLead(f)).then((r) => r !== false, () => false)
    setBusy(false)
    setNote(ok ? { bad: false, text: "Заявка принята. Администратор перезвонит вам." } : { bad: true, text: "Не получилось отправить. Попробуйте ещё раз или позвоните нам." })
  }
  const options = Array.from(new Set([interest, "Пробная тренировка", ...PLANS.map((p) => "Карта «" + p.name + "»"), ...BRANCHES.map((b) => "Филиал «" + b.name + "»")]))
  return (
    <dialog ref={box} aria-labelledby="lead-t" onClose={onClose} onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
      <form onSubmit={submit} noValidate>
        <button type="button" className="close" aria-label="Закрыть" onClick={() => box.current && box.current.close()}><Icon name="x" /></button>
        <h2 id="lead-t">Оставьте заявку</h2>
        <p>Администратор перезвонит и подберёт время.</p>
        <label>Имя<input id="lead-name" autoFocus autoComplete="given-name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
        <label>Телефон<input id="lead-phone" type="tel" autoComplete="tel" placeholder="+7 700 000 00 00" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value.length < f.phone.length ? e.target.value : formatPhone(e.target.value) })} /></label>
        <label>Что интересно<select id="lead-interest" value={f.interest} onChange={(e) => setF({ ...f, interest: e.target.value })}>{options.map((o) => <option key={o}>{o}</option>)}</select></label>
        <button className="btn" disabled={busy}>{busy ? "Отправляем" : "Отправить заявку"}</button>
        <a className="link" href={wa("Здравствуйте! Интересует: " + f.interest)} target="_blank" rel="noopener">Или напишите в WhatsApp</a>
        <p role="status" data-bad={note.bad}>{note.text}</p>
      </form>
    </dialog>
  )
}

export default function FitnessClubLanding({ onLead, images = "images/" }: { onLead?: (l: Lead) => unknown; images?: string }) {
  const [lead, setLead] = React.useState(null as string | null)
  const [menu, setMenu] = React.useState(false)
  const [period, setPeriod] = React.useState(2)
  const ask: Ask = (interest = "Пробная тренировка") => { setMenu(false); setLead(interest) }
  const go = (e: React.MouseEvent, href: string) => {
    e.preventDefault()
    setMenu(false)
    const el = document.getElementById(href.slice(1))
    if (el) el.scrollIntoView({ behavior: calm() ? "auto" : "smooth" })
  }
  const hello = wa("Здравствуйте! Хочу записаться на пробную тренировку.")
  const Cta = ({ first = "Пробная тренировка" }: { first?: string }) => <div className="btns"><button className="btn" onClick={() => ask()}>{first}</button><a className="btn line" href={hello} target="_blank" rel="noopener">Написать в WhatsApp →</a></div>
  const per = PERIODS[period]
  return (
    <Images.Provider value={images}>
      <header className="nav">
        <div className="wrap">
          <a href="#top" onClick={(e) => { e.preventDefault(); scrollTo({ top: 0, behavior: calm() ? "auto" : "smooth" }) }}><Logo /></a>
          <nav aria-label="Основная">{NAV.map((n) => <a key={n.href} href={n.href} onClick={(e) => go(e, n.href)}>{n.label}</a>)}</nav>
          <a className="tel" href={"tel:" + CONTACT.phone.replace(/ /g, "")}>{CONTACT.phone}</a>
          <button className="btn" onClick={() => ask()}>Записаться</button>
          <button className="burger" aria-label="Меню" aria-expanded={menu} onClick={() => setMenu(!menu)}><Icon name={menu ? "x" : "menu"} size={24} /></button>
        </div>
        {menu && <nav className="drop" aria-label="Меню">{NAV.map((n) => <a key={n.href} href={n.href} onClick={(e) => go(e, n.href)}>{n.label}</a>)}</nav>}
      </header>

      <main>
        <section className="wrap hero">
          <p className="eyebrow">{HERO.eyebrow}</p>
          <h1>{HERO.title}</h1>
          <p className="lede">{HERO.text}</p>
          <Cta />
          <div className="stage"><BarbellHero brand={BRAND} photo={images + "hall.jpg"} /></div>
          <ul className="formats">{FORMATS.map((f) => <li key={f.tab}><div><Photo src={f.image} alt={f.alt} /></div><h3>{f.tab}</h3><p>{f.text}</p></li>)}</ul>
        </section>

        <ul className="wrap facts">{FACTS.map(([a, b]) => <li key={b}><b>{a}</b>{b}</li>)}</ul>

        <section className="dark" id="progress">
          <Rise className="wrap">
            <h2>Прогресс видно в цифрах</h2>
            <p className="lede">Раз в месяц тренер делает замеры и показывает, что изменилось. Ниже пример такого отчёта.</p>
            <FinanceBento data={PROGRESS} title="Отчёт за месяц" subtitle="пример" className="report" />
            <div className="visits"><VisitCalendar /></div>
          </Rise>
        </section>

        <Rise as="section" className="wrap sec center">
          <h2>От заявки до первой тренировки</h2>
          <p className="lede">Без оплаты вперёд и сложных анкет.</p>
          <Cta />
          <div className="ruler" aria-hidden="true" />
          <ol className="steps">{STEPS.map((s) => <li key={s.title}><p className="eyebrow">{s.when}</p><h3>{s.title}</h3><ul className="ticks">{s.points.map((p) => <li key={p}><Icon name="check" size={17} />{p}</li>)}</ul></li>)}</ol>
        </Rise>

        <section className="tint" id="branches"><Rise className="wrap"><div className="split-h"><h2>Выберите зал поближе</h2><p className="lede">Нажмите на филиал, чтобы увидеть его на карте.</p></div><Branches ask={ask} /></Rise></section>

        <Rise as="section" className="wrap sec" id="classes">
          <div className="split-h"><h2>Восемь направлений для любого уровня</h2><p className="lede">В группах до 12 человек, тренер успевает подойти к каждому.</p></div>
          <div className="classes-g"><div><Photo src="strength.jpg" alt="Атлет тянет перекладину" /></div><ul className="classes">{CLASSES.map((c) => <li key={c.id}><h3>{c.name}</h3><span>{c.beginner ? "Для новичков" : "С опытом"}</span><span>{c.time} минут</span></li>)}</ul></div>
        </Rise>

        <Rise as="section" className="wrap sec top0">
          <div className="bento">
            <div className="card start"><h3>Не знаете, с чего начать?</h3><p>Ответьте на три вопроса, и мы подскажем карту и тренировки.</p><Quiz ask={ask} /></div>
            <div className="card"><h3>Когда в зале свободнее</h3><p>Приходите днём, если любите простор.</p><LoadChart /></div>
            {PERKS.map((p) => <div className="card perk" key={p.title}><span><Icon name={p.icon} size={22} /></span><h3>{p.title}</h3><p>{p.text}</p></div>)}
          </div>
        </Rise>

        <Rise as="section" className="wrap sec" id="cards">
          <div className="center"><h2>Клубные карты</h2><p className="lede">Чем дольше срок, тем ниже цена за месяц.</p>
            <div className="periods" role="group" aria-label="Срок карты">{PERIODS.map((p, i) => <button key={p.label} aria-pressed={period === i} onClick={() => setPeriod(i)}>{p.label}{p.off > 0 && <small> −{p.off * 100}%</small>}</button>)}</div></div>
          <div className="plans">{PLANS.map((p) => {
            const m = p.price * (1 - per.off)
            return (
              <div className="card plan" data-main={!!p.main} key={p.name}>
                <div><h3>{p.name}{p.main && <em>Популярная</em>}</h3><p>{p.text}</p></div>
                <div><span className="sum"><NumberFlow value={m} locales="ru-RU" suffix=" ₸" /></span><p>в месяц, всего {money(m * per.months)}</p></div>
                <button className={"btn" + (p.main ? "" : " line")} onClick={() => ask("Карта «" + p.name + "»")}>Выбрать</button>
                <ul className="ticks">{p.points.map((x) => <li key={x}><Icon name="check" size={17} />{x}</li>)}</ul>
              </div>
            )
          })}</div>
        </Rise>

        <Rise as="section" className="wrap sec faq" id="faq">
          <div><h2>Частые вопросы</h2><p className="lede">Не нашли ответ? Позвоните:<br />{CONTACT.phone}</p></div>
          <div>{FAQ.map(([q, a], i) => <details key={q} open={i === 0}><summary>{q}<Icon name="plus" /></summary><p>{a}</p></details>)}</div>
        </Rise>

        <section className="end"><Photo src="hall.jpg" /><div><h2>Первая тренировка бесплатно</h2><Cta first="Записаться" /></div></section>
      </main>

      <footer>
        <div className="wrap">
          <div className="foot"><div><Logo /><p>{CONTACT.city}, {BRANCHES.length} филиалов<br />{CONTACT.phone}<br />Каждый день, 06:00–00:00</p></div>
            <div><h3>Сайт</h3>{NAV.map((n) => <a key={n.href} href={n.href} onClick={(e) => go(e, n.href)}>{n.label}</a>)}</div>
            <div><h3>Филиалы</h3>{BRANCHES.map((b) => <a key={b.id} href="#branches" onClick={(e) => go(e, "#branches")}>{b.name}</a>)}</div>
            <div><h3>Связаться</h3><a href={hello} target="_blank" rel="noopener">WhatsApp</a><button onClick={() => ask()}>Оставить заявку</button></div></div>
          <div className="legal"><span>© {BRAND}, {new Date().getFullYear()}</span><span>{DEMO_NOTE}</span>
          <a className="made" href={AUTHOR.href} target="_blank" rel="noopener">{AUTHOR.text}</a></div>
        </div>
      </footer>
      {lead !== null && <LeadForm interest={lead} onLead={onLead} onClose={() => setLead(null)} />}
    </Images.Provider>
  )
}
