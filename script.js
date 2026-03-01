class Stopwatch {
    constructor() {
        this.startTime = 0;
        this.elapsedTime = 0;
        this.timerInterval = null;
        this.isRunning = false;
        this.laps = [];
        this.lastLapTime = 0;
        
        // DOM elements
        this.display = document.getElementById('display');
        this.millisecondsDisplay = document.getElementById('milliseconds');
        this.startBtn = document.getElementById('startBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.lapBtn = document.getElementById('lapBtn');
        this.lapsList = document.getElementById('lapsList');
        
        this.initializeEventListeners();
    }
    
    initializeEventListeners() {
        this.startBtn.addEventListener('click', () => this.start());
        this.pauseBtn.addEventListener('click', () => this.pause());
        this.resetBtn.addEventListener('click', () => this.reset());
        this.lapBtn.addEventListener('click', () => this.addLap());
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                e.preventDefault();
                if (this.isRunning) {
                    this.pause();
                } else {
                    this.start();
                }
            } else if (e.code === 'KeyR') {
                this.reset();
            } else if (e.code === 'KeyL' && this.isRunning) {
                this.addLap();
            }
        });
    }
    
    start() {
        if (!this.isRunning) {
            this.startTime = Date.now() - this.elapsedTime;
            this.timerInterval = setInterval(() => this.updateDisplay(), 10);
            this.isRunning = true;
            
            // Update button states
            this.startBtn.disabled = true;
            this.pauseBtn.disabled = false;
            this.lapBtn.disabled = false;
            
            // Add visual feedback
            this.display.style.color = '#3498db';
        }
    }
    
    pause() {
        if (this.isRunning) {
            clearInterval(this.timerInterval);
            this.isRunning = false;
            
            // Update button states
            this.startBtn.disabled = false;
            this.pauseBtn.disabled = true;
            this.lapBtn.disabled = true;
            
            // Add visual feedback
            this.display.style.color = '#ecf0f1';
        }
    }
    
    reset() {
        clearInterval(this.timerInterval);
        this.startTime = 0;
        this.elapsedTime = 0;
        this.isRunning = false;
        this.laps = [];
        this.lastLapTime = 0;
        
        // Reset display
        this.display.textContent = '00:00:00';
        this.millisecondsDisplay.textContent = '.00';
        this.lapsList.innerHTML = '';
        
        // Reset button states
        this.startBtn.disabled = false;
        this.pauseBtn.disabled = true;
        this.lapBtn.disabled = true;
        
        // Reset color
        this.display.style.color = '#ecf0f1';
    }
    
    addLap() {
        if (this.isRunning) {
            const currentTime = this.elapsedTime;
            const lapTime = currentTime - this.lastLapTime;
            
            this.laps.unshift({
                number: this.laps.length + 1,
                time: currentTime,
                lapTime: lapTime
            });
            
            this.lastLapTime = currentTime;
            this.displayLaps();
            
            // Visual feedback
            this.lapBtn.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.lapBtn.style.transform = 'scale(1)';
            }, 100);
        }
    }
    
    displayLaps() {
        this.lapsList.innerHTML = '';
        
        this.laps.forEach((lap, index) => {
            const lapItem = document.createElement('div');
            lapItem.className = 'lap-item';
            
            const lapNumber = document.createElement('span');
            lapNumber.className = 'lap-number';
            lapNumber.textContent = `Lap ${lap.number}`;
            
            const lapTime = document.createElement('span');
            lapTime.className = 'lap-time';
            lapTime.textContent = this.formatTime(lap.lapTime);
            
            const totalTime = document.createElement('span');
            totalTime.className = 'lap-diff';
            totalTime.textContent = this.formatTime(lap.time);
            
            lapItem.appendChild(lapNumber);
            lapItem.appendChild(lapTime);
            lapItem.appendChild(totalTime);
            
            // Add to top of list with animation
            this.lapsList.insertBefore(lapItem, this.lapsList.firstChild);
            
            // Highlight the latest lap
            if (index === 0) {
                lapItem.style.background = 'linear-gradient(45deg, #3498db, #2980b9)';
                setTimeout(() => {
                    lapItem.style.background = 'linear-gradient(145deg, #34495e, #2c3e50)';
                }, 1000);
            }
        });
    }
    
    updateDisplay() {
        this.elapsedTime = Date.now() - this.startTime;
        
        const totalSeconds = Math.floor(this.elapsedTime / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        const hours = Math.floor(minutes / 60);
        const displayMinutes = minutes % 60;
        const milliseconds = Math.floor((this.elapsedTime % 1000) / 10);
        
        this.display.textContent = 
            `${this.pad(hours)}:${this.pad(displayMinutes)}:${this.pad(seconds)}`;
        this.millisecondsDisplay.textContent = `.${this.pad(milliseconds)}`;
    }
    
    formatTime(milliseconds) {
        const totalSeconds = Math.floor(milliseconds / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        const hours = Math.floor(minutes / 60);
        const displayMinutes = minutes % 60;
        const ms = Math.floor((milliseconds % 1000) / 10);
        
        return `${this.pad(hours)}:${this.pad(displayMinutes)}:${this.pad(seconds)}.${this.pad(ms)}`;
    }
    
    pad(number) {
        return number.toString().padStart(2, '0');
    }
}

// Initialize the stopwatch when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new Stopwatch();
    
    // Add some interactive effects
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(button => {
        button.addEventListener('mouseenter', () => {
            if (!button.disabled) {
                button.style.transition = 'all 0.3s ease';
            }
        });
    });
    
    // Add click sound effect (optional - using Web Audio API)
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    
    function playClickSound() {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.1);
    }
    
    // Add sound to button clicks (optional)
    document.querySelectorAll('.btn').forEach(button => {
        button.addEventListener('click', () => {
            try {
                playClickSound();
            } catch (e) {
                // Ignore audio errors
            }
        });
    });
});
