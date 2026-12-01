
/* CUESTIONARIO EDUSEX - CON SUPABASE */

(() => {
    const questions = [
        {
            q: '¿Qué norma mexicana establece lineamientos para la atención a la salud de adolescentes?',
            options: ['NOM-047-SSA2-2015', 'NOM-030-STPS', 'NOM-001-SEDE', 'NOM-035-STPS'],
            answer: 0,
            explain: 'La NOM-047-SSA2-2015 establece criterios para la atención a la salud del grupo de 10 a 19 años.'
        },
        {
            q: '¿Qué método ayuda a prevenir embarazos y reduce el riesgo de ITS?',
            options: ['Pastillas anticonceptivas', 'Condón externo o interno', 'Implante subdérmico', 'DIU hormonal'],
            answer: 1,
            explain: 'El condón, usado correcta y consistentemente, ayuda a prevenir embarazos y reduce el riesgo de muchas ITS.'
        },
        {
            q: '¿Cuál es una fuente adecuada para recibir orientación sobre anticoncepción?',
            options: ['Rumores en redes sociales', 'Consejos sin verificar', 'Personal de salud capacitado', 'Una publicación anónima'],
            answer: 2,
            explain: 'El personal de salud capacitado puede brindar información y consejería basada en evidencia.'
        },
        {
            q: '¿Qué debes hacer si un método anticonceptivo te causa molestias?',
            options: ['Suspenderlo sin consultar', 'Duplicar la dosis', 'Consultar al personal de salud', 'Recomendarlo a otra persona'],
            answer: 2,
            explain: 'El personal de salud puede valorar las molestias y explicar alternativas seguras.'
        },
        {
            q: '¿Cuál es una característica del consentimiento?',
            options: ['Debe ser libre y puede retirarse', 'Se supone por una relación', 'No puede cambiar', 'Se obtiene mediante presión'],
            answer: 0,
            explain: 'El consentimiento debe ser libre, informado y reversible en cualquier momento.'
        },
        {
            q: '¿Qué acción ayuda a prevenir infecciones de transmisión sexual?',
            options: ['Compartir objetos punzocortantes', 'Realizarse pruebas y usar condón', 'Confiar solo en la apariencia', 'Evitar hablar del tema'],
            answer: 1,
            explain: 'La prevención combina información, uso correcto del condón y pruebas cuando corresponda.'
        }
    ];

    const images = [
        'img/norma.jpg',
        'img/metodo.jpg',
        'img/anticon.jpg',
        'img/img4.jpg',
        'img/img5.jpg',
        'img/img6.jpg'
    ];

    let answers = {};
    let graded = false;
    let saving = false;

    const container = document.getElementById('quizContainer');
    const resultContainer = document.getElementById('quizResult');

    if (!container || !resultContainer) return;

    // MOSTRAR PREGUNTAS
    function render() {
        container.innerHTML = questions.map((item, index) => `
            <article class="quiz-question-card">

                <div class="quiz-question-art">
                    <img
                        src="${images[index % images.length]}"
                        alt="Ilustración educativa sobre salud sexual y reproductiva"
                        loading="lazy"
                    >
                </div>

                <div class="quiz-question-body">
                    <h3>${item.q}</h3>

                    <div class="quiz-options-grid">
                        ${item.options.map((option, optionIndex) => `
                            <button
                                type="button"
                                class="quiz-option ${answers[index] === optionIndex ? 'selected' : ''}"
                                data-question="${index}"
                                data-option="${optionIndex}"
                                ${graded ? 'disabled' : ''}
                            >
                                ${String.fromCharCode(65 + optionIndex)}. ${option}
                            </button>
                        `).join('')}
                    </div>

                    <div class="quiz-feedback ${
                        graded
                            ? answers[index] === item.answer
                                ? 'is-correct'
                                : 'is-wrong'
                            : ''
                    }">
                        ${
                            graded
                                ? `${answers[index] === item.answer ? '✓ Respuesta correcta.' : '✗ Respuesta incorrecta.'} ${item.explain}`
                                : ''
                        }
                    </div>
                </div>

            </article>
        `).join('');

        container.querySelectorAll('.quiz-option').forEach(button => {
            button.addEventListener('click', () => {
                if (graded) return;

                answers[button.dataset.question] = Number(button.dataset.option);

                render();
            });
        });

        updateProgress();
    }

    // ACTUALIZAR PROGRESO
    function updateProgress() {
        const count = Object.keys(answers).length;

        const bar = document.getElementById('quizProgress');
        const text = document.getElementById('quizProgressText');

        if (bar) {
            bar.style.width = `${count / questions.length * 100}%`;
        }

        if (text) {
            text.textContent = `${count} de ${questions.length} respuestas seleccionadas`;
        }
    }

    // OBTENER USUARIO DE SUPABASE
    async function getCurrentUser() {
        const supabase = window.supabaseClient;

        if (!supabase) {
            throw new Error('No se encontró la conexión con Supabase.');
        }

        const { data, error } = await supabase.auth.getUser();

        if (error) {
            throw error;
        }

        return data.user;
    }

    // GUARDAR RESULTADO EN SUPABASE
    async function saveResult(score, percent) {
        const supabase = window.supabaseClient;

        const user = await getCurrentUser();

        if (!user) {
            resultContainer.innerHTML += `
                <div class="paper-card mt-3">
                    <h3>¿Quieres conservar tu resultado?</h3>

                    <p>
                        Puedes resolver la evaluación sin cuenta,
                        pero para guardar tu historial necesitas iniciar sesión.
                    </p>

                    <a class="scrap-button pink-button" href="registrar.html">
                        Iniciar sesión o crear cuenta
                    </a>
                </div>
            `;

            return;
        }

        const { error } = await supabase
            .from('historial')
            .insert({
                user_id: user.id,
                score: percent,
                respuestas_correctas: score,
                total_preguntas: questions.length
            });

        if (error) {
            console.error('Error al guardar el resultado:', error);

            resultContainer.innerHTML += `
                <p class="mt-3">
                    No se pudo guardar tu resultado.
                    Inténtalo nuevamente.
                </p>
            `;

            return;
        }

        resultContainer.innerHTML += `
            <p class="mt-3">
                <i class="bi bi-check-circle-fill"></i>
                Tu resultado se guardó correctamente en tu historial de EduSex.
            </p>
        `;
    }

    // CALIFICAR CUESTIONARIO
    async function grade() {
        if (graded || saving) return;

        if (Object.keys(answers).length !== questions.length) {
            alert('Contesta todas las preguntas antes de revisar.');
            return;
        }

        graded = true;
        saving = true;

        const score = questions.reduce((total, item, index) => {
            return total + (answers[index] === item.answer ? 1 : 0);
        }, 0);

        const percent = Math.round(score / questions.length * 100);

        render();

        resultContainer.innerHTML = `
            <div class="quiz-result-card">
                <h3>Tu resultado: ${percent}/100</h3>

                <p>
                    ${score} de ${questions.length} respuestas correctas.
                </p>

                <p>
                    ${
                        percent >= 80
                            ? '¡Muy bien! Sigue fortaleciendo tus conocimientos.'
                            : 'Repasa las explicaciones y vuelve a intentarlo.'
                    }
                </p>

                <p>Guardando tu resultado...</p>
            </div>
        `;

        try {
            await saveResult(score, percent);
        } catch (error) {
            console.error('Error al procesar el resultado:', error);

            resultContainer.innerHTML += `
                <p class="mt-3">
                    Ocurrió un error al conectar con Supabase.
                    Tu resultado se calculó, pero no se pudo guardar.
                </p>
            `;
        } finally {
            saving = false;
        }
    }

    // REINICIAR CUESTIONARIO
    function reset() {
        answers = {};
        graded = false;
        saving = false;

        resultContainer.innerHTML = '';

        render();
    }

    // EVENTOS
    document.getElementById('gradeQuiz')?.addEventListener('click', grade);

    document.getElementById('resetQuiz')?.addEventListener('click', reset);

    // INICIAR
    render();

})();

/* CUESTIONARIO EDUSEX - CON SUPABASE */

(() => {
    const questions = [
        {
            q: '¿Qué norma mexicana establece lineamientos para la atención a la salud de adolescentes?',
            options: ['NOM-047-SSA2-2015', 'NOM-030-STPS', 'NOM-001-SEDE', 'NOM-035-STPS'],
            answer: 0,
            explain: 'La NOM-047-SSA2-2015 establece criterios para la atención a la salud del grupo de 10 a 19 años.'
        },
        {
            q: '¿Qué método ayuda a prevenir embarazos y reduce el riesgo de ITS?',
            options: ['Pastillas anticonceptivas', 'Condón externo o interno', 'Implante subdérmico', 'DIU hormonal'],
            answer: 1,
            explain: 'El condón, usado correcta y consistentemente, ayuda a prevenir embarazos y reduce el riesgo de muchas ITS.'
        },
        {
            q: '¿Cuál es una fuente adecuada para recibir orientación sobre anticoncepción?',
            options: ['Rumores en redes sociales', 'Consejos sin verificar', 'Personal de salud capacitado', 'Una publicación anónima'],
            answer: 2,
            explain: 'El personal de salud capacitado puede brindar información y consejería basada en evidencia.'
        },
        {
            q: '¿Qué debes hacer si un método anticonceptivo te causa molestias?',
            options: ['Suspenderlo sin consultar', 'Duplicar la dosis', 'Consultar al personal de salud', 'Recomendarlo a otra persona'],
            answer: 2,
            explain: 'El personal de salud puede valorar las molestias y explicar alternativas seguras.'
        },
        {
            q: '¿Cuál es una característica del consentimiento?',
            options: ['Debe ser libre y puede retirarse', 'Se supone por una relación', 'No puede cambiar', 'Se obtiene mediante presión'],
            answer: 0,
            explain: 'El consentimiento debe ser libre, informado y reversible en cualquier momento.'
        },
        {
            q: '¿Qué acción ayuda a prevenir infecciones de transmisión sexual?',
            options: ['Compartir objetos punzocortantes', 'Realizarse pruebas y usar condón', 'Confiar solo en la apariencia', 'Evitar hablar del tema'],
            answer: 1,
            explain: 'La prevención combina información, uso correcto del condón y pruebas cuando corresponda.'
        }
    ];

    const images = [
        'img/norma.jpg',
        'img/metodo.jpg',
        'img/anticon.jpg',
        'img/img4.jpg',
        'img/img5.jpg',
        'img/img6.jpg'
    ];

    let answers = {};
    let graded = false;
    let saving = false;

    const container = document.getElementById('quizContainer');
    const resultContainer = document.getElementById('quizResult');

    if (!container || !resultContainer) return;

    // MOSTRAR PREGUNTAS
    function render() {
        container.innerHTML = questions.map((item, index) => `
            <article class="quiz-question-card">

                <div class="quiz-question-art">
                    <img
                        src="${images[index % images.length]}"
                        alt="Ilustración educativa sobre salud sexual y reproductiva"
                        loading="lazy"
                    >
                </div>

                <div class="quiz-question-body">
                    <h3>${item.q}</h3>

                    <div class="quiz-options-grid">
                        ${item.options.map((option, optionIndex) => `
                            <button
                                type="button"
                                class="quiz-option ${answers[index] === optionIndex ? 'selected' : ''}"
                                data-question="${index}"
                                data-option="${optionIndex}"
                                ${graded ? 'disabled' : ''}
                            >
                                ${String.fromCharCode(65 + optionIndex)}. ${option}
                            </button>
                        `).join('')}
                    </div>

                    <div class="quiz-feedback ${
                        graded
                            ? answers[index] === item.answer
                                ? 'is-correct'
                                : 'is-wrong'
                            : ''
                    }">
                        ${
                            graded
                                ? `${answers[index] === item.answer ? '✓ Respuesta correcta.' : '✗ Respuesta incorrecta.'} ${item.explain}`
                                : ''
                        }
                    </div>
                </div>

            </article>
        `).join('');

        container.querySelectorAll('.quiz-option').forEach(button => {
            button.addEventListener('click', () => {
                if (graded) return;

                answers[button.dataset.question] = Number(button.dataset.option);

                render();
            });
        });

        updateProgress();
    }

    // ACTUALIZAR PROGRESO
    function updateProgress() {
        const count = Object.keys(answers).length;

        const bar = document.getElementById('quizProgress');
        const text = document.getElementById('quizProgressText');

        if (bar) {
            bar.style.width = `${count / questions.length * 100}%`;
        }

        if (text) {
            text.textContent = `${count} de ${questions.length} respuestas seleccionadas`;
        }
    }

    // OBTENER USUARIO DE SUPABASE
    async function getCurrentUser() {
        const supabase = window.supabaseClient;

        if (!supabase) {
            throw new Error('No se encontró la conexión con Supabase.');
        }

        const { data, error } = await supabase.auth.getUser();

        if (error) {
            throw error;
        }

        return data.user;
    }

    // GUARDAR RESULTADO EN SUPABASE
    async function saveResult(score, percent) {
        const supabase = window.supabaseClient;

        const user = await getCurrentUser();

        if (!user) {
            resultContainer.innerHTML += `
                <div class="paper-card mt-3">
                    <h3>¿Quieres conservar tu resultado?</h3>

                    <p>
                        Puedes resolver la evaluación sin cuenta,
                        pero para guardar tu historial necesitas iniciar sesión.
                    </p>

                    <a class="scrap-button pink-button" href="registrar.html">
                        Iniciar sesión o crear cuenta
                    </a>
                </div>
            `;

            return;
        }

        const { error } = await supabase
            .from('historial')
            .insert({
                user_id: user.id,
                score: percent,
                respuestas_correctas: score,
                total_preguntas: questions.length
            });

        if (error) {
            console.error('Error al guardar el resultado:', error);

            resultContainer.innerHTML += `
                <p class="mt-3">
                    No se pudo guardar tu resultado.
                    Inténtalo nuevamente.
                </p>
            `;

            return;
        }

        resultContainer.innerHTML += `
            <p class="mt-3">
                <i class="bi bi-check-circle-fill"></i>
                Tu resultado se guardó correctamente en tu historial de EduSex.
            </p>
        `;
    }

    // CALIFICAR CUESTIONARIO
    async function grade() {
        if (graded || saving) return;

        if (Object.keys(answers).length !== questions.length) {
            alert('Contesta todas las preguntas antes de revisar.');
            return;
        }

        graded = true;
        saving = true;

        const score = questions.reduce((total, item, index) => {
            return total + (answers[index] === item.answer ? 1 : 0);
        }, 0);

        const percent = Math.round(score / questions.length * 100);

        render();

        resultContainer.innerHTML = `
            <div class="quiz-result-card">
                <h3>Tu resultado: ${percent}/100</h3>

                <p>
                    ${score} de ${questions.length} respuestas correctas.
                </p>

                <p>
                    ${
                        percent >= 80
                            ? '¡Muy bien! Sigue fortaleciendo tus conocimientos.'
                            : 'Repasa las explicaciones y vuelve a intentarlo.'
                    }
                </p>

                <p>Guardando tu resultado...</p>
            </div>
        `;

        try {
            await saveResult(score, percent);
        } catch (error) {
            console.error('Error al procesar el resultado:', error);

            resultContainer.innerHTML += `
                <p class="mt-3">
                    Ocurrió un error al conectar con Supabase.
                    Tu resultado se calculó, pero no se pudo guardar.
                </p>
            `;
        } finally {
            saving = false;
        }
    }

    // REINICIAR CUESTIONARIO
    function reset() {
        answers = {};
        graded = false;
        saving = false;

        resultContainer.innerHTML = '';

        render();
    }

    // EVENTOS
    document.getElementById('gradeQuiz')?.addEventListener('click', grade);

    document.getElementById('resetQuiz')?.addEventListener('click', reset);

    // INICIAR
    render();

})();
