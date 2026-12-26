const seedMagias = [
  ["Comum","Magia de Fogo"],["Comum","Magia de Vento"],["Comum","Magia de Água"],["Comum","Magia de Terra"],["Comum","Magia de Plantas"],["Comum","Magia de Videira"],["Comum","Magia de Árvore"],["Comum","Magia de Papel"],["Comum","Magia de Fungos"],["Comum","Magia de Névoa"],["Comum","Magia de Lama"],["Comum","Magia de Areia"],["Comum","Magia de Ferro"],["Comum","Magia de Cristal"],["Comum","Magia de Cobre"],["Comum","Magia de Shakudo"],["Comum","Magia de Vidro"],["Comum","Magia de Arenito"],["Comum","Magia de Corindo"],["Comum","Magia de Argila Vermelha"],["Comum","Magia de Gelo"],["Comum","Magia de Bolha"],["Comum","Magia de Gel"],["Comum","Magia de Muco"],["Comum","Magia de Óleo Negro"],["Comum","Magia de Osso"],["Comum","Magia de Pele"],["Comum","Magia de Olhos"],["Comum","Magia de Ocular"],["Comum","Magia de Língua"],["Comum","Magia de Asas"],
  ["Raro","Magia de Plantas Venenosas"],["Raro","Magia de Shakura"],["Raro","Magia de Terra Negra"],["Raro","Magia de Ar"],["Raro","Magia de Nuvem Negra"],["Raro","Magia de Fumaça"],["Raro","Magia de Relâmpago"],["Raro","Magia de Mercúrio"],["Raro","Magia de Sangue"],["Raro","Magia de Dados"],["Raro","Magia de Catalisadora"],["Raro","Magia de Jogos"],["Raro","Magia de Recombinação"],["Raro","Magia de Musical"],["Raro","Magia de Dança"],["Raro","Magia de Substituição"],["Raro","Magia de Som"],["Raro","Magia de Mosquito"],["Raro","Magia de Fio"],["Raro","Magia de Corrente"],["Raro","Magia de Cadáver da Alma"],
  ["Especial","Magia de Corpo"],["Especial","Magia de Comida"],["Especial","Magia de Espacial"],["Especial","Magia de Espelho"],["Especial","Magia de Redemoinho"],["Especial","Magia de Bússola"],["Especial","Magia de Sombra"],["Especial","Magia de Barreira"],["Especial","Magia de Imitação"],["Especial","Magia de Permeação"],["Especial","Magia de Memória"],["Especial","Magia de Selamento"],["Especial","Magia de Feral"],["Especial","Magia de Luz"],
  ["Lendário","Magia de Balança"],["Lendário","Magia de Pintura"],["Lendário","Magia de Sonhos"],["Lendário","Magia de Cunha de Gelo"],["Lendário","Magia de Corte"],["Lendário","Magia de Transmutação"],["Lendário","Magia de Árvore do Mundo"],["Lendário","Magia de Escuridão"],["Lendário","Magia de Estrelas"],["Lendário","Magia de Sol"],["Lendário","Magia de Lua"],["Lendário","Magia Espacial Ofensiva"]
];

const associations = {
  "Magia de Escuridão": "Yami",
  "Magia de Estrelas": "Grinberryall",
  "Magia de Sol": "Grinberryall",
  "Magia de Lua": "Grinberryall",
  "Magia Espacial Ofensiva": "Vaude"
};

let magias = seedMagias.map(([rarity, name], index) => {
  const vacancy = window.CATALOG_VAGAS?.[name] || {};
  const defaultLimit = rarity === "Especial" || rarity === "Lendário" ? 2 : null;
  return {
    id: `magia-${index + 1}`,
    name,
    rarity,
    family: associations[name] || "",
    limit: vacancy.limite ?? defaultLimit,
    occupied: Array.isArray(vacancy.ocupadas) ? vacancy.ocupadas : [],
  };
});

function hasVagaControls(magia) {
  return magia.rarity === "Especial" || magia.rarity === "Lendário";
}

const raritySymbols = { Comum: "◇", Raro: "✦", Especial: "✧", Lendário: "♛" };

const normalize = (value) => String(value || "")
  .normalize("NFD").replace(/\p{M}/gu, "")
  .toLowerCase();

function statusFor(magia) {
  const count = magia.occupied.length;
  if (!hasVagaControls(magia)) return "";
  if (magia.limit == null) return count > 0 ? "Limite não definido" : "Disponível";
  if (count >= magia.limit) return "Esgotada";
  if (count > 0) return "Parcialmente ocupada";
  return "Disponível";
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function availableCount(magia) {
  if (magia.limit == null) return "Não definida";
  return Math.max(0, magia.limit - magia.occupied.length);
}

function render() {
  const query = normalize(document.querySelector("#magic-search").value);
  const rarity = document.querySelector("#rarity-filter").value;
  const status = document.querySelector("#status-filter").value;
  const family = document.querySelector("#family-filter").value;

  const filtered = magias.filter((magia) => {
    const statusText = statusFor(magia);
    const haystack = normalize(`${magia.name} ${magia.rarity} ${magia.family}${hasVagaControls(magia) ? ` ${statusText}` : ""}`);
    return (!query || haystack.includes(query))
      && (!rarity || rarity === "Todas" || magia.rarity === rarity)
      && (!status || status === "Todos" || (status === "Limite não definido" ? magia.limit == null : statusText === status))
      && (!family || family === "Todas" || magia.family === family);
  }).sort((a, b) => {
    const rarityOrder = { Comum: 1, Raro: 2, Especial: 3, Lendário: 4 };
    const rarityDifference = rarityOrder[a.rarity] - rarityOrder[b.rarity];
    return rarityDifference || a.name.localeCompare(b.name, "pt-BR");
  });

  document.querySelector("#visible-count").textContent = String(filtered.length);
  document.querySelector("#total-count-secondary").textContent = String(magias.length);

  const counts = { Comum: 0, Raro: 0, Especial: 0, Lendário: 0 };
  magias.forEach((magia) => counts[magia.rarity]++);
  document.querySelectorAll("[data-rarity_count]").forEach((node) => {
    node.textContent = counts[node.dataset.rarityCount];
  });

  const container = document.querySelector("#catalog-grid");
  if (!filtered.length) {
    container.innerHTML = `<div class="catalog-empty"><span>⌁</span><h2>Nenhuma magia encontrada</h2><p>Ajuste os termos da pesquisa ou limpe os filtros.</p></div>`;
    return;
  }

  const rarityOrder = ["Comum", "Raro", "Especial", "Lendário"];
  const raritySymbolsTitle = { Comum: "◇", Raro: "✦", Especial: "✧", Lendário: "♛" };

  container.innerHTML = rarityOrder
    .filter((rarity) => filtered.some((magia) => magia.rarity === rarity))
    .map((rarity) => {
      const magiasDaRaridade = filtered.filter((magia) => magia.rarity === rarity);
      const showVagas = rarity === "Especial" || rarity === "Lendário";

      return `
      <section class="magic-table-section rarity-section-${normalize(rarity)}" aria-labelledby="raridade-${normalize(rarity)}">
        <div class="magic-table-heading">
          <span class="magic-table-symbol" aria-hidden="true">${raritySymbolsTitle[rarity]}</span>
          <h3 id="raridade-${normalize(rarity)}">Raridade ${rarity}</h3>
          <span>${magiasDaRaridade.length} ${magiasDaRaridade.length === 1 ? "magia" : "magias"}</span>
        </div>
        <div class="magic-table-panel">
          <table class="bc-table magic-table">
            <thead>
              <tr>
                <th>Magia</th>
                <th>Associação</th>
                ${showVagas ? "<th>Disponibilidade</th><th>Vagas</th>" : ""}
              </tr>
            </thead>
            <tbody>
              ${magiasDaRaridade.map((magia) => `
                <tr>
                  <td>
                    <button class="magic-name-button" type="button" data-magic-id="${escapeHtml(magia.id)}" aria-label="Abrir detalhes de ${escapeHtml(magia.name)}">
                      ${escapeHtml(magia.name)}
                    </button>
                  </td>
                  <td>${magia.family ? escapeHtml(magia.family) : "—"}</td>
                  ${showVagas ? `
                    <td><span class="table-status status-${normalize(statusFor(magia))}">${escapeHtml(statusFor(magia))}</span></td>
                    <td>${magia.occupied.length}/${magia.limit}</td>
                  ` : ""}
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </section>
      `;
    }).join("");
}

function openDetails(id) {
  const magia = magias.find((item) => item.id === id);
  if (!magia) return;
  const modal = document.querySelector("#magic-modal");
  document.querySelector("#detail-name").textContent = magia.name;
  document.querySelector("#detail-rarity").textContent = magia.rarity;
  document.querySelector("#detail-status").textContent = statusFor(magia);
  document.querySelector("#detail-family").textContent = magia.family || "";
  document.querySelector("#detail-limit").textContent = magia.limit == null ? "Não definido" : String(magia.limit);
  document.querySelector("#detail-occupied").textContent = String(magia.occupied.length);
  document.querySelector("#detail-free").textContent = availableCount(magia);
  document.querySelector("#detail-description").textContent = magia.description || "Nenhuma descrição complementar cadastrada.";

  document.querySelector("#detail-family").closest(".detail-item").hidden = !magia.family;

  const showVagas = hasVagaControls(magia);
  ["#detail-status", "#detail-limit", "#detail-occupied", "#detail-free"].forEach((selector) => {
    document.querySelector(selector).closest(".detail-item").hidden = !showVagas;
  });

  modal.dataset.magicId = magia.id;
  modal.hidden = false;
  document.body.classList.add("modal-open");
  modal.querySelector(".modal-close").focus();
}

function closeModal(modal) {
  modal.hidden = true;
  document.body.classList.remove("modal-open");
}

function populateFamilies() {
  const select = document.querySelector("#family-filter");
  const families = [...new Set(magias.map((item) => item.family).filter(Boolean))].sort((a, b) => a.localeCompare(b, "pt-BR"));
  select.innerHTML = `<option value="Todas">Todas as famílias</option>${families.map((family) => `<option value="${escapeHtml(family)}">${escapeHtml(family)}</option>`).join("")}`;
}

document.addEventListener("DOMContentLoaded", () => {
  populateFamilies();
  render();
});

["#magic-search", "#rarity-filter", "#status-filter", "#family-filter"].forEach((selector) => {
  document.querySelector(selector).addEventListener("input", render);
  document.querySelector(selector).addEventListener("change", render);
});

document.querySelector("#clear-filters").addEventListener("click", () => {
  document.querySelector("#magic-search").value = "";
  document.querySelector("#rarity-filter").value = "Todas";
  document.querySelector("#status-filter").value = "Todos";
  document.querySelector("#family-filter").value = "Todas";
  render();
});

document.querySelector("#catalog-grid").addEventListener("click", (event) => {
  const card = event.target.closest("[data-magic-id]");
  if (card) openDetails(card.dataset.magicId);
});

document.querySelectorAll("[data-close-modal]").forEach((button) => {
  button.addEventListener("click", () => closeModal(button.closest(".catalog-modal")));
});

document.querySelectorAll(".catalog-modal").forEach((modal) => {
  modal.addEventListener("click", (event) => { if (event.target === modal) closeModal(modal); });
});

document.querySelector("#back-to-top").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    document.querySelectorAll(".catalog-modal:not([hidden])").forEach(closeModal);
  }
});
