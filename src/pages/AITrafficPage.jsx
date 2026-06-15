// AI Traffic Monitoring Page
import { useEffect, useRef, useState, useCallback } from "react";
import { motion, useScroll, useInView } from "framer-motion";
import { Link } from "react-router-dom";
import "./AITrafficPage.css";
import DesignerCredit from "../components/DesignerCredit";

const EX  = [0.16, 1, 0.3, 1];
const VIS = { once: true, amount: 0.12 };
const ST  = { hidden:{}, show:{ transition:{ staggerChildren:.07 } } };
const IT  = { hidden:{opacity:0,y:26}, show:{opacity:1,y:0,transition:{duration:.72,ease:EX}} };
const fu  = (d=0) => ({ initial:{opacity:0,y:36}, whileInView:{opacity:1,y:0}, transition:{delay:d,duration:.8,ease:EX}, viewport:VIS });
const fi  = (d=0) => ({ initial:{opacity:0}, whileInView:{opacity:1}, transition:{delay:d,duration:.8}, viewport:VIS });

const GALLERY = [
  { src:"/assets/ai/stork-detection.jpg",       label:"Vehicle Detection",   featured:true },
  { src:"/assets/ai/stork-control.jpg",         label:"Control Dashboard" },
  { src:"/assets/ai/stork-zones.jpg",           label:"Zone Drawing" },
  { src:"/assets/ai/stork-heatmap.jpg",         label:"Heatmap Visualization" },
  { src:"/assets/ai/stork-statistics.jpg",      label:"Statistics Dashboard" },
  { src:"/assets/ai/stork-violations.jpg",      label:"Violation Log" },
  { src:"/assets/ai/stork-violation-alert.jpg", label:"Violation Snapshot" },
  { src:"/assets/ai/stork-ai-assistant.jpg",    label:"AI Assistant",        wide:true },
];

// ── Cursor (custom cursor for consistency) ───────────────────────────────
import { useMotionValue, useSpring } from "framer-motion";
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
function AIScrollBar() {
  const { scrollYProgress } = useScroll();
  return <motion.div className="ai-bar" style={{ scaleX: scrollYProgress }} />;
}

// ── Nav ──────────────────────────────────────────────────────────────────
function AINav() {
  const [sc, setSc] = useState(false);
  useEffect(() => {
    const fn = () => setSc(window.scrollY > 80);
    window.addEventListener("scroll", fn, {passive:true});
    return () => window.removeEventListener("scroll", fn);
  }, []);
  return (
    <nav className={`ai-nav${sc ? " ai-nav--sc" : ""}`}>
      <Link to="/" className="ai-nav__back" data-m>
        <span className="ai-nav__back-arrow">←</span>
        Home
      </Link>
      <div className="ai-nav__title">STORK VTOL — AI Traffic Monitoring</div>
      <span className="ai-nav__tag">LIVE</span>
    </nav>
  );
}

// ── Section header ────────────────────────────────────────────────────────
function AISH({ num, eye, title, acc, sub, xl }) {
  return (
    <div className="ai-sh">
      <motion.div className="ai-sh__meta" {...fi()}>
        <span className="ai-sh__num">{num}</span>
        <span className="ai-sh__rule"/>
        <span className="ai-sh__eye">{eye}</span>
      </motion.div>
      <motion.h2 className={`ai-sh__title${xl?" ai-sh__title--xl":""}`} {...fu(.06)}>
        {title}{acc && <> <span className="ai-sh__acc">{acc}</span></>}
      </motion.h2>
      {sub && <motion.p className="ai-sh__sub" {...fu(.14)}>{sub}</motion.p>}
    </div>
  );
}

// ── Paragraph ────────────────────────────────────────────────────────────
function AIP({ c, d=0 }) {
  return <motion.p className="ai-p" {...fu(d)}>{c}</motion.p>;
}

// ── Card ─────────────────────────────────────────────────────────────────
function AICard({ icon, title, body, d=0 }) {
  return (
    <motion.div className="ai-card ai-card--row" {...fu(d)}>
      <div className="ai-card__icon">{icon}</div>
      <div>
        <p className="ai-card__title">{title}</p>
        <p className="ai-card__body">{body}</p>
      </div>
    </motion.div>
  );
}

// ── Spec table ────────────────────────────────────────────────────────────
function AISpec({ rows }) {
  return (
    <motion.table className="ai-spec" {...fu(.08)}>
      <tbody>
        {rows.map(([k,v],i) => (
          <tr key={i}>
            <td className="ai-spec__k">{k}</td>
            <td className="ai-spec__v">{v}</td>
          </tr>
        ))}
      </tbody>
    </motion.table>
  );
}

// ── Highlight card ────────────────────────────────────────────────────────
function AIHi({ title, body, d=0 }) {
  return (
    <motion.div className="ai-hi" {...fu(d)}>
      <p className="ai-hi__title">{title}</p>
      <p className="ai-hi__body">{body}</p>
    </motion.div>
  );
}

// ── Bullet list ───────────────────────────────────────────────────────────
function AIBul({ items }) {
  return (
    <motion.ul className="ai-bul" variants={ST} initial="hidden" whileInView="show" viewport={VIS}>
      {items.map((it,i) => (
        <motion.li key={i} variants={IT}>
          <span className="ai-bul__dot"/>
          <span className="ai-bul__txt">{it}</span>
        </motion.li>
      ))}
    </motion.ul>
  );
}

// ── Pipeline ──────────────────────────────────────────────────────────────
function AIPipe({ stages }) {
  return (
    <motion.div className="ai-flow" variants={ST} initial="hidden" whileInView="show" viewport={VIS}>
      {stages.map((s,i) => (
        <span key={i} style={{display:"inline-flex",alignItems:"center",gap:8}}>
          <motion.span className="ai-flow__stage" variants={IT}>{s}</motion.span>
          {i < stages.length-1 && <motion.span className="ai-flow__arr" variants={IT}>→</motion.span>}
        </span>
      ))}
    </motion.div>
  );
}

// ── Demo video ────────────────────────────────────────────────────────────
function DemoVideo() {
  return (
    <motion.div className="ai-demo-video" {...fu(.08)}>
      <iframe
        className="ai-demo-video__player"
        src="https://www.youtube.com/embed/ZDIiJ-ICbbk"
        title="STORK VTOL — AI Traffic Monitoring System Demo"
        allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
      />
    </motion.div>
  );
}

// ── Screenshot gallery + lightbox ─────────────────────────────────────────
function StorkGallery() {
  const [active, setActive] = useState(null);
  const close = useCallback(() => setActive(null), []);

  useEffect(() => {
    if (active === null) return;
    const onKey = e => { if (e.key === "Escape") close(); };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", onKey); };
  }, [active, close]);

  const prev = e => { e.stopPropagation(); setActive(a => (a - 1 + GALLERY.length) % GALLERY.length); };
  const next = e => { e.stopPropagation(); setActive(a => (a + 1) % GALLERY.length); };

  return (
    <>
      <motion.div className="ai-gallery" variants={ST} initial="hidden" whileInView="show" viewport={VIS}>
        {GALLERY.map((item, i) => (
          <motion.div
            key={i}
            className={`ai-gallery__cell${item.featured ? " ai-gallery__cell--featured" : ""}${item.wide ? " ai-gallery__cell--wide" : ""}`}
            variants={IT}
          >
            <button
              className="ai-gallery__item"
              onClick={() => setActive(i)}
              data-m
              aria-label={`View ${item.label}`}
            >
              <img src={item.src} alt={item.label} loading="lazy" className="ai-gallery__img"/>
              <div className="ai-gallery__overlay">
                <span className="ai-gallery__zoom">↗</span>
              </div>
            </button>
            <p className="ai-gallery__caption">{item.label}</p>
          </motion.div>
        ))}
      </motion.div>

      {active !== null && (
        <div className="ai-lb" role="dialog" aria-modal="true" onClick={close}>
          <button className="ai-lb__close" onClick={close} aria-label="Close" data-m>✕</button>
          <div className="ai-lb__nav" onClick={e => e.stopPropagation()}>
            <button className="ai-lb__btn" onClick={prev} aria-label="Previous" data-m>‹</button>
            <img src={GALLERY[active].src} alt={GALLERY[active].label} className="ai-lb__img"/>
            <button className="ai-lb__btn" onClick={next} aria-label="Next" data-m>›</button>
          </div>
          <p className="ai-lb__caption">{GALLERY[active].label}</p>
          <p className="ai-lb__counter">{active + 1} / {GALLERY.length}</p>
        </div>
      )}
    </>
  );
}

// ── Demo section ──────────────────────────────────────────────────────────
function S00_Demo() {
  return (
    <section className="ais" id="ai00">
      <div className="ais__inner">
        <div className="ais__ghost">Demo</div>
        <AISH num="00" eye="Project Demo" title="Live System" acc="Showcase"
          sub="Watch STORK's AI traffic monitoring system in action — real-time vehicle detection, persistent tracking, automated violation detection, and the ground-station dashboard."/>
        <DemoVideo/>
        <div style={{marginTop:52}}>
          <motion.div style={{display:"flex",alignItems:"center",gap:14,marginBottom:32}} {...fi()}>
            <span className="ai-sh__num">Gallery</span>
            <span className="ai-sh__rule"/>
            <span className="ai-sh__eye">System Screenshots</span>
          </motion.div>
          <StorkGallery/>
        </div>
      </div>
    </section>
  );
}

// ── Section image ─────────────────────────────────────────────────────────
function SectionImg({ src, alt, d=.1 }) {
  return (
    <motion.div className="ai-section-img" {...fu(d)}>
      <img src={src} alt={alt} loading="lazy" className="ai-section-img__el"/>
    </motion.div>
  );
}

// ── Traffic heatmap ───────────────────────────────────────────────────────
function TrafficHeatmap() {
  const base = [
    [1,1,2,3,3,2,1,1,1,1],[1,2,4,7,8,6,3,2,1,1],[2,3,6,9,9,8,5,3,2,1],
    [2,4,7,9,8,7,5,4,2,1],[1,3,5,7,6,5,4,3,2,1],[1,2,4,5,5,4,3,2,1,1],
    [1,1,3,4,4,3,2,1,1,1],[1,1,2,3,3,2,1,1,1,1],
  ];
  const [anim, setAnim] = useState(false);
  const ref  = useRef(null);
  const seen = useInView(ref,{once:true,amount:.3});
  useEffect(() => { if(seen) setTimeout(()=>setAnim(true),400); },[seen]);
  const color = v => {
    const t = v/9;
    if(t<.2)  return `rgba(78,133,191,${t*.5})`;
    if(t<.5)  return `rgba(239,188,68,${.3+t*.5})`;
    if(t<.8)  return `rgba(239,100,68,${.5+t*.4})`;
    return `rgba(239,40,40,${.7+t*.3})`;
  };
  return (
    <div ref={ref}>
      <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,letterSpacing:".15em",textTransform:"uppercase",color:"rgba(255,255,255,.3)",marginBottom:10}}>Traffic Density Heatmap — Intersection View</div>
      <div className="ai-hmap">
        {base.flat().map((v,i)=>(
          <div key={i} className="ai-hmap__cell" style={{background:anim?color(v):"rgba(255,255,255,.03)"}}/>
        ))}
      </div>
      <div style={{display:"flex",gap:16,marginTop:10,alignItems:"center",fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:"rgba(255,255,255,.3)"}}>
        {[["#0d2a3d","Low"],["rgba(239,188,68,.6)","Medium"],["rgba(239,40,40,.8)","High"]].map(([c,l])=>(
          <div key={l} style={{display:"flex",alignItems:"center",gap:6}}>
            <div style={{width:10,height:10,borderRadius:2,background:c}}/>{l}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── AI Workflow diagram ────────────────────────────────────────────────────
function AIFlow() {
  const STEPS = [
    {icon:"📷",lbl:"Camera Input",sub:"1080p · 30fps · CSI-2"},
    {icon:"🔧",lbl:"Pre-process",sub:"640×640 · normalize"},
    {icon:"🧠",lbl:"YOLOv8 Infer",sub:"Single forward pass"},
    {icon:"✂",lbl:"NMS Filter",sub:"IoU 0.45 · conf 0.30"},
    {icon:"🎯",lbl:"ByteTrack",sub:"Kalman + 2-stage IoU"},
    {icon:"🚦",lbl:"Violation Logic",sub:"Speed · lane · density"},
    {icon:"📊",lbl:"Dashboard + Report",sub:"Live · PDF · Excel"},
  ];
  return (
    <motion.div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(120px,1fr))",gap:8}}
      variants={ST} initial="hidden" whileInView="show" viewport={VIS}>
      {STEPS.map((s,i)=>(
        <motion.div key={i} variants={IT} style={{
          padding:"16px 12px",background:"rgba(168,85,247,.04)",
          border:"1px solid rgba(168,85,247,.14)",borderRadius:12,
          textAlign:"center",position:"relative"
        }}>
          <div style={{position:"absolute",top:-1,left:"50%",transform:"translateX(-50%)",background:"var(--pu)",borderRadius:999,padding:"1px 8px",fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:"#fff",fontWeight:700,whiteSpace:"nowrap"}}>{`0${i+1}`}</div>
          <div style={{fontSize:22,marginTop:12,marginBottom:8}}>{s.icon}</div>
          <div style={{fontFamily:"'Space Grotesk',sans-serif",fontSize:12,fontWeight:600,color:"#fff",marginBottom:4,lineHeight:1.3}}>{s.lbl}</div>
          <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:"rgba(255,255,255,.35)",lineHeight:1.4}}>{s.sub}</div>
        </motion.div>
      ))}
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────────────────────
//  SECTIONS
// ─────────────────────────────────────────────────────────────────────────

function S01_Overview() {
  return (
    <section className="ais" id="ai01">
      <div className="ais__inner">
        <div className="ais__ghost">01</div>
        <AISH num="01" eye="System Overview" title="Intelligent Aerial" acc="Traffic Monitoring"
          sub="Transforms STORK VTOL from an aerial platform into an intelligence system — processing live video onboard to extract traffic data in real time, without cloud connectivity or ground infrastructure."/>
        <div className="ai-two">
          <div>
            <AIP c="The AI system operates entirely on the Raspberry Pi 5. No network connectivity is required for detection or tracking — STORK can operate in areas with no infrastructure. Ground-side connectivity is only used for live dashboard updates and post-flight report synchronisation, not for any component of the real-time pipeline."/>
            <AIP c="Six integrated capabilities: (1) vehicle detection and classification; (2) persistent multi-object tracking with unique IDs; (3) automated traffic violation detection; (4) density measurement and congestion scoring; (5) heatmap generation for pattern analysis; (6) automated evidence-grade PDF and Excel reports." d={.08}/>
            <AIP c="The platform's advantage over fixed cameras: repositionable in minutes to any road segment of interest. Planning authorities and enforcement agencies gain flexible, on-demand aerial coverage at a fraction of the cost of permanent camera infrastructure." d={.16}/>
          </div>
          <div style={{display:"grid",gap:12}}>
            {[
              {icon:"🚗",title:"Vehicle Detection & Classification",body:"Car, truck, bus, motorcycle, bicycle — per-frame bounding boxes with confidence scores from YOLOv8n running at 30fps."},
              {icon:"🎯",title:"Persistent Tracking",body:"ByteTrack assigns unique integer IDs to each vehicle maintained across all frames — enabling complete trajectory reconstruction."},
              {icon:"🚦",title:"Violation Detection",body:"Speed estimation, lane boundary violations, and wrong-way driving from trajectory and classification data."},
              {icon:"🗺",title:"Density & Heatmaps",body:"Traffic density analysis and heatmap generation for intersection pattern analysis."},
              {icon:"📄",title:"Automated Reports",body:"Evidence-grade PDF and Excel report generation with embedded frames and timeline data."},
            ].map((c,i)=><AICard key={i} {...c} d={i*.07}/>)}
          </div>
        </div>
        <div style={{marginTop:48}}>
          <TrafficHeatmap/>
        </div>
      </div>
    </section>
  );
}

function S02_Camera() {
  return (
    <section className="ais ais--alt" id="ai02">
      <div className="ais__inner">
        <div className="ais__ghost">02</div>
        <AISH num="02" eye="Imaging System" title="Camera" acc="Setup"
          sub="Raspberry Pi Camera Module via CSI-2 — bypassing USB latency, enabling hardware ISP processing, and delivering simultaneous full-resolution archive and downsampled AI input streams."/>
        <div className="ai-two">
          <div>
            <AIP c="The CSI-2 interface delivers raw Bayer frames directly to the Pi 5's integrated ISP for hardware-accelerated demosaicing, lens shading correction, white balance, and exposure control — offloading significant compute from the application processor compared to any USB camera solution."/>
            <AIP c="Capture at 1920×1080 @ 30fps. AI pipeline receives a 640×640 crop — matching YOLOv8's expected input without quality-reducing full-resolution rescaling. This allows simultaneous H.264 archive recording at 1080p (evidence-grade) while the downsampled copy is processed for real-time detection." d={.08}/>
            <AIP c="Camera mounted nadir (downward-facing) at the base of the fuselage. This perspective maximises ground coverage per unit of altitude and matches the aerial overhead view in the YOLOv8 training dataset." d={.16}/>
            <AIHi d={.24} title="Altitude vs. Ground Coverage"
              body="At 30m altitude with 120° FOV: ~70m × 40m ground footprint — sufficient to observe a four-way intersection or several hundred metres of arterial road simultaneously."/>
          </div>
          <div>
            <AISpec rows={[
              ["Sensor","Raspberry Pi Camera Module"],
              ["Interface","MIPI CSI-2 (direct ISP)"],
              ["Capture Resolution","1920 × 1080"],
              ["Frame Rate","30 fps"],
              ["AI Input","640 × 640 (cropped)"],
              ["Mounting","Nadir (downward-facing)"],
              ["FOV","~120° diagonal (wide-angle)"],
              ["Encoding","H.264 hardware"],
              ["Archive","Full 1080p @ 30fps"],
              ["Latency","< 1 frame (CSI pipeline)"],
            ]}/>
            <div style={{marginTop:28}}>
              <SectionImg src="/assets/ai/stork-control.jpg" alt="STORK control dashboard — camera view"/>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function S03_Detection() {
  return (
    <section className="ais" id="ai03">
      <div className="ais__inner">
        <div className="ais__ghost">03</div>
        <AISH num="03" eye="Object Detection" title="YOLOv8" acc="Vehicle Detection"
          sub="YOLOv8n — single-stage detector, single forward pass. CSPDarknet53 backbone, PANet neck, decoupled detection head. Pretrained COCO, fine-tuned on aerial traffic dataset."/>
        <div className="ai-two">
          <div>
            <AIP c="YOLOv8 performs detection, classification, and bounding box regression in one forward pass — no separate region proposal step. The nano variant (3.2M parameters) is deployed for its inference speed on embedded hardware while maintaining sufficient accuracy for traffic monitoring applications."/>
            <AIP c="Architecture: CSPDarknet53 backbone extracts multi-scale feature maps; PANet feature pyramid neck fuses features across scales (detecting both large trucks and small motorcycles simultaneously); decoupled detection head separately predicts objectness and class probabilities." d={.08}/>
            <AIP c="Detection pipeline: 640×640 tensor → single forward pass → [1,84,8400] prediction tensor → confidence threshold 0.30 → NMS IoU 0.45 → final detected boxes with class labels." d={.16}/>
            <AIHi d={.24} title="Low Confidence Threshold Strategy"
              body="Low confidence threshold (0.30) maximises recall — ByteTrack's matching logic handles false-positive detections without creating spurious persistent tracks."/>
          </div>
          <div>
            <AISpec rows={[
              ["Model","YOLOv8n (Nano)"],
              ["Parameters","3.2 M"],
              ["Input Size","640 × 640"],
              ["Backbone","CSPDarknet53"],
              ["Neck","PANet Feature Pyramid"],
              ["Head","Decoupled (cls + box)"],
              ["Pretrain","COCO 2017"],
              ["Fine-tune","Custom aerial traffic dataset"],
              ["Classes","Car · Truck · Bus · Motorcycle · Bicycle"],
              ["Confidence Threshold","0.30"],
              ["NMS IoU Threshold","0.45"],
              ["Framework","Ultralytics Python SDK"],
            ]}/>
          </div>
        </div>
        <div style={{marginTop:40}}>
          <SectionImg src="/assets/ai/stork-detection.jpg" alt="YOLOv8 vehicle detection output — annotated live frame with bounding boxes"/>
        </div>
      </div>
    </section>
  );
}

function S04_Tracking() {
  return (
    <section className="ais ais--alt" id="ai04">
      <div className="ais__inner">
        <div className="ais__ghost">04</div>
        <AISH num="04" eye="Multi-Object Tracking" title="ByteTrack" acc="Tracking System"
          sub="SORT-based tracker with two-stage association — matching high-confidence detections first, then low-confidence boxes to recover occluded vehicles, maintaining identity continuity without ReID features."/>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:12,marginBottom:40}}>
          {[
            {icon:"🔢",title:"Unique Track IDs",body:"Each vehicle receives a unique integer ID on first detection — maintained persistently across all frames until deletion. Enables complete individual trajectory reconstruction."},
            {icon:"📈",title:"Kalman Prediction",body:"Between frames, velocity-state Kalman filter predicts each vehicle's next bounding box position. Used for IoU matching even during brief detection absences."},
            {icon:"🎯",title:"Two-Stage Association",body:"High-confidence (≥0.6) detections matched first. Remaining unmatched tracks then matched against low-confidence (0.3–0.6) detections, recovering occluded vehicles."},
            {icon:"🔄",title:"Track Lifecycle",body:"States: Tentative → Tracked → Lost → Deleted. Clean lifecycle prevents ghost tracks from accumulating over long sessions."},
            {icon:"🌐",title:"No ReID Required",body:"Position-only IoU matching without appearance features eliminates ReID compute overhead — a significant latency saving at no meaningful accuracy cost on embedded hardware."},
            {icon:"🧮",title:"Hungarian Algorithm",body:"Global optimisation via Hungarian algorithm prevents greedy local matches that cause incorrect ID assignments in dense traffic with closely-spaced vehicles."},
          ].map((c,i)=><AICard key={i} {...c} d={i*.06}/>)}
        </div>
        <div style={{marginTop:16}}>
          <SectionImg src="/assets/ai/stork-detection.jpg" alt="ByteTrack multi-object tracking — vehicle ID assignments and trajectory overlay"/>
        </div>
      </div>
    </section>
  );
}

function S05_Compute() {
  return (
    <section className="ais" id="ai05">
      <div className="ais__inner">
        <div className="ais__ghost">05</div>
        <AISH num="05" eye="Onboard Compute" title="Raspberry Pi 5" acc="Processing Unit"
          sub="BCM2712 SoC — quad-core Cortex-A76 at 2.4GHz with native PCIe 2.0. 2–3× single-thread performance over Pi 4, dedicated I/O bandwidth, hardware H.264 encode, and 8GB LPDDR4X."/>
        <div className="ai-two">
          <div>
            <AIP c="The Cortex-A76 is an out-of-order superscalar architecture — substantially faster than the Cortex-A72 of the Pi 4. This directly benefits the sequential pipeline stages: YOLOv8 post-processing (NMS computation), ByteTrack Kalman filter updates, and violation logic all execute in single-threaded Python on the host CPU."/>
            <AIP c="8GB LPDDR4X provides headroom for: YOLOv8n model weights (~6MB), OpenCV frame buffers, ByteTrack state arrays for 100 simultaneous tracks, Python runtime, and OS overhead — all without swap. Swap on microSD would introduce unpredictable latency spikes in the processing pipeline." d={.08}/>
            <AIP c="Native PCIe 2.0 enables M.2 NVMe SSD for high-speed video archival — eliminating microSD write bandwidth bottleneck when recording 1080p H.264 at 30fps (~10MB/s sustained)." d={.16}/>
            <motion.div style={{display:"flex",flexWrap:"wrap",gap:8,marginTop:20}} {...fu(.24)}>
              {["Python 3.11","OpenCV 4.x","Ultralytics SDK","PyTorch 2.x","NumPy","Pandas + OpenPyXL","ReportLab PDF"].map((p,i)=>(
                <span key={i} style={{padding:"5px 14px",borderRadius:999,border:"1px solid rgba(168,85,247,.25)",background:"rgba(168,85,247,.06)",fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:"var(--txh)"}}>{p}</span>
              ))}
            </motion.div>
          </div>
          <div>
            <AISpec rows={[
              ["SoC","BCM2712"],
              ["CPU","Quad-core ARM Cortex-A76"],
              ["Clock","2.4 GHz"],
              ["Architecture","64-bit out-of-order superscalar"],
              ["RAM","8 GB LPDDR4X"],
              ["GPU","VideoCore VII"],
              ["PCIe","Gen 2.0 (M.2 NVMe)"],
              ["Camera","MIPI CSI-2 × 2"],
              ["OS","Raspberry Pi OS 64-bit"],
              ["AI Framework","PyTorch + Ultralytics SDK"],
              ["Inference Rate","~30 fps (YOLOv8n)"],
              ["TDP","~15 W (inference load)"],
            ]}/>
          </div>
        </div>
      </div>
    </section>
  );
}

function S06_Pipeline() {
  return (
    <section className="ais ais--mid" id="ai06">
      <div className="ais__inner">
        <div className="ais__ghost">06</div>
        <AISH num="06" eye="End-to-End Pipeline" title="System" acc="Workflow"
          sub="Seven sequential pipeline stages — from raw camera pixels to actionable traffic intelligence and archived evidence — executing entirely onboard the Raspberry Pi 5 at 30fps."/>
        <AIFlow/>
        <div className="ai-two" style={{marginTop:40}}>
          <div>
            <AIP c="Stage 1 — Camera: CSI-2 delivers raw Bayer frames; Pi 5 ISP processes to YCbCr in hardware; placed in shared memory buffer with no CPU copy required. Stage 2 — Pre-process: crop to square, resize 640×640 (INTER_LINEAR), normalise [0,255]→[0.0,1.0], BGR→RGB, produce float32 tensor."/>
            <AIP c="Stage 3 — YOLOv8: single forward pass of YOLOv8n → [1,84,8400] prediction tensor → decode → confidence filter (0.30) → NMS (IoU 0.45) → final detection list. Stage 4 — ByteTrack: Kalman predict all tracks → two-stage Hungarian association → state update → new track IDs assigned." d={.08}/>
          </div>
          <div>
            <AIP c="Stage 5 — Violation Analysis: per-track trajectory analysis against configured rules. Speed: pixel displacement / frame × calibrated altitude scale factor. Lane violations: centroid vs. pre-configured lane polygons. Each violation generates a timestamped evidence record."/>
            <AIP c="Stages 6–7 — Dashboard + Reports: annotated 640p stream transmitted to ground station via Wi-Fi. At session end, report generator aggregates tracking statistics, violation events, and density measurements into PDF + Excel outputs with embedded evidence images." d={.08}/>
          </div>
        </div>
        <div style={{marginTop:36}}>
          <AIPipe stages={["Camera CSI-2","ISP Hardware","640×640 Crop","YOLOv8n Infer","NMS Filter","ByteTrack Match","Violation Logic","Dashboard","Report Gen"]}/>
        </div>
        <div style={{marginTop:40}}>
          <SectionImg src="/assets/ai/stork-control.jpg" alt="STORK ground-station dashboard — live traffic monitoring with AI sidebar" d={.12}/>
        </div>
        <div className="ai-metrics" style={{marginTop:48}}>
          {[
            {v:"30",suf:" fps",l:"AI Detection Rate"},
            {v:"3.2",suf:"M",l:"Model Parameters"},
            {v:"640",suf:"px",l:"Inference Input"},
            {v:"< 1",suf:" frame",l:"Pipeline Latency"},
          ].map((m,i)=>(
            <div className="ai-metric" key={i}>
              <div className="ai-metric__v">{m.v}<span className="ai-metric__suf">{m.suf}</span></div>
              <div className="ai-metric__l">{m.l}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Footer ────────────────────────────────────────────────────────────────
function AIFooter() {
  return (
    <footer className="ai-footer">
      <div className="ai-footer__brand">STORK VTOL</div>
      <div className="ai-footer__links">
        <Link to="/" className="ai-footer__link">Home</Link>
        <Link to="/flight-controller" className="ai-footer__link">Flight Controller</Link>
        <Link to="/ground-station" className="ai-footer__link">Ground Station</Link>
      </div>
      <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:"rgba(255,255,255,.25)",display:"flex",alignItems:"center"}}>
        <span className="ai-footer__live"/>
        AI Traffic System · 2026
      </div>
      <DesignerCredit/>
    </footer>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────
export default function AITrafficPage() {
  return (
    <div className="ai">
      <Cursor/>
      <AIScrollBar/>
      <AINav/>
      <div className="ai-hero">
        <div className="ai-hero__grid"/>
        <div className="ai-hero__glow"/>
        <div className="ai-hero__scan"/>
        {["tl","tr","bl","br"].map(p=>(
          <motion.div key={p} className={`ai-hud-c ai-hud-c--${p}`}
            initial={{opacity:0,scale:.7}} animate={{opacity:1,scale:1}}
            transition={{delay:.6,duration:.7,ease:EX}}/>
        ))}
        <motion.div className="ai-hero__ct"
          initial={{opacity:0,y:30}} animate={{opacity:1,y:0}}
          transition={{delay:.3,duration:1,ease:EX}}>
          <p className="ai-hero__eye">Onboard AI Vision System · Raspberry Pi 5 · 2026</p>
          <h1 className="ai-hero__h1">
            AI Traffic<br/>
            <span>Monitoring</span>
          </h1>
          <p className="ai-hero__sub">
            Real-time vehicle detection, persistent multi-object tracking, and automated violation analysis — running entirely onboard on a Raspberry Pi 5 with YOLOv8 and ByteTrack. No cloud. No ground infrastructure.
          </p>
          <div className="ai-hero__strip">
            {[
              {v:"30",em:" fps",l:"AI Detection Rate"},
              {v:"5",em:" Classes",l:"Vehicle Types"},
              {v:"100",em:"+",l:"Simultaneous Tracks"},
              {v:"8",em:" GB",l:"Edge RAM"},
            ].map((s,i)=>(
              <div className="ai-hero__stat" key={i}>
                <div className="ai-hero__stat-v">{s.v}<em>{s.em}</em></div>
                <div className="ai-hero__stat-l">{s.l}</div>
              </div>
            ))}
          </div>
        </motion.div>
        <div className="ai-hero__scroll">
          <div className="ai-hero__scroll-lbl">Scroll</div>
          <motion.div className="ai-hero__scroll-line"
            animate={{scaleY:[0,1,0]}} transition={{duration:2.2,repeat:Infinity,ease:"easeInOut"}}/>
        </div>
      </div>

      <S00_Demo/>
      <S01_Overview/>
      <S02_Camera/>
      <S03_Detection/>
      <S04_Tracking/>
      <S05_Compute/>
      <S06_Pipeline/>
      <AIFooter/>
    </div>
  );
}
