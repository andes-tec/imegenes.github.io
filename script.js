// Configuración por defecto (se pueden cambiar en la UI)
let config = {
    owner: 'DiedroApp',
    repo: 'diedro-web',
    branch: 'main',
    folder: 'images'
};

// Cargar valores guardados en localStorage
function loadConfig() {
    const saved = localStorage.getItem('diedroImageConfig');
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            config = { ...config, ...parsed };
        } catch(e) {}
    }
    document.getElementById('repoOwner').value = config.owner;
    document.getElementById('repoName').value = config.repo;
    document.getElementById('repoBranch').value = config.branch;
    document.getElementById('imageFolder').value = config.folder;
    updateFolderDisplay();
}

function saveConfig() {
    config.owner = document.getElementById('repoOwner').value.trim();
    config.repo = document.getElementById('repoName').value.trim();
    config.branch = document.getElementById('repoBranch').value.trim();
    config.folder = document.getElementById('imageFolder').value.trim();
    localStorage.setItem('diedroImageConfig', JSON.stringify(config));
    updateFolderDisplay();
}

function updateFolderDisplay() {
    const folderSpan = document.getElementById('folderPathDisplay');
    if (folderSpan) folderSpan.textContent = config.folder + '/';
}

// Construir URL de jsDelivr
function buildJsDelivrUrl(filename) {
    // Limpiar nombre: eliminar espacios, asegurar que no tenga barras al inicio
    let cleanName = filename.trim();
    if (cleanName.startsWith('/')) cleanName = cleanName.substring(1);
    // Reemplazar espacios por %20 o guiones? Mejor mantener como está, pero codificar
    const encodedName = encodeURIComponent(cleanName);
    return `https://cdn.jsdelivr.net/gh/${config.owner}/${config.repo}@${config.branch}/${config.folder}/${encodedName}`;
}

// Generar URL única
function generateSingleUrl() {
    const fileName = document.getElementById('fileName').value.trim();
    if (!fileName) {
        alert('Ingresa el nombre del archivo (ej: juan-perez.jpg)');
        return;
    }
    const url = buildJsDelivrUrl(fileName);
    const resultDiv = document.getElementById('singleUrlResult');
    const codeSpan = document.getElementById('generatedUrl');
    const previewImg = document.getElementById('previewImage');
    
    codeSpan.textContent = url;
    resultDiv.style.display = 'block';
    
    // Intentar cargar vista previa
    previewImg.onload = () => {};
    previewImg.onerror = () => { previewImg.alt = 'No se pudo cargar la vista previa (la imagen aún no está en el repo o la ruta es incorrecta)'; };
    previewImg.src = url;
}

function copySingleUrl() {
    const codeSpan = document.getElementById('generatedUrl');
    const text = codeSpan.textContent;
    navigator.clipboard.writeText(text).then(() => {
        const btn = document.getElementById('copySingleBtn');
        const originalHtml = btn.innerHTML;
        btn.innerHTML = '<i class="fas fa-check"></i> Copiado';
        setTimeout(() => {
            btn.innerHTML = originalHtml;
        }, 1500);
    }).catch(() => alert('No se pudo copiar. Selecciona manualmente.'));
}

// Generación por lote
function batchGenerate() {
    const textarea = document.getElementById('fileList');
    const lines = textarea.value.split(/\r?\n/).filter(line => line.trim().length > 0);
    if (lines.length === 0) {
        alert('Pega al menos un nombre de archivo en el textarea.');
        return;
    }
    
    const resultsDiv = document.getElementById('batchResults');
    resultsDiv.innerHTML = '<h4>📋 URLs generadas:</h4>';
    
    lines.forEach(filename => {
        const url = buildJsDelivrUrl(filename);
        const itemDiv = document.createElement('div');
        itemDiv.className = 'batch-results-item';
        itemDiv.innerHTML = `
            <code>${filename}</code>
            <div style="display: flex; gap: 0.5rem; align-items: center;">
                <input type="text" value="${url}" readonly style="font-size:0.7rem; width:300px; padding:0.2rem;" id="tempUrl_${Date.now()}_${Math.random()}">
                <button class="btn-copy copy-batch-btn" data-url="${url.replace(/"/g, '&quot;')}"><i class="fas fa-copy"></i> Copiar</button>
            </div>
        `;
        resultsDiv.appendChild(itemDiv);
    });
    
    // Agregar event listeners a los botones de copia
    document.querySelectorAll('.copy-batch-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const url = btn.getAttribute('data-url');
            navigator.clipboard.writeText(url).then(() => {
                const original = btn.innerHTML;
                btn.innerHTML = '<i class="fas fa-check"></i> OK';
                setTimeout(() => { btn.innerHTML = original; }, 1000);
            });
        });
    });
}

// Eventos y guardado automático
function bindEvents() {
    const inputs = ['repoOwner', 'repoName', 'repoBranch', 'imageFolder'];
    inputs.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('change', saveConfig);
    });
    
    document.getElementById('generateBtn').addEventListener('click', generateSingleUrl);
    document.getElementById('copySingleBtn').addEventListener('click', copySingleUrl);
    document.getElementById('batchGenerateBtn').addEventListener('click', batchGenerate);
    
    // También guardar al escribir (con delay)
    inputs.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('input', () => {
            clearTimeout(window.saveTimeout);
            window.saveTimeout = setTimeout(saveConfig, 500);
        });
    });
}

// Inicializar
document.addEventListener('DOMContentLoaded', () => {
    loadConfig();
    bindEvents();
});