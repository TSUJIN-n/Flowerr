/* Interaction, render loop, falling petals */
let open = false, P = 0, yaw = 0, yawT = 0, last = performance.now();
let dn = false, lx = 0, moved = 0, fallT;
const btn = $('#btn');

function frame(now) {
  const dt = Math.min((now - last) / 1000, .05); last = now;
  if (open && P < 1)       { P = Math.min(1, P + dt / 3.6); apply(P); }
  else if (!open && P > 0) { P = Math.max(0, P - dt / 2.4); apply(P); }
  yaw += (yawT - yaw) * Math.min(1, dt * 8);
  bq.rotation.y = Math.sin(now / 2200) * .28 + yaw;
  R.render(S, C);
  requestAnimationFrame(frame);
}

function fall() {
  const s = document.createElement('span');
  s.className = 'fall';
  s.style.cssText = `left:${Math.random() * 100}vw;background:${['#f48fb1', '#ffd54f', '#ce93d8', '#f06292'][Math.random() * 4 | 0]};` +
    `--dx:${Math.random() * 120 - 60}px;--rot:${Math.random() * 720}deg;animation-duration:${6 + Math.random() * 5}s`;
  document.body.appendChild(s);
  setTimeout(() => s.remove(), 11500);
}

function toggle() {
  open = !open;
  document.body.classList.toggle('open', open);
  btn.textContent = open ? 'Close' : 'Tap to bloom';
  clearInterval(fallT);
  if (open) setTimeout(() => { if (open) fallT = setInterval(fall, 600); }, 1800);
}

btn.onclick = toggle;
addEventListener('pointerdown', e => { dn = true; lx = e.clientX; moved = 0; });
addEventListener('pointermove', e => {
  if (!dn) return;
  const dx = e.clientX - lx; lx = e.clientX; moved += Math.abs(dx); yawT += dx * .008;
});
addEventListener('pointerup', e => { dn = false; if (moved < 6 && !e.target.closest('#btn')) toggle(); });
addEventListener('resize', fit);

apply(0); fit(); requestAnimationFrame(frame);
