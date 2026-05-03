import './style.css'

// --- Decryption animation removed as requested ---

// --- Theme Switcher ---
const themeBtns = document.querySelectorAll('.theme-btn');
const body = document.body;

themeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const theme = btn.getAttribute('data-theme-val');
        body.setAttribute('data-theme', theme);
        
        // Update active class
        themeBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        // Save to localStorage
        localStorage.setItem('portfolio-theme', theme);
    });
});

// Load saved theme
const savedTheme = localStorage.getItem('portfolio-theme');
if (savedTheme) {
    body.setAttribute('data-theme', savedTheme);
    themeBtns.forEach(btn => {
        if (btn.getAttribute('data-theme-val') === savedTheme) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
}

// --- Cursor Glow Trail ---
const cursorGlow = document.getElementById('cursor-glow');
document.addEventListener('mousemove', (e) => {
    cursorGlow.style.left = e.clientX + 'px';
    cursorGlow.style.top = e.clientY + 'px';
});

// --- Signal Wave on Headings ---
const titles = document.querySelectorAll('.section-title');
titles.forEach(title => {
    title.addEventListener('mouseenter', () => {
        title.style.animation = 'signal-pulse 1s ease-out';
    });
    title.addEventListener('animationend', () => {
        title.style.animation = '';
    });
});

// Add CSS for signal pulse dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes signal-pulse {
        0% { text-shadow: 0 0 0px var(--accent-primary); }
        50% { text-shadow: 0 0 20px var(--accent-primary), 0 0 40px var(--accent-primary); }
        100% { text-shadow: 0 0 0px var(--accent-primary); }
    }
`;
document.head.appendChild(style);

// --- Form Handling ---
const contactForm = document.getElementById('contact-form');
const successMsg = document.getElementById('form-status');

if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const formData = new FormData(contactForm);
        const name = formData.get('Name');
        const email = formData.get('Email');
        const message = formData.get('Message');
        
        // ============================================================
        // SECURITY LAYER: Strict Whitelist Validation
        // ============================================================

        const nameStr    = name    ? name.toString().trim()    : '';
        const emailStr   = email   ? email.toString().trim()   : '';
        const messageStr = message ? message.toString().trim()  : '';

        // NAME: Only letters (a-z, A-Z) and spaces — NOTHING ELSE
        const nameAllowed = /^[a-zA-Z\s]+$/;

        // MESSAGE: Only letters (a-z, A-Z) and spaces — NOTHING ELSE
        const messageAllowed = /^[a-zA-Z\s]+$/;

        // EMAIL: Standard format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (nameStr === '') {
            successMsg.innerText = '[!] ACCESS DENIED: Name field cannot be empty.';
            successMsg.style.color = 'var(--accent-danger)';
            successMsg.style.display = 'block';
            return;
        }

        if (!nameAllowed.test(nameStr)) {
            successMsg.innerText = '[!] ACCESS DENIED: Name must contain letters only — no symbols, numbers, or special characters.';
            successMsg.style.color = 'var(--accent-danger)';
            successMsg.style.display = 'block';
            return;
        }

        if (!emailRegex.test(emailStr)) {
            successMsg.innerText = '[!] ACCESS DENIED: Invalid email format detected.';
            successMsg.style.color = 'var(--accent-danger)';
            successMsg.style.display = 'block';
            return;
        }

        if (messageStr === '') {
            successMsg.innerText = '[!] ACCESS DENIED: Message field cannot be empty.';
            successMsg.style.color = 'var(--accent-danger)';
            successMsg.style.display = 'block';
            return;
        }

        if (messageStr.length > 200) {
            successMsg.innerText = '[!] ACCESS DENIED: Message exceeds 200 character limit.';
            successMsg.style.color = 'var(--accent-danger)';
            successMsg.style.display = 'block';
            return;
        }

        if (!messageAllowed.test(messageStr)) {
            successMsg.innerText = '[!] SECURITY ALERT: Message must contain letters only — no symbols, numbers, or special characters.';
            successMsg.style.color = 'var(--accent-danger)';
            successMsg.style.display = 'block';
            return;
        }

        const btn = contactForm.querySelector('button[type="submit"]');
        const originalText = btn.innerText;
        btn.innerText = 'SENDING...';
        
        fetch('https://formsubmit.co/ajax/zaeemshafqat750@gmail.com', {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            contactForm.reset();
            btn.innerText = originalText;
            if (successMsg) {
                successMsg.innerText = 'Signal Sent Successfully.';
                successMsg.style.color = 'var(--accent-primary)';
                successMsg.style.display = 'block';
                setTimeout(() => successMsg.style.display = 'none', 5000);
            }
        })
        .catch(error => {
            btn.innerText = originalText;
            if (successMsg) {
                successMsg.innerText = 'Error sending signal.';
                successMsg.style.color = 'var(--accent-danger)';
                successMsg.style.display = 'block';
            }
        });
    });

    // --- Real-time Validation Alert ---
    const nameInput = document.getElementById('op-name');
    const msgInput = document.getElementById('trans-data');

    if (nameInput && msgInput) {
        [nameInput, msgInput].forEach(input => {
            input.addEventListener('input', (e) => {
                const originalVal = e.target.value;
                // Replace any character that is NOT a letter or space with empty string
                const cleanVal = originalVal.replace(/[^a-zA-Z\s]/g, '');
                
                if (originalVal !== cleanVal) {
                    e.target.value = cleanVal;
                    successMsg.innerText = '[!] IMMEDIATE ALERT: Only letters and spaces are allowed.';
                    successMsg.style.color = 'var(--accent-danger)';
                    successMsg.style.display = 'block';
                } else {
                    if (successMsg.innerText.includes('IMMEDIATE ALERT')) {
                        successMsg.style.display = 'none';
                        successMsg.innerText = '';
                    }
                }
            });
        });
    }
}

// --- Cyber Background Particle System ---
class CyberBackground {
    constructor() {
        this.canvas = document.getElementById('bg-canvas');
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.particleCount = 60;
        this.mouse = { x: null, y: null, radius: 150 };
        
        window.addEventListener('resize', () => this.resize());
        window.addEventListener('mousemove', (e) => {
            this.mouse.x = e.x;
            this.mouse.y = e.y;
        });
        
        this.resize();
        this.init();
        this.animate();
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    init() {
        this.particles = [];
        for (let i = 0; i < this.particleCount; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                size: Math.random() * 2 + 1,
                speedX: (Math.random() - 0.5) * 0.5,
                speedY: (Math.random() - 0.5) * 0.5,
                color: Math.random() > 0.5 ? '#00ff41' : '#00a8ff'
            });
        }
    }

    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        for (let i = 0; i < this.particles.length; i++) {
            let p = this.particles[i];
            
            // Move
            p.x += p.speedX;
            p.y += p.speedY;
            
            // Bounce
            if (p.x < 0 || p.x > this.canvas.width) p.speedX *= -1;
            if (p.y < 0 || p.y > this.canvas.height) p.speedY *= -1;
            
            // Draw Particle
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fillStyle = p.color;
            this.ctx.globalAlpha = 0.3;
            this.ctx.fill();
            
            // Draw Connections
            for (let j = i; j < this.particles.length; j++) {
                let p2 = this.particles[j];
                let dx = p.x - p2.x;
                let dy = p.y - p2.y;
                let distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < 150) {
                    this.ctx.beginPath();
                    this.ctx.strokeStyle = p.color;
                    this.ctx.globalAlpha = 1 - (distance / 150);
                    this.ctx.lineWidth = 0.5;
                    this.ctx.moveTo(p.x, p.y);
                    this.ctx.lineTo(p2.x, p2.y);
                    this.ctx.stroke();
                }
            }
            
            // Mouse Interaction
            if (this.mouse.x) {
                let dx = p.x - this.mouse.x;
                let dy = p.y - this.mouse.y;
                let distance = Math.sqrt(dx * dx + dy * dy);
                if (distance < this.mouse.radius) {
                    const force = (this.mouse.radius - distance) / this.mouse.radius;
                    p.x += dx * force * 0.02;
                    p.y += dy * force * 0.02;
                }
            }
        }
        
        requestAnimationFrame(() => this.animate());
    }
}

// --- Initialize ---
window.onload = () => {
    new CyberBackground();
};

// --- Intersection Observer for Scroll Animations & Nav Highlighting ---
const observerOptions = {
    threshold: 0.2, // Trigger when 20% of section is visible
    rootMargin: "-100px 0px -200px 0px" // Adjust for navbar height
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        // Animation Logic
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
            
            // Nav Highlighting Logic
            const id = entry.target.getAttribute('id');
            if (id) {
                let navLink = document.querySelector(`.nav-links a[href*="#${id}"]`);
                
                // Special case for Skills which might point to /skills instead of /#skills
                if (!navLink && id === 'skills') {
                    navLink = document.querySelector(`.nav-links a[href$="/skills"]`) || 
                              document.querySelector(`.nav-links a[href$="/skills.html"]`);
                }

                if (navLink) {
                    document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
                    navLink.classList.add('active');
                }
            }
        }
    });
}, observerOptions);

document.querySelectorAll('section').forEach(section => {
    observer.observe(section);
});

// --- Dashboard Counter Animation ---
const counters = document.querySelectorAll('.count-up');
const countOptions = { threshold: 0.5 };

const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const target = +entry.target.getAttribute('data-target');
            let count = 0;
            const updateCount = () => {
                const increment = target / 100;
                    if (count < target) {
                        count = Math.ceil(count + increment);
                        entry.target.innerText = count;
                        setTimeout(updateCount, 20);
                    } else {
                        entry.target.innerText = target + '+';
                    }
            };
            updateCount();
            counterObserver.unobserve(entry.target);
        }
    });
}, countOptions);

counters.forEach(counter => counterObserver.observe(counter));

// --- Cursor Snake Trail ---
class CursorSnake {
    constructor() {
        this.container = document.getElementById('cursor-snake');
        if (!this.container) return;
        this.segments = [];
        this.segmentCount = 12;
        this.history = [];
        this.historyLimit = 15;
        
        for (let i = 0; i < this.segmentCount; i++) {
            const el = document.createElement('div');
            el.className = 'snake-segment';
            el.style.color = i % 2 === 0 ? 'var(--accent-primary)' : 'var(--accent-secondary)';
            el.style.opacity = 1 - (i / this.segmentCount);
            el.style.width = `${8 - (i * 0.5)}px`;
            el.style.height = `${8 - (i * 0.5)}px`;
            this.container.appendChild(el);
            this.segments.push({ el, x: 0, y: 0 });
        }
        
        this.animate();
    }

    update(x, y) {
        this.history.unshift({ x, y });
        if (this.history.length > this.historyLimit) {
            this.history.pop();
        }
    }

    animate() {
        this.segments.forEach((seg, i) => {
            const targetIndex = Math.min(i, this.history.length - 1);
            const target = this.history[targetIndex] || { x: 0, y: 0 };
            
            // LERP for smooth follow
            seg.x += (target.x - seg.x) * 0.3;
            seg.y += (target.y - seg.y) * 0.3;
            
            seg.el.style.left = `${seg.x}px`;
            seg.el.style.top = `${seg.y}px`;
        });
        
        requestAnimationFrame(() => this.animate());
    }
}

let snake;

// --- Initialize ---
document.addEventListener('DOMContentLoaded', () => {
    new CyberBackground();
    snake = new CursorSnake();

    // --- Mobile Menu Toggle ---
    const menuToggle = document.getElementById('mobile-menu');
    const navLinks = document.querySelector('.nav-links');

    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            menuToggle.classList.toggle('is-active');
            navLinks.classList.toggle('active');
            
            // Prevent scrolling when menu is open
            document.body.style.overflow = navLinks.classList.contains('active') ? 'hidden' : 'auto';
        });

        // Close menu when a link is clicked
        const links = navLinks.querySelectorAll('a');
        links.forEach(link => {
            link.addEventListener('click', () => {
                menuToggle.classList.remove('is-active');
                navLinks.classList.remove('active');
                document.body.style.overflow = 'auto';
            });
        });
    }
});

// --- Mouse Effects ---
const updateCursor = (e) => {
    const glow = document.getElementById('cursor-glow');
    const kali = document.getElementById('cursor-kali');
    
    const x = e.clientX;
    const y = e.clientY;

    if (glow) {
        glow.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    }
    
    if (kali) {
        const target = e.target;
        let scale = 1;
        let filter = 'drop-shadow(0 0 5px var(--accent-secondary))';
        
        if (target && (target.tagName === 'A' || target.tagName === 'BUTTON' || target.closest('a') || target.closest('button'))) {
            scale = 1.5;
            filter = 'drop-shadow(0 0 15px var(--accent-primary))';
        }
        
        kali.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${scale})`;
        kali.style.filter = filter;
    }

    if (snake) {
        snake.update(x, y);
    }
};

document.addEventListener('mousemove', updateCursor);
document.addEventListener('mousedown', (e) => {
    const kali = document.getElementById('cursor-kali');
    if (kali) {
        kali.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%) scale(0.85)`;
    }
});
document.addEventListener('mouseup', updateCursor);

// Initialize cursor position so it doesn't start at (0,0)
window.addEventListener('mouseover', (e) => {
    updateCursor(e);
}, { once: true });

// --- Experience Node Graph Logic ---
function drawNetworkLines() {
    const nodes = document.querySelectorAll('.node');
    const svg = document.getElementById('network-lines');
    if (!svg || nodes.length < 2) return;
    
    svg.innerHTML = ''; // Clear existing lines
    
    const nodeData = Array.from(nodes).map(node => {
        const rect = node.getBoundingClientRect();
        const containerRect = node.parentElement.getBoundingClientRect();
        return {
            x: rect.left - containerRect.left + rect.width / 2,
            y: rect.top - containerRect.top + rect.height / 2
        };
    });

    for (let i = 0; i < nodeData.length - 1; i++) {
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', nodeData[i].x);
        line.setAttribute('y1', nodeData[i].y);
        line.setAttribute('x2', nodeData[i+1].x);
        line.setAttribute('y2', nodeData[i+1].y);
        line.setAttribute('stroke', 'rgba(0, 168, 255, 0.4)');
        line.setAttribute('stroke-width', '2');
        line.setAttribute('stroke-dasharray', '5,5');
        svg.appendChild(line);
    }
}

window.addEventListener('resize', drawNetworkLines);
setTimeout(drawNetworkLines, 500); // Initial draw

// --- Circular Skills Positioning ---
const circularTargets = document.querySelectorAll('.circular-target');

circularTargets.forEach(target => {
    const items = target.querySelectorAll('.skill-item');
    const total = items.length;
    const radius = 200; // Comfortable radius for single column

    items.forEach((item, index) => {
        const angle = (index / total) * 2 * Math.PI;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        
        // Store coordinates in CSS variables for smooth transition
        item.style.setProperty('--x', `${x}px`);
        item.style.setProperty('--y', `${y}px`);
    });
});
