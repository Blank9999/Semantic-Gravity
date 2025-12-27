let scene, camera, renderer, points;
let frames = [];
let frameIndex = 0;

let geometry, positions, colors;
let raycaster, mouse;
let tooltip = document.getElementById("tooltip");

const palette = [
  new THREE.Color(0xff5555),
  new THREE.Color(0x55ff55),
  new THREE.Color(0x5555ff),
  new THREE.Color(0xffff55),
  new THREE.Color(0xff55ff),
  new THREE.Color(0x55ffff),
];

// ----------------------
// INIT
// ----------------------
init();
loadData();

function init() {
  scene = new THREE.Scene();

  camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.z = 5;

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  document.body.appendChild(renderer.domElement);

  raycaster = new THREE.Raycaster();
  mouse = new THREE.Vector2();

  window.addEventListener("resize", onResize);
  window.addEventListener("mousemove", onMouseMove);
}

// ----------------------
// LOAD DATA
// ----------------------
async function loadData() {
  const res = await fetch("animation.json");
  frames = await res.json();

  const N = frames[0].positions.length;

  geometry = new THREE.BufferGeometry();
  positions = new Float32Array(N * 3);
  colors = new Float32Array(N * 3);

  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: 0.08,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
  });

  points = new THREE.Points(geometry, material);
  scene.add(points);

  animate();
}

// ----------------------
// ANIMATION LOOP
// ----------------------
function animate() {
  requestAnimationFrame(animate);

  if (!frames.length) return;

  const frame = frames[frameIndex];
  const N = frame.positions.length;

  for (let i = 0; i < N; i++) {
    positions[3 * i] = frame.positions[i][0];
    positions[3 * i + 1] = frame.positions[i][1];
    positions[3 * i + 2] = 0;

    const c = palette[frame.clusters[i] % palette.length];
    colors[3 * i] = c.r;
    colors[3 * i + 1] = c.g;
    colors[3 * i + 2] = c.b;
  }

  geometry.attributes.position.needsUpdate = true;
  geometry.attributes.color.needsUpdate = true;

  frameIndex = (frameIndex + 1) % frames.length;

  renderer.render(scene, camera);
}

// ----------------------
// TOOLTIP (WORD HOVER)
// ----------------------
function onMouseMove(event) {
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObject(points);

  if (intersects.length > 0) {
    const i = intersects[0].index;
    tooltip.style.display = "block";
    tooltip.style.left = event.clientX + 10 + "px";
    tooltip.style.top = event.clientY + 10 + "px";
    tooltip.innerText = frames[frameIndex].words[i];
  } else {
    tooltip.style.display = "none";
  }
}

// ----------------------
function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}
