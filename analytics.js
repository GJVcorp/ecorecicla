// Google Analytics 4 con consentimiento. No carga nada sin ID, sin aceptación ni en pruebas locales.
(() => {
    const id = document.querySelector('meta[name="ga-id"]')?.content || '';
    if (!/^G-[A-Z0-9]+$/.test(id) || !location.protocol.startsWith('http') ||
        ['127.0.0.1', 'localhost'].includes(location.hostname)) return;

    const KEY = 'ecorecicla-consentimiento';
    let choice = null, loaded = false, banner;
    try { choice = localStorage.getItem(KEY); } catch { /* Almacenamiento bloqueado. */ }

    function gtag() { window.dataLayer.push(arguments); }

    function load() {
        window['ga-disable-' + id] = false;
        if (loaded) return;
        loaded = true;
        window.dataLayer = window.dataLayer || [];
        gtag('js', new Date());
        gtag('config', id);
        const tag = document.createElement('script');
        tag.async = true;
        tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
        document.head.append(tag);
    }

    // Solo eventos sin datos personales.
    window.medir = (name, params) => {
        if (loaded && choice === 'si') gtag('event', name, params || {});
    };

    function ask() {
        if (!banner) {
            banner = document.createElement('div');
            banner.className = 'consent';
            banner.setAttribute('role', 'region');
            banner.setAttribute('aria-label', 'Aviso de cookies');
            banner.innerHTML = '<p>Usamos Google Analytics para medir las visitas. Solo se activa si lo aceptas. ' +
                '<a href="privacidad.html">Privacidad</a></p>' +
                '<button class="btn btn-primary" type="button" data-consent="si">Aceptar</button>' +
                '<button class="btn" type="button" data-consent="no">Rechazar</button>';
            document.body.append(banner);
        }
        banner.hidden = false;
    }

    document.addEventListener('click', event => {
        const button = event.target.closest('[data-consent]');
        if (button) {
            const value = button.dataset.consent;
            if (value === 'abrir') return ask();
            choice = value;
            try { localStorage.setItem(KEY, value); } catch { /* La elección dura esta visita. */ }
            if (value === 'si') load();
            else window['ga-disable-' + id] = true;
            banner.hidden = true;
            return;
        }
        const link = event.target.closest('a[href]');
        if (!link) return;
        const href = link.getAttribute('href');
        if (href.endsWith('.pdf')) window.medir('descarga_documento', { archivo: href.split('/').pop() });
        else if (href.startsWith('mailto:')) window.medir('contacto_clic', { canal: 'correo' });
        else if (href.startsWith('https://wa.me/')) window.medir('contacto_clic', { canal: 'whatsapp' });
    });

    document.querySelectorAll('[data-consent="abrir"]').forEach(button => { button.hidden = false; });
    if (choice === 'si') load();
    else if (choice !== 'no') ask();
})();
