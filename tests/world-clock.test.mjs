import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorldClock, WORLD_DAY_MINUTES, WORLD_CYCLE_SECONDS } from '../src/gameplay/world-clock.mjs';

test('world clock begins in daylight and exposes a stable 24-hour cycle', () => {
  const clock = createWorldClock();
  const state = clock.getState();
  assert.equal(state.time, '08:00');
  assert.equal(state.phase, 'day');
  assert.equal(state.isNight, false);
  assert.equal(state.nightFactor, 0);
});

test('clock advances continuously through dusk, night and dawn', () => {
  const clock = createWorldClock({ elapsed: 17 * 60 + 30 });
  assert.equal(clock.getState().phase, 'dusk');
  clock.advance(150);
  assert.equal(clock.getState().phase, 'dusk');
  clock.advance(600);
  assert.equal(clock.getState().phase, 'night');
  clock.advance(2700);
  assert.equal(clock.getState().phase, 'dawn');
});

test('time is serializable and restores without resetting between areas', () => {
  const first = createWorldClock({ elapsed: 12 * 60 + 22 });
  first.advance(987.5);
  const restored = createWorldClock(first.snapshot());
  assert.equal(restored.getState().elapsed, first.getState().elapsed);
  assert.equal(restored.getState().time, first.getState().time);
});

test('lighting responds to night and NPC activity follows daily schedules', () => {
  const clock = createWorldClock({ elapsed: 2 * 60 });
  const night = clock.getState();
  assert.equal(night.isNight, true);
  assert.ok(night.torchStrength > 1);
  assert.equal(clock.getActivity('guard'), 'rest');
  const day = createWorldClock({ elapsed: 10 * 60 });
  assert.equal(day.getActivity('guard'), 'patrol');
  assert.equal(day.getActivity('merchant'), 'trade');
  assert.equal(day.getActivity('mage'), 'study');
  assert.equal(clock.getActivity('mage'), 'rest');
});

test('cycle wraps cleanly after one full world day', () => {
  const clock = createWorldClock({ elapsed: WORLD_DAY_MINUTES - 2 });
  clock.advance(10);
  assert.equal(clock.getState().time, '00:00');
});

test('one complete world day takes exactly two real hours', () => {
  const clock = createWorldClock({ elapsed: 8 * 60 });
  clock.advance(WORLD_CYCLE_SECONDS / 2);
  assert.equal(clock.getState().time, '20:00');
  clock.advance(WORLD_CYCLE_SECONDS / 2);
  assert.equal(clock.getState().time, '08:00');
});
