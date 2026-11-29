// Diet label rules: decide Vegetarian, Pescatarian, and Mediterranean-style from a
// recipe's ingredient list. Loaded after grocery-parse.js, before diet.js.

const MEAT = [
  "beef", "pork", "lamb", "mutton", "veal", "chicken", "turkey", "duck", "goose", "venison", "rabbit", "goat",
  "bacon", "ham", "prosciutto", "pancetta", "sausages?", "chorizo", "salami", "pepperoni", "mince", "minced beef",
  "minced pork", "minced lamb", "ground beef", "ground pork", "ground turkey", "ground lamb", "meatballs?",
  "steak", "brisket", "oxtail", "liver", "kidneys", "lard", "suet", "gelatine?", "bone marrow",
  "short ribs?", "spare ribs?", "baby back ribs?", "pork ribs?", "beef ribs?", "hot dogs?", "frankfurters?",
  "kielbasa", "jam[o\\u00f3]n", "meat", "doner", "gyro meat", "pastrami", "corned beef", "guanciale", "mortadella", "black pudding", "bratwurst", "merguez"
];
const FISH = [
  "fish", "seafood", "salmon", "tuna", "cod", "haddock", "pollock", "hake", "halibut", "tilapia", "trout", "mackerel",
  "sardines?", "anchov(?:y|ies)", "herring", "kippers?", "monkfish", "sea ?bass", "snapper", "swordfish", "catfish",
  "prawns?", "shrimps?", "crab", "lobster", "clams?", "mussels?", "oysters?", "scallops?", "squid", "calamari",
  "octopus", "crayfish", "langoustines?", "shellfish", "fish sauce", "oyster sauce", "bonito", "dashi",
  "worcestershire", "caviar", "roe"
];
const dietWordRegex = (list) => new RegExp(`\\b(?:${list.join("|")})\\b`, "i");
const MEAT_RE = dietWordRegex(MEAT);
const FISH_RE = dietWordRegex(FISH);
const NOT_MEAT = /\b(?:kidney beans?|cauliflower steaks?|salmon steaks?|tuna steaks?|mince pies?|vegetarian sausages?|veggie sausages?|plant[- ]based \w+|vegan \w+|meatless \w+|or (?:chicken|beef) (?:broth|stock)|(?:chicken|beef) or vegetable (?:broth|stock)|oyster sauce or hoisin(?: sauce)?)\b/gi;

function dietLabels(ingredients) {
  const text = (ingredients || []).join(" | ").replace(NOT_MEAT, " ");
  const meat = MEAT_RE.test(text);
  const fish = FISH_RE.test(text);
  const labels = [];
  if (!meat && !fish) labels.push("vegetarian");
  if (!meat) labels.push("pescatarian");
  return labels;
}

const MED_PLUS = {
  oil: /\bolive oil\b/i,
  legume: /\b(?:chickpeas?|lentils?|cannellini|white beans?|butter beans?|fava|broad beans?|kidney beans?|black beans?|hummus)\b/i,
  fish: dietWordRegex(FISH.filter((f) => !["worcestershire", "fish sauce", "oyster sauce", "dashi", "bonito"].includes(f))),
  veg: /\b(?:tomato\w*|eggplants?|aubergines?|zucchini|courgettes?|spinach|kale|peppers?|artichokes?|olives?|onions?|cucumbers?|broccoli|cauliflower|chard|fennel|leeks?|carrots?|squash|mushrooms?)\b/gi,
  herb: /\b(?:parsley|oregano|basil|thyme|rosemary|mint|dill|cumin|za'?atar|sumac|coriander)\b/i,
  grain: /\b(?:bulgur|farro|freekeh|quinoa|couscous|brown rice|whole ?wheat|barley|pita)\b/i,
  nut: /\b(?:almonds?|walnuts?|pine nuts?|pistachios?|tahini|sesame)\b/i,
  citrus: /\b(?:lemons?|lemon juice|limes?)\b/i,
  garlic: /\bgarlic\b/i
};
const MED_MINUS = /\b(?:beef|pork|lamb|veal|steak|mutton|bacon|ham|sausages?|salami|pepperoni|prosciutto|pancetta|chorizo|cream|double cream|heavy cream|butter|lard|sugar|breadcrumbs?|panko|ketchup|mayonnaise|condensed milk|syrup|chocolate|cheddar|mozzarella|velveeta|processed cheese|deep[- ]fry|frying oil|vegetable oil|canola oil)\b/i;

function mediterraneanScore(ingredients, meal) {
  const text = (ingredients || []).join(" | ");
  if (meal === "breakfast" || !MED_PLUS.oil.test(text) || MED_MINUS.test(text)) return 0;
  const vegCount = new Set((text.match(MED_PLUS.veg) || []).map((v) => v.toLowerCase().replace(/e?s$/, ""))).size;
  let score = 1;
  if (MED_PLUS.legume.test(text)) score += 2;
  if (MED_PLUS.fish.test(text)) score += 2;
  score += Math.min(vegCount, 3);
  if (MED_PLUS.herb.test(text)) score += 1;
  if (MED_PLUS.grain.test(text)) score += 1;
  if (MED_PLUS.nut.test(text)) score += 1;
  if (MED_PLUS.citrus.test(text)) score += 1;
  if (MED_PLUS.garlic.test(text)) score += 1;
  return score;
}
