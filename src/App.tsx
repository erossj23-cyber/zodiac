import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, Bookmark, BookOpen, CalendarDays, Check, ChevronRight, CircleUserRound, Compass, Crown, LockKeyhole, Moon, Sparkles, Stars, Sun, WandSparkles } from 'lucide-react'
import { BirthInput, makeReading, Reading } from './lib/readings'
import MemberDashboard from './MemberDashboard'
import { cloudReady, supabase } from './lib/supabase'

type Tab = 'overview' | 'numbers' | 'cycles' | 'reflection'
const empty: BirthInput = { name: '', date: '', time: '', place: '' }
const tabs: {id:Tab;label:string;icon:any}[] = [
  {id:'overview',label:'Overview',icon:Sparkles},{id:'numbers',label:'Numbers',icon:Compass},{id:'cycles',label:'Cycles',icon:CalendarDays},{id:'reflection',label:'Reflection',icon:BookOpen}
]
export default function App() {
  const [form,setForm] = useState<BirthInput>(empty)
  const [reading,setReading] = useState<Reading|null>(null)
  const [saved,setSaved] = useState<Reading[]>([])
  const [tab,setTab] = useState<Tab>('overview')
  const [email,setEmail] = useState('')
  const [password,setPassword] = useState('')
  const [user,setUser] = useState<any>(null)
  const [message,setMessage] = useState('')
  const [busy,setBusy] = useState(false)
  const [inside,setInside] = useState(false)
  const [cloudLoading,setCloudLoading] = useState(false)
  const readLocal = ():Reading[] => { try { return JSON.parse(localStorage.getItem('destiny-code-readings')||'[]') } catch { return [] } }
  useEffect(()=>{ setSaved(readLocal()) },[])
  useEffect(()=>{ if(!supabase)return; supabase.auth.getSession().then(({data})=>setUser(data.session?.user||null)); const {data:{subscription}}=supabase.auth.onAuthStateChange((_e,s)=>setUser(s?.user||null)); return ()=>subscription.unsubscribe() },[])
  useEffect(()=>{
    let active=true
    if(!user||!supabase){setSaved(readLocal());setCloudLoading(false);return}
    setCloudLoading(true)
    supabase.from('readings').select('payload').eq('user_id',user.id).order('created_at',{ascending:false})
      .then(({data,error})=>{
        if(!active)return
        if(error){setMessage('Could not load your cloud readings: '+error.message);setSaved(readLocal())}
        else {
          const cloud=(data||[]).map(row=>row.payload as Reading).filter(item=>item&&item.id)
          const local=readLocal()
          const merged=[...cloud,...local.filter(item=>!cloud.some(savedItem=>savedItem.id===item.id))]
          setSaved(merged)
        }
      })
      .finally(()=>{if(active)setCloudLoading(false)})
    return ()=>{active=false}
  },[user])
  const update = (key:keyof BirthInput,value:string)=>setForm(f=>({...f,[key]:value}))
  const create = ()=>{ if(!form.name.trim()||!form.date||!form.place.trim()){setMessage('Add your name, birth date and birthplace to create your profile.');return} const r=makeReading(form);setReading(r);setTab('overview');setMessage('Your birth profile has been created.'); }
  const persistLocal=(items:Reading[])=>{setSaved(items);localStorage.setItem('destiny-code-readings',JSON.stringify(items))}
  const save = async()=>{
    if(!reading)return
    if(user&&supabase){
      setBusy(true)
      const {error}=await supabase.from('readings').insert({id:reading.id,user_id:user.id,payload:reading})
      setBusy(false)
      if(error&&error.code!=='23505'){setMessage('Cloud save failed: '+error.message);return}
      setSaved(items=>[reading,...items.filter(item=>item.id!==reading.id)])
      setMessage('Saved privately to your account.')
      return
    }
    persistLocal([reading,...saved.filter(x=>x.id!==reading.id)])
    setMessage('Saved in this browser. Sign in to sync privately across devices.')
  }
  const auth = async(mode:'signin'|'signup')=>{if(!supabase){setMessage('Cloud accounts are not configured yet. Add your Supabase project settings to enable sign-in.');return}setBusy(true);setMessage('');const result=mode==='signup'?await supabase.auth.signUp({email,password}):await supabase.auth.signInWithPassword({email,password});setBusy(false);setMessage(result.error?.message|| (mode==='signup'?'Check your email to confirm your account.':'Signed in.'));if(!result.error){const {data}=await supabase.auth.getSession();setUser(data.session?.user||null)}}
  const signout=async()=>{await supabase?.auth.signOut();setUser(null);setMessage('Signed out.')}
  const localCount=useMemo(()=>saved.length,[saved])
  if(inside) return <MemberDashboard user={user} reading={reading} saved={saved} cloudEnabled={Boolean(user&&cloudReady)} cloudLoading={cloudLoading} onBack={()=>setInside(false)} onNewReading={()=>{setInside(false);setTimeout(()=>document.getElementById('birth-form')?.scrollIntoView({behavior:'smooth'}),50)}} />
  return <div className="app-shell">
    <header className="topbar"><a className="brand" href="#"><span className="brand-mark"><Stars size={20}/></span><span>DESTINY<span className="gold"> CODE</span><small>YOUR COSMIC BLUEPRINT</small></span></a><div className="top-actions"><span className="status"><i/> {cloudReady?'CLOUD READY':'PERSONAL MODE'}</span><button className="ghost" onClick={()=>setInside(true)}>Preview member space <ArrowRight size={14}/></button>{user?<button className="ghost" onClick={signout}><CircleUserRound size={16}/>{user.email?.split('@')[0]} · Sign out</button>:<a className="ghost" href="#account"><LockKeyhole size={15}/> Private account</a>}</div></header>
    <main>
      <section className="hero"><div className="eyebrow"><span/> A PERSONAL COSMIC PROFILE <span/></div><h1>Your life has a<br/><em>cosmic language.</em></h1><p className="hero-copy">Explore the symbolic patterns connected to your birth — from your zodiac identity to the numbers and archetypes that invite deeper self-reflection.</p><button className="member-preview-cta" onClick={()=>setInside(true)}><CircleUserRound size={16}/> Open member space <ArrowRight size={16}/></button><div className="hero-orbit"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="orbit-core"><Moon size={37}/></div><span className="star s1">✦</span><span className="star s2">✧</span><span className="star s3">✦</span></div></section>
      <section className="workspace" id="birth-form"><div className="section-heading"><div><div className="eyebrow left">BEGIN WITH YOUR BIRTH DETAILS</div><h2>Decode your beginning</h2><p>Enter what you know. Birth time is optional for this first version.</p></div><div className="step">01 <span>/</span> 02</div></div>
        <div className="form-grid"><label>YOUR NAME<input value={form.name} onChange={e=>update('name',e.target.value)} placeholder="What should we call you?"/></label><label>DATE OF BIRTH<input type="date" value={form.date} onChange={e=>update('date',e.target.value)}/></label><label>TIME OF BIRTH <span className="optional">OPTIONAL</span><input type="time" value={form.time} onChange={e=>update('time',e.target.value)}/></label><label>PLACE OF BIRTH<input value={form.place} onChange={e=>update('place',e.target.value)} placeholder="City, country"/></label></div>
        <button className="primary-btn" onClick={create}><WandSparkles size={17}/> Generate my birth profile <ArrowRight size={17}/></button><p className="privacy-note"><LockKeyhole size={13}/> Your details stay in this browser unless you choose to save them to your account.</p>
      </section>
      {message&&<div className="notice" role="status">{message}</div>}
      {reading&&<section className="report" id="report"><div className="report-head"><div><div className="eyebrow left">YOUR PERSONAL READING</div><h2>{reading.name}'s <em>Destiny Code</em></h2><p>{new Date(reading.date+'T12:00:00').toLocaleDateString(undefined,{year:'numeric',month:'long',day:'numeric'})} · {reading.place}</p></div><button className="save-btn" disabled={busy} onClick={save}><Bookmark size={16}/> Save reading</button></div>
        <nav className="tabs">{tabs.map(t=><button key={t.id} className={tab===t.id?'active':''} onClick={()=>setTab(t.id)}><t.icon size={15}/>{t.label}</button>)}</nav>
        {tab==='overview'&&<div className="report-grid"><article className="feature-card"><span className="card-kicker"><Sun size={14}/> WESTERN SUN SIGN</span><div className="big-symbol">☼</div><h3>{reading.sunSign}</h3><p>Your solar identity — a symbolic lens for exploring motivation, expression and the qualities you are learning to embody.</p></article><article className="feature-card"><span className="card-kicker"><Crown size={14}/> BIRTH ARCHETYPE</span><div className="big-symbol">✧</div><h3>{reading.archetype}</h3><p>A Major Arcana-inspired archetype connected to your Life Path number. Treat it as a reflection prompt, not a fixed label.</p></article><article className="wide-card"><span className="card-kicker">YOUR CORE THEME</span><h3>{reading.summary}</h3><p>Use this as a starting point for reflection. Your choices, circumstances and relationships matter more than any symbolic system.</p></article></div>}
        {tab==='numbers'&&<div className="number-grid"><NumberCard title="Life Path" value={reading.lifePath} detail="A numerology theme derived from your full birth date."/><NumberCard title="Birthday Number" value={reading.birthday} detail="A symbolic quality associated with the day you were born."/><NumberCard title="Birth Archetype" value={reading.archetype} detail="A Major Arcana-inspired reflection based on your Life Path."/></div>}
        {tab==='cycles'&&<div className="number-grid"><NumberCard title="Personal Year" value={reading.personalYear} detail="A numerology theme for the current calendar year."/><article className="wide-card"><span className="card-kicker">A QUESTION FOR THIS YEAR</span><h3>What deserves your energy — and what are you ready to outgrow?</h3><p>Personal-year numerology is a symbolic framework. It does not forecast specific events.</p></article></div>}
        {tab==='reflection'&&<div className="reflection"><h3>Shadow & growth prompts</h3><ul><li>Which strength do you rely on so much that it sometimes becomes a limitation?</li><li>Where are you choosing familiarity over the change you say you want?</li><li>What would a grounded, self-respecting next step look like this week?</li></ul><p>These prompts are designed for journaling and self-inquiry, not diagnosis or prediction.</p></div>}
      </section>}
      <section className="account" id="account"><div className="account-copy"><div className="eyebrow left">YOUR PRIVATE SPACE</div><h2>Keep your discoveries<br/><em>close to you.</em></h2><p>Create an account to save readings privately and access them across devices. Supabase cloud storage activates after configuration.</p><div className="account-points"><span><Check size={15}/> Private per-user records</span><span><Check size={15}/> Encrypted connection</span><span><Check size={15}/> You control your account</span></div></div><div className="auth-card"><div className="auth-icon"><LockKeyhole size={20}/></div><h3>{user?'You are signed in':'Your private account'}</h3><p>{user?'Your future saved readings will belong to this account.':'Sign in or create an account to save your readings.'}</p>{!user&&<><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email address"/><input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password (at least 6 characters)"/><div className="auth-actions"><button disabled={busy} onClick={()=>auth('signin')}>Sign in</button><button disabled={busy} onClick={()=>auth('signup')}>Create account</button></div></>}<small>{cloudReady?'Connected to your Supabase project.':'Cloud account setup required — see README.'}</small></div></section>
    </main><footer><a className="brand" href="#"><span className="brand-mark"><Stars size={17}/></span><span>DESTINY<span className="gold"> CODE</span><small>SYMBOLIC SELF-DISCOVERY</small></span></a><p>For reflection and entertainment. Astrology and numerology are not scientifically validated predictive tools.</p><span>© {new Date().getFullYear()} Destiny Code</span></footer>
  </div>
}
function NumberCard({title,value,detail}:{title:string,value:string|number,detail:string}){return <article className="number-card"><span className="card-kicker">{title.toUpperCase()}</span><strong>{value}</strong><p>{detail}</p></article>}