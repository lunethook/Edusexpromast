
const panel = document.getElementById('panelContent');
const session = JSON.parse(localStorage.getItem('educsex_session') || 'null');

const getList = key => {
    try {
        return JSON.parse(localStorage.getItem(key) || '[]');
    } catch {
        return [];
    }
};

const ADMIN_DEMO_EMAIL = 'papoepremium@gmail.com';

function panelEscape(value) {
    return String(value).replace(/[&<>"']/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[c]));
}

function logout() {
    localStorage.removeItem('educsex_session');
    window.location.href = 'registrar.html';
}


/* ========================================
   ESTILOS DEL PANEL
======================================== */

const style = document.createElement('style');

style.textContent = `

.admin-banner {
    position: relative;
    width: 100%;
    min-height: 300px;
    display: flex;
    align-items: center;
    padding: 30px;
    margin-bottom: 25px;
    overflow: hidden;
    background: #FFE8ED;
    border: 3px solid #514546;
    border-radius: 25px;
    box-shadow: 0 7px 0 rgba(81,69,70,.15);
}

.admin-banner-image {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center;
    z-index: 0;
    display: block;
}

.admin-banner-copy {
    position: relative;
    z-index: 2;
    max-width: 650px;
    padding: 15px;
}

.admin-banner .little-label {
    display: inline-block;
    padding: 8px 15px;
    color: #754B43;
    background: #FFF9EE;
    border: 2px solid #754B43;
    border-radius: 25px;
    font-weight: 900;
    font-size: 13px;
}

.admin-banner h1 {
    margin: 15px 0;
    color: #754B43;
    font-family: 'Fredoka', sans-serif;
    font-size: clamp(28px, 4vw, 45px);
}

.admin-banner p {
    max-width: 550px;
    color: #754B43;
    font-weight: 800;
    line-height: 1.6;
}

.admin-user-row {
    display: flex;
    align-items: end;
    flex-wrap: wrap;
    gap: 12px;
    padding: 14px;
    margin: 12px 0;
    border: 2px solid #ead5c7;
    border-radius: 18px;
    background: #fffaf2;
}

.admin-user-row label {
    flex: 1 1 170px;
    min-width: 0;
    font-weight: 800;
    color: #754b43;
}

.admin-user-row .form-control {
    margin-top: 5px;
}

.admin-user-actions {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
}

.admin-user-card {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 16px;
    padding: 14px 16px;
    margin: 10px 0;
    border: 2px solid #ead5c7;
    border-radius: 18px;
    background: #fffaf2;
}

.admin-user-card p {
    margin: 3px 0 0;
    overflow-wrap: anywhere;
}

.admin-section-note {
    color: #795f5a;
    font-size: .94rem;
}

.panel-image {
    max-width: 100%;
    height: auto;
    object-fit: contain;
}

@media(max-width:650px) {
    .admin-banner {
        min-height: 260px;
        padding: 15px;
    }

    .admin-user-card {
        align-items: flex-start;
        flex-direction: column;
    }
}
`;

document.head.appendChild(style);


/* ========================================
   COMPROBAR SESIÓN
======================================== */

if (!session) {

    panel.innerHTML = `
        <article class="paper-card text-center">
            <h2>Necesitas iniciar sesión</h2>
            <p>Entra como usuario o administrador para ver tu panel.</p>
            <a class="scrap-button pink-button" href="registrar.html">
                Ir al acceso
            </a>
        </article>
    `;


/* ========================================
   PANEL DE ADMINISTRACIÓN
======================================== */

} else if (session.role === 'admin') {

    const users = getList('educsex_users')
        .filter(user => user.role === 'user');

    const admins = getList('educsex_admins');
    const opinions = getList('educsex_opinions');
    const scores = getList('educsex_scores');

    panel.innerHTML = `

        <!-- BANNER CON TU IMAGEN -->

        <section class="admin-banner">

            <img
                src="img/nio.jpg"
                class="admin-banner-image"
                alt="Banner de administración EduSex"
            >

            <div class="admin-banner-copy">

                <span class="little-label">
                    ♡ PANEL DE ADMINISTRACIÓN ♡
                </span>

                <h1>
                    ¡Hola, ${panelEscape(session.name)}!
                </h1>

                <p>
                    Desde aquí puedes revisar la actividad,
                    gestionar usuarios y administradores,
                    y moderar las opiniones de la comunidad.
                </p>

            </div>

        </section>


        <!-- ESTADÍSTICAS -->

        <div class="panel-stats">

            <article>
                <strong>${users.length}</strong>
                <span>Usuarios registrados</span>
            </article>

            <article>
                <strong>${admins.length + 1}</strong>
                <span>Administradores</span>
            </article>

            <article>
                <strong>${opinions.filter(x => !x.hidden).length}</strong>
                <span>Opiniones visibles</span>
            </article>

            <article>
                <strong>${scores.length}</strong>
                <span>Evaluaciones realizadas</span>
            </article>

        </div>


        <!-- ADMINISTRADORES -->

        <section class="paper-card">

            <h2>
                <i class="bi bi-person-gear"></i>
                Gestión de administradores
            </h2>

            <p class="admin-section-note">
                Agrega nuevas cuentas administrativas o elimina
                administradores existentes.
            </p>

            <form id="addAdminForm" class="admin-user-row">

                <label>
                    Nombre completo
                    <input
                        class="form-control"
                        name="name"
                        placeholder="Nombre del administrador"
                        required
                    >
                </label>

                <label>
                    Correo electrónico
                    <input
                        class="form-control"
                        name="email"
                        type="email"
                        placeholder="admin@correo.com"
                        required
                    >
                </label>

                <label>
                    Contraseña
                    <input
                        class="form-control"
                        name="password"
                        type="password"
                        minlength="6"
                        placeholder="Mínimo 6 caracteres"
                        required
                    >
                </label>

                <button
                    class="scrap-button green-button"
                    type="submit"
                >
                    <i class="bi bi-person-plus"></i>
                    Agregar administrador
                </button>

            </form>

            <div id="adminList" class="mt-3"></div>

        </section>


        <!-- USUARIOS -->

        <section class="paper-card">

            <h2>
                <i class="bi bi-people-fill"></i>
                Gestión de usuarios
            </h2>

            <p class="admin-section-note">
                Modifica nombre, correo y contraseña.
                También puedes eliminar cuentas.
            </p>

            <div id="adminUsers"></div>

        </section>


        <!-- OPINIONES -->

        <section class="paper-card">

            <h2>
                <i class="bi bi-chat-heart-fill"></i>
                Moderación de opiniones
            </h2>

            <div id="adminOpinions"></div>

        </section>


        <!-- EVALUACIONES -->

        <section class="paper-card">

            <h2>
                <i class="bi bi-clipboard-data"></i>
                Últimos resultados
            </h2>

            ${
                scores.length
                ? scores.slice(-10).reverse().map(x => `
                    <p class="panel-row">
                        <strong>${panelEscape(x.user)}</strong>
                        <span>
                            ${panelEscape(x.score)} / 100 ·
                            ${panelEscape(x.date)}
                        </span>
                    </p>
                `).join('')
                : '<p>Aún no hay evaluaciones registradas.</p>'
            }

        </section>

        <button
            class="scrap-button pink-button"
            onclick="logout()"
        >
            Cerrar sesión
        </button>

    `;

    renderAdminList();
    renderUsers();
    renderOpinions();

    document.getElementById('addAdminForm')
        .addEventListener('submit', addAdmin);


/* ========================================
   PANEL DE USUARIO
======================================== */

} else {

    const scores = getList('educsex_scores')
        .filter(x => x.email ? x.email === session.email : x.user === session.name);

    const opinions = getList('educsex_opinions')
        .filter(x => x.name === session.name);

    panel.innerHTML = `

        <section class="panel-welcome">

            <div>
                <span class="little-label">PANEL DE USUARIO</span>
                <h1>¡Hola, ${panelEscape(session.name)}!</h1>
                <p>
                    Consulta tus actividades y continúa aprendiendo
                    en EduSex.
                </p>
            </div>

            <img
                class="panel-image"
                src="img/ania.jpg"
                alt="Ilustración de EduSex"
            >

        </section>


        <div class="panel-stats">

            <article>
                <strong>${scores.length}</strong>
                <span>Evaluaciones realizadas</span>
            </article>

            <article>
                <strong>${opinions.length}</strong>
                <span>Opiniones publicadas</span>
            </article>

        </div>


        <div class="panel-shortcuts">

            <a href="cuestionario.html" class="module-card module-green">
                <img src="img/wiwi.jpg" alt="Evaluación">
                <strong>Continuar aprendiendo</strong>
                <small>Resolver evaluación</small>
            </a>

            <a href="opiniones.html" class="module-card module-pink">
                <img src="img/RIALNOFAIK.jpg" alt="Opiniones">
                <strong>Compartir opinión</strong>
                <small>Participar en comunidad</small>
            </a>

        </div>


        <section class="paper-card">

            <h2>Mi historial de evaluaciones</h2>

            ${
                scores.length
                ? scores.slice().reverse().map(x => `
                    <p class="panel-row">
                        <strong>${panelEscape(x.date)}</strong>
                        <span>${panelEscape(x.score)} / 100</span>
                    </p>
                `).join('')
                : '<p>Aún no tienes resultados.</p>'
            }

        </section>


        <section class="paper-card">

            <h2>Editar mis datos</h2>

            <form id="editProfileForm" class="profile-edit-form">

                <label>
                    Nombre completo
                    <input
                        class="form-control"
                        id="editName"
                        value="${panelEscape(session.name)}"
                        required
                    >
                </label>

                <label>
                    Correo electrónico
                    <input
                        class="form-control"
                        id="editEmail"
                        type="email"
                        value="${panelEscape(session.email)}"
                        required
                    >
                </label>

                <label>
                    Nueva contraseña (opcional)
                    <input
                        class="form-control"
                        id="editPassword"
                        type="password"
                        minlength="6"
                        placeholder="Deja vacío para conservarla"
                    >
                </label>

                <button class="scrap-button green-button" type="submit">
                    Guardar cambios
                </button>

                <p id="profileEditMessage" aria-live="polite"></p>

            </form>

        </section>

        <button class="scrap-button pink-button" onclick="logout()">
            Cerrar sesión
        </button>

    `;

}


/* ========================================
   FUNCIONES DE ADMINISTRACIÓN
======================================== */


/* MOSTRAR ADMINISTRADORES */

function renderAdminList() {

    const area = document.getElementById('adminList');
    if (!area) return;

    const admins = getList('educsex_admins');

    const principal = `
        <div class="admin-user-card">
            <div>
                <strong>Administrador EduSex (Principal)</strong>
                <p>${ADMIN_DEMO_EMAIL}</p>
            </div>
            <span class="badge bg-success">Protegido</span>
        </div>
    `;

    const rows = admins.map(admin => {

        const emailArg = encodeURIComponent(admin.email);
        const current = admin.email === session.email;

        return `
            <div class="admin-user-card">

                <div>
                    <strong>${panelEscape(admin.name)}</strong>
                    <p>${panelEscape(admin.email)}</p>
                </div>

                ${
                    current
                    ? '<span class="badge bg-info text-dark">Sesión activa</span>'
                    : `
                        <button
                            class="scrap-button pink-button"
                            type="button"
                            onclick="deleteAdmin('${emailArg}')"
                        >
                            Eliminar
                        </button>
                    `
                }

            </div>
        `;

    }).join('');

    area.innerHTML = principal + (
        rows || '<p>No hay administradores adicionales.</p>'
    );
}


/* AGREGAR ADMINISTRADOR */

function addAdmin(event) {

    event.preventDefault();

    const form = event.currentTarget;

    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim().toLowerCase();
    const password = form.elements.password.value;

    if (password.length < 6) {
        return alert('La contraseña debe tener al menos 6 caracteres.');
    }

    const admins = getList('educsex_admins');
    const users = getList('educsex_users');

    const exists =
        email === ADMIN_DEMO_EMAIL ||
        email === 'admin@edusex.local' ||
        admins.some(a => a.email.toLowerCase() === email) ||
        users.some(u => u.email.toLowerCase() === email);

    if (exists) {
        return alert('Ese correo ya está registrado.');
    }

    admins.push({
        name,
        email,
        password,
        role: 'admin',
        createdAt: new Date().toISOString()
    });

    localStorage.setItem(
        'educsex_admins',
        JSON.stringify(admins)
    );

    form.reset();

    alert('Administrador agregado correctamente.');

    renderAdminList();
}


/* ELIMINAR ADMINISTRADOR */

function deleteAdmin(encodedEmail) {

    const email = decodeURIComponent(encodedEmail);

    if (email === ADMIN_DEMO_EMAIL) {
        return alert('No se puede eliminar el administrador principal.');
    }

    if (session.email === email) {
        return alert('No puedes eliminar tu propia sesión activa.');
    }

    if (!confirm(`¿Eliminar al administrador ${email}?`)) return;

    const updated = getList('educsex_admins')
        .filter(admin => admin.email !== email);

    localStorage.setItem(
        'educsex_admins',
        JSON.stringify(updated)
    );

    renderAdminList();
}


/* MOSTRAR USUARIOS */

function renderUsers() {

    const area = document.getElementById('adminUsers');
    if (!area) return;

    const users = getList('educsex_users')
        .filter(user => user.role === 'user');

    area.innerHTML = users.length
        ? users.map(user => {

            const emailArg = encodeURIComponent(user.email);

            return `
                <form
                    class="admin-user-row"
                    onsubmit="saveAdminUser(event, '${emailArg}')"
                >

                    <label>
                        Nombre
                        <input
                            class="form-control"
                            name="name"
                            value="${panelEscape(user.name)}"
                            required
                        >
                    </label>

                    <label>
                        Correo
                        <input
                            class="form-control"
                            name="email"
                            type="email"
                            value="${panelEscape(user.email)}"
                            required
                        >
                    </label>

                    <label>
                        Nueva contraseña
                        <input
                            class="form-control"
                            name="password"
                            type="password"
                            minlength="6"
                            placeholder="Opcional"
                        >
                    </label>

                    <div class="admin-user-actions">

                        <button
                            class="scrap-button green-button"
                            type="submit"
                        >
                            Guardar
                        </button>

                        <button
                            class="scrap-button pink-button"
                            type="button"
                            onclick="deleteAdminUser('${emailArg}')"
                        >
                            Eliminar
                        </button>

                    </div>

                </form>
            `;

        }).join('')
        : '<p>Aún no hay usuarios registrados.</p>';
}


/* MODIFICAR USUARIO */

function saveAdminUser(event, encodedOldEmail) {

    event.preventDefault();

    const oldEmail = decodeURIComponent(encodedOldEmail);
    const form = event.currentTarget;

    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim().toLowerCase();
    const password = form.elements.password.value;

    const users = getList('educsex_users');
    const admins = getList('educsex_admins');

    const index = users.findIndex(
        user => user.email === oldEmail && user.role === 'user'
    );

    if (index < 0) {
        return alert('No se encontró esa cuenta.');
    }

    const emailExists =
        email === ADMIN_DEMO_EMAIL ||
        email === 'admin@edusex.local' ||
        admins.some(a => a.email.toLowerCase() === email) ||
        users.some((user, i) =>
            i !== index && user.email.toLowerCase() === email
        );

    if (emailExists) {
        return alert('Ese correo ya está ocupado.');
    }

    if (password && password.length < 6) {
        return alert('La contraseña debe tener al menos 6 caracteres.');
    }

    const oldName = users[index].name;

    users[index].name = name;
    users[index].email = email;

    if (password) {
        users[index].password = password;
    }

    localStorage.setItem(
        'educsex_users',
        JSON.stringify(users)
    );

    const scores = getList('educsex_scores').map(item =>
        (item.email === oldEmail || (!item.email && item.user === oldName))
            ? { ...item, user: name, email }
            : item
    );

    localStorage.setItem(
        'educsex_scores',
        JSON.stringify(scores)
    );

    alert('Datos del usuario actualizados.');

    renderUsers();
}


/* ELIMINAR USUARIO */

function deleteAdminUser(encodedEmail) {

    const email = decodeURIComponent(encodedEmail);

    if (!confirm(
        `¿Seguro que deseas eliminar al usuario ${email}?`
    )) {
        return;
    }

    const updated = getList('educsex_users').filter(
        user => !(user.email === email && user.role === 'user')
    );

    localStorage.setItem(
        'educsex_users',
        JSON.stringify(updated)
    );

    renderUsers();

    alert('Usuario eliminado correctamente.');
}


/* MOSTRAR OPINIONES */

function renderOpinions() {

    const area = document.getElementById('adminOpinions');
    if (!area) return;

    const opinions = getList('educsex_opinions');

    area.innerHTML = opinions.length
        ? opinions.slice().reverse().map(x => `

            <div class="admin-opinion-row">

                <div>
                    <strong>${panelEscape(x.name)}</strong>
                    <p>${panelEscape(x.text)}</p>

                    ${
                        x.image
                        ? `<img src="${x.image}" alt="Imagen de opinión">`
                        : ''
                    }
                </div>

                <button
                    class="scrap-button ${x.hidden ? 'green-button' : 'pink-button'}"
                    onclick="toggleOpinion(${Number(x.id)})"
                >
                    ${x.hidden ? 'Mostrar' : 'Ocultar'}
                </button>

                <button
                    class="scrap-button blue-button"
                    onclick="deleteOpinion(${Number(x.id)})"
                >
                    Eliminar
                </button>

            </div>

        `).join('')
        : '<p>No hay opiniones publicadas.</p>';
}


/* OCULTAR O MOSTRAR OPINIÓN */

function toggleOpinion(id) {

    const items = getList('educsex_opinions');
    const item = items.find(x => x.id === id);

    if (item) item.hidden = !item.hidden;

    localStorage.setItem(
        'educsex_opinions',
        JSON.stringify(items)
    );

    location.reload();
}


/* ELIMINAR OPINIÓN */

function deleteOpinion(id) {

    if (!confirm('¿Eliminar esta opinión?')) return;

    const updated = getList('educsex_opinions')
        .filter(x => x.id !== id);

    localStorage.setItem(
        'educsex_opinions',
        JSON.stringify(updated)
    );

    location.reload();
}


/* ========================================
   EDITAR PERFIL DE USUARIO
======================================== */

const editProfileForm = document.getElementById('editProfileForm');

if (editProfileForm) {

    editProfileForm.addEventListener('submit', event => {

        event.preventDefault();

        const name = document.getElementById('editName').value.trim();

        const email = document
            .getElementById('editEmail')
            .value.trim()
            .toLowerCase();

        const password = document.getElementById('editPassword').value;

        const users = getList('educsex_users');
        const admins = getList('educsex_admins');

        const index = users.findIndex(
            user => user.email === session.email && user.role === 'user'
        );

        const message = document.getElementById('profileEditMessage');

        if (index < 0) {
            message.textContent = 'No se encontró la cuenta para actualizar.';
            return;
        }

        const emailExists =
            users.some((user, i) => i !== index && user.email === email) ||
            admins.some(a => a.email === email) ||
            email === ADMIN_DEMO_EMAIL ||
            email === 'admin@edusex.local';

        if (emailExists) {
            message.textContent = 'Ese correo ya está registrado.';
            return;
        }

        if (password && password.length < 6) {
            message.textContent = 'La contraseña debe tener al menos 6 caracteres.';
            return;
        }

        const oldName = users[index].name;

        users[index].name = name;
        users[index].email = email;

        if (password) {
            users[index].password = password;
        }

        localStorage.setItem(
            'educsex_users',
            JSON.stringify(users)
        );

        const scores = getList('educsex_scores').map(item =>
            (item.email === session.email || (!item.email && item.user === oldName))
                ? { ...item, user: name, email }
                : item
        );

        localStorage.setItem(
            'educsex_scores',
            JSON.stringify(scores)
        );

        localStorage.setItem(
            'educsex_session',
            JSON.stringify({ ...session, name, email })
        );

        message.textContent = 'Tus datos se actualizaron correctamente.';

        setTimeout(() => location.reload(), 700);

    });

}

