"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { ArrowLeft, ArrowUpRight, AudioLines, ChevronRight, Command, Medal, Radio, RotateCcw, Volume2, VolumeX, X } from "lucide-react"

const fragments = [
  { id: "log", label: "FIELD LOG 08", title: "Someone answered.", text: "At 02:17 the receiver came alive. No voice. Just a sequence of coordinates pointing to a room that was removed from the station plans." },
  { id: "tape", label: "TAPE SPOOL C", title: "Don’t send a reply.", text: "The last operator left one instruction on the tape: if the signal says your name, whatever you do, don’t send a reply." },
  { id: "photo", label: "UNDEVELOPED FRAME", title: "The light was on.", text: "There is a lit window in the west tower. The building has been empty since 1987. The photograph was taken tomorrow." },
]

const destinations = [
  { href: "/archive", label: "ARCHIVE INDEX", keywords: ["archive", "file", "lost", "station", "log", "page", "missing"] },
  { href: "/signal", label: "SIGNAL ROOM", keywords: ["signal", "radio", "frequency", "transmission", "broadcast", "static", "sound"] },
  { href: "/", label: "HOME STATION", keywords: [] },
]

const MIN_FREQUENCY = 88.1
const MAX_FREQUENCY = 108
const TARGET_FREQUENCY = 104.7
const isCorrectCipherAnswer = (value: string) =>
  ["send reply", "send a reply", "don't send reply", "don't send a reply", "dont send reply", "dont send a reply", "do not send reply", "do not send a reply", "don't reply", "dont reply", "do not reply"].includes(value.trim().toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, " "))

export function DeadAirArchive() {
  const [path, setPath] = useState("")
  const [discovered, setDiscovered] = useState<string[]>([])
  const [activeFragment, setActiveFragment] = useState<(typeof fragments)[number] | null>(null)
  const [answer, setAnswer] = useState("")
  const [unlocked, setUnlocked] = useState(false)
  const [command, setCommand] = useState("")
  const [reply, setReply] = useState("")
  const [frequency, setFrequency] = useState(92.4)
  const [showHelp, setShowHelp] = useState(false)
  const [secretUnlocked, setSecretUnlocked] = useState(false)
  const [showSecretFile, setShowSecretFile] = useState(false)
  const [soundOn, setSoundOn] = useState(false)
  const isDragging = useRef(false)
  const audioContext = useRef<AudioContext | null>(null)
  const soundTimer = useRef<number | null>(null)
  const transmissionFound = Math.abs(frequency - TARGET_FREQUENCY) < 0.05
  const dialAngle = ((frequency - MIN_FREQUENCY) / (MAX_FREQUENCY - MIN_FREQUENCY)) * 250 - 125

  useEffect(() => {
    setPath(window.location.pathname)
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveFragment(null)
        setShowSecretFile(false)
        setShowHelp(false)
      }
      if (event.key === "?" && !(event.target instanceof HTMLInputElement)) setShowHelp((value) => !value)
      if (event.key.toLowerCase() === "r" && !(event.target instanceof HTMLInputElement)) setFrequency((value) => tune(value + 0.1))
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  useEffect(() => () => {
    if (soundTimer.current !== null) window.clearInterval(soundTimer.current)
    if (audioContext.current && audioContext.current.state !== "closed") void audioContext.current.close()
    if ("speechSynthesis" in window) window.speechSynthesis.cancel()
  }, [])

  useEffect(() => {
    if (!transmissionFound || !soundOn || !("speechSynthesis" in window)) return

    window.speechSynthesis.cancel()
    const message = new SpeechSynthesisUtterance("You weren't lost. The signal was learning your name.")
    message.pitch = 0.5
    message.rate = 0.76
    message.volume = 0.95
    window.speechSynthesis.speak(message)

    return () => window.speechSynthesis.cancel()
  }, [soundOn, transmissionFound])

  const readablePath = useMemo(() => {
    try {
      return decodeURIComponent(path)
    } catch {
      return path
    }
  }, [path])

  const routeSuggestions = useMemo(() => {
    const query = readablePath.toLowerCase()
    const ranked = destinations
      .map((destination) => ({ ...destination, score: destination.keywords.reduce((score, word) => score + (query.includes(word) ? 1 : 0), 0) }))
      .sort((a, b) => b.score - a.score)
    const selected = ranked.filter((destination) => destination.score > 0).slice(0, 1)
    for (const destination of [destinations[0], destinations[1], destinations[2]]) {
      if (selected.length === 2) break
      if (!selected.some((item) => item.href === destination.href)) selected.push({ ...destination, score: 0 })
    }
    return selected
  }, [readablePath])

  function tune(value: number) {
    return Math.min(MAX_FREQUENCY, Math.max(MIN_FREQUENCY, Math.round(value * 10) / 10))
  }

  function tuneFromPointer(event: React.PointerEvent<HTMLDivElement>) {
    const bounds = event.currentTarget.getBoundingClientRect()
    const progress = Math.min(1, Math.max(0, (event.clientX - bounds.left) / bounds.width))
    setFrequency(tune(MIN_FREQUENCY + progress * (MAX_FREQUENCY - MIN_FREQUENCY)))
  }

  function handleDialKey(event: React.KeyboardEvent<HTMLDivElement>) {
    const steps: Record<string, number> = { ArrowRight: 0.1, ArrowUp: 0.1, ArrowLeft: -0.1, ArrowDown: -0.1, PageUp: 1, PageDown: -1 }
    if (event.key === "Home") {
      event.preventDefault()
      setFrequency(MIN_FREQUENCY)
    } else if (event.key === "End") {
      event.preventDefault()
      setFrequency(MAX_FREQUENCY)
    } else if (steps[event.key]) {
      event.preventDefault()
      setFrequency((value) => tune(value + steps[event.key]))
    }
  }

  function discover(id: string) {
    setDiscovered((items) => items.includes(id) ? items : [...items, id])
    const found = fragments.find((item) => item.id === id)
    if (found) setActiveFragment(found)
  }

  function runCommand(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = command.trim().toLowerCase()
    const responses: Record<string, string> = {
      help: "TRY: scan · listen · tune · decode · home",
      scan: discovered.length ? `SCAN COMPLETE. ${discovered.length} fragment${discovered.length === 1 ? "" : "s"} recovered.` : "SCAN COMPLETE. Three objects are carrying signal. Look closely.",
      listen: `TUNING RECEIVER TO ${frequency.toFixed(1)} MHz. A voice slips between the static: “you found the door.”`,
      tune: `DIAL LOCKED AT ${frequency.toFixed(1)} MHz. The receiver is listening.`,
      decode: unlocked ? "THE ARCHIVE IS OPEN. The message was always meant for you." : "CIPHER LOCKED. Find the three fragments and enter what the operator feared most.",
      home: unlocked ? "The archive is open. Exit routes are restored." : "No safe exit yet. Decode the operator’s cipher first.",
    }
    setReply(responses[value] ?? `UNKNOWN COMMAND: ${value || "∅"}. Try “help”.`)
    if (value === "listen") setFrequency((current) => tune(current + 0.1))
    if (value === "scan" && !discovered.length) setReply("SCAN COMPLETE. Three objects are carrying signal. Click the blinking objects to recover them.")
    setCommand("")
  }

  function solveCipher(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isCorrectCipherAnswer(answer)) {
      setUnlocked(true)
      setSecretUnlocked(true)
      setShowSecretFile(true)
      setDiscovered((items) => items.includes("cipher") ? items : [...items, "cipher"])
    }
  }

  function unlockSecretFile() {
    setSecretUnlocked(true)
    setShowSecretFile(true)
  }

  async function toggleSound() {
    if (soundOn) {
      if (soundTimer.current !== null) window.clearInterval(soundTimer.current)
      soundTimer.current = null
      const context = audioContext.current
      audioContext.current = null
      setSoundOn(false)
      if (context && context.state !== "closed") await context.close()
      return
    }

    let context: AudioContext | null = null
    try {
      context = new window.AudioContext()
      const masterGain = context.createGain()
      masterGain.gain.value = 0.38
      masterGain.connect(context.destination)

      const notes = [293.66, 220, 261.63, 174.61]
      let noteIndex = 0
      const playPianoNote = () => {
        if (!context || context.state !== "running") return
        const duration = 3.2
        const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * duration), context.sampleRate)
        const samples = buffer.getChannelData(0)
        const frequency = notes[noteIndex % notes.length]
        noteIndex += 1

        for (let index = 0; index < samples.length; index += 1) {
          const time = index / context.sampleRate
          const decay = Math.exp(-time * 1.45)
          samples[index] = (Math.sin(2 * Math.PI * frequency * time) + 0.22 * Math.sin(2 * Math.PI * frequency * 2.76 * time) + 0.1 * Math.sin(2 * Math.PI * frequency * 4.08 * time)) * decay * 0.42
        }

        const source = context.createBufferSource()
        source.buffer = buffer
        source.connect(masterGain)
        source.start()
      }

      await context.resume()
      audioContext.current = context
      playPianoNote()
      soundTimer.current = window.setInterval(playPianoNote, 3100)
      setSoundOn(true)
    } catch {
      if (context && context.state !== "closed") await context.close()
      setSoundOn(false)
    }
  }

  return (
    <main className="archive-shell">
      <div className="grain" aria-hidden="true" />
      <div className="crt-scanlines" aria-hidden="true" />
      <header className="topbar">
        {unlocked ? <a className="wordmark" href="/" aria-label="haX.baby home"><span className="brand-mark"><Radio size={16} /></span>haX<span className="brand-dot">.</span>baby<span className="brand-sub"> / DEAD AIR ARCHIVE</span></a> : <span className="wordmark"><span className="brand-mark"><Radio size={16} /></span>haX<span className="brand-dot">.</span>baby<span className="brand-sub"> / DEAD AIR ARCHIVE</span></span>}
        <div className="top-status"><span className="status-light" /> {transmissionFound ? "TRANSMISSION FOUND" : "NO CARRIER"} <span className="status-divider">/</span> 1987.10.31</div>
        {unlocked && <a href="/" className="home-link"><span>EXIT ARCHIVE</span><ArrowUpRight size={15} /></a>}
      </header>

      <section className="hero" aria-labelledby="error-title">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> INCOMING TRANSMISSION <span className="eyebrow-code">ERR_404</span></div>
          <h1 id="error-title"><span className="error-number">404</span><span className="hero-title">This page<br />is <em>gone.</em></span></h1>
          <p className="hero-description">The address you followed doesn&apos;t exist. But something out here is still transmitting.</p>
          {unlocked ? (
            <div className="hero-actions">
              <a className="button-primary" href="/"><ArrowLeft size={16} /> TAKE ME HOME</a>
              <button className="button-quiet" onClick={() => { if (window.history.length > 1) window.history.back(); else window.location.assign("/") }}><RotateCcw size={14} /> GO BACK</button>
            </div>
          ) : <p className="exit-lock-note">EXIT ROUTES SEALED · DECODE THE OPERATOR&apos;S CIPHER TO LEAVE</p>}
          <div className="url-readout"><span>YOU REQUESTED</span><code title={readablePath}>{readablePath || "/unknown-frequency"}</code></div>
          {unlocked && <nav className="route-suggestions" aria-label="Suggested destinations">
            <span>TRY THESE FREQUENCIES</span>
            {routeSuggestions.map((destination) => <a href={destination.href} key={destination.href}>{destination.label}<ArrowUpRight size={11} /></a>)}
          </nav>}
        </div>
        <div className={`signal-scene ${transmissionFound ? "signal-found" : ""}`} aria-label="Interactive radio antenna transmitting in the dark">
          <div className="scene-label scene-label-top"><span>STATION 09</span><span>{transmissionFound ? "CARRIER LOCKED" : "NO CARRIER"}</span></div>
          <div className="sky-grid" aria-hidden="true" />
          <div className="moon" aria-hidden="true" />
          <div className="signal-rings" aria-hidden="true"><i /><i /><i /><i /><i /></div>
          <div className="tower" aria-hidden="true"><div className="tower-light" /><div className="tower-top" /><div className="tower-body"><span /><span /><span /></div></div>
          <div className={`ghost-speaker ${transmissionFound ? "ghost-speaking" : ""}`} aria-hidden="true"><span className="ghost-eyes"><i /><i /></span><span className="ghost-mouth" /></div>
          <button className={`relic relic-one ${discovered.includes("log") ? "found" : ""}`} onClick={() => discover("log")} aria-label="Inspect the blinking field log"><span className="relic-pulse" /><span className="relic-tooltip">FIELD LOG</span></button>
          <button className={`relic relic-two ${discovered.includes("tape") ? "found" : ""}`} onClick={() => discover("tape")} aria-label="Inspect the tape spool"><span className="relic-pulse" /><span className="relic-tooltip">TAPE SPOOL</span></button>
          <button className={`relic relic-three ${discovered.includes("photo") ? "found" : ""}`} onClick={() => discover("photo")} aria-label="Inspect the photograph"><span className="relic-pulse" /><span className="relic-tooltip">FRAME 09</span></button>
          <div className="scene-ground" aria-hidden="true" />
          <div className="dial-panel">
            <div className="dial-heading"><span>SHORTWAVE</span><span>FM</span></div>
            <div
              className="radio-dial"
              role="slider"
              aria-label="Radio frequency dial"
              aria-valuemin={MIN_FREQUENCY}
              aria-valuemax={MAX_FREQUENCY}
              aria-valuenow={Number(frequency.toFixed(1))}
              aria-valuetext={`${frequency.toFixed(1)} megahertz`}
              tabIndex={0}
              onPointerDown={(event) => { isDragging.current = true; event.currentTarget.setPointerCapture(event.pointerId); tuneFromPointer(event) }}
              onPointerMove={(event) => { if (isDragging.current) tuneFromPointer(event) }}
              onPointerUp={() => { isDragging.current = false }}
              onPointerCancel={() => { isDragging.current = false }}
              onKeyDown={handleDialKey}
            >
              <span className="dial-scale-label dial-left">88</span>
              <span className="dial-scale-label dial-right">108</span>
              <span className="dial-tick-set" aria-hidden="true">{Array.from({ length: 11 }, (_, index) => <i key={index} style={{ transform: `rotate(${-125 + index * 25}deg) translateY(-30px)` }} />)}</span>
              <span className="dial-needle" aria-hidden="true" style={{ transform: `translate(-50%, -100%) rotate(${dialAngle}deg)` }} />
              <span className="dial-knob" aria-hidden="true"><span /></span>
              <span className="dial-frequency">{frequency.toFixed(1)}<small> MHz</small></span>
            </div>
            <div className="dial-caption"><span>88.1</span><span>104.7 / FINAL</span><span>108.0</span></div>
          </div>
          {transmissionFound && <div className="final-transmission" role="status" aria-live="polite"><span>INCOMING · 104.7 MHz</span><strong>You weren&apos;t lost.<br />The signal was learning your name.</strong></div>}
          <div className="scene-label scene-label-bottom"><span>RECEIVER {transmissionFound ? "LOCKED" : "SCANNING"}</span><span className="signal-readout">{frequency.toFixed(1)} MHz</span></div>
        </div>
      </section>

      <section className="console-row" aria-label="Archive exploration tools">
        <div className="console-card terminal-card">
          <div className="card-heading"><span><Command size={14} /> FIELD TERMINAL</span><div className="terminal-status"><button className="recording-indicator" onClick={unlockSecretFile} disabled={!unlocked} aria-label={secretUnlocked ? "Open recovered secret archive file" : unlocked ? "Open declassified archive file" : "Decode the operator’s cipher to unlock File 09"} aria-pressed={secretUnlocked}><span className="recording-light" /> REC <span>00:13:07</span></button><span className="live-dot">● LIVE</span></div></div>
          <div className="terminal-screen" aria-live="polite"><p className="terminal-line"><span className="prompt">ARCHIVE_09 &gt;</span> The page is missing. The signal isn&apos;t.</p>{reply && <p className="terminal-reply">{reply}</p>}<form onSubmit={runCommand} className="terminal-form"><label htmlFor="terminal-command" className="prompt">&gt;</label><input id="terminal-command" value={command} onChange={(event) => setCommand(event.target.value)} placeholder="type help and press enter" autoComplete="off" spellCheck={false} /><button type="submit" aria-label="Run command"><ChevronRight size={17} /></button></form></div>
          <div className="terminal-hint">TRY <button onClick={() => setCommand("scan")}>SCAN</button><span>·</span><button onClick={() => setCommand("listen")}>LISTEN</button><span>·</span><button onClick={() => setCommand("help")}>HELP</button></div>
          {secretUnlocked && <div className="achievement-badge" role="status"><Medal size={13} /> FILE 09 FOUND <span>· SIGNAL KEEPER</span></div>}
        </div>
        <div className="console-card cipher-card">
          <div className="card-heading"><span><span className="cipher-glyph">⌘</span> OPERATOR&apos;S CIPHER</span><span className="cipher-state">{unlocked ? "DECODED" : `${discovered.length}/3 FOUND`}</span></div>
          <p className="cipher-copy">A note was left beneath the console. Finish the sentence:</p>
          <blockquote>“If the signal says your name,<br /> whatever you do, <span>{unlocked ? "don’t send a reply." : "don’t ______ a ______."}</span>”</blockquote>
          <form onSubmit={solveCipher} className="cipher-form"><label htmlFor="cipher-answer" className="sr-only">Complete the operator&apos;s cipher</label><input id="cipher-answer" value={answer} onChange={(event) => setAnswer(event.target.value)} placeholder="your answer…" aria-describedby="cipher-feedback" /><button type="submit" aria-label="Submit cipher answer">{unlocked ? "✓" : "UNLOCK"}</button></form>
          <p className="cipher-feedback" id="cipher-feedback" aria-live="polite">{unlocked ? "CIPHER DECODED. FILE 09 DECLASSIFIED — YOU WERE THE SIGNAL." : answer && !isCorrectCipherAnswer(answer) ? "Not quite. Read the recovered fragments." : ""}</p>
        </div>
      </section>

      <footer className="archive-footer"><div className="footer-left"><span className="footer-mark"><AudioLines size={15} /></span><span>DEAD AIR ARCHIVE</span><span className="footer-divider">—</span><span>YOU WEREN&apos;T SUPPOSED TO FIND THIS.</span></div><div className="footer-right"><button className="sound-toggle" onClick={toggleSound} aria-label={soundOn ? "Mute haunted piano ambience" : "Play haunted piano ambience"} aria-pressed={soundOn}>{soundOn ? <Volume2 size={14} /> : <VolumeX size={14} />} HAUNTED SOUND {soundOn ? "ON" : "OFF"}</button><button className="shortcut" onClick={() => setShowHelp(true)} aria-label="Show keyboard shortcuts">? SHORTCUTS</button></div></footer>

      {activeFragment && <div className="fragment-backdrop" role="presentation" onClick={() => setActiveFragment(null)}><section className="fragment-modal" role="dialog" aria-modal="true" aria-labelledby="fragment-title" onClick={(event) => event.stopPropagation()}><button className="modal-close" onClick={() => setActiveFragment(null)} aria-label="Close fragment"><X size={17} /></button><p className="modal-label">{activeFragment.label} <span>· RECOVERED</span></p><h2 id="fragment-title">{activeFragment.title}</h2><p className="modal-body">{activeFragment.text}</p><div className="modal-footer">ARCHIVE FRAGMENT {String(fragments.findIndex((item) => item.id === activeFragment.id) + 1).padStart(2, "0")}<span>ESC TO CLOSE</span></div></section></div>}
      {showSecretFile && <div className="fragment-backdrop" role="presentation" onClick={() => setShowSecretFile(false)}><section className="fragment-modal secret-modal" role="dialog" aria-modal="true" aria-labelledby="secret-title" onClick={(event) => event.stopPropagation()}><button className="modal-close" onClick={() => setShowSecretFile(false)} aria-label="Close secret file"><X size={17} /></button><div className="achievement-emblem"><Medal size={28} /><span>09</span></div><p className="modal-label">SEALED ARCHIVE FILE <span>· DECLASSIFIED</span></p><h2 id="secret-title">You were the signal.</h2><p className="modal-body">The archive did not find you by accident. It kept one file for the person who would stay long enough to listen.</p><div className="modal-footer">ACHIEVEMENT UNLOCKED<span>SIGNAL KEEPER · 01/01</span></div></section></div>}
      {showHelp && <div className="fragment-backdrop" role="presentation" onClick={() => setShowHelp(false)}><section className="fragment-modal help-modal" role="dialog" aria-modal="true" aria-labelledby="help-title" onClick={(event) => event.stopPropagation()}><button className="modal-close" onClick={() => setShowHelp(false)} aria-label="Close shortcuts"><X size={17} /></button><p className="modal-label">ARCHIVE CONTROLS</p><h2 id="help-title">A few ways in.</h2><div className="shortcut-list"><p><kbd>← →</kbd><span>Fine-tune the radio</span></p><p><kbd>HOME / END</kbd><span>Reach either end of the dial</span></p><p><kbd>R</kbd><span>Retune the receiver</span></p><p><kbd>?</kbd><span>Open these controls</span></p><p><kbd>ESC</kbd><span>Close a recovered file</span></p><p><kbd>SCAN</kbd><span>Search for the three signal objects</span></p></div><div className="modal-footer">YOU FOUND THE BACK DOOR<span>BE CAREFUL</span></div></section></div>}
    </main>
  )
}
