document.addEventListener('DOMContentLoaded', () => {
    // --- 1. Loading Screen ---
    const loadingScreen = document.getElementById('loading-screen');
    window.addEventListener('load', () => {
        setTimeout(() => {
            loadingScreen.classList.add('fade-out');
        }, 2000);
    });

    // --- 2. Custom Cursor & Glow ---
    const cursor = document.getElementById('custom-cursor');
    const cursorGlow = document.getElementById('cursor-glow');

    document.addEventListener('mousemove', (e) => {
        // Dot Cursor
        cursor.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;

        // Glow Cursor (with slight delay for "lag" effect)
        requestAnimationFrame(() => {
            cursorGlow.style.transform = `translate3d(${e.clientX - 20}px, ${e.clientY - 20}px, 0)`;
        });
    });

    // --- 3. Magnetic Buttons ---
    const magneticBtns = document.querySelectorAll('.neon-btn');
    magneticBtns.forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;

            btn.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
        });

        btn.addEventListener('mouseleave', () => {
            btn.style.transform = `translate(0px, 0px)`;
        });
    });

    // --- 4. Anti-Gravity Sound (Using Web Audio API) ---
    let audioCtx;
    function playGravitySound() {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();

        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();

        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(100, audioCtx.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(800, audioCtx.currentTime + 0.5);

        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.6);

        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.6);
    }

    // --- 5. Matter.js Physics System ---
    const gravityBtn = document.getElementById('gravity-btn');
    let isGravityActive = false;
    let engine, runner;
    let domBodies = [];

    gravityBtn.addEventListener('click', () => {
        if (!isGravityActive) {
            playGravitySound();
            initAntiGravity();
        } else {
            location.reload();
        }
    });

    function initAntiGravity() {
        isGravityActive = true;
        gravityBtn.innerText = "⚠ RESET SYSTEM";
        gravityBtn.classList.replace('glow-red', 'glow-cyan');
        document.body.style.overflow = 'hidden';

        const { Engine, Runner, Bodies, Composite, Mouse, MouseConstraint, Body } = Matter;
        engine = Engine.create();
        const world = engine.world;
        engine.world.gravity.y = 1;

        const width = window.innerWidth;
        const height = window.innerHeight;
        const wallThickness = 100;

        // Boundaries
        const ground = Bodies.rectangle(width / 2, height + wallThickness / 2, width * 3, wallThickness, { isStatic: true });
        const ceiling = Bodies.rectangle(width / 2, -wallThickness / 2, width * 3, wallThickness, { isStatic: true });
        const leftWall = Bodies.rectangle(-wallThickness / 2, height / 2, wallThickness, height * 3, { isStatic: true });
        const rightWall = Bodies.rectangle(width + wallThickness / 2, height / 2, wallThickness, height * 3, { isStatic: true });
        Composite.add(world, [ground, ceiling, leftWall, rightWall]);

        // Target all physical elements
        const elements = document.querySelectorAll('.gravity-el');

        elements.forEach(el => {
            const rect = el.getBoundingClientRect();
            const body = Bodies.rectangle(
                rect.left + rect.width / 2,
                rect.top + rect.height / 2,
                rect.width,
                rect.height,
                { restitution: 0.8, frictionAir: 0.05 }
            );

            domBodies.push({ body, dom: el });
            Composite.add(world, body);

            // Preparation
            el.style.width = rect.width + 'px';
            el.style.height = rect.height + 'px';
            el.style.position = 'fixed';
            el.style.top = '0'; el.style.left = '0';
            el.style.margin = '0';
            el.style.zIndex = '9999';
            el.style.transition = 'none';

            // Initial Launch
            Body.applyForce(body, body.position, {
                x: (Math.random() - 0.5) * 0.1,
                y: -Math.random() * 0.2
            });
        });

        // Mouse Constraint
        const mouse = Mouse.create(document.body);
        const mouseConstraint = MouseConstraint.create(engine, {
            mouse: mouse,
            constraint: { stiffness: 0.2, render: { visible: false } }
        });
        Composite.add(world, mouseConstraint);

        runner = Runner.create();
        Runner.run(runner, engine);

        function updateLoop() {
            domBodies.forEach(({ body, dom }) => {
                const { x, y } = body.position;
                const angle = body.angle;
                dom.style.transform = `translate(${x - dom.offsetWidth / 2}px, ${y - dom.offsetHeight / 2}px) rotate(${angle}rad)`;
            });
            if (isGravityActive) requestAnimationFrame(updateLoop);
        }
        updateLoop();
    }

    // --- 6. Scroll Reveals ---
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) entry.target.classList.add('active');
        });
    }, { threshold: 0.1 });
    document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

    // --- 7. Particles ---
    const particleContainer = document.getElementById('particle-container');
    function createParticles() {
        for (let i = 0; i < 20; i++) {
            const p = document.createElement('div');
            p.className = 'particle';
            const size = Math.random() * 5 + 2;
            p.style.width = `${size}px`; p.style.height = `${size}px`;
            p.style.left = `${Math.random() * 100}vw`;
            p.style.animationDuration = `${5 + Math.random() * 10}s`;
            p.style.animationDelay = `${Math.random() * 2}s`;
            particleContainer.appendChild(p);
        }
    }
    createParticles();
});
