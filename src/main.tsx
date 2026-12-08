import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  advance,
  initialize,
  limits,
  names,
  sampleInterval,
  toggleFault,
} from "./simulation";
import { Trend, clock, type Metric } from "./Trend";
import "./style.css";

const code = (id: number) => "LM-" + String(id + 1).padStart(2, "0");
function App() {
  const [fleet, setFleet] = useState(() => initialize(Date.now()));
  const [selected, select] = useState(0);
  const [metric, setMetric] = useState<Metric>("temperature");
  const [paused, pause] = useState(false);
  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(
      () => setFleet((previous) => previous.map(advance)),
      sampleInterval,
    );
    return () => window.clearInterval(timer);
  }, [paused]);
  const machine = fleet[selected],
    latest = machine.history.at(-1)!;
  const stopped = fleet.filter((m) => m.alarm).length;
  const unit = metric === "temperature" ? "°C" : "mm/s";
  const changeFault = () =>
    setFleet((previous) =>
      previous.map((m) => (m.id === selected ? toggleFault(m) : m)),
    );
  return (
    <>
      <header>
        <div className="brand">
          <i aria-hidden="true">≋</i>Loom Pulse
        </div>
        <span>Operations console</span>
      </header>
      <main>
        <div className="intro flex flex-wrap items-end justify-between gap-4">
          <div>
            <small>TEXTILE OPERATIONS</small>
            <h1>Production floor</h1>
            <p>Machine health and live telemetry across the weaving floor.</p>
          </div>
          <button className="secondary" onClick={() => pause(!paused)}>
            {paused ? "Resume simulation" : "Pause simulation"}
          </button>
        </div>
        <section className="stats" aria-label="Floor summary">
          {[
            ["Machines online", "06"],
            ["In production", String(6 - stopped).padStart(2, "0")],
            ["Active alerts", String(stopped).padStart(2, "0")],
          ].map(([label, value]) => (
            <div key={label}>
              <small>{label}</small>
              <strong>{value}</strong>
            </div>
          ))}
        </section>
        <div className="columns">
          <section className="floor">
            <small>FLOOR MAP</small>
            <h2>Weaving hall</h2>
            <p>Select a station to inspect its signals.</p>
            <div className="map">
              {fleet.map((m) => (
                <button
                  key={m.id}
                  aria-pressed={selected === m.id}
                  className={"station " + (m.alarm ? "alert" : "")}
                  onClick={() => select(m.id)}
                >
                  <span className="loom" aria-hidden="true">
                    <b />
                    <b />
                    <b />
                  </span>
                  <strong>{code(m.id)}</strong>
                  <span>{names[m.id]}</span>
                  <em>{m.alarm ? "Stopped" : "Running"}</em>
                </button>
              ))}
            </div>
            <footer>
              <span className="dot" />{" "}
              {paused ? "Simulation paused" : "Simulation live"} · 2 s sample
              interval
            </footer>
          </section>
          <section className="panel">
            <small>STATION TELEMETRY</small>
            <h2>
              {names[selected]} <span>{code(selected)}</span>
            </h2>
            <div className="metrics">
              {(["temperature", "vibration"] as const).map((key) => (
                <button
                  key={key}
                  aria-pressed={metric === key}
                  onClick={() => setMetric(key)}
                >
                  <small>{key}</small>
                  <strong>
                    {latest[key]}{" "}
                    <sub>{key === "temperature" ? "°C" : "mm/s"}</sub>
                  </strong>
                </button>
              ))}
            </div>
            <div className="chartlabel">
              <b>Signal history</b>
              <span>
                Limit {limits[metric]} {unit}
              </span>
            </div>
            <Trend history={machine.history} metric={metric} />
            <div className="action">
              <div>
                <b>Bearing fault</b>
                <p>
                  {machine.fault
                    ? "Fault active"
                    : machine.alarm
                      ? "Recovering"
                      : "Simulation control"}
                </p>
              </div>
              <button onClick={changeFault}>
                {machine.fault ? "Clear fault" : "Inject fault"}
              </button>
            </div>
          </section>
        </div>
        <section className="panel journal">
          <small>STATION EVENT LOG</small>
          <h2>Event history</h2>
          <ul>
            {machine.events.map((e, i) => (
              <li key={i}>
                <time>{clock(e.time)}</time>
                <b>{code(selected)}</b>
                {e.message}
              </li>
            ))}
          </ul>
        </section>
      </main>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
