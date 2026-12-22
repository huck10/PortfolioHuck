import { useEffect, useState } from 'react';
import { ArrowUpRight, GitBranch, Github } from 'lucide-react';

interface PublicRepo {
  id: number;
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  pushed_at: string;
  stargazers_count: number;
}

const CACHE_KEY = 'kb-gh-repos-v1';
const CACHE_TTL_MS = 15 * 60 * 1000;
const GITHUB_USER = 'huck10';

function formatRelativeDate(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const days = Math.max(0, Math.floor(diffMs / 86_400_000));
  if (days === 0) return 'today';
  if (days === 1) return '1d ago';
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(months / 12)}y ago`;
}

export function GitHubActivityTile() {
  const [repos, setRepos] = useState<PublicRepo[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const cachedRaw = window.sessionStorage.getItem(CACHE_KEY);
        if (cachedRaw) {
          const parsed = JSON.parse(cachedRaw) as { ts: number; data: PublicRepo[] };
          if (Date.now() - parsed.ts < CACHE_TTL_MS && Array.isArray(parsed.data)) {
            if (!cancelled) {
              setRepos(parsed.data);
              setLoading(false);
            }
            return;
          }
        }
      } catch {
        // ignore storage errors
      }

      try {
        const res = await fetch(
          `https://api.github.com/users/${GITHUB_USER}/repos?sort=pushed&per_page=4&type=owner`,
          { headers: { Accept: 'application/vnd.github+json' } }
        );
        if (!res.ok) throw new Error('GitHub request failed');
        const json = (await res.json()) as PublicRepo[];
        const clean = Array.isArray(json) ? json.slice(0, 3) : [];
        if (!cancelled) {
          setRepos(clean);
          setFailed(false);
          setLoading(false);
        }
        try {
          window.sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data: clean }));
        } catch {
          // ignore
        }
      } catch {
        if (!cancelled) {
          setFailed(true);
          setLoading(false);
        }
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="bento-card md:col-span-2 xl:col-span-12 p-5 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-full bg-[var(--tint)] grid place-items-center text-[var(--navy)]">
            <Github className="w-4 h-4" />
          </span>
          <div>
            <p className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent-ink)]">
              Recent GitHub Activity
            </p>
            <p className="text-xs text-[var(--muted)]">
              Latest public pushes on @{GITHUB_USER}
            </p>
          </div>
        </div>

        <a
          href={`https://github.com/${GITHUB_USER}`}
          target="_blank"
          rel="noopener noreferrer"
          className="tactile-press min-h-[34px] inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[var(--cream)] border border-[var(--line)] text-xs font-medium text-[var(--navy)] hover:border-[var(--line-strong)] hover:text-[var(--accent-ink)] transition-colors"
        >
          <span>View profile</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </a>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-[78px] rounded-[14px] bg-[var(--tint)] animate-pulse" />
          ))}
        </div>
      ) : failed || repos.length === 0 ? (
        <div className="rounded-[14px] bg-[var(--cream)] border border-[var(--line)] px-4 py-3 text-xs text-[var(--muted)] flex flex-wrap items-center justify-between gap-2">
          <span>GitHub activity is temporarily unavailable right now.</span>
          <a
            href={`https://github.com/${GITHUB_USER}?tab=repositories`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[var(--accent-ink)] hover:underline inline-flex items-center gap-1"
          >
            <span>Open repositories</span>
            <ArrowUpRight className="w-3 h-3" />
          </a>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {repos.map((repo) => (
            <a
              key={repo.id}
              href={repo.html_url}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-[14px] bg-[var(--cream)] border border-[var(--line)] hover:border-[var(--line-strong)] p-3.5 flex flex-col justify-between gap-2 transition-colors"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--navy)] group-hover:text-[var(--accent-ink)] transition-colors truncate">
                  <GitBranch className="w-3.5 h-3.5 text-[var(--accent-ink)] shrink-0" />
                  <span className="truncate">{repo.name}</span>
                </span>
                <span className="font-mono text-[10.5px] text-[var(--muted)] shrink-0">
                  {formatRelativeDate(repo.pushed_at)}
                </span>
              </div>
              <p className="text-[11.5px] text-[var(--muted)] line-clamp-1">
                {repo.description || 'Public repository'}
              </p>
              {repo.language && (
                <span className="font-mono text-[10px] text-[var(--accent-ink)]">
                  {repo.language}
                </span>
              )}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
