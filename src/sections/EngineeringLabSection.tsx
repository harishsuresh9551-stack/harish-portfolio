import { useState } from 'react';
import { ArrowRight, RotateCw } from 'lucide-react';
import { LAB_EXHIBITS } from '../data/lab';
import { assetUrl } from '../utils/assets';
import { ApexNovaVoiceLab } from '../components/ApexNovaVoiceLab';

export function EngineeringLabSection() {
  const [activeExhibitId, setActiveExhibitId] = useState(LAB_EXHIBITS[0].id);
  const [turntableFrame, setTurntableFrame] = useState(0);
  const [cadView, setCadView] = useState<'turntable' | 'front' | 'top' | 'right'>('turntable');

  const active = LAB_EXHIBITS.find((e) => e.id === activeExhibitId) ?? LAB_EXHIBITS[0];

  const getActiveImage = () => {
    if (active.hasTurntable) {
      if (cadView === 'front') return assetUrl('assets/projects/aerograsp-front.webp');
      if (cadView === 'top') return assetUrl('assets/projects/aerograsp-top.webp');
      if (cadView === 'right') return assetUrl('assets/projects/aerograsp-right.webp');
      return assetUrl(`assets/projects/aerograsp-turn-${String(turntableFrame).padStart(2, '0')}.webp`);
    }
    return active.image ? assetUrl(active.image) : '';
  };

  return (
    <section
      id="lab"
      aria-labelledby="lab-heading"
      className="relative border-t border-white/10 bg-[#050505] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
        {/* Lab Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-10 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-[11px] tracking-[0.28em] text-[#a8adb5] uppercase">
              04 · THE ENGINEERING LAB
            </p>
            <h2
              id="lab-heading"
              className="mt-3 font-display text-4xl leading-none font-extrabold tracking-tight sm:text-6xl"
            >
              <span className="text-metallic">THE ENGINEERING</span>{' '}
              <span className="font-serif font-normal italic text-[#e5e7eb]">lab</span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#a8adb5]">
            Where software meets the physical world. Verified hardware prototypes, programmatic
            SOLIDWORKS CAD assemblies, spatial optics, and edge instrumentation.
          </p>
        </div>

        {/* Exhibit Selector Tabs */}
        <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {LAB_EXHIBITS.map((exh) => {
            const isSel = exh.id === active.id;
            return (
              <button
                key={exh.id}
                type="button"
                onClick={() => setActiveExhibitId(exh.id)}
                className={`rounded-xl border p-4 text-left transition ${
                  isSel
                    ? 'border-white bg-white text-black'
                    : 'border-white/12 bg-[#0c0c0f] text-white hover:border-white/35'
                }`}
              >
                <p
                  className={`font-mono text-[10px] ${
                    isSel ? 'text-black/70' : 'text-[#a8adb5]'
                  }`}
                >
                  {exh.code}
                </p>
                <p className="mt-1.5 font-display text-sm font-bold">{exh.title}</p>
                <p className={`mt-1 text-xs ${isSel ? 'text-black/80' : 'text-[#a8adb5]'}`}>
                  {exh.classification}
                </p>
              </button>
            );
          })}
        </div>

        {/* Main Exhibition Stage */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Visual / Turntable Viewer */}
          <div className="hairline-card overflow-hidden rounded-2xl lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-5 py-3.5 font-mono text-[11px]">
              <span className="text-white">{active.title}</span>
              <span className="rounded-full border border-white/20 px-2.5 py-0.5 text-[#e5e7eb]">
                {active.classification}
              </span>
            </div>

            <div className="relative bg-black">
              <img
                src={getActiveImage()}
                alt={active.title}
                className="aspect-[16/10] w-full object-contain bg-[#070709]"
              />
            </div>

            {active.hasTurntable && (
              <div className="space-y-3 border-t border-white/10 bg-[#0b0b0e] p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    {(['turntable', 'front', 'top', 'right'] as const).map((view) => (
                      <button
                        key={view}
                        type="button"
                        onClick={() => setCadView(view)}
                        className={`rounded-full border px-3 py-1 font-mono text-[11px] uppercase transition ${
                          cadView === view
                            ? 'border-white bg-white text-black'
                            : 'border-white/20 text-[#a8adb5] hover:text-white'
                        }`}
                      >
                        {view}
                      </button>
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#a8adb5]">
                    <RotateCw className="h-3.5 w-3.5" />
                    Frame {turntableFrame + 1} / 12
                  </span>
                </div>

                {cadView === 'turntable' && (
                  <input
                    type="range"
                    min={0}
                    max={11}
                    value={turntableFrame}
                    onChange={(e) => setTurntableFrame(Number(e.target.value))}
                    aria-label="Rotate SOLIDWORKS AEROGRASP X1 CAD turntable"
                    className="w-full accent-white"
                  />
                )}
              </div>
            )}
          </div>

          {/* Right Technical Specifications & Signal Chain */}
          <div className="hairline-card flex flex-col justify-between rounded-2xl p-6 sm:p-8 lg:col-span-5">
            <div>
              <p className="font-mono text-[11px] tracking-[0.22em] text-[#a8adb5] uppercase">
                {active.domain}
              </p>
              <h3 className="mt-2 font-display text-2xl font-bold text-white">{active.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-[#e5e7eb]/90">
                {active.description}
              </p>

              <dl className="mt-6 divide-y divide-white/10 border-y border-white/10">
                {active.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="flex items-center justify-between gap-4 py-2.5 text-xs"
                  >
                    <dt className="font-mono text-[#a8adb5]">{spec.label}</dt>
                    <dd className="text-right font-mono text-white">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="mt-6">
              <p className="font-mono text-[10px] tracking-widest text-[#a8adb5] uppercase">
                Hardware / Signal Topology
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                {active.diagramNodes.map((node, idx) => (
                  <span key={node} className="inline-flex items-center gap-1.5">
                    <span className="rounded border border-white/15 bg-black px-2.5 py-1 font-mono text-[10px] text-[#e5e7eb]">
                      {node}
                    </span>
                    {idx < active.diagramNodes.length - 1 && (
                      <ArrowRight className="h-3 w-3 text-[#a8adb5]" />
                    )}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Dedicated SIH26172 Interactive Audio Waveform & Pipeline Showcase */}
        <div className="mt-8">
          <ApexNovaVoiceLab />
        </div>
      </div>
    </section>
  );
}
