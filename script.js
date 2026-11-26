// Horario en minutos desde medianoche. Días: 0 = domingo ... 6 = sábado
const TRAMOS = [[600, 810], [1020, 1200]]; // 10:00–13:30 y 17:00–20:00
const ABIERTO = { 1: TRAMOS, 2: TRAMOS, 3: TRAMOS, 4: TRAMOS, 5: TRAMOS, 0: [], 6: [] };
const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

function hora(min) {
  const h = Math.floor(min / 60);
  const m = String(min % 60).padStart(2, "0");
  return `${h}:${m}`;
}

function ahoraEnZaragoza() {
  return new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Madrid" }));
}

function actualizarEstado() {
  const ahora = ahoraEnZaragoza();
  const dia = ahora.getDay();
  const min = ahora.getHours() * 60 + ahora.getMinutes();
  const estado = document.getElementById("estado");

  // Marca el día de hoy en la tabla
  document.querySelectorAll(".hours tr").forEach((tr) => {
    tr.classList.toggle("today", Number(tr.dataset.day) === dia);
  });

  const tramoActual = ABIERTO[dia].find(([a, c]) => min >= a && min < c);
  if (tramoActual) {
    estado.textContent = `Abierto ahora · cierra a las ${hora(tramoActual[1])}`;
    estado.className = "status open";
    return;
  }

  // Busca la próxima apertura (hoy o en los siguientes 7 días)
  for (let i = 0; i < 8; i++) {
    const d = (dia + i) % 7;
    const siguiente = ABIERTO[d].find(([a]) => i > 0 || a > min);
    if (siguiente) {
      let cuando = `hoy a las ${hora(siguiente[0])}`;
      if (i === 1) cuando = `mañana a las ${hora(siguiente[0])}`;
      else if (i > 1) cuando = `el ${DIAS[d]} a las ${hora(siguiente[0])}`;
      estado.textContent = `Cerrado ahora · abre ${cuando}`;
      estado.className = "status closed";
      return;
    }
  }
}

document.getElementById("anio").textContent = new Date().getFullYear();
actualizarEstado();
setInterval(actualizarEstado, 60000);

// Carrusel: cambia solo cada 4 segundos y no se detiene al pasar el ratón
const car = document.querySelector(".carousel");
if (car) {
  const track = car.querySelector(".track");
  const slides = [...track.children];
  const dots = car.querySelector(".dots");
  const INTERVALO = 4000;
  let actual = 0;
  let timer;

  const ir = (i) => {
    actual = (i + slides.length) % slides.length;
    track.scrollTo({ left: actual * track.clientWidth, behavior: "smooth" });
  };
  const marcar = () => {
    actual = Math.round(track.scrollLeft / track.clientWidth);
    dots.querySelectorAll("button").forEach((b, i) => b.setAttribute("aria-current", i === actual));
  };
  const iniciar = () => {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) timer = setInterval(() => ir(actual + 1), INTERVALO);
  };
  const reiniciar = () => { clearInterval(timer); iniciar(); };

  slides.forEach((_, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "dot";
    b.setAttribute("aria-label", `Ir a la foto ${i + 1}`);
    b.addEventListener("click", () => { ir(i); reiniciar(); });
    dots.appendChild(b);
  });
  car.querySelector(".prev").addEventListener("click", () => { ir(actual - 1); reiniciar(); });
  car.querySelector(".next").addEventListener("click", () => { ir(actual + 1); reiniciar(); });
  track.addEventListener("scroll", marcar, { passive: true });
  track.addEventListener("pointerdown", () => clearInterval(timer));
  track.addEventListener("pointerup", reiniciar);

  marcar();
  iniciar();
}

// Formulario de cita: abre WhatsApp con el mensaje preparado (no se guarda ningún dato)
const formCita = document.getElementById("cita");
if (formCita) {
  formCita.addEventListener("submit", (e) => {
    e.preventDefault();
    const d = new FormData(formCita);
    const msg = `Hola, soy ${d.get("nombre")}. Quisiera pedir cita para mi ${d.get("especie")} (${d.get("mascota")}). Motivo: ${d.get("motivo")}`;
    window.open("https://wa.me/34655251765?text=" + encodeURIComponent(msg), "_blank", "noopener");
  });
}