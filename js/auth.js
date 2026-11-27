
const ADMIN_DEMO = {
  email: 'papoepremium@gmail.com',
  password: '123456789',
  name: 'Administrador EduSex',
  role: 'admin'
};

const USERS_KEY = 'educsex_users';
const ADMINS_KEY = 'educsex_admins';
const SESSION_KEY = 'educsex_session';

const readUsers = () =>
  JSON.parse(localStorage.getItem(USERS_KEY) || '[]');

const readAdmins = () =>
  JSON.parse(localStorage.getItem(ADMINS_KEY) || '[]');

const saveUsers = users =>
  localStorage.setItem(USERS_KEY, JSON.stringify(users));

const showAuthMessage = (message, type = 'danger') => {
  const target = document.getElementById('authAlert');

  if (target) {
    target.innerHTML = `
      <div class="alert alert-${type}" role="alert">
        ${message}
      </div>
    `;
  }
};

/* INICIAR SESIÓN */
const loginForm = document.getElementById('loginForm');

if (loginForm) {

  loginForm.addEventListener('submit', event => {

    event.preventDefault();

    const email = document
      .getElementById('loginEmail')
      .value.trim()
      .toLowerCase();

    const password = document
      .getElementById('loginPassword')
      .value;

    let account = null;

    if (
      email === ADMIN_DEMO.email &&
      password === ADMIN_DEMO.password
    ) {

      account = ADMIN_DEMO;

    } else {

      account =
        readAdmins().find(admin =>
          admin.email.toLowerCase() === email &&
          admin.password === password
        ) ||
        readUsers().find(user =>
          user.email.toLowerCase() === email &&
          user.password === password &&
          user.role === 'user'
        );

    }

    if (!account) {
      showAuthMessage(
        'No se pudo iniciar sesión. Verifica tu correo y contraseña.'
      );
      return;
    }

    localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({
        name: account.name,
        email: account.email,
        role: account.role
      })
    );

    window.location.href = 'panel.html';

  });

}

/* REGISTRO PÚBLICO */
const registerForm = document.getElementById('registerForm');

if (registerForm) {

  registerForm.addEventListener('submit', event => {

    event.preventDefault();

    const name = document.getElementById('regName').value.trim();

    const email = document
      .getElementById('regEmail')
      .value.trim()
      .toLowerCase();

    const password = document.getElementById('regPassword').value;

    if (password.length < 6) {
      return showAuthMessage(
        'La contraseña debe tener al menos 6 caracteres.'
      );
    }

    const alreadyExists =
      email === ADMIN_DEMO.email ||
      readUsers().some(user =>
        user.email.toLowerCase() === email
      ) ||
      readAdmins().some(admin =>
        admin.email.toLowerCase() === email
      );

    if (alreadyExists) {
      return showAuthMessage('Ese correo ya está registrado.');
    }

    const users = readUsers();

    users.push({
      name,
      email,
      password,
      role: 'user',
      createdAt: new Date().toISOString()
    });

    saveUsers(users);

    registerForm.reset();

    showAuthMessage(
      'Cuenta creada. Ya puedes iniciar sesión; el sistema reconocerá tu perfil automáticamente.',
      'success'
    );

  });

}
