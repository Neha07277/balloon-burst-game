const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const pumpBtn = document.getElementById("pumpBtn");
const scoreText = document.getElementById("score");
const restartBtn = document.getElementById("restartBtn");


// Sounds
const pumpSound = new Audio("assets/pump.mp3");
const popSound = new Audio("assets/pop.mp3");
pumpSound.loop = true;

let celebrationTimer = 0;

let score = 0;
let balloons = [];
let particles = [];

// Create Balloon
function createBalloon() {
    return {
        x: canvas.width / 2,
        y: canvas.height - 130,
        radius: 25,
        maxRadius: 65,
        inflating: false,
        flying: false,
        dx: 0,
        dy: 0,
        color: `hsl(${Math.random() * 360}, 80%, 60%)`
    };
}

// Add first balloon
balloons.push(createBalloon());

// Pump Controls (Pointer Events – works on all devices)
pumpBtn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    startPump();
});

pumpBtn.addEventListener("pointerup", stopPump);
pumpBtn.addEventListener("pointerleave", stopPump);

// Start Pump
function startPump() {
    let canPump = false;

    balloons.forEach(b => {
        if (!b.flying) {
            b.inflating = true;
            canPump = true;
        }
    });

    if (canPump) {
        pumpSound.pause();
        pumpSound.currentTime = 0;
        pumpSound.play().catch(() => {});
    }
}

// Stop Pump
function stopPump() {
    balloons.forEach(b => b.inflating = false);
    pumpSound.pause();
    pumpSound.currentTime = 0;
}

// Inflate Balloons
function inflateBalloons() {
    balloons.forEach(b => {
        if (b.inflating && !b.flying) {
            if (b.radius < b.maxRadius) {
                b.radius += 1.5;
            } else {
                // Balloon is full → fly
                b.flying = true;
                b.inflating = false;

                pumpSound.pause();
                pumpSound.currentTime = 0;

                b.dx = (Math.random() * 2 - 1) * 2.5;
                b.dy = -2 - Math.random() * 2;
            }
        }
    });
}

function restartGame() {
    score = 0;
    scoreText.textContent = score;
    balloons = [];
    particles = [];
    balloons.push(createBalloon());

    pumpSound.pause();
    pumpSound.currentTime = 0;
}

restartBtn.addEventListener("click", restartGame);



// Move Balloons
function moveBalloons() {
    balloons.forEach(b => {
        if (!b.flying) return;

        b.x += b.dx;
        b.y += b.dy;

        if (b.x <= b.radius || b.x >= canvas.width - b.radius) b.dx *= -1;
        if (b.y <= b.radius || b.y >= canvas.height - b.radius) b.dy *= -1;
    });
}

// Draw Balloons
function drawBalloons() {
    balloons.forEach(b => {
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fillStyle = b.color;
        ctx.fill();
        ctx.closePath();

        ctx.beginPath();
        ctx.moveTo(b.x, b.y + b.radius);
        ctx.lineTo(b.x, b.y + b.radius + 30);
        ctx.strokeStyle = "#555";
        ctx.stroke();
    });
}

// Pop Balloon
canvas.addEventListener("click", (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    balloons.forEach((b, i) => {
        const dist = Math.sqrt((x - b.x) ** 2 + (y - b.y) ** 2);
        if (dist <= b.radius && b.flying) {
            popSound.pause();
            popSound.currentTime = 0;
            popSound.play();

            createParticles(b.x, b.y);
               celebrationTimer = 30;


            balloons.splice(i, 1);
            score++;
            scoreText.textContent = score;

            balloons.push(createBalloon());
        }
    });
});

// Star Particles
function createParticles(x, y) {
    for (let i = 0; i < 15; i++) {
        particles.push({
            x,
            y,
            dx: Math.random() * 4 - 2,
            dy: Math.random() * 4 - 2,
            life: 30
        });
    }
}

function drawParticles() {
    particles.forEach((p, i) => {
        ctx.font = "20px Arial";
        ctx.fillText("⭐", p.x, p.y);
        p.x += p.dx;
        p.y += p.dy;
        p.life--;
        if (p.life <= 0) particles.splice(i, 1);
    });
}

function drawCelebration() {
    if (celebrationTimer > 0) {
        ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.font = "bold 40px Comic Sans MS";
        ctx.fillStyle = "#ff4d6d";
        ctx.fillText("🎉 YAY! 🎉", canvas.width / 2 - 90, canvas.height / 2);

        celebrationTimer--;
    }
}


// Game Loop
function gameLoop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    inflateBalloons();
    moveBalloons();
    drawBalloons();
    drawParticles();
    drawCelebration();
    requestAnimationFrame(gameLoop);
}

gameLoop();
