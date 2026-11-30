import { ArrowUpRight, Radio } from "lucide-react"

export default function HomePage() {
  return (
    <main className="home-shell">
      <div className="home-noise" aria-hidden="true" />
      <header className="home-header"><a href="/" className="wordmark"><span className="brand-mark"><Radio size={16} /></span>haX<span className="brand-dot">.</span>baby</a><span className="home-status"><span className="status-light" /> ARCHIVE SYSTEM ONLINE</span></header>
      <section className="home-content"><p className="eyebrow"><span className="eyebrow-line" /> HAUNTED BY THE INTERNET</p><h1>You found<br />your way <em>out.</em></h1><p>The archive is quiet. For now. This is the only address the station still remembers.</p><a className="button-primary" href="/archive"><span>RE-ENTER THE ARCHIVE</span><ArrowUpRight size={16} /></a><a className="home-tuner-link" href="/tune-in"><Radio size={14} aria-hidden="true" /><span>TUNE THE RECEIVER</span><span className="home-tuner-frequency">104.7 MHz</span><ArrowUpRight size={13} aria-hidden="true" /></a><span className="home-footnote">NO SIGNAL IS ALSO A SIGNAL.</span></section>
      <div className="home-orbit" aria-hidden="true"><div /><div /><div /><span><Radio size={22} /></span></div>
      <footer className="home-footer"><span>haX.baby <span className="footer-divider">/</span> DEAD AIR ARCHIVE</span><span>STATION 09 · EST. 1987</span></footer>
    </main>
  )
}
