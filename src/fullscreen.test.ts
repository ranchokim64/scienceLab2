import { describe, expect, it } from 'vitest';
import { fullscreenSupported, isFullscreen, toggleFullscreen } from './fullscreen';

/** 표준 API 또는 webkit 접두어 API만 가진 가짜 문서 */
function fakeDoc(kind: 'standard' | 'webkit' | 'none', refuse = false) {
  const doc: Record<string, unknown> = {};
  const el: Record<string, unknown> = {};
  doc.documentElement = el;
  if (kind === 'standard') {
    doc.fullscreenEnabled = true;
    doc.fullscreenElement = null;
    el.requestFullscreen = async () => {
      if (refuse) throw new Error('거절');
      doc.fullscreenElement = el;
    };
    doc.exitFullscreen = async () => {
      doc.fullscreenElement = null;
    };
  } else if (kind === 'webkit') {
    doc.webkitFullscreenEnabled = true;
    doc.webkitFullscreenElement = null;
    el.webkitRequestFullscreen = () => {
      doc.webkitFullscreenElement = el;
    };
    doc.webkitExitFullscreen = () => {
      doc.webkitFullscreenElement = null;
    };
  }
  return doc as unknown as Document;
}

describe('전체 화면', () => {
  it('표준 API로 켜고 끈다', async () => {
    const d = fakeDoc('standard');
    expect(fullscreenSupported(d)).toBe(true);
    expect(await toggleFullscreen(d)).toBe(true);
    expect(isFullscreen(d)).toBe(true);
    await toggleFullscreen(d);
    expect(isFullscreen(d)).toBe(false);
  });

  it('webkit 접두어만 있는 브라우저(예전 아이패드 사파리)에서도 동작한다', async () => {
    const d = fakeDoc('webkit');
    expect(fullscreenSupported(d)).toBe(true);
    await toggleFullscreen(d);
    expect(isFullscreen(d)).toBe(true);
    await toggleFullscreen(d);
    expect(isFullscreen(d)).toBe(false);
  });

  it('지원하지 않으면 단추를 숨길 수 있게 false를 알려 준다', () => {
    expect(fullscreenSupported(fakeDoc('none'))).toBe(false);
  });

  it('거절되어도 오류 없이 false를 돌려준다', async () => {
    const d = fakeDoc('standard', true);
    await expect(toggleFullscreen(d)).resolves.toBe(false);
    expect(isFullscreen(d)).toBe(false);
  });
});
