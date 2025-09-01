class DuckGooseQuiz {
    constructor() {
        this.score = { correct: 0, total: 0 };
        this.currentImage = null;
        this.images = {
            ducks: [],
            geese: []
        };
        this.shuffledImages = [];
        this.imageIndex = 0;
        
        this.initializeElements();
        this.loadImages();
        this.bindEvents();
    }
    
    initializeElements() {
        this.imageElement = document.getElementById('quiz-image');
        this.duckButton = document.getElementById('duck-btn');
        this.gooseButton = document.getElementById('goose-btn');
        this.correctSpan = document.getElementById('correct');
        this.totalSpan = document.getElementById('total');
        this.feedback = document.getElementById('feedback');
    }
    
    async loadImages() {
        // Load fresh set of 46 ducks and 46 geese (all unique)
        for (let i = 1; i <= 46; i++) {
            this.images.ducks.push({
                src: `images/ducks/duck_${i.toString().padStart(3, '0')}.jpg`,
                type: 'duck',
                name: `duck_${i.toString().padStart(3, '0')}.jpg`
            });
            this.images.geese.push({
                src: `images/geese/goose_${i.toString().padStart(3, '0')}.jpg`,
                type: 'goose',
                name: `goose_${i.toString().padStart(3, '0')}.jpg`
            });
        }
        
        console.log(`Loaded ${this.images.ducks.length} duck images and ${this.images.geese.length} goose images`);
        this.shuffleImages();
        this.loadNextImage();
    }
    
    bindEvents() {
        this.duckButton.addEventListener('click', () => this.makeGuess('duck'));
        this.gooseButton.addEventListener('click', () => this.makeGuess('goose'));
    }
    
    shuffleImages() {
        // Combine all images and Fisher-Yates shuffle
        const allImages = [...this.images.ducks, ...this.images.geese];
        
        for (let i = allImages.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [allImages[i], allImages[j]] = [allImages[j], allImages[i]];
        }
        
        this.shuffledImages = allImages;
        this.imageIndex = 0;
        console.log(`Shuffled all ${allImages.length} images`);
        console.log('First 10 shuffled images:', this.shuffledImages.slice(0, 10).map(img => img.name));
    }
    
    loadNextImage() {
        // If we've shown all images, reshuffle
        if (this.imageIndex >= this.shuffledImages.length) {
            this.shuffleImages();
        }
        
        // Get the next image from shuffled deck
        this.currentImage = this.shuffledImages[this.imageIndex];
        this.imageIndex++;
        
        // Load the image
        this.imageElement.src = this.currentImage.src;
        this.imageElement.alt = `Bird to identify`;
        
        this.enableButtons();
    }
    
    makeGuess(guess) {
        // If we've already answered, don't allow another guess
        if (this.hasAnswered) {
            if (guess === this.currentImage.type) {
                // Use animation event to load next image after feedback fades out
                if (this.feedback.classList.contains('incorrect')) {
                    // Add fade-out class and listen for transition end
                    this.feedback.style.transition = 'opacity 0.2s ease-out';
                    this.feedback.style.opacity = '0';
                    
                    const onTransitionEnd = () => {
                        this.feedback.removeEventListener('transitionend', onTransitionEnd);
                        this.loadNextImage();
                    };
                    this.feedback.addEventListener('transitionend', onTransitionEnd);
                } else {
                    this.loadNextImage();
                }
            }
            return;
        }
        
        // Cancel any ongoing animation
        if (this.animationTimeout) {
            clearTimeout(this.animationTimeout);
        }
        
        this.hasAnswered = true;
        this.score.total++;
        
        const isCorrect = guess === this.currentImage.type;
        if (isCorrect) {
            this.score.correct++;
        }
        
        this.showFeedback(isCorrect);
        this.updateScore();
        
        if (isCorrect) {
            // Auto-advance on correct answer, but let user see the positive feedback first
            setTimeout(() => {
                this.loadNextImage();
            }, 150);
        }
    }
    
    showFeedback(isCorrect) {
        this.feedback.className = 'feedback';
        this.feedback.style.visibility = 'visible';
        this.feedback.style.opacity = '1';
        
        if (isCorrect) {
            this.feedback.classList.add('correct');
            this.feedback.textContent = '✅ Correct!';
        } else {
            this.feedback.classList.add('incorrect');
            this.feedback.textContent = `❌ Wrong! This was a ${this.currentImage.type}.`;
        }
        
        // Trigger animation
        this.animationTimeout = setTimeout(() => {
            this.feedback.classList.add('show');
        }, 10);
    }
    
    updateScore() {
        this.correctSpan.textContent = this.score.correct;
        this.totalSpan.textContent = this.score.total;
    }
    
    enableButtons() {
        this.duckButton.disabled = false;
        this.gooseButton.disabled = false;
        this.hasAnswered = false;
        // Only hide feedback if it was negative (incorrect)
        // Let positive feedback stay visible
        if (this.feedback.classList.contains('incorrect')) {
            this.feedback.style.visibility = 'hidden';
            this.feedback.style.opacity = '0';
        }
    }
    
    disableButtons() {
        this.duckButton.disabled = true;
        this.gooseButton.disabled = true;
    }
}

// Initialize the quiz when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new DuckGooseQuiz();
});