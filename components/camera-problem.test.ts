import { describe, expect, it } from 'vitest';
import { cameraProblemFromError, cameraUnavailable, isInAppBrowser } from './camera-problem';

const CHROME = 'Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36';
const INSTAGRAM = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 357.0.0';
const ANDROID_WEBVIEW = 'Mozilla/5.0 (Linux; Android 14; SM-A546E; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0 Mobile Safari/537.36';

describe('camera problems', () => {
  it('spots in-app browsers', () => {
    expect(isInAppBrowser(INSTAGRAM)).toBe(true);
    expect(isInAppBrowser(ANDROID_WEBVIEW)).toBe(true);
    expect(isInAppBrowser(CHROME)).toBe(false);
  });

  it('sorts getUserMedia failures', () => {
    expect(cameraProblemFromError({ name: 'NotFoundError' }, CHROME)).toBe('NO_CAMERA');
    expect(cameraProblemFromError({ name: 'NotReadableError' }, CHROME)).toBe('BUSY');
    expect(cameraProblemFromError({ name: 'NotAllowedError' }, CHROME)).toBe('DENIED');
    expect(cameraProblemFromError({ name: 'NotAllowedError' }, INSTAGRAM)).toBe('IN_APP');
    expect(cameraProblemFromError(new Error('x'), CHROME)).toBe('UNKNOWN');
  });

  it('knows when the camera cannot be asked for', () => {
    expect(cameraUnavailable(CHROME, true)).toBeNull();
    expect(cameraUnavailable(CHROME, false)).toBe('UNSUPPORTED');
    expect(cameraUnavailable(ANDROID_WEBVIEW, false)).toBe('IN_APP');
  });
});
