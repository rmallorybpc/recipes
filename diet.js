// Diet filter: adds a Diet menu next to the Style filter. Labels come from
// diet-rules.js and each recipe's ingredients. The carousel, Reels, and cards
// all follow it. Loaded after diet-rules.js.

const MEDITERRANEAN_MIN_SCORE = 7;
const MEDITERRANEAN_REMOVE = new Set([
  "dinner-rice-or-pasta-tortellini-with-pesto-and-shrimp-and-spinach",
  "dinner-vegetarian-mealdb-smoky-lentil-chili-with-squash",
  "dinner-seafood-mealdb-tuna-and-egg-briks"
]);
const diet = { value: "all", ready: null, select: null };

function ensureDietLabels() {
  if (!diet.ready) {
    diet.ready = loadGroceryIngredients().then((ingredients) => {
      recipes.forEach((recipe) => {
        const list = ingredients.get(recipe.id) || [];
        const labels = dietLabels(list);
        if (
          mediterraneanScore(list, recipe.meal) >= MEDITERRANEAN_MIN_SCORE &&
          !MEDITERRANEAN_REMOVE.has(recipe.id)
        ) {
          labels.push("mediterranean");
        }
        recipe.diets = labels;
      });
    });
  }
  return diet.ready;
}

function dietFilterItems(items) {
  if (diet.value === "all") return items;
  return items.filter((recipe) => Array.isArray(recipe.diets) && recipe.diets.includes(diet.value));
}

(function setUpDietFilter() {
  const style = document.getElementById("styleFilter");
  const styleLabel = style && style.closest("label");
  if (!styleLabel) return;

  const label = document.createElement("label");
  label.className = "tmg-field-label";
  label.append("Diet");
  const select = document.createElement("select");
  select.id = "dietFilter";
  select.className = "tmg-select";
  [
    ["all", "All diets"],
    ["vegetarian", "Vegetarian"],
    ["pescatarian", "Pescatarian"],
    ["mediterranean", "Mediterranean-style"]
  ].forEach(([value, text]) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = text;
    select.appendChild(option);
  });
  label.appendChild(select);
  styleLabel.after(label);
  diet.select = select;

  select.addEventListener("change", async () => {
    diet.value = select.value;
    if (diet.value !== "all") await ensureDietLabels();
    applyFilters();
  });

  const originalRenderCards = renderCards;
  renderCards = function renderDietCards(items, ...rest) {
    return originalRenderCards.call(this, dietFilterItems(items), ...rest);
  };
  const originalUpdateInspiration = updateInspiration;
  updateInspiration = function updateDietInspiration(items, ...rest) {
    return originalUpdateInspiration.call(this, dietFilterItems(items), ...rest);
  };
})();
