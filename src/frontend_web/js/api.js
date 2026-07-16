/* === CONFIGURACION === */
const API_URL = window.API_URL || 'http://localhost:8000/api/v1';

const MENSAJES_ERROR = {
    red: 'No se pudo conectar con la API. Comprueba que el backend está corriendo.',
    servidor: 'Error interno del servidor. Inténtalo de nuevo.',
};

/* === UTILIDADES === */
function parsearError422(errorData) {
    if (!Array.isArray(errorData?.detail)) {
        return errorData?.detail || MENSAJES_ERROR.servidor;
    }
    const campos = errorData.detail
        .map(e => e.loc?.at(-1))
        .filter(Boolean);
    return `Faltan columnas requeridas: ${campos.join(', ')}`;
}

function parsearError(status, errorData) {
    if (status === 422) return parsearError422(errorData);
    if (status >= 500) return MENSAJES_ERROR.servidor;
    return errorData?.detail || `Error ${status}`;
}

/* === LLAMADAS A LA API === */
async function predict(payload) {
    try {
        const response = await fetch(`${API_URL}/predict`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        if (!response.ok) {
            const errorData = await response.json();
            return { data: null, error: parsearError(response.status, errorData) };
        }
        return { data: await response.json(), error: null };
    } catch {
        return { data: null, error: MENSAJES_ERROR.red };
    }
}

async function getTrainingHistory() {
    try {
        const response = await fetch(`${API_URL}/training-history`);
        if (!response.ok) {
            const errorData = await response.json();
            return { data: null, error: parsearError(response.status, errorData) };
        }
        return { data: await response.json(), error: null };
    } catch {
        return { data: null, error: MENSAJES_ERROR.red };
    }
}

async function uploadDataset(file) {
    try {
        const formData = new FormData();
        formData.append('file', file);
        const response = await fetch(`${API_URL}/datasets/upload`, {
            method: 'POST',
            body: formData,
        });
        if (!response.ok) {
            const errorData = await response.json();
            return { data: null, error: parsearError(response.status, errorData) };
        }
        return { data: await response.json(), error: null };
    } catch {
        return { data: null, error: MENSAJES_ERROR.red };
    }
}

async function retrainWithDataset(filename) {
    try {
        const url = `${API_URL}/retrain-with-dataset?filename=${encodeURIComponent(filename)}`;
        const response = await fetch(url, { method: 'POST' });
        if (!response.ok) {
            const errorData = await response.json();
            return { data: null, error: parsearError(response.status, errorData) };
        }
        return { data: await response.json(), error: null };
    } catch {
        return { data: null, error: MENSAJES_ERROR.red };
    }
}

const api = { predict, getTrainingHistory, uploadDataset, retrainWithDataset };

/* === NAVEGACION POR TABS === */
function activarTab(tabName) {
    document.querySelectorAll('.nav-tab').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    document.querySelectorAll('.tab-content').forEach(panel => {
        panel.classList.toggle('active', panel.id === `panel-${tabName}`);
    });
    const hero = document.getElementById('hero');
    if (hero) hero.style.display = tabName === 'prediccion' ? '' : 'none';
    location.hash = tabName;
}

document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.nav-tab').forEach(btn => {
        btn.addEventListener('click', () => activarTab(btn.dataset.tab));
    });
    const hashInicial = location.hash.replace('#', '');
    if (hashInicial) activarTab(hashInicial);
});
