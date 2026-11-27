const OPINIONS_KEY = 'educsex_opinions';
const opinionForm = document.getElementById('opinionForm');
const opinionImage = document.getElementById('opinionImage');
const opinionPreview = document.getElementById('opinionPreview');
const opinionName = document.getElementById('opinionName');
let selectedOpinionImage = '';

function getOpinionSession() {
    try {
        return JSON.parse(localStorage.getItem('educsex_session') || 'null');
    } catch {
        return null;
    }
}

function readOpinions() {
    try {
        return JSON.parse(localStorage.getItem(OPINIONS_KEY) || '[]');
    } catch {
        return [];
    }
}

function saveOpinions(items) {
    localStorage.setItem(OPINIONS_KEY, JSON.stringify(items));
}

function escapeOpinion(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[char]));
}

/* Solo las cuentas con sesión pueden publicar opiniones. */
const currentOpinionUser = getOpinionSession();

if (!currentOpinionUser) {
    if (opinionForm) {
        opinionForm.hidden = true;
        const notice = document.createElement('div');
        notice.className = 'paper-card text-center opinion-login-required';
        notice.innerHTML = `
            <i class="bi bi-lock-fill" style="font-size:2rem;color:#D97991"></i>
            <h3>Inicia sesión para participar</h3>
            <p>Para publicar opiniones o comentarios necesitas una cuenta EduSex.</p>
            <a class="scrap-button pink-button" href="registrar.html">Iniciar sesión / Crear cuenta</a>
        `;
        opinionForm.parentNode.insertBefore(notice, opinionForm);
    }
} else if (opinionName) {
    opinionName.value = currentOpinionUser.name || '';
    opinionName.readOnly = true;
    opinionName.setAttribute('aria-label', 'Nombre de tu cuenta');
}

if (opinionImage) opinionImage.addEventListener('change', () => {
    const file = opinionImage.files[0];
    selectedOpinionImage = '';
    opinionPreview.innerHTML = '';
    if (!file) return;

    if (!file.type.startsWith('image/') || file.size > 1.5 * 1024 * 1024) {
        alert('Selecciona una imagen válida de máximo 1.5 MB.');
        opinionImage.value = '';
        return;
    }

    const reader = new FileReader();
    reader.onload = () => {
        selectedOpinionImage = reader.result;
        opinionPreview.innerHTML = `<img src="${selectedOpinionImage}" alt="Vista previa de la imagen">`;
    };
    reader.readAsDataURL(file);
});

function renderOpinions() {
    const list = document.getElementById('opinionsList');
    if (!list) return;

    const opinions = readOpinions().filter(item => !item.hidden);
    const count = document.getElementById('opinionsCount');
    if (count) count.textContent = `${opinions.length} publicación${opinions.length === 1 ? '' : 'es'}`;

    if (!opinions.length) {
        list.innerHTML = '<div class="opinion-empty"><i class="bi bi-chat-square-heart"></i><h3>Aún no hay opiniones</h3><p>Inicia sesión y comparte la primera publicación.</p></div>';
        return;
    }

    list.innerHTML = opinions.slice().reverse().map(item => `
        <article class="opinion-post">
            <div class="opinion-post-top">
                <span class="opinion-avatar">${escapeOpinion((item.name || '?').slice(0,1).toUpperCase())}</span>
                <div>
                    <strong>${escapeOpinion(item.name)}</strong>
                    <small>${escapeOpinion(item.topic)} · ${escapeOpinion(item.date)}</small>
                </div>
            </div>
            <p>${escapeOpinion(item.text)}</p>
            ${item.image ? `<img class="opinion-post-image" src="${item.image}" alt="Imagen compartida por la comunidad">` : ''}
        </article>
    `).join('');
}

if (opinionForm && currentOpinionUser) {
    opinionForm.addEventListener('submit', event => {
        event.preventDefault();

        const sessionNow = getOpinionSession();
        if (!sessionNow) {
            alert('Tu sesión terminó. Inicia sesión para publicar.');
            window.location.href = 'registrar.html';
            return;
        }

        const text = document.getElementById('opinionText').value.trim();
        if (!text) return;

        const items = readOpinions();
        items.push({
            id: Date.now(),
            name: sessionNow.name,
            email: sessionNow.email,
            topic: document.getElementById('opinionTopic').value,
            text,
            image: selectedOpinionImage,
            date: new Date().toLocaleDateString('es-MX'),
            hidden: false
        });

        try {
            saveOpinions(items);
        } catch {
            alert('No hay espacio suficiente para guardar esta imagen. Prueba con una más pequeña.');
            return;
        }

        opinionForm.reset();
        if (opinionName) opinionName.value = sessionNow.name;
        selectedOpinionImage = '';
        if (opinionPreview) opinionPreview.innerHTML = '';
        renderOpinions();
    });
}

renderOpinions();
