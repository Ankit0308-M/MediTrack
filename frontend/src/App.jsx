import React, { useEffect, useState } from 'react';
import { Activity, Stethoscope, ClipboardList, AlertTriangle, Plus, RefreshCw } from 'lucide-react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000';
async function request(path, options={}) {
  const response = await fetch(`${API}${path}`, {
    headers: {'Content-Type':'application/json'}, ...options
  });
  if (!response.ok) {
    const body = await response.json().catch(()=>({}));
    throw new Error(body.detail || `Request failed (${response.status})`);
  }
  return response.status === 204 ? null : response.json();
}

export default function App() {
  const [stats, setStats] = useState({});
  const [equipment, setEquipment] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('overview');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({asset_tag:'',name:'',category:'Patient Monitor',location:'Ward A',manufacturer:'',status:'Operational'});
  const [ticketForm, setTicketForm] = useState({title:'',description:'',priority:'Medium',reported_by:'Hospital Staff',equipment_id:''});

  async function load() {
    try {
      const [s,e,t] = await Promise.all([request('/api/dashboard'),request('/api/equipment'),request('/api/tickets')]);
      setStats(s); setEquipment(e); setTickets(t); setError('');
    } catch (e) { setError(e.message); }
  }
  useEffect(()=>{load()},[]);
  async function addEquipment(e) {
    e.preventDefault();
    try { await request('/api/equipment',{method:'POST',body:JSON.stringify(form)}); setShowForm(false); setForm({asset_tag:'',name:'',category:'Patient Monitor',location:'Ward A',manufacturer:'',status:'Operational'}); load(); }
    catch(err){setError(err.message)}
  }
  async function addTicket(e) {
    e.preventDefault();
    try { await request('/api/tickets',{method:'POST',body:JSON.stringify({...ticketForm,equipment_id:Number(ticketForm.equipment_id)})}); setTicketForm({title:'',description:'',priority:'Medium',reported_by:'Hospital Staff',equipment_id:''}); load(); }
    catch(err){setError(err.message)}
  }
  async function changeStatus(id,status) {
    try { await request(`/api/tickets/${id}`,{method:'PATCH',body:JSON.stringify({status})}); load(); }
    catch(err){setError(err.message)}
  }
  return <div className="shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-icon"><Activity/></span><div><b>MediTrack</b><small>DEVICE OPERATIONS</small></div></div>
      <div className="nav-label">WORKSPACE</div>
      {[['overview','Overview'],['equipment','Equipment'],['tickets','Service tickets']].map(([id,label])=><button key={id} className={`nav ${tab===id?'active':''}`} onClick={()=>setTab(id)}>{id==='overview'?<Activity/>:id==='equipment'?<Stethoscope/>:<ClipboardList/>}{label}</button>)}
      <div className="sidebar-bottom"><span className="online-dot"/> API connection configured<br/><small>Demo environment · v1.0</small></div>
    </aside>
    <main className="main">
      <header><div><span className="eyebrow">HEALTHCARE TECHNOLOGY / OPERATIONS</span><h1>{tab==='overview'?'Overview':tab==='equipment'?'Equipment inventory':'Service tickets'}</h1><p>Monitor equipment health and coordinate maintenance operations.</p></div><button className="refresh" onClick={load}><RefreshCw size={16}/> Refresh</button></header>
      {error && <div className="error">{error} — Is the FastAPI server running?</div>}
      {tab==='overview' && <>
        <div className="stats">
          <Stat icon={<Stethoscope/>} label="Total equipment" value={stats.equipment_total??'—'} tone="blue"/>
          <Stat icon={<Activity/>} label="Operational" value={stats.operational??'—'} tone="green"/>
          <Stat icon={<ClipboardList/>} label="Open tickets" value={stats.open_tickets??'—'} tone="orange"/>
          <Stat icon={<AlertTriangle/>} label="Critical tickets" value={stats.critical_tickets??'—'} tone="red"/>
        </div>
        <section className="panel"><div className="panel-head"><div><h2>Recent service requests</h2><p>Latest maintenance activity</p></div><button className="text-btn" onClick={()=>setTab('tickets')}>View all →</button></div><TicketTable tickets={tickets.slice(0,5)} changeStatus={changeStatus}/></section>
        <section className="panel"><div className="panel-head"><div><h2>Equipment snapshot</h2><p>Recently registered devices</p></div><button className="text-btn" onClick={()=>setTab('equipment')}>View inventory →</button></div><EquipmentTable equipment={equipment.slice(0,5)}/></section>
      </>}
      {tab==='equipment' && <section className="panel"><div className="panel-head"><div><h2>Equipment inventory</h2><p>Registered medical devices and current status</p></div><button className="primary" onClick={()=>setShowForm(!showForm)}><Plus size={16}/> Add equipment</button></div>
        {showForm && <form className="form-grid" onSubmit={addEquipment}>{[['asset_tag','Asset tag'],['name','Equipment name'],['category','Category'],['location','Location'],['manufacturer','Manufacturer']].map(([k,l])=><label key={k}>{l}<input required value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})}/></label>)}<button className="primary">Save equipment</button></form>}
        <EquipmentTable equipment={equipment}/></section>}
      {tab==='tickets' && <><section className="panel"><div className="panel-head"><div><h2>Create service request</h2><p>Report a fault or request preventive maintenance</p></div></div>
        <form className="form-grid" onSubmit={addTicket}><label>Request title<input required value={ticketForm.title} onChange={e=>setTicketForm({...ticketForm,title:e.target.value})}/></label><label>Equipment<select required value={ticketForm.equipment_id} onChange={e=>setTicketForm({...ticketForm,equipment_id:e.target.value})}><option value="">Select equipment</option>{equipment.map(x=><option key={x.id} value={x.id}>{x.asset_tag} — {x.name}</option>)}</select></label><label>Priority<select value={ticketForm.priority} onChange={e=>setTicketForm({...ticketForm,priority:e.target.value})}>{['Low','Medium','High','Critical'].map(x=><option>{x}</option>)}</select></label><label>Reported by<input required value={ticketForm.reported_by} onChange={e=>setTicketForm({...ticketForm,reported_by:e.target.value})}/></label><label className="wide">Description<textarea value={ticketForm.description} onChange={e=>setTicketForm({...ticketForm,description:e.target.value})}/></label><button className="primary">Create ticket</button></form></section><section className="panel"><div className="panel-head"><div><h2>All service tickets</h2><p>Update status as work progresses</p></div></div><TicketTable tickets={tickets} changeStatus={changeStatus}/></section></>}
      <footer>MediTrack portfolio project · Demo data only · Not for clinical decision-making</footer>
    </main>
  </div>;
}
function Stat({icon,label,value,tone}) {return <div className="stat"><div className={`stat-icon ${tone}`}>{icon}</div><div><span>{label}</span><strong>{value}</strong></div></div>}
function EquipmentTable({equipment}) {return <div className="table-wrap"><table><thead><tr><th>ASSET</th><th>DEVICE</th><th>LOCATION</th><th>STATUS</th></tr></thead><tbody>{equipment.map(x=><tr key={x.id}><td className="mono">{x.asset_tag}</td><td><b>{x.name}</b><small>{x.category}</small></td><td>{x.location}</td><td><span className={`pill ${x.status==='Operational'?'good':'bad'}`}>{x.status}</span></td></tr>)}{!equipment.length&&<tr><td colSpan="4" className="empty">No equipment yet. Add your first device.</td></tr>}</tbody></table></div>}
function TicketTable({tickets,changeStatus}) {return <div className="table-wrap"><table><thead><tr><th>REQUEST</th><th>PRIORITY</th><th>STATUS</th><th>UPDATE</th></tr></thead><tbody>{tickets.map(t=><tr key={t.id}><td><b>#{t.id} · {t.title}</b><small>Equipment ID: {t.equipment_id} · {t.reported_by}</small></td><td><span className={`pill ${t.priority==='Critical'||t.priority==='High'?'bad':'neutral'}`}>{t.priority}</span></td><td><span className="pill neutral">{t.status}</span></td><td><select value={t.status} onChange={e=>changeStatus(t.id,e.target.value)}>{['Open','Assigned','In Progress','Resolved'].map(s=><option>{s}</option>)}</select></td></tr>)}{!tickets.length&&<tr><td colSpan="4" className="empty">No service tickets found.</td></tr>}</tbody></table></div>}
