/**
 * 교실 공방 플레이 횟수 세기(게임 이름: circuit-lab).
 * index.html이 불러오는 plays.js의 window.Plays를 쓴다. 보내는 것은 게임 이름과 시작/끝뿐이며,
 * plays.js를 불러오지 못했거나 보내지 못해도 앱은 그대로 동작한다.
 */
export const GAME = 'circuit-lab';
const DAY_KEY = 'banjjak-circuit:playStartedOn';

interface PlaysApi {
  start: (game: string) => void;
  end: (game: string) => void;
}
type Win = { Plays?: PlaysApi };
type Store = Pick<Storage, 'getItem' | 'setItem'>;

const today = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

let startedThisPage = false;

/**
 * 그날 이 기기에서 처음 회로를 만지기 시작했을 때 한 번만 「시작」을 센다.
 * 새로고침하거나 이어서 해도 같은 날이면 다시 세지 않는다.
 */
export function countStart(win: Win = window as Win, store: Store | null = safeStorage(), now = new Date()): boolean {
  const plays = win.Plays;
  if (!plays) return false; // plays.js가 없으면 표시도 남기지 않는다(나중에 불러와지면 그때 센다)
  const day = today(now);
  try {
    if (store) {
      if (store.getItem(DAY_KEY) === day) return false;
      store.setItem(DAY_KEY, day);
    } else if (startedThisPage) {
      return false;
    }
  } catch {
    if (startedThisPage) return false;
  }
  startedThisPage = true;
  try {
    plays.start(GAME);
  } catch {
    /* 세지 못해도 앱은 그대로 */
  }
  return true;
}

/** 단원 마무리(스스로 확인하기를 끝까지 푼 때)에 「끝」을 센다. 한 번 시작에 한 번만 세는 것은 plays.js가 맡는다. */
export function countEnd(win: Win = window as Win) {
  try {
    win.Plays?.end(GAME);
  } catch {
    /* 무시 */
  }
}

function safeStorage(): Store | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

/** 시험용 */
export function _resetForTest() {
  startedThisPage = false;
}
