/**
 * Zero-DB highlight video exporter using native canvas.captureStream() + MediaRecorder.
 * Captures a crisp 5.5s WebM highlight directly from the live Three.js WebGL canvas!
 */
export function isClipRecordingSupported(): boolean {
  return (
    typeof HTMLCanvasElement !== 'undefined' &&
    typeof MediaRecorder !== 'undefined' &&
    typeof HTMLCanvasElement.prototype.captureStream === 'function'
  );
}

export function recordCanvasClip(
  canvas: HTMLCanvasElement,
  durationMs = 5500,
): Promise<'saved' | 'unsupported' | 'error'> {
  if (!isClipRecordingSupported()) {
    return Promise.resolve('unsupported');
  }
  const mimeCandidates = [
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
  ];
  const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) ?? '';

  return new Promise((resolve) => {
    try {
      const stream = canvas.captureStream(30);
      const chunks: BlobPart[] = [];
      const rec = new MediaRecorder(stream, mimeType ? { mimeType, videoBitsPerSecond: 3_500_000 } : undefined);

      rec.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };
      rec.onerror = () => {
        stream.getTracks().forEach((t) => t.stop());
        resolve('error');
      };
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: mimeType || 'video/webm' });
        if (blob.size === 0) {
          resolve('error');
          return;
        }
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `sundrift-replay-${Date.now()}.webm`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 4000);
        resolve('saved');
      };

      rec.start(250);
      window.setTimeout(() => {
        if (rec.state === 'recording') rec.stop();
      }, durationMs);
    } catch {
      resolve('error');
    }
  });
}
