const canvas = document.getElementById('mainCanvas');
const ctx = canvas.getContext('2d');

let width, height;
let mouse = { x: undefined, y: undefined, radius: 100 };
let mouseActive = false;

const CONFIG = {
    name: "Valecita",
    heartColor: "#ff0000",
    rainColor: "rgba(204, 0, 0, 0.4)",
    particleCount: 1500, // modifica cantidad
    rainCount: 50        // modifa velocidad
};

let heartParticles = [];
let rainDrops = [];

function pointOnHeart(t) {
    let x = 16 * Math.pow(Math.sin(t), 3);
    let y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    return { x, y };
}

class HeartParticle {
    constructor(x, y, type, scale) {
        this.baseX = x;
        this.baseY = y;
        this.x = x;
        this.y = y;
        this.type = type;
        this.scale = scale;
        this.size = (type === 'border') ? Math.random() * 2 + 1 : Math.random() * 1.5 + 0.5;
        this.color = Math.random() > 0.9 ? '#ffffff' : CONFIG.heartColor;
        this.density = Math.random() * 10 + 5; // Reducida la densidad para cálculos más rápidos
    }

    draw() {
        // Dibujamos cuadrados en lugar de círculos para mayor velocidad (casi no se nota la diferencia en tamaños pequeños)
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.size, this.size);
    }

    update(pulse) {
        let dx = this.baseX - width / 2;
        let dy = this.baseY - height / 2;
        let shift = (pulse - 1) * (this.type === 'border' ? 20 : 10);
        
        let targetX = this.baseX + (dx / this.scale) * shift;
        let targetY = this.baseY + (dy / this.scale) * shift;

        if (mouse.x && mouse.y && mouseActive) {
            // Usamos distancia al cuadrado para evitar la raíz cuadrada (más rápido)
            let dxMouse = this.x - mouse.x;
            let dyMouse = this.y - mouse.y;
            let distSq = dxMouse * dxMouse + dyMouse * dyMouse;
            let radiusSq = mouse.radius * mouse.radius;

            if (distSq < radiusSq) {
                let dist = Math.sqrt(distSq);
                let force = (mouse.radius - dist) / mouse.radius;
                let angle = Math.atan2(dyMouse, dxMouse);
                this.x += Math.cos(angle) * force * this.density;
                this.y += Math.sin(angle) * force * this.density;
                return;
            }
        }
        this.x += (targetX - this.x) * 0.1;
        this.y += (targetY - this.y) * 0.1;
    }
}

class RainDrop {
    constructor() {
        this.reset();
        this.y = Math.random() * height;
    }

    reset() {
        this.x = Math.random() * width;
        this.y = Math.random() * -height;
        this.speed = Math.random() * 2 + 2;
        this.size = Math.random() * 8 + 12;
        this.opacity = Math.random() * 0.3 + 0.1;
    }

    draw() {
        ctx.fillStyle = CONFIG.rainColor.replace('0.4', this.opacity.toFixed(2));
        ctx.font = `${this.size}px Arial`;
        ctx.fillText(CONFIG.name, this.x, this.y);
    }

    update() {
        this.y += this.speed;
        if (this.y > height + 50) this.reset();
    }
}

function init() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    heartParticles = [];
    rainDrops = [];

    for (let i = 0; i < CONFIG.rainCount; i++) rainDrops.push(new RainDrop());

    let minDim = Math.min(width, height);
    let scale = minDim * 0.025;

    for (let i = 0; i < CONFIG.particleCount; i++) {
        let t = Math.PI * 2 * Math.random();
        let pos = pointOnHeart(t);
        let type = Math.random() > 0.5 ? 'border' : 'center';
        let spread = type === 'border' ? 1 : Math.sqrt(Math.random());
        let x = width / 2 + pos.x * scale * spread;
        let y = height / 2 + pos.y * scale * spread;
        heartParticles.push(new HeartParticle(x, y, type, scale));
    }
}

function animate() {
    // Limpieza más agresiva para mejor rendimiento
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)'; 
    ctx.fillRect(0, 0, width, height);

    rainDrops.forEach(d => { d.update(); d.draw(); });

    let pulse = 1 + 0.08 * Math.pow(Math.sin(Date.now() * 0.003), 2);
    
    // SIN shadowBlur para máximo rendimiento
    heartParticles.forEach(p => {
        p.update(pulse);
        p.draw();
    });

    requestAnimationFrame(animate);
}

// Eventos para Mouse (PC)
canvas.addEventListener('mousemove', e => { 
    mouse.x = e.clientX; 
    mouse.y = e.clientY; 
    mouseActive = true; 
});
canvas.addEventListener('mouseleave', () => { mouseActive = false; });

canvas.addEventListener('touchstart', e => {
    mouseActive = true;
    mouse.x = e.touches[0].clientX;
    mouse.y = e.touches[0].clientY;
}, { passive: false });

canvas.addEventListener('touchmove', e => {
    mouse.x = e.touches[0].clientX;
    mouse.y = e.touches[0].clientY;
    e.preventDefault(); 
}, { passive: false });

canvas.addEventListener('touchend', () => { mouseActive = false; });

init();
animate();