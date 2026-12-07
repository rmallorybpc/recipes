// Course filter: adds a Course menu next to the Diet filter. Courses come from
// each dish's TheMealDB category (recipe.mealCategory). Family recipes count
// as mains unless listed below. Cards follow the menu. The carousel and Reels
// show mains when the menu is on All courses. Loaded after diet.js.

const COURSE_FROM_CATEGORY = {
  Dessert: "dessert",
  Starter: "appetizer",
  Side: "side"
};
const COURSE_OVERRIDES = {
  "breakfast-baked-casserole-crusty-bread": "side"
};
const course = { value: "all" };

function courseOf(recipe) {
  return COURSE_OVERRIDES[recipe.id] || COURSE_FROM_CATEGORY[recipe.mealCategory] || "main";
}

function courseFilterItems(items) {
  if (course.value === "all") return items;
  return items.filter((recipe) => courseOf(recipe) === course.value);
}

// The carousel and Reels show mains unless a course is picked.
function courseInspirationItems(items) {
  const pick = course.value === "all" ? "main" : course.value;
  return items.filter((recipe) => courseOf(recipe) === pick);
}

(function setUpCourseFilter() {
  const anchor = document.getElementById("dietFilter") || document.getElementById("styleFilter");
  const anchorLabel = anchor && anchor.closest("label");
  if (!anchorLabel) return;

  const label = document.createElement("label");
  label.className = "tmg-field-label";
  label.append("Course");
  const select = document.createElement("select");
  select.id = "courseFilter";
  select.className = "tmg-select";
  [
    ["all", "All courses"],
    ["main", "Mains"],
    ["appetizer", "Appetizers"],
    ["side", "Sides"],
    ["dessert", "Desserts"]
  ].forEach(([value, text]) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = text;
    select.appendChild(option);
  });
  label.appendChild(select);
  anchorLabel.after(label);

  select.addEventListener("change", () => {
    course.value = select.value;
    applyFilters();
  });

  const originalRenderCards = renderCards;
  renderCards = function renderCourseCards(items, ...rest) {
    return originalRenderCards.call(this, courseFilterItems(items), ...rest);
  };
  const originalUpdateInspiration = updateInspiration;
  updateInspiration = function updateCourseInspiration(items, ...rest) {
    return originalUpdateInspiration.call(this, courseInspirationItems(items), ...rest);
  };
})();
