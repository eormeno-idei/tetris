document.addEventListener('DOMContentLoaded', () => {
    // =========================================================================
    // 1. CONFIGURACIÓN DEL TABLERO Y MÓDULOS ORIGINALES (SIN TETROMINÓS DE 4)
    // =========================================================================
    const BOARD_WIDTH = 12;
    const BOARD_HEIGHT = 20;
    const LINES_PER_SECTOR = 8;
    const LOCK_DELAY_MS = 380;
    const MAX_LOCK_RESETS = 8;
    const STORAGE_HIGH_SCORE = 'strataCore_highScore';
    const STORAGE_UNLOCKED_SECTOR = 'strataCore_unlockedSector';
    const STORAGE_MUTED = 'strataCore_muted';

    // 8 módulos originales de 1, 2, 3 y 5 celdas (ningún tetrominó clásico de 4)
    const MODULES = {
        NUCLEO: {
            label: 'Núcleo (1)',
            color: 'NUCLEO',
            shape: [
                [1]
            ]
        },
        PUENTE: {
            label: 'Puente (2)',
            color: 'PUENTE',
            shape: [
                [1, 1],
                [0, 0]
            ]
        },
        BARRA: {
            label: 'Viga (3)',
            color: 'BARRA',
            shape: [
                [0, 0, 0],
                [1, 1, 1],
                [0, 0, 0]
            ]
        },
        ESCUADRA: {
            label: 'Escuadra (3)',
            color: 'ESCUADRA',
            shape: [
                [1, 0],
                [1, 1]
            ]
        },
        COPA: {
            label: 'Colector (5)',
            color: 'COPA',
            shape: [
                [1, 0, 1],
                [1, 1, 1],
                [0, 0, 0]
            ]
        },
        CRUZ: {
            label: 'Resonador (5)',
            color: 'CRUZ',
            shape: [
                [0, 1, 0],
                [1, 1, 1],
                [0, 1, 0]
            ]
        },
        ESCALON: {
            label: 'Sísmico (5)',
            color: 'ESCALON',
            shape: [
                [1, 0, 0],
                [1, 1, 0],
                [0, 1, 1]
            ]
        },
        CORONA: {
            label: 'Blindado (5)',
            color: 'CORONA',
            shape: [
                [1, 1, 0],
                [1, 1, 0],
                [1, 0, 0]
            ]
        }
    };

    // Desplazamientos de Wall/Floor Kick para rotaciones fluidas
    const KICK_OFFSETS = [
        [0, 0],
        [-1, 0],
        [1, 0],
        [-2, 0],
        [2, 0],
        [0, -1],
        [-1, -1],
        [1, -1]
    ];

    // =========================================================================
    // 2. HISTORIA PROGRESIVA — ESTACIÓN ORBITAL AETHELGARD (2184)
    // =========================================================================
    const CHAPTERS = [
        {
            sector: 1,
            title: 'Sector 1 · Ignición',
            transmission: '"Ingeniero, la cámara gravitacional está inestable. Alinea los primeros estratos antes de que el conducto se sobrecargue."',
            log: 'El reactor Strata Core ha despertado con anomalías de masa. Los módulos de 1 a 5 nodos caen por el pozo magnético; comprimirlos en capas completas es la única forma de liberar presión.'
        },
        {
            sector: 2,
            title: 'Sector 2 · Falla Tectónica',
            transmission: '"¡Buen trabajo! Pero las placas inferiores comienzan a vibrar. Usa la Cámara de Reserva (C) para guardar módulos pequeños en emergencias."',
            log: 'La gravedad artificial se intensifica. Los sensores confirman que alternar módulos grandes de 5 nodos con Núcleos y Puentes es vital para no dejar cavidades.'
        },
        {
            sector: 3,
            title: 'Sector 3 · Tormenta de Plasma',
            transmission: '"Detecto nodos energizados brillando en los módulos. Límpialos para cargar el Pulso Estabilizador (E) y purgar el fondo del reactor."',
            log: 'Las descargas de plasma impregnan ciertos bloques con energía cuántica. Desintegrar estas celdas acelera drásticamente la carga del Pulso Estabilizador.'
        },
        {
            sector: 4,
            title: 'Sector 4 · Horizonte de Eventos',
            transmission: '"La distorsión aumenta, pero tus rachas de combos están armonizando el núcleo. ¡Mantén la cadena activa!"',
            log: 'El flujo de materia alcanza velocidades críticas. Encadenar capas consecutivas multiplica la producción energética de Aethelgard.'
        },
        {
            sector: 5,
            title: 'Sector 5 · Corazón de Aethelgard',
            transmission: '"¡Estabilización primaria lograda! La estación está a salvo, pero el núcleo central aún late. Resiste todo lo que puedas."',
            log: 'Has sellado la brecha principal del reactor. Los residentes de Aethelgard celebran en la cubierta superior mientras el protocolo entra en fase de contención profunda.'
        },
        {
            sector: 6,
            title: 'Sector ∞ · Sobrecarga Eterna',
            transmission: '"Has superado todos los parámetros de simulación. A partir de aquí escribes tu propia leyenda en los archivos de la estación."',
            log: 'Modo infinito desbloqueado. Cada nuevo sector incrementa la velocidad de caída hacia el límite físico del reactor.'
        }
    ];

    // =========================================================================
    // 3. REFERENCIAS AL DOM Y CACHÉ DE CELDAS
    // =========================================================================
    const boardElement = document.getElementById('board');
    const scoreElement = document.getElementById('score');
    const highScoreElement = document.getElementById('high-score');
    const linesElement = document.getElementById('lines');
    const levelElement = document.getElementById('level');
    const comboElement = document.getElementById('combo');
    const nextPieceElement = document.getElementById('next-piece');
    const nextPieceNameElement = document.getElementById('next-piece-name');
    const holdPieceElement = document.getElementById('hold-piece');
    const holdStatusElement = document.getElementById('hold-status');
    const pulsePercentElement = document.getElementById('pulse-percent');
    const pulseBarFill = document.getElementById('pulse-bar-fill');
    const pulseButton = document.getElementById('pulse-button');
    const chapterTitleElement = document.getElementById('chapter-title');
    const storyTransmissionElement = document.getElementById('story-transmission');
    const startButton = document.getElementById('start-button');
    const muteButton = document.getElementById('mute-button');
    const storyButton = document.getElementById('story-button');

    const boardOverlay = document.getElementById('board-overlay');
    const overlayTitle = document.getElementById('overlay-title');
    const overlayText = document.getElementById('overlay-text');
    const overlayActionBtn = document.getElementById('overlay-action-btn');
    const eventToast = document.getElementById('event-toast');

    const gameOverModal = document.getElementById('game-over-modal');
    const gameOverStory = document.getElementById('gameover-story');
    const finalScoreElement = document.getElementById('final-score');
    const finalLinesElement = document.getElementById('final-lines');
    const finalLevelElement = document.getElementById('final-level');
    const newRecordBadge = document.getElementById('new-record-badge');
    const restartButton = document.getElementById('restart-button');

    const storyModal = document.getElementById('story-modal');
    const chapterLogElement = document.getElementById('chapter-log');
    const closeStoryButton = document.getElementById('close-story-button');

    // Matrices cacheadas de elementos DOM (evita querySelector en el bucle)
    let boardCells = [];
    let nextCells = [];
    let holdCells = [];

    // =========================================================================
    // 4. MOTOR DE AUDIO (HTMLAudio CON VOLUMEN CORREGIDO + SINTETIZADOR WEB AUDIO)
    // =========================================================================
    let isMuted = localStorage.getItem(STORAGE_MUTED) === 'true';
    let audioCtx = null;

    const soundAssets = {
        lineClear: { src: 'sounds/mixkit-winning-a-coin-video-game-2069.wav', volume: 0.45 },
        bigClear: { src: 'sounds/mixkit-game-bonus-reached-2065.wav', volume: 0.55 },
        gameOver: { src: 'sounds/mixkit-funny-fail-low-tone-2876.wav', volume: 0.65 }
    };

    const audioPool = {
        lineClear: new Audio(soundAssets.lineClear.src),
        bigClear: new Audio(soundAssets.bigClear.src),
        gameOver: new Audio(soundAssets.gameOver.src)
    };
    audioPool.lineClear.volume = soundAssets.lineClear.volume;
    audioPool.bigClear.volume = soundAssets.bigClear.volume;
    audioPool.gameOver.volume = soundAssets.gameOver.volume;

    function playSample(key) {
        if (isMuted) return;
        const base = audioPool[key];
        const cfg = soundAssets[key];
        if (!base || !cfg) return;

        if (key === 'gameOver') {
            base.pause();
            base.currentTime = 0;
            base.volume = cfg.volume;
            base.play().catch(() => {});
            return;
        }

        // Clonar para permitir solapamiento y copiar explícitamente el volumen
        const clone = base.cloneNode();
        clone.volume = cfg.volume;
        clone.play().catch(() => {});
    }

    function stopGameOverSound() {
        audioPool.gameOver.pause();
        audioPool.gameOver.currentTime = 0;
    }

    function playSynthTone(freq, duration, type = 'sine', gainPeak = 0.08, endFreq = null) {
        if (isMuted) return;
        try {
            if (!audioCtx) {
                const AudioContextClass = window.AudioContext || window.webkitAudioContext;
                if (!AudioContextClass) return;
                audioCtx = new AudioContextClass();
            }
            if (audioCtx.state === 'suspended') {
                audioCtx.resume();
            }

            const now = audioCtx.currentTime;
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();

            osc.type = type;
            osc.frequency.setValueAtTime(freq, now);
            if (endFreq) {
                osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
            }

            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.linearRampToValueAtTime(gainPeak, now + 0.01);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start(now);
            osc.stop(now + duration + 0.02);
        } catch {
            // Ignorar si Web Audio no está disponible
        }
    }

    function updateMuteUI() {
        muteButton.textContent = isMuted ? '🔇 Silencio' : '🔊 Audio';
    }

    // =========================================================================
    // 5. ESTADO DEL JUEGO
    // =========================================================================
    let grid = createEmptyGrid();
    let score = 0;
    let highScore = Number(localStorage.getItem(STORAGE_HIGH_SCORE) || 0);
    let unlockedSector = Number(localStorage.getItem(STORAGE_UNLOCKED_SECTOR) || 1);
    let lines = 0;
    let level = 1;
    let combo = 0;
    let pulseCharge = 0;

    let isPlaying = false;
    let isPaused = false;
    let isGameOver = false;
    let pausedByStory = false;

    let bag = [];
    let currentPiece = null;
    let nextPiece = null;
    let heldPieceType = null;
    let heldPieceHasEnergy = false;
    let canHold = true;

    // Control del bucle requestAnimationFrame y Lock Delay
    let rafId = null;
    let lastTimestamp = 0;
    let dropAccumulator = 0;
    let dropInterval = getDropInterval(1);
    let lockTimer = 0;
    let lockResets = 0;
    let toastTimeout = null;

    // =========================================================================
    // 6. UTILIDADES DEL TABLERO Y PIEZAS
    // =========================================================================
    function createEmptyGrid() {
        return Array.from({ length: BOARD_HEIGHT }, () => Array(BOARD_WIDTH).fill(null));
    }

    function getDropInterval(currentLevel) {
        // Escala progresiva suave que sigue acelerando más allá del nivel 5
        return Math.max(90, Math.round(650 * Math.pow(0.85, currentLevel - 1)));
    }

    function cloneMatrix(matrix) {
        return matrix.map(row => [...row]);
    }

    function getFirstOccupiedRow(shape) {
        for (let r = 0; r < shape.length; r++) {
            if (shape[r].some(val => val > 0)) return r;
        }
        return 0;
    }

    function refillBag() {
        const keys = Object.keys(MODULES);
        // Fisher-Yates shuffle para bolsa equilibrada
        for (let i = keys.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [keys[i], keys[j]] = [keys[j], keys[i]];
        }
        bag.push(...keys);
    }

    function createPieceFromType(type, forceEnergy = null) {
        const def = MODULES[type];
        const shape = cloneMatrix(def.shape);

        // Decidir si el módulo incluye un Nodo de Energía brillante (valor 2)
        const energyChance = level >= 3 ? 0.45 : 0.28;
        const shouldHaveEnergy = forceEnergy !== null ? forceEnergy : Math.random() < energyChance;

        if (shouldHaveEnergy) {
            const solidCells = [];
            for (let r = 0; r < shape.length; r++) {
                for (let c = 0; c < shape[r].length; c++) {
                    if (shape[r][c] > 0) solidCells.push([r, c]);
                }
            }
            if (solidCells.length > 0) {
                const [er, ec] = solidCells[Math.floor(Math.random() * solidCells.length)];
                shape[er][ec] = 2;
            }
        }

        const firstRow = getFirstOccupiedRow(shape);
        return {
            type,
            label: def.label,
            color: def.color,
            shape,
            hasEnergy: shouldHaveEnergy,
            row: -firstRow,
            col: Math.floor((BOARD_WIDTH - shape[0].length) / 2)
        };
    }

    function drawFromBag() {
        if (bag.length === 0) refillBag();
        return createPieceFromType(bag.pop());
    }

    function rotateMatrixCW(matrix) {
        const n = matrix.length;
        const rotated = Array.from({ length: n }, () => Array(n).fill(0));
        for (let r = 0; r < n; r++) {
            for (let c = 0; c < n; c++) {
                rotated[c][n - 1 - r] = matrix[r][c];
            }
        }
        return rotated;
    }

    function isValidPosition(piece, offsetRow = 0, offsetCol = 0, testShape = piece.shape) {
        for (let r = 0; r < testShape.length; r++) {
            for (let c = 0; c < testShape[r].length; c++) {
                if (testShape[r][c] > 0) {
                    const targetRow = piece.row + r + offsetRow;
                    const targetCol = piece.col + c + offsetCol;

                    if (targetCol < 0 || targetCol >= BOARD_WIDTH || targetRow >= BOARD_HEIGHT) {
                        return false;
                    }
                    if (targetRow >= 0 && grid[targetRow][targetCol] !== null) {
                        return false;
                    }
                }
            }
        }
        return true;
    }

    function getGhostRow(piece) {
        let ghostOffset = 0;
        while (isValidPosition(piece, ghostOffset + 1, 0)) {
            ghostOffset++;
        }
        return piece.row + ghostOffset;
    }

    // =========================================================================
    // 7. INICIALIZACIÓN Y RENDERIZADO DEL DOM
    // =========================================================================
    function buildGridDOM(container, rows, cols) {
        container.innerHTML = '';
        const matrix = [];
        for (let r = 0; r < rows; r++) {
            const rowArr = [];
            for (let c = 0; c < cols; c++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                container.appendChild(cell);
                rowArr.push(cell);
            }
            matrix.push(rowArr);
        }
        return matrix;
    }

    function renderMiniGrid(cellMatrix, piece) {
        for (let r = 0; r < 4; r++) {
            for (let c = 0; c < 4; c++) {
                cellMatrix[r][c].className = 'cell';
            }
        }
        if (!piece) return;

        const shape = piece.shape;
        const offsetRow = Math.floor((4 - shape.length) / 2);
        const offsetCol = Math.floor((4 - shape[0].length) / 2);

        for (let r = 0; r < shape.length; r++) {
            for (let c = 0; c < shape[r].length; c++) {
                const val = shape[r][c];
                if (val > 0) {
                    const tr = offsetRow + r;
                    const tc = offsetCol + c;
                    if (tr >= 0 && tr < 4 && tc >= 0 && tc < 4) {
                        cellMatrix[tr][tc].classList.add('module', piece.color);
                        if (val === 2) {
                            cellMatrix[tr][tc].classList.add('energy-node');
                        }
                    }
                }
            }
        }
    }

    function renderBoard() {
        // 1. Pintar estado base del tablero fijado
        for (let r = 0; r < BOARD_HEIGHT; r++) {
            for (let c = 0; c < BOARD_WIDTH; c++) {
                const cellEl = boardCells[r][c];
                const data = grid[r][c];
                if (data) {
                    cellEl.className = data.energy
                        ? `cell module ${data.color} energy-node`
                        : `cell module ${data.color}`;
                } else {
                    cellEl.className = 'cell';
                }
            }
        }

        if (!currentPiece || isGameOver) return;

        // 2. Pintar proyección fantasma (Ghost Piece)
        const ghostRow = getGhostRow(currentPiece);
        if (ghostRow > currentPiece.row) {
            for (let r = 0; r < currentPiece.shape.length; r++) {
                for (let c = 0; c < currentPiece.shape[r].length; c++) {
                    if (currentPiece.shape[r][c] > 0) {
                        const tr = ghostRow + r;
                        const tc = currentPiece.col + c;
                        if (tr >= 0 && tr < BOARD_HEIGHT && tc >= 0 && tc < BOARD_WIDTH) {
                            boardCells[tr][tc].classList.add('ghost');
                        }
                    }
                }
            }
        }

        // 3. Pintar módulo activo
        for (let r = 0; r < currentPiece.shape.length; r++) {
            for (let c = 0; c < currentPiece.shape[r].length; c++) {
                const val = currentPiece.shape[r][c];
                if (val > 0) {
                    const tr = currentPiece.row + r;
                    const tc = currentPiece.col + c;
                    if (tr >= 0 && tr < BOARD_HEIGHT && tc >= 0 && tc < BOARD_WIDTH) {
                        const cellEl = boardCells[tr][tc];
                        cellEl.className = val === 2
                            ? `cell module ${currentPiece.color} energy-node`
                            : `cell module ${currentPiece.color}`;
                    }
                }
            }
        }
    }

    function updateHUD() {
        scoreElement.textContent = score.toLocaleString('es-ES');
        highScoreElement.textContent = highScore.toLocaleString('es-ES');
        linesElement.textContent = lines;
        levelElement.textContent = level;
        comboElement.textContent = `x${combo}`;

        // Reserva
        holdStatusElement.textContent = canHold ? 'Lista' : 'Usada';
        holdStatusElement.className = canHold ? 'badge' : 'badge locked';
        if (heldPieceType) {
            renderMiniGrid(holdCells, createPieceFromType(heldPieceType, heldPieceHasEnergy));
        } else {
            renderMiniGrid(holdCells, null);
        }

        // Siguiente módulo
        if (nextPiece) {
            nextPieceNameElement.textContent = nextPiece.label;
            renderMiniGrid(nextCells, nextPiece);
        } else {
            nextPieceNameElement.textContent = '—';
            renderMiniGrid(nextCells, null);
        }

        // Pulso Estabilizador
        const clampedPulse = Math.min(100, Math.round(pulseCharge));
        pulsePercentElement.textContent = `${clampedPulse}%`;
        pulseBarFill.style.width = `${clampedPulse}%`;
        const pulseReady = clampedPulse >= 100 && isPlaying && !isPaused && !isGameOver;
        pulseButton.disabled = !pulseReady;
        pulseBarFill.classList.toggle('ready', clampedPulse >= 100);
        pulseButton.classList.toggle('ready', pulseReady);
    }

    function updateStoryUI() {
        const chapter = CHAPTERS[Math.min(level - 1, CHAPTERS.length - 1)];
        chapterTitleElement.textContent = chapter.title;
        storyTransmissionElement.textContent = chapter.transmission;
    }

    function renderChapterLog() {
        chapterLogElement.innerHTML = '';
        CHAPTERS.forEach(ch => {
            const isUnlocked = ch.sector <= unlockedSector;
            const item = document.createElement('div');
            item.className = isUnlocked ? 'chapter-item' : 'chapter-item locked';
            const title = document.createElement('h3');
            title.textContent = isUnlocked ? ch.title : `Sector ${ch.sector} · [DATOS BLOQUEADOS]`;
            const body = document.createElement('p');
            body.textContent = isUnlocked
                ? ch.log
                : `Alcanza el Sector ${ch.sector} para descifrar esta transmisión de Aethelgard.`;
            item.appendChild(title);
            item.appendChild(body);
            chapterLogElement.appendChild(item);
        });
    }

    function showToast(message) {
        eventToast.textContent = message;
        eventToast.classList.add('show');
        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => {
            eventToast.classList.remove('show');
        }, 1900);
    }

    function showOverlay(title, text, buttonLabel) {
        overlayTitle.textContent = title;
        overlayText.textContent = text;
        overlayActionBtn.textContent = buttonLabel;
        boardOverlay.classList.add('visible');
    }

    function hideOverlay() {
        boardOverlay.classList.remove('visible');
    }

    // =========================================================================
    // 8. ACCIONES DEL JUGADOR Y MECÁNICAS EXTRA
    // =========================================================================
    function resetLockIfGrounded() {
        if (!currentPiece) return;
        if (!isValidPosition(currentPiece, 1, 0) && lockResets < MAX_LOCK_RESETS) {
            lockTimer = 0;
            lockResets++;
        }
    }

    function moveHorizontal(deltaCol) {
        if (!canControlPiece()) return;
        if (isValidPosition(currentPiece, 0, deltaCol)) {
            currentPiece.col += deltaCol;
            resetLockIfGrounded();
            renderBoard();
        }
    }

    function softDrop(byPlayer = true) {
        if (!canControlPiece()) return false;
        if (isValidPosition(currentPiece, 1, 0)) {
            currentPiece.row += 1;
            dropAccumulator = 0;
            lockTimer = 0;
            if (byPlayer) {
                addScore(1);
            }
            renderBoard();
            return true;
        }
        return false;
    }

    function hardDrop() {
        if (!canControlPiece()) return;
        let droppedRows = 0;
        while (isValidPosition(currentPiece, 1, 0)) {
            currentPiece.row += 1;
            droppedRows++;
        }
        if (droppedRows > 0) {
            addScore(droppedRows * 2);
        }
        playSynthTone(160, 0.08, 'triangle', 0.1, 90);
        lockPiece();
    }

    function rotateCurrentPiece() {
        if (!canControlPiece()) return;
        if (currentPiece.type === 'NUCLEO' || currentPiece.type === 'CRUZ') {
            // Simétricos: no requieren rotar
            return;
        }

        const rotatedShape = rotateMatrixCW(currentPiece.shape);
        for (const [dx, dy] of KICK_OFFSETS) {
            if (isValidPosition(currentPiece, dy, dx, rotatedShape)) {
                currentPiece.shape = rotatedShape;
                currentPiece.col += dx;
                currentPiece.row += dy;
                resetLockIfGrounded();
                playSynthTone(420, 0.045, 'sine', 0.05, 560);
                renderBoard();
                return;
            }
        }
    }

    function holdCurrentPiece() {
        if (!canControlPiece() || !canHold) return;

        const outgoingType = currentPiece.type;
        const outgoingEnergy = currentPiece.hasEnergy;

        if (heldPieceType) {
            currentPiece = createPieceFromType(heldPieceType, heldPieceHasEnergy);
        } else {
            currentPiece = nextPiece;
            nextPiece = drawFromBag();
        }

        heldPieceType = outgoingType;
        heldPieceHasEnergy = outgoingEnergy;
        canHold = false;
        dropAccumulator = 0;
        lockTimer = 0;
        lockResets = 0;

        if (!isValidPosition(currentPiece, 0, 0)) {
            triggerGameOver();
            return;
        }

        playSynthTone(320, 0.07, 'triangle', 0.06, 480);
        updateHUD();
        renderBoard();
    }

    function activatePulse() {
        if (!isPlaying || isPaused || isGameOver || pulseCharge < 100) return;

        // Verificar que exista al menos un bloque en las 2 filas inferiores
        const hasBlocksAtBottom = [BOARD_HEIGHT - 1, BOARD_HEIGHT - 2].some(r =>
            grid[r].some(cell => cell !== null)
        );
        if (!hasBlocksAtBottom) {
            showToast('No hay estratos inferiores que purgar');
            return;
        }

        // Eliminar las 2 filas inferiores e insertar 2 filas vacías arriba
        grid.splice(BOARD_HEIGHT - 2, 2);
        grid.unshift(Array(BOARD_WIDTH).fill(null), Array(BOARD_WIDTH).fill(null));

        pulseCharge = 0;
        const bonus = 400 * level;
        addScore(bonus);

        // Efectos visuales y sonoros
        boardElement.classList.remove('pulse-shake');
        void boardElement.offsetWidth; // Reiniciar animación CSS
        boardElement.classList.add('pulse-shake');

        playSample('bigClear');
        playSynthTone(520, 0.28, 'sawtooth', 0.09, 110);
        showToast(`⚡ PULSO ESTABILIZADOR · +${bonus}`);

        updateHUD();
        renderBoard();
    }

    // =========================================================================
    // 9. FIJACIÓN, LIMPIEZA DE CAPAS, PUNTUACIÓN Y PROGRESIÓN
    // =========================================================================
    function addScore(points) {
        score += points;
        if (score > highScore) {
            highScore = score;
            localStorage.setItem(STORAGE_HIGH_SCORE, String(highScore));
        }
        scoreElement.textContent = score.toLocaleString('es-ES');
        highScoreElement.textContent = highScore.toLocaleString('es-ES');
    }

    function lockPiece() {
        if (!currentPiece) return;

        let overflowedTop = false;
        for (let r = 0; r < currentPiece.shape.length; r++) {
            for (let c = 0; c < currentPiece.shape[r].length; c++) {
                const val = currentPiece.shape[r][c];
                if (val > 0) {
                    const tr = currentPiece.row + r;
                    const tc = currentPiece.col + c;
                    if (tr < 0) {
                        overflowedTop = true;
                    } else if (tr < BOARD_HEIGHT && tc >= 0 && tc < BOARD_WIDTH) {
                        grid[tr][tc] = {
                            color: currentPiece.color,
                            energy: val === 2
                        };
                    }
                }
            }
        }

        if (overflowedTop) {
            renderBoard();
            triggerGameOver();
            return;
        }

        playSynthTone(190, 0.05, 'sine', 0.05, 130);
        clearCompletedLines();
        canHold = true;
        spawnNextPiece();
    }

    function clearCompletedLines() {
        let clearedCount = 0;
        let energyNodesCleared = 0;

        for (let r = BOARD_HEIGHT - 1; r >= 0; r--) {
            if (grid[r].every(cell => cell !== null)) {
                energyNodesCleared += grid[r].filter(cell => cell && cell.energy).length;
                grid.splice(r, 1);
                grid.unshift(Array(BOARD_WIDTH).fill(null));
                clearedCount++;
                r++;
            }
        }

        if (clearedCount === 0) {
            combo = 0;
            updateHUD();
            return;
        }

        combo++;

        // Puntuación: soporta hasta 5 capas simultáneas (por módulos de 5 nodos)
        const basePoints = [0, 120, 320, 600, 1000, 1500];
        const lineScore = (basePoints[Math.min(clearedCount, 5)]) * level;
        const comboBonus = combo > 1 ? 75 * (combo - 1) * level : 0;
        const energyBonus = energyNodesCleared * 150;
        addScore(lineScore + comboBonus + energyBonus);

        // Cargar Pulso Estabilizador
        const gainedCharge = clearedCount * 18 + (combo > 1 ? 10 : 0) + energyNodesCleared * 25;
        const wasReady = pulseCharge >= 100;
        pulseCharge = Math.min(100, pulseCharge + gainedCharge);

        // Sonido y notificaciones
        if (clearedCount >= 3) {
            playSample('bigClear');
            showToast(`RESONANCIA x${clearedCount} · +${lineScore + comboBonus + energyBonus}`);
        } else {
            playSample('lineClear');
            if (combo >= 2) {
                showToast(`COMBO x${combo} · +${lineScore + comboBonus + energyBonus}`);
            } else if (energyNodesCleared > 0) {
                showToast(`✦ NODO DE ENERGÍA · +${gainedCharge}% PULSO`);
            }
        }

        if (!wasReady && pulseCharge >= 100) {
            playSynthTone(660, 0.18, 'triangle', 0.08, 990);
            showToast('⚡ ¡PULSO ESTABILIZADOR LISTO! (E)');
        }

        // Progresión de Sectores / Historia
        lines += clearedCount;
        const newLevel = Math.floor(lines / LINES_PER_SECTOR) + 1;
        if (newLevel > level) {
            level = newLevel;
            dropInterval = getDropInterval(level);
            if (level > unlockedSector) {
                unlockedSector = level;
                localStorage.setItem(STORAGE_UNLOCKED_SECTOR, String(unlockedSector));
            }
            updateStoryUI();
            playSynthTone(523.25, 0.22, 'sine', 0.09, 783.99);
            const ch = CHAPTERS[Math.min(level - 1, CHAPTERS.length - 1)];
            showToast(`▲ ${ch.title.toUpperCase()}`);
        }

        updateHUD();
    }

    function spawnNextPiece() {
        currentPiece = nextPiece || drawFromBag();
        nextPiece = drawFromBag();
        dropAccumulator = 0;
        lockTimer = 0;
        lockResets = 0;

        updateHUD();

        if (!isValidPosition(currentPiece, 0, 0)) {
            renderBoard();
            triggerGameOver();
            return;
        }

        renderBoard();
    }

    // =========================================================================
    // 10. CICLO DE VIDA (INICIAR, PAUSAR, GAME OVER, LOOP)
    // =========================================================================
    function canControlPiece() {
        return isPlaying && !isPaused && !isGameOver && currentPiece !== null;
    }

    function updateLoop(timestamp) {
        if (!isPlaying || isPaused || isGameOver) {
            rafId = null;
            return;
        }

        if (!lastTimestamp) lastTimestamp = timestamp;
        const delta = Math.min(timestamp - lastTimestamp, 120);
        lastTimestamp = timestamp;

        if (currentPiece) {
            const grounded = !isValidPosition(currentPiece, 1, 0);
            if (grounded) {
                lockTimer += delta;
                if (lockTimer >= LOCK_DELAY_MS) {
                    lockPiece();
                }
            } else {
                lockTimer = 0;
                dropAccumulator += delta;
                if (dropAccumulator >= dropInterval) {
                    dropAccumulator -= dropInterval;
                    softDrop(false);
                }
            }
        }

        if (isPlaying && !isPaused && !isGameOver) {
            rafId = requestAnimationFrame(updateLoop);
        }
    }

    function startLoop() {
        if (rafId) cancelAnimationFrame(rafId);
        lastTimestamp = 0;
        rafId = requestAnimationFrame(updateLoop);
    }

    function stopLoop() {
        if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
    }

    function startGame() {
        stopLoop();
        stopGameOverSound();

        const previousRecord = highScore;
        grid = createEmptyGrid();
        score = 0;
        lines = 0;
        level = 1;
        combo = 0;
        pulseCharge = 0;
        dropInterval = getDropInterval(1);
        bag = [];
        heldPieceType = null;
        heldPieceHasEnergy = false;
        canHold = true;
        isPlaying = true;
        isPaused = false;
        isGameOver = false;
        pausedByStory = false;

        // Guardar récord previo en dataset para detectar si se rompe en esta partida
        boardElement.dataset.startRecord = String(previousRecord);

        gameOverModal.classList.remove('open');
        storyModal.classList.remove('open');
        hideOverlay();

        startButton.textContent = 'Pausar';
        updateStoryUI();

        nextPiece = drawFromBag();
        spawnNextPiece();
        startLoop();
        boardElement.focus();
    }

    function togglePause(forcePause = null) {
        if (!isPlaying || isGameOver) return;

        const nextState = forcePause !== null ? forcePause : !isPaused;
        if (nextState === isPaused) return;

        isPaused = nextState;
        if (isPaused) {
            stopLoop();
            startButton.textContent = 'Reanudar';
            showOverlay(
                'Protocolo en Pausa',
                'El campo magnético mantiene los módulos suspendidos hasta tu regreso.',
                'Reanudar'
            );
        } else {
            hideOverlay();
            startButton.textContent = 'Pausar';
            startLoop();
            boardElement.focus();
        }
        updateHUD();
    }

    function triggerGameOver() {
        isGameOver = true;
        isPlaying = false;
        isPaused = false;
        stopLoop();

        startButton.textContent = 'Iniciar';
        finalScoreElement.textContent = score.toLocaleString('es-ES');
        finalLinesElement.textContent = lines;
        finalLevelElement.textContent = level;

        const startRecord = Number(boardElement.dataset.startRecord || 0);
        const brokeRecord = score > startRecord && score > 0;
        newRecordBadge.classList.toggle('hidden', !brokeRecord);

        if (level >= 5) {
            gameOverStory.textContent = '¡Hazaña heroica! Mantuviste estable el corazón de Aethelgard mucho más allá de los límites previstos.';
        } else if (level >= 3) {
            gameOverStory.textContent = 'Resististe la tormenta de plasma y salvaste los sectores superiores. El reactor espera un nuevo intento.';
        } else {
            gameOverStory.textContent = 'La presión gravitacional superó el umbral crítico. Ajusta tu estrategia con la Reserva y el Pulso Estabilizador.';
        }

        gameOverModal.classList.add('open');
        playSample('gameOver');
        updateHUD();
    }

    // =========================================================================
    // 11. EVENTOS DE TECLADO, BOTONES Y CONTROLES TÁCTILES
    // =========================================================================
    function openStoryModal() {
        if (isPlaying && !isPaused && !isGameOver) {
            pausedByStory = true;
            togglePause(true);
        }
        renderChapterLog();
        storyModal.classList.add('open');
    }

    function closeStoryModal() {
        storyModal.classList.remove('open');
        if (pausedByStory && isPlaying && isPaused && !isGameOver) {
            pausedByStory = false;
            togglePause(false);
        }
    }

    function setupEvents() {
        document.addEventListener('keydown', e => {
            // Atajos globales seguros
            if (e.key === 'm' || e.key === 'M') {
                isMuted = !isMuted;
                localStorage.setItem(STORAGE_MUTED, String(isMuted));
                updateMuteUI();
                return;
            }

            if (e.key === 'Escape' && storyModal.classList.contains('open')) {
                closeStoryModal();
                return;
            }

            if (e.key === 'p' || e.key === 'P') {
                if (isPlaying && !isGameOver && !storyModal.classList.contains('open')) {
                    togglePause();
                    e.preventDefault();
                }
                return;
            }

            if (e.key === 'Enter' && (!isPlaying || isGameOver) && !storyModal.classList.contains('open')) {
                startGame();
                e.preventDefault();
                return;
            }

            // Bloquear controles de juego si la partida no está activa
            if (!canControlPiece()) return;

            switch (e.key) {
                case 'ArrowLeft':
                case 'a':
                case 'A':
                    moveHorizontal(-1);
                    e.preventDefault();
                    break;
                case 'ArrowRight':
                case 'd':
                case 'D':
                    moveHorizontal(1);
                    e.preventDefault();
                    break;
                case 'ArrowDown':
                case 's':
                case 'S':
                    softDrop(true);
                    e.preventDefault();
                    break;
                case 'ArrowUp':
                case 'x':
                case 'X':
                case 'w':
                case 'W':
                    rotateCurrentPiece();
                    e.preventDefault();
                    break;
                case ' ':
                    hardDrop();
                    e.preventDefault();
                    break;
                case 'c':
                case 'C':
                case 'Shift':
                    holdCurrentPiece();
                    e.preventDefault();
                    break;
                case 'e':
                case 'E':
                    activatePulse();
                    e.preventDefault();
                    break;
            }
        });

        startButton.addEventListener('click', () => {
            startButton.blur();
            if (!isPlaying || isGameOver) {
                startGame();
            } else {
                togglePause();
            }
        });

        overlayActionBtn.addEventListener('click', () => {
            overlayActionBtn.blur();
            if (!isPlaying || isGameOver) {
                startGame();
            } else if (isPaused) {
                togglePause(false);
            }
        });

        restartButton.addEventListener('click', () => {
            restartButton.blur();
            startGame();
        });

        pulseButton.addEventListener('click', () => {
            pulseButton.blur();
            activatePulse();
        });

        muteButton.addEventListener('click', () => {
            muteButton.blur();
            isMuted = !isMuted;
            localStorage.setItem(STORAGE_MUTED, String(isMuted));
            updateMuteUI();
        });

        storyButton.addEventListener('click', () => {
            storyButton.blur();
            openStoryModal();
        });

        closeStoryButton.addEventListener('click', closeStoryModal);
        storyModal.addEventListener('click', e => {
            if (e.target === storyModal) closeStoryModal();
        });

        // Controles táctiles
        document.querySelectorAll('.touch-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                btn.blur();
                const action = btn.dataset.action;
                if (!canControlPiece()) return;
                switch (action) {
                    case 'left': moveHorizontal(-1); break;
                    case 'right': moveHorizontal(1); break;
                    case 'down': softDrop(true); break;
                    case 'rotate': rotateCurrentPiece(); break;
                    case 'drop': hardDrop(); break;
                    case 'hold': holdCurrentPiece(); break;
                    case 'pulse': activatePulse(); break;
                }
            });
        });

        // Pausar automáticamente al cambiar de pestaña para evitar pérdidas injustas
        document.addEventListener('visibilitychange', () => {
            if (document.hidden && isPlaying && !isPaused && !isGameOver) {
                togglePause(true);
            }
        });
    }

    // =========================================================================
    // 12. ARRANQUE INICIAL
    // =========================================================================
    function initialize() {
        boardCells = buildGridDOM(boardElement, BOARD_HEIGHT, BOARD_WIDTH);
        nextCells = buildGridDOM(nextPieceElement, 4, 4);
        holdCells = buildGridDOM(holdPieceElement, 4, 4);

        updateMuteUI();
        updateStoryUI();
        updateHUD();
        setupEvents();
        showOverlay(
            'Reactor en Espera',
            'Ensambla los 8 módulos cristalizados (de 1, 2, 3 y 5 nodos) en capas completas para estabilizar Aethelgard.',
            'Iniciar Protocolo'
        );
    }

    initialize();
});
