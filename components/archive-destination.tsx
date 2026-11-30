import { ArrowLeft, ArrowUpRight, Radio } from "lucide-react"

type DestinationKind = "archive" | "signal"

const fragments = [
  {
    id: "field-log-08",
    label: "FIELD LOG 08",
    title: "Someone answered.",
    timestamp: "02:17 AM · OPERATOR NOTES",
    text: "At 02:17 the receiver came alive. No voice. Just a sequence of coordinates pointing to a room that was removed from the station plans.",
  },
  {
    id: "tape-spool-c",
    label: "TAPE SPOOL C",
    title: "Don’t send a reply.",
    timestamp: "SPOOL C · LAST 11 SECONDS",
    text: "The last operator left one instruction on the tape: if the signal says your name, whatever you do, don’t send a reply.",
  },
  {
    id: "undeveloped-frame",
    label: "UNDEVELOPED FRAME",
    title: "The light was on.",
    timestamp: "FRAME 09 · DATE UNKNOWN",
    text: "There is a lit window in the west tower. The building has been empty since 1987. The photograph was taken tomorrow.",
  },
]

const content = {
  archive: {
    code: "INDEX_09",
    eyebrow: "STATION DIRECTORY · RECOVERED",
    title: "The things\nthat stayed.",
    description: "Three fragments survived the shutdown. These are the pieces the static couldn’t erase.",
    entries: [
      { href: "/signal", label: "THE SIGNAL ROOM", note: "Hear the final 104.7 MHz transmission" },
      { href: "/", label: "THE WAY OUT", note: "Return to the surface" },
    ],
  },
  signal: {
    code: "RX_1047",
    eyebrow: "RECEIVER LOG · LIVE",
    title: "A voice in\nthe static.",
    description: "The carrier holds at 104.7 MHz. Three repetitions were recovered before the station went quiet.",
    entries: [
      { href: "/archive#tape-spool-c", label: "OPEN TAPE SPOOL C", note: "Read the operator’s warning" },
      { href: "/", label: "THE WAY OUT", note: "Return to the surface" },
    ],
  },
} satisfies Record<DestinationKind, {
  code: string
  eyebrow: string
  title: string
  description: string
  entries: { href: string; label: string; note: string }[]
}>

export function ArchiveDestination({ kind }: { kind: DestinationKind }) {
  const page = content[kind]

  return (
    <main className="archive-shell destination-shell">
      <div className="grain" aria-hidden="true" />
      <div className="crt-scanlines" aria-hidden="true" />
      <header className="topbar">
        <a className="wordmark" href="/" aria-label="haX.baby home"><span className="brand-mark"><Radio size={16} /></span>haX<span className="brand-dot">.</span>baby<span className="brand-sub"> / DEAD AIR ARCHIVE</span></a>
        <div className="top-status"><span className="status-light" /> {page.code} <span className="status-divider">/</span> LOGGED</div>
        <a href="/" className="home-link"><span>EXIT ARCHIVE</span><ArrowUpRight size={15} /></a>
      </header>
      <section className={`destination-content destination-${kind}`}>
        <p className="eyebrow"><span className="eyebrow-line" /> {page.eyebrow}</p>
        <h1>{page.title.split("\n").map((line, index) => <span key={line}>{index > 0 && <br />}{line}</span>)}</h1>
        <p className="destination-description">{page.description}</p>
        <a className="tuner-entry" href="/tune-in">
          <span className="tuner-entry-icon"><Radio size={16} aria-hidden="true" /></span>
          <span className="tuner-entry-copy"><small>INTERACTIVE RECEIVER · STATION 09</small><strong>TUNE TO 104.7 MHz</strong><span>Open the dial and find the final transmission</span></span>
          <ArrowUpRight size={16} aria-hidden="true" />
        </a>

        {kind === "archive" ? (
          <section className="fragment-library" aria-labelledby="fragment-library-title">
            <div className="fragment-library-heading">
              <span>RECOVERED OBJECTS · 03 FILES</span>
              <h2 id="fragment-library-title">The fragments.</h2>
            </div>
            <nav className="fragment-index" aria-label="Jump to a recovered fragment">
              {fragments.map((fragment, index) => (
                <a href={`#${fragment.id}`} key={fragment.id}>
                  <span>{String(index + 1).padStart(2, "0")} / 03</span>
                  <strong>{fragment.label}</strong>
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              ))}
            </nav>
            <div className="fragment-records">
              {fragments.map((fragment, index) => (
                <article className="fragment-record" id={fragment.id} key={fragment.id}>
                  <div className="fragment-record-meta"><span>{fragment.label}</span><span>{fragment.timestamp}</span></div>
                  <h3>{fragment.title}</h3>
                  <p>{fragment.text}</p>
                  <span className="fragment-record-number">RECOVERED FRAGMENT {String(index + 1).padStart(2, "0")}</span>
                </article>
              ))}
            </div>
          </section>
        ) : (
          <div className="signal-transmission" aria-label="Recovered final radio transmission">
            <div className="signal-transmission-meta"><span>FINAL TRANSMISSION</span><span>104.7 MHz · 3× REPEAT</span></div>
            <blockquote>“This is not the station. You weren’t lost. The signal was learning your name.”</blockquote>
            <a href="/archive#tape-spool-c" className="transmission-fragment-link">The warning is on Tape Spool C <ArrowUpRight size={13} /></a>
          </div>
        )}

        <nav className="destination-links" aria-label="Archive destinations">
          {page.entries.map((entry) => <a href={entry.href} key={entry.href}><span><strong>{entry.label}</strong><small>{entry.note}</small></span><ArrowUpRight size={17} /></a>)}
        </nav>
        <a href="/" className="destination-back"><ArrowLeft size={14} /> RETURN TO HOME STATION</a>
      </section>
      <div className="destination-orbit" aria-hidden="true"><div /><div /><div /><span><Radio size={19} /></span></div>
      <footer className="home-footer"><span>haX.baby <span className="footer-divider">/</span> DEAD AIR ARCHIVE</span><span>STATION 09 · EST. 1987</span></footer>
    </main>
  )
}
