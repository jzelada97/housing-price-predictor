/* === CONSTANTES === */
const COLUMNAS_ESPERADAS = [
    'PRICE', 'CONSTRUCTEDAREA', 'ROOMNUMBER', 'BATHNUMBER',
    'LATITUDE', 'LONGITUDE', 'DISTANCE_TO_CITY_CENTER', 'DISTANCE_TO_METRO',
    'DISTANCE_TO_CASTELLANA', 'CADMAXBUILDINGFLOOR', 'CADDWELLINGCOUNT',
    'CADASTRALQUALITYID', 'FLOORCLEAN', 'HASTERRACE', 'HASLIFT',
    'HASAIRCONDITIONING', 'HASPARKINGSPACE', 'HASBOXROOM', 'HASWARDROBE',
    'HASSWIMMINGPOOL', 'HASDOORMAN', 'HASGARDEN', 'ISDUPLEX', 'ISSTUDIO', 'ISINTOPFLOOR',
];

/* === ESTADO === */
const estadoReentrenamiento = {
    archivo: null,
    paso: 1,
    pollingTimer: null,
};

/* === HTML HELPERS === */
function htmlSteps(activo) {
    const pasos = ['Seleccionar CSV', 'Validar columnas', 'Subir dataset', 'Reentrenar'];
    const items = pasos.map((label, i) => {
        const n      = i + 1;
        const estado = n < activo ? 'hecho' : n === activo ? 'activo' : 'pendiente';
        const num    = n < activo ? '<i class="ti ti-check" aria-hidden="true"></i>' : n;
        const linea  = i < pasos.length - 1
            ? `<div class="step-linea${n < activo ? ' hecha' : ''}"></div>`
            : '';
        return `<div class="step"><div class="step-num ${estado}">${num}</div><div class="step-label ${estado}">${label}</div></div>${linea}`;
    }).join('');
    return `<div class="steps" id="steps-indicator">${items}</div>`;
}

function htmlCardUpload() {
    return `<div class="card">
        <div class="section-label"><i class="ti ti-upload" aria-hidden="true"></i> Dataset</div>
        <div class="drop-zone" id="drop-zone" role="button" tabindex="0" aria-label="Zona de carga de archivo">
            <div class="drop-icon"><i class="ti ti-file-text" aria-hidden="true"></i></div>
            <div class="drop-titulo">Arrastra tu CSV aquí</div>
            <div class="drop-sub">o haz click para seleccionar · .csv o .csv.gz</div>
        </div>
        <input type="file" id="input-csv" accept=".csv,.gz" style="display:none" aria-label="Seleccionar archivo CSV">
        <div id="file-chip" style="display:none"></div>
    </div>`;
}

function htmlCardValidacion() {
    return `<div class="card" id="card-validacion" style="display:none">
        <div class="section-label"><i class="ti ti-check" aria-hidden="true"></i> Validación de columnas</div>
        <div id="cols-resumen" class="cols-resumen"></div>
        <div class="cols-grid" id="cols-grid"></div>
    </div>`;
}

function htmlCardPreviewYEstado() {
    return `
        <div class="card" id="card-preview" style="display:none">
            <div class="section-label"><i class="ti ti-table" aria-hidden="true"></i> Vista previa — primeras 5 filas</div>
            <div style="overflow-x:auto"><table id="tabla-preview" class="tabla-preview"></table></div>
        </div>
        <div class="card" id="card-estado" style="display:none">
            <div class="section-label"><i class="ti ti-cpu" aria-hidden="true"></i> Estado del reentrenamiento</div>
            <div class="progress-header">
                <span class="progress-titulo" id="estado-titulo">Entrenando modelo...</span>
                <span class="progress-pct" id="estado-pct">0%</span>
            </div>
            <div class="progress-wrap"><div class="progress-bar" id="estado-bar" style="width:0%"></div></div>
            <p class="progress-detalle" id="estado-detalle"></p>
        </div>`;
}

function renderPanelReentrenamiento() {
    document.getElementById('panel-reentrenamiento').innerHTML = `
        <div class="panel-wrap panel-narrow">
            ${htmlSteps(1)}
            ${htmlCardUpload()}
            ${htmlCardValidacion()}
            ${htmlCardPreviewYEstado()}
            <div class="info-box">
                <i class="ti ti-info-circle info-box-icon" aria-hidden="true"></i>
                <span>El reentrenamiento corre en background. El modelo actual no se reemplazará hasta que el nuevo supere su R².</span>
            </div>
            <button type="button" id="btn-reentrenar" class="btn-primary" disabled>
                <i class="ti ti-rocket" aria-hidden="true"></i> Subir y reentrenar
            </button>
        </div>`;
}

/* === STEPS === */
function actualizarSteps(paso) {
    estadoReentrenamiento.paso = paso;
    const el = document.getElementById('steps-indicator');
    if (el) el.outerHTML = htmlSteps(paso);
}

/* === VALIDACIÓN CSV === */
function validarColumnas(headers) {
    const presentes = COLUMNAS_ESPERADAS.filter(c => headers.includes(c));
    const faltantes = COLUMNAS_ESPERADAS.filter(c => !headers.includes(c));
    return { presentes, faltantes };
}

function renderValidacion({ presentes, faltantes }) {
    const total = COLUMNAS_ESPERADAS.length;
    document.getElementById('cols-resumen').textContent =
        `${presentes.length} de ${total} columnas esperadas encontradas · ${faltantes.length} faltantes`;
    document.getElementById('cols-grid').innerHTML = [
        ...presentes.map(c => `<div class="col-tag ok">${c}</div>`),
        ...faltantes.map(c => `<div class="col-tag falta">${c}</div>`),
    ].join('');
    document.getElementById('card-validacion').style.display = '';
    document.getElementById('btn-reentrenar').disabled = faltantes.length > 0;
}

function renderPreview(headers, rows) {
    const cols = headers.slice(0, 8);
    const ths  = cols.map(h => `<th>${h}</th>`).join('');
    const trs  = rows.map(row =>
        `<tr>${row.slice(0, 8).map(c => `<td>${c}</td>`).join('')}</tr>`
    ).join('');
    document.getElementById('tabla-preview').innerHTML = `<thead><tr>${ths}</tr></thead><tbody>${trs}</tbody>`;
    document.getElementById('card-preview').style.display = '';
}

/* === LEER CSV === */
async function leerCsvHeadersYRows(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = e => {
            const lines   = e.target.result.split('\n').filter(l => l.trim());
            const headers = lines[0].split(',').map(h => h.trim().replace(/["']/g, '').toUpperCase());
            const rows    = lines.slice(1, 6).map(l => l.split(',').map(c => c.trim().replace(/["']/g, '')));
            resolve({ headers, rows });
        };
        reader.onerror = reject;
        reader.readAsText(file);
    });
}

/* === ARCHIVO === */
function mostrarFileChip(file) {
    const mb = (file.size / 1048576).toFixed(1);
    document.getElementById('file-chip').style.display = '';
    document.getElementById('file-chip').innerHTML = `
        <div class="file-chip">
            <i class="ti ti-file-text file-chip-icon" aria-hidden="true"></i>
            <span class="file-chip-nombre">${file.name}</span>
            <span class="file-chip-size">${mb} MB</span>
            <button type="button" class="file-chip-remove" id="btn-quitar-archivo" aria-label="Quitar archivo">
                <i class="ti ti-x" aria-hidden="true"></i>
            </button>
        </div>`;
}

async function handleFileSelected(file) {
    if (!file) return;
    estadoReentrenamiento.archivo = file;
    mostrarFileChip(file);
    actualizarSteps(2);
    try {
        const { headers, rows } = await leerCsvHeadersYRows(file);
        const resultado = validarColumnas(headers);
        renderValidacion(resultado);
        renderPreview(headers, rows);
        if (!resultado.faltantes.length) actualizarSteps(3);
    } catch {
        document.getElementById('card-validacion').style.display = '';
        document.getElementById('cols-resumen').textContent = 'No se pudo leer el archivo CSV.';
    }
}

function quitarArchivo() {
    estadoReentrenamiento.archivo = null;
    clearTimeout(estadoReentrenamiento.pollingTimer);
    ['card-validacion', 'card-preview', 'card-estado'].forEach(id => {
        document.getElementById(id).style.display = 'none';
    });
    document.getElementById('file-chip').style.display = 'none';
    document.getElementById('input-csv').value = '';
    document.getElementById('btn-reentrenar').disabled = true;
    actualizarSteps(1);
}

/* === POLLING === */
function iniciarPolling(runsIniciales) {
    let trial = 0;
    const tick = async () => {
        const { data } = await api.getTrainingHistory();
        const runs = data?.length ?? 0;
        trial = Math.min(trial + 1, 10);
        const pct = Math.round((trial / 10) * 100);
        document.getElementById('estado-pct').textContent = `${pct}%`;
        document.getElementById('estado-bar').style.width = `${pct}%`;
        document.getElementById('estado-detalle').textContent = `Trial ${trial} de 10 · Optuna TPE sampler`;
        if (runs > runsIniciales) {
            document.getElementById('estado-titulo').textContent = 'Reentrenamiento completado.';
            document.getElementById('estado-pct').textContent = '100%';
            document.getElementById('estado-bar').style.width = '100%';
            actualizarSteps(4);
            return;
        }
        estadoReentrenamiento.pollingTimer = setTimeout(tick, 5000);
    };
    tick();
}

/* === UPLOAD Y RETRAIN === */
async function handleSubirYReentrenar() {
    const archivo = estadoReentrenamiento.archivo;
    if (!archivo) return;
    const btn = document.getElementById('btn-reentrenar');
    btn.disabled = true;
    document.getElementById('card-estado').style.display = '';
    actualizarSteps(3);
    const { data: uploadData, error: uploadError } = await api.uploadDataset(archivo);
    if (uploadError) {
        document.getElementById('estado-titulo').textContent = `Error: ${uploadError}`;
        btn.disabled = false;
        return;
    }
    const { data: histData } = await api.getTrainingHistory();
    const runsIniciales = histData?.length ?? 0;
    await api.retrainWithDataset(uploadData?.filename ?? archivo.name);
    actualizarSteps(4);
    iniciarPolling(runsIniciales);
}

/* === EVENT LISTENERS === */
document.addEventListener('DOMContentLoaded', () => {
    renderPanelReentrenamiento();

    const panel = document.getElementById('panel-reentrenamiento');

    panel.addEventListener('click', e => {
        if (e.target.closest('#drop-zone'))          document.getElementById('input-csv').click();
        if (e.target.closest('#btn-quitar-archivo')) quitarArchivo();
        if (e.target.id === 'btn-reentrenar')        handleSubirYReentrenar();
    });

    panel.addEventListener('change', e => {
        if (e.target.id === 'input-csv' && e.target.files[0]) handleFileSelected(e.target.files[0]);
    });

    panel.addEventListener('dragover', e => {
        const zone = e.target.closest('#drop-zone');
        if (zone) { e.preventDefault(); zone.classList.add('drag-over'); }
    });

    panel.addEventListener('dragleave', e => {
        const zone = e.target.closest('#drop-zone');
        if (zone) zone.classList.remove('drag-over');
    });

    panel.addEventListener('drop', e => {
        e.preventDefault();
        const zone = e.target.closest('#drop-zone');
        if (zone) { zone.classList.remove('drag-over'); handleFileSelected(e.dataTransfer.files[0]); }
    });
});
