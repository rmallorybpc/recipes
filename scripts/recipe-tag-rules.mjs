// Recipe tag rules: decide cooking-method and occasion tags from a recipe's title
// and full text. Used by scripts/generate-recipe-tags.mjs.

export const DESSERT = /\b(cakes?|cookies?|biscuits?|brownies?|tarts?|tartlets?|pies?|pudding|crumble|cheesecake|muffins?|scones?|pastry|pastries|baklava|kransekake|fudge|toffee|meringue|pavlova|trifle|custard|doughnuts?|donuts?|flapjacks?|shortbread|macarons?|eclairs?|sponge|frosting|icing|chocolate|caramel|candy|jam|mousse|ice cream|sorbet|crepes?|pancakes?|waffles?|strudel|cobbler|bread pudding|dessert|sweet|fool|balls|horns|truffles?|cookies|gingerbread|piernik|[\u00c6\u00e6]bleskiver|rotolo)\b/i;
const NOT_MAIN_METHOD = /\b(soup|curry|stew|chowder|bisque|paella|linguine|risotto|breakfast|cassoulet|moussaka|meatloaf|tortilla|omelet(te)?)\b/i;
const SAVORY_PIE = /\b(pot pie|meat pie|shepherd'?s pie|cottage pie|fish pie|pork pie|steak pie|chicken pie)\b/i;

export const TAG_RULES = {
  "one-pot": (t, b) => !/\b(pies?|fried)\b/i.test(t) && /\bone                           \b|\bsingle (pot|pan)\b|\bsame (pot|pan|dutch oven)\b|dutch oven/i.test(t + " " + b),
  "slow-cooker": (t, b) => /slow[- ]cook|crock[- ]?pot/i.test(t + " " + b),
  "instant-pot": (t, b) => /instant pot|pressure[- ]cook/i.test(t + " " + b),
  "air-fryer": (t, b) => /air[- ]?fr(y|ie)/i.test(t + " " + b),
  "sheet-pan": (t, b) => {
    if ((DESSERT.test(t) && !SAVORY_PIE.test(t)) || NOT_MAIN_METHOD.test(t) || /sloppy joe|smoked meat|\bbread\b/i.test(t)) return false;
    if (/sheet[- ]pan|traybake|tray bake|roasting (tin|tray|pan)/i.test(t + " " + b)) return true;
    return /baking (sheet|tray)/i.test(b) && /\broast(ed|ing)?\b/i.test(b);
  },
  "grilling": (t, b) => {
    if (DESSERT.test(t) || NOT_MAIN_METHOD.test(t) || /grilled (cheese|mac)|crock ?pot|slow[- ]cook|sloppy joe/i.test(t)) return false;
    const text = t + " " + b;
    const indoor = /under (a |the )?(hot |medium |preheated )?grill|grill (pan|setting)|griddle pan/i;
    const outdoor = /barbecue(d|s)?\b(?! sauce)|\bbbq\b(?! sauce)|(light|prepare) (the |a |your )?grill\b|(outdoor|gas|charcoal) grill|grill grates|charcoal|over (the )?coals|grill marks|(on|onto) (the )?skewers|kebabs?/i;
    if (outdoor.test(text)) return true;
    return /\bgrilled\b/i.test(t) && !indoor.test(b);
  },
  "sandwich": (t) => /\b(sandwich(es)?|burgers?|wraps?|pitas?|panini|subs?|hoagies?|sliders?|tacos?|burritos?|quesadillas?|toasties?|gyros?|shawarma|bao|banh mi|po'? ?boys?|sloppy joes?|bagels?|melts?|BLT|club)\b/i.test(t),
  "make-ahead": (t, b) => /make[- ]ahead|made (up to )?(\d+|one|two|three|a) (days?|hours?) ahead|the day before|(marinate|refrigerate|chill)\w* overnight|freezes (well|beautifully)|freezer[- ]friendly|can be frozen|freeze for up to|meal[- ]prep|batch[- ]cook|keeps? (well )?(for|up to) \d+ days/i.test(t + " " + b)
};

export function tagsFor(title, body) {
  return Object.entries(TAG_RULES).filter(([, rule]) => rule(title, body)).map(([tag]) => tag);
}
