// ═══ PARTICLE CANVAS ═══
const canvas = document.getElementById('particleCanvas');
const ctx = canvas.getContext('2d');
let particles = [];
let animFrame;

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);

class Particle {
    constructor() { this.reset(); }

    reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        this.size = Math.random() * 2 + 0.5;
        this.alpha = Math.random() * 0.6 + 0.1;
        this.type = Math.random() > 0.7 ? 'circuit' : 'dot';
        this.life = 0;
        this.maxLife = Math.random() * 300 + 200;
        this.color = Math.random() > 0.6 ? '#00d4ff' : Math.random() > 0.5 ? '#00ffcc' : '#0057ff';
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life++;
        if (this.life > this.maxLife || this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) {
            this.reset();
        }
    }

    draw() {
        const progress = this.life / this.maxLife;
        const fade = progress < 0.1 ? progress * 10 : progress > 0.9 ? (1 - progress) * 10 : 1;
        ctx.globalAlpha = this.alpha * fade;
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 8;
        ctx.shadowColor = this.color;

        if (this.type === 'dot') {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        } else {
            ctx.fillRect(this.x - this.size, this.y - this.size / 3, this.size * 2, this.size / 1.5);
        }

        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
    }
}

// Create connections (circuit lines)
class CircuitLine {
    constructor() { this.reset(); }
    reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.floor(Math.random() * 20) * (canvas.height / 20);
        this.length = Math.random() * 120 + 40;
        this.speed = Math.random() * 1.5 + 0.5;
        this.alpha = Math.random() * 0.3 + 0.05;
        this.color = Math.random() > 0.5 ? '#00d4ff' : '#0057ff';
        this.done = false;
        this.drawn = 0;
    }
    update() {
        this.drawn = Math.min(this.drawn + this.speed * 2, this.length);
        if (this.drawn >= this.length) this.done = true;
    }
    draw() {
        ctx.globalAlpha = this.alpha;
        ctx.strokeStyle = this.color;
        ctx.shadowBlur = 6;
        ctx.shadowColor = this.color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x + this.drawn, this.y);
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
    }
}

// Init
for (let i = 0; i < 80; i++) particles.push(new Particle());
let lines = [];
for (let i = 0; i < 15; i++) lines.push(new CircuitLine());

// Draw connections between nearby particles
function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 100) {
                ctx.globalAlpha = (1 - dist / 100) * 0.15;
                ctx.strokeStyle = '#00d4ff';
                ctx.lineWidth = 0.5;
                ctx.beginPath();
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.stroke();
                ctx.globalAlpha = 1;
            }
        }
    }
}

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw circuit lines
    if (Math.random() < 0.03 && lines.length < 25) lines.push(new CircuitLine());
    lines = lines.filter(l => !l.done);
    lines.forEach(l => { l.update(); l.draw(); });

    drawConnections();
    particles.forEach(p => { p.update(); p.draw(); });

    animFrame = requestAnimationFrame(animate);
}

animate();

// ═══ SCROLL REVEAL ═══
const reveals = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');

function checkReveal() {
    reveals.forEach(el => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.88) {
            el.classList.add('visible');
        }
    });
}

window.addEventListener('scroll', checkReveal);
checkReveal();

// ═══ PROGRESS BAR ═══
window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.body.scrollHeight - window.innerHeight;
    const progress = (scrollTop / docHeight) * 100;
    document.getElementById('progressBar').style.width = progress + '%';
});

// ═══ PARALLAX FLOAT CARDS ═══
window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    const cards = document.querySelectorAll('.float-card');
    cards.forEach((card, i) => {
        const speed = 0.03 + i * 0.01;
        card.style.transform = `translateY(${scrollY * speed}px)`;
    });
});

// ═══ MOUSE PARALLAX ON HERO ═══
document.addEventListener('mousemove', (e) => {
    const hero = document.getElementById('hero');
    const rect = hero.getBoundingClientRect();
    if (rect.bottom > 0) {
        const x = (e.clientX / window.innerWidth - 0.5) * 20;
        const y = (e.clientY / window.innerHeight - 0.5) * 20;
        hero.querySelector('.hero-content').style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
    }
});

// ═══ COUNTER ANIMATION ═══
function animateCounter(el, target, suffix = '') {
    let current = 0;
    const increment = target / 60;
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            el.textContent = target + suffix;
            clearInterval(timer);
        } else {
            el.textContent = Math.floor(current) + suffix;
        }
    }, 16);
}

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const statNums = entry.target.querySelectorAll('.stat-danger');
            statNums.forEach(el => {
                const text = el.textContent;
                const num = parseInt(text);
                if (!isNaN(num)) {
                    const suffix = text.replace(String(num), '');
                    animateCounter(el, num, suffix);
                }
            });
        }
    });
}, { threshold: 0.5 });

const problema = document.getElementById('problema');
if (problema) observer.observe(problema);