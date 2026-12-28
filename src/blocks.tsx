"use client"

import * as React from "react"
import type { Loaded, SceneApi } from "./barbell-scene"
import { BAR, DISCS } from "./content"

export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches
const discOf = (kg: number) => DISCS.find((p) => p.kg === kg) || DISCS[0]

const ICONS: { [k: string]: string } = {
  check: "M5 12.5l4.5 4.5L19 7.5", right: "M9 6l6 6-6 6", left: "M15 6l-6 6 6 6", plus: "M12 5v14M5 12h14", minus: "M6 12h12", x: "M6 6l12 12M18 6L6 18", menu: "M4 8h16M4 16h16",
  pin: "M12 21s7-6.2 7-11.500a7 7 0 1 0-14 0C5 14.800 12 21 12 21zM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z", pause: "M9 6v12M15 6v12", user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.500 20.500a7.500 7.500 0 0 1 15 0",
}
export const Icon = ({ name, size = 20 }: { name: string; size?: number }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[name]} /></svg>

/* ---------- первый экран: штанга ---------- */

export function BarbellHero({ brand, photo }: { brand: string; photo: string }) {
  const [load, setLoad] = React.useState([{ id: 0, kg: 25 }, { id: 1, kg: 20 }] as Loaded[])
  const [landed, setLanded] = React.useState(load) // то, что уже долетело до упора
  const [base, setBase] = React.useState(discOf(20).color)
  const [waves, setWaves] = React.useState([] as { id: number; color: string; x: number; y: number }[])
  const [lifting, setLifting] = React.useState(false)
  const [touched, setTouched] = React.useState(false)
  const [flat, setFlat] = React.useState(false) // устройство без 3D
  const host = React.useRef(null as HTMLDivElement | null)
  const scene = React.useRef(null as SceneApi | null)
  const ids = React.useRef(100)
  const live = React.useRef(load)
  live.current = load
  const land = React.useCallback(() => setLanded(live.current), [])

  React.useEffect(() => {
    const el = host.current as HTMLDivElement
    let gone = false
    import("./barbell-scene").then((m) => {
      if (gone) return
      scene.current = m.createScene(el, live.current, { brand: brand.toUpperCase(), plateOf: discOf, onHit: land })
      if (!scene.current) setFlat(true)
    }).catch(() => { if (!gone) setFlat(true) })
    return () => {
      gone = true
      if (scene.current) scene.current.dispose()
      scene.current = null
    }
  }, [brand, land])

  React.useEffect(() => {
    if (scene.current) scene.current.sync(load)
    if (load.length < landed.length || !scene.current) return land()
    const t = setTimeout(land, 700)
    return () => clearTimeout(t)
  }, [load])

  const total = 20 + 2 * landed.reduce((a, p) => a + p.kg, 0)
  const outer = landed.length ? discOf(landed[landed.length - 1].kg) : { color: "#c9c4b6", ink: "#1b1d18" }
  // цвет внешнего диска расходится от штанги по всему экрану
  const shown = React.useRef(outer.color)
  React.useEffect(() => {
    if (shown.current === outer.color) return
    shown.current = outer.color
    const at = scene.current ? scene.current.origin() : { x: 60, y: 60 }
    setWaves((w) => w.concat({ id: ids.current++, color: outer.color, ...at }))
  }, [landed])

  const fits = (kg: number) => load.reduce((a, p) => a + discOf(p.kg).thickness + 0.002, discOf(kg).thickness) <= 0.385
  const add = (kg: number) => setLoad((l) => l.concat({ id: ids.current++, kg }))
  const remove = () => setLoad((l) => l.slice(0, -1))
  const lift = (on: boolean) => {
    setLifting(on)
    if (scene.current) scene.current.hold(on)
  }

  // показательный подход, пока посетитель не взялся за штангу сам
  const act = React.useRef({ add, remove, lift })
  act.current = { add, remove, lift }
  React.useEffect(() => {
    if (touched || flat || calm()) return
    const steps: [number, () => void][] = [
      [2600, () => act.current.add(10)], [1700, () => act.current.lift(true)], [1900, () => act.current.lift(false)],
      [2200, () => act.current.add(15)], [1700, () => act.current.lift(true)], [2100, () => act.current.lift(false)],
      [2400, () => act.current.remove()], [900, () => act.current.remove()],
    ]
    let i = 0, t = 0
    const next = () => { t = window.setTimeout(() => { if (window.scrollY < window.innerHeight * 0.7 && !document.hidden) { steps[i][1](); i = (i + 1) % steps.length } next() }, steps[i][0]) }
    next()
    return () => { clearTimeout(t); act.current.lift(false) }
  }, [touched, flat])

  const weight = Math.round(300 + Math.min(1, (total - 20) / 200) * 600)
  if (flat) return <div className="bb bb-flat"><img src={photo} alt="Тренажёрный зал" /></div>
  return (
    <div className="bb" onPointerDownCapture={() => setTouched(true)} onKeyDownCapture={() => setTouched(true)} style={{ backgroundColor: base, color: outer.ink }}>
      {waves.map((w) => <ColorWave key={w.id} color={w.color} at={w.x + "% " + w.y + "%"} onDone={() => { setBase(w.color); setWaves((all) => all.filter((x) => x.id > w.id)) }} />)}
      <p className="bb-t" style={{ fontWeight: weight }}>{BAR.lines.map((l) => <span key={l}>{l}</span>)}</p>
      <div ref={host} className="bb-3d" aria-hidden="true" />
      <div className="bb-foot">
        <p className="bb-kg" aria-live={touched ? "polite" : "off"}>{total} кг</p>
        <div className="bb-ctl" role="group" aria-label="Нагрузить штангу">
          {DISCS.map((p) => <button key={p.kg} onClick={() => add(p.kg)} disabled={!fits(p.kg)} aria-label={"Добавить диски по " + p.kg + " кг"} style={{ background: p.color, color: p.ink }}>{p.kg}</button>)}
          <button className="bb-minus" onClick={remove} disabled={!load.length} aria-label="Снять диски"><Icon name="minus" size={20} /></button>
          <button className="bb-lift" data-on={lifting}
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); lift(true) }} onPointerUp={() => lift(false)} onPointerCancel={() => lift(false)}
            onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); lift(true) } }} onKeyUp={() => lift(false)} onBlur={() => lift(false)} onContextMenu={(e) => e.preventDefault()}>
            {lifting ? "Отпустите" : "Держите и поднимайте"}
          </button>
        </div>
      </div>
    </div>
  )
}

function ColorWave({ color, at, onDone }: { color: string; at: string; onDone: () => void }) {
  const ref = React.useRef(null as HTMLDivElement | null)
  const done = React.useRef(onDone)
  done.current = onDone
  React.useEffect(() => {
    const a = (ref.current as HTMLDivElement).animate([{ clipPath: "circle(0% at " + at + ")" }, { clipPath: "circle(150% at " + at + ")" }], { duration: calm() ? 1 : 720, easing: "cubic-bezier(.3,.1,.2,1)", fill: "forwards" })
    a.onfinish = () => done.current()
    return () => a.cancel()
  }, [at])
  return <div ref={ref} className="bb-wave" style={{ background: color, clipPath: "circle(0% at " + at + ")" }} aria-hidden="true" />
}

/* ---------- календарь посещений, по мотивам Returns Calendar ---------- */

const MON = ["янв", "фев", "мар", "апр", "май", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"]
const MONTHS_IN = ["Январь", "Февраль", "Март", "Апрель", "Май", "Июнь", "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"]
/** Посещения по месяцам за четыре года. null: месяц ещё не наступил. */
function visitGrid(now: Date) {
  const y0 = now.getFullYear()
  return [3, 2, 1, 0].map((ago) => ({
    year: y0 - ago,
    row: MON.map((_, m) => {
      if (ago === 0 && m > now.getMonth()) return null
      const dip = m === 6 || m === 7 ? -3 : 0
      return Math.max(1, Math.round([14, 12, 9, 6][ago] + dip + Math.sin((3 - ago) * 5.1 + m * 1.9) * 2.6 + m * 0.12))
    }),
  }))
}

export function VisitCalendar() {
  const GOAL = 12
  const grid = React.useMemo(() => visitGrid(new Date()), [])
  const [hot, setHot] = React.useState(null as { y: number; m: number } | null)
  const [open, setOpen] = React.useState(-1)
  const v = hot ? grid[hot.y].row[hot.m] : null
  const fill = (x: number) => "color-mix(in srgb," + (x >= GOAL ? "#22c55e" : "#ef5350") + " " + Math.round(18 + Math.min(1, Math.abs(x - GOAL + (x >= GOAL ? 1 : 0)) / 7) * 62) + "%,transparent)"
  return (
    <>
      <div className="pg-t"><h3>Посещения</h3><span>{hot && v !== null ? MONTHS_IN[hot.m] + " " + grid[hot.y].year + ": " + v : "Цель: " + GOAL + " в месяц"}</span></div>
      <div className="cal" onPointerLeave={() => (setHot(null), setOpen(-1))}>
        <span />{MON.map((m) => <span key={m} className="cal-l">{m[0].toUpperCase()}</span>)}<span className="cal-l">Всего</span>
        {grid.map((g, y) => {
          const total = g.row.reduce((a: number, b) => a + (b || 0), 0)
          let acc = 0
          const pts = g.row.filter((x) => x !== null).map((x, i) => [4 + i * 11.5, 54 - ((acc += x as number) / total) * 48])
          return (
            <React.Fragment key={g.year}>
              <span className="cal-l">{g.year}</span>
              {g.row.map((x, m) => (
                <span key={m} className="cell" title={x === null ? undefined : MONTHS_IN[m] + " " + g.year + ": " + x} onPointerEnter={() => (setHot({ y, m }), setOpen(-1))}
                  style={{ background: x === null ? "rgba(255,255,255,.05)" : fill(x), opacity: hot && hot.y !== y && hot.m !== m ? 0.35 : 1 }}>{x}</span>
              ))}
              <button className="cell cell-y" aria-label={g.year + " год, всего посещений: " + total} aria-expanded={open === y} onPointerEnter={() => (setHot(null), setOpen(y))} onFocus={() => setOpen(y)} onBlur={() => setOpen(-1)}>
                {total}
                {open === y && pts.length > 1 && (
                  <span className="pop" style={y > 1 ? { bottom: 0 } : { top: 0 }}>
                    Накоплено за {g.year}
                    <svg width="136" height="58" viewBox="0 0 136 58" aria-hidden="true"><path d={"M" + pts.join("L") + "L" + pts[pts.length - 1][0] + ",56L4,56Z"} fill="#22c55e" opacity=".18" /><path d={"M" + pts.join("L")} fill="none" stroke="#22c55e" strokeWidth="2" /><circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r="3.4" fill="#22c55e" /></svg>
                  </span>
                )}
              </button>
            </React.Fragment>
          )
        })}
      </div>
      <p className="pg-s key"><i style={{ background: "#ef5350" }} />ниже цели<i style={{ background: "#22c55e" }} />цель выполнена</p>
    </>
  )
}

