import { useEffect, useState } from 'react';
import { ExternalLink, GitBranch, RefreshCw, Star } from 'lucide-react';
import { GitHubIcon } from '../components/BrandIcons';
import { PROFILE } from '../data/profile';

interface GitHubRepoSummary {
  name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  html_url: string;
  homepage: string | null;
  pushed_at: string;
}

const CACHE_KEY = 'harish_github_cache_v2';
const CACHE_TTL_MS = 15 * 60 * 1000;

const VERIFIED_FALLBACK_REPOS: GitHubRepoSummary[] = [
  {
    name: 'NEXORA-XR',
    description: 'Smartphone-based spatial computing and mixed-reality platform built with Unity and ARCore.',
    language: 'C#',
    stargazers_count: 0,
    html_url: 'https://github.com/harishsuresh9551-stack/NEXORA-XR',
    homepage: null,
    pushed_at: '2026-12-20T11:59:20Z',
  },
  {
    name: 'emotion-aware-video-reactor',
    description: "Real-time facial emotion detection system that reacts to the user's expressions while watching a video.",
    language: 'TypeScript',
    stargazers_count: 0,
    html_url: 'https://github.com/harishsuresh9551-stack/emotion-aware-video-reactor',
    homepage: 'https://harishsuresh9551-stack.github.io/emotion-aware-video-reactor/',
    pushed_at: '2026-12-17T12:59:22Z',
  },
  {
    name: 'AIRSCRIBE',
    description: 'Webcam MediaPipe gesture air-writing and transparent AR drawing workspace.',
    language: 'TypeScript',
    stargazers_count: 0,
    html_url: 'https://github.com/harishsuresh9551-stack/AIRSCRIBE',
    homepage: 'https://harishsuresh9551-stack.github.io/AIRSCRIBE/',
    pushed_at: '2026-12-15T13:23:47Z',
  },
  {
    name: 'aerograsp-x1',
    description: 'AEROGRASP X1 | Industrial robotics CAD concept, 3D visualization and automated SOLIDWORKS design using C# and PowerShell.',
    language: 'C#',
    stargazers_count: 0,
    html_url: 'https://github.com/harishsuresh9551-stack/aerograsp-x1',
    homepage: null,
    pushed_at: '2026-12-01T17:35:22Z',
  },
  {
    name: 'skillsync',
    description: 'Privacy-first resume checker with 68 explainable diagnostics, ATS readability indicators, and evidence-based job matching.',
    language: 'TypeScript',
    stargazers_count: 0,
    html_url: 'https://github.com/harishsuresh9551-stack/skillsync',
    homepage: 'https://harishsuresh9551-stack.github.io/skillsync/',
    pushed_at: '2026-11-27T13:53:49Z',
  },
  {
    name: 'caught-on-wifi-site',
    description: 'Public browser demo for Caught on WiFi',
    language: 'HTML',
    stargazers_count: 0,
    html_url: 'https://github.com/harishsuresh9551-stack/caught-on-wifi-site',
    homepage: 'https://harishsuresh9551-stack.github.io/caught-on-wifi-site/',
    pushed_at: '2026-12-06T08:24:52Z',
  },
  {
    name: 'LIGHTNING-MCQUEEN',
    description: 'HackTronix 2.0 autonomous robot project using ROS 2, TurtleBot3 and Gazebo.',
    language: 'Python',
    stargazers_count: 0,
    html_url: 'https://github.com/harishsuresh9551-stack/LIGHTNING-MCQUEEN',
    homepage: null,
    pushed_at: '2026-07-20T14:21:12Z',
  },
];

function isPortfolioPublishedRepo(repo: GitHubRepoSummary): boolean {
  const lower = repo.name.toLowerCase();
  return repo.name !== PROFILE.githubUsername && !lower.startsWith('nano');
}

export function GitHubActivitySection() {
  const [repos, setRepos] = useState<GitHubRepoSummary[]>(VERIFIED_FALLBACK_REPOS);
  const [publicCount, setPublicCount] = useState(VERIFIED_FALLBACK_REPOS.length);
  const [sourceState, setSourceState] = useState<'cached' | 'live' | 'snapshot'>('snapshot');
  const [loading, setLoading] = useState(false);

  const fetchGitHub = async (force: boolean) => {
    if (!force && typeof window !== 'undefined') {
      try {
        const raw = sessionStorage.getItem(CACHE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as {
            ts: number;
            publicCount: number;
            repos: GitHubRepoSummary[];
          };
          if (Date.now() - parsed.ts < CACHE_TTL_MS && parsed.repos?.length) {
            const cleanCached = parsed.repos.filter(isPortfolioPublishedRepo);
            setRepos(cleanCached);
            setPublicCount(cleanCached.length);
            setSourceState('cached');
            return;
          }
        }
      } catch {
        // ignore storage errors
      }
    }

    if (force) setLoading(true);
    try {
      const [userRes, repoRes] = await Promise.all([
        fetch(`https://api.github.com/users/${PROFILE.githubUsername}`),
        fetch(
          `https://api.github.com/users/${PROFILE.githubUsername}/repos?sort=pushed&per_page=10`,
        ),
      ]);
      if (!userRes.ok || !repoRes.ok) throw new Error('GitHub API rate limit');
      const userJson = (await userRes.json()) as { public_repos?: number };
      const repoJson = (await repoRes.json()) as GitHubRepoSummary[];

      const filtered = repoJson.filter(isPortfolioPublishedRepo);
      const count = filtered.length > 0 ? filtered.length : (userJson.public_repos ?? 0);
      if (filtered.length > 0) {
        setRepos(filtered);
        setPublicCount(count);
        setSourceState('live');
        try {
          sessionStorage.setItem(
            CACHE_KEY,
            JSON.stringify({ ts: Date.now(), publicCount: count, repos: filtered }),
          );
        } catch {
          // ignore
        }
      }
    } catch {
      setSourceState('snapshot');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const raw = sessionStorage.getItem(CACHE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as {
            ts: number;
            publicCount: number;
            repos: GitHubRepoSummary[];
          };
          if (Date.now() - parsed.ts < CACHE_TTL_MS && parsed.repos?.length && active) {
            const cleanCached = parsed.repos.filter(isPortfolioPublishedRepo);
            setRepos(cleanCached);
            setPublicCount(cleanCached.length);
            setSourceState('cached');
            return;
          }
        }
      } catch {
        // ignore
      }
      try {
        const [userRes, repoRes] = await Promise.all([
          fetch(`https://api.github.com/users/${PROFILE.githubUsername}`),
          fetch(
            `https://api.github.com/users/${PROFILE.githubUsername}/repos?sort=pushed&per_page=10`,
          ),
        ]);
        if (!userRes.ok || !repoRes.ok || !active) return;
        const userJson = (await userRes.json()) as { public_repos?: number };
        const repoJson = (await repoRes.json()) as GitHubRepoSummary[];
        const filtered = repoJson.filter(isPortfolioPublishedRepo);
        const count = filtered.length > 0 ? filtered.length : (userJson.public_repos ?? 0);
        if (filtered.length > 0 && active) {
          setRepos(filtered);
          setPublicCount(count);
          setSourceState('live');
          sessionStorage.setItem(
            CACHE_KEY,
            JSON.stringify({ ts: Date.now(), publicCount: count, repos: filtered }),
          );
        }
      } catch {
        if (active) setSourceState('snapshot');
      }
    };
    void init();
    return () => {
      active = false;
    };
  }, []);

  const langCounts = repos.reduce<Record<string, number>>((acc, r) => {
    const lang = r.language ?? 'Other';
    acc[lang] = (acc[lang] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <section
      id="github"
      aria-labelledby="github-heading"
      className="relative border-t border-white/10 bg-[#050505] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
        <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-[11px] tracking-[0.28em] text-[#a8adb5] uppercase">
              PUBLIC REPOSITORY TELEMETRY
            </p>
            <h2
              id="github-heading"
              className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl"
            >
              GitHub{' '}
              <span className="font-serif font-normal italic text-[#e5e7eb]">repositories</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 font-mono text-[11px] text-[#a8adb5]">
              {sourceState === 'live'
                ? 'Live GitHub API'
                : sourceState === 'cached'
                  ? 'Cached GitHub API'
                  : 'Verified Public Snapshot'}
            </span>

            <button
              type="button"
              onClick={() => void fetchGitHub(true)}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-1.5 font-mono text-[11px] text-white hover:border-white disabled:opacity-50"
            >
              <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>

            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-black hover:bg-[#e5e7eb]"
            >
              <GitHubIcon className="h-3.5 w-3.5" />
              <span>@{PROFILE.githubUsername}</span>
            </a>
          </div>
        </div>

        {/* Summary Metrics & Language Distribution */}
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="hairline-card rounded-2xl p-6">
            <p className="font-mono text-[10px] tracking-widest text-[#a8adb5] uppercase">
              PUBLIC REPOSITORIES
            </p>
            <p className="mt-2 font-display text-4xl font-extrabold text-white tabular-nums">
              {publicCount}
            </p>
            <p className="mt-1 font-mono text-[11px] text-[#a8adb5]">
              Private company &amp; active R&amp;D repos remain shielded
            </p>
          </div>

          <div className="hairline-card rounded-2xl p-6 md:col-span-2">
            <p className="font-mono text-[10px] tracking-widest text-[#a8adb5] uppercase">
              PRIMARY PUBLIC LANGUAGES
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              {Object.entries(langCounts).map(([lang, count]) => (
                <span
                  key={lang}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/50 px-3.5 py-1.5 font-mono text-xs text-white"
                >
                  <GitBranch className="h-3.5 w-3.5 text-[#a8adb5]" />
                  <span>{lang}</span>
                  <span className="text-[#a8adb5]">({count})</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Public Repository Cards */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {repos.slice(0, 8).map((repo) => (
            <div
              key={repo.name}
              className="hairline-card flex flex-col justify-between rounded-2xl p-5 transition hover:border-white/30"
            >
              <div>
                <div className="flex items-center justify-between font-mono text-[10px] text-[#a8adb5]">
                  <span>{repo.language ?? 'Code'}</span>
                  <span className="inline-flex items-center gap-1">
                    <Star className="h-3 w-3" />
                    {repo.stargazers_count}
                  </span>
                </div>
                <h3 className="mt-2 font-display text-base font-bold text-white">{repo.name}</h3>
                <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-[#a8adb5]">
                  {repo.description || 'Public engineering repository.'}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 font-mono text-[11px]">
                <a
                  href={repo.html_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-white hover:underline"
                >
                  <span>Repo</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
                {repo.homepage && (
                  <a
                    href={repo.homepage}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#a8adb5] hover:text-white"
                  >
                    Live ↗
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
