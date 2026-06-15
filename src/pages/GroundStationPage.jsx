import { useState, useRef, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Link, NavLink } from "react-router-dom";
import L from "leaflet";
import { MapContainer, TileLayer, Marker, Polyline, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "./GroundStationPage.css";
import DesignerCredit from "../components/DesignerCredit";

const EX  = [0.16, 1, 0.3, 1];
const VIS = { once: true, amount: 0.1 };
const fu  = (d = 0) => ({ initial: { opacity: 0, y: 28 }, whileInView: { opacity: 1, y: 0 }, transition: { delay: d, duration: 0.75, ease: EX }, viewport: VIS });
const fi  = (d = 0) => ({ initial: { opacity: 0 }, whileInView: { opacity: 1 }, transition: { delay: d, duration: 0.75 }, viewport: VIS });

// ── Haversine distance (metres) ───────────────────────────────────────────
function haversine(lat1, lon1, lat2, lon2) {
  const R   = 6371000;
  const toR = d => d * Math.PI / 180;
  const dLat = toR(lat2 - lat1);
  const dLon = toR(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 +
            Math.cos(toR(lat1)) * Math.cos(toR(lat2)) *
            Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

// ── mm:ss formatter ───────────────────────────────────────────────────────
function fmtTimer(s) {
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

// ── Custom Leaflet DivIcons (module-level — created once) ─────────────────
const aircraftIcon = L.divIcon({
  className: "",
  html: '<div class="gs-map-marker gs-map-marker--aircraft"></div>',
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});
const homeIcon = L.divIcon({
  className: "",
  html: '<div class="gs-map-marker gs-map-marker--home"></div>',
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

// ── Map controller ────────────────────────────────────────────────────────
// Re-centers on every lat/lon update so the map always follows live GPS.
// If the map is zoomed out (< 13) it also zooms in to 15; otherwise just pans.
// Fits bounds once when home position is first established.
function MapController({ lat, lon, homeLat, homeLon, homeSet }) {
  const map           = useMap();
  const homeFittedRef = useRef(false);
  const latestRef     = useRef({ lat, lon, homeLat, homeLon });
  latestRef.current   = { lat, lon, homeLat, homeLon };

  // Re-center on every live GPS update
  useEffect(() => {
    if (lat === null || lon === null) return;
    const z = map.getZoom();
    if (z < 13) {
      map.setView([lat, lon], 15);
    } else {
      map.panTo([lat, lon]);
    }
  }, [lat, lon, map]);

  // Fit bounds once when home is first established
  useEffect(() => {
    if (!homeSet || homeFittedRef.current) return;
    const { lat: la, lon: lo, homeLat: hla, homeLon: hlo } = latestRef.current;
    if (la === null || lo === null || hla === null || hlo === null) return;
    homeFittedRef.current = true;
    map.fitBounds(L.latLngBounds([[la, lo], [hla, hlo]]), {
      padding: [60, 60], maxZoom: 18,
    });
  }, [homeSet, map]);

  return null;
}

// ── Artificial Horizon ────────────────────────────────────────────────────
function Horizon({ roll, pitch }) {
  const ballStyle = {
    transform: `rotate(${-roll}deg) translateY(${pitch * 1.8}px)`,
    transition: "transform 0.08s linear",
  };
  return (
    <div className="gs-horizon">
      <div className="gs-horizon__ball" style={ballStyle}>
        <div className="gs-horizon__sky" />
        <div className="gs-horizon__ground" />
        <div className="gs-horizon__divider" />
      </div>
      <div className="gs-horizon__wings">
        <div className="gs-horizon__wing" />
        <div className="gs-horizon__center-dot" />
        <div className="gs-horizon__wing" />
      </div>
      {["tl","tr","bl","br"].map(p => (
        <div key={p} className={`gs-horizon__corner gs-horizon__corner--${p}`} />
      ))}
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────
export default function GroundStationPage() {
  // Attitude
  const [roll,         setRoll]         = useState(0);
  const [pitch,        setPitch]        = useState(0);
  // Flight status
  const [armed,        setArmed]        = useState(0);
  const [loopRate,     setLoopRate]     = useState(null);
  // GPS
  const [lat,          setLat]          = useState(null);
  const [lon,          setLon]          = useState(null);
  const [sats,         setSats]         = useState(0);
  // Home
  const [homeLat,      setHomeLat]      = useState(null);
  const [homeLon,      setHomeLon]      = useState(null);
  const [homeSet,      setHomeSet]      = useState(false);
  // Timer
  const [timerSeconds, setTimerSeconds] = useState(0);
  // Connection
  const [connected,    setConnected]    = useState(false);
  const [connecting,   setConnecting]   = useState(false);
  const [error,        setError]        = useState("");

  const portRef      = useRef(null);
  const readerRef    = useRef(null);
  const bufferRef    = useRef("");
  const homeSetRef   = useRef(false);
  const prevArmedRef = useRef(0);
  const timerRef     = useRef(null);

  // ── Derived ──────────────────────────────────────────────────────────────
  const gpsFix   = sats > 0;
  const distance = homeSet && lat !== null && lon !== null
    ? haversine(homeLat, homeLon, lat, lon)
    : null;

  // ── Flight timer ─────────────────────────────────────────────────────────
  useEffect(() => {
    const prev = prevArmedRef.current;
    prevArmedRef.current = armed;
    if (prev === 0 && armed === 1) {
      setTimerSeconds(0);
      clearInterval(timerRef.current);
      timerRef.current = setInterval(() => setTimerSeconds(s => s + 1), 1000);
    } else if (prev === 1 && armed === 0) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, [armed]);
  useEffect(() => () => clearInterval(timerRef.current), []);

  // ── Parse telemetry frame ─────────────────────────────────────────────────
  const parseLine = useCallback((line) => {
    if (!line) return;
    try {
      const d = JSON.parse(line);
      if (typeof d.roll     === "number") setRoll(d.roll);
      if (typeof d.pitch    === "number") setPitch(d.pitch);
      if (typeof d.armed    === "number") setArmed(d.armed);
      if (typeof d.loopRate === "number") setLoopRate(d.loopRate);
      if (typeof d.lat      === "number") setLat(d.lat);
      if (typeof d.lon      === "number") setLon(d.lon);
      if (typeof d.sats     === "number") setSats(d.sats);
      if (!homeSetRef.current && typeof d.lat === "number" && typeof d.lon === "number") {
        homeSetRef.current = true;
        setHomeLat(d.lat);
        setHomeLon(d.lon);
        setHomeSet(true);
      }
    } catch { /* malformed frame — discard */ }
  }, []);

  // ── Serial read loop ──────────────────────────────────────────────────────
  const readLoop = useCallback(async (port) => {
    const decoder = new TextDecoder();
    const reader  = port.readable.getReader();
    readerRef.current = reader;
    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        bufferRef.current += decoder.decode(value, { stream: true });
        const lines = bufferRef.current.split("\n");
        bufferRef.current = lines.pop();
        lines.forEach(l => parseLine(l.trim()));
      }
    } catch { /* cancelled or port lost */ }
    finally {
      reader.releaseLock();
      readerRef.current = null;
      setConnected(false);
      setLoopRate(null);
    }
  }, [parseLine]);

  // ── Connect ───────────────────────────────────────────────────────────────
  const connect = useCallback(async () => {
    if (!("serial" in navigator)) {
      setError("Web Serial API not supported. Use Chrome or Edge.");
      return;
    }
    setConnecting(true);
    setError("");
    try {
      const port = await navigator.serial.requestPort();
      await port.open({ baudRate: 115200 });
      portRef.current    = port;
      bufferRef.current  = "";
      homeSetRef.current = false;
      setHomeSet(false); setHomeLat(null); setHomeLon(null);
      setLat(null); setLon(null); setSats(0);
      setConnected(true);
      setConnecting(false);
      readLoop(port);
    } catch (e) {
      setConnecting(false);
      if (e.name !== "NotFoundError") setError(e.message || "Connection failed.");
    }
  }, [readLoop]);

  // ── Disconnect ────────────────────────────────────────────────────────────
  const disconnect = useCallback(async () => {
    try { if (readerRef.current) await readerRef.current.cancel(); } catch {}
    try {
      if (portRef.current) { await portRef.current.close(); portRef.current = null; }
    } catch {}
  }, []);

  useEffect(() => () => { disconnect(); }, [disconnect]);

  const armedLabel = armed === 1 ? "ARMED"   : "DISARMED";
  const armedMod   = armed === 1 ? "--armed" : "--disarmed";
  const gpsMod     = gpsFix      ? "--fix"   : "--nofix";
  const gpsLabel   = gpsFix      ? "GPS FIX" : "NO GPS FIX";

  const hasAircraft = lat !== null && lon !== null;
  const hasHome     = homeSet && homeLat !== null && homeLon !== null;

  return (
    <div className="gs-page">

      {/* ── Header ── */}
      <motion.header
        className="gs-header"
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: EX }}
      >
        <Link to="/" className="gs-header__back">← Home</Link>
        <div className="gs-header__center">
          <span className="gs-header__title">STORK VTOL</span>
          <div className="gs-header__live">
            <span className={`gs-header__live-dot${connected ? " gs-header__live-dot--on" : ""}`} />
            {connected ? "CONNECTED" : "OFFLINE"}
          </div>
        </div>
        <div style={{ display:"flex", gap:16 }}>
          {[["FC","/flight-controller"],["AI","/ai-traffic-monitoring"]].map(([l,h])=>(
            <NavLink key={l} to={h} style={({ isActive }) => ({
              fontFamily:"var(--mono)",fontSize:10,letterSpacing:".18em",
              textTransform:"uppercase",textDecoration:"none",transition:"color .25s",
              color: isActive ? "var(--accent-l)" : "rgba(255,255,255,.28)",
            })}>{l}</NavLink>
          ))}
        </div>
      </motion.header>

      <main className="gs-main">

        {/* ── 01 Live Attitude ── */}
        <section>
          <motion.p className="gs-section__eye" {...fi()}>01 — Live Attitude</motion.p>
          <motion.h2 className="gs-section__h2" {...fu(0.06)}>Attitude Monitor</motion.h2>
          <div className="gs-attitude-grid">
            <motion.div className="gs-card" {...fu(0.1)}>
              <p className="gs-card__label">Artificial Horizon</p>
              <Horizon roll={roll} pitch={pitch} />
            </motion.div>
            <div className="gs-attitude-vals">
              <motion.div className="gs-card" {...fu(0.18)}>
                <p className="gs-card__label">Roll</p>
                <p className="gs-card__value">{roll.toFixed(1)}<span className="gs-card__unit">°</span></p>
              </motion.div>
              <motion.div className="gs-card" {...fu(0.24)}>
                <p className="gs-card__label">Pitch</p>
                <p className="gs-card__value">{pitch.toFixed(1)}<span className="gs-card__unit">°</span></p>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ── 02 Flight Status ── */}
        <section>
          <motion.p className="gs-section__eye" {...fi(0.05)}>02 — Flight Status</motion.p>
          <motion.h2 className="gs-section__h2" {...fu(0.1)}>System Status</motion.h2>
          <div className="gs-three">
            <motion.div className="gs-card" {...fu(0.15)}>
              <p className="gs-card__label">Armed Status</p>
              <div className="gs-status">
                <span className={`gs-status__dot gs-status__dot${armedMod}`} />
                <span className={`gs-status__text gs-status__text${armedMod}`}>{armedLabel}</span>
              </div>
            </motion.div>
            <motion.div className="gs-card" {...fu(0.2)}>
              <p className="gs-card__label">Control Loop Rate</p>
              <p className="gs-card__value">
                {loopRate !== null ? loopRate : "—"}<span className="gs-card__unit"> Hz</span>
              </p>
            </motion.div>
            <motion.div className="gs-card" {...fu(0.25)}>
              <p className="gs-card__label">Flight Timer</p>
              <p className="gs-card__value gs-card__value--timer">{fmtTimer(timerSeconds)}</p>
            </motion.div>
          </div>
        </section>

        {/* ── 03 GPS ── */}
        <section>
          <motion.p className="gs-section__eye" {...fi(0.05)}>03 — Navigation</motion.p>
          <motion.h2 className="gs-section__h2" {...fu(0.1)}>GPS</motion.h2>
          <div className="gs-three gs-gps-top">
            <motion.div className="gs-card" {...fu(0.13)}>
              <p className="gs-card__label">Latitude</p>
              <p className="gs-card__value gs-card__value--coord">
                {lat !== null ? lat.toFixed(6) : "—"}
                {lat !== null && <span className="gs-card__unit"> °</span>}
              </p>
            </motion.div>
            <motion.div className="gs-card" {...fu(0.19)}>
              <p className="gs-card__label">Longitude</p>
              <p className="gs-card__value gs-card__value--coord">
                {lon !== null ? lon.toFixed(6) : "—"}
                {lon !== null && <span className="gs-card__unit"> °</span>}
              </p>
            </motion.div>
            <motion.div className="gs-card" {...fu(0.25)}>
              <p className="gs-card__label">Satellites</p>
              <p className="gs-card__value">{sats}<span className="gs-card__unit"> sats</span></p>
            </motion.div>
          </div>
          <div className="gs-two">
            <motion.div className="gs-card" {...fu(0.28)}>
              <p className="gs-card__label">GPS Status</p>
              <div className="gs-status">
                <span className={`gs-status__dot gs-status__dot${gpsMod}`} />
                <span className={`gs-status__text gs-status__text${gpsMod}`}>{gpsLabel}</span>
              </div>
            </motion.div>
            <motion.div className="gs-card" {...fu(0.32)}>
              <p className="gs-card__label">Distance from Home</p>
              <p className="gs-card__value">
                {distance !== null ? distance : "—"}<span className="gs-card__unit"> m</span>
              </p>
            </motion.div>
          </div>
        </section>

        {/* ── 04 Live Map ── */}
        <section>
          <motion.p className="gs-section__eye" {...fi(0.05)}>04 — Live Map</motion.p>
          <motion.h2 className="gs-section__h2" {...fu(0.1)}>Map</motion.h2>
          <motion.div className="gs-card" {...fu(0.15)}>
            <p className="gs-card__label">Aircraft Position</p>
            <div className="gs-map-wrap">
              <MapContainer
                center={[0, 0]}
                zoom={2}
                className="gs-map"
                zoomControl
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {hasAircraft && (
                  <Marker position={[lat, lon]} icon={aircraftIcon} title="STORK Aircraft" />
                )}
                {hasHome && (
                  <Marker position={[homeLat, homeLon]} icon={homeIcon} title="Home Position" />
                )}
                {hasAircraft && hasHome && (
                  <Polyline
                    positions={[[homeLat, homeLon], [lat, lon]]}
                    color="#60a5fa"
                    weight={2}
                    dashArray="6 4"
                    opacity={0.75}
                  />
                )}
                <MapController
                  lat={lat} lon={lon}
                  homeLat={homeLat} homeLon={homeLon}
                  homeSet={homeSet}
                />
              </MapContainer>
            </div>
            <div className="gs-map-footer">
              <span className="gs-map-footer__label">Distance from Home</span>
              <span className="gs-map-footer__value">
                {distance !== null ? `${distance} m` : "—"}
              </span>
            </div>
          </motion.div>
        </section>

        {/* ── 05 Telemetry Debug ── */}
        <section>
          <motion.p className="gs-section__eye" {...fi(0.05)}>05 — Debug</motion.p>
          <motion.h2 className="gs-section__h2" {...fu(0.1)}>Live Telemetry</motion.h2>
          <motion.div className="gs-card" {...fu(0.15)}>
            <p className="gs-card__label">Current parsed values from serial</p>
            <div className="gs-debug-grid">
              {[
                { key: "lat",      val: lat      !== null ? lat.toFixed(6)  : "null" },
                { key: "lon",      val: lon      !== null ? lon.toFixed(6)  : "null" },
                { key: "sats",     val: String(sats) },
                { key: "roll",     val: roll.toFixed(2) + "°" },
                { key: "pitch",    val: pitch.toFixed(2) + "°" },
                { key: "armed",    val: String(armed) },
                { key: "loopRate", val: loopRate !== null ? loopRate + " Hz" : "null" },
              ].map(({ key, val }) => (
                <div key={key} className="gs-debug-item">
                  <p className="gs-debug-item__key">{key}</p>
                  <p className={`gs-debug-item__val${val === "null" ? " gs-debug-item__val--null" : ""}`}>
                    {val}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        </section>

        {/* ── 06 Telemetry Connection ── */}
        <section>
          <motion.p className="gs-section__eye" {...fi(0.05)}>06 — Telemetry</motion.p>
          <motion.h2 className="gs-section__h2" {...fu(0.1)}>Connection</motion.h2>
          <motion.div className="gs-card gs-telemetry-card" {...fu(0.15)}>
            <div className="gs-telem-row">
              <div className="gs-telem-field">
                <span className="gs-telem-label">Baud Rate</span>
                <span className="gs-telem-badge">115200</span>
              </div>
              {connected ? (
                <button className="gs-btn gs-btn--disconnect" onClick={disconnect}>Disconnect</button>
              ) : (
                <button className="gs-btn gs-btn--connect" onClick={connect} disabled={connecting}>
                  {connecting ? "Connecting…" : "Connect Flight Controller"}
                </button>
              )}
            </div>
            {error && <p className="gs-conn-error">{error}</p>}
            <div className="gs-conn-status">
              <span className={`gs-conn-dot${connected ? " gs-conn-dot--on" : ""}`} />
              <span className="gs-conn-text">
                {connected
                  ? "CONNECTED — receiving telemetry at 115200 baud"
                  : "DISCONNECTED — no serial port selected"}
              </span>
            </div>
          </motion.div>
        </section>

      </main>
      <div className="gs-credit-wrap">
        <DesignerCredit/>
      </div>
    </div>
  );
}
