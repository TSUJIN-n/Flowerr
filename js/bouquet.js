/* Bouquet layout and bloom animation.
   stem(spin°, lean°, length, type, size) */

for (let i = 0; i < 8; i++) stem(i * 45 + 10, 46 + (i % 3) * 5, 125 + (i % 2) * 25, leaf, 1.1);

[[60, 20, 272, 1], [185, 18, 262, 1], [305, 20, 268, 1]].forEach(a => stem(a[0], a[1], a[2], tul, a[3]));            // tulips
[[20, 40, 185, 1], [95, 42, 178, 1], [205, 40, 184, 1], [320, 38, 190, 1]].forEach(a => stem(a[0], a[1], a[2], ger, a[3])); // gerberas
[[0, 6, 262, 1.05], [140, 26, 222, .98], [255, 28, 232, .98]].forEach(a => stem(a[0], a[1], a[2], rose, a[3]));       // roses

/* P = bloom progress 0 (closed) -> 1 (open) */
function apply(P) {
  for (const m of PT) {
    const u = m.userData, l = ease(clamp(P * (1 + DL) - u.d, 0, 1));
    m.rotation.set(lerp(u.t0, u.t1, l), u.a, 0);
    m.position.set(Math.sin(u.a) * u.r, 0, Math.cos(u.a) * u.r);
  }
  const e = lerp(.6, 1, ease(P));
  for (const f of FL) f.scale.setScalar(f.userData.sz * e);
  const c = Math.max(.001, ease(clamp(P * 1.4 - .3, 0, 1)));
  for (const g of CE) g.scale.setScalar(c);
}
