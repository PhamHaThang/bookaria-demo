import { BookariaLogo } from './BookariaLogo';

export function DemoFooter({ studioUrl, viewerUrl }: { studioUrl: string; viewerUrl: string }) {
    return (
        <footer className="bg-[var(--bg-footer)] text-on-dark [--logo-filter:invert(1)]">
            <div
                aria-hidden="true"
                className="h-8 rounded-b-2xl bg-background sm:h-12 sm:rounded-b-3xl"
            />
            <div className="mx-auto max-w-[1328px] px-6 sm:px-8">
                <div className="grid grid-cols-1 gap-8 py-12 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] sm:gap-16 sm:py-14">
                    <div className="max-w-96">
                        <a
                            href="#top"
                            aria-label="Bookaria Demo"
                            className="inline-flex rounded-md outline-none transition-opacity hover:opacity-80 motion-reduce:transition-none"
                        >
                            <BookariaLogo className="w-40" />
                        </a>
                        <p className="mt-4 mb-0 text-on-dark-soft text-sm leading-relaxed">
                            Nền tảng biên soạn và trải nghiệm sách tương tác thực tại tăng cường
                            (AR) kết hợp trí tuệ nhân tạo.
                        </p>
                    </div>
                    <nav
                        aria-label="Hệ sinh thái Bookaria"
                        className="flex flex-col items-start gap-3 text-sm"
                    >
                        <h2 className="m-0 mb-1 font-semibold text-base text-on-dark">
                            Hệ thống Bookaria
                        </h2>
                        <a
                            href={studioUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-on-dark-soft no-underline underline-offset-4 hover:text-on-dark hover:underline"
                        >
                            Bookaria Studio
                        </a>
                        <a
                            href={viewerUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-on-dark-soft no-underline underline-offset-4 hover:text-on-dark hover:underline"
                        >
                            Trình đọc AR Bookaria
                        </a>
                        <a
                            href="#chapters"
                            className="text-on-dark-soft no-underline underline-offset-4 hover:text-on-dark hover:underline"
                        >
                            Các phân đoạn trong video
                        </a>
                    </nav>
                </div>
                <div className="border-on-dark/15 border-t py-5 text-on-dark-soft text-sm">
                    <p className="m-0">
                        © {new Date().getFullYear()} Bookaria. All rights reserved.
                    </p>
                </div>
            </div>
        </footer>
    );
}
