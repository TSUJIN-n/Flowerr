/* Scene setup: renderer, camera, lights, shared materials and helpers */
const T = THREE, D = Math.PI / 180, $ = s => document.querySelector(s);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp  = (a, b, t) => a + (b - a) * t;
const ease  = x => 1 - Math.pow(1 - x, 3);

const R = new T.WebGLRenderer({ canvas: $('#cv'), antialias: true, alpha: true });
R.setPixelRatio(Math.min(devicePixelRatio || 1, 2));

const S = new T.Scene();
const C = new T.PerspectiveCamera(38, 1, 10, 5000);
const bq = new T.Group();           // the whole bouquet
S.add(bq);

/* Lights */
const key  = new T.DirectionalLight(0xffffff, .8);  key.position.set(250, 600, 500);
const rim  = new T.DirectionalLight(0xffd6e8, .4);  rim.position.set(-400, 200, -300);
S.add(new T.AmbientLight(0xffffff, .8), new T.HemisphereLight(0xffffff, 0xffb6d0, .55), key, rim);

/* Materials */
const M  = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .6, metalness: 0 }); // petals
const SM = new T.MeshStandardMaterial({ color: 0x2e8b3a, roughness: .7 });   // stems
const CM = new T.MeshStandardMaterial({ color: 0x3b2412, roughness: .9 });   // gerbera center
const RM = new T.MeshStandardMaterial({ color: 0xf9a825, roughness: .6 });   // gerbera ring

/* Animated parts registry */
const PT = [];   // petals
const FL = [];   // flower heads
const CE = [];   // gerbera centers
const DL = .7;   // delay spread for the bloom

/* Camera fit */
function fit() {
  const w = innerWidth, h = innerHeight;
  R.setSize(w, h, false);
  C.aspect = w / h;
  const t = Math.tan(C.fov * D / 2);
  const d = Math.max(900, 235 / (t * C.aspect));
  const ty = 175 - .16 * 2 * t * d;
  C.position.set(0, ty + d * .3, d);
  C.lookAt(0, ty, 0);
  C.updateProjectionMatrix();
}
