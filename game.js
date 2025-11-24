// Game State
let gameMode = null; // 'single', 'vsai', 'multiplayer'
let aiDifficulty = 'medium'; // 'easy', 'medium', 'hard'
let socket = null;
let currentRoom = null;
let playerId = null;

// AI Difficulty Settings
const AI_DIFFICULTY = {
    easy: {
        minDelay: 4000,
        maxDelay: 7000,
        name: 'Easy 😊',
        description: 'Relaxed pace, good for beginners'
    },
    medium: {
        minDelay: 2000,
        maxDelay: 5000,
        name: 'Medium 😐',
        description: 'Balanced challenge'
    },
    hard: {
        minDelay: 1000,
        maxDelay: 3000,
        name: 'Hard 😈',
        description: 'Fast and aggressive!'
    }
};

let gameState = {
    deck: [],
    pyramid: [],
    waste: null,
    selected: [],
    score: 0,
    cardsRemaining: 28,
    bonusCards: 0,
    combo: 0,
    timeRemaining: 180,
    gameOver: false
};

let opponentState = {
    score: 0,
    cardsRemaining: 28,
    bonusCards: 0,
    combo: 0
};

let timerInterval = null;
let aiInterval = null;

// Initialize game
function createDeck() {
    const deck = [];
    for (let i = 0; i < 5; i++) {
        for (let value = 1; value <= 11; value++) {
            deck.push(value);
        }
    }
    return shuffle(deck);
}

function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function setupPyramid() {
    const pyramid = [];
    let cardIndex = 0;
    
    for (let row = 0; row < 7; row++) {
        const rowCards = [];
        for (let col = 0; col <= row; col++) {
            if (cardIndex < gameState.deck.length) {
                rowCards.push({
                    value: gameState.deck[cardIndex],
                    row: row,
                    col: col,
                    removed: false,
                    available: false
                });
                cardIndex++;
            }
        }
        pyramid.push(rowCards);
    }
    
    gameState.deck = gameState.deck.slice(cardIndex);
    return pyramid;
}

function updateAvailability() {
    gameState.pyramid.forEach((row, rowIndex) => {
        row.forEach((card, colIndex) => {
            if (!card.removed) {
                card.available = isCardAvailable(rowIndex, colIndex);
            }
        });
    });
}

function isCardAvailable(row, col) {
    const card = gameState.pyramid[row][col];
    if (card.removed) return false;
    
    // Bottom row is always available
    if (row === gameState.pyramid.length - 1) return true;
    
    // Check if both cards below are removed
    const nextRow = gameState.pyramid[row + 1];
    const leftCovered = nextRow[col] && !nextRow[col].removed;
    const rightCovered = nextRow[col + 1] && !nextRow[col + 1].removed;
    
    return !leftCovered && !rightCovered;
}

function renderPyramid() {
    const pyramidEl = document.getElementById('pyramid');
    pyramidEl.innerHTML = '';
    
    gameState.pyramid.forEach((row, rowIndex) => {
        const rowEl = document.createElement('div');
        rowEl.className = 'pyramid-row';
        
        row.forEach((card, colIndex) => {
            const cardEl = document.createElement('div');
            cardEl.className = 'card';
            cardEl.textContent = card.value;
            cardEl.dataset.row = rowIndex;
            cardEl.dataset.col = colIndex;
            
            if (card.removed) {
                cardEl.classList.add('removed');
            } else if (card.available) {
                cardEl.classList.add('available');
                cardEl.onclick = () => selectCard(rowIndex, colIndex);
            } else {
                cardEl.classList.add('unavailable');
            }
            
            if (gameState.selected.some(s => s.row === rowIndex && s.col === colIndex)) {
                cardEl.classList.add('selected');
            }
            
            rowEl.appendChild(cardEl);
        });
        
        pyramidEl.appendChild(rowEl);
    });
}

function selectCard(row, col) {
    if (gameState.gameOver) return;
    
    const card = gameState.pyramid[row][col];
    if (!card.available || card.removed) return;
    
    const selectedIndex = gameState.selected.findIndex(s => s.row === row && s.col === col);
    
    if (selectedIndex >= 0) {
        gameState.selected.splice(selectedIndex, 1);
    } else {
        gameState.selected.push({ row, col, value: card.value });
    }
    
    updateSelectionSum();
    renderPyramid();
}

function selectWasteCard() {
    if (gameState.gameOver || !gameState.waste) return;
    
    const wasteIndex = gameState.selected.findIndex(s => s.isWaste);
    
    if (wasteIndex >= 0) {
        gameState.selected.splice(wasteIndex, 1);
    } else {
        gameState.selected.push({ isWaste: true, value: gameState.waste });
    }
    
    updateSelectionSum();
    updateWasteCard();
}

function updateSelectionSum() {
    const sum = gameState.selected.reduce((acc, card) => acc + card.value, 0);
    const sumEl = document.getElementById('selectionSum');
    
    if (gameState.selected.length === 0) {
        sumEl.textContent = '-';
        sumEl.className = 'selection-sum';
    } else {
        sumEl.textContent = `Sum: ${sum}`;
        sumEl.className = sum === 11 ? 'selection-sum valid' : 'selection-sum invalid';
    }
}

function drawCard() {
    if (gameState.gameOver || gameState.deck.length === 0) return;
    
    gameState.waste = gameState.deck.shift();
    updateWasteCard();
    updateDeckCount();
}

function updateWasteCard() {
    const wasteEl = document.getElementById('wasteCard');
    if (gameState.waste !== null) {
        wasteEl.textContent = gameState.waste;
        const isSelected = gameState.selected.some(s => s.isWaste);
        wasteEl.className = isSelected ? 'waste-card card selected' : 'waste-card card';
    } else {
        wasteEl.textContent = '-';
        wasteEl.className = 'waste-card card unavailable';
    }
}

function updateDeckCount() {
    document.getElementById('deckCount').textContent = gameState.deck.length;
}

function removeSelected() {
    if (gameState.gameOver || gameState.selected.length === 0) return;
    
    const sum = gameState.selected.reduce((acc, card) => acc + card.value, 0);
    
    if (sum === 11) {
        // Remove cards
        gameState.selected.forEach(card => {
            if (card.isWaste) {
                gameState.waste = null;
            } else {
                gameState.pyramid[card.row][card.col].removed = true;
                gameState.cardsRemaining--;
            }
        });
        
        // Update score
        const numCards = gameState.selected.length;
        const points = numCards * 10;
        gameState.score += points;
        gameState.combo++;
        
        // Check for bonus card
        if (gameState.combo >= 5) {
            gameState.bonusCards++;
            gameState.combo = 0;
            showNotification('⭐ BONUS CARD EARNED!');
        }
        
        gameState.selected = [];
        updateAvailability();
        renderPyramid();
        updateWasteCard();
        updateStats();
        updateSelectionSum();
        
        // Send update to opponent in multiplayer
        sendMoveToOpponent();
        
        checkWinCondition();
    } else {
        gameState.combo = 0;
        updateStats();
        showNotification(`Sum is ${sum}, need 11!`);
    }
}

function useBonus() {
    if (gameState.gameOver || gameState.bonusCards === 0 || gameState.selected.length !== 1) {
        if (gameState.selected.length !== 1) {
            showNotification('Select exactly 1 card to use bonus!');
        }
        return;
    }
    
    const card = gameState.selected[0];
    
    if (card.isWaste) {
        gameState.waste = null;
    } else {
        gameState.pyramid[card.row][card.col].removed = true;
        gameState.cardsRemaining--;
    }
    
    gameState.bonusCards--;
    gameState.selected = [];
    
    updateAvailability();
    renderPyramid();
    updateWasteCard();
    updateStats();
    updateSelectionSum();
    
    // Send update to opponent in multiplayer
    sendMoveToOpponent();
    
    checkWinCondition();
}

function updateStats() {
    document.getElementById('player1Score').textContent = gameState.score;
    document.getElementById('player1Cards').textContent = gameState.cardsRemaining;
    document.getElementById('player1Bonus').textContent = gameState.bonusCards;
    document.getElementById('player1Combo').textContent = gameState.combo;
    document.getElementById('bonusBtn').textContent = `BONUS (${gameState.bonusCards})`;
    
    const progress = ((28 - gameState.cardsRemaining) / 28 * 100).toFixed(0);
    const progressEl = document.getElementById('player1Progress');
    progressEl.style.width = progress + '%';
    progressEl.textContent = progress + '%';
}

function startTimer() {
    if (timerInterval) clearInterval(timerInterval);
    
    timerInterval = setInterval(() => {
        gameState.timeRemaining--;
        
        const minutes = Math.floor(gameState.timeRemaining / 60);
        const seconds = gameState.timeRemaining % 60;
        const timerEl = document.getElementById('timer');
        timerEl.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        
        if (gameState.timeRemaining <= 30) {
            timerEl.classList.add('warning');
        }
        
        if (gameState.timeRemaining <= 0) {
            clearInterval(timerInterval);
            endGame(false);
        }
    }, 1000);
}

function checkWinCondition() {
    if (gameState.cardsRemaining === 0) {
        endGame(true);
    }
}

function endGame(won, customMessage = null) {
    gameState.gameOver = true;
    clearInterval(timerInterval);
    if (aiInterval) clearInterval(aiInterval);
    
    const messageEl = document.getElementById('message');
    const titleEl = document.getElementById('messageTitle');
    const textEl = document.getElementById('messageText');
    const overlayEl = document.getElementById('overlay');
    
    if (won) {
        titleEl.textContent = '🎉 YOU WIN!';
        textEl.textContent = `Final Score: ${gameState.score}`;
        messageEl.className = 'message win show';
    } else {
        if (customMessage) {
            titleEl.textContent = '😔 GAME OVER';
            textEl.textContent = customMessage;
        } else if (gameMode === 'vsai' && opponentState.cardsRemaining === 0) {
            titleEl.textContent = '🤖 AI WINS!';
            textEl.textContent = `Better luck next time! AI Score: ${opponentState.score}`;
        } else {
            titleEl.textContent = '⏰ TIME\'S UP!';
            textEl.textContent = `Final Score: ${gameState.score}`;
        }
        messageEl.className = 'message lose show';
    }
    
    overlayEl.classList.add('show');
}

function showNotification(text) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: white;
        padding: 20px 30px;
        border-radius: 10px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        font-size: 1.2em;
        font-weight: bold;
        z-index: 2000;
        animation: slideIn 0.3s;
    `;
    notification.textContent = text;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s';
        setTimeout(() => notification.remove(), 300);
    }, 2000);
}

// Menu Functions
function showMenu() {
    document.getElementById('menuScreen').classList.remove('hidden');
    document.getElementById('aiDifficultyScreen').classList.add('hidden');
    document.getElementById('lobbyScreen').classList.add('hidden');
    document.getElementById('gameScreen').style.display = 'none';
    document.getElementById('overlay').classList.remove('show');
    document.getElementById('message').classList.remove('show');
    
    if (timerInterval) clearInterval(timerInterval);
    if (aiInterval) clearInterval(aiInterval);
}

function showAIDifficulty() {
    document.getElementById('menuScreen').classList.add('hidden');
    document.getElementById('aiDifficultyScreen').classList.remove('hidden');
}

function showLobby() {
    document.getElementById('menuScreen').classList.add('hidden');
    document.getElementById('lobbyScreen').classList.remove('hidden');
}

function startSinglePlayer() {
    gameMode = 'single';
    initGame();
    
    document.getElementById('player2Name').textContent = 'Stats';
    document.getElementById('opponentPanel').style.display = 'none';
}

function startVsAI(difficulty = 'medium') {
    gameMode = 'vsai';
    aiDifficulty = difficulty;
    initGame();
    
    const difficultyInfo = AI_DIFFICULTY[difficulty];
    document.getElementById('player2Name').textContent = `AI 🤖 (${difficultyInfo.name})`;
    document.getElementById('opponentPanel').style.display = 'block';
    
    // Initialize AI
    initAI();
}

function joinRoom() {
    const playerName = document.getElementById('playerName').value || 'Player';
    const roomCode = document.getElementById('roomCode').value || generateRoomCode();
    
    gameMode = 'multiplayer';
    
    // Initialize Socket.IO connection
    if (!socket) {
        socket = io();
        
        socket.on('playerJoined', (data) => {
            currentRoom = data.roomCode;
            updatePlayerList(data.players);
        });
        
        socket.on('gameStart', (data) => {
            playerId = socket.id;
            initGame();
            document.getElementById('player2Name').textContent = getOpponentName(data.players);
            document.getElementById('opponentPanel').style.display = 'block';
        });
        
        socket.on('opponentUpdate', (data) => {
            if (data.playerId !== socket.id) {
                opponentState.score = data.stats.score;
                opponentState.cardsRemaining = data.stats.cardsRemaining;
                opponentState.bonusCards = data.stats.bonusCards;
                opponentState.combo = data.stats.combo;
                updateOpponentStats();
                
                if (opponentState.cardsRemaining === 0) {
                    endGame(false, 'Opponent won!');
                }
            }
        });
        
        socket.on('gameOver', (data) => {
            if (data.winnerId === socket.id) {
                endGame(true);
            } else {
                endGame(false, `${data.winner} won!`);
            }
        });
        
        socket.on('roomFull', () => {
            showNotification('Room is full!');
        });
        
        socket.on('playerLeft', (data) => {
            showNotification('Opponent disconnected!');
            updatePlayerList(data.players);
        });
    }
    
    socket.emit('joinRoom', { playerName, roomCode });
}

function getOpponentName(players) {
    const opponent = players.find(p => p.id !== socket.id);
    return opponent ? opponent.name : 'Opponent';
}

function updatePlayerList(players) {
    const listEl = document.getElementById('playerList');
    if (players.length === 0) {
        listEl.innerHTML = '<p>Waiting for players...</p>';
    } else {
        listEl.innerHTML = players.map(p => 
            `<div class="player-item">${p.name}${p.id === socket.id ? ' (You)' : ''}</div>`
        ).join('');
    }
}

function sendMoveToOpponent() {
    if (gameMode === 'multiplayer' && socket) {
        socket.emit('playerMove', {
            score: gameState.score,
            cardsRemaining: gameState.cardsRemaining,
            bonusCards: gameState.bonusCards,
            combo: gameState.combo
        });
    }
}

function generateRoomCode() {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
}

function initGame() {
    // Reset game state
    gameState = {
        deck: createDeck(),
        pyramid: [],
        waste: null,
        selected: [],
        score: 0,
        cardsRemaining: 28,
        bonusCards: 0,
        combo: 0,
        timeRemaining: 180,
        gameOver: false
    };
    
    opponentState = {
        score: 0,
        cardsRemaining: 28,
        bonusCards: 0,
        combo: 0
    };
    
    gameState.pyramid = setupPyramid();
    updateAvailability();
    
    // Show game screen
    document.getElementById('menuScreen').classList.add('hidden');
    document.getElementById('lobbyScreen').classList.add('hidden');
    document.getElementById('gameScreen').style.display = 'block';
    
    // Reset UI
    document.getElementById('timer').classList.remove('warning');
    renderPyramid();
    updateWasteCard();
    updateDeckCount();
    updateStats();
    updateOpponentStats();
    updateSelectionSum();
    
    // Start timer
    startTimer();
}

function playAgain() {
    document.getElementById('overlay').classList.remove('show');
    document.getElementById('message').classList.remove('show');
    
    if (gameMode) {
        if (gameMode === 'vsai') {
            startVsAI();
        } else {
            initGame();
        }
    }
}

// AI Opponent
function initAI() {
    if (aiInterval) clearInterval(aiInterval);
    
    const difficulty = AI_DIFFICULTY[aiDifficulty];
    
    // AI makes moves based on difficulty level
    const makeAIMove_withDelay = () => {
        if (gameState.gameOver) {
            clearInterval(aiInterval);
            return;
        }
        
        makeAIMove();
        
        // Schedule next move with random delay based on difficulty
        const delay = difficulty.minDelay + Math.random() * (difficulty.maxDelay - difficulty.minDelay);
        setTimeout(makeAIMove_withDelay, delay);
    };
    
    // Start first move after initial delay
    const initialDelay = difficulty.minDelay + Math.random() * (difficulty.maxDelay - difficulty.minDelay);
    setTimeout(makeAIMove_withDelay, initialDelay);
}

function makeAIMove() {
    // Simple heuristic AI
    // 1. Try to find combinations that sum to 11
    // 2. Prioritize larger groups
    // 3. Use bonus cards when stuck
    
    const availableMoves = findAvailableMoves();
    
    if (availableMoves.length > 0) {
        // Sort by number of cards (prefer larger groups)
        availableMoves.sort((a, b) => b.length - a.length);
        
        const move = availableMoves[0];
        const numCards = move.length;
        const points = numCards * 10;
        
        opponentState.score += points;
        opponentState.cardsRemaining -= numCards;
        opponentState.combo++;
        
        if (opponentState.combo >= 5) {
            opponentState.bonusCards++;
            opponentState.combo = 0;
        }
        
        updateOpponentStats();
        
        if (opponentState.cardsRemaining === 0) {
            endGame(false);
        }
    } else if (opponentState.bonusCards > 0) {
        // Use a bonus card
        opponentState.bonusCards--;
        opponentState.cardsRemaining--;
        updateOpponentStats();
        
        if (opponentState.cardsRemaining === 0) {
            endGame(false);
        }
    }
}

function findAvailableMoves() {
    // Simulate available cards
    const moves = [];
    const cardValues = Array(11).fill(0).map((_, i) => i + 1);
    
    // Try single cards
    if (cardValues.includes(11)) {
        moves.push([11]);
    }
    
    // Try pairs
    for (let i = 1; i <= 10; i++) {
        if (cardValues.includes(i) && cardValues.includes(11 - i)) {
            moves.push([i, 11 - i]);
        }
    }
    
    // Try triples
    for (let i = 1; i <= 9; i++) {
        for (let j = i; j <= 10; j++) {
            const k = 11 - i - j;
            if (k >= j && k <= 11 && cardValues.includes(i) && cardValues.includes(j) && cardValues.includes(k)) {
                moves.push([i, j, k]);
            }
        }
    }
    
    return moves;
}

function updateOpponentStats() {
    document.getElementById('player2Score').textContent = opponentState.score;
    document.getElementById('player2Cards').textContent = opponentState.cardsRemaining;
    document.getElementById('player2Bonus').textContent = opponentState.bonusCards;
    document.getElementById('player2Combo').textContent = opponentState.combo;
    
    const progress = ((28 - opponentState.cardsRemaining) / 28 * 100).toFixed(0);
    const progressEl = document.getElementById('player2Progress');
    progressEl.style.width = progress + '%';
    progressEl.textContent = progress + '%';
}

// Animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
