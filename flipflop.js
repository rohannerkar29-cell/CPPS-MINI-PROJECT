// FlipFlop Zone - Main JavaScript File

// DOM Elements
const darkModeBtn = document.getElementById('darkModeBtn');
const gateButtons = document.querySelectorAll('.gate-btn');
const inputButtons = document.querySelectorAll('.input-btn');
const truthTable = document.getElementById('truthTable');
const quizOptions = document.querySelectorAll('.quiz-option');

// State Variables
let currentGate = 'AND';
let inputA = 0;
let inputB = 0;
let quizScores = {1: 0, 2: 0, 3: 0};
let clockInterval = null;
let clockSpeed = 5; // 1-10 scale
let kmapState = [0, 0, 0, 0]; // For 2x2 K-Map

// Gate Logic Functions
const gateLogic = {
    AND: (a, b) => a && b,
    OR: (a, b) => a || b,
    NAND: (a, b) => !(a && b),
    NOR: (a, b) => !(a || b),
    XOR: (a, b) => a !== b,
    XNOR: (a, b) => a === b
};

// IC Pinout Data
const icPinouts = {
    'AND': {
        name: '7408 Quad 2-input AND Gate',
        pins: [
            {num: 1, name: 'A1', desc: 'Input A of Gate 1'},
            {num: 2, name: 'B1', desc: 'Input B of Gate 1'},
            {num: 3, name: 'Y1', desc: 'Output of Gate 1'},
            {num: 4, name: 'A2', desc: 'Input A of Gate 2'},
            {num: 5, name: 'B2', desc: 'Input B of Gate 2'},
            {num: 6, name: 'Y2', desc: 'Output of Gate 2'},
            {num: 7, name: 'GND', desc: 'Ground (0V)'},
            {num: 8, name: 'Y3', desc: 'Output of Gate 3'},
            {num: 9, name: 'A3', desc: 'Input A of Gate 3'},
            {num: 10, name: 'B3', desc: 'Input B of Gate 3'},
            {num: 11, name: 'Y4', desc: 'Output of Gate 4'},
            {num: 12, name: 'A4', desc: 'Input A of Gate 4'},
            {num: 13, name: 'B4', desc: 'Input B of Gate 4'},
            {num: 14, name: 'VCC', desc: 'Positive Supply (+5V)'}
        ]
    },
    'OR': {
        name: '7432 Quad 2-input OR Gate',
        pins: [
            {num: 1, name: 'A1', desc: 'Input A of Gate 1'},
            {num: 2, name: 'B1', desc: 'Input B of Gate 1'},
            {num: 3, name: 'Y1', desc: 'Output of Gate 1'},
            {num: 4, name: 'A2', desc: 'Input A of Gate 2'},
            {num: 5, name: 'B2', desc: 'Input B of Gate 2'},
            {num: 6, name: 'Y2', desc: 'Output of Gate 2'},
            {num: 7, name: 'GND', desc: 'Ground (0V)'},
            {num: 8, name: 'Y3', desc: 'Output of Gate 3'},
            {num: 9, name: 'A3', desc: 'Input A of Gate 3'},
            {num: 10, name: 'B3', desc: 'Input B of Gate 3'},
            {num: 11, name: 'Y4', desc: 'Output of Gate 4'},
            {num: 12, name: 'A4', desc: 'Input A of Gate 4'},
            {num: 13, name: 'B4', desc: 'Input B of Gate 4'},
            {num: 14, name: 'VCC', desc: 'Positive Supply (+5V)'}
        ]
    },
    'NAND': {
        name: '7400 Quad 2-input NAND Gate',
        pins: [
            {num: 1, name: 'A1', desc: 'Input A of Gate 1'},
            {num: 2, name: 'B1', desc: 'Input B of Gate 1'},
            {num: 3, name: 'Y1', desc: 'Output of Gate 1'},
            {num: 4, name: 'A2', desc: 'Input A of Gate 2'},
            {num: 5, name: 'B2', desc: 'Input B of Gate 2'},
            {num: 6, name: 'Y2', desc: 'Output of Gate 2'},
            {num: 7, name: 'GND', desc: 'Ground (0V)'},
            {num: 8, name: 'Y3', desc: 'Output of Gate 3'},
            {num: 9, name: 'A3', desc: 'Input A of Gate 3'},
            {num: 10, name: 'B3', desc: 'Input B of Gate 3'},
            {num: 11, name: 'Y4', desc: 'Output of Gate 4'},
            {num: 12, name: 'A4', desc: 'Input A of Gate 4'},
            {num: 13, name: 'B4', desc: 'Input B of Gate 4'},
            {num: 14, name: 'VCC', desc: 'Positive Supply (+5V)'}
        ]
    },
    'XOR': {
        name: '7486 Quad 2-input XOR Gate',
        pins: [
            {num: 1, name: 'A1', desc: 'Input A of Gate 1'},
            {num: 2, name: 'B1', desc: 'Input B of Gate 1'},
            {num: 3, name: 'Y1', desc: 'Output of Gate 1'},
            {num: 4, name: 'A2', desc: 'Input A of Gate 2'},
            {num: 5, name: 'B2', desc: 'Input B of Gate 2'},
            {num: 6, name: 'Y2', desc: 'Output of Gate 2'},
            {num: 7, name: 'GND', desc: 'Ground (0V)'},
            {num: 8, name: 'Y3', desc: 'Output of Gate 3'},
            {num: 9, name: 'A3', desc: 'Input A of Gate 3'},
            {num: 10, name: 'B3', desc: 'Input B of Gate 3'},
            {num: 11, name: 'Y4', desc: 'Output of Gate 4'},
            {num: 12, name: 'A4', desc: 'Input A of Gate 4'},
            {num: 13, name: 'B4', desc: 'Input B of Gate 4'},
            {num: 14, name: 'VCC', desc: 'Positive Supply (+5V)'}
        ]
    }
};

// Initialize Application
document.addEventListener('DOMContentLoaded', function() {
    initializeGateSimulator();
    initializeTruthTable();
    initializeICPinout();
    initializeQuizzes();
    initializeKMap();
    initializeTimingDiagram();
    setupEventListeners();
    
    // Initialize Prism for code highlighting
    if (typeof Prism !== 'undefined') {
        Prism.highlightAll();
    }
});

// Setup Event Listeners
function setupEventListeners() {
    // Dark Mode Toggle
    darkModeBtn.addEventListener('click', toggleDarkMode);
    
    // Smooth scrolling for navigation
    document.querySelectorAll('nav a').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            scrollToSection(targetId);
        });
    });
    
    // Clock speed control
    const clockSpeedInput = document.getElementById('clockSpeed');
    if (clockSpeedInput) {
        clockSpeedInput.addEventListener('input', function() {
            clockSpeed = parseInt(this.value);
            if (clockInterval) {
                stopClock();
                startClock();
            }
        });
    }
    
    // Clock control buttons
    const startBtn = document.getElementById('startClock');
    const stopBtn = document.getElementById('stopClock');
    const resetBtn = document.getElementById('resetTiming');
    
    if (startBtn) startBtn.addEventListener('click', startClock);
    if (stopBtn) stopBtn.addEventListener('click', stopClock);
    if (resetBtn) resetBtn.addEventListener('click', resetTimingDiagram);
}

// Dark Mode Toggle
function toggleDarkMode() {
    document.body.classList.toggle('dark-theme');
    const icon = darkModeBtn.querySelector('i');
    const text = darkModeBtn.querySelector('span') || darkModeBtn;
    
    if (document.body.classList.contains('dark-theme')) {
        icon.className = 'fas fa-sun';
        text.textContent = ' Light Mode';
    } else {
        icon.className = 'fas fa-moon';
        text.textContent = ' Dark Mode';
    }
    
    // Save preference to localStorage
    localStorage.setItem('darkMode', document.body.classList.contains('dark-theme'));
}

// Check for saved dark mode preference
if (localStorage.getItem('darkMode') === 'true') {
    document.body.classList.add('dark-theme');
    const icon = darkModeBtn.querySelector('i');
    icon.className = 'fas fa-sun';
    darkModeBtn.innerHTML = '<i class="fas fa-sun"></i> Light Mode';
}

// Gate Simulator Functions
function initializeGateSimulator() {
    // Set default gate
    updateGate('AND');
    updateInput('A', 0);
    updateInput('B', 0);
}

function updateGate(gate) {
    currentGate = gate;
    
    // Update active button
    gateButtons.forEach(btn => {
        if (btn.dataset.gate === gate) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    // Update gate symbol
    const gateSymbol = document.getElementById('gateSymbol');
    const gateBody = document.getElementById('gateBody');
    
    if (gateSymbol) gateSymbol.textContent = gate;
    
    // Update IC pinout
    updateICPinout(gate);
    
    // Update truth table
    updateTruthTable();
    
    // Calculate and display output
    updateOutput();
}

function updateInput(input, value) {
    if (input === 'A') inputA = parseInt(value);
    if (input === 'B') inputB = parseInt(value);
    
    // Update active button
    inputButtons.forEach(btn => {
        if (btn.dataset.input === input && btn.dataset.value == value) {
            btn.classList.add('active');
        } else if (btn.dataset.input === input) {
            btn.classList.remove('active');
        }
    });
    
    // Update display
    const inputAValue = document.getElementById('inputAValue');
    const inputBValue = document.getElementById('inputBValue');
    
    if (inputAValue) inputAValue.textContent = inputA;
    if (inputBValue) inputBValue.textContent = inputB;
    
    // Update output
    updateOutput();
    
    // Highlight truth table row
    highlightTruthTableRow();
}

function updateOutput() {
    const output = gateLogic[currentGate](inputA, inputB);
    const outputValue = document.getElementById('outputValue');
    
    if (outputValue) {
        outputValue.textContent = output ? '1' : '0';
        outputValue.style.color = output ? '#2ecc71' : '#e74c3c';
        outputValue.style.fontWeight = 'bold';
    }
    
    return output;
}

// Truth Table Functions
function initializeTruthTable() {
    updateTruthTable();
}

function updateTruthTable() {
    if (!truthTable) return;
    
    const tbody = truthTable.querySelector('tbody');
    tbody.innerHTML = '';
    
    // Generate all input combinations
    const inputs = [[0,0], [0,1], [1,0], [1,1]];
    
    inputs.forEach(([a, b], index) => {
        const output = gateLogic[currentGate](a, b);
        const row = document.createElement('tr');
        row.dataset.index = index;
        
        row.innerHTML = `
            <td>${a}</td>
            <td>${b}</td>
            <td>${output ? '1' : '0'}</td>
        `;
        
        row.addEventListener('click', () => {
            updateInput('A', a);
            updateInput('B', b);
        });
        
        tbody.appendChild(row);
    });
    
    // Highlight current row
    highlightTruthTableRow();
}

function highlightTruthTableRow() {
    const rows = truthTable.querySelectorAll('tbody tr');
    rows.forEach(row => {
        row.classList.remove('active');
        const a = parseInt(row.children[0].textContent);
        const b = parseInt(row.children[1].textContent);
        
        if (a === inputA && b === inputB) {
            row.classList.add('active');
        }
    });
}

// IC Pinout Functions
function initializeICPinout() {
    updateICPinout('AND');
}

function updateICPinout(gate) {
    const icName = document.getElementById('icName');
    const pinsContainer = document.querySelector('.pins');
    const pinDetails = document.getElementById('pinDetails');
    
    if (!icName || !pinsContainer || !pinDetails) return;
    
    const ic = icPinouts[gate];
    icName.textContent = ic.name;
    
    // Clear existing pins
    pinsContainer.innerHTML = '';
    pinDetails.innerHTML = '<p>Click on a pin to see its description.</p>';
    
    // Create pin elements
    ic.pins.forEach(pin => {
        const pinEl = document.createElement('div');
        pinEl.className = 'pin';
        pinEl.textContent = `${pin.num}: ${pin.name}`;
        pinEl.title = `Pin ${pin.num}: ${pin.desc}`;
        
        pinEl.addEventListener('click', () => {
            // Remove active class from all pins
            document.querySelectorAll('.pin').forEach(p => p.classList.remove('active'));
            
            // Add active class to clicked pin
            pinEl.classList.add('active');
            
            // Update pin details
            pinDetails.innerHTML = `
                <h5>Pin ${pin.num}: ${pin.name}</h5>
                <p><strong>Description:</strong> ${pin.desc}</p>
                <p><strong>Type:</strong> ${pin.name.includes('VCC') || pin.name.includes('GND') ? 'Power' : 
                                          pin.name.startsWith('Y') ? 'Output' : 'Input'}</p>
            `;
        });
        
        pinsContainer.appendChild(pinEl);
    });
}

// Quiz Functions
function initializeQuizzes() {
    quizOptions.forEach(option => {
        option.addEventListener('click', function() {
            const question = this.closest('.quiz-question');
            const options = question.querySelectorAll('.quiz-option');
            const isCorrect = this.dataset.correct === 'true';
            const quizId = parseInt(this.closest('.quiz-module').querySelector('.quiz-result span').id.replace('quizScore', ''));
            
            // Disable all options in this question
            options.forEach(opt => {
                opt.style.pointerEvents = 'none';
                if (opt === this) {
                    opt.classList.add(isCorrect ? 'correct' : 'incorrect');
                } else if (opt.dataset.correct === 'true') {
                    opt.classList.add('correct');
                }
            });
            
            // Update score
            if (isCorrect) {
                quizScores[quizId] = (quizScores[quizId] || 0) + 1;
                updateQuizScore(quizId);
            }
        });
    });
}

function updateQuizScore(quizId) {
    const scoreElement = document.getElementById(`quizScore${quizId}`);
    if (scoreElement) {
        const totalQuestions = document.querySelectorAll(`#quizScore${quizId}`).length;
        scoreElement.textContent = quizScores[quizId];
    }
}

function resetQuiz(quizId) {
    const quizModule = document.querySelectorAll('.quiz-module')[quizId - 1];
    const options = quizModule.querySelectorAll('.quiz-option');
    
    options.forEach(opt => {
        opt.classList.remove('correct', 'incorrect');
        opt.style.pointerEvents = 'auto';
    });
    
    quizScores[quizId] = 0;
    updateQuizScore(quizId);
}

// K-Map Functions
function initializeKMap() {
    createInteractiveKMap();
}

function createInteractiveKMap() {
    const container = document.getElementById('interactiveKMap');
    if (!container) return;
    
    container.innerHTML = `
        <table class="interactive-kmap-table">
            <tr>
                <th>AB\\C</th>
                <th>0</th>
                <th>1</th>
            </tr>
            <tr>
                <th>00</th>
                <td class="kmap-cell" data-index="0">${kmapState[0]}</td>
                <td class="kmap-cell" data-index="1">${kmapState[1]}</td>
            </tr>
            <tr>
                <th>01</th>
                <td class="kmap-cell" data-index="2">${kmapState[2]}</td>
                <td class="kmap-cell" data-index="3">${kmapState[3]}</td>
            </tr>
        </table>
        <div class="kmap-expression">
            <p>Current Expression: F(A,B,C) = Σm(<span id="kmapMinterms"></span>)</p>
            <p>Simplified: <span id="kmapSimplified"></span></p>
        </div>
    `;
    
    // Add click handlers
    const cells = container.querySelectorAll('.kmap-cell');
    cells.forEach(cell => {
        cell.addEventListener('click', function() {
            const index = parseInt(this.dataset.index);
            toggleKMapCell(index);
        });
    });
    
    updateKMapDisplay();
}

function toggleKMapCell(index) {
    kmapState[index] = kmapState[index] === 0 ? 1 : 0;
    updateKMapDisplay();
}

function resetKMap() {
    kmapState = [0, 0, 0, 0];
    updateKMapDisplay();
}

function updateKMapDisplay() {
    const container = document.getElementById('interactiveKMap');
    if (!container) return;
    
    // Update cell values
    const cells = container.querySelectorAll('.kmap-cell');
    cells.forEach((cell, index) => {
        cell.textContent = kmapState[index];
        cell.style.backgroundColor = kmapState[index] ? 
            'rgba(46, 204, 113, 0.3)' : 'transparent';
        cell.style.fontWeight = kmapState[index] ? 'bold' : 'normal';
    });
    
    // Update minterm list
    const minterms = [];
    kmapState.forEach((value, index) => {
        if (value === 1) minterms.push(index);
    });
    
    const mintermsElement = document.getElementById('kmapMinterms');
    const simplifiedElement = document.getElementById('kmapSimplified');
    
    if (mintermsElement) {
        mintermsElement.textContent = minterms.join(',');
    }
    
    if (simplifiedElement) {
        // Simple simplification logic for demonstration
        let simplified = '0';
        if (minterms.length === 4) simplified = '1';
        else if (minterms.length === 3 && !minterms.includes(3)) simplified = 'A\' + BC\'';
        else if (minterms.length === 2 && minterms.includes(0) && minterms.includes(2)) simplified = 'A\'C\'';
        else if (minterms.length === 1) simplified = `m${minterms[0]}`;
        else if (minterms.length === 0) simplified = '0';
        else simplified = 'Σm(' + minterms.join(',') + ')';
        
        simplifiedElement.textContent = simplified;
    }
}

// Timing Diagram Functions
function initializeTimingDiagram() {
    resetTimingDiagram();
}

function startClock() {
    if (clockInterval) return;
    
    const period = 1000 / clockSpeed; // ms per half cycle
    
    let time = 0;
    let clkState = 0;
    let dState = 0;
    let qState = 0;
    
    clockInterval = setInterval(() => {
        time++;
        
        // Toggle clock every period
        if (time % 2 === 0) {
            clkState = clkState === 0 ? 1 : 0;
            updateWaveform('clkWave', clkState);
            
            // D flip-flop behavior: Q changes on rising edge
            if (clkState === 1) {
                qState = dState;
                updateWaveform('qWave', qState);
                updateWaveform('qbarWave', qState === 0 ? 1 : 0);
            }
        }
        
        // Randomly change D input occasionally
        if (time % 5 === 0 && Math.random() > 0.5) {
            dState = dState === 0 ? 1 : 0;
            updateWaveform('dWave', dState);
        }
        
        // Reset after many cycles
        if (time > 30) {
            time = 0;
        }
    }, period);
}

function stopClock() {
    if (clockInterval) {
        clearInterval(clockInterval);
        clockInterval = null;
    }
}

function resetTimingDiagram() {
    stopClock();
    
    // Reset all waveforms to 0
    ['clkWave', 'dWave', 'qWave', 'qbarWave'].forEach(waveId => {
        const wave = document.getElementById(waveId);
        if (wave) {
            wave.innerHTML = '';
            // Create initial low state
            updateWaveform(waveId, 0);
        }
    });
}

function updateWaveform(waveId, state) {
    const wave = document.getElementById(waveId);
    if (!wave) return;
    
    // Create a new segment
    const segment = document.createElement('div');
    segment.className = 'wave-segment';
    segment.style.position = 'absolute';
    segment.style.top = state === 1 ? '0' : '50%';
    segment.style.height = state === 1 ? '50%' : '50%';
    segment.style.width = '20px';
    segment.style.backgroundColor = state === 1 ? '#00b894' : '#ff7675';
    segment.style.left = (wave.children.length * 22) + 'px';
    
    // Add transition line
    if (wave.children.length > 0) {
        const lastChild = wave.lastChild;
        const lastState = lastChild.style.top === '0px' ? 1 : 0;
        
        if (lastState !== state) {
            const transition = document.createElement('div');
            transition.className = 'wave-transition';
            transition.style.position = 'absolute';
            transition.style.top = state === 1 ? '0' : '50%';
            transition.style.left = (wave.children.length * 22 - 1) + 'px';
            transition.style.width = '2px';
            transition.style.height = '50%';
            transition.style.backgroundColor = '#dfe6e9';
            wave.appendChild(transition);
        }
    }
    
    wave.appendChild(segment);
    
    // Limit number of segments
    while (wave.children.length > 30) {
        wave.removeChild(wave.firstChild);
    }
}

// Utility Functions
function scrollToSection(sectionId) {
    // Remove # if present
    const id = sectionId.startsWith('#') ? sectionId.substring(1) : sectionId;
    const section = document.getElementById(id);
    
    if (section) {
        const headerHeight = document.querySelector('header').offsetHeight;
        const offsetTop = section.offsetTop - headerHeight - 20;
        
        window.scrollTo({
            top: offsetTop,
            behavior: 'smooth'
        });
    }
}

function downloadResource(resourceName) {
    alert(`Downloading ${resourceName}.pdf...\n\nNote: In a real implementation, this would trigger a file download.\nFor now, please check the Resources section for online datasheets.`);
    
    // In a real implementation, this would be:
    // window.open(`resources/datasheets/${resourceName}.pdf`, '_blank');
}

// Event Delegation for Dynamic Elements
document.addEventListener('click', function(e) {
    // Gate buttons
    if (e.target.classList.contains('gate-btn')) {
        const gate = e.target.dataset.gate;
        updateGate(gate);
    }
    
    // Input buttons
    if (e.target.classList.contains('input-btn')) {
        const input = e.target.dataset.input;
        const value = parseInt(e.target.dataset.value);
        updateInput(input, value);
    }
    
    // Quiz options (handled in initializeQuizzes)
    
    // Download links
    if (e.target.closest('.resource-list a')) {
        e.preventDefault();
        const resourceName = e.target.closest('a').textContent.toLowerCase().replace(/[^a-z0-9]/g, '-');
        downloadResource(resourceName);
    }
});

// Add CSS for waveform segments
const style = document.createElement('style');
style.textContent = `
    .wave-segment {
        transition: all 0.1s linear;
    }
    
    .wave-transition {
        transition: all 0.1s linear;
    }
    
    /* Additional styles for better visual hierarchy */
    .gate-visualization {
        position: relative;
        min-height: 250px;
    }
    
    .input-group span {
        min-width: 60px;
        display: inline-block;
    }
    
    .ic-body {
        position: relative;
        font-family: monospace;
    }
    
    .pin {
        font-family: 'Courier New', monospace;
        font-size: 0.8rem;
    }
    
    .boolean-expr {
        font-family: 'Courier New', monospace;
        padding: 10px;
        background-color: rgba(0,0,0,0.1);
        border-radius: 4px;
    }
    
    .dark-theme .boolean-expr {
        background-color: rgba(255,255,255,0.1);
    }
    
    code[class*="language-"] {
        font-size: 0.9rem;
        line-height: 1.4;
    }
`;
document.head.appendChild(style);

// Export functions for global access (for onclick attributes in HTML)
window.scrollToSection = scrollToSection;
window.resetQuiz = resetQuiz;
window.toggleKMapCell = toggleKMapCell;
window.resetKMap = resetKMap;
window.downloadResource = downloadResource;
window.showAllSections = function() {
    scrollToSection('combinational-ssi');
};

// Initialize everything when page loads
window.addEventListener('load', function() {
    // Additional initialization if needed
    console.log('FlipFlop Zone v2.0 loaded successfully!');
    
    // Check for URL hash and scroll to section
    if (window.location.hash) {
        setTimeout(() => {
            scrollToSection(window.location.hash);
        }, 100);
    }
});