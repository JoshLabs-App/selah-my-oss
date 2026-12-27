/** iOS：music 由原生 AVPlayer 独占时，JS/expo-av 勿再抢播或改写 AVAudioSession。 */
let nativeAudioTakeover = false;
const listeners = new Set<(next: boolean) => void>();

export function isShellNativeAudioTakeover(): boolean {
  return nativeAudioTakeover;
}

export function setShellNativeAudioTakeover(next: boolean): void {
  if (nativeAudioTakeover === next) return;
  nativeAudioTakeover = next;
  for (const listener of listeners) listener(next);
}

export function subscribeShellNativeAudioTakeover(listener: (next: boolean) => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
