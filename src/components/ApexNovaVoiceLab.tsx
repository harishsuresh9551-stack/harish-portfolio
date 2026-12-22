import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Volume2 } from 'lucide-react';

const PIPELINE_STEPS = [
  { id: 'mic', label: 'INMP441 Mic', detail: 'I2S 16 kHz mono MEMS audio stream (GPIO 4/5/6)' },
  { id: 'pre', label: 'Audio Framing', detail: 'DC removal, framing & circular ring pre-buffer' },
  { id: 'feat', label: 'MFCC / Log-Mel', detail: 'Spectrogram frames extracted on ESP32-S3' },
  { id: 'kws', label: 'TinyML INT8', detail: 'TFLite Micro KWS inference (<256 KB RAM target)' },
  { id: 'gate', label: 'Wake Trigger', detail: 'Local detection opens pre-buffer gate' },
  { id: 'asr', label: 'Selective ASR', detail: 'Streams only triggered speech to remote ASR' },
];

export function ApexNovaVoiceLab() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeNode, setActiveNode] = useState(0);
  const [micActive, setMicActive] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [threshold, setThreshold] = useState(0.62);
  const [energyLevel, setEnergyLevel] = useState(0.42);
  const streamRef = useRef<MediaStream | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);

  const stopMic = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (ctxRef.current) {
      void ctxRef.current.close();
      ctxRef.current = null;
    }
    setMicActive(false);
  };

  const toggleMic = async () => {
    if (micActive) {
      stopMic();
      return;
    }
    setMicError(null);
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setMicError('Browser audio input API unavailable — running synthetic audio signal.');
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const audioCtx = new AudioCtx();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      streamRef.current = stream;
      ctxRef.current = audioCtx;
      setMicActive(true);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const sampleLoop = () => {
        if (!streamRef.current) return;
        analyser.getByteTimeDomainData(dataArray);
        let peak = 0;
        for (let i = 0; i < dataArray.length; i++) {
          peak = Math.max(peak, Math.abs(dataArray[i] - 128) / 128);
        }
        setEnergyLevel(Number(Math.min(1, peak * 2.2).toFixed(2)));
        requestAnimationFrame(sampleLoop);
      };
      requestAnimationFrame(sampleLoop);
    } catch {
      setMicError('Microphone permission declined — using safe synthetic edge-audio simulator.');
    }
  };

  useEffect(() => stopMic, []);

  // Render clean monochromatic oscilloscope waveform
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let phase = 0;

    const draw = () => {
      phase += 0.06;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Hairline center grid
      ctx.strokeStyle = 'rgba(229, 231, 235, 0.12)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();

      // Synthetic or mic-modulated waveform
      const amp = micActive
        ? Math.max(0.15, energyLevel)
        : 0.25 + Math.max(0, Math.sin(phase * 0.45)) * 0.58;

      if (!micActive) {
        setEnergyLevel(Number(amp.toFixed(2)));
      }

      ctx.strokeStyle = amp >= threshold ? '#ffffff' : '#a8adb5';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x < w; x++) {
        const t = x / w;
        const env = Math.sin(t * Math.PI);
        const y =
          h / 2 +
          Math.sin(t * 28 + phase * 2.4) * (h * 0.36 * amp * env) +
          Math.cos(t * 64 - phase * 1.3) * (h * 0.12 * amp * env);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [micActive, energyLevel, threshold]);

  const wakeTriggered = energyLevel >= threshold;

  return (
    <div className="hairline-card rounded-2xl p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <p className="font-mono text-[11px] tracking-[0.22em] text-[#a8adb5] uppercase">
            SMART INDIA HACKATHON · SIH26172 · TEAM APEX NOVA (TEAM PROJECT)
          </p>
          <h3 className="mt-1 font-display text-2xl font-bold text-white">
            Edge Voice Activator Pipeline &amp; Waveform Monitor
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleMic}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 font-mono text-xs transition ${
              micActive
                ? 'border-white bg-white text-black'
                : 'border-white/25 text-white hover:border-white'
            }`}
          >
            {micActive ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
            <span>{micActive ? 'Release Mic' : 'Enable Mic Test (Optional)'}</span>
          </button>
        </div>
      </div>

      {micError && (
        <p className="mt-3 font-mono text-[11px] text-amber-200">{micError}</p>
      )}

      {/* Visual 6-stage pipeline */}
      <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        {PIPELINE_STEPS.map((st, idx) => (
          <button
            key={st.id}
            type="button"
            onClick={() => setActiveNode(idx)}
            className={`rounded-xl border p-3.5 text-left transition ${
              activeNode === idx
                ? 'border-white bg-white text-black'
                : 'border-white/12 bg-[#0b0b0e] text-white hover:border-white/35'
            }`}
          >
            <p className="font-mono text-[10px] opacity-70">0{idx + 1}</p>
            <p className="mt-1 font-display text-xs font-bold">{st.label}</p>
          </button>
        ))}
      </div>
      <p className="mt-3 rounded-lg border border-white/10 bg-black/50 px-4 py-2.5 font-mono text-xs text-[#e5e7eb]">
        {PIPELINE_STEPS[activeNode].label}: {PIPELINE_STEPS[activeNode].detail}
      </p>

      {/* Interactive Waveform + Threshold Gate */}
      <div className="mt-5 grid grid-cols-1 items-center gap-5 lg:grid-cols-12">
        <div className="overflow-hidden rounded-xl border border-white/12 bg-black/70 p-3 lg:col-span-8">
          <div className="mb-2 flex items-center justify-between font-mono text-[10px] text-[#a8adb5]">
            <span className="flex items-center gap-1.5">
              <Volume2 className="h-3.5 w-3.5" />
              {micActive ? 'LIVE MICROPHONE INPUT' : 'SYNTHETIC EDGE AUDIO SIMULATION'}
            </span>
            <span className={wakeTriggered ? 'text-white' : 'text-[#a8adb5]'}>
              {wakeTriggered ? '● PRE-BUFFER GATE OPEN' : '○ IDLE LOCAL MONITORING'}
            </span>
          </div>
          <canvas ref={canvasRef} width={680} height={110} className="h-24 w-full" />
        </div>

        <div className="space-y-3 rounded-xl border border-white/10 bg-black/50 p-4 font-mono text-xs lg:col-span-4">
          <div className="flex items-center justify-between">
            <span className="text-[#a8adb5]">KWS Threshold</span>
            <span className="text-white">{Math.round(threshold * 100)}%</span>
          </div>
          <input
            type="range"
            min={0.2}
            max={0.95}
            step={0.05}
            value={threshold}
            onChange={(e) => setThreshold(Number(e.target.value))}
            aria-label="Wake-word confidence threshold"
            className="w-full accent-white"
          />
          <div className="border-t border-white/10 pt-2 text-[10px] leading-relaxed text-[#a8adb5]">
            <strong className="text-white">Design Targets:</strong> &lt;256 KB RAM · &lt;10% idle CPU
            (architecture specification; not a claimed benchmark award).
          </div>
        </div>
      </div>
    </div>
  );
}
