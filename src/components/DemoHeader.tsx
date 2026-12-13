import { ArrowUpRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BookariaLogo } from './BookariaLogo';
import { ThemeSwitcher } from './ThemeSwitcher';

export function DemoHeader({ studioUrl, viewerUrl }: { studioUrl: string; viewerUrl: string }) {
    const [scrolled, setScrolled] = useState(() => window.scrollY > 24);

    useEffect(() => {
        const update = () => setScrolled(window.scrollY > 24);
        window.addEventListener('scroll', update, { passive: true });
        update();
        return () => window.removeEventListener('scroll', update);
    }, []);

    return (
        <header
            data-scrolled={scrolled}
            className="site-header sticky top-0 z-20 w-full bg-background"
        >
            <div className="mx-auto flex min-h-16 max-w-[1328px] items-center justify-between gap-3 px-4 sm:min-h-18 sm:px-8">
                <div className="flex min-w-0 items-center gap-3">
                    <a
                        href="#top"
                        aria-label="Bookaria Demo"
                        className="inline-flex min-h-11 shrink-0 items-center rounded-md outline-none transition-opacity hover:opacity-80 focus-visible:opacity-65 motion-reduce:transition-none"
                    >
                        <BookariaLogo className="w-28 sm:w-36" />
                    </a>
                    <span className="hidden rounded-[var(--radius-control)] border border-border bg-muted px-2.5 py-0.5 font-medium text-muted-foreground text-xs sm:inline-flex">
                        Demo
                    </span>
                </div>
                <div className="flex items-center gap-1.5 sm:gap-2.5">
                    <ThemeSwitcher />
                    <a
                        href={viewerUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hidden min-h-10 items-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--border-button)] bg-[var(--action-outline)] px-3.5 py-2 font-medium text-foreground text-sm no-underline transition-colors duration-150 hover:bg-[var(--action-outline-hover)] motion-reduce:transition-none sm:inline-flex"
                    >
                        Mở Viewer
                        <ArrowUpRight className="size-4 text-muted-foreground" aria-hidden="true" />
                    </a>
                    <a
                        href={studioUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-[var(--radius-control)] border border-primary bg-primary px-3.5 py-2 font-medium text-primary-foreground text-sm no-underline shadow-[var(--shadow-button)] transition-colors duration-150 hover:bg-primary-hover motion-reduce:transition-none sm:px-4"
                    >
                        Mở Studio
                        <ArrowUpRight className="size-4" aria-hidden="true" />
                    </a>
                </div>
            </div>
        </header>
    );
}
