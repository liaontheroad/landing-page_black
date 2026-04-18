const cursor = document.getElementById('cursor');
const ring = document.getElementById('cursor-ring');
let mx = 0, my = 0, rx = 0, ry = 0;

document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    cursor.style.left = mx + 'px';
    cursor.style.top = my + 'px';
});

function animRing() {
    rx += (mx - rx) * 0.1;
    ry += (my - ry) * 0.1;
    ring.style.left = rx + 'px';
    ring.style.top = ry + 'px';
    requestAnimationFrame(animRing);
}
animRing();

document.querySelectorAll('button, a, .card-hover').forEach(el => {
    el.addEventListener('mouseenter', () => {
        cursor.style.width = '20px';
        cursor.style.height = '20px';
        ring.style.width = '64px';
        ring.style.height = '64px';
    });
    el.addEventListener('mouseleave', () => {
        cursor.style.width = '12px';
        cursor.style.height = '12px';
        ring.style.width = '40px';
        ring.style.height = '40px';
    });
});

const progress = document.getElementById('scroll-progress');
window.addEventListener('scroll', () => {
    const s = document.documentElement.scrollTop;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (s / h * 100) + '%';
}, { passive: true });

let lastScroll = 0;
const nav = document.getElementById('main-nav');
window.addEventListener('scroll', () => {
    const cur = window.scrollY;
    if (cur > lastScroll + 10 && cur > 100) nav.classList.add('hidden-nav');
    else if (cur < lastScroll - 10) nav.classList.remove('hidden-nav');
    lastScroll = cur;
}, { passive: true });

const observerOpts = { threshold: 0.12, rootMargin: '0px 0px -60px 0px' };

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, observerOpts);

document.querySelectorAll(
    '.reveal, .reveal-left, .reveal-right, .reveal-scale, .reveal-slow, .reveal-stagger, .line-wipe, .split-text'
).forEach(el => observer.observe(el));

const heroTitle = document.querySelector('.parallax-hero');
window.addEventListener('scroll', () => {
    if (heroTitle) {
        heroTitle.style.transform = `translateY(${window.scrollY * 0.18}px)`;
    }
}, { passive: true });

const canvas = document.getElementById('dust-canvas');
const ctx = canvas.getContext('2d');

function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resize();
window.addEventListener('resize', resize);

const particles = Array.from({ length: 55 }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    r: Math.random() * 1.4 + 0.3,
    vx: (Math.random() - 0.5) * 0.18,
    vy: -Math.random() * 0.3 - 0.08,
    alpha: Math.random() * 0.4 + 0.05,
    life: Math.random() * 200 + 60,
    age: 0
}));

function respawn(p) {
    p.x = Math.random() * canvas.width;
    p.y = canvas.height + 10;
    p.r = Math.random() * 1.4 + 0.3;
    p.vx = (Math.random() - 0.5) * 0.18;
    p.vy = -Math.random() * 0.3 - 0.08;
    p.alpha = Math.random() * 0.4 + 0.05;
    p.life = Math.random() * 200 + 60;
    p.age = 0;
}

function drawDust() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.age++;
        const fade = 1 - p.age / p.life;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(240,234,220,${p.alpha * fade})`;
        ctx.fill();
        if (p.age >= p.life || p.y < -10) respawn(p);
    });
    requestAnimationFrame(drawDust);
}
drawDust();

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
});

window.addEventListener('load', () => {
    document.querySelectorAll('.hero .reveal, .hero .reveal-right').forEach((el, i) => {
        setTimeout(() => el.classList.add('visible'), i * 180);
    });
});

(function() {
    const lc = document.getElementById('lightning-canvas');
    const lx = lc.getContext('2d');

    function lResize() {
        lc.width = window.innerWidth;
        lc.height = window.innerHeight;
    }
    lResize();
    window.addEventListener('resize', lResize);

    function boltPoints(x1, y1, x2, y2, depth) {
        if (depth === 0) return [[x1, y1], [x2, y2]];
        const mx = (x1 + x2) / 2 + (Math.random() - 0.5) * (Math.abs(x2 - x1) + Math.abs(y2 - y1)) * 0.38;
        const my = (y1 + y2) / 2 + (Math.random() - 0.5) * (Math.abs(x2 - x1) + Math.abs(y2 - y1)) * 0.18;
        return [
            ...boltPoints(x1, y1, mx, my, depth - 1),
            ...boltPoints(mx, my, x2, y2, depth - 1).slice(1)
        ];
    }

    let bolts = [];
    let lFrame = 0;

    function spawnBolt() {
        const startX = Math.random() * lc.width;
        const startY = 0;
        const endX = startX + (Math.random() - 0.5) * 300;
        const endY = lc.height * (0.35 + Math.random() * 0.55);
        const pts = boltPoints(startX, startY, endX, endY, 7);

        const branches = [];
        if (Math.random() < 0.55) {
            const bi = Math.floor(pts.length * (0.3 + Math.random() * 0.4));
            const bx = pts[bi][0] + (Math.random() - 0.5) * 180;
            const by = pts[bi][1] + Math.random() * 160;
            branches.push(boltPoints(pts[bi][0], pts[bi][1], bx, by, 5));
        }

        bolts.push({
            pts,
            branches,
            alpha: 0.04 + Math.random() * 0.07,
            life: 8 + Math.floor(Math.random() * 10),
            age: 0,
            color: Math.random() < 0.3 ? '200,180,240' : '240,234,220'
        });
    }

    function drawLightning() {
        lx.clearRect(0, 0, lc.width, lc.height);
        lFrame++;

        if (lFrame % (60 + Math.floor(Math.random() * 120)) === 0) {
            spawnBolt();
            if (Math.random() < 0.25) spawnBolt();
        }

        bolts = bolts.filter(b => b.age < b.life);

        bolts.forEach(b => {
            const progress = b.age / b.life;
            const a = b.alpha * (progress < 0.3
                ? progress / 0.3
                : 1 - (progress - 0.3) / 0.7);

            const drawPath = (pts, width) => {
                if (pts.length < 2) return;
                lx.beginPath();
                lx.moveTo(pts[0][0], pts[0][1]);
                for (let i = 1; i < pts.length; i++) {
                    lx.lineTo(pts[i][0], pts[i][1]);
                }
                lx.strokeStyle = `rgba(${b.color},${a})`;
                lx.lineWidth = width;
                lx.lineCap = 'round';
                lx.lineJoin = 'round';
                lx.stroke();
            };

            drawPath(b.pts, 0.6);
            lx.globalAlpha = 0.35;
            drawPath(b.pts, 2.5);
            lx.globalAlpha = 1;

            b.branches.forEach(br => {
                drawPath(br, 0.4);
            });

            b.age++;
        });

        requestAnimationFrame(drawLightning);
    }
    spawnBolt();
    drawLightning();
})();