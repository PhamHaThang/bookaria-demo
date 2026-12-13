(() => {
    let preference = 'system';
    try {
        preference = localStorage.getItem('bookaria.theme') || 'system';
    } catch {}
    const dark =
        preference === 'dark' ||
        (preference !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', dark);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
})();
