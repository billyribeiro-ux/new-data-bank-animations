// A short filtered air sound on a chapter crossing. No soundtrack or network request.
export function air() {
  const ctx = new AudioContext();
  const buf = ctx.createBuffer(1, Math.round(ctx.sampleRate * 0.54), ctx.sampleRate);
  const values = buf.getChannelData(0);
  for (let i = 0; i < values.length; i++) values[i] = (Math.random() * 2 - 1) * 0.1;
  function play(i: number) {
    const noise = ctx.createBufferSource(),
      tone = ctx.createBiquadFilter(),
      gain = ctx.createGain(),
      t = ctx.currentTime;
    noise.buffer = buf;
    tone.type = "lowpass";
    tone.frequency.setValueAtTime(270, t);
    tone.frequency.exponentialRampToValueAtTime(800 + 120 * (i % 7), t + 0.13);
    tone.frequency.exponentialRampToValueAtTime(110, t + 0.53);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.48, t + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.52);
    noise.connect(tone).connect(gain).connect(ctx.destination);
    noise.start();
  }
  return { play, close: () => void ctx.close() };
}
