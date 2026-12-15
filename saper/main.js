(function () {
    'use strict';

    let width = 12;
    let height = 12;
    let mineCount = 20;
    let gameStarted = false;
    let gameStopped = false;

    let mapDiv = document.querySelector('.map');
    let resultDiv = document.querySelector('.minesweeper__result');
    let restartButton = document.querySelector('.minesweeper__restart');

    if (!mapDiv) {
        return;
    }

    mapDiv.style.setProperty('--width', width);

    function dispatchGameEvent(name, detail) {
        document.dispatchEvent(new CustomEvent(name, { detail: detail }));
    }

    let cells = [];
    let mineMap = [];
    let numberMap = [];

    let currentMineCount = 0;
    let flagsCount = 0;
    let openedCount = 0;
    let cursorX = 0;
    let cursorY = 0;

    for (let y = 0; y < height; y++) {
        let row = [];
        mineMap[y] = [];
        numberMap[y] = [];
        for (let x = 0; x < width; x++) {
            let cell = document.createElement('div');
            cell.classList.add('map__cell');
            cell.dataset.x = x;
            cell.dataset.y = y;
            mapDiv.append(cell);
            row.push(cell);
            mineMap[y][x] = 0;
            numberMap[y][x] = 0;
        }
        cells.push(row);
    }

    function setIcon(cell, src, alt) {
        let img = document.createElement('img');
        img.classList.add('map__icon');
        img.src = src;
        img.alt = alt;
        cell.append(img);
    }

    function updateResult() {
        if (resultDiv) {
            resultDiv.textContent = 'Осталось мин: ' + (mineCount - flagsCount);
        }
    }

    function updateCursor() {
        cells.forEach(function (row) {
            row.forEach(function (cell) {
                cell.classList.remove('map__cell--current');
            });
        });
        cells[cursorY][cursorX].classList.add('map__cell--current');
    }

    function resetGame() {
        gameStarted = false;
        gameStopped = false;
        currentMineCount = 0;
        flagsCount = 0;
        openedCount = 0;
        cursorX = 0;
        cursorY = 0;

        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                let cell = cells[y][x];
                cell.className = 'map__cell';
                cell.textContent = '';
                delete cell.dataset.number;
                mineMap[y][x] = 0;
                numberMap[y][x] = 0;
            }
        }

        updateCursor();
        updateResult();
    }

    function generateMines(notX, notY) {
        while (currentMineCount < mineCount) {
            let x = Math.floor(Math.random() * width);
            let y = Math.floor(Math.random() * height);

            if (x === notX && y === notY) {
                continue;
            }
            if (mineMap[y][x]) {
                continue;
            }

            mineMap[y][x] = 1;
            currentMineCount++;
        }
        calcNumbers();
    }

    function calcNumbers() {
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                let n = 0;
                for (let dy = -1; dy <= 1; dy++) {
                    for (let dx = -1; dx <= 1; dx++) {
                        let nx = x + dx;
                        let ny = y + dy;
                        if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
                            if (mineMap[ny][nx]) {
                                n++;
                            }
                        }
                    }
                }
                numberMap[y][x] = n;
            }
        }
    }

    function revealMines() {
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                if (!mineMap[y][x]) {
                    continue;
                }

                let cell = cells[y][x];
                if (cell.querySelector('.map__icon')) {
                    continue;
                }

                cell.classList.add('map__cell--mined');
                setIcon(cell, 'images/bomb.svg', 'мина');
            }
        }
    }

    function gameOver() {
        dispatchGameEvent('mine.end', { result: 'lose' });
    }

    function checkWin() {
        if (openedCount === width * height - mineCount) {
            dispatchGameEvent('mine.end', { result: 'win' });
        }
    }

    function openSafeCell(x, y) {
        let cell = cells[y][x];

        if (cell.classList.contains('map__cell--open') ||
            cell.classList.contains('map__cell--flagged')) {
            return;
        }

        cell.classList.add('map__cell--open');
        openedCount++;

        let n = numberMap[y][x];
        if (n > 0) {
            cell.textContent = n;
            cell.dataset.number = n;
            return;
        }

        for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
                if (dx === 0 && dy === 0) {
                    continue;
                }
                let nx = x + dx;
                let ny = y + dy;
                if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
                    openSafeCell(nx, ny);
                }
            }
        }
    }

    function openCell(x, y) {
        if (gameStopped) {
            return;
        }

        let cell = cells[y][x];
        if (cell.classList.contains('map__cell--open') ||
            cell.classList.contains('map__cell--flagged')) {
            return;
        }

        if (mineMap[y][x]) {
            cell.classList.add('map__cell--open', 'map__cell--mined');
            setIcon(cell, 'images/bomb.svg', 'мина');
            gameOver();
            return;
        }

        openSafeCell(x, y);
        checkWin();
    }

    function toggleFlag(x, y) {
        if (gameStopped) {
            return;
        }

        let cell = cells[y][x];
        if (cell.classList.contains('map__cell--open')) {
            return;
        }

        if (cell.classList.contains('map__cell--flagged')) {
            cell.classList.remove('map__cell--flagged');
            let icon = cell.querySelector('.map__icon');
            if (icon) {
                icon.remove();
            }
            flagsCount--;
        } else {
            if (flagsCount >= mineCount) {
                return;
            }
            cell.classList.add('map__cell--flagged');
            setIcon(cell, 'images/flag.svg', 'флаг');
            flagsCount++;
        }

        updateResult();
    }

    function handleMove(x, y, action) {
        if (gameStopped) {
            return;
        }

        cursorX = x;
        cursorY = y;
        updateCursor();
        dispatchGameEvent('mine.step', { x: x, y: y, action: action });
    }

    document.addEventListener('mine.start', function (e) {
        if (gameStarted || gameStopped) {
            return;
        }

        gameStarted = true;
        generateMines(e.detail.x, e.detail.y);
    });

    document.addEventListener('mine.step', function (e) {
        if (gameStopped) {
            return;
        }

        let x = e.detail.x;
        let y = e.detail.y;
        let action = e.detail.action;

        if (action === 'flag') {
            toggleFlag(x, y);
            return;
        }

        if (!gameStarted) {
            dispatchGameEvent('mine.start', { x: x, y: y });
        }

        openCell(x, y);
    });

    document.addEventListener('mine.end', function (e) {
        if (gameStopped) {
            return;
        }

        gameStopped = true;
        revealMines();
        if (resultDiv) {
            resultDiv.textContent = e.detail.result === 'win' ? 'Вы победили!' : 'Вы проиграли!';
        }
    });

    document.addEventListener('mine.reset', resetGame);

    mapDiv.addEventListener('click', function (e) {
        let cell = e.target.closest('.map__cell');
        if (!cell) {
            return;
        }

        handleMove(Number(cell.dataset.x), Number(cell.dataset.y), 'open');
    });

    mapDiv.addEventListener('contextmenu', function (e) {
        let cell = e.target.closest('.map__cell');
        if (!cell) {
            return;
        }

        e.preventDefault();
        handleMove(Number(cell.dataset.x), Number(cell.dataset.y), 'flag');
    });

    if (restartButton) {
        restartButton.addEventListener('click', function () {
            dispatchGameEvent('mine.reset', {});
        });
    }

    document.addEventListener('keydown', function (e) {
        if (e.target.closest('button')) {
            return;
        }

        let arrows = {
            ArrowUp: [0, -1],
            ArrowDown: [0, 1],
            ArrowLeft: [-1, 0],
            ArrowRight: [1, 0]
        };

        if (arrows[e.key]) {
            e.preventDefault();
            let dx = arrows[e.key][0];
            let dy = arrows[e.key][1];
            cursorX = Math.max(0, Math.min(width - 1, cursorX + dx));
            cursorY = Math.max(0, Math.min(height - 1, cursorY + dy));
            updateCursor();
            return;
        }

        if (e.code === 'Space' || e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            if (e.ctrlKey) {
                handleMove(cursorX, cursorY, 'flag');
            } else {
                handleMove(cursorX, cursorY, 'open');
            }
        }
    });

    updateCursor();
    updateResult();
})();
