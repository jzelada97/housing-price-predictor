/* === CONSTANTES === */
const FEATURE_IMPORTANCE = [
    { label: 'Superficie (m²)',     pct: 35, color: 'var(--blue-primary)' },
    { label: 'Ubicación (lat/lon)', pct: 20, color: 'var(--blue-primary)' },
    { label: 'Dist. centro',        pct: 12, color: 'var(--blue-mid)'     },
    { label: 'Baños',               pct: 10, color: 'var(--blue-mid)'     },
    { label: 'Calidad catastral',   pct:  8, color: 'var(--blue-light)'   },
    { label: 'Precio/m² zona',      pct:  6, color: 'var(--blue-light)'   },
    { label: 'Habitaciones',        pct:  4, color: 'var(--blue-xlight)'  },
    { label: 'Amenidades',          pct:  3, color: 'var(--blue-xlight)'  },
    { label: 'Planta',              pct:  2, color: 'var(--blue-xlight)'  },
];

const RUNS_FALLBACK = [
    { run_id: 'run_001', r2_test: 0.887, rmse: 112000, status: 'archivado', start_time: '14 jun', n_filas: '80.000' },
    { run_id: 'run_002', r2_test: 0.921, rmse:  89430, status: 'archivado', start_time: '18 jun', n_filas: '93.868' },
    { run_id: 'run_003', r2_test: 0.949, rmse:  73241, status: 'activo',    start_time: '22 jun', n_filas: '93.868' },
];

const PLUGIN_UMBRAL_R2 = {
    id: 'umbral-r2',
    afterDraw(chart) {
        const { ctx, chartArea, scales } = chart;
        const y = scales.y.getPixelForValue(0.65);
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = '#E24B4A';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(chartArea.left, y);
        ctx.lineTo(chartArea.right, y);
        ctx.stroke();
        ctx.restore();
    },
};

/* === ESTADO === */
const estadoModelo = { chartR2: null, cargado: false };

/* === HTML HELPERS === */
function htmlCardMetricas() {
    return `<div class="card">
        <div class="section-label">Métricas del modelo actual</div>
        <div class="metrica-row">
            <div><div class="metrica-nombre">R² — Test holdout</div><div class="metrica-barra-wrap"><div class="metrica-barra" style="width:94.9%"></div></div></div>
            <div class="metrica-valor verde">0.949</div>
        </div>
        <div class="metrica-row">
            <div><div class="metrica-nombre">R² — Cross-validation 5-fold</div><div class="metrica-barra-wrap"><div class="metrica-barra" style="width:94.5%"></div></div></div>
            <div class="metrica-valor verde">0.945</div>
        </div>
        <div class="metrica-row">
            <div class="metrica-nombre">RMSE</div>
            <div class="metrica-valor ambar">73.241 €</div>
        </div>
        <div class="metrica-row">
            <div class="metrica-nombre">Dataset</div>
            <div class="metrica-dataset">Idealista18<br><span class="metrica-dataset-sub">93.868 viviendas</span></div>
        </div>
    </div>`;
}

function htmlCardHistorial() {
    return `<div class="card">
        <div class="section-label">Historial de entrenamientos</div>
        <table class="tabla">
            <thead><tr><th>Run</th><th>R² test</th><th>RMSE</th><th>Estado</th></tr></thead>
            <tbody id="modelo-historial-body">
                <tr><td colspan="4"><div class="estado-loading"><div class="spinner"></div>Cargando...</div></td></tr>
            </tbody>
        </table>
    </div>`;
}

function htmlCardImportance() {
    const filas = FEATURE_IMPORTANCE.map(f => {
        const w = Math.round((f.pct / 35) * 100);
        return `<div class="importance-row"><div class="importance-label">${f.label}</div><div class="importance-track"><div class="importance-fill" style="width:${w}%;background:${f.color}"><span class="importance-val">${f.pct}%</span></div></div></div>`;
    }).join('');
    return `<div class="card"><div class="section-label">Feature importance</div><div class="importance-chart">${filas}</div></div>`;
}

function htmlCardChartR2() {
    return `<div class="card">
        <div class="section-label">Evolución R² por entrenamiento</div>
        <div class="chart-wrap" style="height:160px"><canvas id="chart-r2"></canvas></div>
        <p class="chart-umbral-label">Eje Y = R² test · rojo = umbral mínimo (0.65)</p>
    </div>`;
}

function renderPanelModelo() {
    document.getElementById('panel-modelo').innerHTML = `
        <div class="two-col">
            <div>${htmlCardMetricas()}${htmlCardHistorial()}</div>
            <div>${htmlCardImportance()}${htmlCardChartR2()}</div>
        </div>`;
}

/* === RENDER DINÁMICO === */
function normalizarRuns(raw) {
    return raw.map(r => ({
        run_id:     r.run_id ?? r.run_name ?? '—',
        r2_test:    parseFloat(r.r2_test ?? r.metrics?.r2_test ?? 0),
        rmse:       parseFloat(r.rmse ?? r.metrics?.rmse ?? 0),
        status:     r.status ?? '—',
        start_time: r.start_time ? new Date(r.start_time).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }) : '',
        n_filas:    r.n_filas ?? r.params?.n_filas ?? '',
    }));
}

function renderHistorialRows(runs) {
    if (!runs?.length) {
        return '<tr><td colspan="4" class="estado-vacio">No hay runs registrados en MLflow.</td></tr>';
    }
    return runs.map(r => {
        const bueno  = r.r2_test >= 0.85;
        const activo = (r.status ?? '').toLowerCase() === 'activo' || r.status === 'ACTIVE';
        const rmseStr = r.rmse ? r.rmse.toLocaleString('es-ES', { maximumFractionDigits: 0 }) + ' €' : '—';
        return `<tr>
            <td>${r.run_id}<span class="tabla-sub">${r.start_time} · ${r.n_filas} filas</span></td>
            <td><span class="r2-pill ${bueno ? 'bueno' : 'regular'}">${r.r2_test.toFixed(3)}</span></td>
            <td>${rmseStr}</td>
            <td><span class="estado-dot ${activo ? 'verde' : 'ambar'}"></span>${r.status}</td>
        </tr>`;
    }).join('');
}

function renderChartR2(runs) {
    const ctx = document.getElementById('chart-r2');
    if (!ctx) return;
    if (estadoModelo.chartR2) estadoModelo.chartR2.destroy();
    estadoModelo.chartR2 = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: runs.map(r => r.run_id),
            datasets: [{
                data: runs.map(r => r.r2_test),
                backgroundColor: runs.map((_, i) => i === runs.length - 1 ? '#3B6D11' : 'rgba(99,153,34,0.65)'),
                borderRadius: 4,
            }],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: { callbacks: { label: c => `R² ${c.raw.toFixed(3)}` } },
            },
            scales: {
                y: { min: 0.5, max: 1, ticks: { font: { size: 10 }, color: 'var(--text-muted)' } },
                x: { ticks: { font: { size: 10 }, color: 'var(--text-muted)' } },
            },
        },
        plugins: [PLUGIN_UMBRAL_R2],
    });
}

async function cargarDatosModelo() {
    if (estadoModelo.cargado) return;
    const { data, error } = await api.getTrainingHistory();
    const runs = (!error && data?.length) ? normalizarRuns(data) : RUNS_FALLBACK;
    document.getElementById('modelo-historial-body').innerHTML = renderHistorialRows(runs);
    renderChartR2(runs);
    estadoModelo.cargado = true;
}

/* === EVENT LISTENERS === */
document.addEventListener('DOMContentLoaded', () => {
    renderPanelModelo();
    document.querySelectorAll('.nav-tab').forEach(btn => {
        if (btn.dataset.tab === 'modelo') btn.addEventListener('click', cargarDatosModelo);
    });
    if (location.hash === '#modelo') cargarDatosModelo();
});
