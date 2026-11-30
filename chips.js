// Filter chips: a row of tap-on, tap-off chips under the filters (One Pot, Slow
// Cooker, Sheet Pan, and more). One chip at a time. Tags come from
// data/recipe-tags.json. Cards, carousel, and Reels follow it. Loaded after diet.js.

const CHIP_LIST = [
  ["one-pot", "One Pot"],
  ["sheet-pan", "Sheet Pan"],
  ["slow-cooker", "Slow Cooker"],
  ["instant-pot", "Instant Pot"],
  ["air-fryer", "Air Fryer"],
  ["grilling", "Grilling"],
  ["sandwich", "Sandwich"],
  ["make-ahead", "Make Ahead"]
];
const chips = { value: null, tags: null, buttons: [] };

async function loadRecipeTags() {
  if (chips.tags) return chips.tags;
  try {
    const response = await fetch("data/recipe-tags.json", { cache: "no-store" });
    const payload = await response.json();
    chips.tags = payload && payload.tags ? payload.tags : {};
  } catch (error) {
    console.warn("Recipe tags unavailable.", error);
    chips.tags = {};
  }
  return chips.tags;
}

function chipFilterItems(items) {
  if (!chips.value || !chips.tags) return items;
  return items.filter((recipe) => (chips.tags[recipe.id] || []).includes(chips.value));
}

(function setUpChips() {
  const search = document.getElementById("queryFilter");
  const anchor = search && (search.closest("label") || search);
  if (!anchor) return;

  const row = document.createElement("div");
  row.className = "chipRow";
  row.setAttribute("role", "group");
  row.setAttribute("aria-label", "Cooking method");
  CHIP_LIST.forEach(([value, text]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "filterChip";
    button.textContent = text;
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", async () => {
      chips.value = chips.value === value ? null : value;
      chips.buttons.forEach(([v, b]) => b.setAttribute("aria-pressed", String(v === chips.value)));
      if (chips.value) await loadRecipeTags();
      applyFilters();
    });
    chips.buttons.push([value, button]);
    row.appendChild(button);
  });
  anchor.after(row);

  const originalRenderCards = renderCards;
  renderCards = function renderChipCards(items, ...rest) {
    return originalRenderCards.call(this, chipFilterItems(items), ...rest);
  };
  const originalUpdateInspiration = updateInspiration;
  updateInspiration = function updateChipInspiration(items, ...rest) {
    return originalUpdateInspiration.call(this, chipFilterItems(items), ...rest);
  };
})();
