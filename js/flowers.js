/* Flower builders: petal geometry, rings of petals, flower types, stems */

/* One curved petal. w/h = size, s = widest point, base = base width,
   curl = tip bend, cup = side curve, c1->c2 = base->tip gradient */
function petalGeo(o) {
  const g = new T.PlaneGeometry(1, 1, 6, 10), p = g.attributes.position, col = [];
  const a = new T.Color(o.c1), b = new T.Color(o.c2), c = new T.Color();
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i), v = p.getY(i) + .5;
    const pr = v < o.s
      ? o.base + (1 - o.base) * Math.sin(v / o.s * Math.PI / 2)
      : Math.sqrt(Math.max(0, 1 - Math.pow((v - o.s) / (1 - o.s), 2)));
    const x = u * o.w * pr;
    p.setXYZ(i, x, v * o.h, -o.cup * x * x / o.w + o.curl * o.h * v * v);
    c.copy(a).lerp(b, v);
    col.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

/* A ring of n petals around the flower axis */
function ring(f, n, o) {
  const g = petalGeo(o);
  for (let i = 0; i < n; i++) {
    const m = new T.Mesh(g, M), j = ((i * 37) % 11 - 5) * .012;
    m.rotation.order = 'YXZ';
    m.userData = {
      a: (o.off || 0) + i * Math.PI * 2 / n,
      t0: o.t0 + j, t1: o.t1 + j, r: o.r || 0,
      d: (o.d || 0) + ((i * 29) % 10) * .012 + i * (o.step || .02)
    };
    PT.push(m); f.add(m);
  }
}

/* Pink rose: 4 layers [count,w,h,tiltClosed,tiltOpen,radius,offset,c1,c2,curl,cup] */
const rose = f => [
  [5, 44, 58, 10, 70, 4,  0, '#f06292', '#ffd6e6',  .28, .3],
  [5, 38, 50,  8, 52, 2, 36, '#e91e63', '#f8a5c2',  .1,  .4],
  [4, 30, 40,  6, 34, 1, 20, '#c2185b', '#f06292', -.05, .5],
  [3, 22, 30,  4, 14, 0, 50, '#ad1457', '#e91e63', -.1,  .6]
].forEach((l, j) => ring(f, l[0], {
  w: l[1], h: l[2], s: .68, base: .45, t0: l[3] * D, t1: l[4] * D, r: l[5], off: l[6] * D,
  c1: l[7], c2: l[8], curl: l[9], cup: l[10], d: j * .12, step: .03
}));

/* Yellow gerbera: 3 petal rings + dark center */
const ger = f => {
  const o = { s: .88, base: .55, curl: -.04, cup: .1, step: .012, r: 4, c1: '#f59e0b', c2: '#ffe14a' };
  ring(f, 18, { ...o, w: 12, h: 64, t0: 6 * D, t1: 82 * D });
  ring(f, 16, { ...o, w: 12, h: 54, t0: 4 * D, t1: 74 * D, off: 10 * D, d: .1 });
  ring(f, 12, { ...o, w: 10, h: 36, t0: 2 * D, t1: 60 * D, off: 5 * D, d: .2, c1: '#e08900', c2: '#ffd23a' });
  const gp = new T.Group();
  const dome = new T.Mesh(new T.SphereGeometry(15, 20, 12), CM);
  const rim  = new T.Mesh(new T.TorusGeometry(14, 3.4, 8, 24), RM);
  dome.scale.set(1, .4, 1); dome.position.y = 2;
  rim.rotation.x = Math.PI / 2; rim.position.y = 1;
  gp.add(dome, rim); CE.push(gp); f.add(gp);
};

/* Lilac tulip: 2 cupped rings of 3 petals */
const tul = f => {
  const o = { s: .55, base: .5, curl: -.1, cup: .55, step: .03 };
  ring(f, 3, { ...o, w: 46, h: 86, t0: -6 * D, t1: 18 * D, r: 9, c1: '#7b1fa2', c2: '#f0c8f7' });
  ring(f, 3, { ...o, w: 44, h: 80, t0: -6 * D, t1: 11 * D, r: 4, off: 60 * D, d: .1, c1: '#8e24aa', c2: '#fbe3ff' });
};

/* Green leaf */
const leaf = f => ring(f, 1, {
  w: 46, h: 110, s: .5, base: .3, curl: .25, cup: .2,
  c1: '#1b5e20', c2: '#7cc67e', t0: 50 * D, t1: 50 * D
});

/* Stem + flower head. ry = spin around bouquet, lean = tilt from vertical, L = length, sz = head scale */
function stem(ry, lean, L, build, sz) {
  ry *= D; lean *= D;
  const dir = new T.Vector3(Math.sin(lean) * Math.sin(ry), Math.cos(lean), Math.sin(lean) * Math.cos(ry));
  const head = dir.clone().multiplyScalar(L);
  const mid = head.clone().multiplyScalar(.5).add(new T.Vector3(Math.cos(ry) * 8, 0, -Math.sin(ry) * 8));
  const curve = new T.CatmullRomCurve3([new T.Vector3(0, 0, 0), mid, head]);
  bq.add(new T.Mesh(new T.TubeGeometry(curve, 20, 2.6, 6), SM));

  const f = new T.Group();
  f.position.copy(head);
  f.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), curve.getTangent(1));
  f.userData.sz = sz;
  FL.push(f); build(f); bq.add(f);
}
