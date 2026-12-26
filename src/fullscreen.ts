import { useCallback, useEffect, useState } from 'react';

/** 브라우저마다 다른 전체 화면 API(표준 + webkit 접두어)를 감싼다. */
type FsDocument = Document & {
  webkitFullscreenEnabled?: boolean;
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
};
type FsElement = HTMLElement & {
  webkitRequestFullscreen?: (options?: unknown) => Promise<void> | void;
};

export function fullscreenSupported(doc: FsDocument = document as FsDocument): boolean {
  const el = doc.documentElement as FsElement;
  const enabled = doc.fullscreenEnabled ?? doc.webkitFullscreenEnabled ?? false;
  return !!enabled && (typeof el.requestFullscreen === 'function' || typeof el.webkitRequestFullscreen === 'function');
}

export function isFullscreen(doc: FsDocument = document as FsDocument): boolean {
  return !!(doc.fullscreenElement ?? doc.webkitFullscreenElement);
}

/**
 * 문서 전체를 전체 화면으로 켜거나 끈다(알림·기록장 같은 대화 상자도 함께 보이도록).
 * 학생이 거절하거나 브라우저가 막아도 오류를 내지 않고 false를 돌려준다.
 */
export async function toggleFullscreen(doc: FsDocument = document as FsDocument): Promise<boolean> {
  try {
    if (isFullscreen(doc)) {
      if (doc.exitFullscreen) await doc.exitFullscreen();
      else await doc.webkitExitFullscreen?.();
    } else {
      const el = doc.documentElement as FsElement;
      if (el.requestFullscreen) await el.requestFullscreen({ navigationUI: 'hide' });
      else await el.webkitRequestFullscreen?.();
    }
    return true;
  } catch {
    return false;
  }
}

/** 전체 화면 상태를 따라가는 훅. 지원하지 않는 브라우저에서는 supported가 false. */
export function useFullscreen() {
  const [supported] = useState(() => typeof document !== 'undefined' && fullscreenSupported());
  const [active, setActive] = useState(() => typeof document !== 'undefined' && isFullscreen());
  useEffect(() => {
    if (!supported) return;
    const update = () => setActive(isFullscreen());
    document.addEventListener('fullscreenchange', update);
    document.addEventListener('webkitfullscreenchange', update);
    return () => {
      document.removeEventListener('fullscreenchange', update);
      document.removeEventListener('webkitfullscreenchange', update);
    };
  }, [supported]);
  const toggle = useCallback(() => toggleFullscreen(), []);
  return { supported, active, toggle };
}
