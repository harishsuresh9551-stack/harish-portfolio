import { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Cpu,
  Database,
  Server,
  ShieldAlert,
  Wifi,
} from 'lucide-react';
import { EXPERIENCE } from '../data/profile';

interface SimChannel {
  id: string;
  label: string;
  voltage: number;
  current: number;
  powerW: number;
  status: 'fresh' | 'stale';
}

const INITIAL_CHANNELS: SimChannel[] = [
  { id: 'CH01', label: 'Main Phase Feed A', voltage: 231.4, current: 6.42, powerW: 1485.6, status: 'fresh' },
  { id: 'CH02', label: 'Compressor Drive', voltage: 230.9, current: 4.18, powerW: 965.2, status: 'fresh' },
  { id: 'CH03', label: 'Lab Test Bench', voltage: 231.7, current: 2.34, powerW: 542.2, status: 'fresh' },
  { id: 'CH04', label: 'HVAC Auxiliary', voltage: 230.6, current: 3.12, powerW: 719.5, status: 'fresh' },
  { id: 'CH05', label: 'Backup Inverter', voltage: 231.2, current: 1.05, powerW: 242.8, status: 'fresh' },
];

export function MinSakthiTelemetryDemo() {
  const exp = EXPERIENCE[0];
  const [selectedStage, setSelectedStage] = useState(0);
  const [simRunning, setSimRunning] = useState(true);
  const [simulateDropout, setSimulateDropout] = useState(false);
  const [channels, setChannels] = useState<SimChannel[]>(INITIAL_CHANNELS);
  const [history, setHistory] = useState<number[]>([3640, 3810, 3780, 3920, 3890, 3955, 3910, 3955]);

  useEffect(() => {
    if (!simRunning) return;
    const id = window.setInterval(() => {
      if (simulateDropout) {
        setChannels((prev) => prev.map((c) => ({ ...c, powerW: 0, current: 0, status: 'stale' })));
        setHistory((h) => [...h.slice(1), 0]);
        return;
      }
      setChannels((prev) => {
        const next = prev.map((c, idx) => {
          const base = INITIAL_CHANNELS[idx];
          const jitter = (Math.random() - 0.5) * 0.45;
          const v = Number((base.voltage + (Math.random() - 0.5) * 1.1).toFixed(1));
          const a = Number(Math.max(0.2, base.current + jitter).toFixed(2));
          return {
            ...c,
            voltage: v,
            current: a,
            powerW: Number((v * a * 0.96).toFixed(1)),
            status: 'fresh' as const,
          };
        });
        const total = Math.round(next.reduce((acc, item) => acc + item.powerW, 0));
        setHistory((h) => [...h.slice(1), total]);
        return next;
      });
    }, 1400);

    return () => window.clearInterval(id);
  }, [simRunning, simulateDropout]);

  const totalWatts = channels.reduce((acc, item) => acc + item.powerW, 0);
  const maxHist = Math.max(4600, ...history);
  const stageIcons = [Activity, Cpu, Wifi, Server, Database, ArrowUpRight];

  return (
    <div className="space-y-5">
      {/* Sanitized Architecture Pipeline */}
      <div className="rounded-xl border border-white/12 bg-black/60 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-[11px] tracking-widest text-[#a8adb5] uppercase">
            SANITIZED SYSTEM PIPELINE
          </p>
          <span className="font-mono text-[11px] text-[#a8adb5]">
            Stage 0{selectedStage + 1} / 0{exp.architectureStages.length}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {exp.architectureStages.map((st, idx) => {
            const Icon = stageIcons[idx] ?? Activity;
            const isSelected = selectedStage === idx;
            return (
              <button
                key={st.stage}
                type="button"
                onClick={() => setSelectedStage(idx)}
                className={`rounded-xl border p-3 text-left transition ${
                  isSelected
                    ? 'border-white bg-white text-black'
                    : 'border-white/12 bg-[#0b0b0e] text-white hover:border-white/35'
                }`}
              >
                <div className="flex items-center justify-between">
                  <Icon className={`h-3.5 w-3.5 ${isSelected ? 'text-black' : 'text-[#a8adb5]'}`} />
                  {idx < exp.architectureStages.length - 1 && (
                    <ArrowRight
                      className={`hidden h-3 w-3 lg:block ${
                        isSelected ? 'text-black/60' : 'text-white/25'
                      }`}
                    />
                  )}
                </div>
                <p className="mt-2 font-display text-xs font-bold">{st.stage}</p>
                <p className={`font-mono text-[10px] ${isSelected ? 'text-black/75' : 'text-[#a8adb5]'}`}>
                  {st.protocol}
                </p>
              </button>
            );
          })}
        </div>

        <p className="mt-3 rounded-lg border border-white/10 bg-[#0d0d11] px-4 py-2.5 text-xs text-[#e5e7eb]">
          <strong className="font-mono text-white uppercase">
            {exp.architectureStages[selectedStage].stage}:
          </strong>{' '}
          {exp.architectureStages[selectedStage].detail}
        </p>
      </div>

      {/* Simulated 5-Channel Cockpit */}
      <div className="rounded-xl border border-white/12 bg-black/60 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3.5">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-amber-400/10 px-2.5 py-0.5 font-mono text-[10px] tracking-wider text-amber-200 uppercase">
              <AlertTriangle className="h-3 w-3" />
              <span>Simulated Data Preview (Not Live Company Telemetry)</span>
            </div>
            <h4 className="mt-1.5 font-display text-lg font-bold text-white">
              5-Channel Composite Telemetry Sandbox
            </h4>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSimulateDropout((d) => !d)}
              className={`rounded-full border px-3 py-1 font-mono text-[11px] transition ${
                simulateDropout
                  ? 'border-red-400 bg-red-500/20 text-red-200'
                  : 'border-white/20 text-[#e5e7eb] hover:border-white'
              }`}
            >
              {simulateDropout ? 'Restore MQTT' : 'Simulate Broker Loss'}
            </button>
            <button
              type="button"
              onClick={() => setSimRunning((r) => !r)}
              className="rounded-full border border-white/20 px-3 py-1 font-mono text-[11px] text-white hover:border-white"
            >
              {simRunning ? 'Pause' : 'Resume'}
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-[#0b0b0e] p-3">
            <p className="font-mono text-[10px] text-[#a8adb5] uppercase">SIMULATED LOAD</p>
            <p className="mt-1 font-mono text-xl font-medium tabular-nums text-white">
              {simulateDropout ? '— W' : `${Math.round(totalWatts)} W`}
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#0b0b0e] p-3">
            <p className="font-mono text-[10px] text-[#a8adb5] uppercase">INGEST STATE</p>
            <p
              className={`mt-1 flex items-center gap-1.5 font-mono text-xs font-medium ${
                simulateDropout ? 'text-red-300' : 'text-emerald-300'
              }`}
            >
              {simulateDropout ? (
                <ShieldAlert className="h-3.5 w-3.5" />
              ) : (
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
              )}
              <span>{simulateDropout ? 'STALE / OFFLINE' : 'CRC32 VERIFIED'}</span>
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#0b0b0e] p-3">
            <p className="font-mono text-[10px] text-[#a8adb5] uppercase">TREND</p>
            <div className="mt-2 flex h-6 items-end gap-1">
              {history.map((val, idx) => (
                <div
                  key={idx}
                  className={`flex-1 rounded-sm transition-all ${
                    val === 0 ? 'bg-red-500/40' : 'bg-[#e5e7eb]'
                  }`}
                  style={{ height: `${Math.max(12, Math.round((val / maxHist) * 100))}%` }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="mt-3 space-y-1.5">
          {channels.map((ch) => (
            <div
              key={ch.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#0b0b0e] px-3.5 py-2 font-mono text-xs"
            >
              <div className="flex items-center gap-2.5">
                <span className="text-[#a8adb5]">{ch.id}</span>
                <span className="font-sans text-white">{ch.label}</span>
              </div>
              <div className="flex items-center gap-4 tabular-nums">
                <span className="text-[#a8adb5]">
                  {ch.status === 'stale' ? '— V' : `${ch.voltage.toFixed(1)} V`}
                </span>
                <span className="text-[#a8adb5]">
                  {ch.status === 'stale' ? '— A' : `${ch.current.toFixed(2)} A`}
                </span>
                <span className="w-16 text-right text-white">
                  {ch.status === 'stale' ? 'OFFLINE' : `${Math.round(ch.powerW)} W`}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
