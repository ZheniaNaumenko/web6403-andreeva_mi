const URL_INCIDENTS = 'http://localhost:8000/incidents';
const UPDATE_INTERVAL = 5 * 60 * 1000;  // 5 минут в миллисекундах

const tbody = document.querySelector('.table__body');
const total = document.querySelector('.table__total');
const statusBox = document.querySelector('#status');

function showStatus(text, type) {
    statusBox.hidden = false;
    statusBox.textContent = text;
    statusBox.classList.remove('status_ok', 'status_error');
    statusBox.classList.add('status_' + type);
}

function createCell(text, modifier) {
    const cell = document.createElement('td');
    cell.className = 'table__cell table__cell_align_' + modifier;
    cell.textContent = text;
    return cell;
}

function renderTable(incidents) {
    tbody.innerHTML = '';
    for (const item of incidents) {
        const row = document.createElement('tr');
        row.className = 'table__row';
        row.append(
            createCell(item.name, 'left'),
            createCell(item.status, 'center'),
            createCell(item.year, 'center'),
            createCell(item.secrecy, 'right')
        );
        tbody.append(row);
    }
    total.textContent = incidents.length + ' дел';
}

async function loadIncidents() {
    try {
        const response = await fetch(URL_INCIDENTS);
        if (!response.ok) {
            throw new Error('сервер ответил кодом ' + response.status);
        }
        const result = await response.json();
        const incidents = result.data;
        renderTable(incidents);
        showStatus('Данные обновлены в ' + new Date().toLocaleTimeString(), 'ok');
    } catch (error) {
        showStatus('Не удалось загрузить данные: ' + error.message, 'error');
    }
}

loadIncidents();
setInterval(loadIncidents, UPDATE_INTERVAL);
