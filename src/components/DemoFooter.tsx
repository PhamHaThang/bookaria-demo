import { BookariaLogo } from './BookariaLogo';

const socialLinks = [
    {
        name: 'Facebook',
        href: 'https://facebook.com',
        icon: (
            <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true">
                <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.5-1.5h1.6V5c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H7.5v3h2.7v8h3.3z" />
            </svg>
        ),
    },
    {
        name: 'YouTube',
        href: 'https://youtube.com',
        icon: (
            <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true">
                <path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5a2.7 2.7 0 0 0-1.9 1.9A28.4 28.4 0 0 0 2 12a28.4 28.4 0 0 0 .4 4.8 2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9A28.4 28.4 0 0 0 22 12a28.4 28.4 0 0 0-.4-4.8zM10 15.1V8.9l5.2 3.1-5.2 3.1z" />
            </svg>
        ),
    },
    {
        name: 'Instagram',
        href: 'https://instagram.com',
        icon: (
            <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true">
                <path d="M7.8 2h8.4A5.8 5.8 0 0 1 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8A5.8 5.8 0 0 1 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2zm-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6zm9.65 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" />
            </svg>
        ),
    },
];

export function DemoFooter({ studioUrl }: { studioUrl: string }) {
    const base = studioUrl.replace(/\/+$/, '');
    const exploreLinks = [
        { label: 'Trang chủ', href: `${base}/` },
        { label: 'Khám phá sách', href: `${base}/library` },
        { label: 'Thư viện tài nguyên', href: `${base}/resources` },
        { label: 'Hướng dẫn', href: `${base}/help` },
    ];
    const accountLinks = [
        { label: 'Tạo tài khoản', href: `${base}/?auth=register` },
        { label: 'Đăng nhập', href: `${base}/?auth=login` },
    ];

    return (
        <footer className="bg-[var(--bg-footer)] text-on-dark [--logo-filter:invert(1)]">
            <div
                aria-hidden="true"
                className="h-8 rounded-b-2xl bg-background sm:h-12 sm:rounded-b-3xl"
            />
            <div className="mx-auto max-w-[1328px] px-6 sm:px-8">
                <div className="grid grid-cols-2 gap-8 py-12 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)] sm:gap-16 sm:py-14">
                    <div className="col-span-2 max-w-85 sm:col-span-1">
                        <BookariaLogo className="w-44" />
                        <p className="mt-5 mb-0 text-on-dark-soft text-sm leading-relaxed">
                            Khám phá và sáng tạo sách tương tác AR. Mở một cuốn sách, bắt đầu một
                            trải nghiệm mới.
                        </p>
                    </div>

                    <nav
                        aria-label="Khám phá Bookaria"
                        className="flex flex-col items-start gap-3 text-sm"
                    >
                        <h3 className="m-0 mb-2 font-semibold text-base">Khám phá</h3>
                        {exploreLinks.map((item) => (
                            <a
                                key={item.href}
                                href={item.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-on-dark-soft no-underline transition-colors hover:text-on-dark"
                            >
                                {item.label}
                            </a>
                        ))}
                    </nav>

                    <nav
                        aria-label="Tài khoản Bookaria"
                        className="flex flex-col items-start gap-3 text-sm"
                    >
                        <h3 className="m-0 mb-2 font-semibold text-base">Tham gia Bookaria</h3>
                        {accountLinks.map((item) => (
                            <a
                                key={item.href}
                                href={item.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-on-dark-soft no-underline transition-colors hover:text-on-dark"
                            >
                                {item.label}
                            </a>
                        ))}
                    </nav>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 border-on-dark/15 border-t py-5 text-on-dark-soft text-sm">
                    <p className="m-0">
                        © {new Date().getFullYear()} Bookaria. All rights reserved.
                    </p>
                    <nav aria-label="Mạng xã hội Bookaria" className="flex items-center gap-2">
                        {socialLinks.map((item) => (
                            <a
                                key={item.name}
                                href={item.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={item.name}
                                className="inline-flex size-9 items-center justify-center rounded-full border border-on-dark/20 text-on-dark-soft transition-colors hover:border-on-dark/50 hover:text-on-dark"
                            >
                                {item.icon}
                            </a>
                        ))}
                    </nav>
                </div>
            </div>
        </footer>
    );
}
