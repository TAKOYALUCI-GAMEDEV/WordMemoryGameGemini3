// --- DOM Elements ---
const gameBoard = document.getElementById('game-board');
const movesDisplay = document.getElementById('moves');
const resetButton = document.getElementById('reset-button');
const difficultySelect = document.getElementById('difficulty');

// New Management Elements
const enInput = document.getElementById('en-input');
const zhInput = document.getElementById('zh-input');
const addWordButton = document.getElementById('add-word-button');
const downloadDbButton = document.getElementById('download-db-button');
const wordCountDisplay = document.getElementById('word-count-display');

// --- Game State Variables ---
let gameCards = [];
let flippedCards = [];
let moves = 0;
let lockBoard = false;

// --- Helper Functions ---

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

// --- Vocabulary Management Functions ---

/**
 * Updates the display to show the current number of available word pairs.
 */
function updateWordCountDisplay() {
    // Check if vocabulary is defined (it should be if vocabulary.js loaded)
    if (typeof vocabulary !== 'undefined') {
        wordCountDisplay.textContent = `Current Vocabulary Size: ${vocabulary.length} pairs.`;
    }
}

/**
 * Handles adding a new word pair from the form inputs.
 */
function addWordPair() {
    const enWord = enInput.value.trim().toUpperCase();
    const zhWord = zhInput.value.trim();

    if (enWord && zhWord) {
        // Check if the word pair already exists
        const exists = vocabulary.some(item => 
            item.en === enWord && item.zh === zhWord
        );
        
        if (!exists) {
            vocabulary.push({ en: enWord, zh: zhWord });
            enInput.value = ''; // Clear inputs
            zhInput.value = '';
            
            updateWordCountDisplay();
            initGame(); // Restart game with new words
            alert(`"${enWord} / ${zhWord}" added! Download the file to save permanently.`);
        } else {
            alert("This word pair already exists!");
        }
    } else {
        alert("Please enter both an English and Chinese word.");
    }
}

/**
 * Generates and downloads the updated vocabulary.js file.
 * This function ONLY generates the data file, NOT the entire script.
 */
function downloadUpdatedScript() {
    // 1. Convert the current vocabulary array back into a JavaScript string format.
    const vocabString = JSON.stringify(vocabulary, null, 4); 

    // 2. Build the new vocabulary.js file content.
    // It's just the declaration of the 'vocabulary' variable.
    const newVocabContent = `// vocabulary.js\n\nlet vocabulary = ${vocabString};\n`;
    
    // 3. Create the downloadable file
    const file = new Blob([newVocabContent], { type: 'application/javascript' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file);
    a.download = 'vocabulary.js'; // IMPORTANT: Download as vocabulary.js
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    alert("File 'vocabulary.js' downloaded! Please replace your existing vocabulary.js file to save changes.");
}

// --- Game Logic Functions (Unchanged) ---

// ... rest of script.js code above ...

// 3. Updated: Initialize the game board with random word selection
function initGame() {
    // Safety check: ensure vocabulary is loaded and has words
    if (typeof vocabulary === 'undefined' || vocabulary.length === 0) {
        alert("Error: Vocabulary data is missing or empty. Please check vocabulary.js.");
        return;
    }
    
    const totalCards = parseInt(difficultySelect.value); 
    const numPairs = totalCards / 2; 

    // 🌟 THE FIX IS HERE 🌟
    // 1. Create a copy of the vocabulary array to shuffle it without changing the global list.
    let shuffledVocabulary = [...vocabulary];
    // 2. Randomly arrange the full list of words.
    shuffleArray(shuffledVocabulary);
    
    // 3. Slice the shuffled list to select the required number of pairs (words are now random).
    const selectedVocabulary = shuffledVocabulary.slice(0, numPairs);
    // ----------------------
    
    if (selectedVocabulary.length < numPairs) {
        alert(`Warning: Not enough unique word pairs (${vocabulary.length}) for the selected difficulty (${numPairs} pairs).`);
    }

    gameCards = [];
    
    selectedVocabulary.forEach((item, index) => {
        // We use the index *within the selectedVocabulary* as a matchId
        gameCards.push({ content: item.en, matchId: index, languageClass: 'english' });
        gameCards.push({ content: item.zh, matchId: index, languageClass: 'chinese' });
    });

    // Shuffle the final game cards (already existing logic)
    shuffleArray(gameCards);

    gameBoard.innerHTML = '';
    moves = 0;
    movesDisplay.textContent = `Moves: ${moves}`;
    
    const columns = Math.ceil(Math.sqrt(gameCards.length));
    gameBoard.style.gridTemplateColumns = `repeat(${columns}, 1fr)`;

    gameCards.forEach(cardData => {
        const cardElement = document.createElement('div');
        cardElement.classList.add('card');
        cardElement.dataset.matchId = cardData.matchId; 
        cardElement.classList.add(cardData.languageClass); 

        cardElement.innerHTML = `
            <div class="card-inner">
                <div class="card-face card-back">?</div>
                <div class="card-face card-front">${cardData.content}</div>
            </div>
        `;

        cardElement.addEventListener('click', flipCard);
        gameBoard.appendChild(cardElement);
    });
}

// ... rest of script.js code below ...

function flipCard() {
    if (lockBoard) return;
    if (this === flippedCards[0]) return;

    const inner = this.querySelector('.card-inner');
    inner.classList.add('is-flipped');
    flippedCards.push(this);

    if (flippedCards.length === 2) {
        moves++;
        movesDisplay.textContent = `Moves: ${moves}`;
        lockBoard = true;
        checkForMatch();
    }
}

function checkForMatch() {
    const [card1, card2] = flippedCards;
    const isMatch = card1.dataset.matchId === card2.dataset.matchId;

    isMatch ? disableCards(card1, card2) : unflipCards(card1, card2);
}

function disableCards(card1, card2) {
    card1.removeEventListener('click', flipCard);
    card2.removeEventListener('click', flipCard);
    
    card1.classList.add('matched');
    card2.classList.add('matched');

    resetFlippedCards();
    checkWinCondition();
}

function unflipCards(card1, card2) {
    setTimeout(() => {
        card1.querySelector('.card-inner').classList.remove('is-flipped');
        card2.querySelector('.card-inner').classList.remove('is-flipped');
        resetFlippedCards();
    }, 1000); 
}

function resetFlippedCards() {
    [flippedCards, lockBoard] = [[], false];
}

function checkWinCondition() {
    const matchedCards = document.querySelectorAll('.card.matched').length;
    if (matchedCards === gameCards.length) {
        setTimeout(() => {
            alert(`🎉 Congratulations! You won in ${moves} moves!`);
        }, 500);
    }
}


// --- Event Listeners and Initialization ---

// Management Events
addWordButton.addEventListener('click', addWordPair);
downloadDbButton.addEventListener('click', downloadUpdatedScript);

// Game Events
resetButton.addEventListener('click', initGame);
difficultySelect.addEventListener('change', initGame);

// Initial Setup
// Run updateWordCountDisplay after a short delay to ensure vocabulary.js is loaded
setTimeout(() => {
    updateWordCountDisplay();
    initGame();
}, 0);