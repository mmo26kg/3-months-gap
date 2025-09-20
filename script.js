// Load workout data from data.json
let workoutData = null;

// Fetch data when page loads
document.addEventListener('DOMContentLoaded', async function () {
    try {
        const response = await fetch('./data.json');
        workoutData = await response.json();

        // Render dynamic content
        renderMonthSchedules();

        // Add smooth scrolling for navigation
        setupSmoothScrolling();

        console.log('Workout data loaded successfully!');
    } catch (error) {
        console.error('Error loading workout data:', error);
    }
});

// Setup smooth scrolling for navigation links
function setupSmoothScrolling() {
    const navLinks = document.querySelectorAll('.nav-link');

    navLinks.forEach(link => {
        link.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);

            if (targetSection) {
                targetSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Render month schedules dynamically
function renderMonthSchedules() {
    if (!workoutData) return;

    const months = ['month_1', 'month_2', 'month_3'];

    months.forEach((monthKey, index) => {
        const monthData = workoutData.workout_schedule.months[monthKey];
        const containerId = `month${index + 1}-weeks`;
        const container = document.getElementById(containerId);

        if (container && monthData) {
            container.innerHTML = renderWeeks(monthData.weeks);
        }
    });
}

// Render weeks for a month
function renderWeeks(weeksData) {
    let html = '';

    Object.keys(weeksData).forEach(weekKey => {
        const weekData = weeksData[weekKey];
        html += `
            <div class="week-card">
                <h3 class="week-title">
                    <i class="fas fa-calendar-week"></i>
                    ${weekData.title}
                </h3>
                ${weekData.progress_notes ? `<p class="week-notes">${weekData.progress_notes}</p>` : ''}
                <div class="days-grid">
                    ${renderDays(weekData.days)}
                </div>
            </div>
        `;
    });

    return html;
}

// Render days for a week
function renderDays(daysData) {
    let html = '';

    Object.keys(daysData).forEach(dayKey => {
        const dayData = daysData[dayKey];
        html += `
            <div class="day-card">
                <div class="day-header">
                    <span class="day-date">${dayData.date}</span>
                    <span class="day-type">${dayData.type}</span>
                </div>
                <div class="day-duration">${dayData.duration}</div>
                ${renderExercises(dayData.exercises)}
            </div>
        `;
    });

    return html;
}

// Render exercises for a day
function renderExercises(exercises) {
    if (!exercises || exercises.length === 0) return '';

    let html = '<ul class="exercises-list">';

    exercises.forEach(exercise => {
        html += `
            <li class="exercise-item">
                <div class="exercise-name">${exercise.name}</div>
                <div class="exercise-details">
                    ${getExerciseDetails(exercise)}
                </div>
                ${exercise.notes ? `<div class="exercise-notes">${exercise.notes}</div>` : ''}
            </li>
        `;
    });

    html += '</ul>';
    return html;
}

// Get exercise details (sets, reps, duration, etc.)
function getExerciseDetails(exercise) {
    let details = [];

    if (exercise.sets) {
        details.push(`${exercise.sets} sets`);
    }

    if (exercise.reps) {
        details.push(`${exercise.reps} reps`);
    }

    if (exercise.duration) {
        details.push(`${exercise.duration}`);
    }

    if (exercise.intensity) {
        details.push(`${exercise.intensity}`);
    }

    if (exercise.structure) {
        details.push(`${exercise.structure}`);
    }

    if (exercise.description) {
        details.push(`${exercise.description}`);
    }

    return details.join(' • ');
}

// Add active navigation state based on scroll position
window.addEventListener('scroll', function () {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    let current = '';

    sections.forEach(section => {
        const sectionTop = section.offsetTop - 100;
        const sectionHeight = section.clientHeight;

        if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
});

// Add loading animation for cards
function addLoadingAnimations() {
    const cards = document.querySelectorAll('.overview-card, .week-card, .goal-card');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animationDelay = `${Math.random() * 0.5}s`;
                entry.target.classList.add('fade-in-up');
            }
        });
    });

    cards.forEach(card => observer.observe(card));
}

// Initialize animations when DOM is loaded
document.addEventListener('DOMContentLoaded', function () {
    setTimeout(addLoadingAnimations, 500);
});

// Add progress tracking functionality
function trackProgress() {
    // This could be extended to save progress to localStorage
    const exerciseItems = document.querySelectorAll('.exercise-item');

    exerciseItems.forEach(item => {
        item.addEventListener('click', function () {
            this.classList.toggle('completed');

            // Save to localStorage
            const exerciseName = this.querySelector('.exercise-name').textContent;
            const isCompleted = this.classList.contains('completed');

            let progress = JSON.parse(localStorage.getItem('workoutProgress') || '{}');
            progress[exerciseName] = isCompleted;
            localStorage.setItem('workoutProgress', JSON.stringify(progress));
        });
    });
}

// Load saved progress
function loadProgress() {
    const progress = JSON.parse(localStorage.getItem('workoutProgress') || '{}');

    Object.keys(progress).forEach(exerciseName => {
        const exerciseElement = Array.from(document.querySelectorAll('.exercise-name'))
            .find(el => el.textContent === exerciseName);

        if (exerciseElement && progress[exerciseName]) {
            exerciseElement.closest('.exercise-item').classList.add('completed');
        }
    });
}

// Add click handlers for exercise tracking after content is loaded
setTimeout(() => {
    trackProgress();
    loadProgress();
}, 1000);