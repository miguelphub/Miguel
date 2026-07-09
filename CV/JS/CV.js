document.addEventListener("DOMContentLoaded", () => {
    
    /* ==========================================================================
       1. PRELOADER Y REMOCIÓN
       ========================================================================== */
    const preloader = document.getElementById('preloader');
    setTimeout(() => {
        preloader.style.opacity = '0';
        setTimeout(() => { preloader.style.display = 'none'; }, 500);
    }, 2000); // 2 segundos de simulación de carga de sistema

    /* ==========================================================================
       2. CURSOR PERSONALIZADO (Solo Desktop)
       ========================================================================== */
    const cursorDot = document.querySelector('.cursor-dot');
    const cursorOutline = document.querySelector('.cursor-outline');
    const hoverTargets = document.querySelectorAll('.hover-target, a, button, input, textarea');

    if (window.matchMedia("(pointer: fine)").matches) {
        window.addEventListener('mousemove', (e) => {
            const posX = e.clientX; const posY = e.clientY;
            cursorDot.style.left = `${posX}px`; cursorDot.style.top = `${posY}px`;
            cursorOutline.animate({ left: `${posX}px`, top: `${posY}px` }, { duration: 150, fill: "forwards" });
        });

        hoverTargets.forEach(target => {
            target.addEventListener('mouseenter', () => {
                cursorOutline.style.width = '60px'; cursorOutline.style.height = '60px';
                cursorOutline.style.backgroundColor = 'rgba(0, 240, 255, 0.1)';
            });
            target.addEventListener('mouseleave', () => {
                cursorOutline.style.width = '40px'; cursorOutline.style.height = '40px';
                cursorOutline.style.backgroundColor = 'transparent';
            });
        });
    }

    /* ==========================================================================
       3. MOTOR DE PARTÍCULAS EN CANVAS (Custom JS)
       ========================================================================== */
    const canvas = document.getElementById('particles-bg');
    const ctx = canvas.getContext('2d');
    let particlesArray = [];

    canvas.width = window.innerWidth; canvas.height = window.innerHeight;
    
    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth; canvas.height = window.innerHeight;
        initParticles();
    });

    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 0.5;
            this.speedX = Math.random() * 1 - 0.5;
            this.speedY = Math.random() * 1 - 0.5;
            this.color = Math.random() > 0.5 ? 'rgba(0, 240, 255, 0.5)' : 'rgba(112, 0, 255, 0.5)';
        }
        update() {
            this.x += this.speedX; this.y += this.speedY;
            if (this.size > 0.2) this.size -= 0.005; // Fade over time
            // Rebotar en bordes
            if (this.x < 0 || this.x > canvas.width) this.speedX = -this.speedX;
            if (this.y < 0 || this.y > canvas.height) this.speedY = -this.speedY;
        }
        draw() {
            ctx.fillStyle = this.color; ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function initParticles() {
        particlesArray = [];
        // En pantallas pequeñas bajamos la densidad para que no cueste rendimiento en celular
        const isMobile = window.innerWidth <= 768;
        const divisor = isMobile ? 18000 : 9000;
        const numberOfParticles = (canvas.width * canvas.height) / divisor;
        for (let i = 0; i < numberOfParticles; i++) {
            particlesArray.push(new Particle());
        }
    }

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let i = 0; i < particlesArray.length; i++) {
            particlesArray[i].update();
            particlesArray[i].draw();
            // Conectar líneas
            for (let j = i; j < particlesArray.length; j++) {
                const dx = particlesArray[i].x - particlesArray[j].x;
                const dy = particlesArray[i].y - particlesArray[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                if (distance < 100) {
                    ctx.beginPath();
                    ctx.strokeStyle = `rgba(255, 255, 255, ${0.1 - distance/1000})`;
                    ctx.lineWidth = 0.5;
                    ctx.moveTo(particlesArray[i].x, particlesArray[i].y);
                    ctx.lineTo(particlesArray[j].x, particlesArray[j].y);
                    ctx.stroke();
                }
            }
        }
        requestAnimationFrame(animateParticles);
    }
    initParticles(); animateParticles();

    /* ==========================================================================
       4. EFECTOS DE SCROLL (Barra y Navbar)
       ========================================================================== */
    const scrollProgress = document.getElementById('scroll-progress');
    const navbar = document.getElementById('navbar');
    
    window.addEventListener('scroll', () => {
        // Barra progreso
        const totalScroll = document.documentElement.scrollTop;
        const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        scrollProgress.style.width = `${totalScroll / windowHeight * 100}%`;
        
        // Navbar
        if (window.scrollY > 50) navbar.classList.add('scrolled');
        else navbar.classList.remove('scrolled');
    });

    /* ==========================================================================
       5. TYPEWRITER EFFECT
       ========================================================================== */
    const textArr = ["Analista de Procesos", "Especialista en Automatización", "Estudiante de Ingeniería"];
    const typeElement = document.getElementById('typewriter-text');
    let textIndex = 0; let charIndex = 0; let isDeleting = false;

    function typeEffect() {
        const currentText = textArr[textIndex];
        if (isDeleting) { typeElement.textContent = currentText.substring(0, charIndex - 1); charIndex--; } 
        else { typeElement.textContent = currentText.substring(0, charIndex + 1); charIndex++; }

        let typingSpeed = isDeleting ? 30 : 80;
        if (!isDeleting && charIndex === currentText.length) { typingSpeed = 2000; isDeleting = true; } 
        else if (isDeleting && charIndex === 0) { isDeleting = false; textIndex = (textIndex + 1) % textArr.length; typingSpeed = 500; }

        setTimeout(typeEffect, typingSpeed);
    }
    setTimeout(typeEffect, 2500); // Inicia después del preloader

    /* ==========================================================================
       6. INTERSECTION OBSERVER (Animaciones, Contadores y Barras/Círculos)
       ========================================================================== */
    const observerOptions = { root: null, rootMargin: '0px', threshold: 0.15 };
    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                
                // Animar contadores de estadísticas
                if (entry.target.classList.contains('hero-stats')) {
                    const counters = entry.target.querySelectorAll('.counter');
                    counters.forEach(counter => {
                        counter.innerText = '0';
                        const updateCounter = () => {
                            const target = +counter.getAttribute('data-target');
                            const c = +counter.innerText;
                            const increment = target / 50; // Velocidad
                            if (c < target) { counter.innerText = `${Math.ceil(c + increment)}`; setTimeout(updateCounter, 30); } 
                            else { counter.innerText = target; }
                        };
                        updateCounter();
                    });
                }

                // Animar Barras de progreso
                if(entry.target.querySelector('.progress-bar')) {
                    entry.target.querySelectorAll('.progress-bar').forEach(bar => {
                        bar.style.width = bar.getAttribute('data-width');
                    });
                }

                // Animar Círculos SVG
                if(entry.target.querySelector('.circle')) {
                    entry.target.querySelectorAll('.circle').forEach(circle => {
                        const percent = circle.getAttribute('data-percent');
                        const progressCircle = circle.querySelector('.progress-circle');
                        const radius = progressCircle.r.baseVal.value;
                        const circumference = radius * 2 * Math.PI;
                        progressCircle.style.strokeDasharray = `${circumference} ${circumference}`;
                        const offset = circumference - (percent / 100) * circumference;
                        progressCircle.style.strokeDashoffset = offset;
                    });
                }

                obs.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.animate-up, .hero-stats').forEach(el => observer.observe(el));

    /* ==========================================================================
       7. EFECTO TILT 3D AVANZADO (Solo Desktop)
       ========================================================================== */
    if (window.matchMedia("(min-width: 1024px)").matches) {
        document.querySelectorAll('.tilt-card').forEach(el => {
            el.addEventListener('mousemove', (e) => {
                const rect = el.getBoundingClientRect();
                const x = e.clientX - rect.left; const y = e.clientY - rect.top;
                const centerX = rect.width / 2; const centerY = rect.height / 2;
                const rotateX = ((y - centerY) / centerY) * -5; // Limitado a 5 grados para elegancia
                const rotateY = ((x - centerX) / centerX) * 5;
                
                // Efecto de brillo interior siguiendo el ratón
                el.style.background = `radial-gradient(circle at ${x}px ${y}px, rgba(0, 240, 255, 0.05) 0%, rgba(20, 20, 30, 0.4) 50%)`;
                el.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.01, 1.01, 1.01)`;
            });

            el.addEventListener('mouseleave', () => {
                el.style.background = `rgba(20, 20, 30, 0.4)`;
                el.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
            });
        });
    }

    /* ==========================================================================
       8. FORMULARIO SUBMIT (Prevención por defecto)
       ========================================================================== */
    document.getElementById('contactForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const btn = this.querySelector('button');
        const originalText = btn.innerHTML;
        btn.innerHTML = '<span>ENVIANDO...</span> <i class="fa-solid fa-spinner fa-spin"></i>';
        
        // Simulación de envío
        setTimeout(() => {
            btn.innerHTML = '<span>MENSAJE ENVIADO</span> <i class="fa-solid fa-check"></i>';
            btn.style.color = '#00ffaa';
            btn.style.borderColor = '#00ffaa';
            this.reset();
            
            setTimeout(() => {
                btn.innerHTML = originalText;
                btn.style = '';
            }, 3000);
        }, 1500);
    });

    /* ==========================================================================
       9. MENÚ MÓVIL (ESTE ERA EL BUG PRINCIPAL EN CELULAR)
       El botón de hamburguesa existía en el HTML pero no tenía ningún
       "escuchador" de clic, así que en el teléfono era imposible navegar.
       ========================================================================== */
    const menuBtn = document.getElementById('menuBtn');
    const navLinks = document.getElementById('navLinks');
    const menuIcon = menuBtn.querySelector('i');

    function toggleMenu() {
        const isOpen = navLinks.classList.toggle('active');
        menuIcon.classList.toggle('fa-bars', !isOpen);
        menuIcon.classList.toggle('fa-xmark', isOpen);
    }

    menuBtn.addEventListener('click', toggleMenu);

    // Cerrar el menú al tocar un enlace
    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            menuIcon.classList.remove('fa-xmark');
            menuIcon.classList.add('fa-bars');
        });
    });

    // Si el usuario gira el celular o agranda la ventana, cerramos el menú
    window.addEventListener('resize', () => {
        if (window.innerWidth > 768 && navLinks.classList.contains('active')) {
            navLinks.classList.remove('active');
            menuIcon.classList.remove('fa-xmark');
            menuIcon.classList.add('fa-bars');
        }
    });
});

document.getElementById("contactForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const numero = "50236806424"; // Reemplaza por tu número

    const mensaje = `Hola, Miguel.

Hemos revisado tu currículum y nos ha parecido muy interesante tu perfil. Consideramos que cuentas con las habilidades, conocimientos y la actitud que buscamos para este puesto, por lo que nos gustaría invitarte a formar parte de nuestro equipo.

Si estás interesado, nos gustaría coordinar una entrevista para conocerte mejor y conversar sobre esta oportunidad.

Quedamos atentos a tu respuesta. ¡Esperamos saber de ti pronto!`;

    const url = `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;

    window.open(url, "_blank");
});