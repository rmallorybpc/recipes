// Course filter: adds a Course menu next to the Diet filter. Courses come from
// each dish's TheMealDB category in data/recipe-images.json. Family recipes
// count as mains unless listed below. The carousel, Reels, and cards all
// follow it. Loaded after diet.js.

const COURSE_FROM_CATEGORY = {
  Dessert: "dessert",
  Starter: "appetizer",
  Side: "side"
};
const COURSE_OVERRIDES = {
  "breakfast-baked-casserole-crusty-bread": "side"
};
const course = { value: "all", ready: null };

function ensureCourses() {
  if (!course.ready) {
    course.ready = loadRecipeImages().then((imageMap) => {
      recipes.forEach((recipe) => {
        const category = imageMap?.[recipe.id]?.category;
        recipe.course = COURSE_OVERRIDES[recipe.id] || COURSE_FROM_CATEGORY[category] || "main";
      });
    });
  }
  return course.ready;
}

function courseFilterItems(items) {
  if (course.value === "all") return items;
  return items.filter((recipe) => recipe.course === course.value);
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

  select.addEventListener("change", async () => {
    course.value = select.value;
    if (course.value !== "all") await ensureCourses();
    applyFilters();
  });

  const originalRenderCards = renderCards;
  renderCards = function renderCourseCards(items, ...rest) {
    return originalRenderCards.call(this, courseFilterItems(items), ...rest);
  };
  const originalUpdateInspiration = updateInspiration;
  updateInspiration = function updateCourseInspiration(items, ...rest) {
    return originalUpdateInspiration.call(this, courseFilterItems(items), ...rest);
  };
})();
