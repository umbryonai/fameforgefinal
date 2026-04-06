"use client";
import { useState, useEffect, useCallback, useRef } from "react";

// ══════════════════════════════════════════════════════════════════════════
// SUPABASE CONFIG
// Reemplaza estos valores con los de tu proyecto en supabase.com
// ══════════════════════════════════════════════════════════════════════════
const SUPABASE_URL = "https://TU_PROYECTO.supabase.co";
const SUPABASE_KEY = "TU_ANON_PUBLIC_KEY";

// ── Supabase mini-client (sin instalar librería) ──────────────────────────
const sb = {
  headers: { "Content-Type":"application/json", "apikey":SUPABASE_KEY, "Authorization":`Bearer ${SUPABASE_KEY}` },

  async signUp(email, password) {
    const r = await fetch(`${SUPABASE_URL}/auth/v1/signup`, { method:"POST", headers:this.headers, body:JSON.stringify({ email, password }) });
    return r.json();
  },
  async signIn(email, password) {
    const r = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, { method:"POST", headers:this.headers, body:JSON.stringify({ email, password }) });
    return r.json();
  },
  async signOut(token) {
    await fetch(`${SUPABASE_URL}/auth/v1/logout`, { method:"POST", headers:{...this.headers,"Authorization":`Bearer ${token}`} });
  },
  async getUser(token) {
    const r = await fetch(`${SUPABASE_URL}/auth/v1/user`, { headers:{...this.headers,"Authorization":`Bearer ${token}`} });
    return r.json();
  },

  // DB helpers
  async select(table, token, filter="") {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${filter}&select=*`, { headers:{...this.headers,"Authorization":`Bearer ${token}`} });
    return r.json();
  },
  async insert(table, token, body) {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, { method:"POST", headers:{...this.headers,"Authorization":`Bearer ${token}`,"Prefer":"return=representation"}, body:JSON.stringify(body) });
    return r.json();
  },
  async update(table, token, filter, body) {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${filter}`, { method:"PATCH", headers:{...this.headers,"Authorization":`Bearer ${token}`,"Prefer":"return=representation"}, body:JSON.stringify(body) });
    return r.json();
  },
  async delete(table, token, filter) {
    await fetch(`${SUPABASE_URL}/rest/v1/${table}?${filter}`, { method:"DELETE", headers:{...this.headers,"Authorization":`Bearer ${token}`} });
  },
};

// ══════════════════════════════════════════════════════════════════════════
// MARKET ITEMS (para favoritos)
// ══════════════════════════════════════════════════════════════════════════
const MARKET_ITEMS = [
  { id:"T4_SWORD",           name:"Broadsword",    tier:4, cat:"Swords"    },
  { id:"T5_SWORD",           name:"Broadsword",    tier:5, cat:"Swords"    },
  { id:"T6_SWORD",           name:"Broadsword",    tier:6, cat:"Swords"    },
  { id:"T4_2H_DAGGERPAIR",   name:"Dagger Pair",   tier:4, cat:"Daggers"   },
  { id:"T5_2H_DAGGERPAIR",   name:"Dagger Pair",   tier:5, cat:"Daggers"   },
  { id:"T4_MAIN_HOLYSTAFF",  name:"Holy Staff",    tier:4, cat:"Staves"    },
  { id:"T5_MAIN_HOLYSTAFF",  name:"Holy Staff",    tier:5, cat:"Staves"    },
  { id:"T4_MAIN_CURSEDSTAFF",name:"Cursed Staff",  tier:4, cat:"Staves"    },
  { id:"T5_MAIN_CURSEDSTAFF",name:"Cursed Staff",  tier:5, cat:"Staves"    },
  { id:"T4_HEAD_PLATE_SET1", name:"Knight Helmet", tier:4, cat:"Plate"     },
  { id:"T5_HEAD_PLATE_SET1", name:"Knight Helmet", tier:5, cat:"Plate"     },
  { id:"T4_ARMOR_PLATE_SET1",name:"Plate Armor",   tier:4, cat:"Plate"     },
  { id:"T4_BAG",             name:"Bag",           tier:4, cat:"Bags"      },
  { id:"T5_BAG",             name:"Bag",           tier:5, cat:"Bags"      },
  { id:"T4_PLANKS",          name:"Planks",        tier:4, cat:"Resources" },
  { id:"T5_PLANKS",          name:"Planks",        tier:5, cat:"Resources" },
  { id:"T4_METALBAR",        name:"Metal Bar",     tier:4, cat:"Resources" },
  { id:"T5_METALBAR",        name:"Metal Bar",     tier:5, cat:"Resources" },
  { id:"T4_CLOTH",           name:"Cloth",         tier:4, cat:"Resources" },
  { id:"T4_LEATHER",         name:"Leather",       tier:4, cat:"Resources" },
  { id:"CONSUMABLE_SANDWHICH_T5",name:"Beef Sandwich",tier:5,cat:"Food"   },
  { id:"T4_POTION_HEAL",     name:"Healing Potion",tier:4, cat:"Food"      },
];

const CITIES     = ["Caerleon","Bridgewatch","Fort Sterling","Lymhurst","Martlock","Thetford","Black Market"];
const TIER_C     = { 3:"#6b7280",4:"#3b82f6",5:"#22c55e",6:"#f59e0b",7:"#f97316",8:"#ef4444" };
const TIER_N     = { 3:"Journeyman",4:"Adept",5:"Expert",6:"Master",7:"Grandmaster",8:"Elder" };
const ROLE_C     = { Tank:"#3b82f6",Mage:"#8b5cf6",Healer:"#10b981",DPS:"#ef4444",Ganker:"#f59e0b",Support:"#22c55e" };

function fmt(n){ if(!n||n===0)return "—"; if(n>=1e9)return (n/1e9).toFixed(2)+"B"; if(n>=1e6)return (n/1e6).toFixed(2)+"M"; if(n>=1e3)return (n/1e3).toFixed(1)+"K"; return n.toLocaleString(); }
function fmtS(n){ return n&&n>0?fmt(n)+" 🪙":"—"; }
function timeAgo(ts){ const s=Math.floor((Date.now()-new Date(ts).getTime())/1000); if(s<60)return `${s}s`; if(s<3600)return `${Math.floor(s/60)}m`; if(s<86400)return `${Math.floor(s/3600)}h`; return `${Math.floor(s/86400)}d`; }

// ── DEMO MODE (cuando no hay Supabase conectado) ─────────────────────────
const DEMO = SUPABASE_URL.includes("TU_PROYECTO");

// ── PRO GATE COMPONENT ────────────────────────────────
function ProGate({ onUpgrade }) {
  return (
    <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",minHeight:320,textAlign:"center",padding:32}}>
      <div style={{width:64,height:64,borderRadius:16,background:"linear-gradient(135deg,rgba(201,168,76,.25),rgba(139,100,20,.3))",border:"1px solid rgba(201,168,76,.4)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:28,marginBottom:20,boxShadow:"0 0 30px rgba(201,168,76,.15)"}}>💎</div>
      <h2 style={{fontSize:22,color:"#c9a84c",marginBottom:10,fontFamily:"'Cinzel',serif"}}>Función Pro</h2>
      <p style={{fontSize:14,color:"rgba(255,255,255,.45)",lineHeight:1.7,maxWidth:360,marginBottom:28,fontFamily:"'Crimson Text',serif"}}>
        Esta función está disponible en el plan Pro. Por solo <strong style={{color:"#c9a84c"}}>$2/mes</strong> desbloqueas el tracker de fama, guild dashboard, historial de sesiones y más.
      </p>
      <div style={{display:"flex",flexDirection:"column",gap:8,width:"100%",maxWidth:300}}>
        <button onClick={onUpgrade} style={{padding:"13px",borderRadius:10,background:"linear-gradient(135deg,#c9a84c,#8b6914)",border:"1px solid rgba(201,168,76,.8)",color:"#0e0a06",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"monospace",letterSpacing:2,boxShadow:"0 4px 20px rgba(201,168,76,.4)",transition:"all .2s"}} onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-1px)";e.currentTarget.style.boxShadow="0 8px 28px rgba(201,168,76,.55)";}} onMouseLeave={e=>{e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.boxShadow="0 4px 20px rgba(201,168,76,.4)";}}>
          💳 SUSCRIBIRSE — $2/MES
        </button>
        <a href="/#precios" style={{padding:"10px",borderRadius:10,background:"rgba(255,255,255,.05)",border:"1px solid rgba(255,255,255,.1)",color:"rgba(255,255,255,.5)",fontSize:11,cursor:"pointer",fontFamily:"monospace",letterSpacing:1,textAlign:"center",textDecoration:"none",transition:"all .2s"}}>
          VER TODOS LOS PLANES
        </a>
      </div>
      <div style={{marginTop:16,display:"flex",gap:16,flexWrap:"wrap",justifyContent:"center"}}>
        {["✓ Cancela cuando quieras","✓ Pago seguro Stripe","✓ Soporte en español"].map(t=>(
          <span key={t} style={{fontSize:10,color:"rgba(255,255,255,.2)",fontFamily:"monospace"}}>{t}</span>
        ))}
      </div>
    </div>
  );
}

const DEMO_USER = { id:"demo-001", email:"demo@fameforge.online", user_metadata:{ albion_nick:"DarkReaper", server:"América" } };
const DEMO_GUILD = { id:"g-001", owner_id:"demo-001", name:"Shadow Legion", tag:"SL", description:"Guild de ZvZ competitivo servidor América. Top 5 ranking.", server:"América", members_count:142, kills:3847, deaths:1203, fame:"2.4B", rank:4 };
const DEMO_MEMBERS = [
  { id:"m-1",guild_id:"g-001",albion_nick:"DarkReaper",  role:"Tank",   ip:1420,kills:234,deaths:18, fame:"180M",online:true  },
  { id:"m-2",guild_id:"g-001",albion_nick:"SilverArrow", role:"Mage",   ip:1380,kills:198,deaths:31, fame:"142M",online:true  },
  { id:"m-3",guild_id:"g-001",albion_nick:"IronWolf",    role:"Healer", ip:1350,kills:87, deaths:12, fame:"98M", online:false },
  { id:"m-4",guild_id:"g-001",albion_nick:"NightBlade",  role:"DPS",    ip:1410,kills:312,deaths:44, fame:"210M",online:true  },
  { id:"m-5",guild_id:"g-001",albion_nick:"CrimsonBlade",role:"Ganker", ip:1440,kills:401,deaths:38, fame:"248M",online:false },
];
const DEMO_SESSIONS = [
  { id:"s-1",user_id:"demo-001",content:"T6 Dungeons",role:"Tank",fame_gained:8400000,silver_gained:920000,fame_per_hour:6200000,silver_per_hour:680000,kills:47,duration:4872,zone:"Merlyn's Rest",created_at:new Date(Date.now()-3600000).toISOString() },
  { id:"s-2",user_id:"demo-001",content:"HCE",        role:"Tank",fame_gained:15200000,silver_gained:450000,fame_per_hour:18200000,silver_per_hour:540000,kills:0,duration:3000,zone:"HCE Portal",created_at:new Date(Date.now()-86400000).toISOString() },
  { id:"s-3",user_id:"demo-001",content:"Roads",      role:"Tank",fame_gained:6100000,silver_gained:1840000,fame_per_hour:7320000,silver_per_hour:2208000,kills:12,duration:2990,zone:"Roads of Avalon",created_at:new Date(Date.now()-172800000).toISOString() },
];
const DEMO_FAVS = ["T5_SWORD","T5_MAIN_CURSEDSTAFF","T5_BAG","T4_PLANKS","T5_METALBAR"];

// ── UI PRIMITIVES ─────────────────────────────────────────────────────────
function Card({ children, style={} }){
  return <div style={{ background:"rgba(12,8,4,.88)",border:"1px solid rgba(201,168,76,.16)",borderRadius:14,backdropFilter:"blur(14px)",...style }}>{children}</div>;
}
function Lbl({ children, style={} }){
  return <div style={{ fontSize:9,color:"rgba(201,168,76,.5)",letterSpacing:3,fontFamily:"monospace",textTransform:"uppercase",...style }}>{children}</div>;
}
function Btn({ children, onClick, color="gold", style={}, disabled=false }){
  const base = color==="gold"
    ? { background:"linear-gradient(135deg,#c9a84c,#8b6914)",border:"1px solid rgba(201,168,76,.8)",color:"#0e0a06",boxShadow:"0 3px 14px rgba(201,168,76,.3)" }
    : color==="red"
    ? { background:"rgba(239,68,68,.15)",border:"1px solid rgba(239,68,68,.35)",color:"#fca5a5" }
    : { background:"rgba(255,255,255,.06)",border:"1px solid rgba(255,255,255,.14)",color:"rgba(255,255,255,.7)" };
  return <button onClick={onClick} disabled={disabled} style={{ padding:"8px 18px",borderRadius:8,fontSize:12,fontWeight:600,cursor:disabled?"default":"pointer",fontFamily:"monospace",letterSpacing:1,transition:"all .2s",opacity:disabled?.5:1,...base,...style }}>{children}</button>;
}
function Input({ label, ...props }){
  return <div style={{marginBottom:12}}>
    {label&&<div style={{fontSize:9,color:"rgba(255,255,255,.3)",fontFamily:"monospace",letterSpacing:2,marginBottom:5}}>{label.toUpperCase()}</div>}
    <input {...props} style={{ width:"100%",background:"rgba(255,255,255,.05)",border:"1px solid rgba(255,255,255,.12)",borderRadius:9,padding:"9px 12px",color:"#e8dcc8",fontSize:13,outline:"none",fontFamily:"inherit",boxSizing:"border-box",...(props.style||{}) }}/>
  </div>;
}
function ItemImg({ id, size=32 }){
  const [err,setErr]=useState(false);
  const [src,setSrc]=useState(`https://render.albiononline.com/v1/item/${id}.png`);
  const t=useRef(0);
  useEffect(()=>{setSrc(`https://render.albiononline.com/v1/item/${id}.png`);setErr(false);t.current=0;},[id]);
  function onErr(){t.current++;if(t.current===1)setSrc(`https://gameinfo.albiononline.com/api/gameinfo/items/${id}/icon`);else setErr(true);}
  const tc=TIER_C[parseInt(id.charAt(1))]||"#c9a84c";
  if(err)return <div style={{width:size,height:size,borderRadius:6,background:`${tc}18`,border:`1px solid ${tc}40`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:size*.38,flexShrink:0}}>⚙️</div>;
  return <img src={src} alt={id} width={size} height={size} onError={onErr} style={{borderRadius:6,objectFit:"contain",imageRendering:"pixelated",flexShrink:0,background:`${tc}10`}}/>;
}

// ══════════════════════════════════════════════════════════════════════════
// AUTH SCREEN
// ══════════════════════════════════════════════════════════════════════════
function AuthScreen({ onAuth }) {
  const [mode,     setMode]     = useState("login"); // login | register
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [nick,     setNick]     = useState("");
  const [server,   setServer]   = useState("América");
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState("");

  async function submit(e) {
    e.preventDefault();
    setLoading(true); setError("");
    try {
      if (DEMO) {
        // Demo mode — sin Supabase
        setTimeout(() => onAuth({ user:DEMO_USER, token:"demo-token" }), 800);
        return;
      }
      if (mode === "register") {
        const r = await sb.signUp(email, password);
        if (r.error) throw new Error(r.error.message);
        // Update profile
        await sb.update("profiles", r.access_token, `id=eq.${r.user.id}`, { albion_nick:nick, server });
        onAuth({ user:r.user, token:r.access_token });
      } else {
        const r = await sb.signIn(email, password);
        if (r.error) throw new Error(r.error.message);
        onAuth({ user:r.user, token:r.access_token });
      }
    } catch(err) {
      setError(err.message);
    }
    setLoading(false);
  }

  return (
    <div style={{ minHeight:"100vh",background:"#0e0a06",display:"flex",alignItems:"center",justifyContent:"center",padding:20,fontFamily:"Georgia,serif",color:"#e8dcc8",position:"relative",overflow:"hidden" }}>
      {/* Background */}
      <div style={{ position:"fixed",inset:0,background:"linear-gradient(135deg,#1c0e30 0%,#1a0f06 50%,#0e0a06 100%)",zIndex:0 }}/>
      <div style={{ position:"fixed",top:"20%",right:"10%",width:400,height:400,borderRadius:"50%",background:"radial-gradient(rgba(139,92,246,.1),transparent 70%)",zIndex:0,pointerEvents:"none" }}/>

      <div style={{ position:"relative",zIndex:1,width:"100%",maxWidth:420 }}>
        {/* Logo */}
        <div style={{ textAlign:"center",marginBottom:32 }}>
          <div style={{ display:"flex",alignItems:"center",justifyContent:"center",gap:10,marginBottom:8 }}>
            <div style={{ width:44,height:44,borderRadius:10,background:"linear-gradient(135deg,rgba(139,92,246,.5),rgba(100,55,0,.7))",border:"1px solid rgba(201,168,76,.45)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20 }}>⚔️</div>
            <span style={{ fontSize:24,fontWeight:700,color:"#c9a84c",fontFamily:"'Cinzel',serif",letterSpacing:".5px" }}>FameForge</span>
          </div>
          <p style={{ fontSize:13,color:"rgba(255,255,255,.35)",fontFamily:"monospace",letterSpacing:1 }}>DASHBOARD DE JUGADORES</p>
          {DEMO && <div style={{ marginTop:8,fontSize:10,color:"#f97316",fontFamily:"monospace",letterSpacing:1,background:"rgba(249,115,22,.1)",border:"1px solid rgba(249,115,22,.3)",borderRadius:6,padding:"4px 10px",display:"inline-block" }}>⚠ MODO DEMO — sin Supabase conectado</div>}
        </div>

        <Card style={{ padding:28 }}>
          {/* Tabs */}
          <div style={{ display:"flex",gap:4,marginBottom:24,background:"rgba(255,255,255,.04)",borderRadius:10,padding:4 }}>
            {["login","register"].map(m=>(
              <button key={m} onClick={()=>{setMode(m);setError("");}} style={{ flex:1,padding:"8px",borderRadius:7,border:"none",background:mode===m?"rgba(201,168,76,.2)":"transparent",color:mode===m?"#c9a84c":"rgba(255,255,255,.35)",fontSize:12,fontFamily:"monospace",letterSpacing:2,cursor:"pointer",transition:"all .2s",fontWeight:mode===m?700:400 }}>
                {m==="login"?"ENTRAR":"REGISTRARSE"}
              </button>
            ))}
          </div>

          <form onSubmit={submit}>
            <Input label="Email" type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="tu@email.com" required/>
            <Input label="Contraseña" type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••" required/>
            {mode==="register"&&<>
              <Input label="Nick en Albion" value={nick} onChange={e=>setNick(e.target.value)} placeholder="TuNickIngame" required/>
              <div style={{marginBottom:16}}>
                <div style={{fontSize:9,color:"rgba(255,255,255,.3)",fontFamily:"monospace",letterSpacing:2,marginBottom:5}}>SERVIDOR</div>
                <select value={server} onChange={e=>setServer(e.target.value)} style={{width:"100%",background:"rgba(15,10,5,.95)",border:"1px solid rgba(255,255,255,.12)",borderRadius:9,padding:"9px 12px",color:"#e8dcc8",fontSize:13,outline:"none",fontFamily:"inherit"}}>
                  <option>América</option><option>Europa</option><option>Asia</option>
                </select>
              </div>
            </>}
            {error&&<div style={{fontSize:11,color:"#ef4444",fontFamily:"monospace",marginBottom:12,background:"rgba(239,68,68,.08)",border:"1px solid rgba(239,68,68,.2)",borderRadius:7,padding:"8px 10px"}}>⚠ {error}</div>}
            <button type="submit" disabled={loading} style={{ width:"100%",padding:"12px",borderRadius:9,fontSize:14,fontWeight:700,background:"linear-gradient(135deg,#c9a84c,#8b6914)",border:"1px solid rgba(201,168,76,.8)",color:"#0e0a06",cursor:loading?"default":"pointer",fontFamily:"monospace",letterSpacing:2,transition:"all .2s",opacity:loading?.7:1,boxShadow:"0 4px 20px rgba(201,168,76,.35)" }}>
              {loading?"CARGANDO...":(mode==="login"?"⚔ ENTRAR":"🛡 CREAR CUENTA")}
            </button>
          </form>
        </Card>
        <p style={{ textAlign:"center",marginTop:16,fontSize:10,color:"rgba(255,255,255,.15)",fontFamily:"monospace" }}>admin@fameforge.online · Powered by Umbryon AI</p>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════
// DASHBOARD
// ══════════════════════════════════════════════════════════════════════════
function Dashboard({ session, onSignOut }) {
  const [tab,      setTab]      = useState("overview");
  const [isPro,    setIsPro]    = useState(DEMO); // En DEMO todo es Pro. Con Supabase real, leer del perfil.
  const [guild,    setGuild]    = useState(null);
  const [members,  setMembers]  = useState([]);
  const [sessions, setSessions] = useState([]);
  const [favs,     setFavs]     = useState([]);
  const [prices,   setPrices]   = useState({});
  const [loading,  setLoading]  = useState(true);
  const { user, token } = session;

  const nick   = user.user_metadata?.albion_nick || user.email?.split("@")[0] || "Aventurero";
  const server = user.user_metadata?.server || "América";

  // Load all data
  useEffect(() => {
    (async () => {
      setLoading(true);
      if (DEMO) {
        setGuild(DEMO_GUILD);
        setMembers(DEMO_MEMBERS);
        setSessions(DEMO_SESSIONS);
        setFavs(DEMO_FAVS);
      } else {
        try {
          const [g, s, f] = await Promise.all([
            sb.select("guilds",    token, `owner_id=eq.${user.id}`),
            sb.select("sessions",  token, `user_id=eq.${user.id}&order=created_at.desc&limit=20`),
            sb.select("favorites", token, `user_id=eq.${user.id}`),
          ]);
          if (g?.[0]) { setGuild(g[0]); const ms = await sb.select("guild_members",token,`guild_id=eq.${g[0].id}`); setMembers(ms||[]); }
          setSessions(s||[]);
          setFavs((f||[]).map(x=>x.item_id));
        } catch(e) { console.error(e); }
      }
      setLoading(false);
    })();
  }, [token, user.id]);

  // Fetch prices for favorites
  useEffect(() => {
    if (!favs.length) return;
    (async () => {
      try {
        const ids = favs.join(",");
        const r   = await fetch(`https://west.albion-online-data.com/api/v2/stats/prices/${ids}?locations=Caerleon&qualities=1`);
        const data= await r.json();
        const map = {};
        data.forEach(p => { if (!map[p.item_id]||p.sell_price_min<map[p.item_id]) map[p.item_id]=p.sell_price_min; });
        setPrices(map);
      } catch(e) {}
    })();
  }, [favs]);

  async function toggleFav(id) {
    const isFav = favs.includes(id);
    const next  = isFav ? favs.filter(f=>f!==id) : [...favs, id];
    setFavs(next);
    if (!DEMO) {
      if (isFav) await sb.delete("favorites", token, `user_id=eq.${user.id}&item_id=eq.${id}`);
      else await sb.insert("favorites", token, { user_id:user.id, item_id:id });
    }
  }

  const TABS = [
    { id:"overview", label:"Overview",  icon:"🏠" },
    { id:"guild",    label:"Mi Guild",  icon:"🏰" },
    { id:"sessions", label:"Sesiones",  icon:"⚡" },
    { id:"market",   label:"Mercado",   icon:"💰" },
    { id:"settings", label:"Perfil",    icon:"⚙️" },
  ];

  // Stats for overview
  const totalFame   = sessions.reduce((a,s)=>a+(s.fame_gained||0),0);
  const totalSilver = sessions.reduce((a,s)=>a+(s.silver_gained||0),0);
  const totalKills  = sessions.reduce((a,s)=>a+(s.kills||0),0);
  const bestFPH     = sessions.reduce((a,s)=>Math.max(a,s.fame_per_hour||0),0);

  return (
    <div style={{ minHeight:"100vh",background:"#0e0a06",color:"#e8dcc8",fontFamily:"Georgia,serif",overflowX:"hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=JetBrains+Mono:wght@300;400&display=swap');
        *,*::before,*::after{box-sizing:border-box}
        h1,h2,h3{font-family:'Cinzel',serif}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
        .fade{animation:fadeUp .3s ease-out}
        .tab-btn:hover{background:rgba(201,168,76,.1)!important;color:#c9a84c!important}
        .row-hover:hover{background:rgba(201,168,76,.04)!important}
        ::-webkit-scrollbar{width:4px;height:4px}::-webkit-scrollbar-thumb{background:rgba(201,168,76,.3);border-radius:2px}
        select option{background:#1a1204;color:#e8dcc8}
      `}</style>

      {/* TOP NAV */}
      <nav style={{ background:"rgba(12,8,4,.96)",borderBottom:"1px solid rgba(201,168,76,.16)",padding:"0 24px",height:56,display:"flex",alignItems:"center",justifyContent:"space-between",position:"sticky",top:0,zIndex:100,backdropFilter:"blur(16px)" }}>
        <div style={{ display:"flex",alignItems:"center",gap:12 }}>
          <div style={{ width:30,height:30,borderRadius:7,background:"linear-gradient(135deg,rgba(139,92,246,.5),rgba(100,55,0,.7))",border:"1px solid rgba(201,168,76,.4)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14 }}>⚔️</div>
          <span style={{ fontSize:16,fontWeight:700,color:"#c9a84c",fontFamily:"'Cinzel',serif" }}>FameForge</span>
          {DEMO&&<span style={{ fontSize:8,padding:"2px 7px",borderRadius:20,background:"rgba(249,115,22,.15)",border:"1px solid rgba(249,115,22,.3)",color:"#f97316",fontFamily:"monospace",letterSpacing:1 }}>DEMO</span>}
        </div>
        <div style={{ display:"flex",alignItems:"center",gap:12 }}>
          <div style={{ textAlign:"right" }}>
            <div style={{ fontSize:12,color:"#c9a84c",fontWeight:600 }}>{nick}</div>
            <div style={{ fontSize:9,color:"rgba(255,255,255,.25)",fontFamily:"monospace",letterSpacing:1 }}>{server}</div>
          </div>
          <div style={{ width:32,height:32,borderRadius:8,background:"linear-gradient(135deg,rgba(201,168,76,.25),rgba(139,100,20,.3))",border:"1px solid rgba(201,168,76,.3)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14 }}>👤</div>
          <button onClick={onSignOut} style={{ padding:"5px 12px",borderRadius:7,background:"rgba(239,68,68,.12)",border:"1px solid rgba(239,68,68,.25)",color:"#fca5a5",cursor:"pointer",fontSize:10,fontFamily:"monospace",letterSpacing:1,transition:"all .2s" }}>SALIR</button>
        </div>
      </nav>

      <div style={{ display:"flex",maxWidth:1200,margin:"0 auto",padding:"20px 16px",gap:16,alignItems:"flex-start" }}>

        {/* SIDEBAR */}
        <div style={{ width:180,flexShrink:0,display:"flex",flexDirection:"column",gap:4,position:"sticky",top:76 }}>
        {[
          { id:"overview", label:"Overview",  icon:"🏠", pro:false },
          { id:"guild",    label:"Mi Guild",  icon:"🏰", pro:true  },
          { id:"sessions", label:"Sesiones",  icon:"⚡", pro:true  },
          { id:"market",   label:"Mercado",   icon:"💰", pro:false },
          { id:"settings", label:"Perfil",    icon:"⚙️", pro:false },
        ].map(t=>(
          <button key={t.id} className="tab-btn" onClick={()=>setTab(t.id)} style={{ padding:"10px 14px",borderRadius:10,border:"none",background:tab===t.id?"rgba(201,168,76,.18)":"rgba(255,255,255,.03)",color:tab===t.id?"#c9a84c":"rgba(255,255,255,.45)",fontSize:12,fontFamily:"monospace",letterSpacing:1,cursor:"pointer",textAlign:"left",transition:"all .2s",display:"flex",alignItems:"center",gap:9,justifyContent:"space-between" }}>
            <span style={{display:"flex",alignItems:"center",gap:9}}><span>{t.icon}</span>{t.label.toUpperCase()}</span>
            {t.pro&&!isPro&&<span style={{fontSize:7,padding:"1px 5px",borderRadius:10,background:"rgba(201,168,76,.2)",border:"1px solid rgba(201,168,76,.4)",color:"#c9a84c",letterSpacing:.5}}>PRO</span>}
          </button>
        ))}
          <div style={{ marginTop:8,height:1,background:"rgba(255,255,255,.06)" }}/>
          <a href="/" style={{ padding:"10px 14px",borderRadius:10,background:"rgba(255,255,255,.03)",color:"rgba(255,255,255,.35)",fontSize:11,fontFamily:"monospace",letterSpacing:1,textDecoration:"none",display:"flex",alignItems:"center",gap:9,transition:"all .2s" }}>🌐 VOLVER AL INICIO</a>
          {!isPro&&<a href="https://buy.stripe.com/TU_LINK_AQUI" target="_blank" rel="noopener noreferrer" style={{ padding:"10px 14px",borderRadius:10,background:"rgba(201,168,76,.15)",border:"1px solid rgba(201,168,76,.35)",color:"#c9a84c",fontSize:11,fontFamily:"monospace",letterSpacing:1,textDecoration:"none",display:"flex",alignItems:"center",gap:9,transition:"all .2s",marginTop:4 }}>💎 SUBIR A PRO — $2/mes</a>}
        </div>

        {/* MAIN CONTENT */}
        <div style={{ flex:1,minWidth:0 }} className="fade" key={tab}>
          {loading ? (
            <div style={{ textAlign:"center",padding:60,color:"rgba(201,168,76,.4)",fontFamily:"monospace",letterSpacing:2 }}>
              <div style={{ fontSize:28,marginBottom:12,animation:"pulse 1.5s infinite" }}>⚔️</div>
              CARGANDO...
            </div>
          ) : (

            <>
            {/* ── OVERVIEW ── */}
            {tab==="overview"&&(
              <div style={{ display:"flex",flexDirection:"column",gap:14 }}>
                <div>
                  <h2 style={{ fontSize:22,color:"#c9a84c",marginBottom:4 }}>Bienvenido, {nick} ⚔️</h2>
                  <p style={{ fontSize:13,color:"rgba(255,255,255,.35)",fontFamily:"monospace" }}>Resumen de tu actividad en FameForge</p>
                </div>
                {/* Stats */}
                <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:10 }}>
                  {[
                    { icon:"🏆",label:"Fama Total",    value:fmt(totalFame),   color:"#c9a84c" },
                    { icon:"🪙",label:"Plata Total",   value:fmt(totalSilver), color:"#22c55e" },
                    { icon:"⚔️",label:"Kills Totales", value:totalKills,       color:"#ef4444" },
                    { icon:"📈",label:"Mejor F/Hora",  value:fmt(bestFPH),     color:"#a78bfa" },
                    { icon:"📋",label:"Sesiones",      value:sessions.length,  color:"#38bdf8" },
                    { icon:"⭐",label:"Favoritos",     value:favs.length,      color:"#f97316" },
                  ].map(s=>(
                    <Card key={s.label} style={{ padding:"14px 16px",textAlign:"center" }}>
                      <div style={{ fontSize:22,marginBottom:6 }}>{s.icon}</div>
                      <div style={{ fontSize:18,fontWeight:700,color:s.color,fontFamily:"'Cinzel',serif",lineHeight:1 }}>{s.value||"—"}</div>
                      <div style={{ fontSize:8,color:"rgba(255,255,255,.25)",fontFamily:"monospace",letterSpacing:2,marginTop:5 }}>{s.label.toUpperCase()}</div>
                    </Card>
                  ))}
                </div>
                {/* Recent sessions */}
                {sessions.length>0&&(
                  <Card style={{ padding:18 }}>
                    <Lbl style={{ marginBottom:12 }}>Últimas sesiones</Lbl>
                    {sessions.slice(0,3).map((s,i)=>(
                      <div key={i} className="row-hover" style={{ display:"flex",alignItems:"center",justifyContent:"space-between",padding:"10px 0",borderBottom:i<2?"1px solid rgba(255,255,255,.04)":"none",gap:10,flexWrap:"wrap",cursor:"default",transition:"background .15s" }}>
                        <div>
                          <div style={{ fontSize:13,color:"#e8dcc8",fontWeight:600 }}>{s.content}</div>
                          <div style={{ fontSize:10,color:"rgba(255,255,255,.3)",fontFamily:"monospace",marginTop:2 }}>{timeAgo(s.created_at)} · {s.zone||"—"}</div>
                        </div>
                        <div style={{ display:"flex",gap:16 }}>
                          <div style={{ textAlign:"right" }}><div style={{ fontSize:12,color:"#c9a84c",fontWeight:700 }}>{fmt(s.fame_gained)}</div><div style={{ fontSize:8,color:"rgba(255,255,255,.2)",fontFamily:"monospace" }}>FAMA</div></div>
                          <div style={{ textAlign:"right" }}><div style={{ fontSize:12,color:"#22c55e",fontWeight:700 }}>{fmt(s.silver_gained)}</div><div style={{ fontSize:8,color:"rgba(255,255,255,.2)",fontFamily:"monospace" }}>PLATA</div></div>
                          <div style={{ textAlign:"right" }}><div style={{ fontSize:12,color:"#a78bfa",fontWeight:700 }}>{fmt(s.fame_per_hour)}/h</div><div style={{ fontSize:8,color:"rgba(255,255,255,.2)",fontFamily:"monospace" }}>F/HORA</div></div>
                        </div>
                      </div>
                    ))}
                  </Card>
                )}
                {/* Guild preview */}
                {guild&&(
                  <Card style={{ padding:18,borderColor:"rgba(201,168,76,.25)" }}>
                    <Lbl style={{ marginBottom:10 }}>Mi Guild</Lbl>
                    <div style={{ display:"flex",alignItems:"center",gap:14 }}>
                      <div style={{ width:48,height:48,borderRadius:10,background:"linear-gradient(135deg,rgba(201,168,76,.25),rgba(139,100,20,.3))",border:"1px solid rgba(201,168,76,.35)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22 }}>🏰</div>
                      <div>
                        <div style={{ display:"flex",alignItems:"center",gap:8 }}>
                          <span style={{ fontSize:16,fontWeight:700,color:"#c9a84c",fontFamily:"'Cinzel',serif" }}>{guild.name}</span>
                          <span style={{ fontSize:9,padding:"1px 6px",borderRadius:4,background:"rgba(201,168,76,.12)",border:"1px solid rgba(201,168,76,.25)",color:"#c9a84c",fontFamily:"monospace" }}>[{guild.tag}]</span>
                        </div>
                        <div style={{ fontSize:11,color:"rgba(255,255,255,.35)",fontFamily:"monospace",marginTop:3 }}>{guild.server} · {guild.members_count} miembros · Rango #{guild.rank}</div>
                      </div>
                      <button onClick={()=>setTab("guild")} style={{ marginLeft:"auto",padding:"6px 14px",borderRadius:8,background:"rgba(201,168,76,.12)",border:"1px solid rgba(201,168,76,.3)",color:"#c9a84c",cursor:"pointer",fontSize:10,fontFamily:"monospace",letterSpacing:1 }}>VER →</button>
                    </div>
                  </Card>
                )}
              </div>
            )}

            {/* ── GUILD TAB ── */}
            {tab==="guild"&&(isPro?<GuildTab guild={guild} members={members} setGuild={setGuild} setMembers={setMembers} session={session}/>:<ProGate onUpgrade={()=>window.open("https://buy.stripe.com/TU_LINK_AQUI","_blank")}/>)}

            {/* ── SESSIONS TAB ── */}
            {tab==="sessions"&&(isPro?<SessionsTab sessions={sessions} setSessions={setSessions} session={session}/>:<ProGate onUpgrade={()=>window.open("https://buy.stripe.com/TU_LINK_AQUI","_blank")}/>)}

            {/* ── MARKET TAB ── */}
            {tab==="market"&&<MarketTab favs={favs} toggleFav={toggleFav} prices={prices} setPrices={setPrices}/>}

            {/* ── SETTINGS TAB ── */}
            {tab==="settings"&&<SettingsTab user={user} token={token} nick={nick} server={server}/>}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════
// GUILD TAB
// ══════════════════════════════════════════════════════════════════════════
function GuildTab({ guild, members, setGuild, setMembers, session }) {
  const [form,    setForm]    = useState({ name:"",tag:"",description:"",server:"América" });
  const [memForm, setMemForm] = useState({ nick:"",role:"DPS",ip:"" });
  const [loading, setLoading] = useState(false);
  const [editMode,setEditMode]= useState(false);
  const { user, token } = session;

  async function createGuild(e) {
    e.preventDefault(); setLoading(true);
    if (DEMO) { setGuild({...DEMO_GUILD,name:form.name||DEMO_GUILD.name,tag:form.tag||DEMO_GUILD.tag}); setLoading(false); return; }
    try {
      const g = await sb.insert("guilds", token, { owner_id:user.id, ...form, members_count:1, kills:0, deaths:0, fame:"0", rank:999 });
      setGuild(g[0]);
    } catch(e) { console.error(e); }
    setLoading(false);
  }

  async function addMember(e) {
    e.preventDefault(); if(!guild) return; setLoading(true);
    if (DEMO) { setMembers(p=>[...p,{id:Date.now(),guild_id:guild.id,albion_nick:memForm.nick,role:memForm.role,ip:parseInt(memForm.ip)||1300,kills:0,deaths:0,fame:"0M",online:false}]); setMemForm({nick:"",role:"DPS",ip:""}); setLoading(false); return; }
    try {
      const m = await sb.insert("guild_members", token, { guild_id:guild.id, albion_nick:memForm.nick, role:memForm.role, ip:parseInt(memForm.ip)||1300 });
      setMembers(p=>[...p,...m]);
      setMemForm({nick:"",role:"DPS",ip:""});
    } catch(e) { console.error(e); }
    setLoading(false);
  }

  async function removeMember(id) {
    setMembers(p=>p.filter(m=>m.id!==id));
    if (!DEMO) await sb.delete("guild_members", token, `id=eq.${id}`);
  }

  if (!guild) return (
    <div style={{ display:"flex",flexDirection:"column",gap:14 }}>
      <h2 style={{ fontSize:20,color:"#c9a84c" }}>Crear mi Guild</h2>
      <Card style={{ padding:22 }}>
        <form onSubmit={createGuild}>
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:10 }}>
            <Input label="Nombre de la Guild" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} placeholder="Shadow Legion" required/>
            <Input label="Tag [XXX]" value={form.tag} onChange={e=>setForm(f=>({...f,tag:e.target.value}))} placeholder="SL" required/>
          </div>
          <Input label="Descripción" value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} placeholder="Describe tu guild..."/>
          <div style={{ marginBottom:16 }}>
            <div style={{ fontSize:9,color:"rgba(255,255,255,.3)",fontFamily:"monospace",letterSpacing:2,marginBottom:5 }}>SERVIDOR</div>
            <select value={form.server} onChange={e=>setForm(f=>({...f,server:e.target.value}))} style={{ width:"100%",background:"rgba(15,10,5,.95)",border:"1px solid rgba(255,255,255,.12)",borderRadius:9,padding:"9px 12px",color:"#e8dcc8",fontSize:13,outline:"none",fontFamily:"inherit" }}>
              <option>América</option><option>Europa</option><option>Asia</option>
            </select>
          </div>
          <Btn color="gold" style={{ width:"100%",padding:12,fontSize:13,letterSpacing:2 }}>🏰 CREAR GUILD</Btn>
        </form>
      </Card>
    </div>
  );

  return (
    <div style={{ display:"flex",flexDirection:"column",gap:14 }}>
      {/* Guild header */}
      <Card style={{ padding:18,borderColor:"rgba(201,168,76,.25)" }}>
        <div style={{ display:"flex",alignItems:"flex-start",justifyContent:"space-between",flexWrap:"wrap",gap:12 }}>
          <div style={{ display:"flex",alignItems:"center",gap:14 }}>
            <div style={{ width:52,height:52,borderRadius:12,background:"linear-gradient(135deg,rgba(201,168,76,.25),rgba(139,100,20,.3))",border:"1px solid rgba(201,168,76,.4)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:24 }}>🏰</div>
            <div>
              <div style={{ display:"flex",alignItems:"center",gap:8,marginBottom:4 }}>
                <span style={{ fontSize:18,fontWeight:700,color:"#c9a84c",fontFamily:"'Cinzel',serif" }}>{guild.name}</span>
                <span style={{ fontSize:9,padding:"1px 6px",borderRadius:4,background:"rgba(201,168,76,.12)",border:"1px solid rgba(201,168,76,.25)",color:"#c9a84c",fontFamily:"monospace" }}>[{guild.tag}]</span>
              </div>
              <div style={{ fontSize:11,color:"rgba(255,255,255,.35)",fontFamily:"monospace" }}>{guild.server} · {guild.members_count} miembros · Rango #{guild.rank}</div>
              {guild.description&&<div style={{ fontSize:12,color:"rgba(255,255,255,.45)",marginTop:6,maxWidth:400 }}>{guild.description}</div>}
            </div>
          </div>
          <div style={{ display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8 }}>
            {[{l:"Kills",v:guild.kills?.toLocaleString()||"0",c:"#22c55e"},{l:"Muertes",v:guild.deaths?.toLocaleString()||"0",c:"#ef4444"},{l:"Fama",v:guild.fame||"0",c:"#c9a84c"},{l:"Rank",v:`#${guild.rank}`,c:"#a78bfa"}].map(s=>(
              <div key={s.l} style={{ textAlign:"center",background:"rgba(255,255,255,.03)",borderRadius:8,padding:"8px" }}>
                <div style={{ fontSize:14,fontWeight:700,color:s.c }}>{s.v}</div>
                <div style={{ fontSize:8,color:"rgba(255,255,255,.25)",fontFamily:"monospace",marginTop:2 }}>{s.l.toUpperCase()}</div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Add member form */}
      <Card style={{ padding:18 }}>
        <Lbl style={{ marginBottom:12 }}>Agregar Miembro</Lbl>
        <form onSubmit={addMember} style={{ display:"grid",gridTemplateColumns:"1fr 1fr 1fr auto",gap:10,alignItems:"flex-end" }}>
          <Input label="Nick de Albion" value={memForm.nick} onChange={e=>setMemForm(f=>({...f,nick:e.target.value}))} placeholder="NickIngame" required style={{ marginBottom:0 }}/>
          <div>
            <div style={{ fontSize:9,color:"rgba(255,255,255,.3)",fontFamily:"monospace",letterSpacing:2,marginBottom:5 }}>ROL</div>
            <select value={memForm.role} onChange={e=>setMemForm(f=>({...f,role:e.target.value}))} style={{ width:"100%",background:"rgba(15,10,5,.95)",border:"1px solid rgba(255,255,255,.12)",borderRadius:9,padding:"9px 12px",color:"#e8dcc8",fontSize:12,outline:"none",fontFamily:"inherit" }}>
              {Object.keys(ROLE_C).map(r=><option key={r}>{r}</option>)}
            </select>
          </div>
          <Input label="IP" value={memForm.ip} onChange={e=>setMemForm(f=>({...f,ip:e.target.value}))} placeholder="1350" type="number" style={{ marginBottom:0 }}/>
          <Btn color="gold" style={{ whiteSpace:"nowrap",marginBottom:0 }}>+ AGREGAR</Btn>
        </form>
      </Card>

      {/* Members table */}
      <Card>
        <div style={{ padding:"12px 18px",borderBottom:"1px solid rgba(201,168,76,.1)",display:"flex",justifyContent:"space-between",alignItems:"center" }}>
          <Lbl>{members.length} MIEMBROS</Lbl>
          <div style={{ display:"flex",alignItems:"center",gap:5 }}>
            <div style={{ width:5,height:5,borderRadius:"50%",background:"#22c55e",boxShadow:"0 0 5px #22c55e",animation:"pulse 2s infinite" }}/>
            <span style={{ fontSize:9,color:"rgba(255,255,255,.25)",fontFamily:"monospace" }}>{members.filter(m=>m.online).length} ONLINE</span>
          </div>
        </div>
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%",borderCollapse:"collapse" }}>
            <thead>
              <tr style={{ borderBottom:"1px solid rgba(255,255,255,.06)" }}>
                {["Jugador","Rol","IP","Kills","Deaths","KDA","Fama","Estado",""].map(h=>(
                  <th key={h} style={{ padding:"9px 12px",textAlign:"left",fontSize:8,color:"rgba(201,168,76,.4)",letterSpacing:2,fontFamily:"monospace",whiteSpace:"nowrap" }}>{h.toUpperCase()}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {members.map((m,i)=>(
                <tr key={i} className="row-hover" style={{ borderBottom:"1px solid rgba(255,255,255,.03)",transition:"background .12s",cursor:"default" }}>
                  <td style={{ padding:"10px 12px",fontSize:13,color:"#e8dcc8",fontWeight:600 }}>{m.albion_nick}</td>
                  <td style={{ padding:"10px 12px" }}><span style={{ fontSize:9,padding:"2px 7px",borderRadius:20,background:`${ROLE_C[m.role]||"#888"}20`,border:`1px solid ${ROLE_C[m.role]||"#888"}40`,color:ROLE_C[m.role]||"#888",fontFamily:"monospace",letterSpacing:1 }}>{m.role}</span></td>
                  <td style={{ padding:"10px 12px",color:"#38bdf8",fontFamily:"monospace",fontSize:12 }}>{(m.ip||0).toLocaleString()}</td>
                  <td style={{ padding:"10px 12px",color:"#22c55e",fontFamily:"monospace",fontSize:12,fontWeight:600 }}>{m.kills||0}</td>
                  <td style={{ padding:"10px 12px",color:"#ef4444",fontFamily:"monospace",fontSize:12 }}>{m.deaths||0}</td>
                  <td style={{ padding:"10px 12px",color:"#c9a84c",fontFamily:"monospace",fontSize:12 }}>{((m.kills||0)/Math.max(m.deaths||1,1)).toFixed(1)}</td>
                  <td style={{ padding:"10px 12px",color:"#a78bfa",fontFamily:"monospace",fontSize:11 }}>{m.fame||"0M"}</td>
                  <td style={{ padding:"10px 12px" }}>
                    <div style={{ display:"flex",alignItems:"center",gap:5 }}>
                      <div style={{ width:5,height:5,borderRadius:"50%",background:m.online?"#22c55e":"rgba(255,255,255,.15)",boxShadow:m.online?"0 0 5px #22c55e":"none" }}/>
                      <span style={{ fontSize:9,color:m.online?"#22c55e":"rgba(255,255,255,.25)",fontFamily:"monospace" }}>{m.online?"Online":"Offline"}</span>
                    </div>
                  </td>
                  <td style={{ padding:"10px 12px" }}>
                    <button onClick={()=>removeMember(m.id)} style={{ fontSize:9,padding:"2px 8px",borderRadius:6,background:"rgba(239,68,68,.1)",border:"1px solid rgba(239,68,68,.2)",color:"#fca5a5",cursor:"pointer",fontFamily:"monospace" }}>✕</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════
// SESSIONS TAB
// ══════════════════════════════════════════════════════════════════════════
function SessionsTab({ sessions, setSessions, session }) {
  const [form,    setForm]    = useState({ content:"T5 Dungeons",role:"DPS",zone:"",fame_start:"",fame_end:"",silver_start:"",silver_end:"",kills:"" });
  const [loading, setLoading] = useState(false);
  const { user, token } = session;

  const CONTENTS = ["T4 Dungeons","T5 Dungeons","T6 Dungeons","T7 Dungeons","T8 Dungeons","HCE","Roads","Avalonian","Gathering","Crafting"];

  async function addSession(e) {
    e.preventDefault(); setLoading(true);
    const fameG   = (parseInt(form.fame_end)||0)  - (parseInt(form.fame_start)||0);
    const silverG = (parseInt(form.silver_end)||0) - (parseInt(form.silver_start)||0);
    const newS = { user_id:user.id, content:form.content, role:form.role, zone:form.zone, fame_gained:fameG, silver_gained:silverG, kills:parseInt(form.kills)||0, fame_per_hour:Math.round(fameG*2), silver_per_hour:Math.round(silverG*2), duration:1800, created_at:new Date().toISOString() };
    if (DEMO) { setSessions(p=>[{id:Date.now(),...newS},...p]); setForm(f=>({...f,fame_start:"",fame_end:"",silver_start:"",silver_end:"",kills:"",zone:""})); setLoading(false); return; }
    try { const r=await sb.insert("sessions",token,newS); setSessions(p=>[...r,...p]); } catch(e){}
    setLoading(false);
  }

  async function deleteSession(id) {
    setSessions(p=>p.filter(s=>s.id!==id));
    if (!DEMO) await sb.delete("sessions",token,`id=eq.${id}`);
  }

  const totalFame   = sessions.reduce((a,s)=>a+(s.fame_gained||0),0);
  const totalSilver = sessions.reduce((a,s)=>a+(s.silver_gained||0),0);

  return (
    <div style={{ display:"flex",flexDirection:"column",gap:14 }}>
      <h2 style={{ fontSize:20,color:"#c9a84c" }}>Sesiones de Farmeo</h2>

      {/* Summary */}
      <div style={{ display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10 }}>
        {[{icon:"📈",label:"Fama Total",value:fmt(totalFame),color:"#c9a84c"},{icon:"🪙",label:"Plata Total",value:fmt(totalSilver),color:"#22c55e"},{icon:"📋",label:"Sesiones",value:sessions.length,color:"#a78bfa"}].map(s=>(
          <Card key={s.label} style={{ padding:"14px",textAlign:"center" }}>
            <div style={{ fontSize:20,marginBottom:5 }}>{s.icon}</div>
            <div style={{ fontSize:16,fontWeight:700,color:s.color }}>{s.value}</div>
            <div style={{ fontSize:8,color:"rgba(255,255,255,.25)",fontFamily:"monospace",letterSpacing:2,marginTop:4 }}>{s.label.toUpperCase()}</div>
          </Card>
        ))}
      </div>

      {/* Add session form */}
      <Card style={{ padding:18 }}>
        <Lbl style={{ marginBottom:14 }}>Registrar Nueva Sesión</Lbl>
        <form onSubmit={addSession}>
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:10 }}>
            <div>
              <div style={{ fontSize:9,color:"rgba(255,255,255,.3)",fontFamily:"monospace",letterSpacing:2,marginBottom:5 }}>CONTENIDO</div>
              <select value={form.content} onChange={e=>setForm(f=>({...f,content:e.target.value}))} style={{ width:"100%",background:"rgba(15,10,5,.95)",border:"1px solid rgba(255,255,255,.12)",borderRadius:9,padding:"9px 12px",color:"#e8dcc8",fontSize:12,outline:"none",fontFamily:"inherit" }}>
                {CONTENTS.map(c=><option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <div style={{ fontSize:9,color:"rgba(255,255,255,.3)",fontFamily:"monospace",letterSpacing:2,marginBottom:5 }}>ROL</div>
              <select value={form.role} onChange={e=>setForm(f=>({...f,role:e.target.value}))} style={{ width:"100%",background:"rgba(15,10,5,.95)",border:"1px solid rgba(255,255,255,.12)",borderRadius:9,padding:"9px 12px",color:"#e8dcc8",fontSize:12,outline:"none",fontFamily:"inherit" }}>
                {Object.keys(ROLE_C).map(r=><option key={r}>{r}</option>)}
              </select>
            </div>
          </div>
          <Input label="Zona" value={form.zone} onChange={e=>setForm(f=>({...f,zone:e.target.value}))} placeholder="Ej: Merlyn's Rest"/>
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr 1fr",gap:8 }}>
            <Input label="Fama inicio"  value={form.fame_start}   onChange={e=>setForm(f=>({...f,fame_start:e.target.value}))}   placeholder="0" type="number" style={{marginBottom:0}}/>
            <Input label="Fama final"   value={form.fame_end}     onChange={e=>setForm(f=>({...f,fame_end:e.target.value}))}     placeholder="0" type="number" style={{marginBottom:0}}/>
            <Input label="Plata inicio" value={form.silver_start} onChange={e=>setForm(f=>({...f,silver_start:e.target.value}))} placeholder="0" type="number" style={{marginBottom:0}}/>
            <Input label="Plata final"  value={form.silver_end}   onChange={e=>setForm(f=>({...f,silver_end:e.target.value}))}   placeholder="0" type="number" style={{marginBottom:0}}/>
            <Input label="Kills"        value={form.kills}        onChange={e=>setForm(f=>({...f,kills:e.target.value}))}        placeholder="0" type="number" style={{marginBottom:0}}/>
          </div>
          <button type="submit" disabled={loading} style={{ marginTop:12,width:"100%",padding:10,borderRadius:9,fontSize:12,fontWeight:700,background:"linear-gradient(135deg,#c9a84c,#8b6914)",border:"1px solid rgba(201,168,76,.8)",color:"#0e0a06",cursor:"pointer",fontFamily:"monospace",letterSpacing:2,transition:"all .2s",opacity:loading?.7:1 }}>
            {loading?"GUARDANDO...":"⚡ GUARDAR SESIÓN"}
          </button>
        </form>
      </Card>

      {/* Sessions list */}
      {sessions.length>0&&(
        <Card>
          <div style={{ padding:"12px 18px",borderBottom:"1px solid rgba(201,168,76,.1)" }}><Lbl>{sessions.length} SESIONES REGISTRADAS</Lbl></div>
          {sessions.map((s,i)=>(
            <div key={i} className="row-hover" style={{ padding:"13px 18px",borderBottom:i<sessions.length-1?"1px solid rgba(255,255,255,.04)":"none",display:"flex",alignItems:"center",justifyContent:"space-between",gap:10,flexWrap:"wrap",transition:"background .12s",cursor:"default" }}>
              <div>
                <div style={{ fontSize:13,color:"#e8dcc8",fontWeight:600 }}>{s.content} <span style={{ fontSize:9,color:ROLE_C[s.role]||"#888",fontFamily:"monospace",letterSpacing:1 }}>{s.role}</span></div>
                <div style={{ fontSize:10,color:"rgba(255,255,255,.25)",fontFamily:"monospace",marginTop:2 }}>{timeAgo(s.created_at)} · {s.zone||"Sin zona"} · {s.kills||0} kills</div>
              </div>
              <div style={{ display:"flex",gap:14,alignItems:"center" }}>
                <div style={{ textAlign:"right" }}><div style={{ fontSize:12,color:"#c9a84c",fontWeight:700 }}>{fmt(s.fame_gained)}</div><div style={{ fontSize:7,color:"rgba(255,255,255,.2)",fontFamily:"monospace" }}>FAMA</div></div>
                <div style={{ textAlign:"right" }}><div style={{ fontSize:12,color:"#22c55e",fontWeight:700 }}>{fmt(s.silver_gained)}</div><div style={{ fontSize:7,color:"rgba(255,255,255,.2)",fontFamily:"monospace" }}>PLATA</div></div>
                <div style={{ textAlign:"right" }}><div style={{ fontSize:12,color:"#a78bfa",fontWeight:700 }}>{fmt(s.fame_per_hour)}/h</div><div style={{ fontSize:7,color:"rgba(255,255,255,.2)",fontFamily:"monospace" }}>F/HORA</div></div>
                <button onClick={()=>deleteSession(s.id)} style={{ fontSize:9,padding:"3px 8px",borderRadius:6,background:"rgba(239,68,68,.1)",border:"1px solid rgba(239,68,68,.2)",color:"#fca5a5",cursor:"pointer",fontFamily:"monospace" }}>✕</button>
              </div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════
// MARKET TAB — Favoritos con precios reales
// ══════════════════════════════════════════════════════════════════════════
function MarketTab({ favs, toggleFav, prices, setPrices }) {
  const [search,    setSearch]    = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [selCities, setSelCities] = useState(["Caerleon","Bridgewatch"]);
  const [livePrices,setLivePrices]= useState({});
  const [loading,   setLoading]   = useState(false);
  const [selItem,   setSelItem]   = useState(null);
  const [detail,    setDetail]    = useState([]);

  const CATS = ["All",...new Set(MARKET_ITEMS.map(i=>i.cat))];

  const filtered = MARKET_ITEMS.filter(i=>
    (catFilter==="All"||i.cat===catFilter) &&
    (i.name.toLowerCase().includes(search.toLowerCase())||i.id.toLowerCase().includes(search.toLowerCase()))
  );

  async function fetchFavPrices() {
    if (!favs.length||!selCities.length) return;
    setLoading(true);
    try {
      const r    = await fetch(`https://west.albion-online-data.com/api/v2/stats/prices/${favs.join(",")}?locations=${encodeURIComponent(selCities.join(","))}&qualities=1`);
      const data = await r.json();
      const map  = {};
      data.forEach(p => { if (!map[p.item_id]||p.sell_price_min<(map[p.item_id]||Infinity)) map[p.item_id]=p; });
      setLivePrices(map);
    } catch(e) {}
    setLoading(false);
  }

  async function fetchItemDetail(item) {
    setSelItem(item);
    try {
      const r    = await fetch(`https://west.albion-online-data.com/api/v2/stats/prices/${item.id}?locations=${CITIES.join(",")}&qualities=1`);
      const data = await r.json();
      setDetail(data.filter(p=>p.sell_price_min>0||p.buy_price_max>0));
    } catch(e) { setDetail([]); }
  }

  useEffect(() => { if(favs.length) fetchFavPrices(); },[favs,selCities]);

  return (
    <div style={{ display:"flex",flexDirection:"column",gap:14 }}>
      <h2 style={{ fontSize:20,color:"#c9a84c" }}>Mercado Personalizado</h2>

      {/* Favorites bar */}
      {favs.length>0&&(
        <Card style={{ padding:16 }}>
          <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12,flexWrap:"wrap",gap:8 }}>
            <Lbl>{favs.length} ÍTEMS FAVORITOS</Lbl>
            <div style={{ display:"flex",gap:5,flexWrap:"wrap" }}>
              {selCities.map(c=><button key={c} onClick={()=>setSelCities(p=>p.filter(x=>x!==c))} style={{ fontSize:9,padding:"2px 8px",borderRadius:20,background:"rgba(201,168,76,.14)",border:"1px solid rgba(201,168,76,.3)",color:"#c9a84c",cursor:"pointer",fontFamily:"monospace" }}>{c} ✕</button>)}
              <select onChange={e=>{if(e.target.value&&!selCities.includes(e.target.value))setSelCities(p=>[...p,e.target.value]);e.target.value="";}} style={{ fontSize:9,padding:"2px 8px",borderRadius:20,background:"rgba(255,255,255,.05)",border:"1px solid rgba(255,255,255,.12)",color:"rgba(255,255,255,.5)",fontFamily:"monospace",cursor:"pointer",outline:"none" }}>
                <option value="">+ Ciudad</option>
                {CITIES.filter(c=>!selCities.includes(c)).map(c=><option key={c} value={c}>{c}</option>)}
              </select>
              <button onClick={fetchFavPrices} style={{ fontSize:9,padding:"2px 10px",borderRadius:20,background:"rgba(201,168,76,.16)",border:"1px solid rgba(201,168,76,.3)",color:"#c9a84c",cursor:"pointer",fontFamily:"monospace",letterSpacing:1 }}>{loading?"...":"↻"}</button>
            </div>
          </div>
          <div style={{ display:"flex",flexWrap:"wrap",gap:8 }}>
            {favs.map(id=>{
              const item = MARKET_ITEMS.find(i=>i.id===id);
              const p    = livePrices[id];
              const tc   = TIER_C[item?.tier||4]||"#c9a84c";
              return <div key={id} onClick={()=>item&&fetchItemDetail(item)} style={{ background:"rgba(255,255,255,.04)",border:`1px solid ${tc}30`,borderRadius:10,padding:"10px 12px",cursor:"pointer",display:"flex",alignItems:"center",gap:8,transition:"all .18s",minWidth:150 }}
                onMouseEnter={e=>{e.currentTarget.style.borderColor=`${tc}60`;e.currentTarget.style.background="rgba(255,255,255,.07)";}}
                onMouseLeave={e=>{e.currentTarget.style.borderColor=`${tc}30`;e.currentTarget.style.background="rgba(255,255,255,.04)";}}>
                <ItemImg id={id} size={32}/>
                <div style={{ flex:1,minWidth:0 }}>
                  <div style={{ fontSize:11,color:"#e8dcc8",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{TIER_N[item?.tier||4]?.slice(0,3)}'s {item?.name}</div>
                  <div style={{ fontSize:10,color:"#22c55e",fontFamily:"monospace",marginTop:2 }}>{p?fmtS(p.sell_price_min):"—"}</div>
                </div>
                <button onClick={e=>{e.stopPropagation();toggleFav(id);}} style={{ fontSize:12,background:"none",border:"none",cursor:"pointer",color:"#f59e0b",flexShrink:0 }}>⭐</button>
              </div>;
            })}
          </div>
        </Card>
      )}

      {/* Item detail modal */}
      {selItem&&detail.length>0&&(
        <Card style={{ padding:16,borderColor:`${TIER_C[selItem.tier]||"#c9a84c"}40` }}>
          <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12 }}>
            <div style={{ display:"flex",alignItems:"center",gap:10 }}>
              <ItemImg id={selItem.id} size={40}/>
              <div>
                <div style={{ fontSize:14,fontWeight:700,color:"#c9a84c",fontFamily:"'Cinzel',serif" }}>{TIER_N[selItem.tier]}'s {selItem.name}</div>
                <div style={{ fontSize:9,color:"rgba(255,255,255,.25)",fontFamily:"monospace",marginTop:1 }}>Todas las ciudades</div>
              </div>
            </div>
            <button onClick={()=>{setSelItem(null);setDetail([]);}} style={{ fontSize:13,background:"none",border:"none",cursor:"pointer",color:"rgba(255,255,255,.3)" }}>✕</button>
          </div>
          <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(160px,1fr))",gap:6 }}>
            {detail.sort((a,b)=>a.sell_price_min-b.sell_price_min).map((p,i)=>(
              <div key={i} style={{ background:"rgba(255,255,255,.03)",border:"1px solid rgba(255,255,255,.07)",borderRadius:8,padding:"10px 12px" }}>
                <div style={{ fontSize:12,fontWeight:600,color:"#e8dcc8",marginBottom:5 }}>{p.city}</div>
                <div style={{ fontSize:11,color:"#22c55e",fontFamily:"monospace" }}>{fmtS(p.sell_price_min)}</div>
                <div style={{ fontSize:10,color:"#f97316",fontFamily:"monospace",marginTop:2 }}>{fmtS(p.buy_price_max)}</div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Item browser */}
      <Card style={{ padding:16 }}>
        <Lbl style={{ marginBottom:10 }}>Explorar Ítems</Lbl>
        <div style={{ display:"flex",gap:8,marginBottom:10,flexWrap:"wrap" }}>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="🔍 Buscar ítem..." style={{ flex:1,minWidth:180,background:"rgba(255,255,255,.05)",border:"1px solid rgba(255,255,255,.1)",borderRadius:8,padding:"7px 10px",color:"#e8dcc8",fontSize:12,outline:"none",fontFamily:"inherit" }}/>
          {CATS.map(c=><button key={c} onClick={()=>setCatFilter(c)} style={{ padding:"4px 10px",borderRadius:20,cursor:"pointer",fontSize:9,fontFamily:"monospace",letterSpacing:.5,background:catFilter===c?"rgba(201,168,76,.2)":"rgba(255,255,255,.04)",border:`1px solid ${catFilter===c?"rgba(201,168,76,.45)":"rgba(255,255,255,.08)"}`,color:catFilter===c?"#c9a84c":"rgba(255,255,255,.3)",transition:"all .15s" }}>{c}</button>)}
        </div>
        <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(180px,1fr))",gap:6,maxHeight:380,overflowY:"auto" }}>
          {filtered.map(item=>{
            const isFav=favs.includes(item.id);
            const tc=TIER_C[item.tier]||"#c9a84c";
            return <div key={item.id} style={{ background:"rgba(255,255,255,.03)",border:`1px solid ${isFav?tc+"50":"rgba(255,255,255,.06)"}`,borderRadius:9,padding:"9px 10px",display:"flex",alignItems:"center",gap:8,cursor:"pointer",transition:"all .15s" }}
              onMouseEnter={e=>e.currentTarget.style.background="rgba(255,255,255,.06)"}
              onMouseLeave={e=>e.currentTarget.style.background="rgba(255,255,255,.03)"}>
              <ItemImg id={item.id} size={30}/>
              <div style={{ flex:1,minWidth:0 }}>
                <div style={{ fontSize:10,color:"#e8dcc8",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{TIER_N[item.tier]?.slice(0,3)}'s {item.name}</div>
                <span style={{ fontSize:7,padding:"1px 4px",borderRadius:3,background:`${tc}20`,border:`1px solid ${tc}40`,color:tc,fontFamily:"monospace" }}>T{item.tier}</span>
              </div>
              <button onClick={()=>toggleFav(item.id)} style={{ fontSize:13,background:"none",border:"none",cursor:"pointer",color:isFav?"#f59e0b":"rgba(255,255,255,.2)",flexShrink:0,transition:"color .15s" }}>{isFav?"⭐":"☆"}</button>
            </div>;
          })}
        </div>
      </Card>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════
// SETTINGS TAB
// ══════════════════════════════════════════════════════════════════════════
function SettingsTab({ user, token, nick, server }) {
  const [newNick,   setNewNick]   = useState(nick);
  const [newServer, setNewServer] = useState(server);
  const [saved,     setSaved]     = useState(false);
  const [loading,   setLoading]   = useState(false);

  async function save(e) {
    e.preventDefault(); setLoading(true);
    if (!DEMO) {
      try { await sb.update("profiles",token,`id=eq.${user.id}`,{albion_nick:newNick,server:newServer}); } catch(e){}
    }
    setLoading(false); setSaved(true); setTimeout(()=>setSaved(false),2000);
  }

  return (
    <div style={{ display:"flex",flexDirection:"column",gap:14,maxWidth:500 }}>
      <h2 style={{ fontSize:20,color:"#c9a84c" }}>Mi Perfil</h2>
      <Card style={{ padding:22 }}>
        <Lbl style={{ marginBottom:14 }}>Información del Jugador</Lbl>
        <form onSubmit={save}>
          <div style={{ marginBottom:12,padding:12,background:"rgba(255,255,255,.03)",borderRadius:8,fontSize:11,color:"rgba(255,255,255,.35)",fontFamily:"monospace" }}>
            <div>📧 {user.email}</div>
            <div style={{ marginTop:4 }}>🆔 {user.id?.slice(0,20)}...</div>
          </div>
          <Input label="Nick en Albion" value={newNick} onChange={e=>setNewNick(e.target.value)} placeholder="TuNickIngame"/>
          <div style={{ marginBottom:16 }}>
            <div style={{ fontSize:9,color:"rgba(255,255,255,.3)",fontFamily:"monospace",letterSpacing:2,marginBottom:5 }}>SERVIDOR</div>
            <select value={newServer} onChange={e=>setNewServer(e.target.value)} style={{ width:"100%",background:"rgba(15,10,5,.95)",border:"1px solid rgba(255,255,255,.12)",borderRadius:9,padding:"9px 12px",color:"#e8dcc8",fontSize:13,outline:"none",fontFamily:"inherit" }}>
              <option>América</option><option>Europa</option><option>Asia</option>
            </select>
          </div>
          <button type="submit" disabled={loading} style={{ width:"100%",padding:10,borderRadius:9,fontSize:12,fontWeight:700,background:saved?"rgba(34,197,94,.2)":"linear-gradient(135deg,#c9a84c,#8b6914)",border:`1px solid ${saved?"rgba(34,197,94,.4)":"rgba(201,168,76,.8)"}`,color:saved?"#86efac":"#0e0a06",cursor:"pointer",fontFamily:"monospace",letterSpacing:2,transition:"all .3s" }}>
            {loading?"GUARDANDO...":saved?"✓ GUARDADO":"GUARDAR CAMBIOS"}
          </button>
        </form>
      </Card>
      <Card style={{ padding:18 }}>
        <Lbl style={{ marginBottom:12 }}>Conectar Tracker</Lbl>
        <div style={{ background:"rgba(0,0,0,.4)",borderRadius:8,padding:"12px 14px",fontFamily:"monospace",fontSize:11,lineHeight:2,border:"1px solid rgba(255,255,255,.06)" }}>
          <div style={{ color:"rgba(139,92,246,.8)" }}># Ejecutar con tu nick para conectar</div>
          <div style={{ color:"rgba(201,168,76,.85)" }}>python albionforge.py --user {newNick||"TuNick"}</div>
        </div>
        <p style={{ fontSize:11,color:"rgba(255,255,255,.3)",marginTop:8,lineHeight:1.6,fontFamily:"monospace" }}>El tracker leerá tus logs automáticamente y sincronizará las sesiones con tu dashboard.</p>
      </Card>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════
// ROOT
// ══════════════════════════════════════════════════════════════════════════
export default function App() {
  const [session, setSession] = useState(null);

  // Restore session from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem("ff_session");
      if (saved) setSession(JSON.parse(saved));
    } catch(e) {}
  }, []);

  function handleAuth(s) {
    setSession(s);
    try { localStorage.setItem("ff_session", JSON.stringify(s)); } catch(e) {}
  }

  function handleSignOut() {
    if (!DEMO && session?.token) sb.signOut(session.token).catch(()=>{});
    setSession(null);
    try { localStorage.removeItem("ff_session"); } catch(e) {}
  }

  if (!session) return <AuthScreen onAuth={handleAuth}/>;
  return <Dashboard session={session} onSignOut={handleSignOut}/>;
}
