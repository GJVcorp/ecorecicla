document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initInvestment();
    initForms();
    initDialogs();
    initFuelVideo();
    initPopupLinks();
    renderLogo('.brand img');
    renderLogo('.fuel-logo img');
    setCurrentYear();
});

function initPopupLinks() {
    document.querySelectorAll('a[href="https://dataempresas.com/dataplan/"]').forEach((link) => {
        link.addEventListener('click', (event) => {
            event.preventDefault();
            const width = Math.min(900, screen.availWidth);
            const height = Math.min(650, screen.availHeight);
            const left = Math.round((screen.availWidth - width) / 2);
            const top = Math.round((screen.availHeight - height) / 2);
            window.open(link.href, '_blank', `popup,noopener,noreferrer,width=${width},height=${height},left=${left},top=${top}`);
        });
    });
}

function initNavigation() {
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');

    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            const isOpen = navMenu.classList.toggle('nav-open');
            navToggle.setAttribute('aria-expanded', String(isOpen));
            navToggle.setAttribute('aria-label', isOpen ? 'Cerrar menú' : 'Abrir menú');
        });
    }

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu?.classList.remove('nav-open');
            navToggle?.setAttribute('aria-expanded', 'false');
            navToggle?.setAttribute('aria-label', 'Abrir menú');
        });
    });

    const sections = document.querySelectorAll('main section[id]');
    if (!sections.length || !navLinks.length) return;

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            navLinks.forEach(link => {
                link.classList.toggle('active', link.dataset.target === entry.target.id);
            });
        });
    }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });

    sections.forEach(section => observer.observe(section));
}

function initDialogs() {
    for (const [id, selector] of [['meetingModal', '[data-topic]'], ['businessModal', '#openModal, [data-request]'], ['termModal', '[data-term]'], ['r1DetailModal', '[aria-controls="r1DetailModal"]'], ['r2DetailModal', '[aria-controls="r2DetailModal"]']]) {
        const dialog = document.getElementById(id);
        for (const trigger of document.querySelectorAll(selector)) {
            trigger.setAttribute('aria-haspopup', 'dialog');
            trigger.addEventListener('click', () => dialog.showModal());
            if (trigger.tagName !== 'BUTTON') {
                trigger.addEventListener('keydown', event => {
                    if (['Enter', ' '].includes(event.key)) {
                        event.preventDefault();
                        trigger.click();
                    }
                });
            }
        }
        dialog.querySelector('.modal-close').addEventListener('click', () => dialog.close());
        if (dialog.classList.contains('line-detail-modal')) {
            dialog.addEventListener('keydown', event => {
                if (event.key === 'Escape') {
                    event.preventDefault();
                    dialog.close();
                }
            });
        }
        dialog.addEventListener('click', event => {
            const rect = dialog.getBoundingClientRect();
            if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right ||
                event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
        });
    }
}

const LINEAS = {
    'R1 · Reencauche': [['R1', '593REENCAUCHE']],
    'R2 · Plásticos': [['R2', 'GJVpolimeros']],
    'Juntas (R1 + R2)': [['R1', '593REENCAUCHE'], ['R2', 'GJVpolimeros']]
};

// Devuelve 'guardado', 'local' (vista previa sin hoja configurada) o 'error'.
async function registrar(datos) {
    const url = document.querySelector('meta[name="registro-url"]').content;
    if (!url) return ['127.0.0.1', 'localhost', ''].includes(location.hostname) ? 'local' : 'error';
    const control = new AbortController();
    const timer = setTimeout(() => control.abort(), 20000);
    try {
        const response = await fetch(url, { method: 'POST', body: datos, signal: control.signal });
        return response.ok && (await response.json()).ok === true ? 'guardado' : 'error';
    } catch {
        return 'error';
    } finally {
        clearTimeout(timer);
    }
}

function mostrarDocumentos(unidad) {
    const box = document.getElementById('contactDocs');
    box.replaceChildren();
    for (const [linea, prefijo] of LINEAS[unidad] || []) {
        for (const [archivo, nombre] of [['Anexo_Tecnico_Financiero', 'Anexo Técnico Financiero'], ['Investment_Report', 'Investment Report']]) {
            const link = document.createElement('a');
            link.className = 'btn btn-primary';
            link.href = `documentos-registro/${prefijo}_${archivo}.pdf`;
            link.download = '';
            link.textContent = `Descargar ${nombre} de ${linea} (PDF)`;
            box.append(link);
        }
    }
    box.hidden = !box.children.length;
}

function initForms() {
    const result = document.getElementById('contactResult');
    const status = result.querySelector('[role="status"]');
    document.getElementById('contactData').innerHTML =
        'Correo: <a href="mailto:593reencauche@gmail.com">593reencauche@gmail.com</a><br>' +
        'WhatsApp: <a href="https://wa.me/593980135459" target="_blank" rel="noopener noreferrer">+593 98 013 5459</a>';
    let active;
    function hideResult() {
        active = null;
        if (!result.hidden) {
            result.style.visibility = 'hidden';
            result.setAttribute('aria-hidden', 'true');
        }
    }
    const meeting = document.getElementById('meetingModal');
    document.querySelectorAll('[data-topic]').forEach(button => {
        button.addEventListener('click', () => {
            meeting.dataset.topic = button.dataset.topic;
            document.getElementById('meetingTitle').textContent = button.textContent;
            document.getElementById('contactForm').elements.tema.value = button.textContent;
        });
    });
    const business = document.getElementById('businessModal');
    const request = document.querySelector('#downloadForm [name="tema"]');
    const titleLines = business.querySelectorAll('#modalTitle .request-line');
    const fullTitle = Array.from(titleLines, line => line.textContent);
    function themeRequest() {
        const index = request.selectedIndex;
        if (index) business.dataset.topic = index === 1 ? 'business' : 'technical';
        else delete business.dataset.topic;
        const lines = index ? ['Solicitar', request.value.replace('Solicitar ', ''), ''] : fullTitle;
        titleLines.forEach((line, i) => {
            line.textContent = lines[i];
            line.hidden = !lines[i];
        });
    }
    request.form.addEventListener('change', themeRequest);
    request.form.addEventListener('reset', () => queueMicrotask(themeRequest));
    themeRequest();
    for (const form of document.forms) {
        const dialog = form.closest('dialog');
        const submit = form.querySelector('[type="submit"]');
        const hint = form.querySelector('.form-note');
        const incomplete = hint.textContent;
        function update() {
            const valid = form.matches(':valid');
            submit.disabled = !valid;
            hint.textContent = valid ? 'Confirma tus datos para ver los canales de contacto.' : incomplete;
            if (active === form) hideResult();
        }
        for (const event of ['input','change']) form.addEventListener(event, update);
        form.addEventListener('reset', () => queueMicrotask(update));
        dialog.addEventListener('close', () => {
            dialog.scrollTop = 0;
            if (!active) result.hidden = true;
        });
        update();
        let sending = false;
        form.addEventListener('submit', async event => {
            event.preventDefault();
            if (sending || !form.reportValidity() || !form.elements.tema.value) return;
            const data = new URLSearchParams(new FormData(form));
            sending = true;
            submit.disabled = true;
            hint.textContent = 'Registrando tus datos…';
            const outcome = await registrar(data);
            sending = false;
            update();
            if (outcome === 'error') {
                hint.textContent = 'No se pudo registrar. Intenta de nuevo o escribe a 593reencauche@gmail.com o al WhatsApp +593 98 013 5459.';
                return;
            }
            if (outcome === 'guardado') window.medir?.('generate_lead', { unidad: data.get('unidad'), tema: data.get('tema') });
            // Si el visitante cerró el diálogo mientras se enviaba, no se le mueve la página.
            if (!dialog.open) return;
            active = form;
            dialog.close();
            mostrarDocumentos(data.get('unidad'));
            status.textContent = data.get('tema') + '. ' +
                (outcome === 'local' ? 'Prueba local: el registro no se guardó. ' : 'Registro recibido. ') +
                (LINEAS[data.get('unidad')] ? 'Descarga los documentos y, si deseas, escríbenos.' : 'La documentación de R3 se atiende por contacto directo.');
            result.hidden = false;
            result.style.visibility = '';
            result.removeAttribute('aria-hidden');
            result.querySelector('#contactData a').focus({preventScroll:true});
            const rect = result.getBoundingClientRect();
            if (rect.top < 80 || rect.bottom > innerHeight) result.scrollIntoView({block:'center'});
        });
    }
    document.querySelectorAll('[data-topic], [data-request], #openModal').forEach(button =>
        button.addEventListener('click', hideResult));
    window.addEventListener('pageshow', () => {
        for (const form of document.forms) form.dispatchEvent(new Event('change'));
    });
}

function setCurrentYear() {
    const year = document.getElementById('anioActual');
    if (year) year.textContent = new Date().getFullYear();
}

function initFuelVideo() {
    const card = document.querySelector('.video-card');
    const cover = card.querySelector('.video-link');
    const audio = document.getElementById('fuelAudio');
    const note = document.getElementById('fuelStatus');
    let player, frame, timer, sync;
    let ready = false, failed = false;
    if (location.protocol === 'file:' || location.hostname === '127.0.0.1') {
        frame = document.createElement('video');
        frame.controls = frame.loop = frame.muted = frame.autoplay = frame.playsInline = true;
        frame.setAttribute('aria-label', 'Presentación de GJVfuel');
        frame.addEventListener('error', fallback);
        frame.addEventListener('playing', () => {
            note.textContent = '';
            audio.hidden = false;
        });
        frame.addEventListener('volumechange', () => {
            audio.textContent = frame.muted || !frame.volume ? 'Activar audio' : 'Silenciar';
        });
        audio.addEventListener('click', () => {
            frame.muted = !(frame.muted || !frame.volume);
            if (!frame.volume) frame.volume = 0.6;
        });
        cover.hidden = true;
        cover.after(frame);
        frame.src = 'marca/gjvfuel.mp4';
        frame.play().catch(() => {
            if (!failed) note.textContent = 'Pulsa reproducir para iniciar el vídeo.';
        });
        return;
    }
    function fallback() {
        if (failed) return;
        failed = true;
        clearTimeout(timer);
        clearInterval(sync);
        frame?.remove();
        cover.hidden = false;
        audio.hidden = true;
        note.textContent = 'El reproductor no está disponible. Abre el vídeo en YouTube.';
    }
    function syncAudio() {
        if (!ready || failed) return;
        const muted = player.isMuted() || player.getVolume() === 0;
        audio.textContent = muted ? 'Activar audio' : 'Silenciar';
    }
    audio.addEventListener('click', () => {
        if (player.isMuted() || player.getVolume() === 0) {
            if (player.getVolume() === 0) player.setVolume(60);
            player.unMute();
            player.playVideo();
        } else {
            player.mute();
        }
    });
    function load() {
        note.textContent = 'Cargando vídeo…';
        timer = setTimeout(fallback, 18000);
        window.onYouTubeIframeAPIReady = () => {
            if (failed) return;
            frame = document.createElement('iframe');
            frame.id = 'fuelPlayer';
            frame.title = 'Presentación de GJVfuel';
            frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
            frame.allowFullscreen = true;
            frame.referrerPolicy = 'strict-origin-when-cross-origin';
            const id = new URL(cover.href).searchParams.get('v');
            const params = new URLSearchParams({
                enablejsapi: 1, origin: location.origin, controls: 1, fs: 1,
                playsinline: 1, mute: 1, autoplay: 1, loop: 1, playlist: id, rel: 0
            });
            frame.src = 'https://www.youtube.com/embed/' + id + '?' + params;
            cover.hidden = true;
            cover.after(frame);
            player = new YT.Player(frame, { events: {
                onReady() {
                    if (failed) return;
                    clearTimeout(timer);
                    ready = true;
                    audio.hidden = false;
                    note.textContent = '';
                    sync = setInterval(syncAudio, 500);
                    player.mute();
                    player.playVideo();
                },
                onError: fallback,
                onAutoplayBlocked() {
                    note.textContent = 'Pulsa reproducir para iniciar el vídeo.';
                },
                onStateChange(event) {
                    if (!failed && event.data === YT.PlayerState.ENDED) {
                        player.seekTo(0, true);
                        player.playVideo();
                    }
                    if (!failed && event.data === 1) note.textContent = '';
                }
            }});
        };
        const api = document.createElement('script');
        api.src = 'https://www.youtube.com/iframe_api';
        api.onerror = fallback;
        document.head.append(api);
    }
    load();
}

// Sample the full JPEG at the display density, including browser zoom.
function renderLogo(selector) {
    const image = document.querySelector(selector);
    if (!image || !window.ResizeObserver || !image.decode) return;
    image.decode().then(() => {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        if (!context) return;
        canvas.setAttribute('role', 'img');
        canvas.setAttribute('aria-label', image.alt);

        function draw() {
            const width = Math.min(image.naturalWidth,
                Math.round((canvas.isConnected ? canvas : image).clientWidth * window.devicePixelRatio));
            if (!width || (canvas.isConnected && canvas.width === width)) return;
            canvas.width = width;
            canvas.height = Math.round(width * image.naturalHeight / image.naturalWidth);
            context.imageSmoothingQuality = 'high';
            context.drawImage(image, 0, 0, width, canvas.height);
        }

        draw();
        if (!image.clientWidth) return;
        image.replaceWith(canvas);
        new ResizeObserver(draw).observe(canvas);
        window.addEventListener('resize', draw);
    }).catch(() => { /* Keep the native image if decoding fails. */ });
}

function initInvestment() {
    const choices = document.querySelectorAll('.paths button');
    const panels = document.querySelectorAll('#alliance-panel .alliance-content');
    function select(index) {
        choices.forEach((btn, i) => btn.setAttribute('aria-pressed', String(index === i)));
        panels.forEach((panel, i) => panel.hidden = index !== i);
        document.querySelectorAll('.compare tbody tr').forEach((row,i) => row.classList.toggle('chosen', index === 0 ? i === 0 : i > 0));
    }
    choices.forEach((button, i) => button.addEventListener('click', () => select(i)));
    select(0);
    const scenario = document.getElementById('scenario');
    const data = JSON.parse(document.getElementById('plantData').textContent);
    for (const key of ['r1', 'r2']) {
        document.getElementById(key + 'DetailVnr').textContent = 'USD ' + data[key].vnr.toLocaleString('es-EC');
        document.getElementById(key + 'DetailVr').textContent = 'USD ' + data[key].vr.toLocaleString('es-EC');
    }
    function update() {
        const key = scenario.value;
        const r1 = key === 'r1' || key === 'all';
        const r2 = key !== 'r1';
        const sum = prop => ((r1 ? data.r1[prop] : 0) + (r2 ? data.r2[prop] : 0)).toLocaleString('es-EC');
        const text = (id, value) => { document.getElementById(id).textContent = value; };
        const products = data.r2.products.join(', ');
        text('scope', {
            all: '',
            r1: 'Arranque estimado de 350 neumáticos al mes en un turno. Modelo paramétrico en homologación final.',
            r2: 'Se incorporan inyección y fundas. Productos del modelo de referencia — ' + products + '. Costos de reinicio en revisión.'
        }[key]);
        text('replacement', 'USD ' + sum('vnr'));
        text('realization', 'Valor nuevo de reposición. Valor de realización estimado de USD ' + sum('vr') + '.');
        text('setup', [r1 && 'Caldero y autoclaves', r2 && 'Cuatro sublíneas de plásticos'].filter(Boolean).join(' · ') + '. Incluye mantenimiento, conexión eléctrica, montaje y permisos.');
        text('working', [r1 && 'Carcasas y bandas', r2 && 'Plástico recuperado', 'Energía y nómina'].filter(Boolean).join(' · ') + '. Presupuesto pendiente.');
    }
    scenario.addEventListener('change', update);
    update();
    document.getElementById('openModal').addEventListener('click', () => {
        const unit = document.querySelector('#downloadForm [name="unidad"]');
        const labels = {
            all: 'Juntas (R1 + R2)',
            r1: 'R1 · Reencauche',
            r2: 'R2 · Plásticos'
        };
        unit.selectedIndex = Array.from(unit.options).findIndex(option => option.text === labels[scenario.value]);
        unit.dispatchEvent(new Event('change', {bubbles:true}));
    });
}
