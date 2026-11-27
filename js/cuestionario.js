/* CUESTIONARIO EDUSEX */
(() => {
  const questions = [
    { q: '¿Qué norma mexicana establece lineamientos para la atención a la salud de adolescentes?', options: ['NOM-047-SSA2-2015', 'NOM-030-STPS', 'NOM-001-SEDE', 'NOM-035-STPS'], answer: 0, explain: 'La NOM-047-SSA2-2015 establece criterios para la atención a la salud del grupo de 10 a 19 años.' },
    { q: '¿Qué método ayuda a prevenir embarazos y reduce el riesgo de ITS?', options: ['Pastillas anticonceptivas', 'Condón externo o interno', 'Implante subdérmico', 'DIU hormonal'], answer: 1, explain: 'El condón, usado correcta y consistentemente, ayuda a prevenir embarazos y reduce el riesgo de muchas ITS.' },
    { q: '¿Cuál es una fuente adecuada para recibir orientación sobre anticoncepción?', options: ['Rumores en redes sociales', 'Consejos sin verificar', 'Personal de salud capacitado', 'Una publicación anónima'], answer: 2, explain: 'El personal de salud capacitado puede brindar información y consejería basada en evidencia.' },
    { q: '¿Qué debes hacer si un método anticonceptivo te causa molestias?', options: ['Suspenderlo sin consultar', 'Duplicar la dosis', 'Consultar al personal de salud', 'Recomendarlo a otra persona'], answer: 2, explain: 'El personal de salud puede valorar las molestias y explicar alternativas seguras.' },
    { q: '¿Cuál es una característica del consentimiento?', options: ['Debe ser libre y puede retirarse', 'Se supone por una relación', 'No puede cambiar', 'Se obtiene mediante presión'], answer: 0, explain: 'El consentimiento debe ser libre, informado y reversible en cualquier momento.' },
    { q: '¿Qué acción ayuda a prevenir infecciones de transmisión sexual?', options: ['Compartir objetos punzocortantes', 'Realizarse pruebas y usar condón', 'Confiar solo en la apariencia', 'Evitar hablar del tema'], answer: 1, explain: 'La prevención combina información, uso correcto del condón y pruebas cuando corresponda.' }
  ];
  const images = ['img/norma.jpg','img/metodo.jpg','img/anticon.jpg','img/img4.jpg','img/img5.jpg','img/img6.jpg'];
  let answers = {};
  let graded = false;
  const container = document.getElementById('quizContainer');
  if (!container) return;
  function render() {
    container.innerHTML = questions.map((item, index) => `
      <article class="quiz-question-card">
        <div class="quiz-question-art"><img src="${images[index % images.length]}" alt="Ilustración educativa sobre salud sexual y reproductiva" loading="lazy"></div>
        <div class="quiz-question-body"><h3>${item.q}</h3>
          <div class="quiz-options-grid">${item.options.map((option, optionIndex) => `<button type="button" class="quiz-option ${answers[index] === optionIndex ? 'selected' : ''}" data-question="${index}" data-option="${optionIndex}" ${graded ? 'disabled' : ''}>${String.fromCharCode(65 + optionIndex)}. ${option}</button>`).join('')}</div>
          <div class="quiz-feedback ${graded ? (answers[index] === item.answer ? 'is-correct' : 'is-wrong') : ''}">${graded ? `${answers[index] === item.answer ? '✓ Respuesta correcta.' : '✗ Respuesta incorrecta.'} ${item.explain}` : ''}</div>
        </div>
      </article>`).join('');
    container.querySelectorAll('.quiz-option').forEach(button => button.addEventListener('click', () => {
      if (graded) return;
      answers[button.dataset.question] = Number(button.dataset.option);
      render();
    }));
    updateProgress();
  }
  function updateProgress() {
    const count = Object.keys(answers).length;
    const bar = document.getElementById('quizProgress');
    const text = document.getElementById('quizProgressText');
    if (bar) bar.style.width = `${count / questions.length * 100}%`;
    if (text) text.textContent = `${count} de ${questions.length} respuestas seleccionadas`;
  }
  function grade() {
    if (Object.keys(answers).length !== questions.length) return alert('Contesta todas las preguntas antes de revisar.');
    graded = true;
    const score = questions.reduce((total, item, index) => total + (answers[index] === item.answer ? 1 : 0), 0);
    const percent = Math.round(score / questions.length * 100);
    render();
    document.getElementById('quizResult').innerHTML = `<div class="quiz-result-card"><h3>Tu resultado: ${percent}/100</h3><p>${score} de ${questions.length} respuestas correctas.</p><p>${percent >= 80 ? '¡Muy bien! Sigue fortaleciendo tus conocimientos.' : 'Repasa las explicaciones y vuelve a intentarlo.'}</p></div>`;
    let session = null;
    try {
      session = JSON.parse(localStorage.getItem('educsex_session') || 'null');
    } catch {}

    if (session && session.email) {
      const history = JSON.parse(localStorage.getItem('educsex_scores') || '[]');
      history.push({
        user: session.name,
        email: session.email,
        score: percent,
        date: new Date().toLocaleDateString('es-MX')
      });
      localStorage.setItem('educsex_scores', JSON.stringify(history));
      document.getElementById('quizResult').innerHTML += `
        <p class="mt-3"><i class="bi bi-check-circle-fill"></i>
        Tu resultado se guardó en el historial de ${session.name}.</p>`;
    } else {
      document.getElementById('quizResult').innerHTML += `
        <div class="paper-card mt-3">
          <h3>¿Quieres conservar tu resultado?</h3>
          <p>Puedes resolver la evaluación sin cuenta, pero para guardar el historial necesitas iniciar sesión.</p>
          <a class="scrap-button pink-button" href="registrar.html">Iniciar sesión o crear cuenta</a>
        </div>`;
    }
  }
  function reset() {
    answers = {}; graded = false;
    const result = document.getElementById('quizResult');
    if (result) result.innerHTML = '';
    render();
  }
  document.getElementById('gradeQuiz')?.addEventListener('click', grade);
  document.getElementById('resetQuiz')?.addEventListener('click', reset);
  render();
})();
