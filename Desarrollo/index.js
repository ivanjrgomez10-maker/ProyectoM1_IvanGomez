const sizeSelect = document.getElementById("palette-size");
const formatSelect = document.getElementById("color-format");
const generateBtn = document.getElementById("generate-btn");
const saveBtn = document.getElementById("save-btn");
const paletteGrid = document.getElementById("palette-grid");
const savedList = document.getElementById("saved-list");
const toast = document.getElementById("toast");

const STORAGE_KEY = "colorfly_saved_palettes_v1";
let currentPalette = [];
let toastTimeout;

function randomInt(max) {
    return Math.floor(Math.random() * max);
}

function createRandomRgb() {
    return {
        r: randomInt(256),
        g: randomInt(256),
        b: randomInt(256),
        a: Number((Math.random() * 0.5 + 0.5).toFixed(2))
    }
}

function rgbToHex({ r, g, b }) {
    const toHex = (n) => n.toString(16).padStart(2, "0").toUpperCase();
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function rgbToRgba({ r, g, b, a }) {
    return `rgba(${r}, ${g}, ${b}, ${a})`;
}

function rgbToHsl({ r, g, b }) {
    const rNorm = r / 255;
    const gNorm = g / 255;
    const bNorm = b / 255;
    const max = Math.max(rNorm, gNorm, bNorm);
    const min = Math.min(rNorm, gNorm, bNorm);
    let h = 0;
    let s = 0;
    const l = (max + min) / 2;

    if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
            case rNorm:
                h = (gNorm - bNorm) / d + (gNorm < bNorm ? 6 : 0);
                break;
            case gNorm:
                h = (bNorm - rNorm) / d + 2;
                break;
            case bNorm:
                h = (rNorm - gNorm) / d + 4;
                break;
        }
        h /= 6;
    }

    return `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
}

function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toast.classList.remove("show");
    }, 1800);
}

async function copyText9(text) {
    try {
        await navigator.clipboard.writeText(text);
        showToast(`Copiado: ${text}`);
    } catch {
        showToast("No se pudo copiar al portapapeles");
    }
}

function generatePalette() {
    const targetSize = Number(sizeSelect.value);
    const nextPalette = [];

    for (let i = 0; i < targetSize; i++) {
        const existing = currentPalette[i];
        if (existing && existing.locked) {
            nextPalette.push(existing);
        } else {
            nextPalette.push({
                id:crypto.randomUUID ? crypto.randomUUID() : '${Date.now()}-${i}',
                rgb: createRandomRgb(),
                locked: false
            });
        }
    }
    
    currentPalette = nextPalette;
    renderPalette();
}
function formatColor(colorObj, format) {
    if (format === "rgba") return rgbToRgba(colorObj);
    if (format === "hsl") return rgbToHsl(colorObj);
    return rgbToHex(colorObj);
}

function renderPalette() {
    const format = formatSelect.value;
    paletteGrid.innerHTML = "";
    currentPalette.forEach((item, index) => {
        const card = document.createElement("article");
        card.className = "color-card";
        card.style.backgroundColor = rgbToRgba({ ...item.rgb, a: 1 });
        
        const displayedCode = formatColor(item.rgb, format);
        const hexCode = rgbToHex(item.rgb);

        const topBar = document.createElement("div");
        topBar.className = "card-top";

        const lockBtn = document.createElement("button");
        lockBtn.type = "button";
        lockBtn.textContent = item.locked ? "bloqueado" : "desbloqueado";
        lockBtn.setAttribute("aria-pressed", String(item.locked));
        lockBtn.addEventListener("click", () => {
            currentPalette[index].locked = !currentPalette[index].locked;
            renderPalette();
            showToast(currentPalette[index].locked ? "Color bloqueado" : "Color desbloqueado");
        });
    
    const codeBtn = document.createElement("button");
     codeBtn.type = "button";
    codeBtn.className = "code-btn";
    codeBtn.textContent = displayedCode;
    codeBtn.title = `click para copiar ${hexCode}`;
    codeBtn.addEventListener("click", () => {
        copyText9(hexCode);
    });

    topBar.appendChild(lockBtn);
    card.appendChild(topBar);
    card.appendChild(codeBtn);
    paletteGrid.appendChild(card);
    })
};

function loadSavedPalettes() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function saveCurrentPalette() {
    const saved = loadSavedPalettes();
    const entry = {
        id: Date.now(),
        colors : currentPalette.map((c) => rgbToHex(c.rgb))
    };
    saved.unshift(entry);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    renderSavedPalettes();
    showToast("Paleta guardada en el localStorage");
}

function renderSavedPalettes() {
    const saved = loadSavedPalettes();
    savedList.innerHTML = "";
    if (saved.length === 0) {
        savedList.innerHTML = "<p>No hay paletas guardadas</p>";
        return;
    }

    saved.forEach((entry) => {
        const row = document.createElement("div");
        row.className = "saved-item";

        const swatches = document.createElement("div");
        swatches.className = "saved-swatches";

        entry.colors.forEach((hex) => {
            const swatch = document.createElement("span");
            swatch.className = "swatch";
            swatch.style.backgroundColor = hex;
            swatches.title = hex;
            swatches.appendChild(swatch);
        });

        const copyAllBtn = document.createElement("button");
        copyAllBtn.type = "button";
        copyAllBtn.className = "btn-secondary";
        copyAllBtn.textContent = "Copiar HEX";
        copyAllBtn.addEventListener("click", () => copyText9(entry.colors.join(", ")));
        
        row.appendChild(swatches);
        row.appendChild(copyAllBtn);
        savedList.appendChild(row);
    });
}

generateBtn.addEventListener("click", generatePalette);
sizeSelect.addEventListener("change", generatePalette);
formatSelect.addEventListener("change", renderPalette);
saveBtn.addEventListener("click", saveCurrentPalette);

generatePalette();
renderSavedPalettes();