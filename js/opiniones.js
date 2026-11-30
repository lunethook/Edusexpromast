
const opinionForm = document.getElementById('opinionForm');
const opinionImage = document.getElementById('opinionImage');
const opinionPreview = document.getElementById('opinionPreview');
const opinionName = document.getElementById('opinionName');
const opinionMessage = document.getElementById('opinionMessage');
const opinionList = document.getElementById('opinionsList');
const opinionCount = document.getElementById('opinionsCount');
const loginNotice = document.getElementById('opinionLoginNotice');
const publishButton = document.getElementById('publishOpinionButton');

let currentUser = null;
let selectedImage = null;

function escapeOpinion(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[char]));
}

// INICIAR LA PÁGINA
async function iniciarOpiniones() {
    try {
        if (!window.supabaseClient) {
            throw new Error('No se pudo conectar con Supabase.');
        }

        const { data, error } = await window.supabaseClient.auth.getUser();

        if (error) throw error;

        currentUser = data.user;

        if (currentUser) {
            await prepararFormulario();
        } else {
            opinionForm.hidden = true;
            loginNotice.hidden = false;
        }

        await cargarOpiniones();

    } catch (error) {
        console.error(error);
        mostrarMensaje(`Error al iniciar: ${error.message}`, true);
    }
}

// PREPARAR FORMULARIO PARA EL USUARIO ACTUAL
async function prepararFormulario() {
    loginNotice.hidden = true;
    opinionForm.hidden = false;

    let nombre = currentUser.user_metadata?.nombre || '';

    const { data: perfil } = await window.supabaseClient
        .from('perfiles')
        .select('nombre')
        .eq('id', currentUser.id)
        .maybeSingle();

    if (perfil?.nombre) {
        nombre = perfil.nombre;
    }

    opinionName.value = nombre || currentUser.email || 'Usuario EduSex';
    opinionName.readOnly = true;
}

// MOSTRAR MENSAJES
function mostrarMensaje(message, error = false) {
    if (!opinionMessage) return;

    opinionMessage.textContent = message;
    opinionMessage.style.color = error ? '#b42318' : '#287a50';
}

// PREVISUALIZAR IMAGEN
opinionImage.addEventListener('change', () => {
    selectedImage = null;
    opinionPreview.innerHTML = '';

    const file = opinionImage.files?.[0];
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

    if (!allowedTypes.includes(file.type)) {
        alert('Selecciona una imagen JPG, PNG o WEBP.');
        opinionImage.value = '';
        return;
    }

    if (file.size > 1.5 * 1024 * 1024) {
        alert('La imagen no debe superar 1.5 MB.');
        opinionImage.value = '';
        return;
    }

    selectedImage = file;

    const previewURL = URL.createObjectURL(file);

    opinionPreview.innerHTML = `
        <img
            src="${previewURL}"
            alt="Vista previa de la imagen"
            style="max-width:100%;max-height:250px;border-radius:15px;object-fit:contain;"
        >
    `;
});

// CARGAR OPINIONES DESDE SUPABASE
async function cargarOpiniones() {
    opinionList.innerHTML = '<p>Cargando publicaciones...</p>';

    const { data, error } = await window.supabaseClient
        .from('opiniones')
        .select('id,user_id,nombre,tema,contenido,imagen_url,oculta,created_at')
        .eq('oculta', false)
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error al cargar opiniones:', error);
        opinionList.innerHTML = `
            <div class="opinion-empty">
                <h3>No se pudieron cargar las opiniones</h3>
                <p>${escapeOpinion(error.message)}</p>
            </div>
        `;
        opinionCount.textContent = '0 publicaciones';
        return;
    }

    const opinions = data || [];

    opinionCount.textContent =
        `${opinions.length} publicación${opinions.length === 1 ? '' : 'es'}`;

    if (!opinions.length) {
        opinionList.innerHTML = `
            <div class="opinion-empty">
                <i class="bi bi-chat-square-heart"></i>
                <h3>Aún no hay opiniones</h3>
                <p>Sé la primera persona en compartir una publicación.</p>
            </div>
        `;
        return;
    }

    opinionList.innerHTML = opinions.map(item => {
        const fecha = item.created_at
            ? new Date(item.created_at).toLocaleDateString('es-MX')
            : '';

        const imagen = item.imagen_url
            ? `<img class="opinion-post-image"
                    src="${escapeOpinion(item.imagen_url)}"
                    alt="Imagen compartida por la comunidad"
                    loading="lazy">`
            : '';

        return `
            <article class="opinion-post">
                <div class="opinion-post-top">
                    <span class="opinion-avatar">
                        ${escapeOpinion((item.nombre || '?').slice(0, 1).toUpperCase())}
                    </span>
                    <div>
                        <strong>${escapeOpinion(item.nombre)}</strong>
                        <small>${escapeOpinion(item.tema)} · ${escapeOpinion(fecha)}</small>
                    </div>
                </div>

                <p>${escapeOpinion(item.contenido).replace(/\n/g, '<br>')}</p>

                ${imagen}
            </article>
        `;
    }).join('');
}

// SUBIR IMAGEN A SUPABASE STORAGE
async function subirImagen(file) {
    if (!file) return null;

    const extension = file.type === 'image/png'
        ? 'png'
        : file.type === 'image/webp' ? 'webp' : 'jpg';

    const path = `${currentUser.id}/${crypto.randomUUID()}.${extension}`;

    const { error } = await window.supabaseClient.storage
        .from('opiniones-imagenes')
        .upload(path, file, {
            contentType: file.type,
            upsert: false
        });

    if (error) throw error;

    const { data } = window.supabaseClient.storage
        .from('opiniones-imagenes')
        .getPublicUrl(path);

    return {
        url: data.publicUrl,
        path
    };
}

// PUBLICAR OPINIÓN
opinionForm.addEventListener('submit', async event => {
    event.preventDefault();

    if (!currentUser) {
        mostrarMensaje('Inicia sesión para publicar.', true);
        return;
    }

    const tema = document.getElementById('opinionTopic').value;
    const contenido = document.getElementById('opinionText').value.trim();
    const nombre = opinionName.value.trim();

    if (!contenido || !nombre) {
        mostrarMensaje('Completa tu nombre y tu opinión.', true);
        return;
    }

    if (contenido.length > 500) {
        mostrarMensaje('Tu opinión supera los 500 caracteres.', true);
        return;
    }

    publishButton.disabled = true;
    publishButton.textContent = 'Publicando...';

    let uploadedImage = null;

    try {
        // Comprobar que la sesión siga vigente.
        const { data: sessionData, error: sessionError } =
            await window.supabaseClient.auth.getUser();

        if (sessionError || !sessionData.user ||
            sessionData.user.id !== currentUser.id) {
            throw new Error('Tu sesión terminó. Inicia sesión nuevamente.');
        }

        if (selectedImage) {
            uploadedImage = await subirImagen(selectedImage);
        }

        const { error } = await window.supabaseClient
            .from('opiniones')
            .insert({
                user_id: currentUser.id,
                nombre,
                tema,
                contenido,
                imagen_url: uploadedImage?.url || null,
                oculta: false
            });

        if (error) throw error;

        opinionForm.reset();
        opinionPreview.innerHTML = '';
        selectedImage = null;

        opinionName.value = nombre;

        mostrarMensaje('¡Tu opinión se publicó correctamente!');

        await cargarOpiniones();

    } catch (error) {
        console.error('Error al publicar:', error);

        // Si falló el registro, eliminar la imagen que se alcanzó a subir.
        if (uploadedImage?.path) {
            await window.supabaseClient.storage
                .from('opiniones-imagenes')
                .remove([uploadedImage.path]);
        }

        mostrarMensaje(`No se pudo publicar: ${error.message}`, true);

    } finally {
        publishButton.disabled = false;
        publishButton.textContent = 'Publicar opinión';
    }
});

// INICIAR
iniciarOpiniones();
