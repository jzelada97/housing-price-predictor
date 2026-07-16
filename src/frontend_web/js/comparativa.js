/* === CONSTANTES === */
const BARRIOS_COMPARATIVA = [
    'Centro (Sol)', 'Salamanca', 'Chamberí', 'Chamartín', 'Retiro',
    'Arganzuela', 'Tetuán', 'Moncloa-Aravaca', 'Latina', 'Carabanchel',
    'Usera', 'Puente de Vallecas', 'Ciudad Lineal', 'Hortaleza',
    'Fuencarral-El Pardo', 'Villaverde', 'Barajas',
];

const BARRIOS_DEFAULT_COMP = new Set(['Centro (Sol)', 'Salamanca', 'Chamberí', 'Carabanchel', 'Villaverde']);

/* === ESTADO === */
const estadoComparativa = {
    seleccionados: new Set(BARRIOS_DEFAULT_COMP),
    chartBarras: null,
};

/* === HTML === */
function htmlInputsBase() {
    return `<div class="card">
        <div class="section-label">Configuración base</div>
        <div class="grid-4">
            <div class="field-group"><label for="comp-superficie" class="field-label">Superficie (m²)</label><input id="comp-superficie" type="number" class="field-input" value="80" min="20" max="400"></div>
            <div class="field-group"><label for="comp-habitaciones" class="field-label">Habitaciones</label><input id="comp-habitaciones" type="number" class="field-input" value="3" min="0" max="8"></div>
            <div class="field-group"><label for="comp-banos" class="field-label">Baños</label><input id="comp-banos" type="number" class="field-input" value="1" min="1" max="5"></div>
            <div class="field-group"><label for="comp-planta" class="field-label">Planta</label><input id="comp-planta" type="number" class="field-input" value="2" min="0" max="15"></div>
        </div>
    </div>`;
}

function htmlSelectorBarrios() {
    const checks = BARRIOS_COMPARATIVA.map(b => {
        const sel     = BARRIOS_DEFAULT_COMP.has(b) ? ' seleccionado' : '';
        const checked = BARRIOS_DEFAULT_COMP.has(b) ? ' checked' : '';
        return `<label class="barrio-check${sel}" data-barrio="${b}"><input type="checkbox"${checked}>${b}</label>`;
    }).join('');
    return `<div class="card">
        <div class="section-label">Barrios a comparar</div>
        <div class="barrios-grid">${checks}</div>
        <button type="button" id="btn-comparar" class="btn-primary">Comparar barrios</button>
    </div>`;
}

function htmlZonaResultados() {
    return `
        <div id="comp-progress" style="display:none" class="card">
            <div class="progress-header">
                <span class="progress-titulo">Obteniendo predicciones...</span>
                <span id="comp-progress-pct" class="progress-pct">0%</span>
            </div>
            <div class="progress-wrap"><div id="comp-progress-bar" class="progress-bar" style="width:0%"></div></div>
        </div>
        <div id="comp-chart-card" style="display:none" class="card">
            <div class="section-label" id="comp-chart-titulo">Precio estimado por barrio</div>
            <div class="chart-wrap" style="height:280px"><canvas id="chart-comparativa"></canvas></div>
        </div>
        <div id="comp-tabla-card" style="display:none" class="card">
            <div class="section-label">Resultados por barrio</div>
            <table class="tabla">
                <thead><tr><th>Barrio</th><th>Precio (€)</th><th>€/m²</th></tr></thead>
                <tbody id="comp-tabla-body"></tbody>
            </table>
        </div>`;
}

function renderPanelComparativa() {
    document.getElementById('panel-comparativa').innerHTML = `
        <div class="panel-wrap">
            ${htmlInputsBase()}
            ${htmlSelectorBarrios()}
            ${htmlZonaResultados()}
        </div>`;
}

/* === PAYLOAD === */
function buildComparativaPayload(barrio, sup, hab, banos, planta) {
    const b = BARRIOS[barrio];
    return {
        constructed_area: sup, room_number: hab, bath_number: banos, floor_clean: planta,
        latitude: b.lat, longitude: b.lon,
        distance_to_city_center: b.distCentro, distance_to_metro: b.distMetro,
        distance_to_castellana: b.distCastellana,
        cadmaxbuildingfloor: 5, caddwellingcount: 20, cadastralqualityid: 5,
        has_lift: 1, has_terrace: 0, has_air_conditioning: 0, has_parking_space: 0,
        has_boxroom: 0, has_wardrobe: 0, has_swimming_pool: 0, has_doorman: 0,
        has_garden: 0, is_duplex: 0, is_studio: 0, is_intopfloor: 0,
    };
}

/* === RENDER RESULTADOS === */
function colorPorRango(i, total) {
    const t = total <= 1 ? 0 : i / (total - 1);
    const r = Math.round(30 + (181 - 30) * (1 - t));
    const g = Math.round(58 + (212 - 58) * (1 - t));
    const b = Math.round(95 + (244 - 95) * (1 - t));
    return `rgba(${r},${g},${b},0.85)`;
}

function renderChartComparativa(labels, precios) {
    const ctx = document.getElementById('chart-comparativa');
    if (!ctx) return;
    if (estadoComparativa.chartBarras) estadoComparativa.chartBarras.destroy();
    estadoComparativa.chartBarras = new Chart(ctx, {
        type: 'bar',
        data: {
            labels,
            datasets: [{
                data: precios,
                backgroundColor: precios.map((_, i) => colorPorRango(i, precios.length)),
                borderRadius: 4,
            }],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: { callbacks: { label: c => `${c.raw.toLocaleString('es-ES', { maximumFractionDigits: 0 })} €` } },
            },
            scales: {
                y: { ticks: { callback: v => `${Math.round(v / 1000)}k €`, font: { size: 10 } } },
                x: { ticks: { font: { size: 10 } } },
            },
        },
    });
}

function renderTablaComparativa(resultados, sup) {
    const ordenados = [...resultados].sort((a, b) => b.precio - a.precio);
    document.getElementById('comp-tabla-body').innerHTML = ordenados.map(r =>
        `<tr>
            <td>${r.barrio}</td>
            <td>${r.precio.toLocaleString('es-ES', { maximumFractionDigits: 0 })} €</td>
            <td>${Math.round(r.precio / sup).toLocaleString('es-ES')} €</td>
        </tr>`
    ).join('');
}

function mostrarResultadosComparativa(resultados, sup, hab, banos) {
    const ordenados = [...resultados].sort((a, b) => a.precio - b.precio);
    document.getElementById('comp-chart-titulo').textContent =
        `Precio estimado por barrio · ${sup}m² · ${hab} hab. · ${banos} baño`;
    document.getElementById('comp-chart-card').style.display = '';
    document.getElementById('comp-tabla-card').style.display = '';
    renderChartComparativa(ordenados.map(r => r.barrio), ordenados.map(r => r.precio));
    renderTablaComparativa(resultados, sup);
}

function actualizarProgreso(actual, total) {
    const pct = Math.round((actual / total) * 100);
    document.getElementById('comp-progress-pct').textContent = `${pct}%`;
    document.getElementById('comp-progress-bar').style.width = `${pct}%`;
}

function prepararComparativa() {
    const btn = document.getElementById('btn-comparar');
    btn.disabled = true;
    document.getElementById('comp-progress').style.display = '';
    document.getElementById('comp-chart-card').style.display = 'none';
    document.getElementById('comp-tabla-card').style.display = 'none';
    return btn;
}

/* === HANDLER === */
async function handleComparar() {
    const barrios = [...estadoComparativa.seleccionados];
    if (!barrios.length) return;
    const sup    = parseInt(document.getElementById('comp-superficie').value, 10);
    const hab    = parseInt(document.getElementById('comp-habitaciones').value, 10);
    const banos  = parseInt(document.getElementById('comp-banos').value, 10);
    const planta = parseInt(document.getElementById('comp-planta').value, 10);
    const btn    = prepararComparativa();
    const resultados = [];
    for (let i = 0; i < barrios.length; i++) {
        const payload = buildComparativaPayload(barrios[i], sup, hab, banos, planta);
        const { data } = await api.predict(payload);
        if (data) resultados.push({ barrio: barrios[i], precio: data.precio_estimado });
        actualizarProgreso(i + 1, barrios.length);
    }
    document.getElementById('comp-progress').style.display = 'none';
    btn.disabled = false;
    if (resultados.length) mostrarResultadosComparativa(resultados, sup, hab, banos);
}

/* === EVENT LISTENERS === */
document.addEventListener('DOMContentLoaded', () => {
    renderPanelComparativa();

    document.getElementById('panel-comparativa').addEventListener('change', e => {
        const label = e.target.closest('.barrio-check');
        if (!label) return;
        const barrio = label.dataset.barrio;
        if (e.target.checked) {
            estadoComparativa.seleccionados.add(barrio);
            label.classList.add('seleccionado');
        } else {
            estadoComparativa.seleccionados.delete(barrio);
            label.classList.remove('seleccionado');
        }
    });

    document.getElementById('panel-comparativa').addEventListener('click', e => {
        if (e.target.id === 'btn-comparar') handleComparar();
    });
});
