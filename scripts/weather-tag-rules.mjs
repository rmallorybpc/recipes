// Weather tag rules: decide if a recipe suits cold days ("hot-dish") or hot days
// ("warm-weather"). Used by scripts/generate-recipe-tags.mjs. A recipe gets one
// of the two at most. Desserts get neither.

const DESSERT_CATEGORY = /original category: dessert/i;
const SWEET = /\b(cookies?|brownies?|cakes?|muffins?|cinnamon rolls?)\b/i;

// Dishes that are cool or light even when another word suggests heat.
const COOL = /\b(gazpacho|ajo blanco|cacik|hummus|chilled|salads?|nicoise|slaw|sushi|summer|caprese pasta|tzatziki|spiralized rolls|spring rolls?|rice paper|sandwich(es)?|wraps?|pitas|tacos?|burgers?|cheeseburgers|big mac|parfait|dip|pickle|ceviche|poke)\b|b.nh m.|sm.rrebr.d/i;
const GRILL = /\b(kebabs?|kabobs?|souvlaki|skewers?|asado|barbecued?|bbq|grilled|satay|cevapi|chorip.n|jerk|tandoori|shawarma)\b/i;
const HOT_EXCEPTION = /\b(soup|bread|grilled cheese|mac|rice paper dumplings|lasagna|braised?|pork buns|warm|roast)\b/i;

const HOT_TITLE = /\b(soups?|stews?|chowder|bisque|broth|ramen|pho|laksa|goulash|gumbo|hot ?pot|casserole|cassoulet|tagine|tajine|bors?ch|borscht|bortsch|chorba|sancocho|ribollita|congee|porridge|dal|bourguignon|stroganoff|ragu|braised|short ribs|osso buco|coq au vin|pot roast|shanks?|lasagn[ae]|moussaka|cannelloni|gratin|mac n cheese|meatloaf|wellington|toad in the hole|tourti.re|tom kha|corba|corned beef and cabbage|sunday roast|stamppot|colcannon|parmentier|meatloaves|pate chinois|curry goat|cabbage roll|rendang|caldereta|locro|lapskaus|oxtail|massaman|(meat|pot|cottage|shepherd'?s|shepherds|cumberland|fish|beef|lamb|chicken|steak|scotch|leek|kidney|oyster|mustard|potato) pies?)\b|\bchill?i$|\bchill?i with (squash|beans)\b/i;

// An hour or more in the oven or on the stove.
const HOUR = "(?:\\d+(?:[.,]\\d+)?|[\\u00bc-\\u00be]|one|two|three|four|five|six|an|half)[\\w\\s\\u00bc-\\u00be/.\\u2013-]{0,14}(?:hours?|hrs?)\\b";
const LONG_COOK = new RegExp(`\\b(bake|roast|oven|simmer|braise|stew|cook|boil)\\w*\\b[^.\\n]{0,70}?\\b${HOUR}`, "i");
const NOT_COOKING = /\b(marinat|chill|refrigerat|fridge|soak|rest|rise|prove|proof|overnight|freez|stand|half an hour|store|keep)/i;

function longCook(body) {
  return body.split(/\n|\.\s/).some((line) => LONG_COOK.test(line) && !NOT_COOKING.test(line));
}

export function weatherTagsFor(title, body) {
  if (DESSERT_CATEGORY.test(body) || SWEET.test(title)) return [];
  if ((GRILL.test(title) || COOL.test(title)) && !HOT_EXCEPTION.test(title)) {
    return /crock ?pot/i.test(title) ? [] : ["warm-weather"];
  }
  if (HOT_TITLE.test(title) || /slow[- ]cook|crock[- ]?pot/i.test(title + " " + body) || longCook(body)) return ["hot-dish"];
  return [];
}
