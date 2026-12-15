import { useCallback, useEffect, useMemo, useState } from 'react';
import { Activity, AlertCircle, ArrowUpRight, Bot, CheckCircle2, Clock3, Headphones, LayoutDashboard, LifeBuoy, LoaderCircle, RefreshCw, Search, Send, ShieldCheck, Ticket, Wifi, X } from 'lucide-react';

const API = '/api';
const priorityClass = p => ['HIGH','CRITICAL'].includes((p || '').toUpperCase()) ? 'high' : (p || '').toUpperCase() === 'MEDIUM' ? 'medium' : 'low';
const dateLabel = value => { const d = new Date(value); return Number.isNaN(d.getTime()) ? '—' : d.toLocaleString([], { dateStyle:'medium', timeStyle:'short' }); };

export default function App() {
  const [tickets,setTickets] = useState([]), [employeeId,setEmployeeId] = useState('EMP-1001'), [description,setDescription] = useState('');
  const [result,setResult] = useState(null), [loading,setLoading] = useState(true), [sending,setSending] = useState(false), [error,setError] = useState('');
  const [query,setQuery] = useState(''), [filter,setFilter] = useState('ALL');
  const loadTickets = useCallback(async () => {
    setLoading(true);
    try { const r = await fetch(API + '/tickets'); if(!r.ok) throw new Error('Ticket API returned HTTP ' + r.status); const data = await r.json(); setTickets(Array.isArray(data) ? data : []); setError(''); }
    catch(e) { setError(e.message + '. Check that Spring Boot is running on port 8080.'); }
    finally { setLoading(false); }
  },[]);
  useEffect(() => { loadTickets(); },[loadTickets]);
  const stats = useMemo(() => ({
    total:tickets.length,
    open:tickets.filter(t => (t.status || '').toUpperCase() === 'OPEN').length,
    high:tickets.filter(t => ['HIGH','CRITICAL'].includes((t.priority || '').toUpperCase())).length,
    resolved:tickets.filter(t => (t.status || '').toUpperCase() === 'RESOLVED').length
  }),[tickets]);
  const visible = useMemo(() => tickets.filter(t => (filter === 'ALL' || (t.status || '').toUpperCase() === filter) && (String(t.id)+' '+t.employeeId+' '+t.description+' '+t.category).toLowerCase().includes(query.toLowerCase())),[tickets,filter,query]);
  async function submit(e) {
    e.preventDefault(); setSending(true); setResult(null); setError('');
    try {
      const r = await fetch(API + '/helpdesk/requests',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({employeeId,description})});
      if(!r.ok) throw new Error('Request failed with HTTP ' + r.status);
      setResult(await r.json()); setDescription(''); await loadTickets();
    } catch(err) { setError(err.message); } finally { setSending(false); }
  }
  const go = id => document.getElementById(id)?.scrollIntoView({behavior:'smooth'});
  return <div className="shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-icon"><CommandIcon/></span><span>resolve<small>IT SERVICE DESK</small></span></div>
      <p className="nav-label">WORKSPACE</p>
      <button className="nav active" onClick={()=>window.scrollTo({top:0,behavior:'smooth'})}><LayoutDashboard/> Overview</button>
      <button className="nav" onClick={()=>go('tickets')}><Ticket/> My tickets <b>{tickets.length}</b></button>
      <button className="nav" onClick={()=>go('support')}><LifeBuoy/> Get support</button>
      <div className="sidebar-bottom"><div className="help-card"><Headphones/><strong>Need a hand?</strong><p>Our support team is here to help you get back on track.</p><button onClick={()=>go('support')}>Contact support <ArrowUpRight size={14}/></button></div><div className="profile"><span>SV</span><div><strong>Employee portal</strong><small>Workspace member</small></div><i/></div></div>
    </aside>
    <main className="main">
      <header className="topbar"><span>Workspace　›　<strong>Overview</strong></span><div><span className="system"><i/> System operational</span><button className="refresh" onClick={loadTickets} aria-label="Refresh"><RefreshCw size={16}/></button><b className="user-avatar">SV</b></div></header>
      <div className="page">
        <section className="welcome"><div><p className="eyebrow">EMPLOYEE SUPPORT CENTER</p><h1>Good evening<span> ✳</span></h1><p>How can we make your workday easier?</p></div><span className="date">{new Date().toLocaleDateString([],{weekday:'long',month:'short',day:'numeric'})}</span></section>
        {error && <div className="error"><AlertCircle size={17}/>{error}<button onClick={()=>setError('')}><X size={15}/></button></div>}
        <section className="stats">
          <Stat label="Total tickets" value={stats.total} note="Across your workspace" icon={<Ticket/>} tone="violet"/>
          <Stat label="Open tickets" value={stats.open} note="Awaiting support" icon={<Clock3/>} tone="amber"/>
          <Stat label="High priority" value={stats.high} note="Needs attention" icon={<AlertCircle/>} tone="red"/>
          <Stat label="Resolved" value={stats.resolved} note="Successfully closed" icon={<CheckCircle2/>} tone="green"/>
        </section>
        <section className="columns">
          <div className="panel" id="support"><div className="panel-title"><div><label>AI-POWERED ASSISTANCE</label><h2>What do you need help with?</h2><p>Describe your issue. Our helpdesk assistant will find the right next step.</p></div><span className="bot"><Bot/></span></div>
            <form className="rq-form" onSubmit={submit}>
              <div className="rq-field">
                <label htmlFor="employee">Employee ID</label>
                <input id="employee" value={employeeId} onChange={e=>setEmployeeId(e.target.value)} placeholder="e.g. EMP-1001" required/>
              </div>
              <div className="rq-field">
                <label htmlFor="issue">Describe your issue</label>
                <textarea id="issue" rows="5" value={description} onChange={e=>setDescription(e.target.value)} placeholder="Example: I can't connect to the company VPN from home..." required/>
              </div>
              <div className="rq-footer">
                <span className="rq-secure"><ShieldCheck size={15}/> Your request is handled securely</span>
                <button className="primary" disabled={sending}>{sending?<><LoaderCircle className="spin"/> Sending...</>:<>Submit request <Send size={15}/></>}</button>
              </div>
            </form>
            {result && <div className="result"><div className="result-head"><CheckCircle2/><div><strong>Request analyzed</strong><small>{result.ticketCreated?'Support ticket #'+result.ticketId+' created':'Self-service guidance is ready'}</small></div></div><div className="pills"><span>{result.category}</span><b className={priorityClass(result.priority)}>{result.priority} priority</b></div>{result.knowledgeArticleTitle && <p className="article">Knowledge article: <strong>{result.knowledgeArticleTitle}</strong></p>}{result.troubleshootingSteps?.length>0 && <ol>{result.troubleshootingSteps.map((s,i)=><li key={i}>{s}</li>)}</ol>}</div>}
          </div>
          <div className="right"><div className="panel quick"><label>SELF SERVICE</label><h2>Quick help</h2><Quick icon={<Wifi/>} title="VPN & connectivity" sub="Connection and remote access" onClick={()=>setDescription('I cannot connect to the company VPN from home.')}/><Quick icon={<ShieldCheck/>} title="Account & access" sub="Password, login and permissions" onClick={()=>setDescription('I cannot access my company account.')}/><Quick icon={<Activity/>} title="Application issue" sub="Software errors and performance" onClick={()=>setDescription('An application is not working as expected.')}/><button className="link" onClick={()=>go('support')}>Explore support options <ArrowUpRight size={14}/></button></div><div className="tip"><Bot/><div><strong>Tip: Be specific</strong><p>Include the app name, what you were trying to do, and any error message you saw.</p></div></div></div>
        </section>
        <section className="panel tickets" id="tickets"><div className="ticket-heading"><div><label>TRACK & MANAGE</label><h2>Recent support tickets</h2><p>Keep an eye on your submitted requests.</p></div><button className="secondary" onClick={loadTickets}><RefreshCw size={14}/> Refresh</button></div>
          <div className="toolbar"><div className="search"><Search size={15}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search tickets..."/></div><div className="filters">{['ALL','OPEN','RESOLVED'].map(f=><button className={filter===f?'chosen':''} onClick={()=>setFilter(f)} key={f}>{f==='ALL'?'All tickets':f[0]+f.slice(1).toLowerCase()}</button>)}</div></div>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Ticket</th><th>Issue</th><th>Category</th><th>Priority</th><th>Status</th><th>Created</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan="6" className="empty"><LoaderCircle className="spin" /> Loading tickets...</td></tr>
                ) : visible.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="empty">
                      <Ticket />
                      <strong>No tickets found</strong>
                      <small>{tickets.length ? 'Try another search or filter.' : 'Tickets needing human support will appear here.'}</small>
                    </td>
                  </tr>
                ) : (
                  visible.map((t) => (
                    <tr key={t.id}>
                      <td className="ticket-id">#{t.id}</td>
                      <td className="issue"><strong>{t.description}</strong><small>{t.employeeId}</small></td>
                      <td><span className="category">{t.category}</span></td>
                      <td><span className={'priority ' + priorityClass(t.priority)}>{t.priority}</span></td>
                      <td><span className={'status ' + (t.status || '').toLowerCase()}>{t.status}</span></td>
                      <td className="date-cell">{dateLabel(t.createdAt)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="table-foot">Showing {visible.length} of {tickets.length} tickets <span>Connected to Spring Boot API <i/></span></div>
        </section>
        <footer>© {new Date().getFullYear()} Resolve IT Helpdesk <span>Built with React + Spring Boot</span></footer>
      </div>
    </main>
  </div>;
}
function CommandIcon(){return <span className="command-glyph">⌘</span>}
function Stat({label,value,note,icon,tone}){return <div className="stat"><div>{label}<span className={'stat-icon '+tone}>{icon}</span></div><strong>{value}</strong><small>{note}</small></div>}
function Quick({icon,title,sub,onClick}){return <button className="quick-row" onClick={onClick}><span>{icon}</span><div><strong>{title}</strong><small>{sub}</small></div><ArrowUpRight size={15}/></button>}
