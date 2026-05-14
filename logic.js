// State Setup
const STORAGE_KEY = 'growth_editorial_data';
const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = 'AIR@420';
const SESSION_KEY = 'growth_session';

function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;
    const errorEl = document.getElementById('login-error');

    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
        localStorage.setItem(SESSION_KEY, '1');
        document.getElementById('login-overlay').classList.add('hidden');
        errorEl.classList.add('hidden');
        return false;
    }

    errorEl.textContent = 'Invalid credentials.';
    errorEl.classList.remove('hidden');
    return false;
}

function checkSession() {
    if (localStorage.getItem(SESSION_KEY) === '1') {
        document.getElementById('login-overlay').classList.add('hidden');
    }
}

// Default data for fresh start, simulating the design's mockup
const defaultData = [
    {
        id: '1',
        name: 'Reading',
        description: 'Deep focus, 30 mins',
        icon: 'auto_stories',
        createdAt: new Date().toISOString(),
        history: {}
    },
    {
        id: '2',
        name: 'Gym',
        description: 'Lower body strength',
        icon: 'fitness_center',
        createdAt: new Date().toISOString(),
        history: {}
    },
    {
        id: '3',
        name: 'Coding',
        description: 'UI Design System',
        icon: 'terminal',
        createdAt: new Date().toISOString(),
        history: {}
    },
    {
        id: '4',
        name: 'Mindfulness',
        description: 'Evening reflection',
        icon: 'self_improvement',
        createdAt: new Date().toISOString(),
        history: {}
    }
];

let appData = [];
let currentDate = new Date(); // Start at today

// Initialization
function loadData() {
    const rawData = localStorage.getItem(STORAGE_KEY);
    if (!rawData) {
        appData = defaultData;
        saveData();
    } else {
        appData = JSON.parse(rawData);
    }
}

function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
}

// ----- DOM Elements Setup -----
const habitsContainer = document.getElementById('habits-container');
const activeHabitsCountLabel = document.getElementById('active-habits-count');
const currentDateDisplay = document.getElementById('current-date-display');
const prevDateBtn = document.getElementById('prev-date');
const nextDateBtn = document.getElementById('next-date');

// Modal Elements
const modal = document.getElementById('new-habit-modal');
const modalContent = modal.querySelector('div');
const btnNewHabitMobile = document.getElementById('btn-new-habit-mobile');
const btnNewHabitDesc = document.getElementById('btn-new-habit');
const btnCloseModal = document.getElementById('close-modal');
const formNewHabit = document.getElementById('new-habit-form');
const iconSelectorBtns = document.querySelectorAll('.icon-btn');
const iconInput = document.getElementById('habit-icon');

const momentumStatDisplay = document.getElementById('momentum-stat');

// Chart instance
let growthChart = null;

// ---- Core Logic ----

const isoDateString = (dateObj) => dateObj.toISOString().split('T')[0];

function calculateDayScore(dateStr) {
    if (appData.length === 0) return 0;
    
    let totalScore = 0;
    let maxScore = appData.length * 5;
    
    appData.forEach(h => {
        let sc = h.history[dateStr] || 0;
        totalScore += sc;
    });
    
    return totalScore / maxScore * 100; // Return percentage
}

function updateUI() {
    const todayStr = isoDateString(new Date());
    const currStr = isoDateString(currentDate);
    
    // Update Date Display
    if (currStr === todayStr) {
        currentDateDisplay.textContent = "Today";
        nextDateBtn.disabled = true;
        nextDateBtn.classList.add('opacity-50', 'cursor-not-allowed');
    } else {
        currentDateDisplay.textContent = currentDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
        nextDateBtn.disabled = false;
        nextDateBtn.classList.remove('opacity-50', 'cursor-not-allowed');
    }
    
    activeHabitsCountLabel.innerHTML = `${appData.length} Habits Active`;
    
    renderJournal(currStr);
    renderHabits(currStr);
    renderChart();
}

function setDate(offset) {
    currentDate.setDate(currentDate.getDate() + offset);
    updateUI();
}

function rateHabit(habitId, rating) {
    const currStr = isoDateString(currentDate);
    let habit = appData.find(h => h.id === habitId);
    if (!habit) return;
    
    // Toggle off feature: if clicking same rating, reset to 0
    if (habit.history[currStr] === rating) {
        habit.history[currStr] = 0;
    } else {
        habit.history[currStr] = rating;
    }
    
    saveData();
    updateUI();
}

// ---- Render Helpers ----
function renderHabits(dateStr) {
    habitsContainer.innerHTML = '';
    
    appData.forEach(habit => {
        const score = habit.history[dateStr] || 0;
        
        const card = document.createElement('div');
        card.className = "bg-surface-container-lowest p-8 rounded-[1.5rem] editorial-shadow flex flex-col justify-between min-h-[220px] transition-all hover:-translate-y-1 group border-none relative";
        
        let starsHTML = '';
        for (let i = 1; i <= 5; i++) {
            let active = i <= score;
            let bgColorClass = active ? 'bg-[#ffdf93] text-on-tertiary-fixed' : 'bg-surface-container-highest text-stone-400';
            let iconVariation = active ? `style="font-variation-settings: 'FILL' 1;"` : '';
            
            // Interaction guidelines: tactile feedback scale
            starsHTML += `
                <button onclick="rateHabit('${habit.id}', ${i})" class="w-8 h-8 rounded-lg ${bgColorClass} flex items-center justify-center transition-transform active:scale-110 hover:scale-105">
                    <span class="material-symbols-outlined text-lg" ${iconVariation}>star</span>
                </button>
            `;
        }
        
        card.innerHTML = `
            <div>
                <button onclick="editHabit('${habit.id}')" class="absolute top-2 right-2 w-8 h-8 rounded-full bg-surface-container-highest text-stone-400 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-primary/20 hover:text-primary active:scale-90">
                    <span class="material-symbols-outlined text-lg">edit</span>
                </button>
                <div class="w-12 h-12 bg-surface-container-low rounded-xl flex items-center justify-center text-primary mb-6 transition-colors group-hover:bg-primary/20">
                    <span class="material-symbols-outlined text-3xl">${habit.icon}</span>
                </div>
                <h4 class="font-headline text-xl font-bold mb-1 text-on-surface">${habit.name}</h4>
                <p class="text-sm text-stone-500 mb-6 italic">${habit.description}</p>
            </div>
            <div class="flex gap-1.5">
                ${starsHTML}
            </div>
        `;
        
        habitsContainer.appendChild(card);
    });
}

function renderChart() {
    const ctx = document.getElementById('growthChart').getContext('2d');
    
    // Calculate last 30 days data
    let labels = [];
    let dataPoints = [];
    
    let chartDate = new Date();
    // Offset backwards 29 days so today is the 30th day
    chartDate.setDate(chartDate.getDate() - 29);
    
    for (let i = 0; i < 30; i++) {
        let dateStr = isoDateString(chartDate);
        // Only labels for milestones (e.g. roughly every 7 days)
        if (i % 7 === 0 || i === 29) {
            labels.push(chartDate.toLocaleDateString(undefined, { day: '2-digit', month: 'short' }).toUpperCase());
        } else {
            labels.push(""); 
        }
        
        dataPoints.push(calculateDayScore(dateStr));
        chartDate.setDate(chartDate.getDate() + 1);
    }
    
    // Calculate Momentum (diff between last 15 days avg and previous 15 days avg)
    let firstHalf = dataPoints.slice(0, 15).reduce((a,b)=>a+b,0)/15;
    let secondHalf = dataPoints.slice(15, 30).reduce((a,b)=>a+b,0)/15;
    let momentum = 0;
    if (firstHalf > 0) {
        momentum = ((secondHalf - firstHalf) / firstHalf) * 100;
    }
    
    let sign = momentum > 0 ? "+" : "";
    momentumStatDisplay.textContent = `${sign}${momentum.toFixed(1)}%`;
    momentumStatDisplay.className = `text-4xl font-headline font-extrabold ${momentum >= 0 ? 'text-secondary' : 'text-error'}`;

    if (growthChart) {
        growthChart.destroy();
    }
    
    // Create gradient fill #cfe5ff to transparent
    let gradient = ctx.createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, 'rgba(207, 229, 255, 0.2)'); // #cfe5ff at 20%
    gradient.addColorStop(1, 'rgba(207, 229, 255, 0)');
    
    growthChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Evolution',
                data: dataPoints,
                borderColor: '#00629d', // secondary token
                borderWidth: 3, // per strategy document
                borderCapStyle: 'round',
                borderJoinStyle: 'round',
                backgroundColor: gradient,
                fill: true,
                tension: 0.4, // smooth Bezier curves
                pointRadius: 0, // Guidelines: Only show points on hover
                pointHoverRadius: 6,
                pointBackgroundColor: '#ffffff',
                pointBorderColor: '#00629d',
                pointBorderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            layout: {
                padding: {
                    top: 10,
                    bottom: 0,
                    left: 0,
                    right: 0
                }
            },
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(24, 29, 23, 0.9)', // on-surface
                    titleFont: { family: 'Plus Jakarta Sans', size: 12 },
                    bodyFont: { family: 'Manrope', size: 14, weight: 'bold' },
                    padding: 12,
                    displayColors: false,
                    callbacks: {
                        label: function(context) {
                            return context.parsed.y.toFixed(1) + '% Mastery';
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: { display: false, drawBorder: false },
                    ticks: {
                        font: { family: 'Manrope', size: 10, weight: 'bold' },
                        color: '#707a6c', // outline color
                        autoSkip: false // We manually controlled skipping with empty strings
                    }
                },
                y: {
                    display: false, // hide y axis entirely for cleaner look
                    min: 0,
                    max: 105 // to give some headroom
                }
            }
        }
    });

}

// ---- Journal ----
const JOURNAL_KEY = 'growth_journal_data';
let journalData = {};

function loadJournal() {
    const raw = localStorage.getItem(JOURNAL_KEY);
    journalData = raw ? JSON.parse(raw) : {};
}

function saveJournal() {
    localStorage.setItem(JOURNAL_KEY, JSON.stringify(journalData));
}

function renderJournal(dateStr) {
    const container = document.getElementById('journal-entries');
    const allEntries = [];
    Object.keys(journalData).forEach(date => {
        journalData[date].forEach(e => {
            allEntries.push({ date, ...e });
        });
    });
    if (allEntries.length === 0) {
        container.innerHTML = '<p class="text-stone-400 text-sm italic">No entries yet. Start writing above!</p>';
        return;
    }
    allEntries.sort((a, b) => new Date(b.savedAt) - new Date(a.savedAt));
    container.innerHTML = allEntries.map(e => `
        <div class="bg-surface-container-highest rounded-xl p-5">
            <p class="text-xs text-stone-400 font-bold uppercase tracking-wider">${new Date(e.savedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} · ${new Date(e.savedAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}</p>
            <p class="text-sm text-on-surface mt-2 whitespace-pre-wrap">${e.text}</p>
        </div>
    `).join('');
}

window.saveJournalEntry = function() {
    const textarea = document.getElementById('journal-entry');
    const text = textarea.value.trim();
    if (!text) return;
    const dateStr = isoDateString(currentDate);
    if (!journalData[dateStr]) journalData[dateStr] = [];
    journalData[dateStr].push({ text, savedAt: new Date().toISOString() });
    saveJournal();
    textarea.value = '';
    renderJournal(dateStr);
}

// ---- Tab Switching ----
let currentTab = 'journal';

window.switchTab = function(tab) {
    currentTab = tab;
    document.getElementById('journal-section').classList.toggle('hidden', tab !== 'journal');
    document.getElementById('habits-section').classList.toggle('hidden', tab !== 'habits');

    const sidebarTabs = ['nav-journal', 'nav-habits'];
    sidebarTabs.forEach(id => {
        const el = document.getElementById(id);
        if (id === 'nav-' + tab) {
            el.className = "flex items-center gap-3 text-green-900 dark:text-green-100 font-extrabold scale-105 active:translate-x-1 transition-transform font-headline text-sm tracking-wide";
            el.querySelector('span').style.fontVariationSettings = "'FILL' 1";
        } else {
            el.className = "flex items-center gap-3 text-stone-400 dark:text-stone-500 font-medium hover:text-green-600 dark:hover:text-green-300 transition-all active:translate-x-1 font-headline text-sm tracking-wide";
            el.querySelector('span').style.fontVariationSettings = "'FILL' 0";
        }
    });

    const mobileTabs = ['mnav-journal', 'mnav-habits'];
    mobileTabs.forEach(id => {
        const el = document.getElementById(id);
        if (id === 'mnav-' + tab) {
            el.classList.add('text-primary');
            el.classList.remove('text-stone-400');
            el.querySelector('.material-symbols-outlined').style.fontVariationSettings = "'FILL' 1";
        } else {
            el.classList.remove('text-primary');
            el.classList.add('text-stone-400');
            el.querySelector('.material-symbols-outlined').style.fontVariationSettings = "'FILL' 0";
        }
    });

    if (tab === 'habits') {
        renderHabits(isoDateString(currentDate));
    }
}

// ---- Edit Habit ----
let editingHabitId = null;

window.editHabit = function(habitId) {
    const habit = appData.find(h => h.id === habitId);
    if (!habit) return;
    
    editingHabitId = habitId;
    
    document.getElementById('habit-name').value = habit.name;
    document.getElementById('habit-desc').value = habit.description;
    
    iconSelectorBtns.forEach(btn => {
        btn.className = "icon-btn w-12 h-12 rounded-xl bg-surface-container-high text-stone-500 flex items-center justify-center border-none transition-colors";
        if (btn.dataset.icon === habit.icon) {
            btn.className = "icon-btn w-12 h-12 rounded-xl bg-secondary-container text-on-secondary-container flex items-center justify-center border-none transition-colors";
            iconInput.value = habit.icon;
        }
    });
    
    document.getElementById('modal-title').textContent = 'Edit Ritual';
    document.querySelector('#new-habit-form button[type="submit"]').textContent = 'Save Changes';
    
    openModal();
}

// ---- Modal Controls ----
function openModal() {
    modal.classList.remove('hidden');
    // small delay to allow display:block before transitioning opacity
    requestAnimationFrame(() => {
        modal.classList.remove('opacity-0', 'pointer-events-none');
        modal.classList.add('opacity-100', 'pointer-events-auto');
        modalContent.classList.remove('scale-95');
        modalContent.classList.add('scale-100');
    });
}

function closeModalAction() {
    modal.classList.remove('opacity-100', 'pointer-events-auto');
    modal.classList.add('opacity-0', 'pointer-events-none');
    modalContent.classList.remove('scale-100');
    modalContent.classList.add('scale-95');
    
    setTimeout(() => {
        modal.classList.add('hidden');
        formNewHabit.reset();
        // Reset icon selection
        iconSelectorBtns.forEach(btn => {
            btn.className = "icon-btn w-12 h-12 rounded-xl bg-surface-container-high text-stone-500 flex items-center justify-center border-none transition-colors";
        });
        iconSelectorBtns[0].className = "icon-btn w-12 h-12 rounded-xl bg-secondary-container text-on-secondary-container flex items-center justify-center border-none transition-colors";
        iconInput.value = iconSelectorBtns[0].dataset.icon;
        // Reset editing state
        editingHabitId = null;
        document.getElementById('modal-title').textContent = 'New Ritual';
        document.querySelector('#new-habit-form button[type="submit"]').textContent = 'Plant Ritual';
    }, 300);
}

// Ensure clicking the backdrop closes modal
modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModalAction();
});

// Icon Selector
iconSelectorBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // Deselect all
        iconSelectorBtns.forEach(b => {
             b.className = "icon-btn w-12 h-12 rounded-xl bg-surface-container-high text-stone-500 flex items-center justify-center border-none transition-colors";
        });
        // Select this
        btn.className = "icon-btn w-12 h-12 rounded-xl bg-secondary-container text-on-secondary-container flex items-center justify-center border-none transition-colors";
        iconInput.value = btn.dataset.icon;
    });
});

// Form Submission
formNewHabit.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('habit-name').value;
    const desc = document.getElementById('habit-desc').value || '';
    const icon = iconInput.value;
    
    if (editingHabitId) {
        const habit = appData.find(h => h.id === editingHabitId);
        if (habit) {
            habit.name = name;
            habit.description = desc;
            habit.icon = icon;
        }
    } else {
        const newHabit = {
            id: Date.now().toString(),
            name,
            description: desc,
            icon,
            createdAt: new Date().toISOString(),
            history: {}
        };
        appData.push(newHabit);
    }
    
    saveData();
    updateUI();
    closeModalAction();
});

// ---- Utility Functions ----
window.exportData = function() {
    const canvas = document.getElementById('growthChart');
    const link = document.createElement('a');
    link.download = `growth_chart_${isoDateString(new Date())}.png`;
    link.href = canvas.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

window.resetData = function() {
    const pwd = prompt("Enter reset password:");
    if (pwd !== "AIR@420") return;
    if(confirm("Are you sure you want to reset all data? This cannot be undone.")) {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(JOURNAL_KEY);
        localStorage.removeItem(SESSION_KEY);
        loadData();
        loadJournal();
        updateUI();
        document.getElementById('login-overlay').classList.remove('hidden');
    }
}

// Setup Event Listeners
btnNewHabitDesc.addEventListener('click', openModal);
btnNewHabitMobile.addEventListener('click', openModal);
btnCloseModal.addEventListener('click', closeModalAction);

prevDateBtn.addEventListener('click', () => setDate(-1));
nextDateBtn.addEventListener('click', () => setDate(1));

// Initialize
checkSession();
loadData();
loadJournal();
updateUI();
