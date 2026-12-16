// EcoPoint — cópia demonstrativa do frontend acadêmico, sem servidor ou autenticação real.
const app = document.querySelector("#app");
const dialog = document.querySelector("#dialog");
const journeyDialog = document.querySelector("#journey-dialog");
const S = {active:false, view:"inicio"};
let landingStep = 0;
let journeyTrigger;
const shapes = {
  leaf: '<path d="M20 3C9 2 3 9 5 16c5 7 16 1 15-13ZM3 22l12-13"/>',
  home: '<path d="m3 11 9-8 9 8v10h-6v-7H9v7H3z"/>',
  gift: '<path d="M3 8h18v5H3zm2 5v8h14v-8M12 8v13m0-13C6 8 4 2 8 3c3 0 4 5 4 5s1-5 4-5c4-1 2 5-4 5Z"/>',
  user: '<circle cx="12" cy="7" r="4"/><path d="M3 21v-2a9 9 0 0 1 18 0v2"/>',
  ticket: '<path d="M3 6h18v5a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4V6ZM14 6v13"/>',
  bin: '<path d="M4 7h16M6 7l1 14h10l1-14M9 7V3h6v4m-5 4v6m4-6v6"/>',
  chart: '<path d="M3 21V11h5v10m0 0V6h5v15m0 0V2h6v19M2 21h20"/>',
  settings:
    '<circle cx="12" cy="12" r="4"/><path d="m10 2-1 3-3 1-3-1-2 4 3 2v3l-2 2 2 4 3-1 3 1 1 3 4-1 1-3 3-1 2-3-2-3V8l-3-1-1-4Z"/>',
  scan: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5M3 12h18"/>',
  list: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M8 7h8m-8 5h8m-8 5h5"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m7 12 3 3 7-7"/>',
  logout: '<path d="M9 3H3v18h6m7-14 5 5-5 5M8 12h13"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
};

const icon = (name) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes[name] || shapes.leaf}</svg>`;

const esc = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character],
  );

const fmt = (value) =>
  Number(value || 0).toLocaleString("pt-BR");

const money = (cents) =>
  (Number(cents || 0) / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

const date = (value) =>
  value
    ? new Date(value).toLocaleString("pt-BR", {
        timeZone: "America/Sao_Paulo",
        dateStyle: "short",
        timeStyle: "short",
      })
    : "—";

const btn = (label, action, cls = "", attrs = "") =>
  `<button type="button" class="${cls}" data-action="${action}" ${attrs}>${label}</button>`;

const nav = (label, view, cls = "outline") =>
  btn(label, "nav", cls, `data-view="${view}"`);

const card = (body, cls = "") =>
  `<section class="card ${cls}">${body}</section>`;

const note = (body, cls = "") =>
  `<div class="note ${cls}">${body}</div>`;

const brand = (subtitle = "") =>
  `<div class="brand">${icon("leaf")}<div>EcoPoints${subtitle ? "<small>" + esc(subtitle) + "</small>" : ""}</div></div>`;

const row = (name, value) =>
  `<div class="detail-row"><span>${name}</span><strong>${value}</strong></div>`;

const empty = (title, description, ico = "ticket") =>
  `<div class="empty"><div class="icon-tile">${icon(ico)}</div><h2>${title}</h2><p>${description}</p></div>`;

const metric = (title, value, subtitle = "") =>
  card(
    `<small>${title}</small><div class="metric">${value}</div><small>${subtitle}</small>`,
  );

const badge = (state) =>
  `<span class="badge ${["EXPIRADO", "CANCELADO"].includes(state) ? "bad" : state === "PENDENTE" ? "warn" : ""}">${esc(state)}</span>`;

function toast(message) {
  document.querySelector("#toast").textContent = message;

  setTimeout(() => {
    document.querySelector("#toast").textContent = "";
  }, 6000);
}

function coinMark() {
  return `
    <span class="eco-coin" aria-hidden="true">
      <span class="eco-coin-face">
        ${icon("leaf")}
        <strong>Eco</strong>
        <small>POINT</small>
      </span>
    </span>
  `;
}

function journeyMarkup(step) {
  const stories = [
    {
      title: "O que é o EcoPoint?",
      text: "O EcoPoint conecta reciclagem, tecnologia e recompensas. Uma atitude sustentável pode virar benefício para uma compra futura.",
      art: `<div class="journey-objects"><span class="journey-object">${icon("bin")}<small>descarte</small></span><i aria-hidden="true"></i><span class="journey-object coin-mini">${coinMark()}<small>EcoPoint</small></span><i aria-hidden="true"></i><span class="journey-object">${icon("gift")}<small>benefício</small></span></div>`,
    },
    {
      title: "Seu descarte tem valor.",
      text: "A cada cinco descartes válidos, o sistema contabiliza um EcoPoint. O saldo acompanha você na carteira do EcoPoint.",
      art: `<div class="can-conversion" aria-label="Cinco latas se convertem em um EcoPoint"><div class="can-row">${Array.from({ length: 5 }, (_, index) => `<span class="can-illustration orbit-can orbit-can-${index + 1}" aria-hidden="true"></span>`).join("")}</div><span class="conversion-ray" aria-hidden="true">↓</span>${coinMark()}<strong>5 descartes válidos = 1 EcoPoint</strong><small>1 EcoPoint equivale a R$ 1,00 em valor de cupom.</small></div>`,
    },
    {
      title: "Boas atitudes merecem recompensas.",
      text: "Acompanhe seus benefícios e troque EcoPoints por cupons para usar em compras futuras no estabelecimento participante.",
      art: `<div class="benefit-orbit"><span class="orbit-coin">${coinMark()}</span><span class="orbit-line" aria-hidden="true"></span><div class="orbit-benefits"><b>${icon("leaf")} Reciclagem</b><b>${icon("gift")} Recompensas</b><b>${icon("user")} Sua carteira</b></div></div>`,
    },
    {
      title: "Tecnologia que conecta cada etapa.",
      text: "A autorização por QR Code, a lixeira automatizada e a carteira digital trabalham em conjunto. A conclusão do descarte é que confirma a contabilização.",
      art: `<div class="tech-flow"><span>${icon("scan")}<small>QR Code</small></span><i aria-hidden="true"></i><span>${icon("bin")}<small>Lixeira</small></span><i aria-hidden="true"></i><span>${icon("gift")}<small>Carteira</small></span></div>`,
    },
    {
      title: "Sua próxima atitude pode valer muito.",
      text: "Explore a carteira demonstrativa e conheça como o EcoPoint acompanha descartes e benefícios.",
      art: `<div class="journey-final-coin">${coinMark()}<span>Uma escolha. Um novo ciclo.</span></div>`,
    },
  ];
  const story = stories[step - 1];
  const progress = Math.round((step / stories.length) * 100);
  return `
    <div class="journey-dialog-head">
      <span class="eyebrow">SUA JORNADA ECOPOINT</span>
      ${btn("Fechar experiência", "journey-close", "journey-close", 'aria-label="Fechar experiência interativa"')}
    </div>
    <div class="journey-progress" role="progressbar" aria-label="Progresso da experiência" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress}" aria-valuetext="Etapa ${step} de ${stories.length}, ${progress}%">
      <span aria-hidden="true"></span>
    </div>
    <p class="journey-count" aria-live="polite">Etapa ${step} de ${stories.length}</p>
    <div class="journey-step" data-step="${step}">
      <div class="journey-copy"><h2 id="journey-title" tabindex="-1">${story.title}</h2><p>${story.text}</p>${step === 5 ? `<div class="journey-ctas"><button type="button" data-action="landing-register">Explorar demonstração</button></div>` : ""}</div>
      <div class="journey-art">${story.art}</div>
    </div>
    <div class="journey-controls">
      <button type="button" class="outline" data-action="journey-back" ${step === 1 ? "disabled" : ""}>Voltar</button>
      ${step < stories.length ? `<button type="button" data-action="journey-skip" class="link">Pular</button>` : `<button type="button" data-action="journey-restart" class="link">Reiniciar</button>`}
      ${step < stories.length ? `<button type="button" data-action="journey-next">Continuar <span aria-hidden="true">→</span></button>` : `<button type="button" class="outline" data-action="journey-close">Concluir</button>`}
    </div>
  `;
}

function openJourney(trigger) {
  journeyTrigger = trigger;
  landingStep = 1;
  journeyDialog.innerHTML = journeyMarkup(landingStep);
  journeyDialog.showModal();
  journeyDialog.scrollTop = 0;
  journeyDialog.querySelector("#journey-title").focus({ preventScroll: true });
}

function renderJourney(step) {
  landingStep = Math.max(1, Math.min(5, step));
  const next = document.createElement("template");
  next.innerHTML = journeyMarkup(landingStep);
  const progress = journeyDialog.querySelector(".journey-progress");
  const nextProgress = next.content.querySelector(".journey-progress");
  for (const attribute of ["aria-valuenow", "aria-valuetext"]) {
    progress.setAttribute(attribute, nextProgress.getAttribute(attribute));
  }
  journeyDialog.querySelector(".journey-count").textContent =
    next.content.querySelector(".journey-count").textContent;
  for (const selector of [".journey-step", ".journey-controls"]) {
    journeyDialog.querySelector(selector).replaceWith(next.content.querySelector(selector));
  }
  journeyDialog.scrollTop = 0;
  journeyDialog.querySelector("#journey-title").focus({ preventScroll: true });
}

function watchLandingSections() {
  const sections = app.querySelectorAll("[data-reveal]");
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches || !("IntersectionObserver" in window)) {
    sections.forEach((section) => section.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver((entries, current) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        current.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14 });
  sections.forEach((section) => observer.observe(section));
}

function landing() {
  S.active = false;
  S.view = "inicio";
  app.innerHTML = `
    <div class="landing-page">
      <header class="landing-header">
        <a class="landing-brand" href="#top" aria-label="EcoPoint, início">${icon("leaf")}<span>EcoPoint</span></a>
        <nav class="landing-nav" aria-label="Navegação da página">
          <a href="#como-funciona">Como funciona</a>
          <a href="#beneficios">Benefícios</a>
          <a href="#tecnologia">Tecnologia</a>
          <a href="#duvidas">Dúvidas</a>
        </nav>
        <div class="landing-header-actions">
          
          ${btn("Experimentar", "landing-register", "landing-header-cta")}
          ${btn("Tema", "theme-toggle", "theme-toggle", 'aria-label="Alternar tema claro ou escuro" aria-pressed="false"')}
        </div>
        <button type="button" class="landing-menu-toggle" aria-label="Abrir navegação" aria-expanded="false">${icon("list")}</button>
      </header>

      <div class="demo-notice landing-demo"><strong>Projeto acadêmico · Demonstração</strong><span>Dados fictícios, sem cadastro e sem integração com a lixeira real.</span></div><main id="top">
        <section class="landing-hero">
          <div class="hero-copy" data-reveal>
            <span class="eyebrow"><i></i> RECICLAGEM QUE VOLTA EM BENEFÍCIOS</span>
            <h1>Pequenas atitudes.<br><em>Grandes recompensas.</em></h1>
            <p>Transforme seus descartes válidos em EcoPoints e faça parte de um ciclo mais sustentável.</p>
            <div class="hero-actions">
              <button type="button" data-action="landing-register">Explorar área do cliente <span aria-hidden="true">→</span></button>
              
            </div>
            <div class="hero-trust">${icon("check")} <span>Sem cadastro · Demonstração com dados fictícios</span></div>
          </div>
          <div class="hero-coin-scene" data-reveal>
            <div class="coin-halo" aria-hidden="true"></div>
            <span class="coin-caption coin-caption-top">ATITUDE SUSTENTÁVEL</span>
            <button type="button" class="coin-trigger" data-action="coin-start" aria-label="Clique na moeda e descubra o EcoPoint" aria-haspopup="dialog" aria-controls="journey-dialog">
              ${coinMark()}
              <span class="coin-ripple" aria-hidden="true"></span>
            </button>
            <span class="coin-caption coin-caption-bottom">UM CICLO DE BENEFÍCIOS</span>
            <button type="button" class="coin-instruction" data-action="coin-start">${icon("scan")} Clique na moeda e descubra o EcoPoint</button>
          </div>
          <div class="hero-scroll" aria-hidden="true"><span></span> ROLE PARA DESCOBRIR</div>
        </section>

        <section class="landing-intro landing-section" data-reveal>
          <div><span class="eyebrow">RECICLAR PODE FAZER PARTE DA ROTINA</span><h2>Um gesto simples.<br><em>Um ciclo que continua.</em></h2></div>
          <p>O EcoPoint aproxima pessoas, tecnologia e reciclagem. Você descarta materiais aceitos, acompanha seus EcoPoints e escolhe benefícios para usar depois.</p>
        </section>

        <section class="landing-how landing-section" id="como-funciona">
          <div class="section-heading" data-reveal><span class="eyebrow">CLARO EM CADA ETAPA</span><h2>Como funciona</h2><p>Do descarte ao benefício, o sistema acompanha o caminho.</p></div>
          <div class="how-grid">
            <article class="how-card" data-reveal><span class="how-number">01</span><div class="how-icon">${icon("bin")}</div><h3>Descarte</h3><p>No sistema original, o funcionário verifica a cota e emite a autorização para a lixeira EcoPoint. Nesta demonstração, o descarte é simulado.</p></article>
            <article class="how-card" data-reveal><span class="how-number">02</span><div class="how-icon">${icon("scan")}</div><h3>Acumule</h3><p>Após a confirmação do descarte, o sistema atualiza seus ciclos e EcoPoints na carteira.</p></article>
            <article class="how-card" data-reveal><span class="how-number">03</span><div class="how-icon">${icon("gift")}</div><h3>Aproveite</h3><p>Troque seus EcoPoints por cupons e use o benefício em uma compra futura participante.</p></article>
          </div>
        </section>

        <section class="landing-benefits landing-section" id="beneficios">
          <div class="benefit-story" data-reveal>
            <span class="eyebrow">CADA DESCARTE CONTA</span><h2>Seu descarte<br><em>tem valor.</em></h2>
            <p>A cada cinco descartes válidos, você acumula um EcoPoint. Os ciclos e o saldo ficam registrados na sua carteira digital.</p>
            <div class="benefit-equation"><strong>5</strong><span>descartes válidos</span><b>=</b>${coinMark()}<span>1 EcoPoint</span></div>
            <small>1 EcoPoint equivale a R$ 1,00 em valor de cupom. Não é dinheiro para saque ou transferência.</small>
          </div>
          <div class="can-scene" data-reveal aria-label="Animação ilustrativa de cinco latas formando uma moeda EcoPoint">
            <div class="can-orbit">${Array.from({length:5},(_,i)=>`<span class="orbit-can orbit-can-${i+1}"><i></i></span>`).join("")}</div>
            <span class="can-scene-plus">+ + +</span><span class="can-scene-arrow">↓</span><div class="can-scene-coin">${coinMark()}</div>
          </div>
        </section>

        <section class="landing-rewards landing-section" data-reveal>
          <div class="section-heading"><span class="eyebrow">BENEFÍCIOS PARA COMPRAS FUTURAS</span><h2>Escolha sua próxima recompensa</h2><p>Os cupons previstos convertem EcoPoints em desconto na próxima compra.</p></div>
          <div class="reward-grid">
            <article class="reward-card"><span class="reward-label">PARA COMEÇAR</span><div class="reward-coin">${icon("gift")}</div><h3>R$ 10,00</h3><p>em cupom de benefício</p><strong>10 EcoPoints</strong></article>
            <article class="reward-card reward-featured"><span class="reward-label">RECOMPENSA INTERMEDIÁRIA</span><div class="reward-coin">${icon("gift")}</div><h3>R$ 50,00</h3><p>em cupom de benefício</p><strong>50 EcoPoints</strong></article>
            <article class="reward-card"><span class="reward-label">PARA CONTINUAR</span><div class="reward-coin">${icon("gift")}</div><h3>R$ 100,00</h3><p>em cupom de benefício</p><strong>100 EcoPoints</strong></article>
          </div>
          <p class="reward-terms">Cupons pessoais, de uso único e válidos por 30 dias. Uso em compra posterior, com valor mínimo de 130% do cupom. Consulte as condições no momento do resgate.</p>
          <button type="button" class="text-cta" data-action="landing-register">Explore sua carteira demonstrativa <span aria-hidden="true">→</span></button>
        </section>

        <section class="landing-tech landing-section" id="tecnologia">
          <div class="tech-copy" data-reveal><span class="eyebrow">TECNOLOGIA A SERVIÇO DO CICLO</span><h2>Mais que reciclagem.<br><em>Conexão em cada etapa.</em></h2><p>Uma experiência que aproxima o atendimento presencial e o acompanhamento digital, com autorização e contabilização coordenadas pelo sistema.</p></div>
          <div class="tech-diagram" data-reveal>
            <div class="tech-node tech-node-qr">${icon("scan")}<strong>QR Code</strong><small>Autorização</small></div>
            <div class="tech-node tech-node-bin">${icon("bin")}<strong>Lixeira inteligente</strong><small>Descarte autorizado</small></div>
            <div class="tech-node tech-node-wallet">${icon("gift")}<strong>Carteira EcoPoint</strong><small>Saldo e cupons</small></div>
            <span class="tech-connector tech-connector-one" aria-hidden="true"></span><span class="tech-connector tech-connector-two" aria-hidden="true"></span>
          </div>
          <div class="tech-points" data-reveal><span>${icon("check")} Autorização de descarte por QR Code</span><span>${icon("check")} Integração entre hardware e software</span><span>${icon("check")} Carteira digital de recompensas</span><span>${icon("check")} Incentivo à economia circular</span></div>
        </section>

        <section class="landing-cycle landing-section" data-reveal>
          <div class="cycle-visual"><span class="cycle-ring" aria-hidden="true"></span>${coinMark()}</div>
          <div><span class="eyebrow">UM CICLO, MUITAS ATITUDES</span><h2>Reciclar hoje.<br><em>Recomeçar amanhã.</em></h2><p>O EcoPoint incentiva a participação na reciclagem e ajuda a tornar visível o caminho entre o descarte, os EcoPoints e os benefícios.</p><p class="cycle-note">Os dados ambientais e operacionais são apresentados conforme os registros disponíveis no sistema. Esta página não estima impactos ambientais.</p></div>
        </section>

        <section class="landing-faq landing-section" id="duvidas">
          <div class="section-heading" data-reveal><span class="eyebrow">PERGUNTAS FREQUENTES</span><h2>Antes de começar</h2></div>
          <div class="faq-list" data-reveal>
            <details><summary>Como acumulo EcoPoints?<span>+</span></summary><p>A cada cinco descartes válidos confirmados pelo sistema, você acumula um EcoPoint. Os ciclos restantes continuam na carteira.</p></details>
            <details><summary>Posso sacar ou transferir EcoPoints?<span>+</span></summary><p>Não. EcoPoints são unidades de recompensa do programa e podem ser trocados por cupons, conforme as condições disponíveis.</p></details>
            <details><summary>Como uso um cupom?<span>+</span></summary><p>Apresente seu cupom ao funcionário em uma compra futura. Cada cupom é pessoal, de uso único, tem validade de 30 dias e exige compra mínima de 130% do valor do cupom.</p></details>
            <details><summary>Preciso de conta para explorar a demonstração?<span>+</span></summary><p>Não. A demonstração permite explorar saldo, descartes e cupons fictícios sem criar conta.</p></details>
          </div>
        </section>

        <section class="landing-final-cta" data-reveal><div class="final-cta-orb" aria-hidden="true">${coinMark()}</div><span class="eyebrow">SUA PRÓXIMA ATITUDE COMEÇA AQUI</span><h2>Faça parte do ciclo EcoPoint.</h2><p>Explore a experiência do cliente com uma carteira fictícia, sem informar dados pessoais.</p><div class="hero-actions"><button type="button" data-action="landing-register">Explorar demonstração <span aria-hidden="true">→</span></button></div></section>
      </main>
      <footer class="landing-footer"><a class="landing-brand" href="#top">${icon("leaf")}<span>EcoPoint</span></a><p>Recicle. Acumule. Ganhe.</p><span>EcoPoint · Projeto acadêmico demonstrativo</span><a href="#top">Voltar ao início ↑</a></footer>
    </div>
  `;
  const coin = app.querySelector(".coin-trigger");
  coin?.addEventListener("pointermove", (event) => {
    const box = coin.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    coin.style.setProperty("--coin-rx", `${-y * 13}deg`);
    coin.style.setProperty("--coin-ry", `${x * 16}deg`);
  });
  coin?.addEventListener("pointerleave", () => {
    coin.style.setProperty("--coin-rx", "0deg");
    coin.style.setProperty("--coin-ry", "0deg");
  });
  const menu = app.querySelector(".landing-menu-toggle");
  menu?.addEventListener("click", () => {
    const header = app.querySelector(".landing-header");
    const expanded = menu.getAttribute("aria-expanded") === "true";
    menu.setAttribute("aria-expanded", String(!expanded));
    header.classList.toggle("menu-open", !expanded);
  });
  app.querySelectorAll(".landing-nav a").forEach((link) => link.addEventListener("click", () => {
    app.querySelector(".landing-header")?.classList.remove("menu-open");
    menu?.setAttribute("aria-expanded", "false");
  }));
  watchLandingSections();
}

function movementList(items) {
  return items.length
    ? items
        .map(
          (movement) => `
            <div class="list-item">
              <div class="icon-tile">
                ${icon(movement.points >= 0 ? "leaf" : "ticket")}
              </div>

              <div class="content">
                <strong>${esc(movement.description)}</strong>
                <br>
                <small>${date(movement.created_at)}</small>
              </div>

              <strong class="green">
                ${movement.points > 0 ? "+" : ""}${fmt(movement.points)}
              </strong>
            </div>
          `,
        )
        .join("")
    : empty(
        "Sem movimentações",
        "Suas atividades aparecerão aqui.",
        "list",
      );
}

function couponList(items) {
  return items.length
    ? items
        .map((coupon) =>
          card(`
            <div class="row">
              <strong>${esc(coupon.reward_name)}</strong>
              ${badge(coupon.state)}
            </div>

            <p class="muted">${esc(coupon.code)}</p>
            <small>Validade: ${date(coupon.expires_at)}</small>
            <br>

            ${btn(
              "Ver cupom",
              "coupon",
              "link",
              `data-code="${esc(coupon.code)}"`,
            )}
          `),
        )
        .join("")
    : empty(
        "Nenhum cupom",
        "Resgate uma recompensa para receber seu primeiro cupom.",
      );
}


// Dados intencionalmente fictícios, mantidos apenas na memória da página.
const clientNav = [
  ["inicio","home","Início"], ["extrato","list","Extrato"],
  ["recompensas","gift","Recompensas"], ["mapa","pin","Pontos"], ["perfil","user","Perfil"]
];
const initialDate = Date.now();
function freshWallet() {
  return {
    points: 52, cans: 260, today: 0, remainder: 0, redeemed: 0,
    movements: [
      {description:"Crédito de descarte (histórico simulado)",points:2,created_at:initialDate-86400000},
      {description:"Crédito de descarte (histórico simulado)",points:2,created_at:initialDate-172800000}
    ],
    coupons: [],
    rewards: [10,50,100].map((cost,i)=>({
      id:"demo-"+cost,name:"Cupom demonstrativo de R$ "+cost+",00",
      cost,discount_cents:cost*100,minimum_cents:cost*130,stock:[20,10,5][i],valid_days:30
    }))
  };
}
let wallet = freshWallet();
let activeModalAction = null;
function modal(html, confirm = null) {
  activeModalAction = confirm;
  dialog.innerHTML = html;
  dialog.showModal();
}
function closeModal() {
  activeModalAction = null;
  if (dialog.open) dialog.close();
}
function shell(content,title,subtitle="") {
  app.innerHTML = `
    <main class="mobile-shell">
      <div class="row">
        ${brand()}
        ${btn(icon("logout")+" Voltar ao site", "logout","link")}
      </div>
      <div class="demo-notice"><strong>Modo demonstração</strong><span>Dados fictícios. Não há cadastro, conexão com hardware nem cupons comerciais. Ao recarregar, os dados retornam ao estado inicial.</span></div>
      <header class="pagehead"><h1>${title}</h1><p>${subtitle}</p></header>
      ${content}
    </main>
    <nav class="bottom-nav" aria-label="Navegação da área do cliente">
      ${clientNav.map(([view,ico,name])=>nav(icon(ico)+name,view,S.view===view?"active":"")).join("")}
    </nav>`;
}
function render(view="inicio") {
  if (!S.active) return landing();
  if (!["inicio","extrato","cupons","recompensas","reciclar","mapa","perfil"].includes(view)) view="inicio";
  S.view=view;
  if(view==="inicio") {
    shell(card(`<small>EcoPoints acumulados</small><div class="metric" data-balance>${fmt(wallet.points)}</div><p>EcoPoints</p>${nav(icon("scan")+" Simular reciclagem","reciclar","outline full")}`,"balance")+
      `<div class="grid">${metric("Latas confirmadas",fmt(wallet.cans),"Total fictício")}${metric("Cota disponível",(10-wallet.today)+" / 10","Latas nesta demonstração")}</div>`+
      note("A cada 5 latas válidas, você ganha 1 EcoPoint. Restos ficam acumulados para a próxima conversão.")+
      card(`<div class="row"><h2>Atividade recente</h2>${nav("Ver extrato","extrato","link")}</div>${movementList(wallet.movements.slice(0,4))}`)+nav(icon("ticket")+" Meus cupons","cupons","outline full"),
      "Olá, visitante!","Uma atitude hoje. Um impacto para o futuro.");
  } else if(view==="extrato") {
    shell(card(`<small>Saldo disponível</small><div class="metric" data-balance>${fmt(wallet.points)} EcoPoints</div>`,"balance")+
      card(`<h2>Histórico de movimentações</h2>${movementList(wallet.movements)}`),"Extrato","Acompanhe seus pontos e movimentações fictícias.");
  } else if(view==="cupons") {
    shell(couponList(wallet.coupons),"Meus cupons","Cupons simulados, sem valor comercial.");
  } else if(view==="recompensas") {
    shell(card(`<small>Saldo disponível</small><div class="metric" data-balance>${fmt(wallet.points)} EcoPoints</div>`,"balance")+
      wallet.rewards.map(r=>card(`<div class="row"><div class="icon-tile">${icon("gift")}</div>${badge(r.stock?"ATIVA":"INATIVA")}</div><br><small>Estabelecimento fictício</small><h2>${esc(r.name)}</h2>
      <div class="metric green">${fmt(r.cost)} <small>EcoPoints</small></div>
      ${row("Benefício",money(r.discount_cents))}${row("Consumo mínimo",money(r.minimum_cents))}${row("Estoque",fmt(r.stock))}
      <p><small>Validade: ${r.valid_days} dias após o resgate.</small></p>
      ${btn("Ver recompensa","redeem","outline full",'data-id="'+r.id+'"')}`)).join(""),
      "Recompensas","Experimente o fluxo de resgate sem transações reais.");
  } else if(view==="reciclar") {
    shell(card(`<div class="icon-tile">${icon("bin")}</div><br><h2>Simular descarte</h2><p>No TCC original, a autorização é emitida por um funcionário e o Arduino confirma cada ciclo. Aqui você pode simular ciclos válidos.</p>
      ${row("Cota disponível",(10-wallet.today)+" / 10 latas")}${row("Restos acumulados",wallet.remainder+" / 5")}
      <p><progress max="10" value="${wallet.today}" aria-label="Cota diária simulada"></progress></p>
      <div class="demo-choice">${btn("Simular 1 lata","discard","", 'data-count="1" '+(wallet.today>=10?"disabled":""))}${btn("Simular 5 latas","discard","outline",'data-count="5" '+(wallet.today>5?"disabled":""))}</div>`)+note("A simulação não aciona um dispositivo físico e não gera autorização real."),
      "Reciclar","Explore a regra de conversão: 5 latas = 1 EcoPoint.");
  } else if(view==="mapa") {
    shell(card(`<div class="icon-tile">${icon("pin")}</div><h2>Ponto de coleta demonstrativo</h2><p>Estabelecimento fictício, sem endereço real.</p><small>Horário ilustrativo: 08:00 às 18:00</small><br>${nav("Simular descarte","reciclar","outline full")}`),
      "Pontos de coleta","Exemplo da visualização de estabelecimentos participantes.");
  } else {
    shell(card(`<div class="icon-tile">${icon("user")}</div><h2>Visitante demonstrativo</h2><p>Você está explorando a área do cliente sem conta.</p><div class="demo-pills"><span>Sem CPF</span><span>Sem senha</span><span>Dados locais em memória</span></div>`)+
      card(`<h2>Sobre esta demonstração</h2><p>Interface inspirada na versão acadêmica do EcoPoint. O backend, a autenticação, o banco SQLite e o Arduino pertencem ao sistema original e não estão conectados aqui.</p>${btn("Reiniciar demonstração","reset","outline full")}`)+
      btn("Voltar à apresentação","logout","outline full"),"Meu perfil","Ambiente de navegação pública.");
  }
}
function enterDemo() {
  if (journeyDialog.open) journeyDialog.close();
  S.active=true;
  render("inicio");
  window.scrollTo(0,0);
}
function simulateDiscard(n) {
  if (![1,5].includes(n) || wallet.today+n>10) return toast("Limite de 10 latas atingido.");
  const points=Math.floor((wallet.remainder+n)/5);
  wallet.remainder=(wallet.remainder+n)%5;
  wallet.today+=n; wallet.cans+=n; wallet.points+=points;
  wallet.movements.unshift({description:`Descarte simulado de ${n} lata(s)`,points,created_at:Date.now()});
  render("reciclar");
  toast(points?"+ "+points+" EcoPoint na carteira fictícia":"Descarte simulado. Restos acumulados: "+wallet.remainder+".");
}
function showRedeem(id) {
  const r=wallet.rewards.find(x=>x.id===id);
  if (!r) return;
  const eligible=r.stock>0 && wallet.points>=r.cost;
  modal(`<h2>Resgatar recompensa</h2><h3>${esc(r.name)}</h3>${row("Custo",fmt(r.cost)+" EcoPoints")}
  ${row("Benefício",money(r.discount_cents))}${row("Consumo mínimo",money(r.minimum_cents))}
  ${row("Validade","30 dias")}${note(eligible?"Seu saldo fictício será debitado e um cupom de demonstração será criado.":"Saldo insuficiente ou recompensa indisponível.")}
  <div class="actions">${btn("Cancelar","close","outline")}${eligible?btn("Confirmar resgate simulado","confirm"):""}</div>`,()=>{
    if (!r.stock||wallet.points<r.cost) return toast("Saldo insuficiente.");
    wallet.points-=r.cost; r.stock--; wallet.redeemed++;
    const code="DEMO-"+String(wallet.redeemed).padStart(4,"0");
    wallet.coupons.unshift({code,reward_name:r.name,state:"DISPONÍVEL",discount_cents:r.discount_cents,
      minimum_cents:r.minimum_cents,expires_at:Date.now()+30*86400000});
    wallet.movements.unshift({description:"Resgate simulado: "+r.name,points:-r.cost,created_at:Date.now()});
    closeModal(); render("cupons"); toast("Cupom demonstrativo criado.");
  });
}
function showCoupon(code) {
  const c=wallet.coupons.find(x=>x.code===code);
  if (!c) return;
  modal(`<div class="row"><h2>Meu cupom</h2>${badge(c.state)}</div>
  <h3>${esc(c.reward_name)}</h3><div class="demo-coupon"><small>SEM VALOR COMERCIAL</small><strong>${esc(c.code)}</strong><small>Não pode ser validado em estabelecimento real.</small></div>
  ${row("Benefício ilustrativo",money(c.discount_cents))}${row("Consumo mínimo",money(c.minimum_cents))}${row("Validade ilustrativa",date(c.expires_at))}
  ${note("Não há QR Code real nem vínculo com o sistema operacional.")}${btn("Fechar","close","outline full")}`);
}
function handleAction(event) {
  const button=event.target.closest("[data-action]");
  if (!button || button.disabled) return;
  const action=button.dataset.action;
  if(action==="landing-register"||action==="landing-login") enterDemo();
  else if(action==="coin-start") openJourney(button);
  else if(action==="theme-toggle") {
    const page=app.querySelector(".landing-page");
    const dark=page.dataset.theme==="dark"||(!page.dataset.theme&&window.matchMedia?.("(prefers-color-scheme: dark)")?.matches);
    page.dataset.theme=dark?"light":"dark";
    button.setAttribute("aria-pressed",String(!dark));
    button.textContent=!dark?"Tema claro":"Tema escuro";
  }
  else if(action==="journey-next") renderJourney(landingStep+1);
  else if(action==="journey-back") renderJourney(landingStep-1);
  else if(action==="journey-skip") renderJourney(5);
  else if(action==="journey-restart") renderJourney(1);
  else if(action==="journey-close") journeyDialog.close();
  else if(action==="nav"&&S.active){render(button.dataset.view);window.scrollTo(0,0);}
  else if(action==="logout"){closeModal();landing();window.scrollTo(0,0);}
  else if(action==="close") closeModal();
  else if(action==="confirm"&&S.active){const callback=activeModalAction;activeModalAction=null;callback?.();}
  else if(action==="discard"&&S.active) simulateDiscard(Number(button.dataset.count));
  else if(action==="redeem"&&S.active) showRedeem(button.dataset.id);
  else if(action==="coupon"&&S.active) showCoupon(button.dataset.code);
  else if(action==="reset"&&S.active) modal(`<h2>Reiniciar demonstração?</h2><p>Os dados fictícios desta visita serão restaurados ao estado inicial.</p><div class="actions">${btn("Cancelar","close","outline")}${btn("Reiniciar","confirm")}</div>`,()=>{wallet=freshWallet();closeModal();render("inicio");toast("Demonstração reiniciada.");});
}
app.addEventListener("click",handleAction);
dialog.addEventListener("click",handleAction);
journeyDialog.addEventListener("click",handleAction);
dialog.addEventListener("close",()=>{activeModalAction=null;});
journeyDialog.addEventListener("close",()=>{
  if(journeyDialog.open)return;
  landingStep=0;
  if(journeyTrigger?.isConnected)journeyTrigger.focus({preventScroll:true});
  journeyTrigger=null;
});
landing();
