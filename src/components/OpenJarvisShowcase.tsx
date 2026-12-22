import { useEffect, useState } from 'react';
import { Cpu, Radio, Sparkles } from 'lucide-react';

const JARVIS_NODES = [
  { id: 'mic', label: 'INMP441 I2S Mic', status: 'Hardware Wired (GPIO 4/5/6)', active: true },
  { id: 'amp', label: 'MAX98357A Class-D', status: 'I2S Playback (GPIO 15/16/17)', active: true },
  { id: 'oled', label: 'SSD1306 Expression UI', status: 'Local Face Prototype', active: true },
  { id: 'stream', label: 'Chunked STT / TTS', status: 'Groq Pipeline Tested', active: true },
  { id: 'tools', label: 'Modular Tool Calling', status: 'In Development', active: false },
];

export function OpenJarvisShowcase() {
  const [selectedNode, setSelectedNode] = useState(JARVIS_NODES[0]);
  const [pulsePhase, setPulsePhase] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setPulsePhase((p) => (p + 1) % 360), 60);
    return () => window.clearInterval(id);
  }, []);

  return (
    <section
      id="open-jarvis"
      aria-labelledby="jarvis-heading"
      className="relative border-t border-white/10 bg-[#050505] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
        <div className="hairline-card relative overflow-hidden rounded-3xl p-7 sm:p-12">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Left Holographic Metallic Orb */}
            <div className="flex flex-col items-center justify-center lg:col-span-5">
              <div className="relative flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full border border-white/15"
                  style={{ transform: `rotate(${pulsePhase}deg)` }}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-5 rounded-full border border-dashed border-white/25"
                  style={{ transform: `rotate(${-pulsePhase * 0.7}deg)` }}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-12 rounded-full border border-white/30"
                  style={{
                    background:
                      'radial-gradient(circle at 35% 32%, #ffffff 0%, #c8cdd6 28%, #2e323b 68%, #070709 100%)',
                    boxShadow: '0 0 60px rgba(229, 231, 235, 0.14)',
                  }}
                />
                <div className="relative z-10 text-center">
                  <Sparkles className="mx-auto h-6 w-6 text-black/80" />
                  <p className="mt-1 font-mono text-[10px] font-bold tracking-widest text-black/85 uppercase">
                    OPEN JARVIS
                  </p>
                </div>
              </div>

              {/* Subtle Audio-Reactive Bar Ring */}
              <div className="mt-6 flex h-7 items-center gap-1" aria-hidden="true">
                {Array.from({ length: 24 }).map((_, i) => {
                  const h = 25 + Math.abs(Math.sin((pulsePhase * 0.08) + i * 0.55)) * 75;
                  return (
                    <span
                      key={i}
                      className="w-1 rounded-full bg-gradient-to-t from-[#525866] to-white"
                      style={{ height: `${Math.round(h)}%` }}
                    />
                  );
                })}
              </div>
            </div>

            {/* Right R&D Architecture & Honest Status */}
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/40 bg-amber-400/10 px-3.5 py-1 font-mono text-[11px] text-amber-200 uppercase">
                  <Radio className="h-3 w-3 animate-pulse" />
                  In Development · Active R&amp;D
                </span>
                <span className="font-mono text-[11px] text-[#a8adb5]">
                  ESP32-S3 + I2S Voice Prototyping
                </span>
              </div>

              <h2
                id="jarvis-heading"
                className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl"
              >
                OPEN <span className="font-serif font-normal italic text-[#e5e7eb]">JARVIS</span>
              </h2>

              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#e5e7eb]/90">
                An ongoing exploration into modular, hardware-grounded voice intelligence uniting
                ESP32-S3 I2S audio capture/playback, animated OLED feedback, and multi-model API
                orchestration. Only verified hardware pin experiments and streaming prototypes are
                shown here; autonomous tool execution remains actively in development.
              </p>

              {/* Interactive Connected Nodes */}
              <div className="mt-6 flex flex-wrap gap-2">
                {JARVIS_NODES.map((node) => {
                  const isSel = selectedNode.id === node.id;
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => setSelectedNode(node)}
                      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-xs transition ${
                        isSel
                          ? 'border-white bg-white text-black'
                          : 'border-white/15 bg-black/60 text-[#e5e7eb] hover:border-white/40'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          node.active ? 'bg-emerald-400' : 'bg-amber-300'
                        }`}
                      />
                      {node.label}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 flex items-center gap-3 rounded-xl border border-white/12 bg-black/65 px-4 py-3 font-mono text-xs">
                <Cpu className="h-4 w-4 shrink-0 text-[#a8adb5]" />
                <div>
                  <span className="text-white">{selectedNode.label}:</span>{' '}
                  <span className="text-[#a8adb5]">{selectedNode.status}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
