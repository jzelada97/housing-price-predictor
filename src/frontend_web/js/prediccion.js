/* === CONSTANTES === */
const BARRIOS = {
    'Centro (Sol)':        { lat: 40.4168, lon: -3.7038, distCentro: 0.1,  distMetro: 0.1, distCastellana: 1.2 },
    'Salamanca':           { lat: 40.4300, lon: -3.6800, distCentro: 1.5,  distMetro: 0.2, distCastellana: 0.3 },
    'Chamberí':            { lat: 40.4380, lon: -3.7020, distCentro: 1.8,  distMetro: 0.3, distCastellana: 0.5 },
    'Chamartín':           { lat: 40.4590, lon: -3.6770, distCentro: 4.2,  distMetro: 0.4, distCastellana: 0.2 },
    'Retiro':              { lat: 40.4120, lon: -3.6830, distCentro: 2.1,  distMetro: 0.3, distCastellana: 1.1 },
    'Arganzuela':          { lat: 40.3970, lon: -3.7040, distCentro: 2.8,  distMetro: 0.4, distCastellana: 1.5 },
    'Tetuán':              { lat: 40.4570, lon: -3.7050, distCentro: 3.5,  distMetro: 0.3, distCastellana: 0.6 },
    'Moncloa-Aravaca':     { lat: 40.4320, lon: -3.7350, distCentro: 3.2,  distMetro: 0.5, distCastellana: 1.8 },
    'Latina':              { lat: 40.4080, lon: -3.7320, distCentro: 3.6,  distMetro: 0.6, distCastellana: 2.2 },
    'Carabanchel':         { lat: 40.3850, lon: -3.7350, distCentro: 6.2,  distMetro: 0.5, distCastellana: 3.1 },
    'Usera':               { lat: 40.3930, lon: -3.7110, distCentro: 4.8,  distMetro: 0.4, distCastellana: 2.4 },
    'Puente de Vallecas':  { lat: 40.3920, lon: -3.6720, distCentro: 5.1,  distMetro: 0.5, distCastellana: 2.8 },
    'Ciudad Lineal':       { lat: 40.4390, lon: -3.6560, distCentro: 5.8,  distMetro: 0.4, distCastellana: 1.4 },
    'Hortaleza':           { lat: 40.4730, lon: -3.6470, distCentro: 8.2,  distMetro: 0.6, distCastellana: 2.1 },
    'Fuencarral-El Pardo': { lat: 40.4950, lon: -3.7050, distCentro: 9.1,  distMetro: 0.8, distCastellana: 1.2 },
    'Villaverde':          { lat: 40.3580, lon: -3.7120, distCentro: 9.8,  distMetro: 0.7, distCastellana: 4.5 },
    'Barajas':             { lat: 40.4720, lon: -3.5810, distCentro: 14.2, distMetro: 1.2, distCastellana: 5.8 },
};

const AMENIDADES = [
    { id: 'check-ascensor', label: 'Ascensor',    campo: 'has_lift',             activo: true  },
    { id: 'check-terraza',  label: 'Terraza',     campo: 'has_terrace',          activo: false },
    { id: 'check-aire',     label: 'Aire acond.', campo: 'has_air_conditioning', activo: false },
    { id: 'check-parking',  label: 'Parking',     campo: 'has_parking_space',    activo: false },
    { id: 'check-trastero', label: 'Trastero',    campo: 'has_boxroom',          activo: false },
    { id: 'check-armarios', label: 'Armarios',    campo: 'has_wardrobe',         activo: false },
    { id: 'check-piscina',  label: 'Piscina',     campo: 'has_swimming_pool',    activo: false },
    { id: 'check-portero',  label: 'Portero',     campo: 'has_doorman',          activo: false },
    { id: 'check-jardin',   label: 'Jardín',      campo: 'has_garden',           activo: false },
    { id: 'check-duplex',   label: 'Dúplex',      campo: 'is_duplex',            activo: false },
    { id: 'check-estudio',  label: 'Estudio',     campo: 'is_studio',            activo: false },
    { id: 'check-ultimo',   label: 'Último piso', campo: 'is_intopfloor',        activo: false },
];

/* === ESTADO === */
const estadoPrediccion = {
    barrioSeleccionado: 'Salamanca',
    mapa: null,
    marcador: null,
    historial: [],
    isLoading: false,
};

/* === UTILIDADES === */
function formatearPrecio(valor) {
    return valor.toLocaleString('es-ES', { maximumFractionDigits: 0 }) + ' €';
}

function leerAmenidad(id) {
    return document.getElementById(id)?.classList.contains('on') ? 1 : 0;
}

function leerNum(id) {
    return parseFloat(document.getElementById(id)?.value || 0);
}

function leerInt(id) {
    return parseInt(document.getElementById(id)?.value || 0, 10);
}

/* === RENDER === */
function showLoadingState() {
    document.getElementById('resultado-container').innerHTML =
        '<div class="estado-loading"><div class="spinner"></div>Calculando precio...</div>';
}

function showErrorState(mensaje) {
    document.getElementById('resultado-container').innerHTML =
        `<div class="estado-error">${mensaje}</div>`;
}

function renderPredictionResult(data, payload) {
    const precio   = data.precio_estimado;
    const sup      = payload.constructed_area;
    const preciom2 = Math.round(precio / sup);
    document.getElementById('resultado-card').style.display    = '';
    document.getElementById('historial-section').style.display = '';
    document.getElementById('resultado-container').innerHTML = `
        <div class="precio-display">
            <div class="precio-label">Precio estimado de venta</div>
            <div class="precio-valor">${formatearPrecio(precio)}</div>
            <div class="precio-sub">${preciom2.toLocaleString('es-ES')} €/m² · ${sup} m²</div>
        </div>
        <div class="metric-cards">
            <div class="metric-card"><div class="metric-card-label">Total</div><div class="metric-card-value">${formatearPrecio(precio)}</div></div>
            <div class="metric-card"><div class="metric-card-label">Por m²</div><div class="metric-card-value">${preciom2.toLocaleString('es-ES')} €</div></div>
            <div class="metric-card"><div class="metric-card-label">Superficie</div><div class="metric-card-value">${sup} m²</div></div>
        </div>
        <div class="badge-center"><span class="badge-modelo"><span class="badge-dot"></span>${data.modelo_usado}</span></div>`;
    estadoPrediccion.historial.push({ barrio: estadoPrediccion.barrioSeleccionado, sup, hab: payload.room_number, precio, preciom2 });
    renderHistorial();
}

function renderHistorial() {
    const el = document.getElementById('historial-body');
    if (!el) return;
    el.innerHTML = estadoPrediccion.historial.slice().reverse().map(r =>
        `<tr><td>${r.barrio}</td><td>${r.sup}</td><td>${r.hab}</td><td>${formatearPrecio(r.precio)}</td><td>${r.preciom2.toLocaleString('es-ES')} €</td></tr>`
    ).join('');
}

/* === MAPA === */
function initMapa() {
    if (!document.getElementById('mapa-container')) return;
    const b = BARRIOS[estadoPrediccion.barrioSeleccionado];
    estadoPrediccion.mapa = L.map('mapa-container').setView([b.lat, b.lon], 14);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap',
    }).addTo(estadoPrediccion.mapa);
    estadoPrediccion.marcador = L.marker([b.lat, b.lon], { draggable: true })
        .addTo(estadoPrediccion.mapa);
    estadoPrediccion.marcador.on('dragend', () => {
        const { lat, lng } = estadoPrediccion.marcador.getLatLng();
        actualizarCoordsInputs(lat, lng, 'Personalizado');
    });
    actualizarCoordsInputs(b.lat, b.lon, estadoPrediccion.barrioSeleccionado);
}

function actualizarCoordsInputs(lat, lon, label) {
    document.getElementById('input-lat').value = lat.toFixed(5);
    document.getElementById('input-lon').value = lon.toFixed(5);
    document.getElementById('mapa-coords').textContent =
        `${lat.toFixed(5)}, ${lon.toFixed(5)} · ${label}`;
}

function centrarMapaEnBarrio(nombre) {
    const b = BARRIOS[nombre];
    if (!b || !estadoPrediccion.mapa) return;
    estadoPrediccion.mapa.setView([b.lat, b.lon], 14);
    estadoPrediccion.marcador.setLatLng([b.lat, b.lon]);
    actualizarCoordsInputs(b.lat, b.lon, nombre);
    document.getElementById('input-dist-centro').value    = b.distCentro;
    document.getElementById('input-dist-metro').value     = b.distMetro;
    document.getElementById('input-dist-castellana').value = b.distCastellana;
}

/* === PAYLOAD === */
function buildPredictPayload() {
    const amenidades = {};
    AMENIDADES.forEach(a => { amenidades[a.campo] = leerAmenidad(a.id); });
    return {
        constructed_area:        leerNum('input-superficie'),
        room_number:             leerInt('input-habitaciones'),
        bath_number:             leerInt('input-banos'),
        latitude:                leerNum('input-lat'),
        longitude:               leerNum('input-lon'),
        distance_to_city_center: leerNum('input-dist-centro'),
        distance_to_metro:       leerNum('input-dist-metro'),
        distance_to_castellana:  leerNum('input-dist-castellana'),
        cadmaxbuildingfloor:     leerInt('input-plantas-edificio'),
        caddwellingcount:        leerInt('input-num-viviendas'),
        cadastralqualityid:      leerNum('input-calidad-catastral'),
        floor_clean:             leerNum('input-planta'),
        ...amenidades,
    };
}

/* === API === */
async function handlePredictClick() {
    if (estadoPrediccion.isLoading) return;
    estadoPrediccion.isLoading = true;
    showLoadingState();
    const payload = buildPredictPayload();
    const { data, error } = await api.predict(payload);
    estadoPrediccion.isLoading = false;
    if (error) { showErrorState(error); return; }
    renderPredictionResult(data, payload);
}

/* === EVENT LISTENERS === */
document.addEventListener('DOMContentLoaded', () => {
    initMapa();

    document.getElementById('select-barrio')?.addEventListener('change', function () {
        const nombre = this.value;
        estadoPrediccion.barrioSeleccionado = nombre;
        const esPersonalizado = nombre === 'Personalizado';
        document.getElementById('campos-personalizados').style.display = esPersonalizado ? '' : 'none';
        if (!esPersonalizado) centrarMapaEnBarrio(nombre);
    });

    document.querySelectorAll('.amenidad-tag').forEach(tag => {
        tag.addEventListener('click', () => tag.classList.toggle('on'));
    });

    document.getElementById('prediccion-btn')
        ?.addEventListener('click', handlePredictClick);

    document.getElementById('btn-limpiar-historial')
        ?.addEventListener('click', () => { estadoPrediccion.historial = []; renderHistorial(); });
});
