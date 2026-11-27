document.querySelectorAll('.currentYear').forEach(el => {
    el.textContent = new Date().getFullYear();
});

// 2. BASE DE DATOS INICIAL EN LOCALSTORAGE
const DEFAULT_MYTHS = [
    {
        id: 1,
        statement: "“En la primera relación sexual no hay riesgo de embarazo.”",
        type: "MITO",
        explanation: "FALSO. Desde la primera relación sexual sin protección existe posibilidad de embarazo e Infecciones de Transmisión Sexual (ITS) si hay ovulación."
    },
    {
        id: 2,
        statement: "“En el IMSS Bienestar de Villa Victoria los adolescentes tienen derecho a orientación y métodos gratuitos sin ir acompañados.”",
        type: "REALIDAD",
        explanation: "VERDADERO. La Norma Oficial Mexicana NOM-047-SSA2-2015 garantiza confidencialidad y acceso gratuito a consejería y métodos anticonceptivos."
    },
    {
        id: 3,
        statement: "“El doble lavado o saltar después de tener relaciones evita un embarazo.”",
        type: "MITO",
        explanation: "FALSO. Ninguna práctica casera evita el embarazo. Solo los métodos anticonceptivos avalados médicamente (condón, implante, DIU, pastillas) son efectivos."
    },
    {
        id: 4,
        statement: "“El condón masculino y femenino son los únicos métodos que protegen contra embarazos e ITS al mismo tiempo.”",
        type: "REALIDAD",
        explanation: "VERDADERO. Los métodos hormonales previenen embarazos, pero únicamente el condón funciona como barrera contra ITS como VIH, VPH o sífilis."
    }
];

if (!localStorage.getItem('educsex_myths')) {
    localStorage.setItem('educsex_myths', JSON.stringify(DEFAULT_MYTHS));
}

// 3. CONTROL DE SESIÓN (ESTUDIANTE / ADMINISTRADOR)
function getCurrentUser() {
    return JSON.parse(localStorage.getItem('educsex_session') || 'null');
}

function updateNavbarAuth() {
    const user = getCurrentUser();
    const navLink = document.getElementById('navAuthLink');
    const homeStatus = document.getElementById('homeUserStatus');
    if (navLink && user) {
        navLink.href = 'panel.html';
        navLink.innerHTML = `<i class="bi bi-person-check-fill"></i> Panel (${user.role === 'admin' ? 'Administrador' : 'Usuario'})`;
    }
    if (homeStatus && user) {
        homeStatus.innerHTML = `Sesión activa como <strong>${user.name}</strong>. Tu perfil es <strong>${user.role === 'admin' ? 'Administrador' : 'Usuario'}</strong>.`;
        const homeBtn = document.getElementById('homeLoginBtn');
        if (homeBtn) { homeBtn.href = 'panel.html'; homeBtn.textContent = 'Abrir mi panel'; }
    }
}
updateNavbarAuth();

// 4. RENDERIZAR MITOS Y REALIDADES (paginas/mitos.html)
function renderMyths(filter = 'TODOS') {
    const container = document.getElementById('mythsContainer');
    if (!container) return;
    const myths = JSON.parse(localStorage.getItem('educsex_myths') || '[]');
    const visible = myths.filter(m => filter === 'TODOS' || m.type === filter);
    const images = ['img/sesuachis.jpg', 'img/ims.jpg', 'img/2lavado.jpg', 'img/its.jpg'];
    const icons = ['bi-question-circle', 'bi-shield-check', 'bi-heart-pulse', 'bi-chat-heart'];
    document.getElementById('mythsCounter').textContent = visible.length;
    container.innerHTML = visible.map((m, index) => `
        <article class="myth-flip-card ${m.type === 'MITO' ? 'myth-side' : 'reality-side'}" tabindex="0" role="button" aria-label="Revelar respuesta: ${m.type}" onclick="this.classList.toggle('revealed')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.classList.toggle('revealed')}">
            <div class="myth-card-inner">
                <div class="myth-card-front">
                    <img src="${images[index % images.length]}" alt="Ilustración educativa" loading="lazy">
                    <span class="myth-type-label">${m.type === 'MITO' ? 'CREENCIA POPULAR' : 'INFORMACIÓN CORRECTA'}</span>
                    <h3>${m.statement}</h3>
                    <span class="myth-reveal-hint"><i class="bi bi-arrow-repeat"></i> Toca para descubrir</span>
                </div>
                <div class="myth-card-back">
                    <i class="bi ${icons[index % icons.length]}"></i>
                    <strong>${m.type === 'MITO' ? 'Esto es un mito' : 'Esto es una realidad'}</strong>
                    <p>${m.explanation}</p>
                    <small>Toca para volver</small>
                </div>
            </div>
        </article>`).join('');
}
renderMyths();
document.querySelectorAll('.myth-filter').forEach(button => button.addEventListener('click', () => {
    document.querySelectorAll('.myth-filter').forEach(item => item.classList.remove('active'));
    button.classList.add('active');
    renderMyths(button.dataset.filter);
}));

// 5. CHATBOOT ANÓNIMO Reigen-El psíquico más grande del siglo XXI (paginas/chat.html)
function sendChatMessage(customText = null) {
    const input = document.getElementById('chatInput');
    const box = document.getElementById('chatBox');
    if (!box) return;

    const text = (customText || input.value).trim();
    if (!text) return;

    box.innerHTML += `<div class="chat-msg chat-user">${text}</div>`;
    if (input) input.value = '';

    const q = text.toLowerCase();
    let reply = "Gracias por escribirme de forma anónima 💜. Puedo orientarte sobre <strong>métodos anticonceptivos</strong>, <strong>centros de salud en Villa Victoria</strong>, <strong>derechos NOM-047</strong> o <strong>líneas de apoyo</strong>. ¿Sobre cuál tema te gustaría saber?";

    if (q.includes('metodo') || q.includes('condon') || q.includes('anticonceptivo') || q.includes('implante')) {
        reply = "🩺 <strong>Métodos gratuitos en IMSS Bienestar Villa Victoria:</strong><br>• <strong>Condón externo e interno:</strong> Protege contra embarazos e ITS.<br>• <strong>Implante subdérmico y DIU:</strong> Larga duración (3 a 5 años).<br>• <strong>Pastillas e inyecciones:</strong> Uso mensual o diario.<br>Puedes solicitarlos gratis en Servicios Amigables.";
    } else if (q.includes('donde') || q.includes('clinica') || q.includes('villa victoria') || q.includes('hospital') || q.includes('centro')) {
        reply = "📍 <strong>Atención gratuita en Villa Victoria, EDOMEX:</strong><br>1. <strong>Hospital Municipal Villa Victoria (IMSS Bienestar):</strong> Carr. Toluca–Zitácuaro Km 45.<br>2. <strong>Centro de Salud Urbano Villa Victoria:</strong> Cabecera Municipal (Módulo Servicios Amigables).<br>3. <strong>Centro de Salud San Agustín Altamirano.</strong>";
    } else if (q.includes('derecho') || q.includes('papa') || q.includes('mama') || q.includes('permiso') || q.includes('menor')) {
        reply = "⚖️ <strong>Tus Derechos (NOM-047-SSA2-2015):</strong><br>Si tienes entre 10 y 19 años, tienes derecho a recibir información, consejería y métodos anticonceptivos <strong>de forma confidencial y gratuita</strong> sin necesidad de ir acompañado por adultos.";
    } else if (q.includes('embarazo') || q.includes('prueba') || q.includes('retraso') || q.includes('ayuda') || q.includes('miedo')) {
        reply = "🤍 Respira, no estás sol@. Si sospechas de un embarazo o necesitas apoyo emocional:<br>• Acude al módulo <strong>Servicios Amigables</strong> de Villa Victoria para una prueba gratuita y confidencial.<br>• Llama sin costo a la <strong>Línea Materna / Juvenil: 800 628 3762</strong> (24 horas).";
    }

    setTimeout(() => {
        box.innerHTML += `<div class="chat-msg chat-bot">🐱 <strong>Reigen-El psíquico más grande del siglo XXI:</strong><br>${reply}</div>`;
        box.scrollTop = box.scrollHeight;
    }, 350);
}


// MÚSICA EXCLUSIVA DE LA CATEGORÍA «OTROS»
function playOtrosMusic() {
    const audio = document.getElementById('otrosMusic');
    const status = document.getElementById('otrosMusicStatus');
    const fallback = document.getElementById('otrosMusicFallback');

    if (!audio) return;

    audio.volume = 0.28;

    const playback = audio.play();

    if (playback && typeof playback.then === 'function') {
        playback.then(() => {
            if (status) status.firstChild.textContent = '♫ Reproduciendo música promaste number uan';
            if (fallback) fallback.style.display = 'none';
        }).catch(() => {
            if (status) status.firstChild.textContent = 'El navegador bloqueó la reproducción automática.';
            if (fallback) fallback.style.display = 'inline-block';
        });
    }
}

function stopOtrosMusic() {
    const audio = document.getElementById('otrosMusic');
    const status = document.getElementById('otrosMusicStatus');
    const fallback = document.getElementById('otrosMusicFallback');

    if (!audio) return;

    audio.pause();
    audio.currentTime = 0;

    if (status) status.firstChild.textContent = '⡞⡞⠳⣄⣀⣠⠞⢷ ֹ۪';
    if (fallback) fallback.style.display = 'none';
}

// 6. ACTIVIDAD RÁPIDA DE MITOS
const MYTH_CHALLENGE = [
  { q: '¿El condón ayuda a reducir el riesgo de ITS?', options: ['Sí', 'No'], answer: 0, note: 'El uso correcto del condón reduce el riesgo de muchas ITS y también ayuda a prevenir embarazos.' },
  { q: '¿Un lavado vaginal después de tener relaciones evita un embarazo?', options: ['Sí', 'No'], answer: 1, note: 'Los lavados vaginales no previenen embarazos ni ITS.' },
  { q: '¿Se puede pedir orientación sobre salud sexual en servicios de salud?', options: ['Sí', 'No'], answer: 0, note: 'Los servicios de salud pueden ofrecer orientación y consejería.' }
];
let mythChallengeAnswers = {};
let mythChallengeGraded = false;
function renderMythChallenge() {
  const root = document.getElementById('mythChallenge');
  if (!root) return;
  root.innerHTML = MYTH_CHALLENGE.map((item, i) => `
    <article class="challenge-question">
      <h3>${i + 1}. ${item.q}</h3>
      <div class="challenge-options">
        ${item.options.map((option, j) => `<button type="button" class="challenge-option" onclick="answerMythChallenge(${i},${j})">${option}</button>`).join('')}
      </div>
      <p class="challenge-feedback" id="challengeFeedback${i}" aria-live="polite"></p>
    </article>`).join('') +
    '<div class="text-center"><button class="scrap-button green-button" onclick="finishMythChallenge()">Ver mi resultado</button> <button class="scrap-button blue-button" onclick="resetMythChallenge()">Repetir actividad</button><div id="mythChallengeResult"></div></div>';
}
function answerMythChallenge(question, answer) {
  if (mythChallengeGraded) return;
  mythChallengeAnswers[question] = answer;
  const buttons = document.querySelectorAll(`#mythChallenge .challenge-question:nth-child(${question+1}) .challenge-option`);
  buttons.forEach((button, index) => button.classList.toggle('selected', index === answer));
  const result = document.getElementById('mythChallengeResult');
  if (result) result.innerHTML = `<p class="challenge-progress-note">${Object.keys(mythChallengeAnswers).length} de ${MYTH_CHALLENGE.length} respuestas seleccionadas</p>`;
}
function finishMythChallenge() {
  if (Object.keys(mythChallengeAnswers).length !== MYTH_CHALLENGE.length) {
    alert('Responde las tres preguntas para conocer tu resultado.');
    return;
  }
  mythChallengeGraded = true;
  const score = MYTH_CHALLENGE.filter((item, index) => mythChallengeAnswers[index] === item.answer).length;
  MYTH_CHALLENGE.forEach((item, index) => {
    const feedback = document.getElementById(`challengeFeedback${index}`);
    const correct = mythChallengeAnswers[index] === item.answer;
    if (feedback) {
      feedback.className = `challenge-feedback ${correct ? 'is-correct' : 'is-wrong'}`;
      feedback.innerHTML = `<strong>${correct ? '¡Respuesta correcta!' : 'Respuesta incorrecta.'}</strong> ${item.note}`;
    }
    document.querySelectorAll(`#mythChallenge .challenge-question:nth-child(${index+1}) .challenge-option`).forEach((button, optionIndex) => {
      button.disabled = true;
      if (optionIndex === item.answer) button.classList.add('answer-correct');
    });
  });
  document.getElementById('mythChallengeResult').innerHTML = `<div class="quiz-result-card"><strong>Obtuviste ${score} de ${MYTH_CHALLENGE.length}</strong><p>${score === 3 ? '¡Excelente! Distingues estas ideas.' : 'Revisa las explicaciones para reforzar lo aprendido.'}</p></div>`;
}
function resetMythChallenge() { mythChallengeAnswers = {}; mythChallengeGraded = false; renderMythChallenge(); }
renderMythChallenge();

// 7. CUESTIONARIO: su lógica está en js/cuestionario.js

// 7. GALERÍA DE IMÁGENES PERSONALIZADA (vista previa local)
(function setupImageGallery() {
    const picker = document.getElementById('galleryUpload');
    const gallery = document.getElementById('customGallery');
    if (!picker || !gallery) return;

    const MAX_FILES = 12;
    const MAX_SIZE = 5 * 1024 * 1024;
    let imageUrls = [];

    picker.addEventListener('change', () => {
        const files = Array.from(picker.files || []).filter(file => file.type.startsWith('image/'));
        const remaining = MAX_FILES - imageUrls.length;
        if (files.length > remaining) {
            alert(`Puedes agregar hasta ${MAX_FILES} imágenes en esta vista. Ya tienes ${imageUrls.length}.`);
        }

        files.slice(0, remaining).forEach(file => {
            if (file.size > MAX_SIZE) {
                alert(`La imagen "${file.name}" supera los 5 MB y no se agregó.`);
                return;
            }
            const url = URL.createObjectURL(file);
            imageUrls.push(url);
            const card = document.createElement('div');
            card.className = 'custom-gallery-item';
            const image = document.createElement('img');
            image.src = url;
            image.alt = file.name;
            const remove = document.createElement('button');
            remove.type = 'button';
            remove.setAttribute('aria-label', 'Quitar imagen');
            remove.innerHTML = '&times;';
            remove.addEventListener('click', () => {
                URL.revokeObjectURL(url);
                imageUrls = imageUrls.filter(item => item !== url);
                card.remove();
                if (!imageUrls.length) showEmptyState();
            });
            card.append(image, remove);
            const empty = gallery.querySelector('.gallery-empty');
            if (empty) empty.remove();
            gallery.appendChild(card);
        });
        picker.value = '';
    });

    function showEmptyState() {
        gallery.innerHTML = '<div class="gallery-empty"><i class="bi bi-image"></i><span>Tus imágenes aparecerán aquí</span></div>';
    }
})();
