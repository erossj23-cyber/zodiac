import { useState } from 'react'
import { ArrowLeft, ArrowUpRight, BookOpen, CalendarDays, ChevronRight, CircleUserRound, LockKeyhole, Moon, Plus, Sparkles, Stars, Sun, UserRound } from 'lucide-react'
import type { Reading } from './lib/readings'

type Props = { user:any; reading:Reading|null; saved:Reading[]; onBack:()=>void; onNewReading:()=>void }
type Page = 'overview'|'readings'|'profile'
export default function MemberDashboard({user,reading,saved,onBack,onNewReading}:Props) {
  const [page,setPage]=useState<Page>('overview')
  const [selected,setSelected]=useState<Reading|null>(null)
  const active=selected||reading||saved[0]||null
  const name=user?.email?.split('@')[0]||active?.name||'Stargazer'
  return <div className="member-shell">
    <aside className="member-sidebar">
      <a className="brand" href="#" onClick={e=>{e.preventDefault();setPage('overview')}}><span className="brand-mark"><Stars size={20}/></span><span>DESTINY<span className="gold"> CODE</span><small>YOUR COSMIC BLUEPRINT</small></span></a>
      <div className="member-label">YOUR SPACE</div>
      <nav className="member-nav">
        <button className={page==='overview'?'selected':''} onClick={()=>{setPage('overview');setSelected(null)}}><Sparkles size={17}/> Overview</button>
        <button className={page==='readings'?'selected':''} onClick={()=>{setPage('readings');setSelected(null)}}><BookOpen size={17}/> My readings <span>{saved.length}</span></button>
        <button className={page==='profile'?'selected':''} onClick={()=>setPage('profile')}><UserRound size={17}/> Birth profile</button>
      </nav>
      <div className="sidebar-bottom"><div className="sidebar-note"><Moon size={17}/><strong>Your journey,</strong><span>one discovery at a time.</span></div><button className="sidebar-back" onClick={onBack}><ArrowLeft size={15}/> Back to public site</button></div>
    </aside>
    <main className="member-main">
      <header className="member-topbar"><div><div className="member-breadcrumb">MEMBER SPACE <ChevronRight size={12}/> {page.toUpperCase()}</div><h1>{page==='overview'?'Your cosmic space':page==='readings'?'Your readings':'Birth profile'}</h1></div><div className="member-user"><span className="member-avatar"><CircleUserRound size={18}/></span><span>{name}</span></div></header>
      {page==='overview'&&<div className="member-content">
        <section className="welcome-panel"><div><div className="eyebrow left">A SPACE THAT IS YOURS</div><h2>Welcome back,<br/><em>{name}.</em></h2><p>Your personal space for the patterns, numbers and reflections connected to your birth.</p><button className="primary-btn" onClick={onNewReading}><Plus size={16}/> Create a birth reading <ArrowUpRight size={15}/></button></div><div className="welcome-orb"><div className="welcome-orbit one"/><div className="welcome-orbit two"/><div className="welcome-moon"><Moon size={35}/></div><span>✦</span></div></section>
        <div className="member-stats"><article><span><BookOpen size={15}/> SAVED READINGS</span><strong>{saved.length}</strong><small>Stored in this browser for now</small></article><article><span><Sparkles size={15}/> CURRENT PROFILE</span><strong>{active?active.sunSign:'Not created'}</strong><small>{active?'Your symbolic Sun sign':'Start with your birth details'}</small></article><article><span><CalendarDays size={15}/> PERSONAL YEAR</span><strong>{active?active.personalYear:'—'}</strong><small>{active?'Numerology cycle':'Available after your first reading'}</small></article></div>
        <section className="member-section"><div className="member-section-head"><div><div className="eyebrow left">YOUR COLLECTION</div><h2>Recently explored</h2></div><button className="text-action" onClick={()=>setPage('readings')}>View all <ArrowUpRight size={14}/></button></div>
          {saved.length?<div className="reading-list">{saved.slice(0,3).map(item=><button className="reading-row" key={item.id} onClick={()=>{setSelected(item);setPage('readings')}}><span className="reading-icon"><Stars size={18}/></span><span className="reading-info"><strong>{item.name}'s Destiny Code</strong><small>{item.sunSign} · Life Path {item.lifePath} · {new Date(item.createdAt).toLocaleDateString()}</small></span><ChevronRight size={17}/></button>)}</div>:<div className="empty-state"><div className="empty-symbol"><Sparkles size={22}/></div><h3>Your story starts here.</h3><p>Your saved readings will appear here once you create your first birth profile.</p><button className="text-action" onClick={onNewReading}>Create your first reading <ArrowUpRight size={14}/></button></div>}
        </section>
        <div className="member-disclaimer"><LockKeyhole size={14}/> Your readings are currently stored locally in this browser. Private cloud sync will be added later.</div>
      </div>}
      {page==='readings'&&<div className="member-content"><section className="member-section standalone"><div className="member-section-head"><div><div className="eyebrow left">YOUR PERSONAL LIBRARY</div><h2>Saved readings</h2></div><button className="primary-btn compact" onClick={onNewReading}><Plus size={15}/> New reading</button></div>{selected&&<article className="selected-reading"><div className="eyebrow left">SELECTED PROFILE</div><h3>{selected.name}'s <em>Destiny Code</em></h3><p>{selected.sunSign} · Life Path {selected.lifePath} · Birthday {selected.birthday}</p><p>{selected.summary}</p><button className="text-action" onClick={()=>setSelected(null)}>Close details</button></article>}{saved.length?<div className="reading-list">{saved.map(item=><button className={'reading-row '+(selected?.id===item.id?'chosen':'')} key={item.id} onClick={()=>setSelected(item)}><span className="reading-icon"><Stars size={18}/></span><span className="reading-info"><strong>{item.name}'s Destiny Code</strong><small>{item.sunSign} · Life Path {item.lifePath} · {new Date(item.createdAt).toLocaleDateString()}</small></span><ChevronRight size={17}/></button>)}</div>:<div className="empty-state"><h3>No readings yet</h3><p>Create a birth profile to start building your personal library.</p><button className="text-action" onClick={onNewReading}>Create a reading <ArrowUpRight size={14}/></button></div>}</section></div>}
      {page==='profile'&&<div className="member-content"><section className="member-section standalone"><div className="eyebrow left">YOUR BIRTH DETAILS</div><h2>Birth profile</h2>{active?<div className="profile-summary"><div className="profile-emblem"><Sun size={30}/></div><div><h3>{active.name}</h3><p>{new Date(active.date+'T12:00:00').toLocaleDateString(undefined,{year:'long',month:'long',day:'numeric'})}</p><p>{active.time||'Birth time not provided'} · {active.place}</p></div></div>:<div className="empty-state"><h3>Your profile is waiting.</h3><p>Generate a birth reading to see your details and cosmic snapshot here.</p><button className="text-action" onClick={onNewReading}>Add birth details <ArrowUpRight size={14}/></button></div>}</section></div>}
    </main>
  </div>
}
