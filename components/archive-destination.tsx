import { ArrowLeft, ArrowUpRight, Radio } from "lucide-react"

type DestinationKind = "archive" | "signal"

const content = {
  archive: {
    code: "INDEX_09",
    eyebrow: "STATION DIRECTORY · RECOVERED",
    title: "The things\nthat stayed.",
    description: "Three fragments survived the shutdown. The rest of the archive is still listening between frequencies.",
    entries: [
      { href: "/signal", label: "THE SIGNAL ROOM", note: "A voice at 104.7 MHz" },
      { href: "/", label: "THE WAY OUT", note: "Return to the surface" },
    ],
  },
  signal: {
    code: "RX_1047",
    eyebrow: "RECEIVER LOG · LIVE",
    title: "A voice in\nthe static.",
    description: "The carrier holds at 104.7 MHz. The recording is incomplete, but the last line was clear enough to keep.",
    entries: [
      { href: "/archive", label: "OPEN THE INDEX", note: "Browse recovered fragments" },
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
      <section className="destination-content">
        <p className="eyebrow"><span className="eyebrow-line" /> {page.eyebrow}</p>
        <h1>{page.title.split("\n").map((line, index) => <span key={line}>{index > 0 && <br />}{line}</span>)}</h1>
        <p className="destination-description">{page.description}</p>
        <div className="destination-transcript" aria-label="Recovered transmission text">
          <span>RECOVERED LINE / 03</span>
          <p>“If you can hear this, it means the archive has not forgotten how to listen.”</p>
        </div>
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
