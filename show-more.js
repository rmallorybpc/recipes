// Show more: the recipe list shows 24 cards at first, with a "Show more" button
// for the next 24. Any filter change starts again at 24. Loaded before diet.js
// and chips.js, so it limits the list after their filters run.

const SHOW_MORE_STEP = 24;
const showMore = { limit: SHOW_MORE_STEP, items: [], button: null, extending: false };

function showMoreButton() {
  if (!showMore.button) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "showMoreButton";
    button.addEventListener("click", () => {
      showMore.limit += SHOW_MORE_STEP;
      showMore.extending = true;
      renderCards(showMore.items);
      showMore.extending = false;
    });
    showMore.button = button;
  }
  return showMore.button;
}

(function setUpShowMore() {
  const grid = document.getElementById("recipeGrid");
  if (!grid) return;
  const originalRenderCards = renderCards;
  renderCards = function renderLimitedCards(items, ...rest) {
    if (!showMore.extending) showMore.limit = SHOW_MORE_STEP;
    showMore.items = items;
    const result = originalRenderCards.call(this, items.slice(0, showMore.limit), ...rest);
    const total = items.length + 1;
    resultCount.textContent = `${total} recipe${total === 1 ? "" : "s"}`;
    const button = showMoreButton();
    const left = items.length - showMore.limit;
    if (left > 0) {
      button.textContent = `Show ${Math.min(left, SHOW_MORE_STEP)} more (${left} left)`;
      grid.after(button);
    } else {
      button.remove();
    }
    return result;
  };
})();
