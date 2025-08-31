class WordComboGame {
    constructor() {
        this.wordPairs = [];
        this.shuffledWords = [];
        this.selectedWords = [];
        this.matchedPairs = 0;
        this.currentRound = 1;
        this.score = 0;
        this.comboStreak = 0;
        this.maxCombo = 0;
        this.totalAttempts = 0;
        this.correctMatches = 0;
        this.gameActive = false;
        
        this.initializeElements();
        this.setupEventListeners();
    }

    initializeElements() {
        this.setupSection = document.getElementById('setupSection');
        this.gameSection = document.getElementById('gameSection');
        this.resultsSection = document.getElementById('resultsSection');
        
        this.vocabularyInput = document.getElementById('vocabularyList');
        this.startGameBtn = document.getElementById('startGame');
        
        this.scoreDisplay = document.getElementById('score');
        this.streakDisplay = document.getElementById('streakCount');
        this.currentRoundDisplay = document.getElementById('currentRound');
        this.totalRoundsDisplay = document.getElementById('totalRounds');
        this.wordGrid = document.getElementById('wordGrid');
        this.feedbackArea = document.getElementById('feedbackArea');
        this.shuffleBtn = document.getElementById('shuffleWords');
        this.newGameBtn = document.getElementById('newGame');
        
        this.finalScoreDisplay = document.getElementById('finalScore');
        this.maxComboDisplay = document.getElementById('maxCombo');
        this.accuracyDisplay = document.getElementById('accuracy');
        this.playAgainBtn = document.getElementById('playAgain');
    }

    setupEventListeners() {
        this.startGameBtn.addEventListener('click', () => this.startGame());
        this.shuffleBtn.addEventListener('click', () => this.shuffleWords());
        this.newGameBtn.addEventListener('click', () => this.resetToSetup());
        this.playAgainBtn.addEventListener('click', () => this.resetToSetup());
    }

    parseWordPairs(input) {
        const lines = input.split(/\n/).filter(line => line.trim().length > 0);
        const pairs = [];
        
        for (const line of lines) {
            const words = line.split(',').map(word => word.trim().toLowerCase());
            if (words.length >= 2) {
                pairs.push([words[0], words[1]]);
            }
        }
        
        return pairs;
    }

    startGame() {
        const input = this.vocabularyInput.value.trim();
        if (!input) {
            this.showFeedback('Please enter word pairs!', 'error');
            return;
        }

        this.wordPairs = this.parseWordPairs(input);
        if (this.wordPairs.length < 2) {
            this.showFeedback('Please enter at least 2 word pairs!', 'error');
            return;
        }

        this.resetGameState();
        this.setupSection.style.display = 'none';
        this.gameSection.style.display = 'block';
        this.resultsSection.style.display = 'none';

        this.startRound();
    }

    resetGameState() {
        this.currentRound = 1;
        this.score = 0;
        this.comboStreak = 0;
        this.maxCombo = 0;
        this.totalAttempts = 0;
        this.correctMatches = 0;
        this.gameActive = true;
        this.selectedWords = [];
        this.matchedPairs = 0;
    }

    startRound() {
        const wordsPerRound = Math.min(6, this.wordPairs.length * 2);
        const pairsForRound = Math.min(3, this.wordPairs.length);
        
        const selectedPairs = this.shuffleArray([...this.wordPairs]).slice(0, pairsForRound);
        this.shuffledWords = this.shuffleArray([...selectedPairs.flat()]);
        this.currentPairs = selectedPairs;
        this.matchedPairs = 0;
        this.selectedWords = [];

        this.updateGameDisplay();
        this.createWordGrid();
        this.clearFeedback();
    }

    createWordGrid() {
        this.wordGrid.innerHTML = '';
        
        this.shuffledWords.forEach((word, index) => {
            const button = document.createElement('button');
            button.className = 'word-button';
            button.textContent = word.toUpperCase();
            button.dataset.word = word;
            button.dataset.index = index;
            button.addEventListener('click', () => this.selectWord(button));
            this.wordGrid.appendChild(button);
        });
    }

    selectWord(button) {
        if (!this.gameActive || button.classList.contains('matched') || button.classList.contains('disabled')) {
            return;
        }

        const word = button.dataset.word;

        if (button.classList.contains('selected')) {
            this.deselectWord(button);
            return;
        }

        if (this.selectedWords.length >= 2) {
            this.clearSelections();
        }

        button.classList.add('selected');
        this.selectedWords.push({word, button});

        if (this.selectedWords.length === 2) {
            setTimeout(() => this.checkMatch(), 500);
        }
    }

    deselectWord(button) {
        button.classList.remove('selected');
        this.selectedWords = this.selectedWords.filter(item => item.button !== button);
    }

    clearSelections() {
        this.selectedWords.forEach(item => {
            item.button.classList.remove('selected');
        });
        this.selectedWords = [];
    }

    checkMatch() {
        if (this.selectedWords.length !== 2) return;

        const [word1, word2] = this.selectedWords.map(item => item.word);
        const [button1, button2] = this.selectedWords.map(item => item.button);
        
        this.totalAttempts++;
        
        const isMatch = this.currentPairs.some(pair => 
            (pair[0] === word1 && pair[1] === word2) || 
            (pair[0] === word2 && pair[1] === word1)
        );

        if (isMatch) {
            this.handleCorrectMatch(button1, button2);
        } else {
            this.handleIncorrectMatch(button1, button2);
        }
    }

    handleCorrectMatch(button1, button2) {
        this.correctMatches++;
        this.matchedPairs++;
        this.comboStreak++;
        
        const comboPoints = this.comboStreak * 10;
        this.score += 20 + comboPoints;
        
        if (this.comboStreak > this.maxCombo) {
            this.maxCombo = this.comboStreak;
        }

        button1.classList.remove('selected');
        button2.classList.remove('selected');
        button1.classList.add('matched');
        button2.classList.add('matched');

        this.createSparkleEffect(button1);
        this.createSparkleEffect(button2);
        
        const comboText = this.comboStreak > 1 ? ` +${comboPoints} COMBO!` : '';
        this.showComboFeedback(`🎉 MATCH! +20${comboText}`, 'success');

        this.selectedWords = [];

        if (this.matchedPairs >= this.currentPairs.length) {
            setTimeout(() => this.roundComplete(), 1000);
        }
    }

    handleIncorrectMatch(button1, button2) {
        this.comboStreak = 0;
        
        button1.classList.add('disabled');
        button2.classList.add('disabled');
        
        setTimeout(() => {
            button1.classList.remove('selected', 'disabled');
            button2.classList.remove('selected', 'disabled');
        }, 1000);

        this.showComboFeedback('❌ Not a match! Try again!', 'error');
        this.selectedWords = [];
    }

    createSparkleEffect(button) {
        const sparkles = ['✨', '⭐', '🌟', '💫', '🎉'];
        const sparkle = document.createElement('div');
        sparkle.textContent = sparkles[Math.floor(Math.random() * sparkles.length)];
        sparkle.style.cssText = `
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            font-size: 2em;
            pointer-events: none;
            animation: sparkleFloat 1s ease-out forwards;
        `;
        
        button.style.position = 'relative';
        button.appendChild(sparkle);
        
        setTimeout(() => sparkle.remove(), 1000);
    }

    roundComplete() {
        if (this.currentRound >= this.wordPairs.length || this.currentRound >= 5) {
            this.endGame();
        } else {
            this.currentRound++;
            this.showComboFeedback(`🚀 ROUND ${this.currentRound}! Get ready!`, 'info');
            setTimeout(() => this.startRound(), 2000);
        }
    }

    shuffleWords() {
        if (!this.gameActive) return;
        
        this.shuffledWords = this.shuffleArray([...this.shuffledWords]);
        this.createWordGrid();
        this.clearSelections();
    }

    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    updateGameDisplay() {
        this.scoreDisplay.textContent = this.score;
        this.streakDisplay.textContent = this.comboStreak;
        this.currentRoundDisplay.textContent = this.currentRound;
        this.totalRoundsDisplay.textContent = Math.min(this.wordPairs.length, 5);
    }

    endGame() {
        this.gameActive = false;
        this.gameSection.style.display = 'none';
        this.resultsSection.style.display = 'block';

        const accuracy = this.totalAttempts > 0 ? Math.round((this.correctMatches / this.totalAttempts) * 100) : 0;
        
        this.finalScoreDisplay.textContent = this.score;
        this.maxComboDisplay.textContent = this.maxCombo;
        this.accuracyDisplay.textContent = `${accuracy}%`;
    }

    resetToSetup() {
        this.setupSection.style.display = 'block';
        this.gameSection.style.display = 'none';
        this.resultsSection.style.display = 'none';
        this.vocabularyInput.focus();
    }

    showComboFeedback(message, type) {
        this.feedbackArea.innerHTML = `<div class="combo-feedback ${type}">${message}</div>`;
        setTimeout(() => {
            this.clearFeedback();
        }, 2000);
    }

    showFeedback(message, type) {
        this.feedbackArea.innerHTML = `<div class="combo-feedback ${type}">${message}</div>`;
    }

    clearFeedback() {
        this.feedbackArea.innerHTML = '';
    }
}

const style = document.createElement('style');
style.textContent = `
    @keyframes sparkleFloat {
        0% {
            transform: translate(-50%, -50%) scale(0);
            opacity: 1;
        }
        50% {
            transform: translate(-50%, -70%) scale(1.2);
            opacity: 1;
        }
        100% {
            transform: translate(-50%, -100%) scale(0.8);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

document.addEventListener('DOMContentLoaded', () => {
    new WordComboGame();
});