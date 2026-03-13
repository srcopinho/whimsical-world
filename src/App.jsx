import { useState, useEffect, useRef } from "react";

// ─── Google Fonts ────────────────────────────────────────────────────────────
const fontLink = document.createElement("link");
fontLink.rel = "stylesheet";
fontLink.href = "https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400;1,700&family=DM+Sans:wght@300;400;500;600&display=swap";
document.head.appendChild(fontLink);

// ─── Constants ───────────────────────────────────────────────────────────────
const LANGUAGES = ["English","Mandarin","Hindi","Spanish","French","Arabic","Bengali","Portuguese","Russian","Urdu"];
const PALETTE   = ["#e8876a","#f4a261","#2a9d8f","#e9c46a","#6a4c93","#e76f51","#457b9d","#2d6a4f","#c77dff","#f72585"];
const EMOJIS    = ["🌸","🌊","🏔","🌿","🎵","🌅","🏮","🍊","🌺","✨","🌙","🎨","🌾","🦋","🎭","🫂","🍵","🪷","🌻","🎋"];

const SAMPLE_POSTS = [
  {
    id:"s1", location:"Kyoto, Japan", author:"Yuki T.",
    text:"Every morning the temple bells ring and the whole neighborhood pauses. Even strangers smile at each other for that one minute.",
    emoji:"🌸", color:"#e8876a", timestamp: Date.now()-86400000*3,
    image:"https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=600&q=80"
  },
  {
    id:"s2", location:"Lagos, Nigeria", author:"Chidi O.",
    text:"Sunday jollof rice, the whole family crammed into one kitchen, someone always dancing. That smell is home to a billion people.",
    emoji:"🌍", color:"#f4a261", timestamp: Date.now()-86400000*5, image:null
  },
  {
    id:"s3", location:"Porto, Portugal", author:"Ana M.",
    text:"The trams go up impossible hills and the azulejo tiles tell a thousand stories. There is always someone with a guitar somewhere.",
    emoji:"🎵", color:"#2a9d8f", timestamp: Date.now()-86400000*2,
    image:"https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=600&q=80"
  },
  {
    id:"s4", location:"Medellín, Colombia", author:"Valentina R.",
    text:"We built cable cars to the hilltop communities. Now the view belongs to everyone, not just those who could afford to live below.",
    emoji:"🚡", color:"#e9c46a", timestamp: Date.now()-86400000*7, image:null
  },
  {
    id:"s5", location:"Chiang Mai, Thailand", author:"Priya S.",
    text:"During Yi Peng the whole sky fills with lanterns. A thousand strangers make a wish together. You feel part of something ancient.",
    emoji:"🏮", color:"#e76f51", timestamp: Date.now()-86400000*10,
    image:"https://images.unsplash.com/photo-1528605248644-14dd04022da1?w=600&q=80"
  },
  {
    id:"s6", location:"Tbilisi, Georgia", author:"Nino K.",
    text:"Wine has been made here for 8,000 years. When you drink it in an old cellar with bread and song, time collapses in the most beautiful way.",
    emoji:"🍇", color:"#6a4c93", timestamp: Date.now()-86400000*4, image:null
  },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────
function getColor(id) {
  let h = 0;
  for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) % PALETTE.length;
  return PALETTE[h];
}

function timeAgo(ts) {
  const d = Math.floor((Date.now() - ts) / 86400000);
  if (d === 0) return "Today";
  if (d === 1) return "Yesterday";
  return `${d} days ago`;
}

// ─── Moderation: calls OUR backend, not Anthropic directly ──────────────────
async function moderate(text, location) {
  try {
    const res = await fetch("/api/moderate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, location }),
    });
    if (!res.ok) throw new Error("API error");
    return await res.json();
  } catch {
    return { approved: false, reason: "Moderation service temporarily unavailable. Please try again.", highlight: "" };
  }
}

// ─── Storage helpers ──────────────────────────────────────────────────────────
const STORE_KEY = "goodworld_posts_v2";
function loadStored() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY) || "[]"); } catch { return []; }
}
function saveStored(posts) {
  const userOnly = posts.filter(p => !SAMPLE_POSTS.find(s => s.id === p.id));
  try { localStorage.setItem(STORE_KEY, JSON.stringify(userOnly)); } catch {}
}

// ─── Sub-components ───────────────────────────────────────────────────────────
function GlobeIcon({ size = 32, color = "#c8a96e" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <circle cx="16" cy="16" r="14" stroke={color} strokeWidth="1.5"/>
      <ellipse cx="16" cy="16" rx="7" ry="14" stroke={color} strokeWidth="1.5"/>
      <line x1="2" y1="16" x2="30" y2="16" stroke={color} strokeWidth="1.5"/>
      <line x1="4" y1="9"  x2="28" y2="9"  stroke={color} strokeWidth="1"/>
      <line x1="4" y1="23" x2="28" y2="23" stroke={color} strokeWidth="1"/>
    </svg>
  );
}

function PostCard({ post, index }) {
  const color = post.color || getColor(post.id);
  const [expanded, setExpanded] = useState(false);
  const long = post.text.length > 120;
  return (
    <div
      style={{
        background:"#fff", borderRadius:"16px", overflow:"hidden",
        boxShadow:"0 4px 24px rgba(0,0,0,0.08)",
        border:"1px solid rgba(0,0,0,0.06)",
        animation:"slideUp 0.5s ease both",
        animationDelay:`${Math.min(index * 0.07, 0.5)}s`,
        transition:"transform 0.2s, box-shadow 0.2s",
      }}
      onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-4px)";e.currentTarget.style.boxShadow="0 12px 36px rgba(0,0,0,0.13)";}}
      onMouseLeave={e=>{e.currentTarget.style.transform="";e.currentTarget.style.boxShadow="0 4px 24px rgba(0,0,0,0.08)";}}
    >
      {post.image && (
        <div style={{height:"180px",overflow:"hidden",position:"relative"}}>
          <img src={post.image} alt={post.location}
            style={{width:"100%",height:"100%",objectFit:"cover",display:"block"}}/>
          <div style={{position:"absolute",inset:0,background:`linear-gradient(to top,${color}66,transparent)`}}/>
        </div>
      )}
      <div style={{padding:"20px"}}>
        <div style={{display:"flex",alignItems:"center",gap:"10px",marginBottom:"12px"}}>
          <span style={{
            width:"38px",height:"38px",borderRadius:"50%",background:color,
            display:"flex",alignItems:"center",justifyContent:"center",
            fontSize:"18px",flexShrink:0,
          }}>{post.emoji||"🌍"}</span>
          <div>
            <div style={{fontFamily:"'Playfair Display',serif",fontWeight:700,fontSize:"14px",color:"#1a1a2e"}}>
              {post.location}
            </div>
            <div style={{fontSize:"11px",color:"#aaa",fontFamily:"'DM Sans',sans-serif"}}>
              {post.author} · {timeAgo(post.timestamp)}
            </div>
          </div>
        </div>
        <p style={{
          fontFamily:"'DM Sans',sans-serif",fontSize:"13.5px",lineHeight:"1.7",color:"#555",margin:0,
          display:"-webkit-box",WebkitLineClamp:expanded?"unset":3,
          WebkitBoxOrient:"vertical",overflow:expanded?"visible":"hidden",
        }}>"{post.text}"</p>
        {long && (
          <button onClick={()=>setExpanded(!expanded)} style={{
            background:"none",border:"none",color:color,fontFamily:"'DM Sans',sans-serif",
            fontSize:"12px",cursor:"pointer",padding:"6px 0 0",fontWeight:600,
          }}>{expanded?"Show less ↑":"Read more ↓"}</button>
        )}
      </div>
      <div style={{height:"3px",background:`linear-gradient(90deg,${color},${color}33)`}}/>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [posts,   setPosts]   = useState(() => [...SAMPLE_POSTS, ...loadStored()]);
  const [form,    setForm]    = useState({location:"",text:"",author:"",image:null,emoji:"🌍"});
  const [status,  setStatus]  = useState(null); // null | "moderating" | "approved" | "rejected"
  const [reason,  setReason]  = useState("");
  const [search,  setSearch]  = useState("");
  const [emojiOpen, setEmojiOpen] = useState(false);
  const formRef  = useRef();
  const fileRef  = useRef();

  async function handleSubmit() {
    if (!form.location.trim() || !form.text.trim()) return;
    setStatus("moderating");
    const result = await moderate(form.text, form.location);
    if (result.approved) {
      const newPost = {
        id: `u_${Date.now()}`,
        location: form.location,
        author:   form.author || "Anonymous",
        text:     form.text,
        emoji:    form.emoji,
        color:    getColor(`u_${Date.now()}`),
        timestamp: Date.now(),
        image:    form.image || null,
      };
      const updated = [newPost, ...posts];
      setPosts(updated);
      saveStored(updated);
      setForm({location:"",text:"",author:"",image:null,emoji:"🌍"});
      setStatus("approved");
      setTimeout(()=>setStatus(null), 4000);
    } else {
      setReason(result.reason || "Content did not meet our community guidelines.");
      setStatus("rejected");
    }
  }

  function handleImage(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => setForm(f=>({...f,image:ev.target.result}));
    reader.readAsDataURL(file);
  }

  const filtered = posts.filter(p => {
    const q = search.toLowerCase();
    return !q || p.location.toLowerCase().includes(q)
              || p.text.toLowerCase().includes(q)
              || (p.author||"").toLowerCase().includes(q);
  });

  const inp = {
    width:"100%",padding:"14px 16px",borderRadius:"12px",
    border:"1.5px solid #e5e0d5",fontSize:"14px",
    fontFamily:"'DM Sans',sans-serif",outline:"none",background:"#faf7f2",
    transition:"border-color 0.2s",
  };

  return (
    <div style={{minHeight:"100vh",background:"#faf7f2",fontFamily:"'DM Sans',sans-serif"}}>

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <div style={{
        position:"relative",overflow:"hidden",minHeight:"100vh",
        background:"linear-gradient(160deg,#1a1a2e 0%,#16213e 50%,#0f3460 100%)",
        display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",
        padding:"60px 24px",
      }}>
        {/* Background grid */}
        <svg style={{position:"absolute",inset:0,width:"100%",height:"100%",pointerEvents:"none"}}
          viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice">
          <circle cx="100" cy="100" r="180" fill="#c8a96e" opacity="0.1"/>
          <circle cx="700" cy="500" r="220" fill="#e8876a" opacity="0.08"/>
          <circle cx="400" cy="300" r="260" fill="#2a9d8f" opacity="0.07"/>
          {[...Array(8)].map((_,i)=>(
            <line key={i} x1={i*115} y1="0" x2={i*115} y2="600" stroke="#fff" strokeWidth="0.3" opacity="0.07"/>
          ))}
          {[...Array(6)].map((_,i)=>(
            <line key={i} x1="0" y1={i*120} x2="800" y2={i*120} stroke="#fff" strokeWidth="0.3" opacity="0.07"/>
          ))}
        </svg>

        <div style={{display:"flex",alignItems:"center",gap:"12px",marginBottom:"48px",animation:"fadeIn 1s ease"}}>
          <GlobeIcon/>
          <span style={{fontFamily:"'Playfair Display',serif",fontSize:"15px",letterSpacing:"0.3em",color:"#c8a96e",textTransform:"uppercase"}}>Good World</span>
        </div>

        <h1 style={{
          fontFamily:"'Playfair Display',serif",
          fontSize:"clamp(48px,8vw,92px)",fontWeight:900,color:"#fff",
          textAlign:"center",lineHeight:1.05,margin:"0 0 20px",
          animation:"slideUp 0.7s ease both",
        }}>
          Every place<br/>
          <em style={{color:"#c8a96e",fontStyle:"italic"}}>has something</em><br/>
          beautiful.
        </h1>

        <p style={{
          fontSize:"clamp(15px,2vw,19px)",color:"rgba(255,255,255,0.6)",
          textAlign:"center",maxWidth:"520px",lineHeight:1.8,margin:"0 0 48px",
          fontWeight:300,animation:"slideUp 0.8s ease both",animationDelay:"0.1s",
        }}>
          A living archive of joy, belonging, and everyday wonder — shared by people from every corner of the world.
        </p>

        <div style={{display:"flex",gap:"48px",marginBottom:"52px",animation:"slideUp 0.9s ease both",animationDelay:"0.15s"}}>
          {[["🌍",posts.length,"Stories"],["🗣","10","Languages"],["✅","AI","Moderated"]].map(([icon,val,label])=>(
            <div key={label} style={{textAlign:"center"}}>
              <div style={{fontSize:"22px",marginBottom:"4px"}}>{icon}</div>
              <div style={{fontFamily:"'Playfair Display',serif",fontSize:"26px",color:"#c8a96e",fontWeight:700}}>{val}</div>
              <div style={{fontSize:"10px",color:"rgba(255,255,255,0.4)",letterSpacing:"0.12em",textTransform:"uppercase"}}>{label}</div>
            </div>
          ))}
        </div>

        <button
          onClick={()=>{setTimeout(()=>formRef.current?.scrollIntoView({behavior:"smooth"}),80);}}
          style={{
            background:"linear-gradient(135deg,#c8a96e,#e8876a)",border:"none",
            borderRadius:"60px",padding:"18px 52px",color:"#fff",
            fontFamily:"'DM Sans',sans-serif",fontSize:"16px",fontWeight:600,
            cursor:"pointer",letterSpacing:"0.05em",
            boxShadow:"0 8px 32px rgba(200,169,110,0.4)",
            transition:"transform 0.2s,box-shadow 0.2s",
            animation:"slideUp 1s ease both",animationDelay:"0.2s",
          }}
          onMouseEnter={e=>{e.currentTarget.style.transform="scale(1.05)";e.currentTarget.style.boxShadow="0 14px 40px rgba(200,169,110,0.55)";}}
          onMouseLeave={e=>{e.currentTarget.style.transform="";e.currentTarget.style.boxShadow="0 8px 32px rgba(200,169,110,0.4)";}}
        >Share your place's beauty ↓</button>

        <div style={{display:"flex",flexWrap:"wrap",gap:"8px",justifyContent:"center",maxWidth:"480px",marginTop:"44px",animation:"fadeIn 1.5s ease both",animationDelay:"0.4s"}}>
          {LANGUAGES.map(l=>(
            <span key={l} style={{background:"rgba(255,255,255,0.07)",border:"1px solid rgba(255,255,255,0.1)",borderRadius:"20px",padding:"4px 12px",color:"rgba(255,255,255,0.45)",fontSize:"11px",letterSpacing:"0.05em"}}>{l}</span>
          ))}
        </div>
      </div>

      {/* ── HOW IT WORKS ─────────────────────────────────────────────────── */}
      <div style={{background:"#fff",padding:"80px 24px"}}>
        <div style={{maxWidth:"900px",margin:"0 auto",textAlign:"center"}}>
          <p style={{color:"#c8a96e",fontSize:"12px",letterSpacing:"0.3em",textTransform:"uppercase",marginBottom:"12px"}}>How it works</p>
          <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:"clamp(28px,4vw,42px)",color:"#1a1a2e",margin:"0 0 48px",fontWeight:700}}>
            One world, many voices
          </h2>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:"28px"}}>
            {[
              {n:"01",title:"Share",desc:"Write about something beautiful from your place — a ritual, a view, a flavor, a sound.",color:"#e8876a"},
              {n:"02",title:"Verify",desc:"Our AI reads your post across 10 language cultures to ensure it is respectful and uplifting.",color:"#2a9d8f"},
              {n:"03",title:"Connect",desc:"Your story joins a global archive of wonder, visible to everyone around the world.",color:"#c8a96e"},
            ].map(s=>(
              <div key={s.n} style={{padding:"32px 24px",borderRadius:"16px",background:"#faf7f2",textAlign:"left"}}>
                <div style={{fontFamily:"'Playfair Display',serif",fontSize:"44px",color:s.color,fontWeight:900,opacity:0.25,marginBottom:"6px",lineHeight:1}}>{s.n}</div>
                <h3 style={{fontFamily:"'Playfair Display',serif",fontSize:"22px",color:"#1a1a2e",margin:"0 0 10px"}}>{s.title}</h3>
                <p style={{color:"#777",fontSize:"14px",lineHeight:"1.7",margin:0}}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── CONTRIBUTION FORM ────────────────────────────────────────────── */}
      <div ref={formRef} style={{background:"#faf7f2",padding:"80px 24px"}}>
        <div style={{maxWidth:"660px",margin:"0 auto"}}>
          <div style={{textAlign:"center",marginBottom:"40px"}}>
            <p style={{color:"#c8a96e",fontSize:"12px",letterSpacing:"0.3em",textTransform:"uppercase",marginBottom:"12px"}}>Your contribution</p>
            <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:"clamp(28px,4vw,38px)",color:"#1a1a2e",margin:0,fontWeight:700}}>
              What makes your place <em style={{fontStyle:"italic"}}>alive</em>?
            </h2>
          </div>

          {status==="approved" && (
            <div style={{background:"#d4edda",borderRadius:"14px",padding:"28px",marginBottom:"24px",textAlign:"center",animation:"slideUp 0.4s ease"}}>
              <div style={{fontSize:"32px",marginBottom:"8px"}}>✨</div>
              <div style={{fontFamily:"'Playfair Display',serif",fontSize:"20px",color:"#155724",fontWeight:700}}>Your story is now part of the world.</div>
              <div style={{color:"#155724",fontSize:"13px",marginTop:"6px",opacity:0.8}}>Approved and verified across 10 language communities.</div>
            </div>
          )}

          {status==="rejected" && (
            <div style={{background:"#fde8e8",borderRadius:"14px",padding:"24px",marginBottom:"24px",animation:"slideUp 0.4s ease"}}>
              <div style={{fontFamily:"'Playfair Display',serif",fontSize:"17px",color:"#721c24",fontWeight:700,marginBottom:"6px"}}>This one didn't make it through 🌍</div>
              <div style={{color:"#721c24",fontSize:"13px",lineHeight:"1.6"}}>{reason}</div>
              <button onClick={()=>setStatus(null)} style={{marginTop:"14px",background:"none",border:"1px solid #721c24",borderRadius:"8px",padding:"6px 18px",color:"#721c24",cursor:"pointer",fontSize:"12px",fontFamily:"'DM Sans',sans-serif"}}>Try again</button>
            </div>
          )}

          {status!=="approved" && (
            <div style={{background:"#fff",borderRadius:"20px",padding:"36px",boxShadow:"0 4px 32px rgba(0,0,0,0.07)",border:"1px solid rgba(0,0,0,0.06)"}}>

              {/* Location */}
              <div style={{marginBottom:"20px"}}>
                <label style={{display:"block",fontSize:"11px",fontWeight:600,color:"#999",letterSpacing:"0.12em",textTransform:"uppercase",marginBottom:"8px"}}>📍 Your Location</label>
                <input type="text" placeholder="City, Country (e.g. Salvador, Brazil)" value={form.location}
                  onChange={e=>setForm(f=>({...f,location:e.target.value}))}
                  style={inp}
                  onFocus={e=>e.target.style.borderColor="#c8a96e"}
                  onBlur={e=>e.target.style.borderColor="#e5e0d5"}
                />
              </div>

              {/* Text */}
              <div style={{marginBottom:"20px"}}>
                <label style={{display:"block",fontSize:"11px",fontWeight:600,color:"#999",letterSpacing:"0.12em",textTransform:"uppercase",marginBottom:"8px"}}>✍️ Your Story</label>
                <textarea placeholder="Describe a moment, tradition, flavor, view, or ritual that makes your place special..."
                  value={form.text} onChange={e=>setForm(f=>({...f,text:e.target.value}))}
                  rows={5}
                  style={{...inp,resize:"vertical",lineHeight:"1.7"}}
                  onFocus={e=>e.target.style.borderColor="#c8a96e"}
                  onBlur={e=>e.target.style.borderColor="#e5e0d5"}
                />
                <div style={{textAlign:"right",fontSize:"11px",color:"#bbb",marginTop:"4px"}}>{form.text.length} chars</div>
              </div>

              {/* Author + Emoji */}
              <div style={{display:"grid",gridTemplateColumns:"1fr auto",gap:"12px",marginBottom:"20px"}}>
                <div>
                  <label style={{display:"block",fontSize:"11px",fontWeight:600,color:"#999",letterSpacing:"0.12em",textTransform:"uppercase",marginBottom:"8px"}}>👤 Name (optional)</label>
                  <input type="text" placeholder="Your name or stay anonymous" value={form.author}
                    onChange={e=>setForm(f=>({...f,author:e.target.value}))}
                    style={inp}/>
                </div>
                <div style={{position:"relative"}}>
                  <label style={{display:"block",fontSize:"11px",fontWeight:600,color:"#999",letterSpacing:"0.12em",textTransform:"uppercase",marginBottom:"8px"}}>Icon</label>
                  <button onClick={()=>setEmojiOpen(!emojiOpen)} style={{
                    width:"52px",height:"52px",borderRadius:"12px",
                    border:"1.5px solid #e5e0d5",background:"#faf7f2",
                    cursor:"pointer",fontSize:"22px",
                  }}>{form.emoji}</button>
                  {emojiOpen && (
                    <div style={{
                      position:"absolute",right:0,top:"62px",zIndex:20,
                      background:"#fff",borderRadius:"14px",padding:"10px",
                      boxShadow:"0 8px 32px rgba(0,0,0,0.15)",
                      display:"grid",gridTemplateColumns:"repeat(5,36px)",gap:"4px",
                      border:"1px solid #e5e0d5",
                    }}>
                      {EMOJIS.map(e=>(
                        <button key={e} onClick={()=>{setForm(f=>({...f,emoji:e}));setEmojiOpen(false);}}
                          style={{background:"none",border:"none",cursor:"pointer",fontSize:"20px",padding:"4px",borderRadius:"6px"}}
                          onMouseEnter={ev=>ev.currentTarget.style.background="#f0ece4"}
                          onMouseLeave={ev=>ev.currentTarget.style.background=""}
                        >{e}</button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Photo */}
              <div style={{marginBottom:"28px"}}>
                <label style={{display:"block",fontSize:"11px",fontWeight:600,color:"#999",letterSpacing:"0.12em",textTransform:"uppercase",marginBottom:"8px"}}>📷 Photo (optional)</label>
                <div
                  onClick={()=>fileRef.current?.click()}
                  style={{border:"2px dashed #d5cfc3",borderRadius:"12px",padding:"24px",textAlign:"center",cursor:"pointer",background:"#faf7f2",transition:"border-color 0.2s"}}
                  onMouseEnter={e=>e.currentTarget.style.borderColor="#c8a96e"}
                  onMouseLeave={e=>e.currentTarget.style.borderColor="#d5cfc3"}
                >
                  {form.image
                    ? <div>
                        <img src={form.image} alt="preview" style={{maxHeight:"140px",borderRadius:"8px",maxWidth:"100%",objectFit:"cover"}}/>
                        <button onClick={ev=>{ev.stopPropagation();setForm(f=>({...f,image:null}));}}
                          style={{display:"block",margin:"8px auto 0",background:"none",border:"none",color:"#e8876a",cursor:"pointer",fontSize:"12px"}}>
                          Remove photo
                        </button>
                      </div>
                    : <div style={{color:"#bbb",fontSize:"14px"}}>
                        <div style={{fontSize:"28px",marginBottom:"8px"}}>🖼</div>
                        Click to upload a photo of your place
                      </div>
                  }
                </div>
                <input ref={fileRef} type="file" accept="image/*" onChange={handleImage} style={{display:"none"}}/>
              </div>

              {/* Submit */}
              <button
                onClick={handleSubmit}
                disabled={status==="moderating"||!form.location.trim()||!form.text.trim()}
                style={{
                  width:"100%",padding:"18px",borderRadius:"12px",border:"none",color:"#fff",
                  background:(!form.location.trim()||!form.text.trim())?"#ccc":"linear-gradient(135deg,#1a1a2e,#0f3460)",
                  fontFamily:"'DM Sans',sans-serif",fontSize:"15px",fontWeight:600,
                  cursor:(!form.location.trim()||!form.text.trim())?"not-allowed":"pointer",
                  display:"flex",alignItems:"center",justifyContent:"center",gap:"10px",
                  letterSpacing:"0.03em",transition:"opacity 0.2s",
                }}
              >
                {status==="moderating"
                  ? <><span style={{width:"18px",height:"18px",border:"2px solid rgba(255,255,255,0.3)",borderTopColor:"#fff",borderRadius:"50%",display:"inline-block",animation:"spin 0.8s linear infinite"}}/>Checking in 10 languages...</>
                  : "Send to the world →"
                }
              </button>

              {status==="moderating" && (
                <div style={{marginTop:"16px",padding:"14px",background:"#f0f9ff",borderRadius:"10px"}}>
                  <div style={{fontSize:"12px",color:"#666",textAlign:"center",marginBottom:"8px",fontFamily:"'DM Sans',sans-serif"}}>Reviewing across communities:</div>
                  <div style={{display:"flex",flexWrap:"wrap",gap:"4px",justifyContent:"center"}}>
                    {LANGUAGES.map((l,i)=>(
                      <span key={l} style={{background:"#dbeafe",color:"#1e40af",borderRadius:"20px",padding:"3px 10px",fontSize:"10px",animation:"fadeIn 0.3s ease both",animationDelay:`${i*0.12}s`}}>{l}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── STORIES GALLERY ──────────────────────────────────────────────── */}
      <div style={{background:"#fff",padding:"80px 24px"}}>
        <div style={{maxWidth:"1100px",margin:"0 auto"}}>
          <div style={{textAlign:"center",marginBottom:"48px"}}>
            <p style={{color:"#c8a96e",fontSize:"12px",letterSpacing:"0.3em",textTransform:"uppercase",marginBottom:"12px"}}>Stories from the world</p>
            <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:"clamp(28px,4vw,42px)",color:"#1a1a2e",margin:"0 0 32px",fontWeight:700}}>
              {filtered.length} beautiful moment{filtered.length!==1?"s":""} shared
            </h2>
            <div style={{maxWidth:"420px",margin:"0 auto",position:"relative"}}>
              <span style={{position:"absolute",left:"16px",top:"50%",transform:"translateY(-50%)"}}>🔍</span>
              <input type="text" placeholder="Search by place or keyword..."
                value={search} onChange={e=>setSearch(e.target.value)}
                style={{...inp,paddingLeft:"44px",borderRadius:"60px"}}/>
            </div>
          </div>

          {filtered.length===0
            ? <div style={{textAlign:"center",padding:"80px 24px"}}>
                <div style={{fontSize:"48px",marginBottom:"16px"}}>🌍</div>
                <div style={{fontFamily:"'Playfair Display',serif",fontSize:"22px",color:"#888"}}>No stories found</div>
                <div style={{fontSize:"14px",color:"#aaa",marginTop:"8px"}}>Be the first to share from this place!</div>
              </div>
            : <div style={{columns:"320px 3",columnGap:"24px"}}>
                {filtered.map((p,i)=>(
                  <div key={p.id} style={{breakInside:"avoid",marginBottom:"24px"}}>
                    <PostCard post={p} index={i}/>
                  </div>
                ))}
              </div>
          }
        </div>
      </div>

      {/* ── FOOTER ───────────────────────────────────────────────────────── */}
      <div style={{background:"#1a1a2e",padding:"48px 24px",textAlign:"center"}}>
        <div style={{display:"flex",alignItems:"center",gap:"10px",justifyContent:"center",marginBottom:"16px"}}>
          <GlobeIcon/>
          <span style={{fontFamily:"'Playfair Display',serif",color:"#c8a96e",fontSize:"20px",fontWeight:700}}>Good World</span>
        </div>
        <p style={{color:"rgba(255,255,255,0.3)",fontSize:"13px",maxWidth:"400px",margin:"0 auto 24px",lineHeight:"1.8"}}>
          A borderless archive of beauty. Every contribution moderated across 10 languages to ensure our world stays a welcoming place.
        </p>
        <div style={{display:"flex",gap:"10px",justifyContent:"center",flexWrap:"wrap"}}>
          {LANGUAGES.map(l=><span key={l} style={{color:"rgba(255,255,255,0.18)",fontSize:"11px"}}>{l}</span>)}
        </div>
        <div style={{marginTop:"24px",fontSize:"11px",color:"rgba(255,255,255,0.15)"}}>
          Made with ❤️ for everyone, everywhere.
        </div>
      </div>
    </div>
  );
}
