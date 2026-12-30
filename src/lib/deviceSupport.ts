type GPUAdapterLike = { features: { has: (name: string) => boolean } };

type NavigatorWithGPU = Navigator & {
  gpu?: { requestAdapter: () => Promise<GPUAdapterLike | null> };
  userAgentData?: { mobile: boolean };
};

const isMobileDevice = (nav: NavigatorWithGPU): boolean =>
  nav.userAgentData?.mobile === true ||
  /Android|iPhone|iPad|iPod/i.test(nav.userAgent) ||
  // iPadOS の Safari は Mac を名乗るため、タッチ対応で見分ける
  (/Macintosh/.test(nav.userAgent) && nav.maxTouchPoints > 1);

/** AI モデルを動かせない端末なら理由を、動かせるなら null を返す */
export async function getUnsupportedReason(): Promise<string | null> {
  const nav = navigator as NavigatorWithGPU;

  if (isMobileDevice(nav)) {
    return 'スマートフォン・タブレットには対応していません。PC の Chrome または Edge で開いてください。';
  }
  if (!nav.gpu) {
    return 'このブラウザでは WebGPU を使えません。PC の最新の Chrome または Edge で開いてください。';
  }

  const adapter = await nav.gpu.requestAdapter().catch(() => null);
  if (!adapter) {
    return '使用できる GPU が見つかりません。ブラウザのハードウェア アクセラレーションが有効か確認してください。';
  }
  // 使用モデル（q4f16）は 16 ビット浮動小数点の計算を必要とする
  if (!adapter.features.has('shader-f16')) {
    return 'お使いの GPU またはブラウザは、AI モデルに必要な機能（shader-f16）に対応していません。';
  }
  return null;
}
