import { planets } from "./data.js";
import { portrait } from "./art.js";

const $ = (s) => document.querySelector(s);
const number = (n) => n.toLocaleString("ru-RU", { useGrouping: "always" });
const metrics = [
  ["diameter", "Диаметр", "км"],
  ["mass", "Масса", "× 10²⁴ кг"],
  ["distance", "Расстояние", "млн км"],
  ["period", "Период", "сут."],
];
const menu = $("#menu");
function toggle(open) {
  menu.setAttribute("aria-expanded", open);
  $("#links").classList.toggle("open", open);
}
menu.onclick = () => toggle(!$("#links").classList.contains("open"));
$("#links").onclick = () => toggle(false);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && $("#links").classList.contains("open")) {
    toggle(false);
    menu.focus();
  }
});

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let days = 0,
  playing = !reduced.matches,
  last = performance.now();
const radii = [31, 48, 68, 88, 119, 147, 178, 213];
const sizes = [4, 5.5, 7, 6, 13, 11, 8, 8];
const maps = Array.from(document.querySelectorAll(".map"), (box, j) => {
  box.innerHTML = `<small>Схема орбит / не в масштабе</small>
 <svg viewBox="-230 -230 460 460" aria-label="Солнечная система">
 <defs><radialGradient id="sun${j}"><stop stop-color="#fff5c3"/><stop offset=".62" stop-color="#ffe2a6"/><stop offset="1" stop-color="#f8ac52"/></radialGradient></defs>
 <circle r="39" fill="#ffb965" opacity=".06"/><circle r="32" fill="#ffb965" opacity=".12"/>
 <circle r="23" fill="url(#sun${j})"/>
 ${radii.map((r) => `<circle class="orbit" r="${r}"/>`).join("")}
 ${planets
   .map(
     (
       { name, color },
       i,
     ) => `<g role="button" aria-label="${name}" tabindex="0">
 <title>${name}</title><circle r="19" fill="transparent"/>
 <circle class="halo" r="${sizes[i] + 4}"/>
 ${i === 5 ? '<ellipse rx="18" ry="4" fill="none" stroke="#dbc69a" transform="rotate(-12)"/>' : ""}
 <circle r="${sizes[i]}" fill="${color}"/>
 <text y="4">${name}</text></g>`,
   )
   .join("")}</svg>`;
  const nodes = [...box.querySelectorAll("g")];
  nodes.forEach((g, i) => {
    g.onclick = (e) => {
      // При пересечении областей касания выбираем ближайший центр.
      let index = i;
      if (e?.detail && e.target.localName !== "text") {
        const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(
          g.ownerSVGElement.getScreenCTM().inverse(),
        );
        let best = Infinity;
        nodes.forEach((node, k) => {
          const { e: x, f: y } = node.transform.baseVal.getItem(0).matrix;
          const distance = Math.hypot(point.x - x, point.y - y);
          if (distance < best) {
            best = distance;
            index = k;
          }
        });
      }
      select(index);
      if (!j) location.hash = "system";
    };
    g.onkeydown = (e) => {
      if (["Enter", " "].includes(e.key)) {
        e.preventDefault();
        g.onclick();
      }
    };
  });
  return { nodes, orbits: box.querySelectorAll(".orbit") };
});

function render() {
  const occupied = [];
  planets.forEach(({ angle, period }, i) => {
    const a = (angle / 360 - days / period) * 2 * Math.PI;
    const x = radii[i] * Math.cos(a),
      y = radii[i] * Math.sin(a);
    const left = x < -145;
    const start = x + (left ? -1 : 1) * (sizes[i] + 3);

    const overlap = occupied.some(
      ([u, v]) => Math.abs(y - v) < 14 && Math.abs(start - u) < 58,
    );
    if (!overlap) occupied.push([start, y]);
    for (const { nodes } of maps) {
      const g = nodes[i];
      g.setAttribute("transform", `translate(${x} ${y})`);
      const label = g.querySelector("text");
      label.style.visibility = overlap ? "hidden" : "visible";
      label.setAttribute("text-anchor", left ? "end" : "start");
      label.setAttribute("x", start - x);
    }
  });
  $("#clock").textContent = days.toFixed(1).replace(".", ",") + " сут.";
}
const speed = $("input");
function updateSpeed() {
  const value = number(speed.value / 4) + "×";
  $("#rate").textContent = value;
  speed.setAttribute("aria-valuetext", value);
}
speed.oninput = updateSpeed;
function playback(on) {
  playing = on;
  $("#pause").textContent = on ? "Ⅱ Пауза" : "▷ Пуск";
  last = performance.now();
}
$("#pause").onclick = () => playback(!playing);
$("#reset").onclick = () => {
  days = 0;
  speed.value = 4;
  updateSpeed();
  last = performance.now();
  render();
};
reduced.onchange = () => {
  if (reduced.matches) playback(false);
};
document.onvisibilitychange = () => {
  last = performance.now();
};
function tick(now) {
  if (playing) {
    days += ((Math.max(0, now - last) / 1000) * 5 * speed.value) / 4;
    render();
  }
  last = now;
  requestAnimationFrame(tick);
}

function buttons(container, labels, choose) {
  return labels.map((html, i) => {
    const button = document.createElement("button");
    button.innerHTML = html;
    button.onclick = () => choose(i);
    $(container).append(button);
    return button;
  });
}
const choices = buttons(
  "#planets",
  planets.map((p) => `<i style="background:${p.color}"></i>${p.name}`),
  select,
);
function select(i) {
  const p = planets[i];
  choices.forEach((button, k) => {
    button.setAttribute("aria-pressed", i === k);
    for (const { nodes, orbits } of maps) {
      nodes[k].setAttribute("aria-pressed", i === k);
      orbits[k].classList.toggle("active", i === k);
    }
  });
  $("article").innerHTML = `<b>0${i + 1} / ${p.type}</b>
 <div class="title"><h3>${p.name}</h3>${portrait(i, p.color)}</div>
 <p>${p.story}</p><dl>
 ${[0, 3, 2, 1]
   .map((k) => {
     const [key, label, unit] = metrics[k];
     return `<dt>${["Средний диаметр", "Масса", "Среднее расстояние от Солнца", "Орбитальный период"][k]}</dt><dd>${number(p[key])} ${unit}</dd>`;
   })
   .join("")}
 <dt>Средняя температура${i > 3 ? " при 1 бар" : ""}</dt><dd>${p.temp} °C</dd></dl>`;
}
const tabs = buttons(
  "#metrics",
  metrics.map((m) => m[1]),
  compare,
);
function compare(i) {
  tabs.forEach((t, k) => t.setAttribute("aria-pressed", i === k));
  const [key, label, unit] = metrics[i];
  const max = Math.max(...planets.map((p) => p[key]));
  $("#caption").textContent =
    [
      "Средний диаметр",
      "Масса",
      "Среднее расстояние от Солнца",
      "Период обращения вокруг Солнца",
    ][i] +
    " · " +
    unit +
    " · Линейная шкала относительно максимума";
  $("#chart").classList.toggle("bars", i !== 0);
  $("#chart").innerHTML = planets
    .map(
      (p) =>
        `<div><span>${p.name}</span><div class="track"><i style="background:${p.color};width:${(100 * p[key]) / max}%"></i></div><strong>${number(p[key])}</strong></div>`,
    )
    .join("");
}
select(2);
compare(0);
updateSpeed();
playback(playing);
render();
requestAnimationFrame(tick);
