const wheelCanvas = document.getElementById("wheel");
const ctx = wheelCanvas.getContext("2d");

const spinBtn = document.getElementById("spin-btn");
const clearBtn = document.getElementById("clear-btn");
const resultDiv = document.getElementById("result");
const creditsDiv = document.getElementById("credits");
const board = document.getElementById("betting-board");

let credits = 200;
let currentChip = 5;
let wheelRotation = 0;
let ballAngle = 0;
let spinning = false;

const numbers = [
    {num:0, color:"green"},
    {num:32,color:"red"},{num:15,color:"black"},{num:19,color:"red"},
    {num:4,color:"black"},{num:21,color:"red"},{num:2,color:"black"},
    {num:25,color:"red"},{num:17,color:"black"},{num:34,color:"red"},
    {num:6,color:"black"},{num:27,color:"red"},{num:13,color:"black"},
    {num:36,color:"red"},{num:11,color:"black"},{num:30,color:"red"},
    {num:8,color:"black"},{num:23,color:"red"},{num:10,color:"black"},
    {num:5,color:"red"},{num:24,color:"black"},{num:16,color:"red"},
    {num:33,color:"black"},{num:1,color:"red"},{num:20,color:"black"},
    {num:14,color:"red"},{num:31,color:"black"},{num:9,color:"red"},
    {num:22,color:"black"},{num:18,color:"red"},{num:29,color:"black"},
    {num:7,color:"red"},{num:28,color:"black"},{num:12,color:"red"},
    {num:35,color:"black"},{num:3,color:"red"},{num:26,color:"black"}
];

let bets = {}; // key: number, value: total chips

// ----------------------
// Draw roulette wheel
// ----------------------
function drawWheel() {
    ctx.clearRect(0,0,500,500);

    const cx = 250, cy = 250;
    const outer = 200, inner = 140;

    // Outer ring
    ctx.beginPath();
    ctx.arc(cx, cy, outer+10, 0, Math.PI*2);
    ctx.fillStyle = "#5c3a21";
    ctx.fill();

    // Segments
    const segAngle = (Math.PI*2) / numbers.length;

    numbers.forEach((slot, i) => {
        const start = segAngle * i + wheelRotation;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, outer, start, start + segAngle);
        ctx.fillStyle = slot.color;
        ctx.fill();

        // Number text
        const mid = start + segAngle/2;
        const tx = cx + Math.cos(mid) * 160;
        const ty = cy + Math.sin(mid) * 160;
        ctx.fillStyle = "white";
        ctx.font = "14px Arial";
        ctx.fillText(slot.num, tx-8, ty+5);
    });

    // Inner circle
    ctx.beginPath();
    ctx.arc(cx, cy, inner, 0, Math.PI*2);
    ctx.fillStyle = "#111";
    ctx.fill();

    // Ball
    const ballX = cx + Math.cos(ballAngle) * 150;
    const ballY = cy + Math.sin(ballAngle) * 150;

    ctx.beginPath();
    ctx.arc(ballX, ballY, 10, 0, Math.PI*2);
    ctx.fillStyle = "white";
    ctx.fill();
}

// ----------------------
// Betting board
// ----------------------
function createBoard() {
    for (let i = 1; i <= 36; i++) {
        const cell = document.createElement("div");
        cell.classList.add("bet-cell");
        cell.classList.add(i % 2 === 0 ? "black" : "red");
        cell.textContent = i;
        cell.dataset.number = i;
        cell.onclick = () => placeBet(i);
        board.appendChild(cell);
    }
}

function placeBet(num) {
    if (credits < currentChip) return;

    credits -= currentChip;
    creditsDiv.textContent = "Credits: " + credits;

    bets[num] = (bets[num] || 0) + currentChip;

    const cell = [...document.querySelectorAll(".bet-cell")]
        .find(c => c.dataset.number == num);

    cell.textContent = `${num} (${bets[num]})`;
}

// ----------------------
// Chip selection
// ----------------------
document.querySelectorAll("#chip-select button").forEach(btn => {
    btn.onclick = () => {
        currentChip = parseInt(btn.dataset.chip);
    };
});

// ----------------------
// Spin animation
// ----------------------
function spinWheel() {
    if (spinning) return;
    spinning = true;

    let frames = 180;
    const spinInterval = setInterval(() => {
        wheelRotation += 0.25;
        ballAngle += 0.35;
        drawWheel();

        frames--;
        if (frames <= 0) {
            clearInterval(spinInterval);
            finishSpin();
        }
    }, 10);
}

function finishSpin() {
    const result = numbers[Math.floor(Math.random() * numbers.length)];
    resultDiv.textContent = `Result: ${result.num} (${result.color})`;

    highlightWinner(result.num);

    // payout
    if (bets[result.num]) {
        const win = bets[result.num] * 35;
        credits += win;
        creditsDiv.textContent = "Credits: " + credits;
        resultDiv.textContent += ` — You win ${win}!`;
    }

    spinning = false;
    bets = {};
    resetBoard();
}

function highlightWinner(num) {
    const cell = [...document.querySelectorAll(".bet-cell")]
        .find(c => c.dataset.number == num);

    if (cell) cell.classList.add("highlight");
}

function resetBoard() {
    document.querySelectorAll(".bet-cell").forEach(cell => {
        cell.classList.remove("highlight");
        cell.textContent = cell.dataset.number;
    });
}

// ----------------------
spinBtn.onclick = spinWheel;
clearBtn.onclick = () => { bets = {}; resetBoard(); };

