// STORK VTOL — Home Page
// Project Overview · Development Journey · Manufacturing · Awards · Results
import { useEffect, useRef, useState, useCallback } from "react";
import {
  motion, useScroll, useTransform,
  useMotionValue, useSpring, useInView,
} from "framer-motion";
import { Link } from "react-router-dom";
import "./App.css";
import DesignerCredit from "./components/DesignerCredit";

// ── Constants ─────────────────────────────────────────────────────────────
const EX  = [0.16, 1, 0.3, 1];
const VIS = { once:true, amount:0.12 };
const fu  = (d=0) => ({ initial:{opacity:0,y:36}, whileInView:{opacity:1,y:0}, transition:{delay:d,duration:.8,ease:EX}, viewport:VIS });
const fi  = (d=0) => ({ initial:{opacity:0}, whileInView:{opacity:1}, transition:{delay:d,duration:.8}, viewport:VIS });
const ST  = { hidden:{}, show:{ transition:{ staggerChildren:.07 } } };
const IT  = { hidden:{opacity:0,y:26}, show:{opacity:1,y:0,transition:{duration:.72,ease:EX}} };

// Home page sections for chapter nav
const SIDS = ["s01","s02","s03","s04","s05","s-awards","s22","s23","s24"];

// ── Global chrome ──────────────────────────────────────────────────────────
function ScrollBar() {
  const { scrollYProgress } = useScroll();
  return <motion.div className="scroll-bar" style={{ scaleX: scrollYProgress }}/>;
}
function Grain() { return <div className="grain" aria-hidden/>; }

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

function ChapterNav() {
  const [active, setActive] = useState("s01");
  useEffect(() => {
    const obs = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id); }),
      { threshold:0.35 }
    );
    SIDS.forEach(id => { const el = document.getElementById(id); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, []);
  return (
    <nav className="ch-nav">
      {SIDS.map(id => (
        <a key={id} className={`ch-nav__dot${active===id?" ch-nav__dot--active":""}`}
          href={`#${id}`} title={id.toUpperCase()} data-m/>
      ))}
    </nav>
  );
}

function Loader({ onDone }) {
  const [ct, setCt] = useState(0);
  useEffect(() => {
    const dur=2400, t0=performance.now(); let raf;
    const tick = n => { const p=Math.min((n-t0)/dur,1); setCt(Math.floor(p*100)); if(p<1) raf=requestAnimationFrame(tick); else setTimeout(onDone,460); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  },[onDone]);
  return (
    <motion.div className="loader" animate={ct>=100?{opacity:0,pointerEvents:"none"}:{}} transition={{duration:.45}}>
      <div className="loader__top">STORK VTOL // Aerospace Engineering Documentary · 2026</div>
      <div className="loader__center">
        <div className="loader__title">STORK</div>
        <div className="loader__sub">INITIALISING FLIGHT SYSTEMS</div>
      </div>
      <div className="loader__bottom">
        <div className="loader__count">{String(ct).padStart(3,"0")}</div>
        <div className="loader__bar-wrap"><div className="loader__bar" style={{width:`${ct}%`}}/></div>
      </div>
    </motion.div>
  );
}

function Nav() {
  const [sc, setSc] = useState(false);
  useEffect(() => {
    const fn = () => setSc(window.scrollY>80);
    window.addEventListener("scroll",fn,{passive:true}); return ()=>window.removeEventListener("scroll",fn);
  },[]);
  return (
    <motion.nav className="nav" initial={{opacity:0,y:-20}} animate={{opacity:1,y:0}} transition={{delay:1.5,duration:1,ease:EX}}>
      <div className={`nav__pill${sc?" nav__pill--sc":""}`}>
        <a href="#" className="nav__brand" data-m><span className="nav__mark">S</span>STORK VTOL</a>
        <span className="nav__sep"/>
        {[
          ["Flight Controller","/flight-controller"],
          ["AI Traffic","/ai-traffic-monitoring"],
          ["Ground Station","/ground-station"],
        ].map(([l,h])=>(
          <Link key={l} to={h} className="nav__a" data-m>{l}</Link>
        ))}
      </div>
    </motion.nav>
  );
}

// ── Shared layout primitives ───────────────────────────────────────────────
function SH({ num, eye, title, acc, sub, xl }) {
  return (
    <div className="sh">
      <motion.div className="sh__meta" {...fi()}>
        <span className="sh__num">{num}</span><span className="sh__rule"/><span className="sh__eye">{eye}</span>
      </motion.div>
      <motion.h2 className={`sh__title${xl?" sh__title--xl":""}`} {...fu(.06)}>
        {title}{acc && <> <span className="sh__acc">{acc}</span></>}
      </motion.h2>
      {sub && <motion.p className="sh__sub" {...fu(.14)}>{sub}</motion.p>}
    </div>
  );
}
function GN({ n }) { return <div className="ghost-num">{n}</div>; }
function P({ c, d=0 }) { return <motion.p className="p" {...fu(d)}>{c}</motion.p>; }
function Card({ icon, title, body, d=0 }) {
  return (
    <motion.div className="card" {...fu(d)}>
      <div className="card__icon">{icon}</div>
      <div><p className="card__title">{title}</p><p className="card__body">{body}</p></div>
    </motion.div>
  );
}
function Bul({ items, green }) {
  return (
    <motion.ul className="bul" variants={ST} initial="hidden" whileInView="show" viewport={VIS}>
      {items.map((it,i)=>(
        <motion.li key={i} variants={IT}>
          <span className={`bul__dot${green?" bul__dot--g":""}`}/>
          <span className="bul__txt">{it}</span>
        </motion.li>
      ))}
    </motion.ul>
  );
}
function Spec({ rows }) {
  return (
    <motion.table className="spec" {...fu(.08)}>
      <tbody>
        {rows.map(([k,v],i)=>(
          <tr key={i}><td className="spec__k">{k}</td><td className="spec__v">{v}</td></tr>
        ))}
      </tbody>
    </motion.table>
  );
}
function HCard({ title, body, d=0 }) {
  return (
    <motion.div className="hcard" {...fu(d)}>
      <p className="hcard__title">{title}</p>
      <p className="hcard__body">{body}</p>
    </motion.div>
  );
}

// ── Hardware Architecture Diagram ──────────────────────────────────────────
function HWDiagram() {
  const GRP = [
    {lbl:"SENSORS & INPUT",    col:"rgba(78,133,191,.11)",  bd:"rgba(78,133,191,.3)",
      items:[{n:"MPU9250 IMU",d:"3-axis gyro + accel · I2C"},{n:"RC Receiver",d:"PWM · Roll/Pitch/Yaw/Throttle"}]},
    {lbl:"FLIGHT CONTROLLER",  col:"rgba(95,211,138,.07)",  bd:"rgba(95,211,138,.3)",
      items:[{n:"Teensy 4.0",d:"600 MHz Cortex-M7 · FPU"},{n:"Madgwick Filter",d:"6DOF · 1000 Hz"},{n:"Cascaded PID",d:"Outer+Inner · 1000 Hz"},{n:"Motor Mixer",d:"Tricopter allocation"}]},
    {lbl:"ACTUATORS",          col:"rgba(239,135,68,.07)",  bd:"rgba(239,135,68,.3)",
      items:[{n:"ESC × 3",d:"OneShot125 · brushless"},{n:"Motor × 3",d:"2 front + 1 rear tilt"}]},
    {lbl:"AI PAYLOAD",         col:"rgba(168,85,247,.07)",  bd:"rgba(168,85,247,.3)",
      items:[{n:"Raspberry Pi 5",d:"BCM2712 · 8GB LPDDR4X"},{n:"Camera Module",d:"1080p · 30fps · CSI-2"},{n:"YOLOv8 + ByteTrack",d:"Real-time detection + tracking"}]},
  ];
  return (
    <div className="diag">
      <motion.div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:12}} variants={ST} initial="hidden" whileInView="show" viewport={VIS}>
        {GRP.map((g,gi)=>(
          <motion.div key={gi} variants={IT} style={{background:g.col,border:`1px solid ${g.bd}`,borderRadius:12,padding:"16px 14px"}}>
            <div style={{fontFamily:"var(--mono)",fontSize:8.5,letterSpacing:".18em",textTransform:"uppercase",color:"rgba(255,255,255,.32)",marginBottom:12}}>{g.lbl}</div>
            {g.items.map((it,ii)=>(
              <div key={ii} style={{padding:"9px 11px",background:"rgba(255,255,255,.04)",border:"1px solid rgba(255,255,255,.08)",borderRadius:8,marginBottom:8}}>
                <div style={{fontFamily:"var(--sans)",fontSize:12.5,fontWeight:600,color:"#fff",marginBottom:3}}>{it.n}</div>
                <div style={{fontFamily:"var(--mono)",fontSize:9.5,color:"rgba(255,255,255,.35)"}}>{it.d}</div>
              </div>
            ))}
          </motion.div>
        ))}
      </motion.div>
      <motion.div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(110px,1fr))",gap:8,marginTop:10,borderTop:"1px solid rgba(255,255,255,.07)",paddingTop:10}} {...fi(.2)}>
        {[["I2C 400kHz","IMU ↔ FC"],["PWM Capture","RC ↔ FC"],["OneShot125","FC ↔ ESC"],["UART Serial","FC ↔ Pi 5"],["CSI-2","Camera ↔ Pi"],["USB 3.0","Debug/Config"]].map(([p,d],i)=>(
          <div key={i} style={{textAlign:"center",padding:"9px 8px",background:"rgba(255,255,255,.025)",borderRadius:8,border:"1px solid rgba(255,255,255,.07)"}}>
            <div style={{fontFamily:"var(--mono)",fontSize:10.5,fontWeight:600,color:"var(--accent-l)",marginBottom:3}}>{p}</div>
            <div style={{fontFamily:"var(--mono)",fontSize:9,color:"rgba(255,255,255,.32)"}}>{d}</div>
          </div>
        ))}
      </motion.div>
    </div>
  );
}

// ── Count-up number ────────────────────────────────────────────────────────
function CountUp({ to, suf, run }) {
  const [v,setV] = useState(0);
  useEffect(()=>{
    if(!run)return;
    let raf; const t0=performance.now(),dur=1600;
    const tick=n=>{const p=Math.min((n-t0)/dur,1); setV(to*(1-Math.pow(1-p,3))); if(p<1)raf=requestAnimationFrame(tick);};
    raf=requestAnimationFrame(tick); return ()=>cancelAnimationFrame(raf);
  },[run,to]);
  return <>{to>10?Math.round(v):v.toFixed(1)}<span className="ss__suf">{suf}</span></>;
}

// ── Award photo card ───────────────────────────────────────────────────────
function AwardPhoto({ src, alt, caption }) {
  const ref  = useRef(null);
  const seen = useInView(ref, {once:true,amount:.2});
  return (
    <motion.div ref={ref}
      style={{borderRadius:12,overflow:"hidden",border:"1px solid rgba(255,255,255,.08)",position:"relative"}}
      initial={{opacity:0,y:20}} animate={seen?{opacity:1,y:0}:{}} transition={{duration:.7,ease:EX}}>
      <img src={src} alt={alt} style={{width:"100%",height:"auto",display:"block"}}/>
      {caption && (
        <div style={{padding:"10px 14px",fontFamily:"var(--mono)",fontSize:10,letterSpacing:".12em",color:"rgba(255,255,255,.4)",background:"rgba(0,0,0,.4)",textTransform:"uppercase"}}>
          {caption}
        </div>
      )}
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────────────────────
//  HERO + STRIPS
// ─────────────────────────────────────────────────────────────────────────
function Hero() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({target:ref,offset:["start start","end start"]});
  const bgY  = useTransform(scrollYProgress,[0,1],["0%","35%"]);
  const bgSc = useTransform(scrollYProgress,[0,1],[1,1.12]);
  const fade = useTransform(scrollYProgress,[0,.65],[1,0]);
  const ctY  = useTransform(scrollYProgress,[0,1],["0%","20%"]);
  const mx = useMotionValue(0), my = useMotionValue(0);
  const sx = useSpring(mx,{stiffness:35,damping:22}), sy = useSpring(my,{stiffness:35,damping:22});
  const ix = useTransform(sx,[-.5,.5],["-16px","16px"]);
  const iy = useTransform(sy,[-.5,.5],["-9px","9px"]);
  const gx = useTransform(sx,[-.5,.5],["43%","57%"]);
  const gy = useTransform(sy,[-.5,.5],["43%","57%"]);
  const onMm = e => {
    const {width,height}=e.currentTarget.getBoundingClientRect();
    mx.set(e.clientX/width-.5); my.set(e.clientY/height-.5);
  };
  const HUD=[
    {p:"tl",l:"UNIT",  v:"STORK-001",delay:1.9},
    {p:"tr",l:"STATUS",v:"ACTIVE",    delay:2.0,live:true},
    {p:"bl",l:"MCU",   v:"TEENSY 4.0",delay:2.1},
    {p:"br",l:"CLOCK", v:"600 MHz",   delay:2.2},
  ];
  return (
    <section id="s01" className="hero" ref={ref} onMouseMove={onMm}>
      <motion.div className="hero__bg" style={{y:bgY,scale:bgSc}}>
        <motion.img src="/images/stork-hero.png" alt="STORK VTOL" className="hero__img"
          style={{x:ix,y:iy}} initial={{scale:1.18,opacity:0}} animate={{scale:1,opacity:1}}
          transition={{duration:3.5,ease:[.4,0,.2,1]}}/>
        <div className="hero__ov"/>
      </motion.div>
      <motion.div className="hero__glow" style={{background:`radial-gradient(ellipse 38% 36% at ${gx} ${gy},rgba(78,133,191,.14) 0%,transparent 70%)`}}/>
      <div className="hud">
        {["tl","tr","bl","br"].map(p=>(
          <motion.div key={p} className={`hud-c hud-c--${p}`} initial={{opacity:0,scale:.7}} animate={{opacity:1,scale:1}} transition={{delay:1.7,duration:.7,ease:EX}}/>
        ))}
        {HUD.map(({p,l,v,delay,live})=>(
          <motion.div key={p} className={`hud-d hud-d--${p}`} initial={{opacity:0}} animate={{opacity:1}} transition={{delay,duration:.7}}>
            <span className="hud-d__l">{l}</span>
            <span className={`hud-d__v${live?" hud-d__v--live":""}`}>{v}</span>
          </motion.div>
        ))}
      </div>
      <motion.div className="hero__ct" style={{y:ctY,opacity:fade}}>
        <motion.p className="hero__eye" initial={{opacity:0,letterSpacing:".18em"}} animate={{opacity:1,letterSpacing:".4em"}} transition={{delay:.5,duration:1.6,ease:EX}}>
          Custom VTOL Flight Control System · 2026
        </motion.p>
        <h1 className="hero__h1">
          {[["STORK","hero__row"],["VTOL","hero__row hero__row--g"]].map(([w,c],i)=>(
            <motion.span key={w} className={c} initial={{opacity:0,y:80}} animate={{opacity:1,y:0}} transition={{delay:.7+i*.15,duration:1.1,ease:EX}}>{w}</motion.span>
          ))}
        </h1>
        <motion.p className="hero__sub" initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:1.1,duration:1,ease:EX}}>
          An aerospace engineering documentary — covering every dimension of a custom-built VTOL platform, from hardware architecture and cascaded PID flight control to AI-powered aerial traffic monitoring.
        </motion.p>
        <motion.div className="hero__btns" initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:1.35,duration:1,ease:EX}}>
          <Link to="/flight-controller" className="btn-p" data-m>Flight Controller</Link>
          <Link to="/ai-traffic-monitoring" className="btn-o" data-m>AI Vision System</Link>
        </motion.div>
      </motion.div>
      <motion.div className="hero__scroll" initial={{opacity:0}} animate={{opacity:1}} transition={{delay:2.5,duration:1}}>
        <motion.div className="hero__scroll-bar" animate={{scaleY:[0,1,0]}} transition={{duration:2.2,repeat:Infinity,ease:"easeInOut"}}/>
        <span className="hero__scroll-l">Scroll</span>
      </motion.div>
    </section>
  );
}

function StatStrip() {
  const ref  = useRef(null);
  const seen = useInView(ref,{once:true,amount:.4});
  const DATA=[{to:600,suf:" MHz",l:"MCU Clock"},{to:3,suf:"×",l:"Motors"},{to:6,suf:" DOF",l:"Sensor Fusion"},{to:1000,suf:" Hz",l:"Control Loop"}];
  return (
    <div className="stat-strip" ref={ref}>
      {DATA.map((d,i)=>(
        <div className="ss__i" key={i}>
          <div className="ss__v"><CountUp to={d.to} suf={d.suf} run={seen}/></div>
          <div className="ss__l">{d.l}</div>
        </div>
      ))}
    </div>
  );
}

function Marquee() {
  const T=["STORK VTOL","Teensy 4.0","MPU9250","Madgwick Filter","Cascaded PID","YOLOv8","ByteTrack","Raspberry Pi 5","OneShot125","6DOF Fusion","Traffic AI","EASA VTOL"];
  const all=[...T,...T];
  return (
    <div className="mq" aria-hidden>
      <motion.div className="mq__track" animate={{x:["0%","-50%"]}} transition={{duration:26,repeat:Infinity,ease:"linear"}}>
        {all.map((t,i)=><span key={i} className="mq__item">{t}<span className="mq__sep">✦</span></span>)}
      </motion.div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────
//  HOME SECTIONS
// ─────────────────────────────────────────────────────────────────────────

// S02 — Project Overview
function S02() {
  return (
    <section id="s02" className="S">
      <div className="S__inner"><GN n="02"/>
        <SH num="02" eye="Project Foundation" title="Mission &" acc="Vision"
          sub="STORK VTOL addresses the gap between fixed roadside cameras and expensive manned aircraft — providing flexible, AI-enabled aerial traffic intelligence deployable in minutes."/>
        <div className="two">
          <div>
            <P c="Urban traffic management relies on fixed cameras and inductive loops — limited spatial coverage, high installation costs, no adaptability. STORK VTOL answers with a custom-built vertical take-off and landing platform capable of hovering at altitude for persistent, wide-area monitoring."/>
            <P c="Two tightly integrated objectives: first, a fully custom flight control system built from the hardware layer up — no commercial autopilot. Second, an AI-based computer vision subsystem running entirely onboard, delivering real-time vehicle detection, tracking, and violation analysis without ground-based compute infrastructure." d={.08}/>
            <P c="Together these systems create a professional-grade autonomous monitoring platform at a fraction of the cost of commercial UAV systems, demonstrated through embedded systems engineering, control theory, and open-source machine learning." d={.16}/>
          </div>
          <div style={{display:"grid",gap:12}}>
            {[
              {icon:"🎯",title:"Custom Flight Control",body:"Fully custom cascaded PID system — no commercial autopilot. Designed and tuned from the hardware layer up on a Teensy 4.0 at 600 MHz."},
              {icon:"🧠",title:"AI Vision System",body:"Onboard YOLOv8 + ByteTrack pipeline processing 30fps of 1080p video directly on Raspberry Pi 5 — no cloud dependency."},
              {icon:"🚦",title:"Traffic Intelligence",body:"Automated violation detection, density mapping, heatmap generation, and evidence-grade PDF + Excel reporting."},
              {icon:"🔬",title:"Open Platform",body:"Extensible architecture designed for future autonomous navigation, GPS waypoint following, and multi-aircraft coordination."},
            ].map((c,i)=><Card key={i} {...c} d={i*.08}/>)}
          </div>
        </div>
      </div>
    </section>
  );
}

// S03 — Development Journey (Aircraft Design)
function S03() {
  const bpRef  = useRef(null);
  const bpSeen = useInView(bpRef,{once:true,amount:.2});
  const {scrollYProgress} = useScroll({target:bpRef,offset:["start end","end start"]});
  const by = useTransform(scrollYProgress,[0,1],["4%","-4%"]);
  const CALLOUTS=[
    {x:"18%",y:"30%",l:"Front Motor (L)",s:"Counter-rotating",side:"r"},
    {x:"74%",y:"28%",l:"Front Motor (R)",s:"Standard rotation",side:"l"},
    {x:"50%",y:"68%",l:"Rear Tilt Motor",s:"Servo-actuated yaw",side:"r"},
    {x:"30%",y:"52%",l:"Flight Controller",s:"Teensy 4.0 · IMU",side:"r"},
  ];
  return (
    <section id="s03" className="S S--dk">
      <div className="S__inner S__inner--w"><GN n="03"/>
        <div style={{maxWidth:1200,margin:"0 auto"}}>
          <SH num="03" eye="Development Journey" title="Aircraft" acc="Design"
            sub="Custom tricopter: two counter-rotating front motors and a single servo-tilting rear motor. Selected for yaw authority, structural simplicity, and hover efficiency."/>
        </div>
        <div className="two" style={{maxWidth:1200,margin:"0 auto",alignItems:"center"}}>
          <div>
            <P c="The STORK VTOL adopts a tricopter configuration — two front motors mounted at standard symmetrical arm positions and a single rear motor on a servo-actuated tilt mechanism. Unlike quadrotors that control yaw by differentiating motor speeds, the tricopter tilts its rear motor to generate yaw torque directly — providing superior yaw authority and efficiency."/>
            <P c="The airframe uses a conventional fixed-wing fuselage layout with a tail assembly, chosen for its aerodynamic cleanliness during the planned forward-flight development phase. The centre of gravity is positioned near the geometric centre to minimise parasitic attitude moments during hover." d={.08}/>
            <Spec rows={[
              ["Configuration","Tricopter (2F + 1R)"],
              ["Yaw Control","Rear motor tilt · servo-actuated"],
              ["Motor Count","3 × brushless outrunner"],
              ["Power","4S LiPo battery"],
              ["Frame","3D-printed PLA/PETG"],
              ["CG Position","Near geometric centre"],
              ["Layout","Fixed-wing fuselage + tail"],
            ]}/>
          </div>
          <div style={{position:"relative"}} ref={bpRef}>
            <motion.div style={{y:by}}>
              <div className="bp">
                <motion.img src="/images/stork-blueprint.png" alt="STORK VTOL Blueprint" className="bp__img"
                  initial={{opacity:0}} animate={bpSeen?{opacity:1}:{}} transition={{delay:.3,duration:1.2}}/>
                <div className="bp__grid"/>
                <motion.div className="bp__scan" initial={{top:"0%"}} animate={bpSeen?{top:"105%"}:{}} transition={{delay:.7,duration:2.6,ease:"linear"}}/>
                <motion.div className="bp__curtain" initial={{scaleY:1}} animate={bpSeen?{scaleY:0}:{}} transition={{delay:.7,duration:1.9,ease:[.25,1,.5,1]}}/>
                {["tl","tr","bl","br"].map(p=>(
                  <motion.div key={p} className={`bp-corner bp-corner--${p}`} initial={{opacity:0}} animate={bpSeen?{opacity:1}:{}} transition={{delay:1.2,duration:.5}}/>
                ))}
                {CALLOUTS.map((c,i)=>(
                  <motion.div key={i} className={`callout-anno callout-anno--${c.side}`} style={{left:c.x,top:c.y}}
                    initial={{opacity:0,scale:.7}} animate={bpSeen?{opacity:1,scale:1}:{}} transition={{delay:1.4+i*.15,duration:.4,ease:EX}}>
                    <div className="callout-anno__dot"/>
                    <div className="callout-anno__box">
                      <span className="callout-anno__title">{c.l}</span>
                      <span className="callout-anno__sub">{c.s}</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

// S04 — Manufacturing Process
function S04() {
  return (
    <section id="s04" className="S">
      <div className="S__inner"><GN n="04"/>
        <SH num="04" eye="Build Process" title="Manufacturing &" acc="Assembly"
          sub="Full CAD-to-flight pipeline using FDM 3D printing — enabling rapid iteration, custom geometry, and low-cost production with no tooling overhead."/>
        <div className="two">
          <div style={{display:"grid",gap:12}}>
            {[
              {icon:"🖨",title:"FDM 3D Printing",body:"Primary structural components printed in PLA/PETG. Complex internal ribbing and lightening pockets impossible with subtractive methods."},
              {icon:"⚡",title:"Rapid Iteration",body:"Design-to-part in hours. Multiple arm, motor mount, and tail bracket versions were prototyped and evaluated within a single sprint."},
              {icon:"💰",title:"Cost Efficiency",body:"Zero tooling costs. Geometry changes can be reprinted without financial penalty — critical for a research platform in active development."},
              {icon:"🔧",title:"Modular Assembly",body:"Tool-free or single-fastener joints. Motor mounts, arm extensions, and the tail servo bracket are individually replaceable."},
              {icon:"⚖",title:"Weight Optimisation",body:"CAD-controlled infill density: solid structural zones, honeycomb infill internals — optimising strength-to-weight per part."},
              {icon:"🛡",title:"Crash Resilience",body:"Damaged components reprinted from original CAD within hours. Zero obsolescence — every part reproducible indefinitely."},
            ].map((c,i)=><Card key={i} {...c} d={i*.06}/>)}
          </div>
          <div>
            <P c="The manufacturing process begins with full parametric CAD modelling, allowing mass properties — CG position, moments of inertia — to be evaluated before any material is used. Component wall thickness, infill percentage, and print orientation are optimised per-part against structural targets."/>
            <P c="Assembly sequence: central frame core → motor arm installation → electronics bay integration → flight controller mounting → wiring harness routing → motor/ESC installation. The electronics bay mounts as a removable module for bench-level debugging without full disassembly." d={.08}/>
            {/* Aircraft assembly photo */}
            <motion.div {...fu(.18)} style={{marginTop:24,borderRadius:12,overflow:"hidden",border:"1px solid rgba(255,255,255,.08)"}}>
              <img src="/assets/home/aircraft-assembly.jpg" alt="Aircraft Assembly"
                style={{width:"100%",display:"block",height:"auto"}}/>
              <div style={{padding:"10px 14px",fontFamily:"var(--mono)",fontSize:10,letterSpacing:".12em",color:"rgba(255,255,255,.38)",background:"rgba(0,0,0,.4)",textTransform:"uppercase"}}>
                Aircraft Assembly — Electronics Integration
              </div>
            </motion.div>
          </div>
        </div>
        {/* 3D printing process video */}
        <motion.div {...fu(.1)} style={{marginTop:44}}>
          <div style={{fontFamily:"var(--mono)",fontSize:10,letterSpacing:".18em",textTransform:"uppercase",color:"rgba(137,170,204,.5)",marginBottom:14,display:"flex",alignItems:"center",gap:12}}>
            <span style={{width:28,height:1,background:"rgba(137,170,204,.3)",display:"inline-block"}}/>
            3D Printing Process
          </div>
          <div style={{maxWidth:900,width:"100%",margin:"0 auto"}}>
            <video controls muted playsInline
              style={{width:"100%",aspectRatio:"16/9",borderRadius:12,border:"1px solid rgba(255,255,255,.09)",background:"#000",display:"block",outline:"none"}}>
              <source src="/assets/videos/3d-printing-process.mp4" type="video/mp4"/>
            </video>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

// S05 — Hardware Architecture Overview
function S05() {
  return (
    <section id="s05" className="S S--dk">
      <div className="S__inner"><GN n="05"/>
        <SH num="05" eye="System Overview" title="Hardware" acc="Architecture"
          sub="Four integrated subsystems: sensing, computation, actuation, and AI payload — electrically isolated where necessary to prevent power electronics noise from coupling into sensor circuits."/>
        <HWDiagram/>
        <div className="two" style={{marginTop:40}}>
          <div>
            <P c="Power architecture: 4S LiPo (14.8V nominal) as primary source. A separate BEC-derived 5V rail powers the flight controller, IMU, and RC receiver — isolating high-frequency ESC switching noise from sensor supply rails, critical for clean IMU measurements."/>
            <P c="Communication buses: I2C at 400 kHz between Teensy and MPU9250; PWM capture on interrupt-capable pins for RC input; OneShot125 protocol for ESC output — a digital PWM variant with 125–250µs pulses providing lower latency and better noise immunity than standard 50 Hz servo PWM." d={.08}/>
          </div>
          <div>
            <P c="The Raspberry Pi 5 operates on an independent 5V UBEC supply, completely isolated from the flight controller power domain. FC↔Pi communication uses UART serial for telemetry and status. The camera connects via CSI-2, bypassing USB latency entirely."/>
            <P c="Grounding follows star topology — all ground references converge at a single point on the power distribution board. This prevents ground loop currents through sensor signal paths, eliminating the most common source of EMI-induced gyroscope noise in multirotor systems." d={.08}/>
          </div>
        </div>
        {/* Deep-dive CTAs */}
        <motion.div style={{display:"flex",gap:14,flexWrap:"wrap",marginTop:44}} {...fu(.2)}>
          <Link to="/flight-controller" className="btn-p" data-m>Flight Controller Deep-Dive →</Link>
          <Link to="/ai-traffic-monitoring" className="btn-o" data-m>AI Vision System →</Link>
        </motion.div>
      </div>
    </section>
  );
}

// S-Awards — Awards & Recognition
function SAwards() {
  return (
    <section id="s-awards" className="S">
      <div className="S__inner"><GN n="06"/>
        <SH num="06" eye="Recognition" title="Awards &" acc="Achievements"
          sub="Recognised at the Faculty of Engineering for excellence in embedded systems design, system integration, and the real-world application of AI and control theory."/>
        <div className="two" style={{marginBottom:48}}>
          <div>
            <P c="STORK VTOL was submitted as a graduation engineering project and recognised across multiple competitive categories — from technical depth and innovation in embedded systems to the quality of the project poster presentation and live demonstration."/>
            <P c="The project achieved first place in the Computer Engineering category — competing against graduate-level engineering projects across the faculty — recognised for the breadth of disciplines integrated: embedded systems, control theory, AI, computer vision, and mechanical design." d={.08}/>
            <div style={{display:"grid",gap:12,marginTop:24}}>
              {[
                {icon:"🥇",title:"1st Place — Computer Engineering",body:"Faculty of Engineering competition, recognised for technical excellence in embedded systems and AI integration."},
                {icon:"🏆",title:"Project Poster Award",body:"Awarded for the quality and clarity of the engineering poster presentation."},
                {icon:"🎓",title:"Faculty Recognition",body:"Presented to the university president and senior faculty as an exemplary engineering project."},
              ].map((c,i)=><Card key={i} {...c} d={i*.08}/>)}
            </div>
          </div>
          <div>
            <AwardPhoto
              src="/assets/awards/first-place-computer-engineering.jpg"
              alt="First Place Computer Engineering Award"
              caption="1st Place — Computer Engineering"/>
          </div>
        </div>

        {/* Team Recognition */}
        <motion.div {...fi(.05)} style={{marginBottom:20}}>
          <p style={{fontFamily:"var(--mono)",fontSize:10,letterSpacing:".28em",textTransform:"uppercase",color:"rgba(137,170,204,.55)",marginBottom:8,display:"flex",alignItems:"center",gap:12}}>
            <span style={{width:28,height:1,background:"rgba(137,170,204,.3)",display:"inline-block"}}/>
            Team Recognition
          </p>
        </motion.div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:12,marginBottom:44}}>
          <AwardPhoto src="/assets/awards/team-with-university-president.jpg" alt="Team with University President" caption="With University President"/>
          <AwardPhoto src="/assets/awards/team-with-supervisor.jpg" alt="Team with Supervisor" caption="With Project Supervisor"/>
          <AwardPhoto src="/assets/awards/team-after-defense.jpg" alt="Team After Defense" caption="After the Project Defense"/>
          <AwardPhoto src="/assets/awards/project-poster-award.jpg" alt="Project Poster Award" caption="Poster Award Ceremony"/>
        </div>

        {/* Award ceremony video */}
        <motion.div {...fu(.12)}>
          <div style={{fontFamily:"var(--mono)",fontSize:10,letterSpacing:".18em",textTransform:"uppercase",color:"rgba(137,170,204,.5)",marginBottom:14,display:"flex",alignItems:"center",gap:12}}>
            <span style={{width:28,height:1,background:"rgba(137,170,204,.3)",display:"inline-block"}}/>
            Award Ceremony
          </div>
          <div style={{maxWidth:900,width:"100%",margin:"0 auto"}}>
            <video controls muted playsInline
              style={{width:"100%",aspectRatio:"16/9",borderRadius:12,border:"1px solid rgba(255,255,255,.09)",background:"#000",display:"block",outline:"none"}}>
              <source src="/assets/videos/award-ceremony.mp4" type="video/mp4"/>
            </video>
          </div>
        </motion.div>

        {/* Orange Digital Center */}
        <motion.div {...fu(.16)} style={{marginTop:24,borderRadius:12,overflow:"hidden",border:"1px solid rgba(255,255,255,.08)"}}>
          <img src="/assets/home/orange-digital-center.jpg" alt="Orange Digital Center"
            style={{width:"100%",display:"block",height:"auto"}}/>
          <div style={{padding:"10px 14px",fontFamily:"var(--mono)",fontSize:10,letterSpacing:".12em",color:"rgba(255,255,255,.38)",background:"rgba(0,0,0,.4)",textTransform:"uppercase"}}>
            Orange Digital Center — Project Showcase & Presentation
          </div>
        </motion.div>
      </div>
    </section>
  );
}

// S22 — Current Achievements / Results
function S22() {
  const ref  = useRef(null);
  const seen = useInView(ref,{once:true,amount:.3});
  return (
    <section id="s22" className="S S--dk">
      <div className="S__inner" ref={ref}><GN n="07"/>
        <SH num="07" eye="Project Status" title="Current" acc="Achievements"
          sub="Full operational capability across both the flight control and AI vision subsystems — with the core engineering objectives of the project validated in hardware."/>
        <div className="ach-grid">
          <div>
            <motion.p style={{fontFamily:"var(--mono)",fontSize:10,letterSpacing:".18em",textTransform:"uppercase",color:"#5fd38a",marginBottom:18}} {...fi()}>✓ Completed</motion.p>
            <Bul green items={[
              "Functional custom flight controller (Teensy 4.0 · 600 MHz)",
              "Accurate roll angle estimation via Madgwick 6DOF filter",
              "Accurate pitch angle estimation via Madgwick 6DOF filter",
              "Stable sensor fusion with bounded long-term drift",
              "Operational cascaded PID controller (outer + inner loop)",
              "Functional tricopter motor mixer with geometry-correct allocation",
              "Validated hover test platform — tethered and free flight",
              "Real-time YOLOv8 vehicle detection pipeline on Raspberry Pi 5",
              "ByteTrack multi-object tracking with persistent unique IDs",
              "Automated traffic violation detection logic",
              "Live annotated monitoring dashboard (Wi-Fi stream)",
              "Automated PDF and Excel evidence report generation",
            ]}/>
          </div>
          <div>
            <motion.p style={{fontFamily:"var(--mono)",fontSize:10,letterSpacing:".18em",textTransform:"uppercase",color:"rgba(255,255,255,.32)",marginBottom:18}} {...fi(.1)}>◯ In Progress</motion.p>
            <Bul items={[
              "Further pitch axis PID optimisation and step response refinement",
              "Hover performance tuning under variable wind conditions",
              "Additional free-flight test sessions for statistical validation",
              "Yaw control improvement — rear servo calibration refinement",
              "Thermal IMU bias characterisation at operating temperature range",
            ]}/>
            <HCard d={.2} title="Development Milestone"
              body="First stable free hover achieved — the critical milestone validating the complete flight control stack from IMU acquisition through motor outputs. Remaining work focuses on refinement and robustness rather than fundamental capability gaps."/>
            {/* Hover test photo */}
            <motion.div {...fu(.28)} style={{marginTop:20,borderRadius:12,overflow:"hidden",border:"1px solid rgba(95,211,138,.15)"}}>
              <img src="/assets/home/successful-hover-test.jpg" alt="Successful Hover Test"
                style={{width:"100%",display:"block",height:"auto"}}/>
              <div style={{padding:"10px 14px",fontFamily:"var(--mono)",fontSize:10,letterSpacing:".12em",color:"rgba(95,211,138,.6)",background:"rgba(0,0,0,.4)",textTransform:"uppercase"}}>
                First Successful Free Hover Test
              </div>
            </motion.div>
          </div>
        </div>
        <div className="metrics" style={{marginTop:48}}>
          {[{to:600,suf:" MHz",l:"MCU Clock"},{to:1000,suf:" Hz",l:"Control Rate"},{to:6,suf:" DOF",l:"Sensor Fusion"},{to:30,suf:" fps",l:"AI Detection"}].map((m,i)=>(
            <div className="metric" key={i}>
              <div className="metric__v"><CountUp to={m.to} suf={m.suf} run={seen}/></div>
              <div className="metric__l">{m.l}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// S23 — Roadmap
function S23() {
  const PH=[
    {n:"1",t:"PID Refinement & Robustness",p:"Complete pitch and yaw PID optimisation. Implement adaptive gain scheduling across the full throttle envelope. Outdoor hover tests under wind up to Beaufort 3."},
    {n:"2",t:"VTOL Transition & Forward Flight",p:"Develop and validate the transition controller for controlled hover-to-forward-flight conversion. Pitch-coupled airspeed control. Separate forward-flight PID gain schedule from hover gains."},
    {n:"3",t:"Autonomous Navigation",p:"Integrate GPS/GNSS for position hold and waypoint following. Barometric altitude hold fused with Madgwick estimator. Mission planning interface for pre-programmed route execution."},
    {n:"4",t:"Advanced AI Vision",p:"Upgrade to YOLOv8s for improved detection accuracy. Appearance-based ReID features for long-occlusion track recovery. Speed-calibrated violation confidence scoring with GPS altitude integration."},
    {n:"5",t:"Regulatory Compliance & Deployment",p:"Pursue EASA Open Category A2 certification. Implement electronic conspicuity (ADS-B Out) and C2 link redundancy. Develop GCS with integrated traffic analytics dashboard for law enforcement deployment."},
  ];
  return (
    <section id="s23" className="S S--dk">
      <div className="S__inner"><GN n="08"/>
        <SH num="08" eye="Future Development" title="Roadmap" acc="& Vision"/>
        <motion.div className="tl" {...fi(.1)}>
          <div className="tl__track"/>
          <motion.div className="tl__items" variants={ST} initial="hidden" whileInView="show" viewport={VIS}>
            {PH.map((p,i)=>(
              <motion.div key={i} className="tl__item" variants={IT}>
                <div className="tl__dot">{p.n}</div>
                <div><h4 className="tl__h">{p.t}</h4><p className="tl__p">{p.p}</p></div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

// S24 — Conclusion
function S24() {
  return (
    <section id="s24" className="S">
      <div className="S__inner" style={{textAlign:"center"}}><GN n="09"/>
        <SH num="09" eye="Summary" title="Conclusion" xl/>
        <motion.p style={{fontSize:16,lineHeight:1.75,color:"rgba(255,255,255,.6)",maxWidth:780,margin:"0 auto 28px"}} {...fu(.1)}>
          STORK VTOL demonstrates that a complete, professionally engineered autonomous aerial system can be built from first principles — integrating embedded systems, advanced control theory, and modern machine learning into a coherent, deployable platform.
        </motion.p>
        <motion.p style={{fontSize:15,lineHeight:1.75,color:"rgba(255,255,255,.48)",maxWidth:700,margin:"0 auto 50px"}} {...fu(.18)}>
          The cascaded PID system demonstrates industry-standard control law design adapted to a custom tricopter geometry. The Madgwick filter provides accurate, computationally efficient attitude estimation. The YOLOv8 + ByteTrack pipeline delivers real-time traffic intelligence at a compute cost achievable on a €75 embedded platform.
        </motion.p>
        <motion.div style={{display:"flex",gap:14,justifyContent:"center",flexWrap:"wrap"}} {...fu(.26)}>
          <Link to="/flight-controller" className="btn-p" data-m>Flight Controller</Link>
          <Link to="/ai-traffic-monitoring" className="btn-o" data-m>AI Traffic Monitoring</Link>
          <Link to="/ground-station" className="btn-o" data-m>Ground Station</Link>
        </motion.div>
      </div>
    </section>
  );
}

// ── Footer ─────────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer className="footer">
      <div className="footer__brand">
        <div className="footer__mark">S</div>
        <span className="footer__name">STORK VTOL</span>
      </div>
      <div className="footer__status">
        <div className="footer__live"/>
        Aerospace Engineering Documentary · 2026
      </div>
      <DesignerCredit/>
    </footer>
  );
}

// ── App ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [loaded, setLoaded] = useState(false);
  const done = useCallback(() => setLoaded(true), []);
  return (
    <>
      <Grain/>
      <Cursor/>
      <ScrollBar/>
      <ChapterNav/>
      {!loaded && <Loader onDone={done}/>}
      <Nav/>
      <Hero/>
      <StatStrip/>
      <Marquee/>
      <S02/>
      <S03/>
      <S04/>
      <S05/>
      <SAwards/>
      <S22/>
      <S23/>
      <S24/>
      <Footer/>
    </>
  );
}
