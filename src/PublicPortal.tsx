import { useState, useRef } from 'react';
import { Archive, FileInput, ScanText, ArrowUpRight, Menu, X } from 'lucide-react';
import './public-portal.css';

function WorkflowVideo({name, title, transcript}: {name: string; title: string; transcript: string}) {
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState('');
  const video = useRef<HTMLVideoElement>(null);
  return <div className="portal-video"><div className="portal-video-stage"><video ref={video} onPlay={()=>setPlaying(true)} onEnded={()=>setPlaying(false)} onError={()=>setError('The video could not load. Try again or read the guide below.')} controls playsInline preload="none" poster={'/media/workflow/'+name+'-poster.jpg'} aria-label={title+' — captioned workflow guide'}><source src={'/media/workflow/'+name+'.mp4'} type="video/mp4"/><track kind="captions" src={'/media/workflow/'+name+'.vtt'} srcLang="en" label="English"/>Your browser does not support embedded video.</video>{!playing&&<button className="portal-video-cover" aria-label={'Play '+title+' video'} onClick={()=>{setError('');void video.current?.play().catch(()=>setError('Playback did not start. Use the video controls or read the guide below.'));}}><img src={'/media/workflow/'+name+'-poster.jpg'} alt=""/><span className="portal-video-play" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M8 4 21 12 8 20Z" fill="white"/></svg></span><span className="portal-video-watch">Watch guide · 18 seconds</span></button>}</div>{error&&<p role="alert">{error}</p>}<p>18-second guide · captions only</p><details><summary>Read the video text</summary><p>{transcript}</p></details></div>;
}

export default function PublicPortal() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [visualMode, setVisualMode] = useState(() => {
    try { const saved = localStorage.getItem('chatgrab-public-visual-mode'); return ['studio','slate','midnight'].includes(saved || '') ? saved! : 'studio'; } catch { return 'studio'; }
  });
  const [modeNotice, setModeNotice] = useState('');
  function changeVisualMode(mode: string, label: string) {
    setVisualMode(mode);
    try { localStorage.setItem('chatgrab-public-visual-mode', mode); setModeNotice(label+' selected. Saved in this browser.'); }
    catch { setModeNotice(label+' selected for this visit. Browser storage is unavailable.'); }
  }
  return <div className="cg-portal" data-visual-mode={visualMode}>
    <a className="portal-skip" href="#portal-main">Skip to content</a>
    <header className="portal-header">
      <a className="portal-brand" href="/" aria-label="ChatGrab home"><img src="/images/chatgrab-companion-wordmark.png" width="925" height="258" alt="ChatGrab — A ChatGPT Companion App" /></a>
      <button className="portal-menu" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} aria-controls="portal-navigation" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button>
      <nav id="portal-navigation" aria-label="Public navigation" className={menuOpen ? 'is-open' : ''} onKeyDown={event => {if(event.key === 'Escape') setMenuOpen(false);}}>
        <a href="/" aria-current="page">Home</a><a href="#how-it-works" onClick={()=>setMenuOpen(false)}>How it works</a><a href="/history/">History</a><a href="/app?page=guide">Help</a><a className="portal-primary" href="/app">Open ChatGrab App <ArrowUpRight size={17}/></a>
      </nav>
    </header>
    <main id="portal-main">
      <section className="portal-hero">
        <div><p className="portal-eyebrow">Your conversations. Something you can build on.</p><h1>Keep the messages.<br/><span>Keep the meaning.</span></h1><p>ChatGrab helps you bring conversation records together, review what they contain, and preserve useful context in portable form.</p><p className="portal-context">Context is the background behind an answer: your goals, the reasons for a decision, and how an idea changed. Keep those details available for your next conversation.</p><div className="portal-actions"><a className="portal-primary" href="/app">Open ChatGrab App <ArrowUpRight size={18}/></a><a className="portal-secondary" href="#how-it-works">See how it works</a></div><p className="portal-local">Runs in your browser—no download required. Export a complete backup to keep your library safe.</p></div>
        <aside className="portal-preview portal-art-hero" aria-label="Source-linked conversation artwork"><img src="/images/workflow/review.webp" width="724" height="724" alt="Dimensional blue speech balloon and magnifying glass over linked conversation cards"/><div className="portal-art-caption"><strong>Keep the conversation connected.</strong><span>The messages. The reasons. The next step.</span></div></aside>
      </section>
      <section id="how-it-works" className="portal-section"><p className="portal-eyebrow">Three clear stages</p><h2>Keep the what, the why and the how.</h2><div className="portal-cards">
        <article><div className="portal-card-intro"><img className="portal-card-icon" src="/images/workflow/import.webp" alt=""/><div><h3>Import</h3><p>Bring in supported conversation text, files or shared links. Review source warnings before saving so you know what was captured.</p><a href="/app?page=capture">Import a source →</a></div></div><WorkflowVideo name="import" title="Import a source" transcript="Choose a supported file, paste text, or try an accessible shared link. Read the preview and warnings before saving. Some messages or attachments may be missing. Keep the messages, goals and reasons you need."/></article>
        <article><div className="portal-card-intro"><img className="portal-card-icon" src="/images/workflow/review.webp" alt=""/><div><h3>Review &amp; Analyze</h3><p>Inspect captured messages and prepare a source-linked request to use in your own ChatGPT conversation. Bring the response back and save your review.</p><a href="/app?page=analyze">Review your sources →</a></div></div><WorkflowVideo name="review" title="Review and analyze" transcript="Select the messages and questions you want to explore. Review what you will share, then copy the request into your own ChatGPT conversation. Bring the response back, check it against the original messages, and save your source-linked review."/></article>
        <article><div className="portal-card-intro"><img className="portal-card-icon" src="/images/workflow/export.webp" alt=""/><div><h3>Export &amp; Recover</h3><p>Download a portable backup of your ChatGrab library. Restore it later, or use selected records to help explain your project in your next conversation.</p><a href="/app?page=export">Back up your library →</a></div></div><WorkflowVideo name="export" title="Export and recover" transcript="Prepare a complete backup of your browser-local library, reviews and original supporting files. Download and store it privately. Your library does not automatically sync across devices. To restore, choose your backup in Export & Recover, review it and confirm."/></article>
      </div></section>
      <section className="portal-section portal-faq"><h2>A clear starting point.</h2><details><summary>What can I bring into ChatGrab?</summary><p>Supported conversation files, pasted text and accessible shared links. Check the import preview and warnings before saving. Private links, generated media and attachments may need separate handling.</p></details><details><summary>Does ChatGrab run ChatGPT for me?</summary><p>The review workflow helps you prepare a request, copy it into your own ChatGPT conversation, then bring the response back. It does not promise automatic in-app AI replies or access to every private conversation.</p></details><details><summary>Where are my records stored?</summary><p>The existing library is stored locally in this browser. It does not automatically sync across devices. Download a complete backup before clearing browser data or moving to another browser.</p><a href="/privacy/">Read the privacy notice</a></details><details><summary>What has actually shipped?</summary><p>See the dated release notes and build history for recorded changes. A history entry is not a promise that every experimental feature is available.</p><a href="/history/">Browse release history</a></details></section>
      <section className="portal-section portal-start"><div className="portal-start-art" aria-hidden="true"><img src="/images/workflow/import.webp" alt=""/><img src="/images/workflow/export.webp" alt=""/></div><div className="portal-start-copy"><p className="portal-eyebrow">From a good conversation to your next idea</p><h2>Keep something worth coming back to.</h2><p>Save the messages. Revisit the reasons. Bring what matters into your next conversation.</p><a className="portal-primary" href="/app">Open ChatGrab App <ArrowUpRight size={18}/></a><a className="portal-start-history" href="/history/">Explore what’s changed →</a></div></section>
      <section className="portal-section portal-visual-settings" aria-labelledby="visual-mode-title">
        <h2 id="visual-mode-title">Change visual mode</h2><p>Choose the look you prefer. Your choice stays in this browser.</p>
        <div className="portal-mode-options" role="group" aria-label="Visual style">
          {([['slate','Floating Slate'],['midnight','Midnight Glass'],['studio','Studio Blue']] as const).map(([mode,label]) => <button key={mode} type="button" aria-pressed={visualMode === mode} onClick={()=>changeVisualMode(mode,label)}><span className={'portal-mode-swatch swatch-'+mode} aria-hidden="true"/>{label}{visualMode===mode ? ' ✓' : ''}</button>)}
        </div><p className="portal-mode-notice" role="status">{modeNotice}</p>
      </section>
    </main>
    <footer><span>ChatGrab · A ChatGPT Companion App</span><a href="https://aichatlab.app/" target="_blank" rel="noopener noreferrer">AIChatLab.app ↗</a><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a><a href="/history/">History</a></footer>
  </div>;
}
