const searchInput = document.querySelector("#sourceSearch");
const sourceCards = document.querySelectorAll(".searchable");
const DEMO_EMAIL = "demo@oceanscan.local";
const DEMO_PASSWORD = "demo123";
const AUTH_KEY = "oceanscan_demo_auth";
let modelStarted = false;

if (searchInput && sourceCards.length) {
  searchInput.addEventListener("input", () => {
    const term = searchInput.value.trim().toLowerCase();

    sourceCards.forEach((card) => {
      const text = card.textContent.toLowerCase();
      card.hidden = term.length > 0 && !text.includes(term);
    });
  });
}

function setupRevealAnimations() {
  const revealItems = document.querySelectorAll(".reveal");

  if (!revealItems.length) {
    return;
  }

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.22,
      rootMargin: "0px 0px -8% 0px",
    }
  );

  revealItems.forEach((item) => revealObserver.observe(item));
}

function setAuthenticated(isAuthenticated) {
  const loginView = document.querySelector("#loginView");
  const appView = document.querySelector("#appView");
  const appNav = document.querySelector("#appNav");

  document.body.classList.toggle("is-authenticated", isAuthenticated);

  if (loginView) {
    loginView.hidden = isAuthenticated;
  }

  if (appView) {
    appView.hidden = !isAuthenticated;
  }

  if (appNav) {
    appNav.hidden = !isAuthenticated;
  }

  if (isAuthenticated) {
    setupRevealAnimations();
    startArtifactModel();
  }
}

function setupStaticLogin() {
  const loginForm = document.querySelector("#loginForm");
  const logoutButton = document.querySelector("#logoutButton");
  const loginError = document.querySelector("#loginError");

  if (window.localStorage.getItem(AUTH_KEY) === "true") {
    setAuthenticated(true);
  } else {
    setAuthenticated(false);
  }

  if (loginForm) {
    loginForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const form = new FormData(loginForm);
      const email = String(form.get("email") || "").trim().toLowerCase();
      const password = String(form.get("password") || "");
      const isValid = email === DEMO_EMAIL && password === DEMO_PASSWORD;

      if (!isValid) {
        if (loginError) {
          loginError.hidden = false;
        }
        return;
      }

      if (loginError) {
        loginError.hidden = true;
      }

      window.localStorage.setItem(AUTH_KEY, "true");
      setAuthenticated(true);
      window.location.hash = "#missao";
    });
  }

  if (logoutButton) {
    logoutButton.addEventListener("click", () => {
      window.localStorage.removeItem(AUTH_KEY);
      setAuthenticated(false);
      window.location.hash = "";
    });
  }
}

async function buildArtifactModel() {
  const canvas = document.querySelector("#artifactCanvas");

  if (!canvas) {
    return;
  }

  let THREE;

  try {
    THREE = await import("https://cdn.jsdelivr.net/npm/three@0.165.0/build/three.module.js");
  } catch (error) {
    canvas.parentElement.classList.add("model-unavailable");
    return;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0.25, 6.2);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const artifact = new THREE.Group();
  artifact.rotation.z = Math.PI / 2;
  scene.add(artifact);

  const textureCanvas = document.createElement("canvas");
  textureCanvas.width = 256;
  textureCanvas.height = 256;
  const context = textureCanvas.getContext("2d");
  context.fillStyle = "#8f694a";
  context.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 900; i += 1) {
    const shade = 80 + Math.floor(Math.random() * 95);
    context.fillStyle = `rgba(${shade + 40}, ${shade + 18}, ${shade}, ${Math.random() * 0.34})`;
    context.beginPath();
    context.arc(Math.random() * 256, Math.random() * 256, Math.random() * 2.2, 0, Math.PI * 2);
    context.fill();
  }

  const ceramicTexture = new THREE.CanvasTexture(textureCanvas);
  ceramicTexture.wrapS = THREE.RepeatWrapping;
  ceramicTexture.wrapT = THREE.RepeatWrapping;
  ceramicTexture.repeat.set(2.4, 1.5);

  const ceramic = new THREE.MeshStandardMaterial({
    color: 0x9c7350,
    roughness: 0.92,
    metalness: 0.02,
    map: ceramicTexture,
  });

  const points = [
    new THREE.Vector2(0.16, -2.08),
    new THREE.Vector2(0.46, -1.95),
    new THREE.Vector2(0.78, -1.56),
    new THREE.Vector2(0.98, -1.02),
    new THREE.Vector2(1.08, -0.34),
    new THREE.Vector2(1.02, 0.36),
    new THREE.Vector2(0.82, 0.98),
    new THREE.Vector2(0.54, 1.36),
    new THREE.Vector2(0.33, 1.6),
    new THREE.Vector2(0.31, 1.95),
    new THREE.Vector2(0.44, 2.08),
  ];

  const body = new THREE.Mesh(new THREE.LatheGeometry(points, 72), ceramic);
  body.castShadow = true;
  artifact.add(body);

  const lip = new THREE.Mesh(
    new THREE.TorusGeometry(0.43, 0.055, 12, 72),
    ceramic
  );
  lip.position.y = 2.08;
  lip.rotation.x = Math.PI / 2;
  artifact.add(lip);

  const base = new THREE.Mesh(
    new THREE.TorusGeometry(0.23, 0.04, 12, 48),
    ceramic
  );
  base.position.y = -2.06;
  base.rotation.x = Math.PI / 2;
  artifact.add(base);

  const handleGeometry = new THREE.TorusGeometry(0.54, 0.075, 12, 72, Math.PI * 1.35);
  const leftHandle = new THREE.Mesh(handleGeometry, ceramic);
  leftHandle.position.set(-0.86, 0.72, 0);
  leftHandle.rotation.set(0, Math.PI / 2, Math.PI * 0.84);
  artifact.add(leftHandle);

  const rightHandle = leftHandle.clone();
  rightHandle.position.x = 0.86;
  rightHandle.rotation.z = Math.PI * 0.16;
  artifact.add(rightHandle);

  const crust = new THREE.MeshStandardMaterial({
    color: 0xd6d0b0,
    roughness: 1,
    metalness: 0,
  });

  for (let i = 0; i < 70; i += 1) {
    const shell = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.018 + Math.random() * 0.038, 1),
      crust
    );
    const angle = Math.random() * Math.PI * 2;
    const y = -1.55 + Math.random() * 3.25;
    const radius = 0.36 + Math.sin((y + 2.1) / 4.2 * Math.PI) * 0.68;
    shell.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
    artifact.add(shell);
  }

  const scanRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.52, 0.008, 8, 120),
    new THREE.MeshBasicMaterial({
      color: 0x54d6c4,
      transparent: true,
      opacity: 0.48,
    })
  );
  scanRing.rotation.x = Math.PI / 2;
  scene.add(scanRing);

  scene.add(new THREE.HemisphereLight(0xb8fff3, 0x112323, 1.4));
  const keyLight = new THREE.DirectionalLight(0xffdfaa, 2.2);
  keyLight.position.set(4, 5, 4);
  scene.add(keyLight);
  const fillLight = new THREE.PointLight(0x54d6c4, 2.1, 8);
  fillLight.position.set(-3, -1, 3);
  scene.add(fillLight);

  function resize() {
    const parent = canvas.parentElement;
    const width = parent.clientWidth;
    const height = canvas.clientHeight || 320;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  let pointerX = 0;
  canvas.addEventListener("pointermove", (event) => {
    const bounds = canvas.getBoundingClientRect();
    pointerX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 0.45;
  });

  function animate(time) {
    const seconds = time * 0.001;
    artifact.rotation.y = seconds * 0.38 + pointerX;
    artifact.rotation.x = Math.sin(seconds * 0.7) * 0.08;
    scanRing.position.y = Math.sin(seconds * 1.4) * 1.1;
    scanRing.rotation.z = seconds * 0.28;
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }

  resize();
  window.addEventListener("resize", resize);
  requestAnimationFrame(animate);
}

function startArtifactModel() {
  if (modelStarted) {
    return;
  }

  modelStarted = true;
  buildArtifactModel();
}

if (document.querySelector("#loginForm")) {
  setupStaticLogin();
} else {
  setupRevealAnimations();
  startArtifactModel();
}
