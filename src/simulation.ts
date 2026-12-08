export const sampleInterval = 2000;
export const limits = { temperature: 72, vibration: 5 };
export const names = [
  "Satin",
  "Twill",
  "Jacquard",
  "Canvas",
  "Denim",
  "Velvet",
];
export type Reading = { time: number; temperature: number; vibration: number };
export type FloorEvent = { time: number; message: string };
export type Machine = {
  id: number;
  history: Reading[];
  events: FloorEvent[];
  fault: boolean;
  alarm: boolean;
};
function reading(id: number, time: number, load: number): Reading {
  const phase = time / sampleInterval + id * 3;
  const ripple = Math.sin(phase * 0.34) + 0.65 * Math.sin(phase * 0.87);
  return {
    time,
    temperature: +(48 + id * 1.8 + ripple * 2 + load * 30).toFixed(1),
    vibration: +(1.3 + id * 0.17 + ripple * 0.18 + load * 4).toFixed(2),
  };
}
export function initialize(time: number): Machine[] {
  return names.map((_, id) => ({
    id,
    fault: false,
    alarm: false,
    history: Array.from({ length: 60 }, (_, i) =>
      reading(id, time - (59 - i) * sampleInterval, 0),
    ),
    events: [
      { time: time - 59 * sampleInterval, message: "Monitoring started" },
    ],
  }));
}
function log(machine: Machine, time: number, message: string) {
  return [{ time, message }, ...machine.events].slice(0, 30);
}
export function toggleFault(machine: Machine): Machine {
  const time = machine.history.at(-1)!.time;
  return {
    ...machine,
    fault: !machine.fault,
    events: log(
      machine,
      time,
      machine.fault ? "Fault cleared by operator" : "Bearing fault injected",
    ),
  };
}
export function advance(machine: Machine): Machine {
  const last = machine.history.at(-1)!;
  const time = last.time + sampleInterval;
  const baseline = reading(machine.id, last.time, 0);
  const previousLoad = (last.temperature - baseline.temperature) / 30;
  const load = Math.max(
    0,
    Math.min(1, previousLoad + (machine.fault ? 0.16 : -0.12)),
  );
  const next = reading(machine.id, time, load);
  const alarm =
    next.temperature >= limits.temperature ||
    next.vibration >= limits.vibration;
  return {
    ...machine,
    alarm,
    history: [...machine.history.slice(1), next],
    events:
      alarm === machine.alarm
        ? machine.events
        : log(
            machine,
            time,
            alarm
              ? "Threshold crossed · machine stopped"
              : "Readings normalized · production resumed",
          ),
  };
}
