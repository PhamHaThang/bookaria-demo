import { type CSSProperties, useId } from 'react';
import { cn } from '@/lib/cn';
import { useTheme } from '@/shared/theme/ThemeProvider';

// Adapted from Spin by Alfie Jones (MIT): https://toggles.dev/toggles/spin
export function ThemeSwitcher({ className }: { className?: string }) {
    const { theme, setPreference } = useTheme();
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    const label = nextTheme === 'dark' ? 'Chuyển sang giao diện tối' : 'Chuyển sang giao diện sáng';
    const toggleId = useId();
    const clipMainId = `toggles.dev-spin-main-${toggleId}`;

    return (
        <button
            type="button"
            title={label}
            aria-label={label}
            aria-pressed={theme === 'dark'}
            onClick={() => setPreference(nextTheme)}
            className={cn(
                'inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-foreground/80 transition-colors duration-150 hover:bg-hover hover:text-foreground focus-visible:text-foreground motion-reduce:transition-none [&_svg]:size-5',
                theme === 'dark' ? 'dark' : 'light',
                className,
            )}
        >
            <svg
                width="1em"
                height="1em"
                viewBox="0 0 24 24"
                aria-hidden="true"
                style={{ '--toggles-spin--duration': '400ms' } as CSSProperties}
            >
                <defs>
                    <clipPath id={clipMainId}>
                        <path
                            d="M0 0h25a1 1 0 0010 10v14H0Z"
                            className="motion-safe:transition-[d,translate] motion-safe:duration-(--toggles-spin--duration) dark:not-supports-[d:path('M0_0')]:-translate-x-3.25 dark:not-supports-[d:path('M0_0')]:translate-y-0.5 motion-safe:dark:delay-[calc(var(--toggles-spin--duration)*0.15)] dark:[d:path('M0_2h13a1_1_0_0010_10v14H0Z')]"
                        />
                    </clipPath>
                </defs>
                <g stroke="currentColor" strokeLinecap="round">
                    <circle
                        cx={12}
                        cy={12}
                        r={5}
                        fill="currentColor"
                        clipPath={`url(#${clipMainId})`}
                        className="origin-center motion-safe:transition-transform motion-safe:duration-(--toggles-spin--duration) dark:scale-170"
                    />
                    {[
                        'M12 1.4v2.4',
                        'm20.3 3.7-2.5 2.5',
                        'M22.6 12h-2.4',
                        'M12 22.6v-2.4',
                        'M1.4 12h2.4',
                        'm20.3 20.3-2.5-2.5',
                        'm3.7 20.3 2.5-2.5',
                        'm3.7 3.7 2.5 2.5',
                    ].map((d) => (
                        <path
                            key={d}
                            d={d}
                            fill="none"
                            strokeWidth={2}
                            strokeLinejoin="round"
                            strokeMiterlimit={0}
                            paintOrder="stroke markers fill"
                            className="origin-center motion-safe:transition-transform motion-safe:delay-[calc(var(--toggles-spin--duration)*0.15)] motion-safe:duration-(--toggles-spin--duration) dark:rotate-45 dark:scale-0 motion-safe:dark:delay-0"
                        />
                    ))}
                </g>
            </svg>
        </button>
    );
}
