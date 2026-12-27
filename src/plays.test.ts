import { beforeEach, describe, expect, it } from 'vitest';
import { _resetForTest, countEnd, countStart, GAME } from './plays';

function setup() {
  const calls: string[] = [];
  const win = { Plays: { start: (g: string) => calls.push(`start:${g}`), end: (g: string) => calls.push(`end:${g}`) } };
  const data = new Map<string, string>();
  const store = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
  return { calls, win, store };
}

describe('플레이 횟수 세기', () => {
  beforeEach(() => _resetForTest());

  it('같은 날에는 시작을 한 번만 센다(새로고침해도)', () => {
    const { calls, win, store } = setup();
    const day = new Date(2026, 11, 27, 9);
    expect(countStart(win, store, day)).toBe(true);
    expect(countStart(win, store, day)).toBe(false);
    _resetForTest(); // 새로고침
    expect(countStart(win, store, new Date(2026, 11, 27, 15))).toBe(false);
    expect(calls).toEqual([`start:${GAME}`]);
  });

  it('다음 날에는 다시 센다', () => {
    const { calls, win, store } = setup();
    countStart(win, store, new Date(2026, 11, 27));
    _resetForTest();
    countStart(win, store, new Date(2026, 11, 28));
    expect(calls).toEqual(['start:circuit-lab', 'start:circuit-lab']);
  });

  it('plays.js를 불러오지 못했으면 오류 없이 넘어가고 표시도 남기지 않는다', () => {
    const { store, calls, win } = setup();
    expect(countStart({}, store)).toBe(false);
    expect(() => countEnd({})).not.toThrow();
    expect(countStart(win, store)).toBe(true); // 나중에 불러와지면 그때 센다
    expect(calls).toEqual(['start:circuit-lab']);
  });

  it('저장소가 막혀도, Plays가 오류를 내도 앱은 멈추지 않는다', () => {
    const broken = { getItem: () => { throw new Error('막힘'); }, setItem: () => { throw new Error('막힘'); } };
    const bad = { Plays: { start: () => { throw new Error('x'); }, end: () => { throw new Error('x'); } } };
    expect(() => countStart(bad, broken)).not.toThrow();
    expect(countStart(bad, broken)).toBe(false); // 이번 화면에서는 이미 셌다
    expect(() => countEnd(bad)).not.toThrow();
  });

  it('끝은 게임 이름으로 보낸다', () => {
    const { calls, win } = setup();
    countEnd(win);
    expect(calls).toEqual(['end:circuit-lab']);
  });
});
