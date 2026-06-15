// Flight Controller Page — Full Content
import { useEffect, useRef, useState } from "react";
import {
  motion, useScroll, useInView,
  useMotionValue, useSpring,
} from "framer-motion";
import { Link } from "react-router-dom";
import "./FlightControllerPage.css";
import DesignerCredit from "../components/DesignerCredit";

const EX  = [0.16, 1, 0.3, 1];
const Q   = [0.25, 1, 0.5, 1];
const VIS = { once: true, amount: 0.12 };
const ST  = { hidden:{}, show:{ transition:{ staggerChildren:.07 } } };
const IT  = { hidden:{opacity:0,y:26}, show:{opacity:1,y:0,transition:{duration:.72,ease:EX}} };
const fu  = (d=0) => ({ initial:{opacity:0,y:36}, whileInView:{opacity:1,y:0}, transition:{delay:d,duration:.8,ease:EX}, viewport:VIS });
const fi  = (d=0) => ({ initial:{opacity:0},       whileInView:{opacity:1},       transition:{delay:d,duration:.8},             viewport:VIS });

// ── Custom cursor ────────────────────────────────────────────────────────
function Cursor() {
  const mx = useMotionValue(-200), my = useMotionValue(-200);
  const [h, setH] = useState(false);
  const dx = useSpring(mx,{stiffness:900,damping:60}), dy = useSpring(my,{stiffness:900,damping:60});
  const rx = useSpring(mx,{stiffness:100,damping:22}),  ry = useSpring(my,{stiffness:100,damping:22});
  useEffect(() => {
    const m = e => { mx.set(e.clientX); my.set(e.clientY); };
    const o = e => setH(!!e.target.closest("a,button,[data-m]"));
    window.addEventListener("mousemove",m); window.addEventListener("mouseover",o);
    return () => { window.removeEventListener("mousemove",m); window.removeEventListener("mouseover",o); };
  },[mx,my]);
  return (
    <>
      <motion.div className="cur-dot" style={{x:dx,y:dy}}/>
      <motion.div className="cur-ring" style={{x:rx,y:ry}}
        animate={{scale:h?2.1:1,opacity:h?.5:.35}} transition={{duration:.25}}/>
    </>
  );
}

// ── Scroll bar ───────────────────────────────────────────────────────────
function FCScrollBar() {
  const { scrollYProgress } = useScroll();
  return <motion.div className="fc-bar" style={{ scaleX: scrollYProgress }}/>;
}

// ── Nav ──────────────────────────────────────────────────────────────────
function FCNav() {
  const [sc, setSc] = useState(false);
  useEffect(() => {
    const fn = () => setSc(window.scrollY > 80);
    window.addEventListener("scroll", fn, {passive:true});
    return () => window.removeEventListener("scroll", fn);
  }, []);
  return (
    <nav className={`fc-nav${sc ? " fc-nav--sc" : ""}`}>
      <Link to="/" className="fc-nav__back" data-m>
        <span className="fc-nav__back-arrow">←</span>
        Home
      </Link>
      <div className="fc-nav__title">STORK VTOL — Flight Controller</div>
      <span className="fc-nav__tag">1000 Hz</span>
    </nav>
  );
}

// ── Section header ────────────────────────────────────────────────────────
function FCSH({ num, eye, title, acc, sub, xl }) {
  return (
    <div className="fc-sh">
      <motion.div className="fc-sh__meta" {...fi()}>
        <span className="fc-sh__num">{num}</span>
        <span className="fc-sh__rule"/>
        <span className="fc-sh__eye">{eye}</span>
      </motion.div>
      <motion.h2 className={`fc-sh__title${xl?" fc-sh__title--xl":""}`} {...fu(.06)}>
        {title}{acc && <> <span className="fc-sh__acc">{acc}</span></>}
      </motion.h2>
      {sub && <motion.p className="fc-sh__sub" {...fu(.14)}>{sub}</motion.p>}
    </div>
  );
}

// ── Shared primitives ────────────────────────────────────────────────────
function FCP({ c, d=0 }) {
  return <motion.p className="fc-p" {...fu(d)}>{c}</motion.p>;
}
function FCCard({ icon, title, body, d=0 }) {
  return (
    <motion.div className="fc-card fc-card--row" {...fu(d)}>
      <div className="fc-card__icon">{icon}</div>
      <div>
        <p className="fc-card__title">{title}</p>
        <p className="fc-card__body">{body}</p>
      </div>
    </motion.div>
  );
}
function FCSpec({ rows }) {
  return (
    <motion.table className="fc-spec" {...fu(.08)}>
      <tbody>
        {rows.map(([k,v],i) => (
          <tr key={i}><td className="fc-spec__k">{k}</td><td className="fc-spec__v">{v}</td></tr>
        ))}
      </tbody>
    </motion.table>
  );
}
function FCBul({ items, green }) {
  return (
    <motion.ul className="fc-bul" variants={ST} initial="hidden" whileInView="show" viewport={VIS}>
      {items.map((it,i) => (
        <motion.li key={i} variants={IT}>
          <span className={`fc-bul__dot${green?" fc-bul__dot--g":""}`}/>
          <span className="fc-bul__txt">{it}</span>
        </motion.li>
      ))}
    </motion.ul>
  );
}
function FCHi({ title, body, d=0 }) {
  return (
    <motion.div className="fc-hi" {...fu(d)}>
      <p className="fc-hi__title">{title}</p>
      <p className="fc-hi__body">{body}</p>
    </motion.div>
  );
}

// ── Image frame with reveal animation ────────────────────────────────────
function FCImg({ src, alt, callouts=[] }) {
  const ref  = useRef(null);
  const seen = useInView(ref, {once:true,amount:.15});
  return (
    <div ref={ref} className="fc-img-frame" style={{position:"relative"}}>
      <div className="fc-img-frame__grid"/>
      <motion.div className="fc-img-frame__curtain"
        initial={{scaleY:1}} animate={seen?{scaleY:0}:{}}
        transition={{delay:.3,duration:1.6,ease:[.25,1,.5,1]}}/>
      <motion.div className="fc-img-frame__scan"
        initial={{top:"0%"}} animate={seen?{top:"105%"}:{}}
        transition={{delay:.3,duration:1.8,ease:"linear"}}/>
      {["tl","tr","bl","br"].map(p=>(
        <motion.div key={p} className={`fc-corner fc-corner--${p}`}
          initial={{opacity:0}} animate={seen?{opacity:1}:{}} transition={{delay:.9,duration:.4}}/>
      ))}
      <img src={src} alt={alt} className="fc-img-frame__img"/>
      {callouts.map((c,i)=>(
        <motion.div key={i} className={`fc-callout fc-callout--${c.side}`} style={{left:c.x,top:c.y}}
          initial={{opacity:0,scale:.7}} animate={seen?{opacity:1,scale:1}:{}}
          transition={{delay:1.1+i*.15,duration:.4,ease:EX}}>
          <div className="fc-callout__dot"/>
          <div className="fc-callout__box">
            <span className="fc-callout__title">{c.l}</span>
            <span className="fc-callout__sub">{c.s}</span>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

// ── Video player ──────────────────────────────────────────────────────────
function FCVideo({ src, label }) {
  return (
    <motion.div {...fu(.05)} style={{marginBottom:20}}>
      {label && (
        <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,letterSpacing:".18em",textTransform:"uppercase",color:"rgba(0,212,255,.45)",marginBottom:10}}>{label}</div>
      )}
      <video controls muted playsInline
        style={{width:"100%",aspectRatio:"16/9",borderRadius:10,border:"1px solid rgba(0,212,255,.18)",background:"#000",display:"block",outline:"none"}}>
        <source src={src} type="video/mp4"/>
      </video>
    </motion.div>
  );
}

// ── Software stack ────────────────────────────────────────────────────────
function SWStack() {
  const LAYERS = [
    {lbl:"Application",   pills:["RC Input Parsing","Arm/Disarm FSM","Safety Monitoring","Telemetry UART"]},
    {lbl:"Control",       pills:["Outer PID · Attitude","Inner PID · Rate","Anti-Windup Clamp","Motor Mixer"]},
    {lbl:"Estimation",    pills:["Madgwick 6DOF","Quaternion→Euler","Complementary Filter","Angle Outputs"]},
    {lbl:"Sensor Driver", pills:["I2C 400kHz Driver","Bias Calibration","DLPF 188 Hz","EMA Filter (Accel)"]},
    {lbl:"Hardware",      pills:["Teensy 4.0 · 600 MHz","FPU · DMA · IRQ","OneShot125 ESC","PWM Capture"]},
  ];
  return (
    <motion.div style={{display:"grid",gap:6}} variants={ST} initial="hidden" whileInView="show" viewport={VIS}>
      {LAYERS.map((l,i)=>(
        <motion.div key={i} variants={IT} style={{background:"rgba(0,212,255,.04)",border:"1px solid rgba(0,212,255,.1)",borderRadius:10,padding:"14px 18px",display:"flex",gap:16,alignItems:"center"}}>
          <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9.5,letterSpacing:".15em",textTransform:"uppercase",color:"rgba(0,212,255,.45)",width:130,flexShrink:0}}>{l.lbl}</div>
          <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
            {l.pills.map((p,j)=>(
              <span key={j} style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:"rgba(255,255,255,.7)",background:"rgba(255,255,255,.06)",padding:"3px 10px",borderRadius:999,whiteSpace:"nowrap"}}>{p}</span>
            ))}
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}

// ── Artificial horizon ────────────────────────────────────────────────────
function ArtificialHorizon() {
  const [deg, setDeg] = useState(0);
  useEffect(() => {
    let t=0;
    const id = setInterval(()=>{ t+=.04; setDeg(Math.sin(t)*8); },50);
    return ()=>clearInterval(id);
  },[]);
  return (
    <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:12}}>
      <div className="horizon" style={{border:"2px solid rgba(0,212,255,.5)",boxShadow:"0 0 20px rgba(0,212,255,.18),inset 0 0 20px rgba(0,0,0,.5)"}}>
        <div className="horizon__sky" style={{transform:`rotate(${deg}deg) translateY(${deg*.5}px)`}}/>
        <div className="horizon__line" style={{top:`calc(50% + ${deg*.8}px)`,transform:`rotate(${deg}deg)`}}/>
        <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",justifyContent:"center",alignItems:"center",gap:6,pointerEvents:"none"}}>
          <div style={{width:"50%",height:"1px",background:"rgba(255,255,255,.5)"}}/>
          <div style={{width:"80%",height:"1px",background:"rgba(255,255,255,.3)"}}/>
          <div style={{width:"50%",height:"1px",background:"rgba(255,255,255,.5)"}}/>
        </div>
        <div style={{position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-50%)",width:20,height:3,background:"#fff"}}/>
        {[-20,-10,0,10,20].map(d=>(
          <div key={d} style={{position:"absolute",left:"50%",top:`${50-d*2}%`,transform:"translateX(-50%)",fontFamily:"'JetBrains Mono',monospace",fontSize:8,color:"rgba(255,255,255,.4)",whiteSpace:"nowrap"}}>{d}</div>
        ))}
      </div>
      <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:"rgba(0,212,255,.5)",letterSpacing:".15em",textTransform:"uppercase"}}>Live Attitude Preview</div>
      <div style={{display:"flex",gap:24}}>
        {[["ROLL",`${deg.toFixed(1)}°`],["PITCH",`${(deg*.3).toFixed(1)}°`]].map(([l,v])=>(
          <div key={l} style={{textAlign:"center"}}>
            <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:"rgba(255,255,255,.3)",letterSpacing:".15em"}}>{l}</div>
            <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:14,fontWeight:600,color:"var(--cy)",marginTop:2}}>{v}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Signal filter visualisation ───────────────────────────────────────────
function SignalViz() {
  const ref  = useRef(null);
  const seen = useInView(ref, {once:true,amount:.3});
  const noise  = "M0,50 C5,30 8,70 13,45 C18,20 22,75 27,50 C32,25 36,68 41,48 C46,28 50,72 55,44 C60,22 65,70 70,50 C75,30 79,67 84,46 C89,25 93,74 98,50 C103,26 108,68 113,48 C118,28 123,72 128,45 C133,20 138,70 143,50 C148,28 152,68 157,46";
  const smooth = "M0,50 C10,30 20,70 40,50 C60,30 80,70 100,50 C120,30 140,70 157,50";
  return (
    <div ref={ref}>
      <div className="fc-two" style={{gap:16}}>
        {[{label:"Raw Gyro Signal (noisy)",path:noise,color:"rgba(239,135,68,.8)",sub:"Motor vibration + MEMS noise"},
          {label:"After DLPF 188 Hz Filter",path:smooth,color:"var(--cy)",sub:"Clean attitude rate signal"}].map((s,i)=>(
          <div key={i} className="fc-wave">
            <div className="fc-wave__label">{s.label}</div>
            <svg viewBox="0 0 160 100" style={{width:"100%",display:"block"}}>
              <defs><linearGradient id={`fcsg${i}`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={s.color} stopOpacity=".25"/><stop offset="1" stopColor={s.color} stopOpacity="0"/></linearGradient></defs>
              {[20,40,60,80].map(y=><line key={y} x1="0" y1={y} x2="160" y2={y} stroke="rgba(255,255,255,.05)" strokeWidth=".8"/>)}
              <motion.path d={`${s.path} L157,100 L0,100 Z`} fill={`url(#fcsg${i})`} initial={{opacity:0}} animate={seen?{opacity:1}:{}} transition={{delay:.4+i*.3,duration:.8}}/>
              <motion.path d={s.path} fill="none" stroke={s.color} strokeWidth="1.8"
                initial={{pathLength:0}} animate={seen?{pathLength:1}:{}} transition={{delay:.3+i*.3,duration:1.2,ease:Q}}/>
            </svg>
            <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9.5,color:"rgba(255,255,255,.3)",marginTop:6}}>{s.sub}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Vibration frequency bars ──────────────────────────────────────────────
function FreqBars() {
  const [vals, setVals] = useState(Array.from({length:32},(_,i)=>Math.random()*.3+.1));
  useEffect(()=>{
    const id = setInterval(()=>setVals(v=>v.map((_,i)=>{
      const base = i<8?.6:i<18?.4:.15; return base+(Math.random()-.5)*.2;
    })),300);
    return ()=>clearInterval(id);
  },[]);
  const cols = ["rgba(239,135,68,.9)","rgba(239,135,68,.7)","rgba(0,212,255,.7)","rgba(0,212,255,.5)"];
  return (
    <div className="fc-wave" style={{marginTop:16}}>
      <div className="fc-wave__label">Motor Vibration Spectrum (simulated)</div>
      <div style={{display:"flex",alignItems:"flex-end",gap:3,height:80}}>
        {vals.map((v,i)=>(
          <div key={i} style={{flex:1,height:`${v*100}%`,borderRadius:"3px 3px 0 0",background:cols[Math.min(Math.floor(i/8),3)],transition:"height .4s ease"}}/>
        ))}
      </div>
      <div style={{display:"flex",justifyContent:"space-between",marginTop:6,fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:"rgba(255,255,255,.3)"}}>
        <span>0 Hz</span><span>Motor harmonics</span><span>500 Hz</span>
      </div>
    </div>
  );
}

// ── PID block diagram (cyan accent) ──────────────────────────────────────
function PIDDiagram() {
  const ref  = useRef(null);
  const seen = useInView(ref, {once:true,amount:.25});
  const BX = [
    {x:8,   y:55, w:100,h:58, l1:"RC Setpoint",  l2:"angle command"},
    {x:152, y:55, w:140,h:58, l1:"Outer PID",    l2:"Attitude Loop · 1000Hz"},
    {x:340, y:55, w:140,h:58, l1:"Inner PID",    l2:"Rate Loop · 1000Hz"},
    {x:528, y:55, w:130,h:58, l1:"Motor Mixer",  l2:"Tricopter Alloc."},
    {x:706, y:55, w:84, h:58, l1:"ESC × 3",      l2:"OneShot125"},
  ];
  const ARROWS = [[108,84,147,84],[292,84,335,84],[480,84,523,84],[658,84,701,84]];
  return (
    <div className="fc-diag" ref={ref}>
      <div style={{overflowX:"auto"}}>
      <svg viewBox="0 0 820 205" style={{width:"100%",minWidth:560,display:"block"}}>
        <defs>
          <linearGradient id="fcpg" x1="0" x2="1">
            <stop offset="0" stopColor="rgba(0,212,255,.7)"/>
            <stop offset="1" stopColor="#00d4ff"/>
          </linearGradient>
          <marker id="fcah" markerWidth="7" markerHeight="7" refX="5.5" refY="3" orient="auto">
            <path d="M0,0 L5.5,3 L0,6 Z" fill="rgba(0,212,255,.8)"/>
          </marker>
        </defs>
        <motion.path d="M748 113 L748 168 L50 168 L50 118" fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="1" strokeDasharray="4 4" markerEnd="url(#fcah)"
          initial={{opacity:0}} animate={seen?{opacity:1}:{}} transition={{delay:1.1,duration:.6}}/>
        <motion.text x="400" y="185" fill="rgba(255,255,255,.28)" fontSize="9.5" fontFamily="JetBrains Mono,monospace" textAnchor="middle"
          initial={{opacity:0}} animate={seen?{opacity:1}:{}} transition={{delay:1.2}}>
          gyro feedback · accelerometer correction · disturbance rejection
        </motion.text>
        {[{x:222,w:140,lbl:"ATTITUDE LOOP"},{x:410,w:140,lbl:"RATE LOOP"}].map((lb,i)=>(
          <motion.g key={i} initial={{opacity:0}} animate={seen?{opacity:1}:{}} transition={{delay:1+i*.1}}>
            <rect x={lb.x} y={36} width={lb.w} height={14} rx="3" fill="rgba(0,212,255,.08)" stroke="rgba(0,212,255,.2)" strokeWidth=".8"/>
            <text x={lb.x+lb.w/2} y={47} fill="rgba(0,212,255,.6)" fontSize="8" fontFamily="JetBrains Mono,monospace" textAnchor="middle">{lb.lbl}</text>
          </motion.g>
        ))}
        {BX.map((b,i)=>(
          <motion.g key={i} initial={{opacity:0,y:8}} animate={seen?{opacity:1,y:0}:{}} transition={{delay:.1+i*.16,duration:.6,ease:EX}}>
            <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="8" fill="rgba(0,212,255,.06)" stroke="url(#fcpg)" strokeWidth="1"/>
            <text x={b.x+b.w/2} y={b.y+25} fill="#fff" fontSize="12" fontFamily="Space Grotesk,sans-serif" fontWeight="600" textAnchor="middle">{b.l1}</text>
            <text x={b.x+b.w/2} y={b.y+42} fill="rgba(255,255,255,.38)" fontSize="9.5" fontFamily="JetBrains Mono,monospace" textAnchor="middle">{b.l2}</text>
          </motion.g>
        ))}
        {ARROWS.map(([x1,y1,x2,y2],i)=>(
          <motion.line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
            stroke="url(#fcpg)" strokeWidth="1.7" markerEnd="url(#fcah)"
            strokeDasharray="160" strokeDashoffset={seen?0:160}
            style={{transition:`stroke-dashoffset .65s ease ${.4+i*.18}s`}}/>
        ))}
      </svg>
      </div>
    </div>
  );
}

// ── PID step response graph ───────────────────────────────────────────────
function PIDResponse() {
  const ref  = useRef(null);
  const seen = useInView(ref, {once:true,amount:.3});
  const SP = "M20,120 L80,120 L80,40 L340,40";
  const RP = "M20,120 L80,120 C110,120 115,30 135,35 C155,40 160,45 180,41 C200,37 210,40 220,40 L340,40";
  return (
    <div className="fc-diag" ref={ref}>
      <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,letterSpacing:".15em",textTransform:"uppercase",color:"rgba(255,255,255,.3)",marginBottom:12}}>PID Closed-Loop Step Response — Angle Controller</div>
      <svg viewBox="0 0 360 140" style={{width:"100%",display:"block"}}>
        <defs>
          <linearGradient id="fcrg" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="rgba(0,212,255,.3)"/><stop offset="1" stopColor="rgba(0,212,255,.0)"/>
          </linearGradient>
        </defs>
        {[20,60,100,140].map(y=>(
          <line key={y} x1="20" y1={y} x2="345" y2={y} stroke="rgba(255,255,255,.06)" strokeWidth=".8"/>
        ))}
        {[80,140,200,260,320].map(x=>(
          <line key={x} x1={x} y1="10" x2={x} y2="130" stroke="rgba(255,255,255,.06)" strokeWidth=".8"/>
        ))}
        <text x="15" y="13" fill="rgba(255,255,255,.3)" fontSize="8" fontFamily="JetBrains Mono,monospace">°</text>
        <text x="335" y="133" fill="rgba(255,255,255,.3)" fontSize="8" fontFamily="JetBrains Mono,monospace">t</text>
        <motion.path d={SP} fill="none" stroke="rgba(255,255,255,.25)" strokeWidth="1.2" strokeDasharray="6 4"
          initial={{pathLength:0}} animate={seen?{pathLength:1}:{}} transition={{delay:.3,duration:1.1,ease:Q}}/>
        <motion.path d={`${RP} L340,120 L80,120 Z`} fill="url(#fcrg)"
          initial={{opacity:0}} animate={seen?{opacity:1}:{}} transition={{delay:.6,duration:.8}}/>
        <motion.path d={RP} fill="none" stroke="var(--cy)" strokeWidth="2"
          initial={{pathLength:0}} animate={seen?{pathLength:1}:{}} transition={{delay:.5,duration:1.4,ease:Q}}/>
        {seen && <>
          <text x="90" y="27" fill="rgba(255,255,255,.4)" fontSize="8.5" fontFamily="JetBrains Mono,monospace">overshoot</text>
          <line x1="124" y1="32" x2="130" y2="36" stroke="rgba(255,255,255,.3)" strokeWidth=".8"/>
          <text x="200" y="34" fill="rgba(0,212,255,.7)" fontSize="8.5" fontFamily="JetBrains Mono,monospace">settling</text>
          <text x="18" y="43" fill="rgba(255,255,255,.3)" fontSize="8" fontFamily="JetBrains Mono,monospace">ref</text>
          <text x="8" y="123" fill="rgba(255,255,255,.3)" fontSize="8" fontFamily="JetBrains Mono,monospace">0°</text>
        </>}
      </svg>
    </div>
  );
}

// ── CountUp ───────────────────────────────────────────────────────────────
function CountUp({ to, suf, run }) {
  const [v, setV] = useState(0);
  useEffect(()=>{
    if(!run) return;
    let raf; const t0=performance.now(),dur=1600;
    const tick=n=>{const p=Math.min((n-t0)/dur,1); setV(to*(1-Math.pow(1-p,3))); if(p<1)raf=requestAnimationFrame(tick);};
    raf=requestAnimationFrame(tick); return ()=>cancelAnimationFrame(raf);
  },[run,to]);
  return <>{to>10?Math.round(v):v.toFixed(1)}<span className="fc-metric__suf">{suf}</span></>;
}

// ─────────────────────────────────────────────────────────────────────────
//  SECTIONS
// ─────────────────────────────────────────────────────────────────────────

// 01 — Hardware Architecture
function S01_Hardware() {
  return (
    <section className="fcs" id="fc01">
      <div className="fcs__inner">
        <div className="fcs__ghost">01</div>
        <FCSH num="01" eye="Core Processor" title="Hardware" acc="Architecture"
          sub="Teensy 4.0 — NXP IMXRT1062 SoC, ARM Cortex-M7 at 600 MHz with hardware FPU — enabling high-frequency control loops with sub-millisecond sensor-to-actuator latency."/>
        <div className="fc-two">
          <div>
            <FCP c="The Cortex-M7's hardware FPU executes single and double-precision IEEE 754 operations in a single clock cycle — essential for the continuous 3D rotation mathematics in the Madgwick filter and cascaded PID controllers. Without FPU, software floating-point would consume 10–100× more CPU cycles per operation, making 1000 Hz control loops impractical."/>
            <FCP c="32 hardware DMA channels allow sensor data transfer from I2C peripheral to memory autonomously, freeing the CPU to compute PID outputs while the next sensor frame is already being acquired. This pipeline reduces effective sensor-to-actuator latency to a single control cycle rather than two." d={.08}/>
            <FCP c="Firmware timing architecture: IMU read at 1 kHz; Madgwick filter at 1000 Hz; PID computation at 1000 Hz; motor output at 1000 Hz. Non-critical tasks (RC parsing, telemetry, safety checks) run at 100 Hz in a lower-priority scheduling tier — all in a deterministic bare-metal loop." d={.16}/>
            <FCSpec rows={[
              ["SoC","NXP IMXRT1062"],
              ["Architecture","ARM Cortex-M7"],
              ["Clock Speed","600 MHz"],
              ["FPU","Single & Double IEEE 754"],
              ["Flash","1 MB"],
              ["RAM","512 KB"],
              ["DMA Channels","32"],
              ["I2C","400 kHz fast mode"],
              ["ESC Protocol","OneShot125 digital"],
              ["IMU Rate","1 kHz read"],
              ["PID Rate","1000 Hz"],
            ]}/>
          </div>
          <div>
            <FCImg src="/assets/flight-controller/flight-controller-components.jpg"
              alt="Flight Controller Components"/>
          </div>
        </div>
      </div>
    </section>
  );
}

// 02 — Electronics & Sensors
function S02_Electronics() {
  return (
    <section className="fcs fcs--alt" id="fc02">
      <div className="fcs__inner">
        <div className="fcs__ghost">02</div>
        <FCSH num="02" eye="Inertial Measurement" title="Electronics &" acc="Sensors"
          sub="InvenSense MPU-9250 — 9-axis MEMS IMU with 3-axis gyroscope and 3-axis accelerometer. Mounted on flight controller, communicating via I2C at 400 kHz. Calibrated at startup over 2000 samples."/>
        <div className="fc-two">
          <div>
            <FCSpec rows={[
              ["Device","InvenSense MPU-9250"],
              ["Gyroscope Range","± 2000 °/s (configured)"],
              ["Gyro Resolution","16-bit · 16.4 LSB/°/s"],
              ["Accelerometer Range","± 8g (configured)"],
              ["Accel Resolution","16-bit · 4096 LSB/g"],
              ["Interface","I2C 400 kHz"],
              ["DLPF Bandwidth","188 Hz (configured)"],
              ["FIFO Buffer","512 bytes"],
              ["Calibration Samples","2000 @ startup"],
            ]}/>
            <div className="fc-code" style={{marginTop:20}}>
              <span style={{color:"rgba(0,212,255,.5)"}}>// Gyro bias calibration</span>{"\n"}
              <span style={{color:"var(--cy)"}}>for</span>(int i=0; i {"<"} 2000; i++) {"{"}{"\n"}
              {"  "}bias_x += imu.readGyroX();{"\n"}
              {"  "}bias_y += imu.readGyroY();{"\n"}
              {"  "}bias_z += imu.readGyroZ();{"\n"}
              {"}"}{"\n"}
              bias_x /= <span style={{color:"#89d0ff"}}>2000.0f</span>;{"\n"}
              <span style={{color:"rgba(0,212,255,.5)"}}>// Applied: corrected = raw - bias</span>
            </div>
          </div>
          <div>
            <FCImg src="/assets/flight-controller/electronics-wiring.jpg"
              alt="Electronics Wiring"
              callouts={[
                {x:"50%",y:"40%",l:"I2C Bus",s:"400 kHz fast mode",side:"l"},
                {x:"30%",y:"70%",l:"Power Rail",s:"5V BEC isolated",side:"r"},
              ]}/>
            <FCHi d={.2} title="Power Isolation"
              body="A separate BEC-derived 5V rail powers the flight controller, IMU, and RC receiver — isolating high-frequency ESC switching noise from sensor supply rails, critical for clean IMU measurements."/>
          </div>
        </div>
      </div>
    </section>
  );
}

// 03 — Software Architecture
function S03_Software() {
  return (
    <section className="fcs fcs--mid" id="fc03">
      <div className="fcs__inner">
        <div className="fcs__ghost">03</div>
        <FCSH num="03" eye="Firmware Design" title="Software" acc="Architecture"
          sub="C++ firmware organised into five discrete functional layers — each with a single, well-defined responsibility. Bare-metal time-sliced execution with deterministic worst-case timing."/>
        <SWStack/>
        <div className="fc-two" style={{marginTop:40}}>
          <div>
            <FCP c="The firmware executes in a bare-metal 1 kHz main loop with no traditional RTOS. All tasks are time-sliced: sensor read at every tick (1 kHz), Madgwick and PID at every other tick (1000 Hz), non-critical tasks every 10th tick (100 Hz). This deterministic structure eliminates context-switching overhead and bounds worst-case execution time."/>
            <FCP c="Strict layer isolation: raw IMU bytes never flow directly into estimation or control code. The sensor layer exposes only calibrated float values in physical units (°/s, g). The estimation layer exposes only attitude angles (°). The control layer outputs only motor commands (%). This boundary structure allows hardware-in-the-loop simulation by replacing the sensor layer with a model." d={.08}/>
          </div>
          <div>
            <FCP c="The application layer handles all system-level concerns: RC input parsing, arming/disarming state machine, battery voltage monitoring, and telemetry formatting. Strict separation from the control layer means a communication failure can trigger a safe response without corrupting the control loop state."/>
            <div style={{marginTop:16}}>
              <motion.div style={{display:"flex",flexWrap:"wrap",gap:8,alignItems:"center"}} variants={ST} initial="hidden" whileInView="show" viewport={VIS}>
                {["RC Input","IMU Read (1kHz)","Calibration + DLPF","Madgwick (1000Hz)","Outer PID (1000Hz)","Inner PID (1000Hz)","Motor Mixer","OneShot125 PWM"].map((s,i)=>(
                  <span key={i} style={{display:"inline-flex",alignItems:"center",gap:8}}>
                    <motion.span variants={IT} style={{padding:"9px 16px",borderRadius:999,border:"1px solid rgba(0,212,255,.3)",background:"rgba(0,212,255,.07)",fontFamily:"'JetBrains Mono',monospace",fontSize:11.5,color:"#fff",whiteSpace:"nowrap"}}>{s}</motion.span>
                    {i < 7 && <motion.span variants={IT} style={{color:"var(--cy)",fontSize:13,opacity:.7}}>→</motion.span>}
                  </span>
                ))}
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// 04 — Sensor Processing
function S04_Sensors() {
  return (
    <section className="fcs" id="fc04">
      <div className="fcs__inner">
        <div className="fcs__ghost">04</div>
        <FCSH num="04" eye="Signal Conditioning" title="Sensor" acc="Processing"
          sub="Three noise sources suppressed before sensor data enters the estimation pipeline: high-frequency vibration, low-frequency bias drift, and quantisation noise."/>
        <div className="fc-two" style={{marginBottom:36}}>
          <div>
            <FCP c="High-frequency vibration is the dominant noise source. Rotating propellers and brushless motor commutation generate mechanical vibrations from 20 Hz to several hundred Hz. These couple into the IMU through the airframe and appear as noise on both gyroscope and accelerometer outputs — the primary enemy of stable attitude estimation."/>
            <FCP c="Primary rejection: MPU9250 on-chip DLPF at 188 Hz cutoff. Secondary: software-level exponential moving average (EMA) on the accelerometer before Madgwick fusion. The gyroscope is left at DLPF bandwidth — the Madgwick filter's accelerometer-correction handles low-frequency drift without a second filter stage." d={.08}/>
          </div>
          <div>
            <FCP c="Gyroscope bias drift is a slow, temperature-dependent offset causing the integrated attitude estimate to rotate even when stationary. Static calibration at startup removes mean bias; Madgwick's accelerometer correction suppresses residual drift continuously during flight."/>
            <FCP c="Quantisation noise arises from the 16-bit ADC — approximately 0.061 °/s per LSB at ± 2000 °/s. This is below the noise floor of the vibration problem and requires no specific mitigation beyond the DLPF already in place." d={.08}/>
          </div>
        </div>
        <SignalViz/>
        <FreqBars/>
      </div>
    </section>
  );
}

// 05 — Sensor Fusion (Madgwick)
function S05_Madgwick() {
  return (
    <section className="fcs fcs--alt" id="fc05">
      <div className="fcs__inner">
        <div className="fcs__ghost">05</div>
        <FCSH num="05" eye="State Estimation" title="Sensor Fusion —" acc="Madgwick Filter"
          sub="Madgwick 6DOF sensor fusion — combining gyroscope and accelerometer via gradient descent optimisation to produce roll and pitch angles with fast response and bounded long-term drift."/>
        <div className="fc-two">
          <div>
            <FCP c="The Madgwick filter maintains orientation as a unit quaternion q = [q₀, q₁, q₂, q₃] and updates it at each time step with two contributions: (1) gyroscope integration for fast response, and (2) accelerometer-based gradient descent correction for drift suppression."/>
            <FCP c="Gyroscope contribution: q̇_ω = ½ · q ⊗ [0, ωₓ, ωᵧ, ωz]. Fast and accurate short-term, but accumulates drift. Accelerometer correction: gradient descent that drives the estimated gravity vector (from quaternion) toward measured gravitational acceleration. The free parameter β = 0.01 controls the balance." d={.08}/>
            <div className="fc-code" style={{marginTop:12}}>
              <span style={{color:"rgba(0,212,255,.5)"}}>// Madgwick 6DOF update (simplified)</span>{"\n"}
              q_dot_w = <span style={{color:"#89d0ff"}}>0.5f</span> * q_mult(q, [<span style={{color:"#89d0ff"}}>0</span>,gx,gy,gz]);{"\n"}
              f = [<span style={{color:"#89d0ff"}}>2</span>*(q1*q3-q0*q2)-ax,{"\n"}
              {"     "}<span style={{color:"#89d0ff"}}>2</span>*(q0*q1+q2*q3)-ay,{"\n"}
              {"     "}<span style={{color:"#89d0ff"}}>2</span>*(.5f-q1*q1-q2*q2)-az];{"\n"}
              step = J_T * f; <span style={{color:"rgba(0,212,255,.5)"}}>// gradient direction</span>{"\n"}
              q   += (q_dot_w - beta*step) * dt;{"\n"}
              q    = normalise(q);{"\n"}
              roll  = atan2(<span style={{color:"#89d0ff"}}>2</span>*(q0*q1+q2*q3),<span style={{color:"#89d0ff"}}>1</span>-<span style={{color:"#89d0ff"}}>2</span>*(q1*q1+q2*q2));{"\n"}
              pitch = asin(<span style={{color:"#89d0ff"}}>2</span>*(q0*q2-q3*q1));
            </div>
            <div style={{display:"grid",gap:10,marginTop:24}}>
              {[
                {icon:"⚡",title:"β = 0.01 Selected",body:"Experimentally tuned for hover: fast enough to track rapid attitude changes, low enough to reject accelerometer vibration noise during motor operation."},
                {icon:"📍",title:"Drift Bounded",body:"Accelerometer correction continuously removes gyro drift accumulation. Long-term attitude estimate remains within ±0.5° of true orientation during steady hover."},
                {icon:"🖩",title:"~30µs Execution",body:"6DOF Madgwick executes in approximately 30 microseconds on the Teensy 4.0 FPU — leaving ample headroom for PID and all other tasks at 1000 Hz."},
              ].map((c,i)=><FCCard key={i} {...c} d={i*.07}/>)}
            </div>
          </div>
          <div>
            <div style={{display:"flex",justifyContent:"center",marginBottom:28}}>
              <ArtificialHorizon/>
            </div>
            <FCImg src="/images/madgwick-filter.png" alt="Madgwick Filter Block Diagram"/>
          </div>
        </div>
      </div>
    </section>
  );
}

// 06 — Flight Control System
function S06_Control() {
  return (
    <section className="fcs" id="fc06">
      <div className="fcs__inner">
        <div className="fcs__ghost">06</div>
        <FCSH num="06" eye="Control Law" title="Cascaded PID" acc="Control System"
          sub="Two-stage cascaded PID architecture: outer attitude loop (angle error → rate setpoint) and inner rate loop (rate error → motor command). Separation is fundamental to stability and disturbance rejection."/>
        <PIDDiagram/>
        <div className="fc-two" style={{marginTop:36}}>
          <div>
            <FCP c="Outer loop (1000 Hz) computes error between commanded angle (±30° from RC stick) and Madgwick-estimated angle. Passes through PID to produce rate setpoint:"/>
            <div className="fc-code">
              <span style={{color:"rgba(0,212,255,.5)"}}>// Outer loop — Attitude controller</span>{"\n"}
              e_angle  = theta_ref - theta_madgwick;{"\n"}
              I_outer += e_angle * dt;<span style={{color:"rgba(0,212,255,.5)"}}> // anti-windup applied</span>{"\n"}
              omega_ref = Kp_o*e_angle{"\n"}
              {"          "}+ Ki_o*I_outer{"\n"}
              {"          "}+ Kd_o*(e_angle - e_prev)/dt;
            </div>
            <FCP c="Inner loop (1000 Hz) uses the direct gyroscope measurement — a clean, high-bandwidth signal. Computes rate error and generates motor delta:" d={.08}/>
            <div className="fc-code">
              <span style={{color:"rgba(0,212,255,.5)"}}>// Inner loop — Rate controller</span>{"\n"}
              e_rate    = omega_ref - omega_gyro;{"\n"}
              I_inner  += e_rate * dt;{"\n"}
              delta_mtr = Kp_i*e_rate{"\n"}
              {"          "}+ Ki_i*I_inner{"\n"}
              {"          "}+ Kd_i*(e_rate - e_prev)/dt;
            </div>
          </div>
          <div>
            <FCP c="The cascaded architecture's fundamental advantage: the inner loop derivative term receives actual angular velocity directly from the gyroscope — a direct, clean measurement — rather than numerically differentiating the noisy angle signal. This dramatically improves damping quality."/>
            <FCP c="Anti-windup protection clamps both integrators when motor outputs saturate. Without anti-windup, the integral accumulates during saturation periods — causing overshoot when the saturation condition clears." d={.08}/>
            <PIDResponse/>
          </div>
        </div>
        <div style={{marginTop:48}}>
          <FCImg src="/images/flight-controller-architecture.png"
            alt="Complete Flight Controller Block Diagram"/>
          <div style={{marginTop:12}}>
            <p style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,letterSpacing:".15em",textTransform:"uppercase",color:"rgba(0,212,255,.4)",marginBottom:4}}>Complete Flight Controller Block Diagram</p>
            <p style={{fontSize:13,lineHeight:1.65,color:"rgba(255,255,255,.45)"}}>Full signal flow from RC receiver through desired-state generation, auto-level, setpoint filter, cascaded PID loops, motor mixer, and ESC — with IMU/Madgwick feedback closing the loop.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

// 07 — Stabilization Techniques
function S07_Stabilization() {
  return (
    <section className="fcs fcs--alt" id="fc07">
      <div className="fcs__inner">
        <div className="fcs__ghost">07</div>
        <FCSH num="07" eye="Active Stabilization" title="Stabilization" acc="Techniques"
          sub="Five complementary techniques — spanning signal processing, state estimation, and control — working together to maintain hover stability against sensor noise, vibration, and aerodynamic disturbances."/>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:12}}>
          {[
            {icon:"🧭",title:"Madgwick 6DOF Fusion",body:"Gyroscope + accelerometer combined via gradient descent. β = 0.01 provides fast response with bounded drift. Output: roll and pitch angles in degrees at 1000 Hz."},
            {icon:"〰",title:"DLPF at 188 Hz",body:"On-chip digital low-pass filter removes motor vibration harmonics (80–150 Hz typical) while preserving the useful attitude rate signal bandwidth for control."},
            {icon:"🔁",title:"Cascaded PID Control",body:"Outer attitude loop (accuracy) + inner rate loop (bandwidth). Separation allows each loop to be optimised independently — the key to stable hover."},
            {icon:"📊",title:"Throttle PID Attenuation",body:"All PID gains scale linearly above a configured throttle threshold. Prevents over-actuation at high throttle where aerodynamic damping increases with rotor speed."},
            {icon:"⚖",title:"Tricopter Motor Mixer",body:"Roll/pitch corrections distributed across all three motors using geometry-derived mixing matrix. Rear motor also receives yaw via tilt servo without roll/pitch coupling."},
            {icon:"🛡",title:"Anti-Windup Protection",body:"Both inner and outer integrators clamped at actuator saturation limits — preventing oscillatory overshoot on recovery from aggressive manoeuvres."},
          ].map((c,i)=><FCCard key={i} {...c} d={i*.06}/>)}
        </div>
      </div>
    </section>
  );
}

// 08 — PID Tuning
function S08_Tuning() {
  return (
    <section className="fcs fcs--mid" id="fc08">
      <div className="fcs__inner">
        <div className="fcs__ghost">08</div>
        <FCSH num="08" eye="Gain Tuning" title="PID" acc="Optimization"
          sub="Systematic experimental gain tuning — structured iterative process guided by observed flight behaviour and captured telemetry. Inner rate loop first, outer attitude loop second."/>
        <div className="fc-two">
          <div>
            <FCP c="PID tuning begins with the inner rate loop in isolation (outer loop disabled). Kp is increased from zero until sustained oscillation appears — the Ziegler–Nichols ultimate gain. Kp is backed off 30%, establishing bandwidth without instability. Kd is introduced to damp oscillation to critical damping. Ki is added last at a low value sufficient to eliminate steady-state rate error without causing windup."/>
            <FCP c="Outer attitude loop gains are then tuned with the inner loop already stable. Kp_outer determines how aggressively angle error generates a rate setpoint — too high: inner loop saturation; too low: sluggish attitude response. Optimal value identified from step-response telemetry analysis." d={.08}/>
            <FCP c="TPA (Throttle PID Attenuation) is tuned by observing oscillation behaviour at full throttle versus hover throttle. Without TPA, hover-tuned gains produce oscillation at high throttle because aerodynamic damping increases with rotor speed." d={.16}/>
          </div>
          <div style={{display:"grid",gap:10}}>
            {[
              {icon:"①",title:"Rate Kp — Bandwidth",body:"Increase until oscillation. Back off 30%. Establishes the control bandwidth ceiling without instability."},
              {icon:"②",title:"Rate Kd — Damping",body:"Add derivative until critically damped. Prevents high-frequency noise amplification by capping Kd relative to sensor bandwidth."},
              {icon:"③",title:"Rate Ki — Accuracy",body:"Small integral value eliminates steady-state rate error. Kept minimal — excessive Ki causes windup oscillation."},
              {icon:"④",title:"Attitude Kp — Response",body:"Enable outer loop. Tune for fast angle step response with ≤10% overshoot as seen in telemetry log data."},
              {icon:"⑤",title:"TPA — Throttle Consistency",body:"Enable if oscillation appears at high throttle. Tune breakpoint and slope until dynamic behaviour matches hover."},
            ].map((c,i)=><FCCard key={i} {...c} d={i*.06}/>)}
          </div>
        </div>
      </div>
    </section>
  );
}

// 09 — Experimental Testing & Videos
function S09_Testing() {
  return (
    <section className="fcs" id="fc09">
      <div className="fcs__inner">
        <div className="fcs__ghost">09</div>
        <FCSH num="09" eye="Validation" title="Experimental Testing &" acc="Results"
          sub="Bottom-up integration test programme: component validation → subsystem verification → system integration → tethered hover → free hover. Each phase gates the next."/>
        <div className="fc-two" style={{marginBottom:40}}>
          <div style={{display:"grid",gap:12}}>
            {[
              {icon:"📡",title:"Sensor Calibration Tests",body:"Static gyro bias: 2000-sample average. Accelerometer alignment against known gravity. Temperature stability over 30-minute warm-up."},
              {icon:"🧭",title:"IMU Validation Tests",body:"Dynamic rotation tests comparing Madgwick output to known angular displacements. Drift measurement over 60-second static holds."},
              {icon:"🔁",title:"Control Loop Verification",body:"Hardware-in-the-loop with injected attitude and rate errors. Step response measurement. Identified a yaw correction sign error — prevented a flight crash."},
              {icon:"⚖",title:"Motor Mixer Validation",body:"Static thrust measurement on test stand with force gauges. Verified roll/pitch/yaw corrections produce expected differential thrust."},
              {icon:"🚁",title:"Tethered Hover Tests",body:"Physical tether constrains translation while allowing free rotation. PID gains tuned iteratively in real aerodynamic environment without risk of uncontrolled excursion."},
              {icon:"📊",title:"Free Hover Tests",body:"Untethered hover with telemetry logging. Roll and pitch angle variance measured over 30-second sessions. CG assessment via trim control input observation."},
            ].map((c,i)=><FCCard key={i} {...c} d={i*.06}/>)}
          </div>
          <div>
            <FCHi title="Testing Philosophy"
              body="The most valuable test investment was not flight time but the telemetry infrastructure. Post-flight data analysis consistently revealed issues invisible to real-time observation — integrator saturation, TPA misfires, brief sensor dropouts — that would otherwise have required many more flight iterations to diagnose."/>
            <div style={{marginTop:24}}>
              <FCImg src="/assets/flight-controller/hover-test-rig.jpg" alt="Hover Test Rig"
                callouts={[
                  {x:"50%",y:"35%",l:"Tether Rig",s:"Constrained hover testing",side:"r"},
                ]}/>
            </div>
            <div style={{marginTop:16}}>
              <FCImg src="/assets/flight-controller/aircraft-3d-print-finished.jpg" alt="Finished 3D Printed Aircraft"/>
            </div>
          </div>
        </div>

        {/* Testing Videos */}
        <motion.div {...fu(.1)}>
          <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,letterSpacing:".22em",textTransform:"uppercase",color:"rgba(0,212,255,.5)",marginBottom:24,display:"flex",alignItems:"center",gap:12}}>
            <span style={{width:28,height:1,background:"rgba(0,212,255,.3)",display:"inline-block"}}/>
            Flight Test Videos
          </div>
          <div style={{gap:20}} className="fc-two">
            <div>
              <FCVideo src="/assets/videos/initial-flight-test.mp4" label="Initial Flight Test"/>
              <FCVideo src="/assets/videos/roll-tuning-test.mp4" label="Roll Axis Tuning"/>
            </div>
            <div>
              <FCVideo src="/assets/videos/roll-pitch-tuning-test.mp4" label="Roll + Pitch Combined Tuning"/>
              <FCVideo src="/assets/videos/final-flight-test.mp4" label="Final Flight Test — Free Hover"/>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

// 10 — Engineering Challenges
function S10_Challenges() {
  return (
    <section className="fcs fcs--alt" id="fc10">
      <div className="fcs__inner">
        <div className="fcs__ghost">10</div>
        <FCSH num="10" eye="Problem-Solving" title="Engineering" acc="Challenges"
          sub="Every significant engineering project surfaces problems unforeseen in the design phase. These are the real lessons — each challenge documented with its root cause and resolution."/>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:12}}>
          {[
            {icon:"🌀",title:"Gyroscope Drift",body:"Initial β too high — accelerometer correction suppressed valid attitude changes. Reduced β to 0.01 and validated against complementary filter as secondary reference."},
            {icon:"📡",title:"Sensor Vibration Noise",body:"Motor vibration coupled through airframe into IMU. Resolved: DLPF adjusted to 188 Hz, soft silicone mounts added between motor arms and central frame."},
            {icon:"🎚",title:"PID Tuning Without Telemetry",body:"Initial tuning iterations were ineffective without quantitative feedback. Resolved: UART telemetry + ground-side logger enabled step response analysis and structured refinement."},
            {icon:"↕",title:"Pitch Axis Sign Error",body:"Coordinate frame inconsistency caused pitch correction to oppose the error rather than correct it. Caught during bench HIL testing from step response direction. Prevented a flight crash."},
            {icon:"🛸",title:"Self-Sustained Oscillations",body:"Kd too high relative to sensor bandwidth — derivative term amplified noise faster than mechanical system could respond. Reduced Kd, widened DLPF, re-tuned sequence."},
            {icon:"⚖",title:"CG Offset",body:"CG 15 mm aft of target. Pitch PID required large trim offset. Resolved: battery repositioned forward, small ballast mass added, CG verified within 5 mm of target."},
            {icon:"🏗",title:"3D Print Cycle Overhead",body:"Structural modifications required 4–8 hour reprint cycles. Managed by maintaining digital part version inventory and batching reprints to amortise machine time."},
            {icon:"⚙",title:"Hardware Constraints",body:"No dedicated PID rig for safe gain calibration. Tethered hover methodology de-risked the most dangerous tuning iterations and allowed safe iterative gain adjustment."},
          ].map((c,i)=><FCCard key={i} {...c} d={i*.05}/>)}
        </div>
      </div>
    </section>
  );
}

// 11 — Results & Achievements
function S11_Results() {
  const ref  = useRef(null);
  const seen = useInView(ref, {once:true,amount:.3});
  return (
    <section className="fcs fcs--mid" id="fc11">
      <div className="fcs__inner" ref={ref}>
        <div className="fcs__ghost">11</div>
        <FCSH num="11" eye="Project Status" title="Results &" acc="Achievements"
          sub="Full operational capability across the flight control subsystem — with the core engineering objectives validated in hardware through tethered and free hover flight testing."/>
        <div className="fc-two" style={{marginBottom:40}}>
          <div>
            <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,letterSpacing:".18em",textTransform:"uppercase",color:"#5fd38a",marginBottom:18}}>✓ Completed</div>
            <FCBul green items={[
              "Functional custom flight controller (Teensy 4.0 · 600 MHz)",
              "Accurate roll angle estimation via Madgwick 6DOF filter",
              "Accurate pitch angle estimation via Madgwick 6DOF filter",
              "Stable sensor fusion with bounded long-term drift",
              "Operational cascaded PID controller (outer + inner loop)",
              "Functional tricopter motor mixer with geometry-correct allocation",
              "Validated hover test platform — tethered and free flight",
              "Anti-windup protection on both PID integrators",
              "Throttle PID Attenuation across the hover envelope",
            ]}/>
          </div>
          <div>
            <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,letterSpacing:".18em",textTransform:"uppercase",color:"rgba(255,255,255,.32)",marginBottom:18}}>◯ In Progress</div>
            <FCBul items={[
              "Further pitch axis PID optimisation and step response refinement",
              "Hover performance tuning under variable wind conditions",
              "Additional free-flight test sessions for statistical validation",
              "Yaw control improvement — rear servo calibration refinement",
              "Thermal IMU bias characterisation at operating temperature range",
            ]}/>
            <FCHi d={.2} title="Development Milestone"
              body="First stable free hover achieved — the critical milestone validating the complete flight control stack from IMU acquisition through motor outputs. Remaining work focuses on refinement and robustness rather than fundamental capability gaps."/>
          </div>
        </div>
        <div className="fc-metrics">
          {[{to:600,suf:" MHz",l:"MCU Clock"},{to:1000,suf:" Hz",l:"Control Rate"},{to:6,suf:" DOF",l:"Sensor Fusion"},{to:3,suf:"×",l:"Motors"}].map((m,i)=>(
            <div className="fc-metric" key={i}>
              <div className="fc-metric__v"><CountUp to={m.to} suf={m.suf} run={seen}/></div>
              <div className="fc-metric__l">{m.l}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Footer ────────────────────────────────────────────────────────────────
function FCFooter() {
  return (
    <footer className="fc-footer">
      <div className="fc-footer__brand">STORK VTOL — FLIGHT CONTROLLER</div>
      <div style={{display:"flex",gap:20,flexWrap:"wrap"}}>
        <Link to="/" style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:"rgba(255,255,255,.28)",letterSpacing:".1em",textDecoration:"none",transition:"color .25s"}}
          onMouseEnter={e=>e.target.style.color="var(--cy)"}
          onMouseLeave={e=>e.target.style.color="rgba(255,255,255,.28)"}>Home</Link>
        <Link to="/ai-traffic-monitoring" style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:"rgba(255,255,255,.28)",letterSpacing:".1em",textDecoration:"none",transition:"color .25s"}}
          onMouseEnter={e=>e.target.style.color="var(--cy)"}
          onMouseLeave={e=>e.target.style.color="rgba(255,255,255,.28)"}>AI Traffic</Link>
        <Link to="/ground-station" style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:"rgba(255,255,255,.28)",letterSpacing:".1em",textDecoration:"none",transition:"color .25s"}}
          onMouseEnter={e=>e.target.style.color="var(--cy)"}
          onMouseLeave={e=>e.target.style.color="rgba(255,255,255,.28)"}>Ground Station</Link>
      </div>
      <div className="fc-footer__copy">
        <span className="fc-footer__live"/>
        Custom Flight Control System · 2026
      </div>
      <DesignerCredit/>
    </footer>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────
export default function FlightControllerPage() {
  return (
    <div className="fc">
      <Cursor/>
      <FCScrollBar/>
      <FCNav/>

      {/* Hero */}
      <div className="fc-hero">
        <div className="fc-hero__grid"/>
        <div className="fc-hero__glow"/>
        <div className="fc-hero__scan"/>
        {["tl","tr","bl","br"].map(p=>(
          <motion.div key={p} className={`fc-hud-c fc-hud-c--${p}`}
            initial={{opacity:0,scale:.7}} animate={{opacity:1,scale:1}}
            transition={{delay:.6,duration:.7,ease:EX}}/>
        ))}
        <motion.div className="fc-hero__ct"
          initial={{opacity:0,y:30}} animate={{opacity:1,y:0}}
          transition={{delay:.3,duration:1,ease:EX}}>
          <p className="fc-hero__eye">Custom Flight Control System · Teensy 4.0 · 2026</p>
          <h1 className="fc-hero__h1">
            Flight<br/>
            <span>Controller</span>
          </h1>
          <p className="fc-hero__sub">
            A fully custom cascaded PID flight control system built from the hardware layer up — featuring Madgwick 6DOF sensor fusion, dual-loop PID, tricopter motor mixing, and OneShot125 ESC output at 1000 Hz on a Cortex-M7 platform.
          </p>
          <div className="fc-hero__strip">
            {[
              {v:"600",em:" MHz",l:"MCU Clock"},
              {v:"1000",em:" Hz",l:"PID Rate"},
              {v:"6",em:" DOF",l:"Sensor Fusion"},
              {v:"OS125",em:"",l:"ESC Protocol"},
            ].map((s,i)=>(
              <div className="fc-hero__stat" key={i}>
                <div className="fc-hero__stat-v">{s.v}<em>{s.em}</em></div>
                <div className="fc-hero__stat-l">{s.l}</div>
              </div>
            ))}
          </div>
        </motion.div>
        <div className="fc-hero__scroll">
          <div className="fc-hero__scroll-lbl">Scroll</div>
          <motion.div className="fc-hero__scroll-line"
            animate={{scaleY:[0,1,0]}} transition={{duration:2.2,repeat:Infinity,ease:"easeInOut"}}/>
        </div>
      </div>

      <S01_Hardware/>
      <S02_Electronics/>
      <S03_Software/>
      <S04_Sensors/>
      <S05_Madgwick/>
      <S06_Control/>
      <S07_Stabilization/>
      <S08_Tuning/>
      <S09_Testing/>
      <S10_Challenges/>
      <S11_Results/>
      <FCFooter/>
    </div>
  );
}
