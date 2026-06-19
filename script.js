// Состояние игры
let gameBoard = ['', '', '', '', '', '', '', '', ''];
let currentPlayer = 'X';       // X – игрок, O – бот
let gameActive = true;
let moveCount = 0;
let isBotThinking = false;     // флаг, чтобы бот не ходил дважды

// Счёт (загружается из localStorage)
let scores = {
    winsX: 0,
    winsO: 0,
    draws: 0
};

// Победные комбинации
const winningConditions = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
];

// Получаем кнопки и изображения
const buttons = [
    document.getElementById('but-1'),
    document.getElementById('but-2'),
    document.getElementById('but-3'),
    document.getElementById('but-4'),
    document.getElementById('but-5'),
    document.getElementById('but-6'),
    document.getElementById('but-7'),
    document.getElementById('but-8'),
    document.getElementById('but-9')
];

const images = [
    document.getElementById('img-1'),
    document.getElementById('img-2'),
    document.getElementById('img-3'),
    document.getElementById('img-4'),
    document.getElementById('img-5'),
    document.getElementById('img-6'),
    document.getElementById('img-7'),
    document.getElementById('img-8'),
    document.getElementById('img-9')
];

// ---------- Работа со счётом ----------
function loadScores() {
    const saved = localStorage.getItem('ticTacToeScores');
    if (saved) {
        scores = JSON.parse(saved);
    }
    updateScoreDisplay();
}

function saveScores() {
    localStorage.setItem('ticTacToeScores', JSON.stringify(scores));
    updateScoreDisplay();
}

function updateScoreDisplay() {
    document.getElementById('scoreX').textContent = scores.winsX;
    document.getElementById('scoreO').textContent = scores.winsO;
    document.getElementById('scoreDraws').textContent = scores.draws;
}

// ---------- Основные игровые функции ----------
function handleCellClick(clickedIndex) {
    // Ход только для игрока (X), игра активна, ячейка свободна, бот не думает
    if (!gameActive || gameBoard[clickedIndex] !== '' || currentPlayer !== 'X' || isBotThinking) {
        return;
    }

    // Игрок делает ход
    makeMove(clickedIndex);

    // Если игра не закончена, передаём ход боту (O)
    if (gameActive) {
        currentPlayer = 'O';   // формально меняем, но бот всё равно ходит
        setTimeout(botMove, 400); // задержка для имитации мышления
    }
}

// Универсальная функция хода (обновляет доску, проверяет результат)
function makeMove(index) {
    // Обновляем массив и изображение
    gameBoard[index] = currentPlayer;
    updateImage(index, currentPlayer);
    buttons[index].disabled = true;
    buttons[index].classList.add('disabled');
    moveCount++;   // увеличиваем счётчик ходов

    // Проверяем победу или ничью
    checkResult();
}

// Обновление изображения
function updateImage(index, player) {
    const img = images[index];
    img.src = player === 'X' ? './images/x.png' : './images/o.png';
    img.style.width = '150px';
    img.style.height = '150px';
}

// Проверка результата
function checkResult() {
    // Проверка победы
    for (let i = 0; i < winningConditions.length; i++) {
        const [a, b, c] = winningConditions[i];
        const val = gameBoard[a];
        if (val && val === gameBoard[b] && val === gameBoard[c]) {
            gameActive = false;
            // Обновляем счёт
            if (val === 'X') {
                scores.winsX++;
                alert('Игрок (X) выиграл!');
            } else {
                scores.winsO++;
                alert('Бот (O) выиграл!');
            }
            saveScores();
            return;
        }
    }

    // Ничья
    if (moveCount === 9) {
        gameActive = false;
        scores.draws++;
        saveScores();
        alert('Ничья!');
    }
}

// ---------- Бот ----------
function botMove() {
    // Если игра уже не активна или бот не должен ходить – выходим
    if (!gameActive || currentPlayer !== 'O' || isBotThinking) {
        return;
    }

    isBotThinking = true;

    // Собираем свободные индексы
    const freeIndices = gameBoard
        .map((cell, index) => cell === '' ? index : null)
        .filter(idx => idx !== null);

    if (freeIndices.length === 0) {
        isBotThinking = false;
        return;
    }

    // Случайный выбор (можно улучшить до минимакса)
    const randomIndex = freeIndices[Math.floor(Math.random() * freeIndices.length)];

    // Бот делает ход
    makeMove(randomIndex);

    // Если игра не закончена, передаём ход игроку (X)
    if (gameActive) {
        currentPlayer = 'X';
    }

    isBotThinking = false;
}

// ---------- Инициализация ----------
function attachEventListeners() {
    buttons.forEach((button, index) => {
        button.addEventListener('click', () => handleCellClick(index));
    });
}

function initGame() {
    loadScores();            // загружаем счёт
    attachEventListeners();
}

document.addEventListener('DOMContentLoaded', initGame);