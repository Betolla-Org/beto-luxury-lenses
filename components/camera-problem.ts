// Why the try-on camera could not start, in words the visitor can act on. No React, so tests can check it in Node.

export type CameraProblem = 'IN_APP' | 'UNSUPPORTED' | 'DENIED' | 'NO_CAMERA' | 'BUSY' | 'UNKNOWN';

/**
 * Browsers built into social apps (WhatsApp, Instagram, Facebook, TikTok, Snapchat…) usually block the camera, and a
 * link shared in a chat opens there. Android's plain WebView marks itself with "; wv)".
 */
export const isInAppBrowser = (userAgent: string): boolean =>
  /WhatsApp|Instagram|FBAN|FBAV|FB_IAB|FBIOS|Messenger|Snapchat|TikTok|musical_ly|Bytedance|Line\/|Twitter|LinkedInApp|Pinterest|; wv\)/i.test(
    userAgent,
  );

/** Sorts a getUserMedia failure (a DOMException name) into what the visitor should do about it. */
export const cameraProblemFromError = (error: unknown, userAgent = ''): CameraProblem => {
  const name = (error as { name?: string } | null)?.name ?? '';
  if (name === 'NotAllowedError' || name === 'SecurityError' || name === 'PermissionDeniedError') {
    // An in-app browser refuses without ever asking: the fix is another browser, not a setting
    return isInAppBrowser(userAgent) ? 'IN_APP' : 'DENIED';
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError' || name === 'OverconstrainedError') return 'NO_CAMERA';
  if (name === 'NotReadableError' || name === 'TrackStartError' || name === 'AbortError') return 'BUSY';
  return isInAppBrowser(userAgent) ? 'IN_APP' : 'UNKNOWN';
};

/** The camera cannot be asked for at all: no API (an old or in-app browser), or a page not served over HTTPS. */
export const cameraUnavailable = (userAgent: string, hasGetUserMedia: boolean): CameraProblem | null => {
  if (hasGetUserMedia) return null;
  return isInAppBrowser(userAgent) ? 'IN_APP' : 'UNSUPPORTED';
};

export const CAMERA_PROBLEM_TEXT: Record<CameraProblem, { icon: string; title: string; body: string }> = {
  IN_APP: {
    icon: 'open_in_browser',
    title: 'افتحي الرابط بالمتصفح',
    body: 'المتصفح اللي جوّا واتساب أو انستغرام ما بيسمح بالكاميرا. اضغطي على النقاط الثلاث فوق واختاري «فتح في المتصفح» (كروم أو سفاري)، أو انسخي الرابط وافتحيه هناك.',
  },
  UNSUPPORTED: {
    icon: 'browser_not_supported',
    title: 'المتصفح ما بيدعم الكاميرا',
    body: 'افتحي الموقع بآخر نسخة من كروم أو سفاري عشان تجربي العدسات على عيونك.',
  },
  DENIED: {
    icon: 'videocam_off',
    title: 'اسمحي للموقع بالكاميرا',
    body: 'الكاميرا مرفوضة لهذا الموقع. اضغطي على أيقونة القفل جنب الرابط، اسمحي بالكاميرا، وبعدين «حاولي مرة ثانية».',
  },
  NO_CAMERA: {
    icon: 'no_photography',
    title: 'ما لقينا كاميرا',
    body: 'الجهاز ما فيه كاميرا شغالة، أو الكاميرا مطفية من إعدادات الجهاز. على الكمبيوتر: الإعدادات ← الخصوصية والأمان ← الكاميرا، وتأكدي إنها مفعّلة للمتصفح.',
  },
  BUSY: {
    icon: 'videocam_alert',
    title: 'الكاميرا مستعملة',
    body: 'في برنامج ثاني فاتح الكاميرا (زوم، تيمز، كاميرا الجهاز…). سكّريه وبعدين «حاولي مرة ثانية».',
  },
  UNKNOWN: {
    icon: 'error',
    title: 'الكاميرا ما اشتغلت',
    body: 'صار خطأ وإحنا بنشغّل الكاميرا أو التتبّع. حاولي مرة ثانية، أو افتحي الموقع بكروم أو سفاري.',
  },
};
