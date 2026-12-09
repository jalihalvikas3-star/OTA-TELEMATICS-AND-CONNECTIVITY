import { useState, useEffect, useRef } from "react";
import "./App.css";

const CHECKSUM = "8f3a91c2e7b14d6a92fc01a9c92a";

/* =========================
   ICONS
========================= */

const ICONS = {
  dashboard: "M4 13h6V4H4v9zm0 7h6v-5H4v5zm10 0h6v-9h-6v9zm0-16v5h6V4h-6z",
  update: "M12 20V8m0 0l-4 4m4-4l4 4M5 4h14",
  download: "M12 3v12m0 0l-4-4m4 4l4-4M5 20h14",
  logs: "M5 6h14M5 12h14M5 18h9",
  car: "M5 16l1.5-5.5A2 2 0 018.4 9h7.2a2 2 0 011.9 1.5L19 16M5 16h14M5 16v2.5M19 16v2.5M8 13h.01M16 13h.01",
  bolt: "M13 3L5 14h6l-1 7 8-11h-6l1-7z",
  signal: "M5 18v-3M10 18v-6M15 18V9M20 18V5",
  thermo: "M10 14.5V5a2 2 0 114 0v9.5a4 4 0 11-4 0z",
  clock: "M12 7v5l3 2M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
  check: "M5 12.5l4.5 4.5L19 7.5",
  x: "M6 6l12 12M18 6L6 18",
  arrow: "M5 12h14m0 0l-5-5m5 5l-5 5",
  shield: "M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z",
  chip: "M9 9h6v6H9V9zM4 9h2M4 15h2M18 9h2M18 15h2M9 4v2M15 4v2M9 18v2M15 18v2",
  range: "M4 18a8 8 0 1116 0M12 18l4-5",
};

function Icon({ name, size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={ICONS[name]} />
    </svg>
  );
}

/* =========================
   PROGRESS RING
========================= */

function Ring({ value, size = 220, stroke = 12, tone = "accent", spin = false, children }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(value));
    return () => cancelAnimationFrame(id);
  }, [value]);

  const offset = circumference * (1 - shown / 100);

  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg
        className={`ring-svg ${spin ? "ring-spin" : ""}`}
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
      >
        <defs>
          <linearGradient id={`grad-${tone}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" className={`stop-a ${tone}`} />
            <stop offset="100%" className={`stop-b ${tone}`} />
          </linearGradient>
        </defs>
        <circle
          className="ring-track"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={stroke}
          fill="none"
        />
        <circle
          className={`ring-fill ${tone}`}
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={stroke}
          fill="none"
          stroke={`url(#grad-${tone})`}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="ring-center">{children}</div>
    </div>
  );
}

/* =========================
   APP
========================= */

const NAV_ITEMS = [
  { page: "Home", icon: "house" },
  { page: "Dashboard", icon: "dashboard" },
];

/* =========================
   INTRO SPLASH (plays on every page load)
========================= */

function IntroSplash() {
  const [phase, setPhase] = useState("show"); // show -> exit -> gone

  useEffect(() => {
    const exitTimer = setTimeout(() => setPhase("exit"), 2300);
    const goneTimer = setTimeout(() => setPhase("gone"), 3200);
    return () => {
      clearTimeout(exitTimer);
      clearTimeout(goneTimer);
    };
  }, []);

  if (phase === "gone") return null;

  return (
    <div
      className={`intro-splash ${phase === "exit" ? "exit" : ""}`}
      onClick={() => setPhase("exit")}
      aria-hidden="true"
    >
      <div className="intro-curtain top"></div>
      <div className="intro-curtain bottom"></div>

      <div className="intro-center">
        <div className="intro-glow"></div>
        <div className="intro-logo-wrap">
          <img className="intro-logo" src="/ota-logo.png" alt="" />
        </div>
        <div className="intro-bar"><span></span></div>
        <p className="intro-status">
          Initializing vehicle link<span className="intro-dots"></span>
        </p>
      </div>
    </div>
  );
}

function App() {
  const [activePage, setActivePage] = useState("Home");
  const [firmwareVersion, setFirmwareVersion] = useState("v1.0.0");
  const [availableVersion, setAvailableVersion] = useState("v1.1.0");

  const [eventLogs, setEventLogs] = useState([
    { time: "10:41:52", event: "Vehicle connected", status: "Success" },
    { time: "10:42:01", event: "New firmware detected", status: "Info" },
  ]);
  const [otaHistory, setOtaHistory] = useState(() => {
    try {
      const savedHistory = localStorage.getItem("otaHistory");
      return savedHistory ? JSON.parse(savedHistory) : [];
    } catch (error) {
      console.error("Could not load OTA history:", error);
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("otaHistory", JSON.stringify(otaHistory));
    } catch (error) {
      console.error("Could not save OTA history:", error);
    }
  }, [otaHistory]);

  const addEvent = (event, status) => {
    const now = new Date();

    const time = now.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });

    setEventLogs((previousLogs) => [{ time, event, status }, ...previousLogs]);
  };

  return (
    <div className="app">
      <IntroSplash />
      {/* SIDEBAR / BOTTOM BAR */}
      <aside className="sidebar">
        <div className="brand">
          <img className="brand-logo" src="/ota-logo.png" alt="OTA Simulator — Telematics & Connectivity" />
        </div>

        <nav className="navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.page}
              className={`nav-button ${activePage === item.page ? "active" : ""}`}
              onClick={() => setActivePage(item.page)}
            >
              <Icon name={item.icon} />
              <span>{item.page}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-vehicle-status">
          <span className="status-dot"></span>
          <div><small>ACTIVE VEHICLE</small><strong>CAR-001</strong></div>
        </div>

        {activePage !== "Home" && activePage !== "Dashboard" && (
          <div className="sidebar-footer">
            <div className="server-status"><span className="status-dot"></span><span>Server connected</span></div>
            <p>OTA Simulator v1.0</p>
          </div>
        )}
      </aside>

      {/* MAIN */}
      <main className="main">
        {activePage !== "Home" && activePage !== "Dashboard" && (
          <header className="topbar">
            <div><p className="top-label">OTA telematics system</p><h1>{activePage}</h1></div>
            <div className="vehicle-status"><span className="status-dot"></span><div><small>Active vehicle</small><strong>CAR-001</strong></div></div>
          </header>
        )}

        {(activePage === "Home" || activePage === "Dashboard") && (
          <Dashboard
            homeOnly={activePage === "Home"}
            firmwareVersion={firmwareVersion}
            availableVersion={availableVersion}
            eventLogs={eventLogs}
            otaHistory={otaHistory}
            goTo={setActivePage}
          />
        )}

        {activePage === "OTA Update" && (
          <OTAUpdate
            addEvent={addEvent}
            firmwareVersion={firmwareVersion}
            availableVersion={availableVersion}
            setFirmwareVersion={setFirmwareVersion}
            setAvailableVersion={setAvailableVersion}
            setOtaHistory={setOtaHistory}
            otaHistory={otaHistory}
          />
        )}

        {activePage === "Event Logs" && <EventLogs />}

        {activePage === "OTA Analytics" && (
          <OTAAnalytics otaHistory={otaHistory} firmwareVersion={firmwareVersion} />
        )}

        {activePage === "Vehicle" && (
          <Vehicle
            firmwareVersion={firmwareVersion}
            availableVersion={availableVersion}
          />
        )}
      </main>
    </div>
  );
}

/* =========================
   DASHBOARD
========================= */

function Dashboard({ homeOnly = false, firmwareVersion, availableVersion, eventLogs, otaHistory, goTo }) {
  const lastUpdate = otaHistory.find((record) => record.result === "Success");
  const latestAttempt = otaHistory[0];
  const shelfRef = useRef(null);

  const moveShelf = (direction) => {
    if (!shelfRef.current) return;
    shelfRef.current.scrollBy({ left: direction * 330, behavior: "smooth" });
  };

  const dashboardCards = [
    {
      number: "01", eyebrow: "FIRMWARE CONTROL", title: "OTA Updates",
      description: availableVersion ? `Firmware ${availableVersion} is ready to deploy.` : `CAR-001 is running ${firmwareVersion}.`,
      value: availableVersion || firmwareVersion, status: availableVersion ? "UPDATE AVAILABLE" : "UP TO DATE",
      icon: "update", action: "Open OTA Updates", page: "OTA Update", tone: "red",
    },
    {
      number: "02", eyebrow: "SYSTEM ACTIVITY", title: "Event Logs",
      description: `${eventLogs.length} recent dashboard events and system activity.`,
      value: `${eventLogs.length} events`, status: "ACTIVITY MONITOR", icon: "logs", action: "View event logs", page: "Event Logs", tone: "blue",
    },
    {
      number: "03", eyebrow: "SOFTWARE INSIGHTS", title: "OTA Analytics",
      description: "Review firmware impact, update success and failure history.",
      value: firmwareVersion, status: "RELEASE INSIGHTS", icon: "signal", action: "Explore analytics", page: "OTA Analytics", tone: "green",
    },
    {
      number: "04", eyebrow: "VEHICLE HEALTH", title: "Vehicle",
      description: "View vehicle identity, connection and installed firmware.",
      value: "CAR-001", status: "CONNECTED", icon: "car", action: "View vehicle", page: "Vehicle", tone: "purple",
    },
    {
      number: "05", eyebrow: "PERFORMANCE & CONNECTIVITY", title: "OTA Performance & Telematics",
      description: "Explore simulated firmware performance metrics and telematics link status.",
      value: "4G · Connected", status: "TELEMATICS LINK", icon: "bolt", action: "View performance", page: "OTA Analytics", tone: "amber",
    },
  ];

  return (
    <div className="page netflix-dashboard">
      {homeOnly && (
      <section className="nd-featured">
        <div className="nd-featured-copy">
          <div className="nd-kicker"><span className="nd-live-dot" /> SDV CONTROL CENTER <span className="nd-kicker-divider">/</span> CAR-001</div>
          <p className="nd-featured-label">FEATURED VEHICLE</p>
          <h2>Software that<br /><span>moves you forward.</span></h2>
          <p className="nd-featured-description">Manage vehicle firmware, monitor connectivity and explore the impact of software updates from one control center.</p>
          <div className="nd-featured-meta">
            <span><small>INSTALLED FIRMWARE</small><strong>{firmwareVersion}</strong></span>
            <span><small>{availableVersion ? "AVAILABLE RELEASE" : "UPDATE STATUS"}</small><strong>{availableVersion || "Up to date"}</strong></span>
            <span><small>LAST SUCCESSFUL OTA</small><strong>{lastUpdate ? lastUpdate.version : "No update yet"}</strong></span>
          </div>
          <div className="nd-featured-actions">
            <button className="nd-primary-action" onClick={() => goTo(availableVersion ? "OTA Update" : "OTA Analytics")}><Icon name={availableVersion ? "update" : "signal"} size={17} /> {availableVersion ? "Start an update" : "Explore analytics"}</button>
            <button className="nd-secondary-action" onClick={() => goTo("Vehicle")}>Vehicle details <Icon name="arrow" size={15} /></button>
          </div>
        </div>
        <div className="nd-featured-art" aria-hidden="true">
          <div className="nd-art-orbit nd-orbit-one" /><div className="nd-art-orbit nd-orbit-two" />
          <div className="nd-art-glow" />
          <img src="/vehicle-hero.svg" alt="" onError={(event) => { event.currentTarget.style.display = "none"; }} />
          <div className="nd-art-chip"><span className="nd-live-dot" /><div><small>VEHICLE LINK</small><strong>Connected</strong></div></div>
          <div className="nd-art-version"><Icon name="chip" size={17} /><span><small>FIRMWARE</small><strong>{firmwareVersion}</strong></span></div>
        </div>
      </section>
      )}

      {!homeOnly && <>
      <section className="nd-shelf-section">
        <div className="nd-shelf-heading">
          <div><p className="nd-section-kicker">YOUR SDV WORKSPACE</p><h3>Explore your vehicle <span>›</span></h3><p>Four core sections plus one performance overview.</p></div>
          <div className="nd-shelf-controls">
            <button aria-label="Scroll cards left" onClick={() => moveShelf(-1)}><Icon name="arrow" size={17} /></button>
            <button aria-label="Scroll cards right" onClick={() => moveShelf(1)}><Icon name="arrow" size={17} /></button>
          </div>
        </div>
        <div className="nd-card-shelf" ref={shelfRef}>
          {dashboardCards.map((card) => (
            <article className={`nd-feature-card nd-tone-${card.tone}`} key={card.number}>
              <div className="nd-card-art">
                <div className="nd-card-number">{card.number}</div>
                <div className="nd-card-symbol"><Icon name={card.icon} size={31} /></div>
                <div className="nd-card-art-lines" />
                <span className="nd-card-status"><span />{card.status}</span>
              </div>
              <div className="nd-card-content">
                <p className="nd-card-eyebrow">{card.eyebrow}</p>
                <h4>{card.title}</h4>
                <p className="nd-card-description">{card.description}</p>
                <div className="nd-card-bottom"><strong>{card.value}</strong><button onClick={() => goTo(card.page)}>{card.action}<Icon name="arrow" size={14} /></button></div>
              </div>
            </article>
          ))}
        </div>
        <div className="nd-swipe-hint"><span /> SWIPE OR SCROLL TO EXPLORE <span /></div>
      </section>

      <section className="nd-lower-grid">
        <div className="nd-lower-panel">
          <div className="nd-panel-heading"><div><p className="nd-section-kicker">LATEST ACTIVITY</p><h3>Recent events</h3></div><button onClick={() => goTo("Event Logs")}>View all <Icon name="arrow" size={14} /></button></div>
          {eventLogs.slice(0, 4).map((log, index) => (
            <div className="nd-event-row" key={`${log.time}-${index}`}><span className={`nd-event-indicator ${String(log.status).toLowerCase()}`} /><div><strong>{log.event}</strong><small>{log.time}</small></div><span className={`nd-event-status ${String(log.status).toLowerCase()}`}>{log.status}</span></div>
          ))}
          {eventLogs.length === 0 && <p className="nd-empty">No recent events to show.</p>}
        </div>
        <div className="nd-lower-panel nd-update-panel">
          <p className="nd-section-kicker">DEPLOYMENT SNAPSHOT</p><h3>Firmware at a glance</h3>
          <div className="nd-version-row"><span className="nd-version-icon"><Icon name="chip" size={18} /></span><div><small>Currently installed</small><strong>{firmwareVersion}</strong></div><span className="nd-installed-pill">INSTALLED</span></div>
          <div className="nd-version-row"><span className="nd-version-icon"><Icon name="download" size={18} /></span><div><small>Next release</small><strong>{availableVersion || "No update available"}</strong></div><span className={`nd-available-pill ${availableVersion ? "is-ready" : ""}`}>{availableVersion ? "READY" : "CURRENT"}</span></div>
          {latestAttempt && <div className="nd-last-attempt"><span>Last attempt</span><strong className={latestAttempt.result === "Success" ? "green-text" : latestAttempt.result === "Failed" ? "danger-text" : ""}>{latestAttempt.result} · {latestAttempt.version}</strong><small>{latestAttempt.time}</small></div>}
          <button className="nd-panel-cta" onClick={() => goTo("OTA Update")}>{availableVersion ? "Review update" : "Open OTA controls"}<Icon name="arrow" size={15} /></button>
        </div>
      </section>
      </>}
    </div>
  );
}

function Telemetry({ icon, label, value }) {
  return (
    <div className="telemetry">
      <div className="telemetry-icon">
        <Icon name={icon} size={18} />
      </div>
      <div>
        <small>{label}</small>
        <strong>{value}</strong>
      </div>
    </div>
  );
}

/* =========================
   STAT CARD
========================= */

function StatCard({ icon, title, value, subtitle, highlight }) {
  return (
    <div className={`stat-card ${highlight ? "highlight" : ""}`}>
      <div className="stat-top">
        <p>{title}</p>
        <Icon name={icon} size={16} />
      </div>

      <h3>{value}</h3>

      <span>{subtitle}</span>
    </div>
  );
}

/* =========================
   EVENT
========================= */

function Event({ title, time, type }) {
  return (
    <div className="event-item">
      <span className={`event-dot ${type}`}></span>

      <div>
        <strong>{title}</strong>
        <span>{time}</span>
      </div>
    </div>
  );
}

/* =========================
   OTA UPDATE
========================= */

function OTAUpdate({
  addEvent,
  firmwareVersion,
  availableVersion,
  setFirmwareVersion,
  setAvailableVersion,
  setOtaHistory,
  otaHistory,
}) {
  const [status, setStatus] = useState("ready");
  const [progress, setProgress] = useState(0);
  const [pushedVersion, setPushedVersion] = useState(availableVersion);
  const [failureScenario, setFailureScenario] = useState("none");
  const [isRunning, setIsRunning] = useState(false);
  const [failureReason, setFailureReason] = useState("");
  const [precheck, setPrecheck] = useState(null);
  const [precheckLoading, setPrecheckLoading] = useState(false);
  const [rollbackStatus, setRollbackStatus] = useState("");
  const [rollbackLoading, setRollbackLoading] = useState(false);

  const version = availableVersion || pushedVersion;
const startUpdate = async () => {
    if (isRunning) return;
    setIsRunning(true);
    setFailureReason("");
    setPushedVersion(availableVersion);
    setStatus("downloading");
    setProgress(0);
    addEvent("OTA update requested", "Info");

    try {
      const firmwareResponse = await fetch("http://127.0.0.1:8000/api/firmware/latest");
      if (!firmwareResponse.ok) throw new Error("Failed to fetch firmware details");
      const firmware = await firmwareResponse.json();

      // Ask the backend to validate vehicle readiness before starting OTA.
      setPrecheckLoading(true);
      const precheckResponse = await fetch(
        `http://127.0.0.1:8000/api/precheck/CAR-001/${encodeURIComponent(firmware.version)}`
      );
      if (!precheckResponse.ok) throw new Error("Failed to run pre-update checks");

      const precheckData = await precheckResponse.json();
      setPrecheck(precheckData);
      setPrecheckLoading(false);

      if (!precheckData.allowed) {
        throw new Error(precheckData.reason || "Vehicle failed the pre-update checks.");
      }

      const response = await fetch("http://127.0.0.1:8000/api/ota/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vehicle_id: "CAR-001",
          firmware_version: firmware.version,
          checksum: firmware.checksum,
          failure_scenario: failureScenario,
        }),
      });

      const result = await response.json();
      if (!response.ok || result.status === "Failed") {
        throw new Error(result.message || "OTA request failed");
      }

      const statusMap = {
        Downloading: "downloading",
        Verifying: "verifying",
        Installing: "installing",
        Installed: "completed",
        "Checksum Failed": "failed",
        Failed: "failed",
      };

      const pollStatus = async () => {
        const statusResponse = await fetch("http://127.0.0.1:8000/api/ota/status/CAR-001");
        if (!statusResponse.ok) throw new Error("Could not get OTA status");
        const data = await statusResponse.json();
        const nextStatus = statusMap[data.status];

        if (!nextStatus) {
          setStatus("failed");
          addEvent("Unknown OTA status", "Error");
          return;
        }

        setStatus(nextStatus);

        if (data.status === "Downloading") {
          setProgress((previous) => Math.min(previous + 10, 25));
        } else if (data.status === "Verifying") {
          setProgress(40);
        } else if (data.status === "Installing") {
          setProgress((previous) => Math.min(Math.max(previous, 50) + 10, 95));
        } else if (data.status === "Installed") {
          setProgress(100);
          setFirmwareVersion(firmware.version);
          setAvailableVersion("");
          setOtaHistory((previous) => [
            {
              id: Date.now(),
              version: firmware.version,
              result: "Success",
              time: new Date().toLocaleString(),
            },
            ...previous,
          ]);
          addEvent(`Firmware ${firmware.version} installed successfully`, "Success");
          setIsRunning(false);
          return;
        } else if (data.status === "Failed" || data.status === "Checksum Failed") {
          const messages = {
            network: "Network connection lost during firmware download.",
            low_battery: "Update blocked: simulated battery level is below the required threshold.",
            storage: "Update failed: insufficient storage space for the firmware package.",
            checksum: "SHA-256 checksum mismatch. Firmware installation blocked.",
            compatibility: "Update blocked: firmware is incompatible with this vehicle.",
            installation: "Firmware installation failed. Previous firmware was preserved.",
          };
          const reason = messages[failureScenario] || "OTA update failed.";
          setFailureReason(reason);
          setOtaHistory((previous) => [
            { id: Date.now(), version: firmware.version, result: "Failed", reason, time: new Date().toLocaleString() },
            ...previous,
          ]);
          addEvent(reason, "Failed");
          setIsRunning(false);
          return;
        } else {
          addEvent("OTA update failed", "Failed");
          setIsRunning(false);
          return;
        }

        setTimeout(() => {
          pollStatus().catch((error) => {
            setStatus("failed");
            setIsRunning(false);
            addEvent(error.message, "Error");
          });
        }, 1000);
      };

      pollStatus().catch((error) => {
        setStatus("failed");
        setIsRunning(false);
        addEvent(error.message, "Error");
      });
    } catch (error) {
      setPrecheckLoading(false);
      setStatus("failed");
      setFailureReason(error.message);
      setIsRunning(false);
      addEvent(error.message, "Error");
    }
  };

  const simulateChecksumFailure = () => {
    setPushedVersion(availableVersion);
    setStatus("downloading");
    setProgress(0);

    addEvent("OTA update requested", "Success");
    addEvent("Firmware download started", "Info");

    let currentProgress = 0;

    const downloadTimer = setInterval(() => {
      currentProgress += 20;
      setProgress(currentProgress);

      if (currentProgress >= 100) {
        clearInterval(downloadTimer);

        addEvent("Firmware downloaded", "Success");
        addEvent("Checksum verification started", "Info");

        setStatus("verifying");

        setTimeout(() => {
          setStatus("failed");
      setOtaHistory((previous) => [
  {
    id: Date.now(),
    version: availableVersion || pushedVersion || firmwareVersion,
    result: "Failed",
    reason: "SHA-256 checksum mismatch",
    time: new Date().toLocaleString(),
  },
  ...previous,
]);

          addEvent("SHA-256 checksum mismatch", "Failed");
          addEvent("Firmware installation blocked", "Failed");
        }, 1500);
      }
    }, 300);
  };

  const resetUpdate = () => {
    setStatus("ready");
    setProgress(0);
    setFailureReason("");
    setPrecheck(null);
    setPrecheckLoading(false);
    setIsRunning(false);
  };

  const rollbackFirmware = async () => {
    if (rollbackLoading) return;
    setRollbackLoading(true);
    setRollbackStatus("");
    try {
     const response = await fetch(
  "http://127.0.0.1:8000/api/ota/rollback/CAR-001",
  {
    method: "POST",
  }
);
      const result = await response.json();
      if (!response.ok) throw new Error(result.detail || result.message || "Rollback failed");
      const restoredVersion = result.current_firmware || result.firmware_version || result.version || "v1.0.0";
      setFirmwareVersion(restoredVersion);
      setAvailableVersion("v1.1.0");
      setRollbackStatus(`Rollback successful. Vehicle is now running ${restoredVersion}.`);
      addEvent(`Firmware rollback completed: ${restoredVersion}`, "Success");
    } catch (error) {
      setRollbackStatus(error.message || "Rollback failed. Check the backend endpoint.");
      addEvent(`Rollback error: ${error.message}`, "Error");
    } finally {
      setRollbackLoading(false);
    }
  };

  /* ring + step state derived from status */
  const upToDate = status === "ready" && !availableVersion;

  const ringValue =
    status === "downloading" || status === "installing"
      ? progress
      : status === "verifying"
      ? 30
      : status === "ready" && !upToDate
      ? 0
      : 100;

  const ringTone = status === "failed" ? "danger" : "accent";

  const downloadState =
    status === "downloading"
      ? "active"
      : status === "ready"
      ? "pending"
      : "done";

  const verifyState =
    status === "verifying"
      ? "active"
      : status === "failed"
      ? "failed"
      : ["verified", "installing", "completed"].includes(status)
      ? "done"
      : "pending";

  const installState =
    status === "installing"
      ? "active"
      : status === "completed"
      ? "done"
      : status === "failed"
      ? "blocked"
      : "pending";

  const steps = [
    { key: "download", icon: "download", title: "Download", text: "Server sends firmware package", state: downloadState },
    { key: "verify", icon: "shield", title: "Verify", text: "Validate SHA-256 checksum", state: verifyState },
    { key: "install", icon: "chip", title: "Install", text: "Write firmware to vehicle", state: installState },
  ];

  const headline = {
    ready: upToDate ? "Vehicle is up to date" : "Ready to update",
    downloading: "Downloading firmware",
    verifying: "Verifying checksum",
    verified: "Checksum verified",
    installing: "Installing firmware",
    completed: "Update completed",
    failed: failureScenario === "checksum" ? "Verification failed" : "OTA update failed",
  }[status];

  const detail = {
    ready: upToDate
      ? `CAR-001 is running ${firmwareVersion}.`
      : `Firmware ${version} is available for CAR-001.`,
    downloading: "Receiving firmware package from the OTA server.",
    verifying: "Comparing vehicle checksum with server checksum.",
    verified: "SHA-256 checksum matches. Firmware is valid.",
    installing: "Updating vehicle firmware. Do not disconnect.",
    completed: `CAR-001 is now running firmware ${firmwareVersion}.`,
    failed: failureReason || (failureScenario === "checksum" ? "The received firmware does not match the expected SHA-256 checksum." : "The OTA update could not be completed."),
  }[status];

  const badge =
    status === "completed" ? "Completed" : status === "failed" ? "Failed" : status === "ready" ? "Ready" : "In progress";

  return (
    <div className="page">
      <div className={`card ota-card ota-state-${status}`}>
        <div className="card-header">
          <div>
            <p className="section-label">Firmware deployment</p>
            <h3>Push & verify</h3>
          </div>

          <span
            className={`available-badge ${
              status === "failed" ? "danger" : status === "completed" ? "success" : ""
            }`}
          >
            {badge}
          </span>
        </div>

        <div className="ota-layout">
          {/* LEFT - RING */}
          <div className="ota-visual">
            <Ring value={ringValue} size={250} stroke={14} tone={ringTone} spin={status === "verifying"}>
              {status === "downloading" || status === "installing" ? (
                <div className="ring-value">
                  {progress}
                  <span>%</span>
                </div>
              ) : status === "failed" ? (
                <div className="ring-icon danger">
                  <Icon name="x" size={44} />
                </div>
              ) : status === "verifying" ? (
                <div className="ring-icon">
                  <Icon name="shield" size={40} />
                </div>
              ) : status === "ready" && !upToDate ? (
                <div className="ring-icon">
                  <Icon name="update" size={42} />
                </div>
              ) : (
                <div className="ring-icon">
                  <Icon name="check" size={44} />
                </div>
              )}
            </Ring>

            <h4 className={status === "failed" ? "danger-text" : ""} aria-live="polite">{headline}</h4>
            <p>{detail}</p>

            {status === "failed" && (
              <div className="failure-message">
                <strong>Installation blocked</strong>
                <span>Vehicle stays on firmware {firmwareVersion}</span>
              </div>
            )}
          </div>

          {/* RIGHT - DETAILS */}
          <div className="ota-details">
            <div className="firmware-box">
              <div className="firmware-detail">
                <span>Installed</span>
                <strong>{firmwareVersion}</strong>
              </div>

              <div className="firmware-arrow">
                <Icon name="arrow" size={18} />
              </div>

              <div className="firmware-detail">
                <span>New firmware</span>
                <strong className="accent-text">{version || "-"}</strong>
              </div>
            </div>

            <div className="checksum-box">
              <p>
                <Icon name="shield" size={14} />
                SHA-256 checksum
              </p>
              <code>{CHECKSUM}</code>
            </div>

            <ol className="steps">
              {steps.map((step) => (
                <li key={step.key} className={`step ${step.state}`}>
                  <div className="step-icon">
                    {step.state === "done" ? (
                      <Icon name="check" size={16} />
                    ) : step.state === "failed" ? (
                      <Icon name="x" size={16} />
                    ) : (
                      <Icon name={step.icon} size={16} />
                    )}
                  </div>
                  <div>
                    <strong>{step.title}</strong>
                    <span>{step.text}</span>
                  </div>
                </li>
              ))}
            </ol>

            <div className="checksum-box" style={{ marginTop: "18px" }}>
              <p><Icon name="shield" size={14} /> Pre-update checks</p>
              {precheckLoading ? (
                <small>Checking vehicle readiness...</small>
              ) : precheck ? (
                <div style={{ display: "grid", gap: "6px" }}>
                  {[
                    ["Battery", precheck.checks?.battery],
                    ["Network", precheck.checks?.network],
                    ["Storage", precheck.checks?.storage],
                    ["Compatibility", precheck.checks?.compatibility],
                  ].map(([label, passed]) => (
                    <div key={label} style={{ display: "flex", justifyContent: "space-between", gap: "12px" }}>
                      <span>{label}</span>
                      <strong className={passed ? "green-text" : "danger-text"}>
                        {passed ? "Passed" : "Failed"}
                      </strong>
                    </div>
                  ))}
                  <strong className={precheck.allowed ? "green-text" : "danger-text"}>
                    {precheck.allowed ? "Vehicle ready for OTA" : "Update blocked"}
                  </strong>
                </div>
              ) : (
                <small>Checks run automatically before each OTA update.</small>
              )}
            </div>

            <div className="scenario-control" style={{ margin: "18px 0", display: "grid", gap: "8px" }}>
              <label htmlFor="failure-scenario"><strong>Demo scenario</strong></label>
              <select
                id="failure-scenario"
                value={failureScenario}
                onChange={(event) => setFailureScenario(event.target.value)}
                disabled={isRunning || status !== "ready"}
                style={{
                  padding: "10px 12px",
                  borderRadius: "8px",
                  border: "1px solid #34353b",
                  backgroundColor: "#15161a",
                  color: "#f5f5f5",
                  colorScheme: "dark",
                  width: "100%",
                }}
              >
                <option value="none">Normal OTA update</option>
                <option value="network">Network failure</option>
                <option value="low_battery">Low battery</option>
                <option value="storage">Storage failure</option>
                <option value="checksum">Checksum mismatch</option>
                <option value="compatibility">Compatibility failure</option>
                <option value="installation">Installation failure</option>
              </select>
            </div>

            <div className="ota-actions">
              {status === "ready" && availableVersion && (
                <>
                  <button className="primary-button" onClick={startUpdate} disabled={isRunning}>
                    Start OTA update
                    <Icon name="arrow" size={16} />
                  </button>

                  <button className="danger-button" onClick={simulateChecksumFailure} disabled={isRunning}>
                    Simulate checksum failure
                  </button>
                </>
              )}

              {status === "failed" && (
                <button className="secondary-button" onClick={resetUpdate}>
                  Try again
                </button>
              )}

              {status === "completed" && (
                <button className="secondary-button" onClick={resetUpdate}>
                  Back to start
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* OTA UPDATE HISTORY */}
      <div className="card">
        <div className="card-header">
          <div>
            <p className="section-label">Update records</p>
            <h3>OTA update history</h3>
          </div>
          <span className="available-badge muted">{otaHistory.length} records</span>
        </div>

        {otaHistory.length === 0 ? (
          <p className="description">No OTA updates have been performed yet.</p>
        ) : (
          <div className="log-table">
            <div className="log-header">
              <span>Time</span>
              <span>Firmware</span>
              <span>Result</span>
            </div>
            {otaHistory.map((record) => (
              <div className="log-row" key={record.id}>
                <span>{record.time}</span>
                <strong>{record.version}</strong>
                <span className={`chip ${record.result.toLowerCase()}`}>{record.result}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* FIRMWARE ROLLBACK */}
      <div className="card" style={{ marginTop: "18px" }}>
        <div className="card-header">
          <div>
            <p className="section-label">Recovery</p>
            <h3>Firmware rollback</h3>
          </div>
          <span className="available-badge muted">Previous version: v1.0.0</span>
        </div>
        <p className="description">
          Restore the previous firmware if the current update causes issues.
        </p>
        <div className="ota-actions" style={{ marginTop: "14px" }}>
          <button
            className="danger-button"
            onClick={rollbackFirmware}
            disabled={rollbackLoading}
          >
            {rollbackLoading ? "Rolling back..." : "Rollback to previous firmware"}
          </button>
        </div>
        {rollbackStatus && (
          <p className={rollbackStatus.startsWith("Rollback successful") ? "green-text" : "danger-text"}
             style={{ marginTop: "12px" }}>
            {rollbackStatus}
          </p>
        )}
      </div>
    </div>
  );
}



/* =========================
   OTA ANALYTICS
========================= */
function OTAAnalytics({ otaHistory, firmwareVersion }) {
  const [showFirmwareNotes, setShowFirmwareNotes] = useState(false);
  const [firmwareNotes, setFirmwareNotes] = useState("");
  const total = otaHistory.length;
  const successful = otaHistory.filter(
    (r) => r.result === "Success"
  ).length;
  const failed = otaHistory.filter(
    (r) => r.result === "Failed"
  ).length;
  const successRate = total
    ? Math.round((successful / total) * 100)
    : 0;

  // Simulated release profile for demonstration.
  // Replace these values with measured/backend data when available.
  const releases = {
    "v1.0.0": {
      name: "Initial release",
      summary: "Baseline firmware for the OTA simulator.",
      features: [
        "Initial vehicle connectivity",
        "Baseline location reporting",
        "Standard telemetry processing",
      ],
      fixes: ["Initial stable baseline"],
      metrics: [],
    },
    "v1.1.0": {
      name: "Connectivity & telemetry improvements",
      summary:
        "Demonstrates improved location reporting and telemetry responsiveness.",
      features: [
        "Faster location transmission",
        "More frequent location updates",
        "Improved GPS precision",
        "Faster telemetry response",
      ],
      fixes: [
        "Improved connectivity stability",
        "Refined telemetry handling",
      ],
      metrics: [
        {
          name: "Location transmission",
          before: 7,
          after: 2,
          unit: "ms",
          lowerIsBetter: true,
        },
        {
          name: "Location update interval",
          before: 5,
          after: 2,
          unit: "sec",
          lowerIsBetter: true,
        },
        {
          name: "GPS accuracy error",
          before: 10,
          after: 5,
          unit: "m",
          prefix: "±",
          lowerIsBetter: true,
        },
        {
          name: "Telemetry response",
          before: 7,
          after: 2,
          unit: "ms",
          lowerIsBetter: true,
        },
      ],
    },
  };

  const release = releases[firmwareVersion];

  const latestSuccess = otaHistory.find(
    (r) => r.result === "Success"
  );

  const previousVersion =
    latestSuccess?.previousVersion ||
    (firmwareVersion === "v1.1.0" ? "v1.0.0" : null);

  const failureCounts = otaHistory
    .filter((r) => r.result === "Failed")
    .reduce((counts, record) => {
      const reason = record.reason || "Unspecified";
      counts[reason] = (counts[reason] || 0) + 1;
      return counts;
    }, {});

  const failureReasons = Object.entries(failureCounts).sort(
    (a, b) => b[1] - a[1]
  );

  const versions = otaHistory.reduce((counts, record) => {
    const version = record.version || "Unknown";
    counts[version] = (counts[version] || 0) + 1;
    return counts;
  }, {});

  const versionRows = Object.entries(versions).sort(
    (a, b) => b[1] - a[1]
  );

  const maxFailure = Math.max(
    1,
    ...failureReasons.map(([, count]) => count)
  );
  const maxVersion = Math.max(
    1,
    ...versionRows.map(([, count]) => count)
  );

  const panelStyle = {
    padding: "18px",
    border: "1px solid var(--border, #292a30)",
    borderRadius: "14px",
    background: "var(--surface, #0b0b0e)",
  };

  const labelStyle = {
    color: "var(--muted, #8c8d98)",
    fontSize: "12px",
    marginBottom: "8px",
  };

  const metricValue = (value, metric) =>
    `${metric.prefix || ""}${value} ${metric.unit}`;

  return (
    <section className="analytics-page ota-analytics-redesign">
      {/* PAGE HEADER */}
      <div className="analytics-intro">
        <div>
          <p className="section-label">Vehicle software intelligence</p>
          <h2>OTA Analytics</h2>
          <p className="description">
            Firmware impact, update integrity and vehicle software history.
          </p>
        </div>
        <span className="available-badge muted">CAR-001</span>
      </div>

      {/* FIRMWARE IMPACT REPORT */}
      <div className="card analytics-card ota-impact-card" style={{ marginBottom: 18 }}>
        <div className="card-header">
          <div>
            <p className="section-label">Firmware intelligence</p>
            <h3>Firmware impact report</h3>
            <p className="description">
              {release
                ? release.summary
                : `No release notes configured for ${firmwareVersion}.`}
            </p>
          </div>
          <span
            className={`available-badge ${
              release ? "success" : "muted"
            }`}
          >
            {firmwareVersion} installed
          </span>
        </div>

        <div className="ota-version-journey"
          style={{
            ...panelStyle,
            display: "grid",
            gridTemplateColumns: "1fr auto 1fr",
            alignItems: "center",
            gap: 16,
            marginTop: 18,
          }}
        >
          <div>
            <p style={labelStyle}>Previous firmware</p>
            <h2 style={{ margin: 0 }}>
              {previousVersion || "Baseline"}
            </h2>
          </div>

          <Icon name="arrow" size={24} />

          <div>
            <p style={labelStyle}>Installed firmware</p>
            <h2 className="green-text" style={{ margin: 0 }}>
              {firmwareVersion}
            </h2>
          </div>
        </div>

        {release ? (
          <>
            <div className="ota-performance-section" style={{ marginTop: 24 }}>
              <p className="section-label">01 / Performance comparison</p>
              <h3 style={{ marginBottom: 14 }}>
                Before vs. after firmware update
              </h3>

              {release.metrics.length ? (
                <div className="ota-metrics-grid"
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      "repeat(auto-fit, minmax(230px, 1fr))",
                    gap: 14,
                  }}
                >
                  {release.metrics.map((metric) => {
                    const improvement =
                      ((metric.before - metric.after) /
                        metric.before) *
                      100;

                    const isImproved = metric.lowerIsBetter
                      ? metric.after < metric.before
                      : metric.after > metric.before;

                    return (
                      <div
                        key={metric.name}
                        className="stat-card highlight"
                        style={{ padding: 18 }}
                      >
                        <p style={labelStyle}>{metric.name}</p>

                        <h3 style={{ margin: "8px 0" }}>
                          {metricValue(metric.after, metric)}
                        </h3>

                        <p style={labelStyle}>
                          Previous: {metricValue(metric.before, metric)}
                        </p>

                        <div
                          style={{
                            height: 7,
                            background: "#292a30",
                            borderRadius: 8,
                            overflow: "hidden",
                            margin: "12px 0",
                          }}
                        >
                          <div
                            style={{
                              width: `${Math.min(
                                100,
                                Math.max(0, metric.after / metric.before * 100)
                              )}%`,
                              height: "100%",
                              background: "var(--accent, #ef233c)",
                              borderRadius: 8,
                            }}
                          />
                        </div>

                        <span
                          className={
                            isImproved ? "green-text" : "danger-text"
                          }
                        >
                          {isImproved
                            ? `${Math.abs(improvement).toFixed(1)}% lower`
                            : `${Math.abs(improvement).toFixed(1)}% higher`}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="description">
                  This is the baseline firmware. No previous-version
                  performance comparison is configured.
                </p>
              )}
            </div>

            <div className="ota-highlights-grid"
              style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(240px, 1fr))",
                gap: 14,
                marginTop: 20,
              }}
            >
              <div style={panelStyle}>
                <p className="section-label">02 / New capabilities</p>
                <h3>Release highlights</h3>
                {release.features.map((feature) => (
                  <p key={feature} style={{ margin: "12px 0" }}>
                    <span className="green-text">✓ </span>
                    {feature}
                  </p>
                ))}
              </div>

              <div style={panelStyle}>
                <p className="section-label">03 / Reliability</p>
                <h3>Fixes & stability</h3>
                {release.fixes.map((fix) => (
                  <p key={fix} style={{ margin: "12px 0" }}>
                    <span className="green-text">✓ </span>
                    {fix}
                  </p>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div style={{ ...panelStyle, marginTop: 18 }}>
            <h3>Release information unavailable</h3>
            <p className="description">
              Add release notes and comparison metrics for {firmwareVersion}
              to the release configuration.
            </p>
          </div>
        )}

        <p className="description" style={{ marginTop: 18 }}>
          Demo note: Release notes and performance values are illustrative
          simulator data, not measurements from a production vehicle.
        </p>
      </div>
      {/* Automatically show the installed v1.1.0 release notes; no button click required. */}
      {firmwareVersion === "v1.1.0" && (
        <section className="card ota-auto-release-notes" aria-labelledby="ota-auto-notes-title">
          <div className="oa-auto-notes-heading">
            <div>
              <p className="section-label">Firmware documentation · v1.1.0</p>
              <h3 id="ota-auto-notes-title">Firmware release notes</h3>
              <p className="description">
                Connectivity and telemetry improvements included in the installed release.
              </p>
            </div>
            <span className="available-badge success">Installed</span>
          </div>
          <div className="oa-auto-notes-columns">
            <div className="oa-auto-notes-group">
              <h4>What's new</h4>
              <ul>
                <li>Faster location transmission</li>
                <li>Location updates every 2 seconds</li>
                <li>Improved GPS precision</li>
                <li>Faster telemetry response</li>
              </ul>
            </div>
            <div className="oa-auto-notes-group">
              <h4>Fixes and stability</h4>
              <ul>
                <li>Improved connectivity stability</li>
                <li>Refined telemetry handling</li>
              </ul>
            </div>
          </div>
          <p className="oa-auto-notes-disclaimer">
            Simulator release notes: performance values are illustrative and are not production-vehicle measurements.
          </p>
        </section>
      )}

      <button
        className="firmware-notes-button ota-notes-action"
        onClick={async () => {
          try {
            const response = await fetch("http://127.0.0.1:8000/api/firmware/notes");
            if (!response.ok) throw new Error("Could not load firmware notes");
            const notes = await response.text();
            setFirmwareNotes(notes);
            setShowFirmwareNotes(true);
          } catch (error) {
            alert(error.message || "Could not load firmware notes");
          }
        }}
      >
        <Icon name="logs" size={17} />
        <span>View firmware release notes</span>
        <Icon name="arrow" size={15} />
      </button>

      {showFirmwareNotes && (
        <div
          className="firmware-modal-overlay"
          onClick={() => setShowFirmwareNotes(false)}
        >
          <section
            className="firmware-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="firmware-modal-heading"
            onClick={(event) => event.stopPropagation()}
          >
            <header className="firmware-modal-header">
              <div className="firmware-modal-title">
                <div className="firmware-file-icon">
                  <Icon name="logs" size={22} />
                </div>
                <div>
                  <h2 id="firmware-modal-heading">Firmware release notes</h2>
                  <p>firmware-notes.txt · Release documentation</p>
                </div>
              </div>
              <button
                className="firmware-modal-close"
                onClick={() => setShowFirmwareNotes(false)}
                aria-label="Close firmware notes"
              >
                <Icon name="x" size={20} />
              </button>
            </header>

            <div className="firmware-modal-body">
              {firmwareNotes ? (
                <pre>{firmwareNotes}</pre>
              ) : (
                <p className="description">No release notes were returned.</p>
              )}
            </div>

            <footer className="firmware-modal-footer">
              <span><Icon name="shield" size={15} /> OTA release documentation</span>
              <button
                className="firmware-modal-done"
                onClick={() => setShowFirmwareNotes(false)}
              >
                Close
              </button>
            </footer>
          </section>
        </div>
      )}

      {/* UPDATE INTEGRITY */}
      <div className="card analytics-card ota-integrity-card" style={{ marginBottom: 18 }}>
        <div className="card-header">
          <div>
            <p className="section-label">04 / Update assurance</p>
            <h3>Update integrity report</h3>
          </div>
          <span className="available-badge muted">
            {latestSuccess ? "Successful attempt recorded" : "No success recorded"}
          </span>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(180px, 1fr))",
            gap: 12,
            marginTop: 16,
          }}
        >
          {[
            {
              title: "Download",
              detail: latestSuccess ? "Update recorded" : "No success recorded",
            },
            {
              title: "Checksum verification",
              detail:
                latestSuccess?.checksumVerified === true
                  ? "Verified"
                  : "Verification detail not stored",
            },
            {
              title: "Installation",
              detail: latestSuccess ? "Success recorded" : "Awaiting successful update",
            },
            {
              title: "Installed version",
              detail: firmwareVersion,
            },
          ].map((item) => (
            <div key={item.title} style={panelStyle}>
              <p style={labelStyle}>{item.title}</p>
              <strong>{item.detail}</strong>
            </div>
          ))}
        </div>

        <p className="description" style={{ marginTop: 14 }}>
          Verification status is reported only when it is present in the
          recorded OTA history. A successful update record alone does not
          prove every integrity check.
        </p>
      </div>

      {/* OTA SUMMARY */}
      <div className="stats-grid analytics-stats ota-summary-stats">
        <div className="stat-card">
          <div className="stat-top"><p>Total attempts</p></div>
          <h3>{total}</h3>
          <span>Recorded OTA runs</span>
        </div>

        <div className="stat-card">
          <div className="stat-top"><p>Successful updates</p></div>
          <h3>{successful}</h3>
          <span>Completed successfully</span>
        </div>

        <div className="stat-card">
          <div className="stat-top"><p>Failed updates</p></div>
          <h3>{failed}</h3>
          <span>Unsuccessful attempts</span>
        </div>

        <div className="stat-card highlight">
          <div className="stat-top"><p>Success rate</p></div>
          <h3>{successRate}%</h3>
          <span>{successful} of {total} attempts</span>
        </div>
      </div>

      {/* FAILURE ANALYSIS */}
      <div className="dashboard-grid analytics-grid">
        <div className="card analytics-card">
          <div className="card-header">
            <div>
              <p className="section-label">Reliability monitoring</p>
              <h3>Failure analysis</h3>
            </div>
            <span className="available-badge muted">{failed} failed</span>
          </div>

          {failureReasons.length === 0 ? (
            <p className="description">No failed OTA attempts recorded.</p>
          ) : (
            <div className="analytics-bars">
              {failureReasons.map(([reason, count]) => (
                <div className="analytics-bar-row" key={reason}>
                  <div className="analytics-bar-label">
                    <span>{reason.replaceAll("_", " ")}</span>
                    <strong>{count}</strong>
                  </div>
                  <div className="analytics-bar-track">
                    <div
                      className="analytics-bar-fill failure"
                      style={{
                        width: `${(count / maxFailure) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card analytics-card">
          <div className="card-header">
            <div>
              <p className="section-label">Deployment history</p>
              <h3>Updates by version</h3>
            </div>
            <span className="available-badge muted">
              {versionRows.length} versions
            </span>
          </div>

          {versionRows.length === 0 ? (
            <p className="description">No OTA history recorded yet.</p>
          ) : (
            <div className="analytics-bars">
              {versionRows.map(([version, count]) => (
                <div className="analytics-bar-row" key={version}>
                  <div className="analytics-bar-label">
                    <span>{version}</span>
                    <strong>{count}</strong>
                  </div>
                  <div className="analytics-bar-track">
                    <div
                      className="analytics-bar-fill"
                      style={{
                        width: `${(count / maxVersion) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* RECENT UPDATE HISTORY */}
      <div className="card analytics-card analytics-history">
        <div className="card-header">
          <div>
            <p className="section-label">05 / Audit trail</p>
            <h3>Recent OTA attempts</h3>
          </div>
          <span className="available-badge muted">
            {Math.min(total, 8)} shown
          </span>
        </div>

        {total === 0 ? (
          <p className="description">No OTA attempts recorded yet.</p>
        ) : (
          <div className="log-table">
            <div className="log-header">
              <span>Time</span>
              <span>Firmware</span>
              <span>Result</span>
            </div>
            {otaHistory.slice(0, 8).map((record) => (
              <div className="log-row" key={record.id}>
                <span>{record.time || "—"}</span>
                <strong>{record.version || "Unknown"}</strong>
                <span
                  className={`chip ${(record.result || "unknown").toLowerCase()}`}
                >
                  {record.result || "Unknown"}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/* =========================
   EVENT LOGS
========================= */

const FILTERS = ["All", "Success", "Info", "Failed"];

function EventLogs() {
  const [filter, setFilter] = useState("All");
  const [eventLogs, setEventLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [clearing, setClearing] = useState(false);
  const [notice, setNotice] = useState("");

  const loadEvents = async () => {
    try {
      const response = await fetch("http://127.0.0.1:8000/api/events");
      if (!response.ok) throw new Error("Could not load backend events");
      const data = await response.json();
      setEventLogs(data);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleClearEvents = async () => {
    if (!window.confirm("Clear all event logs? OTA update history, firmware, and vehicle data will remain unchanged.")) return;
    setClearing(true);
    setNotice("");
    try {
      const response = await fetch("http://127.0.0.1:8000/api/events", { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.detail || "Could not clear event logs");
      setEventLogs([]);
      setFilter("All");
      setNotice(`${result.deleted_count ?? 0} event logs cleared.`);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setClearing(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const visibleLogs =
    filter === "All" ? eventLogs : eventLogs.filter((log) => log.status === filter);

  return (
    <div className="page">
      <div className="card">
        <div className="card-header">
          <div>
            <p className="section-label">System activity</p>
            <h3>Event logs</h3>
          </div>

          <div className="event-log-actions">
            <span className="available-badge muted">{eventLogs.length} events</span>
            <button
              type="button"
              className="clear-event-logs"
              onClick={handleClearEvents}
              disabled={clearing || loading || eventLogs.length === 0}
              title="Delete event logs only; OTA update history is preserved"
            >
              {clearing ? "Clearing..." : "Clear logs"}
            </button>
          </div>
        </div>

        {notice && <p className="event-log-notice" role="status">{notice}</p>}

        <div className="filters">
          {FILTERS.map((item) => (
            <button
              key={item}
              className={`filter ${filter === item ? "active" : ""}`}
              onClick={() => setFilter(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="log-table">
          <div className="log-header">
            <span>Time</span>
            <span>Event</span>
            <span>Status</span>
          </div>

          {loading && <div className="log-empty">Loading events...</div>}

          {!loading && error && (
            <div className="log-empty">
              {error}. Make sure the backend is running.
            </div>
          )}

          {!loading && !error && visibleLogs.length === 0 && (
            <div className="log-empty">No {filter.toLowerCase()} events yet.</div>
          )}

          {!loading && !error && visibleLogs.map((log) => (
            <LogRow
              key={log.id}
              time={new Date(log.timestamp).toLocaleString()}
              event={log.event}
              status={log.status}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function LogRow({ time, event, status }) {
  return (
    <div className="log-row">
      <span className="log-time">{time}</span>

      <strong>{event}</strong>

      <span className={`chip ${status.toLowerCase()}`}>{status}</span>
    </div>
  );
}

/* =========================
   VEHICLE
========================= */

function Vehicle({ firmwareVersion, availableVersion }) {
  return (
    <div className="page">
      <div className="card">
        <p className="section-label">Vehicle information</p>

        <h3 className="vehicle-title">CAR-001</h3>

        <div className="vehicle-grid">
          <div className="vehicle-info">
            <div className="vehicle-icon">
              <Icon name="signal" />
            </div>
            <div>
              <span>Connection</span>
              <strong className="green-text">Connected</strong>
            </div>
          </div>

          <div className="vehicle-info">
            <div className="vehicle-icon">
              <Icon name="chip" />
            </div>
            <div>
              <span>Current firmware</span>
              <strong>{firmwareVersion}</strong>
            </div>
          </div>

          <div className="vehicle-info">
            <div className="vehicle-icon">
              <Icon name="update" />
            </div>
            <div>
              <span>OTA status</span>
              <strong>{availableVersion ? "Ready for update" : "Up to date"}</strong>
            </div>
          </div>

          <div className="vehicle-info">
            <div className="vehicle-icon">
              <Icon name="car" />
            </div>
            <div>
              <span>Vehicle ID</span>
              <strong>CAR-001</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;