/* ===========================
   ANIMACIONES DE SCROLL
=========================== */

window.addEventListener('scroll', () => {
    const header = document.querySelector('.site-header');
    if (!header) return;

    if (window.scrollY > 30) {
        header.classList.add('header-scrolled');
    } else {
        header.classList.remove('header-scrolled');
    }

    // Parallax effect para el fondo
    const scrollY = window.scrollY;
    const bgOverlay = document.querySelector('body::before');
    if (bgOverlay) {
        document.body.style.backgroundPosition = `center ${scrollY * 0.5}px`;
    }

    // Animación de elementos al entrar en viewport
    observarElementos();
});

/* ===========================
   EFECTO PARALLAX CON MOUSE
=========================== */

document.addEventListener('mousemove', (e) => {
    const heroPanel = document.querySelector('.hero-panel');
    if (!heroPanel) return;

    const mouseX = (e.clientX / window.innerWidth) - 0.5;
    const mouseY = (e.clientY / window.innerHeight) - 0.5;

    heroPanel.style.transform = `perspective(1000px) rotateX(${mouseY * 5}deg) rotateY(${mouseX * 5}deg)`;
});

// Resetear transform cuando el mouse sale
document.addEventListener('mouseleave', () => {
    const heroPanel = document.querySelector('.hero-panel');
    if (heroPanel) {
        heroPanel.style.transform = 'perspective(1000px) rotateX(0) rotateY(0)';
    }
});

/* ===========================
   INTERSECTION OBSERVER - ANIMACIONES AL SCROLL
=========================== */

function observarElementos() {
    const options = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animation = `fadeInUp 0.8s ease-out forwards`;
                observer.unobserve(entry.target);
            }
        });
    }, options);

    // Observar todas las tarjetas de características
    document.querySelectorAll('.feature-card').forEach(card => {
        if (!card.hasAttribute('data-observed')) {
            observer.observe(card);
            card.setAttribute('data-observed', 'true');
        }
    });

    // Observar todas las tarjetas de contacto
    document.querySelectorAll('.card-contacto').forEach(card => {
        if (!card.hasAttribute('data-observed')) {
            observer.observe(card);
            card.setAttribute('data-observed', 'true');
        }
    });

    // Observar items de beneficios
    document.querySelectorAll('.benefit-item').forEach(item => {
        if (!item.hasAttribute('data-observed')) {
            observer.observe(item);
            item.setAttribute('data-observed', 'true');
        }
    });
}

/* ===========================
   EFECTOS DE INTERACCIÓN
=========================== */

// Efecto hover ripple en botones
document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', function(event) {
        const ripple = document.createElement('span');
        ripple.style.position = 'absolute';
        ripple.style.pointerEvents = 'none';
        this.style.position = 'relative';
        this.style.overflow = 'hidden';
        
        const rect = this.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = event.clientX - rect.left - size / 2;
        const y = event.clientY - rect.top - size / 2;
        
        ripple.style.left = x + 'px';
        ripple.style.top = y + 'px';
        ripple.style.width = size + 'px';
        ripple.style.height = size + 'px';
        ripple.style.borderRadius = '50%';
        ripple.style.background = 'rgba(255, 255, 255, 0.6)';
        ripple.style.animation = 'rippleEffect 0.8s ease-out';
        
        this.appendChild(ripple);
        setTimeout(() => ripple.remove(), 800);
    });
});

// Efecto de brillo en items de beneficio
document.querySelectorAll('.benefit-item').forEach(item => {
    item.addEventListener('mouseenter', function() {
        this.style.animation = 'glowSecondary 1s ease-in-out infinite';
    });

    item.addEventListener('mouseleave', function() {
        this.style.animation = '';
    });
});

// Agregar keyframes para ripple si no existe
if (!document.querySelector('style[data-ripple]')) {
    const style = document.createElement('style');
    style.setAttribute('data-ripple', 'true');
    style.textContent = `
        @keyframes rippleEffect {
            from {
                transform: scale(0);
                opacity: 1;
            }
            to {
                transform: scale(4);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
}

/* ===========================
   EFECTO DE TILT EN TARJETAS
=========================== */

function aplicarTilt(elemento) {
    elemento.addEventListener('mousemove', function(e) {
        const rect = this.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const rotateX = (y - rect.height / 2) / 10;
        const rotateY = (rect.width / 2 - x) / 10;

        this.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
    });

    elemento.addEventListener('mouseleave', function() {
        this.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale(1)';
    });
}

// Aplicar efecto tilt a tarjetas
document.querySelectorAll('.feature-card, .benefit-item').forEach(card => {
    aplicarTilt(card);
});

/* ===========================
   ANIMACIONES DE CARGA
=========================== */

// Animar elementos cuando se cargan
document.addEventListener('DOMContentLoaded', () => {
    observarElementos();
    
    // Agregar clase de animación a los enlaces de navegación
    document.querySelectorAll('.nav-link').forEach((link, index) => {
        link.style.animation = `slideInDown 0.6s ease-out ${0.1 + (index * 0.1)}s backwards`;
    });

    // Efecto pulse en botones primarios
    document.querySelectorAll('.btn-primary').forEach(btn => {
        btn.addEventListener('mouseenter', () => {
            btn.style.animation = 'pulse 1s ease-in-out';
        });
    });
});
