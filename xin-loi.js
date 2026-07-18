// Floating hearts background
const heartsContainer = document.getElementById('hearts');
const heartIcons = ['fa-heart', 'fa-heart', 'fa-face-kiss-wink-heart'];

function spawnHeart() {
  const el = document.createElement('i');
  el.className = `fa-solid ${heartIcons[Math.floor(Math.random() * heartIcons.length)]}`;
  el.style.left = `${Math.random() * 100}%`;
  el.style.fontSize = `${12 + Math.random() * 20}px`;
  const duration = 6 + Math.random() * 6;
  el.style.animationDuration = `${duration}s`;
  heartsContainer.appendChild(el);
  setTimeout(() => el.remove(), duration * 1000);
}

setInterval(spawnHeart, 500);
for (let i = 0; i < 10; i++) setTimeout(spawnHeart, i * 200);

// Buttons interaction
const btnYes = document.getElementById('btnYes');
const btnNo = document.getElementById('btnNo');
const btnRow = document.querySelector('.btn-row');
const reply = document.getElementById('reply');

const noReplies = [
  'Em thử ấn lại xem nào... nút nó trốn rồi kìa',
  'Nhanh tay lên chứ, nút "Em tha thứ" đang chờ em đó',
  'Anh xin em, đừng ấn nút đó nữa mà :(',
];

let noClickCount = 0;
const dodgeMargin = 12;

function rectsOverlap(a, b, margin) {
  return !(
    a.right + margin < b.left ||
    a.left - margin > b.right ||
    a.bottom + margin < b.top ||
    a.top - margin > b.bottom
  );
}

function moveButtonAway() {
  const rowRect = btnRow.getBoundingClientRect();
  const btnRect = btnNo.getBoundingClientRect();
  const yesRect = btnYes.getBoundingClientRect();

  const maxX = Math.max(0, rowRect.width - btnRect.width);
  const maxY = Math.max(0, rowRect.height - btnRect.height);

  let randomX = 0;
  let randomY = 0;

  for (let attempt = 0; attempt < 30; attempt++) {
    randomX = Math.random() * maxX;
    randomY = Math.random() * maxY;

    const candidate = {
      left: rowRect.left + randomX,
      top: rowRect.top + randomY,
      right: rowRect.left + randomX + btnRect.width,
      bottom: rowRect.top + randomY + btnRect.height,
    };

    if (!rectsOverlap(candidate, yesRect, dodgeMargin)) break;
  }

  btnNo.classList.add('moving');
  btnNo.style.left = `${randomX}px`;
  btnNo.style.top = `${randomY}px`;
}

btnNo.addEventListener('mouseenter', () => {
  moveButtonAway();
});

btnNo.addEventListener('click', (e) => {
  e.preventDefault();
  noClickCount++;
  reply.textContent =
    noReplies[Math.min(noClickCount - 1, noReplies.length - 1)];
  moveButtonAway();
});

// Confetti burst
const confettiContainer = document.getElementById('confetti');
const confettiColors = ['#ff7aa2', '#ffa8c4', '#a56bff', '#ffd166', '#ffffff'];

function spawnConfettiPiece() {
  const el = document.createElement('span');
  el.className = 'confetti-piece';
  el.style.left = `${Math.random() * 100}%`;
  el.style.background =
    confettiColors[Math.floor(Math.random() * confettiColors.length)];
  el.style.width = `${6 + Math.random() * 6}px`;
  el.style.height = `${10 + Math.random() * 10}px`;
  el.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
  const duration = 2.5 + Math.random() * 2;
  el.style.animationDuration = `${duration}s`;
  el.style.animationDelay = `${Math.random() * 0.4}s`;
  confettiContainer.appendChild(el);
  setTimeout(() => el.remove(), (duration + 0.4) * 1000);
}

function spawnConfetti(count) {
  for (let i = 0; i < count; i++) setTimeout(spawnConfettiPiece, i * 20);
}

btnYes.addEventListener('click', () => {
  reply.textContent = 'Em tha thứ cho anh rồi đó! Anh yêu em nhiều lắm ❤️';
  btnNo.classList.add('hidden');
  for (let i = 0; i < 24; i++) setTimeout(spawnHeart, i * 40);
  spawnConfetti(80);
});
