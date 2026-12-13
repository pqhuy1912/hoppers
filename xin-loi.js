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
const reply = document.getElementById('reply');

const noReplies = [
  'Em thử ấn lại xem nào... nút nó trốn rồi kìa',
  'Nhanh tay lên chứ, nút "Em tha thứ" đang chờ em đó',
  'Anh xin em, đừng ấn nút đó nữa mà :(',
];

let noClickCount = 0;
const dodgeMargin = 16; // khoảng cách tối thiểu với nút "Em tha thứ"
const cardPadding = 12; // khoảng cách tối thiểu với mép card
const card = document.querySelector('.sorry-card');

function rectsOverlap(a, b, margin) {
  return !(
    a.right + margin < b.left ||
    a.left - margin > b.right ||
    a.bottom + margin < b.top ||
    a.top - margin > b.bottom
  );
}

// Đổi toạ độ màn hình sang toạ độ bên trong card
function toCardCoords(rect) {
  const cardRect = card.getBoundingClientRect();
  const offsetX = cardRect.left + card.clientLeft;
  const offsetY = cardRect.top + card.clientTop;
  return {
    left: rect.left - offsetX,
    top: rect.top - offsetY,
    right: rect.right - offsetX,
    bottom: rect.bottom - offsetY,
  };
}

// Lần đầu né: tách nút ra khỏi hàng nút, gắn thẳng vào card với
// position: absolute để nó bay được khắp card trắng.
function detachButton() {
  if (btnNo.classList.contains('flying')) return;
  const rect = toCardCoords(btnNo.getBoundingClientRect());
  btnNo.style.width = `${rect.right - rect.left}px`;
  btnNo.style.left = `${rect.left}px`;
  btnNo.style.top = `${rect.top}px`;
  btnNo.classList.add('flying');
  card.appendChild(btnNo);
  // Ép trình duyệt áp dụng vị trí ban đầu để transition chạy mượt
  void btnNo.offsetWidth;
}

function getBounds(btnWidth, btnHeight) {
  const minX = cardPadding;
  const minY = cardPadding;
  const maxX = Math.max(minX, card.clientWidth - btnWidth - cardPadding);
  const maxY = Math.max(minY, card.clientHeight - btnHeight - cardPadding);
  return { minX, minY, maxX, maxY };
}

function moveButtonAway() {
  detachButton();

  const btnRect = toCardCoords(btnNo.getBoundingClientRect());
  const yesRect = toCardCoords(btnYes.getBoundingClientRect());
  const w = btnRect.right - btnRect.left;
  const h = btnRect.bottom - btnRect.top;
  const { minX, minY, maxX, maxY } = getBounds(w, h);

  // Bay đủ xa so với vị trí hiện tại
  const minJump = Math.min(card.clientWidth, card.clientHeight) * 0.4;

  let best = null;
  let bestDist = -1;

  for (let attempt = 0; attempt < 80; attempt++) {
    const x = minX + Math.random() * (maxX - minX);
    const y = minY + Math.random() * (maxY - minY);

    const candidate = { left: x, top: y, right: x + w, bottom: y + h };
    if (rectsOverlap(candidate, yesRect, dodgeMargin)) continue;

    const dist = Math.hypot(x - btnRect.left, y - btnRect.top);
    if (dist >= minJump) {
      best = { x, y };
      break;
    }
    if (dist > bestDist) {
      bestDist = dist;
      best = { x, y };
    }
  }

  if (!best) return;
  btnNo.style.left = `${best.x}px`;
  btnNo.style.top = `${best.y}px`;
}

function showNoReply() {
  noClickCount++;
  reply.textContent =
    noReplies[Math.min(noClickCount - 1, noReplies.length - 1)];
}

// ===== Phản ứng của trang mỗi lần em định chọn "Không tha thứ" =====
const sorryTitle = document.querySelector('.sorry-title');
const baseTitle = sorryTitle.textContent.trim();
const maxExtraLam = 6;
let extraLam = 0;

// Khởi động lại một animation CSS bằng cách gỡ class rồi gắn lại
function replayAnimation(el, className) {
  el.classList.remove(className);
  void el.offsetWidth;
  el.classList.add(className);
}

function spawnParticle(x, y, emoji, kind) {
  const el = document.createElement('span');
  el.className = `react-particle ${kind}`;
  el.textContent = emoji;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  el.style.setProperty('--dx', `${(Math.random() - 0.5) * 160}px`);
  el.style.setProperty('--rot', `${(Math.random() - 0.5) * 120}deg`);
  el.style.fontSize = `${18 + Math.random() * 12}px`;
  el.style.animationDelay = `${Math.random() * 0.15}s`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1600);
  return el;
}

function reactToNo() {
  // 1. Card rung lắc như đang dỗi
  replayAnimation(card, 'shake');

  // Vị trí nút ngay trước khi nó bay đi
  const rect = btnNo.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;

  // 2. Tim vỡ rơi xuống rồi hóa thành tim đỏ
  for (let i = 0; i < 6; i++) {
    const heart = spawnParticle(cx, cy, '💔', 'broken');
    setTimeout(() => (heart.textContent = '❤️'), 600);
  }

  // 3. Emoji khóc bay lên
  const cryEmojis = ['😭', '🥺', '😢'];
  for (let i = 0; i < 4; i++) {
    const emoji = cryEmojis[Math.floor(Math.random() * cryEmojis.length)];
    spawnParticle(cx, cy, emoji, 'cry');
  }

  // 4. Tiêu đề thêm chữ "lắm"
  if (extraLam < maxExtraLam) {
    extraLam++;
    sorryTitle.textContent = `${baseTitle}${' lắm'.repeat(extraLam)}…`;
  }
  replayAnimation(sorryTitle, 'pop');
}

btnNo.addEventListener('mouseenter', () => {
  reactToNo();
  moveButtonAway();
});

// Trên điện thoại: chạm vào là nút bay đi luôn
btnNo.addEventListener(
  'touchstart',
  (e) => {
    e.preventDefault();
    reactToNo();
    showNoReply();
    moveButtonAway();
  },
  { passive: false },
);

btnNo.addEventListener('click', (e) => {
  e.preventDefault();
  reactToNo();
  showNoReply();
  moveButtonAway();
});

// Giữ nút luôn nằm trong card khi đổi kích thước cửa sổ
window.addEventListener('resize', () => {
  if (!btnNo.classList.contains('flying')) return;
  const { minX, minY, maxX, maxY } = getBounds(
    btnNo.offsetWidth,
    btnNo.offsetHeight,
  );
  const x = Math.min(Math.max(minX, btnNo.offsetLeft), maxX);
  const y = Math.min(Math.max(minY, btnNo.offsetTop), maxY);
  btnNo.style.left = `${x}px`;
  btnNo.style.top = `${y}px`;

  const btnRect = toCardCoords(btnNo.getBoundingClientRect());
  const yesRect = toCardCoords(btnYes.getBoundingClientRect());
  if (rectsOverlap(btnRect, yesRect, dodgeMargin)) moveButtonAway();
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
