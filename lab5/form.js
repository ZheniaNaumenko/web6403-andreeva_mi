const URL_REQUESTS = 'http://localhost:8000/requests';

class AccessRequest {
    constructor(callsign, email, level, agreed) {
        this.callsign = callsign;
        this.email = email;
        this.level = level;
        this.agreed = agreed;
    }

    print() {
        console.log('=== Заявка на допуск ===');
        console.log(`Позывной: ${this.callsign}`);
        console.log(`E-mail: ${this.email}`);
        console.log(`Уровень допуска: ${this.level}`);
        console.log(`Согласие на обработку данных: ${this.agreed ? 'да' : 'нет'}`);
    }
}

const form = document.querySelector('.form');
const statusBox = document.querySelector('#status');

function getError(name) {
    const field = form.elements[name];

    if (name === 'callsign') {
        const value = field.value.trim();
        if (value === '') return 'Введите позывной';
        if (value.length < 3) return 'Минимум 3 символа';
    }
    if (name === 'email') {
        const value = field.value.trim();
        if (value === '') return 'Введите e-mail';
        if (!value.includes('@')) return 'В адресе должен быть символ @';
        const domain = value.split('@')[1];
        if (!domain.includes('.')) return 'После @ должен быть домен, например mail.ru';
    }
    if (name === 'level') {
        if (field.value === '') return 'Выберите уровень допуска';
    }
    if (name === 'agree') {
        if (!field.checked) return 'Нужно согласие на обработку данных';
    }
    return '';
}

function validateField(name) {
    const field = form.elements[name];
    const hint = document.querySelector('#hint-' + name);
    const error = getError(name);

    field.classList.remove('form__field_valid', 'form__field_invalid');
    hint.classList.remove('form__hint_ok', 'form__hint_error');

    if (error === '') {
        hint.textContent = 'Верно';
        hint.classList.add('form__hint_ok');
        field.classList.add('form__field_valid');
        return true;
    }
    hint.textContent = error;
    hint.classList.add('form__hint_error');
    field.classList.add('form__field_invalid');
    return false;
}

function showStatus(text, type) {
    statusBox.hidden = false;
    statusBox.textContent = text;
    statusBox.classList.remove('status_ok', 'status_error');
    statusBox.classList.add('status_' + type);
}

function clearHints() {
    for (const name of ['callsign', 'email', 'level', 'agree']) {
        const hint = document.querySelector('#hint-' + name);
        hint.textContent = '';
        hint.classList.remove('form__hint_ok', 'form__hint_error');
        form.elements[name].classList.remove('form__field_valid', 'form__field_invalid');
    }
}

form.elements.callsign.addEventListener('input', () => validateField('callsign'));
form.elements.email.addEventListener('input', () => validateField('email'));
form.elements.level.addEventListener('change', () => validateField('level'));
form.elements.agree.addEventListener('change', () => validateField('agree'));


form.elements.callsign.addEventListener('blur', () => validateField('callsign'));
form.elements.email.addEventListener('blur', () => validateField('email'));

async function sendRequest(request) {
    const response = await fetch(URL_REQUESTS, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request)
    });
    if (!response.ok) {
        throw new Error('сервер ответил кодом ' + response.status);
    }
    return await response.json();
}

form.addEventListener('submit', async function (event) {
    event.preventDefault();

    let allValid = true;
    for (const name of ['callsign', 'email', 'level', 'agree']) {
        if (!validateField(name)) {
            allValid = false;
        }
    }
    if (!allValid) {
        showStatus('Заявка не отправлена: исправьте ошибки в форме', 'error');
        return;
    }

    const request = new AccessRequest(
        form.elements.callsign.value.trim(),
        form.elements.email.value.trim(),
        form.elements.level.value,
        form.elements.agree.checked
    );
    request.print();

    try {
        await sendRequest(request);
        showStatus('Заявка отправлена на сервер', 'ok');
        form.reset();
        clearHints();
    } catch (error) {
        showStatus('Не удалось отправить заявку: ' + error.message, 'error');
    }
});
