type AmbientExclusiveStop = () => void | Promise<void>;

let stopHandler: AmbientExclusiveStop | null = null;

/** 首页环境音挂载时注册；壳层音乐开播前强制停轨（不依赖 Home 是否 freeze）。 */
export function registerNatureAmbientExclusiveStop(handler: AmbientExclusiveStop | null): void {
  stopHandler = handler;
}

export async function stopNatureAmbientForExclusiveMusic(): Promise<void> {
  const stop = stopHandler;
  if (!stop) return;
  try {
    await stop();
  } catch {
    /* ignore */
  }
}
