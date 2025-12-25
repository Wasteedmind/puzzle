/* ================== CONFIGURACIÓN ================== */

const ROWS = 6;
const COLS = 6;

const EMPTY_TARGET = 36;   // El número que debe quedar libre al ganar
const LAST_NUMBER = 35;

const TIME_LIMIT = 5;          // ⏱ 5 segundos
const PAUSE_BETWEEN = 2000;    // ⏳ 2 segundos entre rondas
const REQUIRED_WINS = 3;       // ✔ 3 aciertos seguidos

const MIN_MOVES = 6;           // 🧠 mínimo
const MAX_MOVES = 8;           // 🧠 máximo (completable en 5s)

/* ================== ESTADO ================== */

let puzzle = [];
let emptyIndex = 35;
let timeLeft = TIME_LIMIT;
let timer = null;

let streak = 0;
let locked = false;

/* ================== DOM ================== */

const board = document.getElementById("board");
const result = document.getElementById("result");
const timeBar = document.getElementById("timebar");

/* ================== UTILIDADES ================== */

function neighbors(index) {
    const n = [];
    const r = Math.floor(index / COLS);
    const c = index % COLS;

    if (r > 0) n.push(index - COLS);        // arriba
    if (r < ROWS - 1) n.push(index + COLS); // abajo
    if (c > 0) n.push(index - 1);           // izquierda
    if (c < COLS - 1) n.push(index + 1);    // derecha

    return n;
}

/* ================== SHUFFLE COMPLETABLE ================== */

function shuffleControlled() {
    const moves =
        Math.floor(Math.random() * (MAX_MOVES - MIN_MOVES + 1)) + MIN_MOVES;

    let lastIndex = null;

    for (let i = 0; i < moves; i++) {
        let options = neighbors(emptyIndex).filter(n => n !== lastIndex);

        const swap = options[Math.floor(Math.random() * options.length)];
        [puzzle[emptyIndex], puzzle[swap]] = [puzzle[swap], puzzle[emptyIndex]];

        lastIndex = emptyIndex;
        emptyIndex = swap;
    }
}

/* ================== INICIALIZACIÓN ================== */

function initPuzzle() {
    puzzle = [];
    for (let i = 1; i <= LAST_NUMBER; i++) {
        puzzle.push(i);
    }
    puzzle.push(EMPTY_TARGET);   // 36 como ficha normal
    emptyIndex = 35;             // hueco inicial abajo derecha

    shuffleControlled();
}

function startRound() {
    locked = false;
    initPuzzle();
    timeLeft = TIME_LIMIT;
    render();
    updateTimeBar();
    startTimer();
}

/* ================== RENDER ================== */

function render() {
    board.innerHTML = "";

    puzzle.forEach((value, index) => {
        const tile = document.createElement("div");

        if (index === emptyIndex) {
            tile.className = "tile empty";
        } else {
            tile.className = "tile";
            tile.textContent = value;
            tile.onclick = () => move(index);
        }

        board.appendChild(tile);
    });
}

/* ================== LÓGICA DE JUEGO ================== */

function move(index) {
    if (locked) return;
    if (!neighbors(emptyIndex).includes(index)) return;

    [puzzle[emptyIndex], puzzle[index]] = [puzzle[index], puzzle[emptyIndex]];
    emptyIndex = index;

    render();
    checkSolved();
}

function checkSolved() {
    // 1 → 35 deben estar ordenados
    for (let i = 0; i < LAST_NUMBER; i++) {
        if (puzzle[i] !== i + 1) return;
    }

    // El hueco debe ser el 36 y estar abajo a la derecha
    if (emptyIndex !== 35) return;
    if (puzzle[35] !== EMPTY_TARGET) return;

    locked = true;
    clearInterval(timer);
    streak++;

    if (streak >= REQUIRED_WINS) {
        result.textContent = "✔ COMPLETADO (3/3)";
        return;
    }

    result.textContent = `✔ Correcto (${streak}/3)`;
    setTimeout(() => {
        result.textContent = "";
        startRound();
    }, PAUSE_BETWEEN);
}

function failRound() {
    locked = true;
    clearInterval(timer);
    streak = 0;

    result.textContent = "✖ Fallaste – Reiniciando";
    setTimeout(() => {
        result.textContent = "";
        startRound();
    }, PAUSE_BETWEEN);
}

/* ================== BARRA DE TIEMPO ================== */

function updateTimeBar() {
    timeBar.innerHTML = "";

    const TOTAL_BLOCKS = 24;
    const activeBlocks = Math.ceil((timeLeft / TIME_LIMIT) * TOTAL_BLOCKS);

    for (let i = 0; i < TOTAL_BLOCKS; i++) {
        const block = document.createElement("div");
        block.className = "time-block";
        if (i >= activeBlocks) block.classList.add("off");
        timeBar.appendChild(block);
    }
}

function startTimer() {
    clearInterval(timer);

    timer = setInterval(() => {
        timeLeft--;
        updateTimeBar();

        if (timeLeft <= 0) {
            failRound();
        }
    }, 1000);
}

/* ================== ARRANQUE AUTOMÁTICO ================== */

startRound();
