(() => {
  "use strict";
  const root = document.getElementById("ppo-demo");
  if (!root || root.childElementCount) return;
  const fmt = n => n.toFixed(2).replace("-", "−");
  const x = ratio => 32 + 128 * ratio;
  const y = (adv, score) => 16 + ((adv > 0 ? 4 : 0) - score) * 30;
  function panel(side, adv) {
    const positive = adv > 0;
    const boundary = positive ? 1.2 : 0.8;
    const level = y(adv, adv * boundary);
    const curve = positive
      ? `M32 136 L${x(boundary)} ${level} H288`
      : `M32 ${level} H${x(boundary)} L288 136`;
    const title = positive ? "左转 · 优势 +2" : "右转 · 优势 −2";
    const desc = positive ? "概率比超过 1.2 后分数保持 2.4" : "概率比低于 0.8 时分数保持负 1.6";
    const ticks = positive ? [0, 2, 4] : [-4, -2, 0];
    return `<div class="ppo-panel ppo-${side}">
      <div class="ppo-head"><strong>${title}</strong><span data-ratio></span></div>
      <svg viewBox="0 0 304 170" role="img" aria-label="${title}。${desc}。">
        <rect x="${x(.8)}" width="${x(1.2) - x(.8)}" y="16" height="120" fill="currentColor" opacity=".055"/>
        <path d="M32 16H288 M32 76H288 M32 136H288 M32 16V136" class="ppo-grid"/>
        <path d="M${x(boundary)} 16V136" class="ppo-grid" stroke-dasharray="3 3"/>
        <g text-anchor="middle">${[0,.8,1.2,2].map(r => `<text x="${x(r)}" y="155">${r}</text>`).join("")}</g>
        <g text-anchor="end">${ticks.map(v => `<text x="24" y="${y(adv,v)+4}">${String(v).replace("-", "−")}</text>`).join("")}</g>
        <path d="${positive ? "M32 136L288 16" : "M32 16L288 136"}" class="ppo-raw"/>
        <path d="${curve}" class="ppo-curve"/>
        <text x="${positive ? 276 : 44}" y="${level-10}" class="ppo-limit" text-anchor="${positive ? "end" : "start"}">${positive ? "2.4" : "−1.6"}</text>
        <line data-guide y2="136" class="ppo-guide"/>
        <circle data-point r="5"/>
      </svg>
      <div class="ppo-foot"><span data-raw></span><strong data-score></strong></div>
    </div>`;
  }
  root.innerHTML = `<figure class="ppo-lab" aria-labelledby="ppo-title">
    <figcaption id="ppo-title">动手试一试 · 改变左转概率</figcaption>
    <div class="ppo-values"><label for="ppo-p">左转 <b id="ppo-left"></b></label><span>右转 <b id="ppo-right"></b></span></div>
    <input id="ppo-p" type="range" min="0" max="100" value="80" step="1" aria-label="新策略的左转概率">
    <div class="ppo-presets">${[20,50,60,80].map(p => `<button type="button" data-p="${p}">${p}%</button>`).join("")}</div>
    <div class="ppo-pair">${panel("left",2)}${panel("right",-2)}</div>
    <p class="ppo-key">横轴为概率比，纵轴为样本分数。虚线延长原始分数，实线表示取较小值后的分数。</p>
    <div class="ppo-result" role="status" aria-atomic="true">
      <div><span>平均裁剪目标</span><b id="ppo-mean"></b></div>
      <div><span>游戏期望得分</span><b id="ppo-return"></b></div>
    </div>
    <p class="ppo-insight"></p>
  </figure>`;
  const find = selector => root.querySelector(selector);
  const input = find("#ppo-p");
  const buttons = root.querySelectorAll("button[data-p]");
  function score(selector, probability, adv) {
    const group = find(selector);
    const ratio = probability / .5;
    const raw = ratio * adv;
    const clipped = Math.min(1.2, Math.max(.8, ratio)) * adv;
    const result = Math.min(raw, clipped);
    const dot = group.querySelector("[data-point]");
    const guide = group.querySelector("[data-guide]");
    dot.setAttribute("cx", x(ratio));
    dot.setAttribute("cy", y(adv, result));
    guide.setAttribute("x1", x(ratio));
    guide.setAttribute("x2", x(ratio));
    guide.setAttribute("y1", y(adv, result));
    group.querySelector("[data-ratio]").textContent = "ρ = " + fmt(ratio);
    group.querySelector("[data-raw]").textContent = "原始 " + fmt(raw);
    group.querySelector("[data-score]").textContent = "取较小值 " + fmt(result);
    return result;
  }
  function update() {
    const percent = Number(input.value);
    const left = percent / 100;
    const right = (100 - percent) / 100;
    find("#ppo-left").textContent = percent + "%";
    find("#ppo-right").textContent = (100 - percent) + "%";
    input.setAttribute("aria-valuetext", `左转 ${percent}%，右转 ${100 - percent}%`);
    buttons.forEach(b => b.setAttribute("aria-pressed", String(Number(b.dataset.p) === percent)));
    const sum = score(".ppo-left", left, 2) + score(".ppo-right", right, -2);
    find("#ppo-mean").textContent = fmt(Math.round(sum * 50) / 100);
    find("#ppo-return").textContent = fmt(7 * left + 3 * right);
    find(".ppo-insight").textContent =
      percent > 60 ? "两条曲线都已走平。试着切回 60%，比较游戏得分和裁剪目标。" :
      percent === 60 ? "两个点正好到达拐点。再往右拖，看看哪个数还会增加。" :
      percent === 50 ? "新旧策略相同，两个概率比都是 1。左右两项恰好抵消。" :
      percent < 50 ? "右转比以前更频繁，平均目标降到零以下。继续降低左转概率，分数还会下降。" :
      "左转更频繁，右转更少。两条记录都还在为这次调整加分。";
  }
  input.addEventListener("input", update);
  buttons.forEach(button => button.addEventListener("click", () => {
    input.value = button.dataset.p;
    update();
  }));
  update();
})();
