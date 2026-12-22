import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Bot,
  Flag,
  Play,
  RotateCcw,
  Square,
  Terminal,
} from 'lucide-react';
import { GitHubIcon } from '../components/BrandIcons';

interface Obstacle {
  x: number;
  y: number;
  r: number;
}

// Inspired by Gazebo turtlebot3_world cylindrical obstacles in LIGHTNING-MCQUEEN SDF
const OBSTACLES: Obstacle[] = [
  { x: 150, y: 120, r: 24 },
  { x: 280, y: 95, r: 24 },
  { x: 420, y: 135, r: 26 },
  { x: 205, y: 235, r: 24 },
  { x: 345, y: 220, r: 26 },
  { x: 485, y: 245, r: 24 },
];

const CHALLENGE_BEACONS = [
  { x: 110, y: 270 },
  { x: 365, y: 75 },
  { x: 525, y: 145 },
];

export function RoboticsSimulationSection() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [robot, setRobot] = useState({ x: 75, y: 165, theta: 0 });
  const [goal, setGoal] = useState<{ x: number; y: number } | null>({ x: 515, y: 165 });
  const [autoMode, setAutoMode] = useState(false);
  const [challengeMode, setChallengeMode] = useState(false);
  const [collected, setCollected] = useState<number[]>([]);
  const [challengeTime, setChallengeTime] = useState(0);
  const [challengeDone, setChallengeDone] = useState(false);
  const [collisions, setCollisions] = useState(0);
  const [cmdInput, setCmdInput] = useState('');
  const [logs, setLogs] = useState<string[]>([
    '[INFO] [waypoint_loop]: Browser ROS 2 Nav2 simulation initialized.',
    '[NOTE] Synthetic occupancy grid (not a live ROS daemon). Click canvas to set goal.',
  ]);

  const robotRef = useRef(robot);
  const goalRef = useRef(goal);
  useEffect(() => {
    robotRef.current = robot;
    goalRef.current = goal;
  }, [robot, goal]);

  const pushLog = useCallback((line: string) => {
    setLogs((prev) => [...prev.slice(-4), line]);
  }, []);

  const collides = useCallback((nx: number, ny: number) => {
    if (nx < 20 || nx > 580 || ny < 20 || ny > 310) return true;
    return OBSTACLES.some((ob) => Math.hypot(nx - ob.x, ny - ob.y) < ob.r + 14);
  }, []);

  const stepRobot = useCallback(
    (forward: number, turn: number) => {
      setRobot((prev) => {
        const theta = prev.theta + turn;
        const nx = prev.x + Math.cos(theta) * forward;
        const ny = prev.y + Math.sin(theta) * forward;
        if (collides(nx, ny)) {
          setCollisions((c) => c + 1);
          return { ...prev, theta };
        }
        return { x: nx, y: ny, theta };
      });
    },
    [collides],
  );

  // Challenge timer & beacon collection
  useEffect(() => {
    if (!challengeMode || challengeDone) return;
    const tId = window.setInterval(() => setChallengeTime((t) => t + 0.1), 100);
    return () => window.clearInterval(tId);
  }, [challengeMode, challengeDone]);

  useEffect(() => {
    if (!challengeMode || challengeDone) return;
    CHALLENGE_BEACONS.forEach((b, idx) => {
      if (!collected.includes(idx) && Math.hypot(robot.x - b.x, robot.y - b.y) < 26) {
        const next = [...collected, idx];
        setCollected(next);
        pushLog(`[CHALLENGE] Inspection waypoint ${idx + 1}/3 reached.`);
        if (next.length === CHALLENGE_BEACONS.length) {
          setChallengeDone(true);
          setAutoMode(false);
          pushLog(`[CHALLENGE] Completed in ${challengeTime.toFixed(1)}s!`);
        }
      }
    });
  }, [robot, challengeMode, challengeDone, collected, challengeTime, pushLog]);

  // Autonomous reactive Nav2-inspired steering toward active goal
  useEffect(() => {
    if (!autoMode) return;
    const id = window.setInterval(() => {
      const target = goalRef.current;
      const cur = robotRef.current;
      if (!target) return;

      const dist = Math.hypot(target.x - cur.x, target.y - cur.y);
      if (dist < 14) {
        setAutoMode(false);
        pushLog(`[INFO] [BasicNavigator]: Goal reached (${Math.round(target.x)}, ${Math.round(target.y)}).`);
        return;
      }

      const desiredAngle = Math.atan2(target.y - cur.y, target.x - cur.x);
      // Simple obstacle repulsion vector
      let repX = 0;
      let repY = 0;
      OBSTACLES.forEach((ob) => {
        const d = Math.hypot(cur.x - ob.x, cur.y - ob.y);
        const safe = ob.r + 44;
        if (d < safe) {
          const f = (safe - d) / safe;
          repX += ((cur.x - ob.x) / Math.max(d, 1)) * f * 2.4;
          repY += ((cur.y - ob.y) / Math.max(d, 1)) * f * 2.4;
        }
      });

      const steerAngle = Math.atan2(Math.sin(desiredAngle) + repY, Math.cos(desiredAngle) + repX);
      let diff = steerAngle - cur.theta;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;

      const turn = Math.max(-0.18, Math.min(0.18, diff));
      const fwd = Math.abs(diff) < 0.9 ? 3.2 : 1.1;
      stepRobot(fwd, turn);
    }, 36);

    return () => window.clearInterval(id);
  }, [autoMode, stepRobot, pushLog]);

  // Draw occupancy grid, simulated LiDAR rays, path line, beacons, and TurtleBot
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // Grid
    ctx.strokeStyle = 'rgba(229, 231, 235, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += 30) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y <= H; y += 30) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Simulated 24-ray LiDAR scan
    for (let i = 0; i < 24; i++) {
      const ang = robot.theta + (i / 24) * Math.PI * 2;
      let hitX = robot.x;
      let hitY = robot.y;
      for (let step = 8; step <= 145; step += 5) {
        const px = robot.x + Math.cos(ang) * step;
        const py = robot.y + Math.sin(ang) * step;
        if (px <= 4 || px >= W - 4 || py <= 4 || py >= H - 4 || OBSTACLES.some((o) => Math.hypot(px - o.x, py - o.y) <= o.r)) {
          hitX = px;
          hitY = py;
          break;
        }
        hitX = px;
        hitY = py;
      }
      ctx.strokeStyle = 'rgba(229, 231, 235, 0.14)';
      ctx.beginPath();
      ctx.moveTo(robot.x, robot.y);
      ctx.lineTo(hitX, hitY);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.fillRect(hitX - 1.5, hitY - 1.5, 3, 3);
    }

    // Obstacles
    OBSTACLES.forEach((ob) => {
      ctx.fillStyle = '#1b1d22';
      ctx.strokeStyle = '#6b7280';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(ob.x, ob.y, ob.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Challenge beacons
    if (challengeMode) {
      CHALLENGE_BEACONS.forEach((b, i) => {
        const done = collected.includes(i);
        ctx.strokeStyle = done ? '#34d399' : '#fbbf24';
        ctx.fillStyle = done ? 'rgba(52, 211, 153, 0.18)' : 'rgba(251, 191, 36, 0.15)';
        ctx.beginPath();
        ctx.arc(b.x, b.y, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    }

    // Goal waypoint line & marker
    if (goal) {
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.beginPath();
      ctx.moveTo(robot.x, robot.y);
      ctx.lineTo(goal.x, goal.y);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(goal.x, goal.y, 8, 0, Math.PI * 2);
      ctx.stroke();
    }

    // TurtleBot chassis
    ctx.save();
    ctx.translate(robot.x, robot.y);
    ctx.rotate(robot.theta);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#050505';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(14, 0);
    ctx.stroke();
    ctx.restore();
  }, [robot, goal, challengeMode, collected]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = e.currentTarget.width / rect.width;
    const scaleY = e.currentTarget.height / rect.height;
    const gx = Math.round((e.clientX - rect.left) * scaleX);
    const gy = Math.round((e.clientY - rect.top) * scaleY);
    setGoal({ x: gx, y: gy });
    setAutoMode(true);
    pushLog(`[PoseStamped] Goal -> (${gx}, ${gy}) | Navigating autonomously...`);
  };

  const resetSim = (startChallenge = false) => {
    setAutoMode(false);
    setRobot({ x: 75, y: 165, theta: 0 });
    setCollisions(0);
    setCollected([]);
    setChallengeTime(0);
    setChallengeDone(false);
    setChallengeMode(startChallenge);
    if (startChallenge) {
      setGoal(null);
      pushLog('[CHALLENGE] Navigate manually or click goals to collect all 3 beacons.');
    } else {
      setGoal({ x: 515, y: 165 });
      pushLog('[RESET] TurtleBot pose reset to (75, 165).');
    }
  };

  const handleTerminalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = cmdInput.trim().toLowerCase();
    if (!cmd) return;
    setCmdInput('');
    if (cmd === 'help') {
      pushLog('Commands: start_loop | stop | reset | challenge | pose <x> <y>');
    } else if (cmd === 'start_loop') {
      setAutoMode(true);
      pushLog('[INFO] [waypoint_loop]: Autonomous goal navigation active.');
    } else if (cmd === 'stop') {
      setAutoMode(false);
      pushLog('[INFO] Stopped autonomous motion.');
    } else if (cmd === 'reset') {
      resetSim(false);
    } else if (cmd === 'challenge') {
      resetSim(true);
    } else if (cmd.startsWith('pose ')) {
      const parts = cmd.split(/\s+/);
      const px = Number(parts[1]);
      const py = Number(parts[2]);
      if (!Number.isNaN(px) && !Number.isNaN(py)) {
        const cx = Math.max(25, Math.min(575, px));
        const cy = Math.max(25, Math.min(305, py));
        setGoal({ x: cx, y: cy });
        setAutoMode(true);
        pushLog(`[PoseStamped] Target set -> (${cx}, ${cy})`);
      }
    } else {
      pushLog(`Unknown robotics command "${cmd}". Type "help".`);
    }
  };

  return (
    <section
      id="robotics-sim"
      aria-labelledby="robotics-heading"
      className="relative border-t border-white/10 bg-[#050505] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
        <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-[11px] tracking-[0.28em] text-[#a8adb5] uppercase">
              ROS 2 &amp; TURTLEBOT3 · HACKTRONIX 2.0 SHOWCASE
            </p>
            <h2
              id="robotics-heading"
              className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl"
            >
              Autonomous &amp; Terminal{' '}
              <span className="font-serif font-normal italic text-[#e5e7eb]">Navigation Lab</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 font-mono text-[11px] text-[#e5e7eb]">
              Browser Simulation (Not Live ROS)
            </span>
            <a
              href="https://github.com/harishsuresh9551-stack/LIGHTNING-MCQUEEN"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 px-4 py-1.5 font-mono text-xs text-white hover:border-white"
            >
              <GitHubIcon className="h-3.5 w-3.5" />
              <span>LIGHTNING-MCQUEEN</span>
            </a>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Interactive Occupancy Grid Canvas */}
          <div className="hairline-card overflow-hidden rounded-2xl lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3 font-mono text-[11px]">
              <span className="flex items-center gap-2 text-white">
                <Bot className="h-4 w-4 text-[#a8adb5]" />
                <span>2D LiDAR &amp; Waypoint Grid (Click anywhere to dispatch PoseStamped)</span>
              </span>
              <span className="tabular-nums text-[#a8adb5]">
                Pose: ({Math.round(robot.x)}, {Math.round(robot.y)}) · θ={robot.theta.toFixed(2)} rad
              </span>
            </div>

            <div className="bg-black p-3">
              <canvas
                ref={canvasRef}
                width={600}
                height={330}
                onClick={handleCanvasClick}
                data-cursor="GOAL"
                className="w-full cursor-crosshair rounded-xl border border-white/10 bg-[#070709]"
              />
            </div>

            {/* Bottom Controls + Mini-Game Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#0b0b0e] px-5 py-3.5">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setAutoMode((a) => !a)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono text-xs transition ${
                    autoMode
                      ? 'border-white bg-white text-black'
                      : 'border-white/25 text-white hover:border-white'
                  }`}
                >
                  {autoMode ? <Square className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                  <span>{autoMode ? 'Pause Nav2' : 'Run Auto Goal'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => resetSim(true)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono text-xs transition ${
                    challengeMode
                      ? 'border-amber-300 bg-amber-400/15 text-amber-200'
                      : 'border-white/20 text-[#e5e7eb] hover:border-white'
                  }`}
                >
                  <Flag className="h-3 w-3" />
                  <span>Robot Navigation Challenge</span>
                </button>

                <button
                  type="button"
                  onClick={() => resetSim(false)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 font-mono text-xs text-[#a8adb5] hover:text-white"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset</span>
                </button>
              </div>

              {challengeMode && (
                <div className="font-mono text-xs text-white tabular-nums">
                  Beacons: {collected.length}/3 · Time: {challengeTime.toFixed(1)}s · Hits:{' '}
                  {collisions}
                  {challengeDone && ' · COMPLETE!'}
                </div>
              )}
            </div>
          </div>

          {/* Right Manual Teleop D-Pad + Terminal Command Console */}
          <div className="hairline-card flex flex-col justify-between rounded-2xl p-6 lg:col-span-4">
            <div>
              <p className="font-mono text-[11px] tracking-widest text-[#a8adb5] uppercase">
                MANUAL TELEOP &amp; TERMINAL CONSOLE
              </p>
              <p className="mt-1 text-xs text-[#a8adb5]">
                Steer manually with buttons or send safe simulated ROS 2 commands (`help`,
                `start_loop`, `pose 450 220`, `challenge`).
              </p>

              {/* Accessible Touch / Click Teleop Controls */}
              <div className="mt-5 grid grid-cols-3 gap-2">
                <div />
                <button
                  type="button"
                  aria-label="Drive robot forward"
                  onClick={() => {
                    setAutoMode(false);
                    stepRobot(14, 0);
                  }}
                  className="flex h-11 items-center justify-center rounded-xl border border-white/20 bg-black text-white hover:bg-white hover:text-black"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <div />
                <button
                  type="button"
                  aria-label="Rotate robot left"
                  onClick={() => {
                    setAutoMode(false);
                    stepRobot(0, -0.35);
                  }}
                  className="flex h-11 items-center justify-center rounded-xl border border-white/20 bg-black text-white hover:bg-white hover:text-black"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Drive robot backward"
                  onClick={() => {
                    setAutoMode(false);
                    stepRobot(-12, 0);
                  }}
                  className="flex h-11 items-center justify-center rounded-xl border border-white/20 bg-black text-white hover:bg-white hover:text-black"
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Rotate robot right"
                  onClick={() => {
                    setAutoMode(false);
                    stepRobot(0, 0.35);
                  }}
                  className="flex h-11 items-center justify-center rounded-xl border border-white/20 bg-black text-white hover:bg-white hover:text-black"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-white/12 bg-black p-3.5 font-mono text-[11px]">
              <div className="mb-2 flex items-center gap-1.5 text-[#a8adb5]">
                <Terminal className="h-3.5 w-3.5" />
                <span>ros2@sim:~/lightning_mcqueen$</span>
              </div>
              <div className="h-24 space-y-1 overflow-y-auto text-[#e5e7eb]">
                {logs.map((l, idx) => (
                  <p key={idx} className="leading-snug">
                    {l}
                  </p>
                ))}
              </div>
              <form onSubmit={handleTerminalSubmit} className="mt-2 flex gap-2 border-t border-white/10 pt-2">
                <input
                  type="text"
                  value={cmdInput}
                  onChange={(e) => setCmdInput(e.target.value)}
                  aria-label="Robotics simulator command input"
                  placeholder="help or pose 420 260"
                  className="flex-1 bg-transparent text-xs text-white placeholder:text-[#a8adb5]/60 focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded border border-white/20 px-2.5 py-1 text-[10px] text-white hover:bg-white hover:text-black"
                >
                  RUN
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
