# Loom Pulse

![React](https://img.shields.io/badge/React-19-203f35) ![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178c6) ![Status](https://img.shields.io/badge/status-interactive_demo-467343) ![License](https://img.shields.io/badge/license-MIT-414747)

An interactive textile-floor simulator for exploring machine telemetry, bearing faults, and production interruptions.

![Six weaving stations with live telemetry and a station event log](docs/production-floor.png)

## Why I built this

Working with embroidery machines raised a practical question: if a machine starts behaving differently, how can the operator see which station needs attention and what changed first? This project turns that question into a reproducible weaving-floor demonstration. The readings and thresholds are illustrative.

## Try the incident workflow

1. Select a station on the floor map. Switch between temperature and vibration to inspect its last 60 readings.
2. Select **Inject fault**. The simulated load rises every two seconds. The dashed line marks the selected signal's limit.
3. Watch the station stop when temperature reaches 72 °C or vibration reaches 5 mm/s. The floor totals and event history update together.
4. Select **Clear fault**. Load decays over several samples. Production resumes once both readings fall below their limits.

Pause the simulation to inspect a sample. Each station retains its own history while you inspect another. Reloading starts a fresh session.

## Architecture and stack

| Layer                        | Responsibility                                                                                                                     |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| TypeScript simulation engine | Pure transitions generate time-series samples, apply load, detect threshold crossings and retain the latest 30 events per machine. |
| React dashboard              | One fleet-level timer advances all stations. Selection and metric controls only change the view.                                   |
| Recharts                     | Responsive area chart, hover inspection and a metric-specific limit line.                                                          |
| Tailwind CSS and CSS         | Responsive layout, keyboard focus states and labeled station status.                                                               |
| Vite                         | Development server and static production build.                                                                                    |

## Getting started

Install Node.js 22.13 or later and npm. From the project directory run:

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. The simulation runs entirely in your browser without API keys or a backend.

## Verification

```sh
npm test
npm run build
npm run preview
```

Tests exercise independent station initialization, bounded sample history, threshold transitions and recovery. The production build checks TypeScript before bundling. Preview serves the compiled application from `dist/`.

## Screenshots and recordings

The overview above is captured from the production build. To refresh it, save a desktop capture as `docs/production-floor.png`. For an incident walkthrough, record the inject–stop–clear–resume sequence, save it as `docs/fault-recovery.gif`, and embed it here with Markdown image syntax.

## License

MIT. See [LICENSE](LICENSE).
