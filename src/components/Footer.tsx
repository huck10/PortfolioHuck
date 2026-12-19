import { ArrowUp } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

export function Footer() {
  const { data } = usePortfolio();
  const profile = data.profile;
  const scrollToTop = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <footer className="border-t border-white/[0.08] py-8 bg-[#0A0A0B]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#A8A49C]">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <span className="font-medium text-[#F3F1ED]">{profile.fullName}</span>
          <span aria-hidden="true" className="text-[#6E6B66]">
            ·
          </span>
          <span>{profile.location}</span>
          {profile.resumeUrl && (
            <>
              <span aria-hidden="true" className="text-[#6E6B66]">
                ·
              </span>
              <a
                href={profile.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#A8A49C] hover:text-[#E5A93C] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C] rounded-sm"
              >
                Resume (PDF)
              </a>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={scrollToTop}
          className="min-h-[36px] inline-flex items-center gap-1.5 text-[#A8A49C] hover:text-[#E5A93C] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C] rounded-sm"
        >
          <span>Back to Top</span>
          <ArrowUp className="w-3.5 h-3.5" />
        </button>
      </div>
    </footer>
  );
}
