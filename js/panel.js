
const panel = document.getElementById('panelContent');

function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[char]));
}

async function cerrarSesion() {
    const { error } = await window.supabaseClient.auth.signOut();
    if (error) alert(`No se pudo cerrar sesión: ${error.message}`);
    else window.location.href = 'registrar.html';
}

async function cargarPanel() {
    const { data: userData, error: userError } = await window.supabaseClient.auth.getUser();

    if (userError || !userData.user) {
        panel.innerHTML = `<article class="paper-card text-center"><h2>Necesitas iniciar sesión</h2><p>Entra a tu cuenta para ver tu panel personal.</p><a class="scrap-button pink-button" href="registrar.html">Ir al acceso</a></article>`;
        return;
    }

    const user = userData.user;
    window.currentAdminUserId = user.id;
    const nombre = user.user_metadata?.nombre || user.email;

    // Consultar el rol real guardado en Supabase.
    const { data: roleData, error: roleError } = await window.supabaseClient
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .maybeSingle();

    if (roleError) {
        console.error('No se pudo consultar el rol:', roleError.message);
        panel.innerHTML = `<article class="paper-card"><h2>No se pudo verificar tu tipo de cuenta</h2><p>${escapeHTML(roleError.message)}</p></article>`;
        return;
    }

    const esAdmin = roleData?.role === 'admin';
    const tipoPanel = esAdmin ? 'PANEL DE ADMINISTRACIÓN' : 'PANEL DE USUARIO';

    const { data: perfil, error: perfilError } = await window.supabaseClient
        .from('perfiles')
        .select('nombre, foto_url')
        .eq('id', user.id)
        .maybeSingle();

    if (perfilError) console.error('No se pudo cargar el perfil:', perfilError.message);

    let foto = perfil?.foto_url || '';

    const avatar = foto
        ? `<img id="profilePhoto" src="${escapeHTML(foto)}" alt="Foto de perfil">`
        : `<div id="profilePhotoPlaceholder" class="profile-photo-placeholder">♡</div>`;

    panel.innerHTML = `
        <style>
            .profile-card{display:flex;align-items:center;gap:24px;flex-wrap:wrap;padding:24px;background:#fff8f5;border:2px solid #ead5c7;border-radius:22px;margin:20px 0}
            .profile-photo-wrap{width:142px;height:142px;border-radius:50%;overflow:hidden;border:5px solid #f3b7ce;background:#fff;display:grid;place-items:center;flex-shrink:0}
            .profile-photo-wrap img{width:100%;height:100%;object-fit:cover}
            .profile-photo-placeholder{font-size:65px;color:#e88eae}
            .profile-details{flex:1;min-width:220px}
            .profile-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}
            #photoMessage{margin-top:10px;font-weight:700}
        </style>

        <section class="profile-card">
            <div class="profile-photo-wrap">${avatar}</div>
            <div class="profile-details">
                <span class="little-label">MI PERFIL EDUSEX</span>
                <h1>¡Hola, ${escapeHTML(perfil?.nombre || nombre)}!</h1>
                <p>${escapeHTML(user.email)}</p>
                <div class="profile-actions">
                    <label for="profilePhotoInput" class="scrap-button pink-button" style="cursor:pointer">Elegir fotografía</label>
                    <button id="removePhotoButton" class="scrap-button blue-button" type="button" ${foto ? '' : 'disabled'}>Quitar foto</button>
                    <input id="profilePhotoInput" type="file" accept="image/png,image/jpeg,image/webp" hidden>
                </div>
                <p id="photoMessage" aria-live="polite">Elige una imagen JPG, PNG o WEBP de máximo 3 MB.</p>
            </div>
        </section>

        <section class="panel-welcome">
            <div>
                <span class="little-label">${tipoPanel}</span>
                <h2>${esAdmin ? '¡Bienvenida, administradora!' : 'Tu espacio personal'}</h2>
                <p>${esAdmin ? 'Tu cuenta tiene permisos de administración en EduSex.' : 'Consulta tus actividades y continúa aprendiendo en EduSex.'}</p>
            </div>
            <img class="panel-image" src="img/ania.jpg" alt="Ilustración de EduSex">
        </section>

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
            <h2>Mi cuenta</h2>
            <p>Tipo de cuenta: <strong>${esAdmin ? 'Administradora' : 'Usuario'}</strong>.</p>
            <p>Tu cuenta está vinculada a Supabase. Tu fotografía se guardará en tu perfil y aparecerá cuando vuelvas a iniciar sesión.</p>
        </section>

        ${esAdmin ? `
        <section class="paper-card admin-cms">
            <span class="little-label">♡ ADMINISTRACIÓN DE CUENTAS ♡</span>
            <h2>Usuarios y permisos</h2>
            <p>Administra las cuentas registradas en EduSex: crea usuarios, actualiza sus datos, cambia sus roles o elimina cuentas.</p>

            <div id="adminNotice" role="status" class="admin-notice" aria-live="polite"></div>

            <h3>Crear cuenta</h3>
            <form id="createUserForm" class="admin-form">
                <label>Nombre
                    <input name="name" class="form-control" required maxlength="120">
                </label>

                <label>Correo
                    <input name="email" class="form-control" type="email" required>
                </label>

                <label>Contraseña temporal
                    <input name="password" class="form-control" type="password" minlength="8" required autocomplete="new-password">
                </label>

                <label>Rol
                    <select name="role" class="form-select">
                        <option value="user">Usuario</option>
                        <option value="admin">Administrador</option>
                    </select>
                </label>

                <div class="admin-form-actions">
                    <button class="scrap-button green-button" type="submit">Crear cuenta</button>
                </div>
            </form>

            <div class="admin-users-heading">
                <h3>Usuarios registrados</h3>
                <button id="refreshUsersButton" class="scrap-button blue-button" type="button">Actualizar lista</button>
            </div>

            <div id="adminUserList">Cargando usuarios...</div>
        </section>
        ` : ''}

        <button id="logoutButton" class="scrap-button pink-button" type="button">Cerrar sesión</button>
    `;

    if (esAdmin) inicializarAdministracion(user);

    // FOTO DE PERFIL
    const input = document.getElementById('profilePhotoInput');
    const message = document.getElementById('photoMessage');

    input.addEventListener('change', async () => {
        const file = input.files?.[0];
        if (!file) return;

        const allowed = ['image/jpeg', 'image/png', 'image/webp'];

        if (!allowed.includes(file.type)) {
            message.textContent = 'Formato no válido. Usa JPG, PNG o WEBP.';
            return;
        }

        if (file.size > 3 * 1024 * 1024) {
            message.textContent = 'La fotografía supera los 3 MB.';
            return;
        }

        message.textContent = 'Subiendo fotografía...';

        const extension = file.type === 'image/png'
            ? 'png'
            : file.type === 'image/webp' ? 'webp' : 'jpg';

        const path = `${user.id}/perfil.${extension}`;

        const { error: uploadError } = await window.supabaseClient.storage
            .from('fotos-perfil')
            .upload(path, file, {
                upsert: true,
                contentType: file.type
            });

        if (uploadError) {
            message.textContent = `No se pudo subir la foto: ${uploadError.message}`;
            return;
        }

        const { data: publicData } = window.supabaseClient.storage
            .from('fotos-perfil')
            .getPublicUrl(path);

        const fotoUrl = `${publicData.publicUrl}?v=${Date.now()}`;

        const { error: updateError } = await window.supabaseClient
            .from('perfiles')
            .update({ foto_url: fotoUrl })
            .eq('id', user.id);

        if (updateError) {
            message.textContent = `La foto se subió, pero no se pudo guardar en el perfil: ${updateError.message}`;
            return;
        }

        document.querySelector('.profile-photo-wrap').innerHTML =
            `<img id="profilePhoto" src="${escapeHTML(fotoUrl)}" alt="Foto de perfil">`;

        document.getElementById('removePhotoButton').disabled = false;
        foto = fotoUrl;
        message.textContent = '¡Fotografía guardada correctamente!';
        input.value = '';
    });

    document.getElementById('removePhotoButton').addEventListener('click', async () => {
        if (!foto) return;

        message.textContent = 'Quitando fotografía...';

        const { error: removeError } = await window.supabaseClient.storage
            .from('fotos-perfil')
            .remove([
                `${user.id}/perfil.jpg`,
                `${user.id}/perfil.png`,
                `${user.id}/perfil.webp`
            ]);

        if (removeError) {
            message.textContent = `No se pudo quitar la foto: ${removeError.message}`;
            return;
        }

        const { error: updateError } = await window.supabaseClient
            .from('perfiles')
            .update({ foto_url: null })
            .eq('id', user.id);

        if (updateError) {
            message.textContent = `No se pudo actualizar el perfil: ${updateError.message}`;
            return;
        }

        document.querySelector('.profile-photo-wrap').innerHTML =
            '<div class="profile-photo-placeholder">♡</div>';

        document.getElementById('removePhotoButton').disabled = true;
        foto = '';
        message.textContent = 'Fotografía eliminada.';
    });

    document.getElementById('logoutButton').addEventListener('click', cerrarSesion);
}

/* ADMINISTRACIÓN EDUSEX: SOLO USUARIOS Y ADMINISTRADORES */

function adminNotice(message, error = false) {
    const el = document.getElementById('adminNotice');

    if (el) {
        el.textContent = message;
        el.className = `admin-notice ${error ? 'is-error' : 'is-ok'}`;
    }
}

async function adminRequest(action, payload = {}) {
    const { data: sessionData } = await window.supabaseClient.auth.getSession();
    const token = sessionData.session?.access_token;

    if (!token) {
        throw new Error('La sesión expiró. Inicia sesión de nuevo.');
    }

    const { data, error } = await window.supabaseClient.functions.invoke(
        'admin-users',
        {
            body: { action, ...payload },
            headers: { Authorization: `Bearer ${token}` }
        }
    );

    if (error) throw error;
    if (data?.error) throw new Error(data.error);

    return data;
}

function inicializarAdministracion(currentUser) {
    const style = document.createElement('style');

    style.textContent = `
        .admin-cms{margin-top:26px}
        .admin-form,.admin-form-actions{display:flex;gap:12px;flex-wrap:wrap;margin:14px 0 22px}
        .admin-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));padding:18px;background:#fff9f4;border:2px solid #ead5c7;border-radius:18px}
        .admin-form label{font-weight:800;color:#754b43}
        .admin-form label input,.admin-form label select{margin-top:5px}
        .admin-notice{margin:10px 0;font-weight:800}
        .admin-notice.is-error{color:#b42318}
        .admin-notice.is-ok{color:#287a50}
        .admin-item{padding:14px;margin:10px 0;background:#fffaf2;border:2px solid #ead5c7;border-radius:16px;display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap}
        .admin-item p{margin:4px 0;overflow-wrap:anywhere}
        .admin-item-actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
        .admin-account-item{display:block}
        .admin-account-fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;width:100%;margin-bottom:12px}
        .admin-account-fields label{font-weight:800;color:#754b43}
        .admin-account-fields input,.admin-account-fields select{margin-top:5px}
        .admin-account-id{grid-column:1/-1;overflow-wrap:anywhere;color:#806b67}
        .admin-users-heading{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
        .admin-cms h3{margin-top:18px;color:#754b43}
        @media(max-width:600px){.admin-form{grid-template-columns:1fr}}
    `;

    document.head.appendChild(style);

    document.getElementById('createUserForm')
        ?.addEventListener('submit', crearUsuarioAdmin);

    document.getElementById('refreshUsersButton')
        ?.addEventListener('click', cargarUsuariosAdmin);

    cargarUsuariosAdmin();
}

// CARGAR USUARIOS
async function cargarUsuariosAdmin() {
    const list = document.getElementById('adminUserList');
    if (!list) return;

    list.textContent = 'Cargando usuarios...';

    try {
        const result = await adminRequest('list');
        const users = result.users || [];

        list.innerHTML = users.map(u => {
            const role = u.role === 'admin' ? 'admin' : 'user';

            return `
                <article class="admin-item admin-account-item">
                    <div class="admin-account-fields">
                        <label>Nombre
                            <input class="form-control"
                                data-account-name="${escapeHTML(u.id)}"
                                value="${escapeHTML(u.name || '')}" required>
                        </label>

                        <label>Correo
                            <input class="form-control"
                                data-account-email="${escapeHTML(u.id)}"
                                type="email"
                                value="${escapeHTML(u.email || '')}" required>
                        </label>

                        <label>Nueva contraseña
                            <small>(déjala vacía para conservarla)</small>
                            <input class="form-control"
                                data-account-password="${escapeHTML(u.id)}"
                                type="password"
                                minlength="8"
                                placeholder="Mínimo 8 caracteres">
                        </label>

                        <label>Rol
                            <select class="form-select" data-role-user="${escapeHTML(u.id)}">
                                <option value="user" ${role === 'user' ? 'selected' : ''}>Usuario</option>
                                <option value="admin" ${role === 'admin' ? 'selected' : ''}>Administrador</option>
                            </select>
                        </label>

                        <small class="admin-account-id">ID: ${escapeHTML(u.id)}</small>
                    </div>

                    <div class="admin-item-actions">
                        <button class="scrap-button blue-button"
                            data-update-user="${escapeHTML(u.id)}"
                            type="button">Guardar cambios</button>

                        <button class="scrap-button pink-button"
                            data-delete-user="${escapeHTML(u.id)}"
                            type="button">Eliminar cuenta</button>
                    </div>
                </article>
            `;
        }).join('') || '<p>No hay usuarios registrados.</p>';

        // GUARDAR CAMBIOS
        list.querySelectorAll('[data-update-user]').forEach(btn => {
            btn.addEventListener('click', async () => {
                const id = btn.dataset.updateUser;

                const name = list.querySelector(`[data-account-name="${id}"]`).value.trim();
                const email = list.querySelector(`[data-account-email="${id}"]`).value.trim();
                const password = list.querySelector(`[data-account-password="${id}"]`).value;
                const role = list.querySelector(`[data-role-user="${id}"]`).value;

                if (!name || !email) {
                    adminNotice('Nombre y correo son obligatorios.', true);
                    return;
                }

                if (password && password.length < 8) {
                    adminNotice('La nueva contraseña debe tener al menos 8 caracteres.', true);
                    return;
                }

                if (!['user', 'admin'].includes(role)) {
                    adminNotice('Rol no válido.', true);
                    return;
                }

                btn.disabled = true;
                btn.textContent = 'Guardando...';

                try {
                    await adminRequest('update', {
                        user_id: id,
                        name,
                        email,
                        password,
                        role
                    });

                    adminNotice('Cuenta y permisos actualizados correctamente.');
                    await cargarUsuariosAdmin();

                } catch (e) {
                    adminNotice(e.message, true);
                    btn.disabled = false;
                    btn.textContent = 'Guardar cambios';
                }
            });
        });

        // ELIMINAR CUENTAS
        list.querySelectorAll('[data-delete-user]').forEach(btn => {
            btn.addEventListener('click', async () => {
                const id = btn.dataset.deleteUser;

                if (id === currentUserId()) {
                    adminNotice('No puedes eliminar tu propia cuenta administradora.', true);
                    return;
                }

                if (!confirm('¿Eliminar definitivamente esta cuenta? Esta acción no se puede deshacer.')) {
                    return;
                }

                try {
                    await adminRequest('delete', { user_id: id });
                    adminNotice('Cuenta eliminada correctamente.');
                    await cargarUsuariosAdmin();

                } catch (e) {
                    adminNotice(e.message, true);
                }
            });
        });

    } catch (error) {
        list.textContent = `No se pudo cargar la lista: ${error.message}. Revisa que desplegaste la función admin-users.`;
    }
}

function currentUserId() {
    return window.currentAdminUserId || '';
}

// CREAR CUENTAS
async function crearUsuarioAdmin(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());

    if (!['user', 'admin'].includes(data.role)) {
        adminNotice('Rol no válido.', true);
        return;
    }

    try {
        await adminRequest('create', {
            name: data.name,
            email: data.email,
            password: data.password,
            role: data.role
        });

        form.reset();
        adminNotice('Cuenta creada correctamente.');
        await cargarUsuariosAdmin();

    } catch (error) {
        adminNotice(error.message, true);
    }
}

cargarPanel().catch(error => {
    console.error(error);

    panel.innerHTML = `
        <article class="paper-card">
            <h2>No se pudo cargar tu panel</h2>
            <p>${escapeHTML(error.message)}</p>
        </article>
    `;
});
