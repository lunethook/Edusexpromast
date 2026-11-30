const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');

function showAuthMessage(message, type = 'danger') {
    let target = document.getElementById('authAlert');
    if (!target) {
        target = document.createElement('div');
        target.id = 'authAlert';
        const form = loginForm || registerForm;
        if (form) form.parentElement.prepend(target);
    }
    if (target) target.innerHTML = `<div class="alert alert-${type}" role="alert">${message}</div>`;
}

if (loginForm) {
    loginForm.addEventListener('submit', async event => {
        event.preventDefault();
        const button = loginForm.querySelector('button[type="submit"]');
        button.disabled = true;
        button.textContent = 'Ingresando...';
        const email = document.getElementById('loginEmail').value.trim().toLowerCase();
        const password = document.getElementById('loginPassword').value;
        try {
            const { error } = await window.supabaseClient.auth.signInWithPassword({ email, password });
            if (error) throw error;
            window.location.href = 'panel.html';
        } catch (error) {
            showAuthMessage(error.message === 'Invalid login credentials'
                ? 'Correo o contraseña incorrectos.'
                : `No se pudo iniciar sesión: ${error.message}`);
            button.disabled = false;
            button.textContent = 'Entrar a mi panel ♡';
        }
    });
}

if (registerForm) {
    registerForm.addEventListener('submit', async event => {
        event.preventDefault();
        const button = registerForm.querySelector('button[type="submit"]');
        button.disabled = true;
        button.textContent = 'Creando cuenta...';
        const name = document.getElementById('regName').value.trim();
        const email = document.getElementById('regEmail').value.trim().toLowerCase();
        const password = document.getElementById('regPassword').value;
        if (password.length < 6) {
            showAuthMessage('La contraseña debe tener al menos 6 caracteres.');
            button.disabled = false;
            button.textContent = 'Registrarme ♡';
            return;
        }
        try {
            const { data, error } = await window.supabaseClient.auth.signUp({
                email,
                password,
                options: { data: { nombre: name } }
            });
            if (error) throw error;
            registerForm.reset();
            if (data.session) {
                showAuthMessage('Cuenta creada correctamente. Ya puedes entrar a tu panel.', 'success');
            } else {
                showAuthMessage('Cuenta creada. Revisa tu correo para confirmar el registro y después inicia sesión.', 'success');
            }
        } catch (error) {
            showAuthMessage(`No se pudo crear la cuenta: ${error.message}`);
        } finally {
            button.disabled = false;
            button.textContent = 'Registrarme ♡';
        }
    });
}
