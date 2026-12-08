import test from "node:test";
import assert from "node:assert/strict";
import { initialize, advance, toggleFault } from "../src/simulation.ts";
test("floor starts with six independent machines and two minutes of samples", () => {
  const fleet = initialize(120000);
  assert.equal(fleet.length, 6);
  assert.ok(fleet.every((m) => m.history.length === 60 && !m.alarm));
  assert.equal(fleet[0].history[0].time, 2000);
  assert.equal(toggleFault(fleet[0]).fault, true);
  assert.ok(fleet.every((m) => !m.fault));
});
test("sustained fault stops once, clearing it allows gradual recovery", () => {
  let machine = toggleFault(initialize(120000)[1]);
  for (let i = 0; i < 100; i++) machine = advance(machine);
  assert.equal(machine.alarm, true);
  assert.equal(
    machine.events.filter((e) => e.message.includes("stopped")).length,
    1,
  );
  machine = toggleFault(machine);
  for (let i = 0; i < 100; i++) machine = advance(machine);
  assert.equal(machine.alarm, false);
  assert.equal(machine.history.length, 60);
  assert.equal(
    machine.events.filter((e) => e.message.includes("resumed")).length,
    1,
  );
});
