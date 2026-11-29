"use client"

import { useEffect, useMemo, useState } from "react"
import { ArrowLeft, ArrowUpRight, AudioLines, ChevronRight, Command, Radio, RotateCcw, VolumeX, X } from "lucide-react"

const fragments = [
  { id: "log", label: "FIELD LOG 08", title: "Someone answered.", text: "At 02:17 the receiver came alive. No voice. Just a sequence of coordinates pointing to a room that was removed from the station plans." },
  { id: "tape", label: "TAPE SPOOL C", title: "Don’t send a reply.", text: "The last operator left one instruction on the tape: if the signal says your name, whatever you do, don’t send a reply." },
  { id: "photo", label: "UNDEVELOPED FRAME", title: "The light was on.", text: "There is a lit window in the west tower. The building has been empty since 1987. The photograph was taken tomorrow." },
]

const suggestions = ["/about", "/archive", "/signal"]

export function DeadAirArchive() {
  const [path, setPath] = useState("/lost-frequency")
  const [discovered, setDiscovered] = useState<string[]>([])
  const [activeFragment, setActiveFragment] = useState<(typeof fragments)[number] | null>(null)
  const [answer, setAnswer] = useState("")
  const [unlocked, setUnlocked] = useState(false)
  const [command, setCommand] = useState("")
  const [reply, setReply] = useState("")
  const [frequency, setFrequency] = useState(42)
  const [showHelp, setShowHelp] = useState(false)

  useEffect(() => {
    setPath(window.location.pathname)
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveFragment(null)
      if (event.key === "?" && !(event.target instanceof HTMLInputElement)) setShowHelp((value) => !value)
      if (event.key.toLowerCase() === "r" && !(event.target instanceof HTMLInputElement)) setFrequency((value) => (value + 7) % 100)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  const readablePath = useMemo(() => decodeURIComponent(path), [path])

  function discover(id: string) {
    setDiscovered((items) => items.includes(id) ? items : [...items, id])
    const found = fragments.find((item) => item.id === id)
    if (found) setActiveFragment(found)
  }

  function runCommand(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = command.trim().toLowerCase()
    const responses: Record<string, string> = {
      help: "TRY: scan · listen · decode · home",
      scan: discovered.length ? `SCAN COMPLETE. ${discovered.length} fragment${discovered.length === 1 ? "" : "s"} recovered.` : "SCAN COMPLETE. Three objects are carrying signal. Look closely.",
      listen: `TUNING RECEIVER TO ${frequency}. A voice slips between the static: “you found the door.”`,
      decode: unlocked ? "THE ARCHIVE IS OPEN. The message was always meant for you." : "CIPHER LOCKED. Find the three fragments and enter what the operator feared most.",
      home: "The safest exit is the HOME button, upper right. It always works.",
    }
    setReply(responses[value] ?? `UNKNOWN COMMAND: ${value || "∅"}. Try “help”.`)
    if (value === "listen") setFrequency((current) => (current + 13) % 100)
    if (value === "scan" && !discovered.length) setReply("SCAN COMPLETE. Three objects are carrying signal. Click the blinking objects to recover them.")
    setCommand("")
  }

  function solveCipher(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (answer.trim().toLowerCase() === "don't reply" || answer.trim().toLowerCase() === "dont reply" || answer.trim().toLowerCase() === "do not reply") {
      setUnlocked(true)
      setDiscovered((items) => items.includes("cipher") ? items : [...items, "cipher"])
    }
  }

  return (
    <main className="archive-shell">
      <div className="grain" aria-hidden="true" />
      <header className="topbar">
        <a className="wordmark" href="/" aria-label="haX.baby home"><span className="brand-mark"><Radio size={16} /></span>haX<span className="brand-dot">.</span>baby<span className="brand-sub"> / DEAD AIR ARCHIVE</span></a>
        <div className="top-status"><span className="status-light" /> TRANSMISSION FOUND <span className="status-divider">/</span> 1987.10.31</div>
        <a href="/" className="home-link"><span>EXIT ARCHIVE</span><ArrowUpRight size={15} /></a>
      </header>

      <section className="hero" aria-labelledby="error-title">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> INCOMING TRANSMISSION <span className="eyebrow-code">ERR_404</span></div>
          <h1 id="error-title"><span className="error-number">404</span><span className="hero-title">This page<br />is <em>gone.</em></span></h1>
          <p className="hero-description">The address you followed doesn&apos;t exist. But something out here is still transmitting.</p>
          <div className="hero-actions">
            <a className="button-primary" href="/"><ArrowLeft size={16} /> TAKE ME HOME</a>
            <button className="button-quiet" onClick={() => { if (window.history.length > 1) window.history.back(); else window.location.assign("/") }}><RotateCcw size={14} /> GO BACK</button>
          </div>
          <div className="url-readout"><span>YOU REQUESTED</span><code title={readablePath}>{readablePath}</code></div>
        </div>
        <div className="signal-scene" aria-label="Interactive radio antenna transmitting in the dark">
          <div className="scene-label scene-label-top"><span>STATION 09</span><span>NO CARRIER</span></div>
          <div className="sky-grid" aria-hidden="true" />
          <div className="moon" aria-hidden="true" />
          <div className="signal-rings" aria-hidden="true"><i /><i /><i /><i /><i /></div>
          <div className="tower" aria-hidden="true"><div className="tower-light" /><div className="tower-top" /><div className="tower-body"><span /><span /><span /></div></div>
          <button className={`relic relic-one ${discovered.includes("log") ? "found" : ""}`} onClick={() => discover("log")} aria-label="Inspect the blinking field log"><span className="relic-pulse" /><span className="relic-tooltip">FIELD LOG</span></button>
          <button className={`relic relic-two ${discovered.includes("tape") ? "found" : ""}`} onClick={() => discover("tape")} aria-label="Inspect the tape spool"><span className="relic-pulse" /><span className="relic-tooltip">TAPE SPOOL</span></button>
          <button className={`relic relic-three ${discovered.includes("photo") ? "found" : ""}`} onClick={() => discover("photo")} aria-label="Inspect the photograph"><span className="relic-pulse" /><span className="relic-tooltip">FRAME 09</span></button>
          <div className="scene-ground" aria-hidden="true" />
          <div className="scene-label scene-label-bottom"><span>FREQUENCY {String(frequency).padStart(2, "0")}.{String((frequency * 17) % 100).padStart(2, "0")} MHz</span><button onClick={() => setFrequency((value) => (value + 1) % 100)} aria-label="Tune frequency">TUNE +</button></div>
        </div>
      </section>

      <section className="console-row" aria-label="Archive exploration tools">
        <div className="console-card terminal-card">
          <div className="card-heading"><span><Command size={14} /> FIELD TERMINAL</span><span className="live-dot">● LIVE</span></div>
          <div className="terminal-screen" aria-live="polite"><p className="terminal-line"><span className="prompt">ARCHIVE_09 &gt;</span> The page is missing. The signal isn&apos;t.</p>{reply && <p className="terminal-reply">{reply}</p>}<form onSubmit={runCommand} className="terminal-form"><label htmlFor="terminal-command" className="prompt">&gt;</label><input id="terminal-command" value={command} onChange={(event) => setCommand(event.target.value)} placeholder="type help and press enter" autoComplete="off" spellCheck={false} /><button type="submit" aria-label="Run command"><ChevronRight size={17} /></button></form></div>
          <div className="terminal-hint">TRY <button onClick={() => setCommand("scan")}>SCAN</button><span>·</span><button onClick={() => setCommand("listen")}>LISTEN</button><span>·</span><button onClick={() => setCommand("help")}>HELP</button></div>
        </div>
        <div className="console-card cipher-card">
          <div className="card-heading"><span><span className="cipher-glyph">⌘</span> OPERATOR&apos;S CIPHER</span><span className="cipher-state">{unlocked ? "DECODED" : `${discovered.length}/3 FOUND`}</span></div>
          <p className="cipher-copy">A note was left beneath the console. Finish the sentence:</p>
          <blockquote>“If the signal says your name,<br /> whatever you do, <span>{unlocked ? "don’t send a reply." : "don’t ______ a ______."}</span>”</blockquote>
          <form onSubmit={solveCipher} className="cipher-form"><label htmlFor="cipher-answer" className="sr-only">Complete the operator&apos;s cipher</label><input id="cipher-answer" value={answer} onChange={(event) => setAnswer(event.target.value)} placeholder="your answer…" aria-describedby="cipher-feedback" /><button type="submit" aria-label="Submit cipher answer">{unlocked ? "✓" : "UNLOCK"}</button></form>
          <p className="cipher-feedback" id="cipher-feedback" aria-live="polite">{unlocked ? "ARCHIVE ACCESS GRANTED. You were warned." : answer && !["don't reply", "dont reply", "do not reply"].includes(answer.trim().toLowerCase()) ? "Not quite. Read the recovered fragments." : ""}</p>
        </div>
      </section>

      <footer className="archive-footer"><div className="footer-left"><span className="footer-mark"><AudioLines size={15} /></span><span>DEAD AIR ARCHIVE</span><span className="footer-divider">—</span><span>YOU WEREN&apos;T SUPPOSED TO FIND THIS.</span></div><div className="footer-right"><span className="sound-toggle" aria-label="Sound disabled by default"><VolumeX size={14} /> SOUND OFF</span><button className="shortcut" onClick={() => setShowHelp(true)} aria-label="Show keyboard shortcuts">? SHORTCUTS</button></div></footer>

      {activeFragment && <div className="fragment-backdrop" role="presentation" onClick={() => setActiveFragment(null)}><section className="fragment-modal" role="dialog" aria-modal="true" aria-labelledby="fragment-title" onClick={(event) => event.stopPropagation()}><button className="modal-close" onClick={() => setActiveFragment(null)} aria-label="Close fragment"><X size={17} /></button><p className="modal-label">{activeFragment.label} <span>· RECOVERED</span></p><h2 id="fragment-title">{activeFragment.title}</h2><p className="modal-body">{activeFragment.text}</p><div className="modal-footer">ARCHIVE FRAGMENT {String(fragments.findIndex((item) => item.id === activeFragment.id) + 1).padStart(2, "0")}<span>ESC TO CLOSE</span></div></section></div>}
      {showHelp && <div className="fragment-backdrop" role="presentation" onClick={() => setShowHelp(false)}><section className="fragment-modal help-modal" role="dialog" aria-modal="true" aria-labelledby="help-title" onClick={(event) => event.stopPropagation()}><button className="modal-close" onClick={() => setShowHelp(false)} aria-label="Close shortcuts"><X size={17} /></button><p className="modal-label">ARCHIVE CONTROLS</p><h2 id="help-title">A few ways in.</h2><div className="shortcut-list"><p><kbd>R</kbd><span>Retune the receiver</span></p><p><kbd>?</kbd><span>Open these controls</span></p><p><kbd>ESC</kbd><span>Close a recovered fragment</span></p><p><kbd>SCAN</kbd><span>Search for the three signal objects</span></p></div><div className="modal-footer">YOU FOUND THE BACK DOOR<span>BE CAREFUL</span></div></section></div>}
    </main>
  )
}
