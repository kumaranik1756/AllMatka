import fs from 'node:fs/promises';
import path from 'node:path';

const OUT_DIR = path.resolve('src/data/recipes');
const PUBLIC_DIR = path.resolve('public');
const UA = 'AllMatkaRecipeCatalog/1.0 (https://allmatka.example; educational static recipe app)';

// Local high-res flagship photography generated in src/assets/images/
const LOCAL_HERO_IMAGES = {
  'paneer-butter-masala': {
    url: '/src/assets/images/paneer_butter_masala_1798123514201.jpg',
    credit: 'ALL MATKA Studio Collection',
    license: 'Original Editorial Asset',
    isLocal: true,
  },
  'hyderabadi-chicken-dum-biryani': {
    url: '/src/assets/images/hyderabadi_biryani_1798123514240.jpg',
    credit: 'ALL MATKA Studio Collection',
    license: 'Original Editorial Asset',
    isLocal: true,
  },
  'masala-dosa': {
    url: '/src/assets/images/masala_dosa_1798123515204.jpg',
    credit: 'ALL MATKA Studio Collection',
    license: 'Original Editorial Asset',
    isLocal: true,
  },
  'mediterranean-mezze-grain-bowl': {
    url: '/src/assets/images/mediterranean_bowl_1798123514148.jpg',
    credit: 'ALL MATKA Studio Collection',
    license: 'Original Editorial Asset',
    isLocal: true,
  },
  'gulab-jamun': {
    url: '/src/assets/images/gulab_jamun_1798123516526.jpg',
    credit: 'ALL MATKA Studio Collection',
    license: 'Original Editorial Asset',
    isLocal: true,
  },
  'spices-banner': {
    url: '/src/assets/images/spices_banner_1798123516637.jpg',
    credit: 'ALL MATKA Studio Collection',
    license: 'Original Editorial Asset',
    isLocal: true,
  },
};

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

const MEAT_RE =
  /\b(chicken|beef|pork|lamb|mutton|goat|veal|duck|turkey|bacon|ham|prosciutto|sausage|chorizo|salami|pepperoni|pancetta|lard|suet|fish|salmon|tuna|cod|haddock|mackerel|sardine|anchovy|anchovies|trout|tilapia|halibut|snapper|prawns?|shrimp|crab|lobster|mussels?|clams?|oysters?|scallops?|squid|calamari|octopus|seafood|meat|mince|steak|brisket|ribs|venison|rabbit|bologna|mortadella|gelatin|gelatine|fish sauce|oyster sauce|worcestershire|shrimp paste)\b/i;

const EGG_RE = /\b(eggs?|egg yolk|egg white|mayonnaise)\b/i;

const NON_VEG_TITLE_RE =
  /\b(chicken|beef|pork|lamb|mutton|goat|veal|duck|turkey|bacon|ham|sausage|chorizo|fish|salmon|tuna|cod|haddock|mackerel|sardine|prawn|shrimp|crab|lobster|mussel|clam|oyster|scallop|squid|calamari|octopus|steak|brisket|ribs|meatball|burger|keema|kebab|tikka|tandoori|nihari|korma|rogan josh|biryani|pulao|curry|vindaloo|butter chicken|pepperoni|bolognese|carbonara|clam chowder|paella)\b/i;

function isNonVegByTitleOrIngredients(name, rawCategory, ingredients) {
  const cat = (rawCategory || '').toLowerCase();
  if (['beef', 'chicken', 'lamb', 'pork', 'seafood', 'goat'].includes(cat)) return true;
  if (['vegan', 'vegetarian'].includes(cat)) {
    // Still guard against fish/anchovy sauce etc.
    const ingText = ingredients.map((i) => i.name).join(' ');
    if (/\b(chicken|beef|pork|lamb|mutton|fish|salmon|tuna|shrimp|prawn|bacon|ham)\b/i.test(ingText)) {
      return true;
    }
    return false;
  }
  const ingText = ingredients.map((i) => i.name + ' ' + i.raw).join(' ');
  if (MEAT_RE.test(ingText)) return true;
  if (/\b(chicken|beef|pork|lamb|mutton|goat|veal|duck|turkey|bacon|ham|sausage|fish|salmon|tuna|cod|prawn|shrimp|crab|lobster|mussel|clam|oyster|squid|octopus|meat|keema|steak|brisket|ribs|anchovy|sardine)\b/i.test(name)) {
    return true;
  }
  return false;
}

const ALLERGEN_RULES = [
  { name: 'Dairy', re: /\b(milk|butter|ghee|cream|cheese|paneer|yogurt|yoghurt|curd|buttermilk|whey|parmesan|mozzarella|cheddar|ricotta|feta|mascarpone|khoya|mawa|malai|sour cream|crème fraîche)\b/i },
  { name: 'Gluten', re: /\b(wheat|flour|maida|atta|bread|naan|roti|paratha|pasta|spaghetti|noodle|barley|rye|couscous|semolina|sooji|rava|breadcrumbs|pita|tortilla|soy sauce|pastry|biscuit)\b/i },
  { name: 'Eggs', re: EGG_RE },
  { name: 'Tree Nuts', re: /\b(almond|cashew|walnut|pistachio|pecan|hazelnut|macadamia|pine nut|chestnut|brazil nut)\b/i },
  { name: 'Peanuts', re: /\b(peanut|groundnut)\b/i },
  { name: 'Soy', re: /\b(soy|soya|tofu|edamame|tempeh|miso|tamari)\b/i },
  { name: 'Fish', re: /\b(fish|salmon|tuna|cod|haddock|mackerel|sardine|anchovy|anchovies|trout|tilapia|halibut|snapper|fish sauce)\b/i },
  { name: 'Shellfish', re: /\b(prawn|shrimp|crab|lobster|mussel|clam|oyster|scallop|squid|calamari|octopus|oyster sauce)\b/i },
  { name: 'Sesame', re: /\b(sesame|tahini|til)\b/i },
  { name: 'Mustard', re: /\b(mustard)\b/i },
];

function detectAllergens(ingredients) {
  const text = ingredients.map((i) => `${i.name} ${i.raw}`).join(' | ');
  const found = [];
  for (const rule of ALLERGEN_RULES) {
    if (rule.re.test(text)) found.push(rule.name);
  }
  return found;
}

const UNITS = [
  'tablespoons', 'tablespoon', 'tbsp', 'tbs', 'tb',
  'teaspoons', 'teaspoon', 'tsp', 'ts',
  'cups', 'cup',
  'grams', 'gram', 'g',
  'kilograms', 'kilogram', 'kg',
  'milliliters', 'millilitres', 'milliliter', 'millilitre', 'ml',
  'liters', 'litres', 'liter', 'litre', 'l',
  'ounces', 'ounce', 'oz',
  'pounds', 'pound', 'lbs', 'lb',
  'pinches', 'pinch',
  'cloves', 'clove',
  'slices', 'slice',
  'pieces', 'piece', 'pcs',
  'sprigs', 'sprig',
  'bunches', 'bunch',
  'cans', 'can', 'tins', 'tin',
  'packets', 'packet',
  'stalks', 'stalk',
  'leaves', 'leaf',
  'handfuls', 'handful',
  'dashes', 'dash',
  'drops', 'drop',
  'inches', 'inch',
  'large', 'medium', 'small',
];

const UNIT_RE = new RegExp(`^(${UNITS.join('|')})\\.?\\s+`, 'i');

function parseMeasure(rawMeasure) {
  const m = String(rawMeasure || '').trim().replace(/\s+/g, ' ');
  if (!m) return { quantity: 'To taste', unit: '' };
  if (/^(to taste|as needed|garnish|for garnish|optional|pinch|dash|some)$/i.test(m)) {
    return { quantity: m.charAt(0).toUpperCase() + m.slice(1).toLowerCase(), unit: '' };
  }
  const fracMatch = m.match(/^([0-9]+(?:\s+[0-9]+\/[0-9]+|\/[0-9]+|\.[0-9]+)?(?:\s*[-–to]+\s*[0-9]+(?:\/[0-9]+|\.[0-9]+)?)?)\s*(.*)$/i);
  if (fracMatch) {
    const qty = fracMatch[1].trim();
    const rest = fracMatch[2].trim();
    const normalizedQty = qty
      .replace(/1\/2/g, '½')
      .replace(/1\/4/g, '¼')
      .replace(/3\/4/g, '¾')
      .replace(/1\/3/g, '⅓')
      .replace(/2\/3/g, '⅔');
    return { quantity: normalizedQty, unit: rest };
  }
  const unicodeMatch = m.match(/^([½¼¾⅓⅔⅛⅜⅝⅞]+)\s*(.*)$/);
  if (unicodeMatch) {
    return { quantity: unicodeMatch[1], unit: unicodeMatch[2].trim() };
  }
  return { quantity: m, unit: '' };
}

function parseRawIngredientLine(line) {
  const clean = String(line || '')
    .replace(/^\*+\s*/, '')
    .replace(/\[\[(?:[^\]|]+\|)?([^\]]+)\]\]/g, '$1')
    .replace(/\{\{[^}]+\}\}/g, '')
    .replace(/'''?/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean || clean.length < 2) return null;

  const qtyMatch = clean.match(/^([0-9½¼¾⅓⅔⅛⅜⅝⅞]+(?:\s+[0-9½¼¾⅓⅔]+\/?[0-9]*|\/[0-9]+|\.[0-9]+)?(?:\s*[-–]\s*[0-9]+(?:\/[0-9]+|\.[0-9]+)?)?)\s*(.*)$/);
  if (qtyMatch) {
    const quantity = qtyMatch[1].trim();
    let remainder = qtyMatch[2].trim();
    const uMatch = remainder.match(UNIT_RE);
    let unit = '';
    if (uMatch) {
      unit = uMatch[1].trim();
      remainder = remainder.slice(uMatch[0].length).replace(/^of\s+/i, '').trim();
    }
    return {
      name: remainder || clean,
      quantity,
      unit,
      raw: clean,
    };
  }
  return { name: clean, quantity: '', unit: '', raw: clean };
}

function normalizeCuisine(rawArea, rawCountry, title) {
  const map = {
    india: 'Indian',
    indian: 'Indian',
    france: 'French',
    french: 'French',
    italy: 'Italian',
    italian: 'Italian',
    china: 'Chinese',
    chinese: 'Chinese',
    japan: 'Japanese',
    japanese: 'Japanese',
    thailand: 'Thai',
    thai: 'Thai',
    mexico: 'Mexican',
    mexican: 'Mexican',
    spain: 'Spanish',
    spanish: 'Spanish',
    greece: 'Greek',
    greek: 'Greek',
    turkey: 'Turkish',
    turkish: 'Turkish',
    morocco: 'Moroccan',
    moroccan: 'Moroccan',
    egypt: 'Egyptian',
    egyptian: 'Egyptian',
    'united states': 'American',
    american: 'American',
    usa: 'American',
    'united kingdom': 'British',
    british: 'British',
    uk: 'British',
    canada: 'Canadian',
    canadian: 'Canadian',
    ireland: 'Irish',
    irish: 'Irish',
    jamaica: 'Jamaican',
    jamaican: 'Jamaican',
    malaysia: 'Malaysian',
    malaysian: 'Malaysian',
    vietnam: 'Vietnamese',
    vietnamese: 'Vietnamese',
    philippines: 'Filipino',
    filipino: 'Filipino',
    portugal: 'Portuguese',
    portuguese: 'Portuguese',
    russia: 'Russian',
    russian: 'Russian',
    ukraine: 'Ukrainian',
    ukrainian: 'Ukrainian',
    poland: 'Polish',
    polish: 'Polish',
    croatia: 'Croatian',
    croatian: 'Croatian',
    netherlands: 'Dutch',
    dutch: 'Dutch',
    tunisia: 'Tunisian',
    tunisian: 'Tunisian',
    algeria: 'Algerian',
    algerian: 'Algerian',
    kenya: 'Kenyan',
    kenyan: 'Kenyan',
    syria: 'Syrian',
    syrian: 'Syrian',
    'saudi arabia': 'Saudi Arabian',
    'saudi arabian': 'Saudi Arabian',
    australia: 'Australian',
    australian: 'Australian',
    argentina: 'Argentine',
    argentine: 'Argentine',
    uruguay: 'Uruguayan',
    uruguayan: 'Uruguayan',
    venezuela: 'Venezuelan',
    venezuelan: 'Venezuelan',
    slovakia: 'Slovak',
    slovak: 'Slovak',
    norway: 'Norwegian',
    norwegian: 'Norwegian',
    korea: 'Korean',
    korean: 'Korean',
    germany: 'German',
    german: 'German',
    lebanon: 'Lebanese',
    lebanese: 'Lebanese',
    brazil: 'Brazilian',
    brazilian: 'Brazilian',
    indonesia: 'Indonesian',
    indonesian: 'Indonesian',
    pakistan: 'South Asian',
    pakistani: 'South Asian',
    bangladesh: 'South Asian',
    nepal: 'South Asian',
    sri: 'South Asian',
  };

  const candidates = [rawArea, rawCountry].filter(Boolean).map((s) => String(s).trim().toLowerCase());
  for (const c of candidates) {
    if (map[c]) return map[c];
    if (c && c !== 'unknown') return c.replace(/\b\w/g, (l) => l.toUpperCase());
  }
  const t = String(title || '').toLowerCase();
  if (/\b(paneer|masala|dal|daal|biryani|dosa|idli|sambar|paratha|naan|roti|chana|rajma|aloo|palak|tikka|tandoori|samosa|pakora|kheer|halwa|ladoo|laddu|barfi|gulab jamun|rasmalai|chutney|raita|bhaji|pulao|upma|poha|vada|khichdi|kofta|korma|vindaloo|rogan josh|kadai|handi|tadka)\b/.test(t)) {
    return 'Indian';
  }
  return 'International';
}

function mapCategory(rawCategory, title, instructions) {
  const c = String(rawCategory || '').toLowerCase();
  const t = String(title || '').toLowerCase();
  if (c.includes('dessert') || /\b(cake|pie|tart|cookie|biscuit|brownie|pudding|mousse|custard|ice cream|cheesecake|crumble|trifle|fudge|kheer|halwa|gulab jamun|rasmalai|ladoo|laddu|barfi|jalebi|payasam|tiramisu|baklava|churro|flan|sweet|pancake|waffle|crepe|muffin|cupcake|donut|doughnut)\b/.test(t)) {
    if (c.includes('breakfast') || /\b(pancake|waffle|crepe|muffin|porridge|omelette|toast|granola|oat)\b/.test(t)) {
      return 'Breakfast';
    }
    return 'Desserts';
  }
  if (c.includes('breakfast') || /\b(breakfast|omelette|frittata|shakshuka|porridge|oatmeal|poha|upma|dosa|idli|paratha|uttapam|granola|french toast|scrambled|poached egg|benedict|bagel)\b/.test(t)) {
    return 'Breakfast';
  }
  if (c.includes('starter') || c.includes('side') || /\b(samosa|pakora|bhaji|fritter|chaat|dip|hummus|bruschetta|crostini|spring roll|dumpling|bite|chip|crisp|puff|tostada|guacamole|salsa|chutney|raita|snack|popcorn|nachos|wing|skewer|tikki)\b/.test(t)) {
    return 'Snacks';
  }
  if (/\b(salad|sandwich|wrap|bowl|soup|noodle|fried rice|burrito|taco|pita|panini|roll|lunch|bento|dal|rajma|chana|khichdi|thali)\b/.test(t)) {
    return 'Lunch';
  }
  if (c.includes('pasta') || c.includes('beef') || c.includes('chicken') || c.includes('lamb') || c.includes('pork') || c.includes('seafood') || c.includes('goat')) {
    return 'Dinner';
  }
  const len = (instructions || '').length;
  return len > 900 ? 'Dinner' : 'Lunch';
}

function estimateTimesFromSteps(steps, category) {
  const stepText = steps.join(' ');
  let minutesFromText = 0;
  const matches = [...stepText.matchAll(/(\d+)\s*(hours?|hrs?|minutes?|mins?)/gi)];
  for (const m of matches.slice(0, 6)) {
    const val = parseInt(m[1], 10);
    if (/hour|hr/i.test(m[2])) minutesFromText += Math.min(val, 4) * 60;
    else minutesFromText += Math.min(val, 120);
  }
  if (minutesFromText > 0 && minutesFromText <= 240) {
    const prep = Math.max(10, Math.min(30, Math.round(minutesFromText * 0.25 / 5) * 5));
    const cook = Math.max(5, Math.min(180, Math.round(minutesFromText * 0.75 / 5) * 5));
    return { prepMinutes: prep, cookMinutes: cook, totalMinutes: prep + cook };
  }
  if (category === 'Snacks') return { prepMinutes: 15, cookMinutes: 20, totalMinutes: 35 };
  if (category === 'Breakfast') return { prepMinutes: 10, cookMinutes: 15, totalMinutes: 25 };
  if (category === 'Desserts') return { prepMinutes: 20, cookMinutes: 30, totalMinutes: 50 };
  if (category === 'Lunch') return { prepMinutes: 15, cookMinutes: 25, totalMinutes: 40 };
  return { prepMinutes: 20, cookMinutes: 35, totalMinutes: 55 };
}

function splitInstructions(raw) {
  const text = String(raw || '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .trim();
  if (!text) return [];

  let parts = text
    .split(/\n+/)
    .map((line) => line.replace(/^\s*(?:step\s*\d+[:.)\-]?\s*|\d+[.)]\s+|[-*•]\s*)/i, '').trim())
    .filter((line) => line.length >= 12);

  if (parts.length === 1 && parts[0].length > 180) {
    parts = parts[0]
      .split(/(?<=[.!?])\s+(?=[A-Z])/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 15);
  }
  // Merge very short lines into reasonable steps
  const merged = [];
  for (const p of parts) {
    if (merged.length > 0 && p.length < 28 && !p.endsWith(':')) {
      merged[merged.length - 1] += ' ' + p;
    } else {
      merged.push(p);
    }
  }
  return merged.slice(0, 20);
}

function buildDescription(name, cuisine, category, isVeg, ingredients) {
  const keyIngs = ingredients
    .map((i) => i.name.replace(/\(.*?\)/g, '').trim())
    .filter((s) => s.length > 2 && s.length < 28 && !/^(salt|water|oil|pepper|sugar|ice)$/i.test(s))
    .slice(0, 3);
  const ingPhrase =
    keyIngs.length >= 2
      ? `featuring ${keyIngs.slice(0, -1).join(', ')} and ${keyIngs[keyIngs.length - 1]}`
      : keyIngs.length === 1
      ? `made with ${keyIngs[0]}`
      : 'crafted with classic pantry aromatics';
  const dietLabel = isVeg ? 'vegetarian' : 'savory';
  const cuisineLabel = cuisine === 'International' ? 'global' : cuisine;
  return `A home-style ${dietLabel} ${cuisineLabel} ${category.toLowerCase()} recipe for ${name}, ${ingPhrase}.`;
}

function estimateDifficulty(ingredientCount, stepCount, totalMinutes) {
  const score = ingredientCount + stepCount * 1.2 + totalMinutes / 20;
  if (score <= 16) return 'Easy';
  if (score <= 26) return 'Medium';
  return 'Advanced';
}

function stripWikiMarkup(s) {
  return String(s || '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<ref[^>]*>[\s\S]*?<\/ref>/gi, '')
    .replace(/<ref[^/]*\/>/gi, '')
    .replace(/\[\[(?:File|Image):[^\]]+\]\]/gi, '')
    .replace(/\[\[[^\]|]+\|([^\]]+)\]\]/g, '$1')
    .replace(/\[\[([^\]]+)\]\]/g, '$1')
    .replace(/\{\{[^{}]*\}\}/g, '')
    .replace(/\{\{[^{}]*\}\}/g, '')
    .replace(/'''?/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseMinutesString(raw) {
  if (!raw) return null;
  const s = String(raw).toLowerCase();
  let total = 0;
  const h = s.match(/(\d+(?:\.\d+)?)\s*(?:hour|hr|h)/);
  const m = s.match(/(\d+)\s*(?:minute|min|m\b)/);
  if (h) total += Math.round(parseFloat(h[1]) * 60);
  if (m) total += parseInt(m[1], 10);
  if (!h && !m) {
    const n = s.match(/(\d+)/);
    if (n) total = parseInt(n[1], 10);
  }
  return total > 0 && total <= 480 ? total : null;
}

function parseServingsString(raw) {
  if (!raw) return 4;
  const m = String(raw).match(/(\d+)/);
  if (!m) return 4;
  const n = parseInt(m[1], 10);
  return n >= 1 && n <= 24 ? n : 4;
}

// Curated signature recipes to anchor ALL MATKA's core Indian & featured dishes with exact verified local photography
const SIGNATURE_RECIPES = [
  {
    id: 'matka-paneer-butter-masala',
    slug: 'paneer-butter-masala',
    name: 'Paneer Butter Masala',
    description:
      'Golden cubes of fresh paneer gently simmered in a silky, spiced tomato-cashew gravy finished with butter, toasted kasuri methi, and a swirl of cream.',
    cuisine: 'Indian',
    isIndian: true,
    category: 'Dinner',
    diet: 'vegetarian',
    prepMinutes: 15,
    cookMinutes: 30,
    totalMinutes: 45,
    servings: 4,
    difficulty: 'Medium',
    featured: true,
    popular: true,
    recentlyAdded: true,
    ingredients: [
      { name: 'Paneer, cubed', quantity: '300', unit: 'g', raw: '300 g paneer, cubed' },
      { name: 'Ripe tomatoes, roughly chopped', quantity: '4', unit: 'medium', raw: '4 medium ripe tomatoes, roughly chopped' },
      { name: 'Yellow onion, sliced', quantity: '1', unit: 'large', raw: '1 large yellow onion, sliced' },
      { name: 'Raw cashews', quantity: '¼', unit: 'cup', raw: '¼ cup raw cashews' },
      { name: 'Unsalted butter', quantity: '3', unit: 'tbsp', raw: '3 tbsp unsalted butter' },
      { name: 'Neutral cooking oil', quantity: '1', unit: 'tbsp', raw: '1 tbsp neutral cooking oil' },
      { name: 'Ginger-garlic paste', quantity: '1½', unit: 'tbsp', raw: '1½ tbsp ginger-garlic paste' },
      { name: 'Kashmiri red chili powder', quantity: '1½', unit: 'tsp', raw: '1½ tsp Kashmiri red chili powder' },
      { name: 'Turmeric powder', quantity: '¼', unit: 'tsp', raw: '¼ tsp turmeric powder' },
      { name: 'Coriander powder', quantity: '1', unit: 'tsp', raw: '1 tsp coriander powder' },
      { name: 'Garam masala', quantity: '¾', unit: 'tsp', raw: '¾ tsp garam masala' },
      { name: 'Green cardamom pods', quantity: '3', unit: 'whole', raw: '3 green cardamom pods' },
      { name: 'Bay leaf', quantity: '1', unit: 'whole', raw: '1 bay leaf' },
      { name: 'Kasuri methi (dried fenugreek leaves)', quantity: '1', unit: 'tbsp', raw: '1 tbsp kasuri methi' },
      { name: 'Heavy cream', quantity: '3', unit: 'tbsp', raw: '3 tbsp heavy cream' },
      { name: 'Honey or sugar', quantity: '1', unit: 'tsp', raw: '1 tsp honey or sugar' },
      { name: 'Salt', quantity: 'To taste', unit: '', raw: 'Salt to taste' },
      { name: 'Fresh cilantro, chopped', quantity: '2', unit: 'tbsp', raw: '2 tbsp fresh cilantro, chopped' },
    ],
    instructions: [
      'Heat 1 tablespoon butter and 1 tablespoon oil in a heavy pan over medium heat. Add bay leaf and green cardamom pods until fragrant.',
      'Add sliced onions and cook for 5 minutes until softened and translucent. Stir in ginger-garlic paste and sauté for 1 minute.',
      'Add chopped tomatoes, raw cashews, salt, and half a cup of water. Cover and simmer for 12–15 minutes until the tomatoes break down completely and cashews soften.',
      'Turn off the heat, discard the bay leaf, and let the mixture cool slightly. Blend into a very smooth puree, passing it through a fine mesh sieve if you want an extra velvety texture.',
      'Melt the remaining 2 tablespoons butter in the same pan over low heat. Stir in Kashmiri red chili powder, turmeric, and coriander powder for 20 seconds so the oil turns bright red without burning.',
      'Pour in the strained tomato-cashew puree and simmer gently on medium-low heat for 8–10 minutes until thickened and glossy.',
      'Add the paneer cubes, garam masala, and honey or sugar. Crush the kasuri methi between your palms and sprinkle it into the gravy.',
      'Simmer for 3–4 minutes more until the paneer softens and absorbs the spices. Swirl in the cream, garnish with chopped cilantro, and serve hot with garlic naan or jeera rice.',
    ],
    image: {
      url: LOCAL_HERO_IMAGES['paneer-butter-masala'].url,
      alt: 'Paneer Butter Masala served in a terracotta clay matka with charred garlic naan',
      credit: LOCAL_HERO_IMAGES['paneer-butter-masala'].credit,
      license: LOCAL_HERO_IMAGES['paneer-butter-masala'].license,
      isLocal: true,
    },
    source: {
      name: 'ALL MATKA Original Test Kitchen',
      url: 'https://allmatka.app/recipes/paneer-butter-masala',
      license: 'Original Content (ALL MATKA)',
      attribution: 'Original recipe written for ALL MATKA.',
    },
    nutrition: null,
  },
  {
    id: 'matka-hyderabadi-chicken-dum-biryani',
    slug: 'hyderabadi-chicken-dum-biryani',
    name: 'Hyderabadi Chicken Dum Biryani',
    description:
      'Fragrant long-grain basmati rice layered with yogurt-marinated spiced chicken, caramelized onions, saffron milk, and fresh mint slow-cooked under gentle steam.',
    cuisine: 'Indian',
    isIndian: true,
    category: 'Dinner',
    diet: 'non-vegetarian',
    prepMinutes: 30,
    cookMinutes: 50,
    totalMinutes: 80,
    servings: 6,
    difficulty: 'Advanced',
    featured: true,
    popular: true,
    recentlyAdded: true,
    ingredients: [
      { name: 'Bone-in chicken pieces', quantity: '750', unit: 'g', raw: '750 g bone-in chicken pieces' },
      { name: 'Aged basmati rice, soaked 30 min', quantity: '2', unit: 'cups', raw: '2 cups aged basmati rice, soaked 30 min' },
      { name: 'Plain thick yogurt', quantity: '¾', unit: 'cup', raw: '¾ cup plain thick yogurt' },
      { name: 'Onions, thinly sliced and fried crisp', quantity: '3', unit: 'large', raw: '3 large onions, thinly sliced and fried crisp' },
      { name: 'Ginger-garlic paste', quantity: '2', unit: 'tbsp', raw: '2 tbsp ginger-garlic paste' },
      { name: 'Red chili powder', quantity: '1½', unit: 'tsp', raw: '1½ tsp red chili powder' },
      { name: 'Turmeric powder', quantity: '½', unit: 'tsp', raw: '½ tsp turmeric powder' },
      { name: 'Garam masala', quantity: '1½', unit: 'tsp', raw: '1½ tsp garam masala' },
      { name: 'Fresh mint leaves, chopped', quantity: '½', unit: 'cup', raw: '½ cup fresh mint leaves, chopped' },
      { name: 'Fresh cilantro, chopped', quantity: '½', unit: 'cup', raw: '½ cup fresh cilantro, chopped' },
      { name: 'Green chilies, slit', quantity: '3', unit: 'whole', raw: '3 green chilies, slit' },
      { name: 'Lemon juice', quantity: '2', unit: 'tbsp', raw: '2 tbsp lemon juice' },
      { name: 'Saffron strands soaked in ¼ cup warm milk', quantity: '1', unit: 'pinch', raw: '1 pinch saffron soaked in ¼ cup warm milk' },
      { name: 'Ghee', quantity: '3', unit: 'tbsp', raw: '3 tbsp ghee' },
      { name: 'Whole spices (bay leaf, star anise, cloves, cardamom, cinnamon)', quantity: '1', unit: 'set', raw: 'Whole spices: bay leaf, star anise, 4 cloves, 4 cardamom, 1 cinnamon stick' },
      { name: 'Salt', quantity: 'To taste', unit: '', raw: 'Salt to taste' },
    ],
    instructions: [
      'Combine chicken in a bowl with yogurt, ginger-garlic paste, red chili powder, turmeric, garam masala, half the fried onions, half the mint and cilantro, green chilies, lemon juice, 1 tablespoon ghee, and salt. Marinate for at least 1 hour.',
      'Bring a large pot of generously salted water to a boil with the whole spices. Add soaked and drained basmati rice and cook until 70% tender (about 5–6 minutes). Drain immediately.',
      'Transfer the marinated chicken into a heavy-bottomed handi or matka pot and spread in an even layer.',
      'Layer the parboiled rice directly over the chicken. Scatter the remaining fried onions, mint, and cilantro on top.',
      'Drizzle the saffron milk and remaining 2 tablespoons ghee evenly across the rice.',
      'Seal the pot tightly with a lid (or foil beneath a heavy lid) to trap steam. Cook over medium-high heat for 5 minutes, then reduce to the lowest possible heat and steam (dum) for 35–40 minutes.',
      'Turn off the heat and let the biryani rest undisturbed for 10 minutes before unsealing. Gently fluff from the sides with a wide spoon and serve with cucumber raita.',
    ],
    image: {
      url: LOCAL_HERO_IMAGES['hyderabadi-chicken-dum-biryani'].url,
      alt: 'Hyderabadi Chicken Dum Biryani in a dark earthen clay pot with raita',
      credit: LOCAL_HERO_IMAGES['hyderabadi-chicken-dum-biryani'].credit,
      license: LOCAL_HERO_IMAGES['hyderabadi-chicken-dum-biryani'].license,
      isLocal: true,
    },
    source: {
      name: 'ALL MATKA Original Test Kitchen',
      url: 'https://allmatka.app/recipes/hyderabadi-chicken-dum-biryani',
      license: 'Original Content (ALL MATKA)',
      attribution: 'Original recipe written for ALL MATKA.',
    },
    nutrition: null,
  },
  {
    id: 'matka-masala-dosa',
    slug: 'masala-dosa',
    name: 'Masala Dosa',
    description:
      'Crisp fermented rice-and-lentil crepe folded around a warmly spiced turmeric potato filling, best served hot with fresh coconut chutney and sambar.',
    cuisine: 'Indian',
    isIndian: true,
    category: 'Breakfast',
    diet: 'vegetarian',
    prepMinutes: 25,
    cookMinutes: 25,
    totalMinutes: 50,
    servings: 4,
    difficulty: 'Medium',
    featured: true,
    popular: true,
    recentlyAdded: true,
    ingredients: [
      { name: 'Fermented dosa batter', quantity: '3', unit: 'cups', raw: '3 cups fermented dosa batter' },
      { name: 'Boiled potatoes, peeled and lightly mashed', quantity: '4', unit: 'medium', raw: '4 medium boiled potatoes, lightly mashed' },
      { name: 'Onion, thinly sliced', quantity: '1', unit: 'large', raw: '1 large onion, thinly sliced' },
      { name: 'Mustard seeds', quantity: '1', unit: 'tsp', raw: '1 tsp mustard seeds' },
      { name: 'Chana dal (split Bengal gram)', quantity: '1', unit: 'tbsp', raw: '1 tbsp chana dal' },
      { name: 'Curry leaves', quantity: '10', unit: 'leaves', raw: '10 fresh curry leaves' },
      { name: 'Green chilies, finely chopped', quantity: '2', unit: 'whole', raw: '2 green chilies, finely chopped' },
      { name: 'Fresh ginger, grated', quantity: '1', unit: 'tsp', raw: '1 tsp fresh ginger, grated' },
      { name: 'Turmeric powder', quantity: '½', unit: 'tsp', raw: '½ tsp turmeric powder' },
      { name: 'Cooking oil or ghee', quantity: '3', unit: 'tbsp', raw: '3 tbsp cooking oil or ghee' },
      { name: 'Fresh cilantro, chopped', quantity: '2', unit: 'tbsp', raw: '2 tbsp fresh cilantro, chopped' },
      { name: 'Salt', quantity: 'To taste', unit: '', raw: 'Salt to taste' },
    ],
    instructions: [
      'For the potato masala, heat 1 tablespoon oil in a skillet. Add mustard seeds and let them splutter, then add chana dal and sauté until light golden.',
      'Stir in curry leaves, green chilies, grated ginger, and sliced onions. Sauté until the onions turn soft and translucent.',
      'Add turmeric powder and salt, then fold in the boiled mashed potatoes with 2–3 tablespoons of water so the filling stays moist. Simmer for 3 minutes and finish with chopped cilantro.',
      'Heat a cast-iron tawa or nonstick griddle over medium-high heat. Lightly grease and wipe with a damp cloth to bring it to an even temperature.',
      'Pour a ladleful of dosa batter into the center and quickly spiral it outward with the back of the ladle into a thin, round crepe.',
      'Drizzle a teaspoon of oil or ghee around the edges and cook until the underside turns crisp and golden brown.',
      'Spoon a portion of warm potato masala down the center, fold the dosa into a crisp roll, and serve immediately with coconut chutney and sambar.',
    ],
    image: {
      url: LOCAL_HERO_IMAGES['masala-dosa'].url,
      alt: 'Crisp golden South Indian Masala Dosa on banana leaf with chutneys and sambar',
      credit: LOCAL_HERO_IMAGES['masala-dosa'].credit,
      license: LOCAL_HERO_IMAGES['masala-dosa'].license,
      isLocal: true,
    },
    source: {
      name: 'ALL MATKA Original Test Kitchen',
      url: 'https://allmatka.app/recipes/masala-dosa',
      license: 'Original Content (ALL MATKA)',
      attribution: 'Original recipe written for ALL MATKA.',
    },
    nutrition: null,
  },
  {
    id: 'matka-mediterranean-mezze-grain-bowl',
    slug: 'mediterranean-mezze-grain-bowl',
    name: 'Mediterranean Mezze Grain Bowl',
    description:
      'A bright vegetarian grain bowl layered with creamy hummus, roasted spiced chickpeas, charred eggplant, heirloom tomatoes, cucumber, olives, and lemon-herb dressing.',
    cuisine: 'Mediterranean',
    isIndian: false,
    category: 'Lunch',
    diet: 'vegetarian',
    prepMinutes: 20,
    cookMinutes: 25,
    totalMinutes: 45,
    servings: 4,
    difficulty: 'Easy',
    featured: true,
    popular: true,
    recentlyAdded: true,
    ingredients: [
      { name: 'Cooked farro or brown rice', quantity: '2', unit: 'cups', raw: '2 cups cooked farro or brown rice' },
      { name: 'Chickpeas, drained and patted dry', quantity: '1½', unit: 'cups', raw: '1½ cups cooked chickpeas, drained' },
      { name: 'Eggplant, diced', quantity: '1', unit: 'medium', raw: '1 medium eggplant, diced' },
      { name: 'Classic hummus', quantity: '¾', unit: 'cup', raw: '¾ cup classic hummus' },
      { name: 'Cherry tomatoes, halved', quantity: '1', unit: 'cup', raw: '1 cup cherry tomatoes, halved' },
      { name: 'Cucumber, diced', quantity: '1', unit: 'cup', raw: '1 cup cucumber, diced' },
      { name: 'Kalamata olives, pitted', quantity: '⅓', unit: 'cup', raw: '⅓ cup Kalamata olives, pitted' },
      { name: 'Feta cheese, crumbled', quantity: '½', unit: 'cup', raw: '½ cup feta cheese, crumbled' },
      { name: 'Extra-virgin olive oil', quantity: '4', unit: 'tbsp', raw: '4 tbsp extra-virgin olive oil' },
      { name: 'Fresh lemon juice', quantity: '2', unit: 'tbsp', raw: '2 tbsp fresh lemon juice' },
      { name: 'Smoked paprika and cumin', quantity: '1', unit: 'tsp', raw: '1 tsp smoked paprika and cumin' },
      { name: 'Warm pita bread, sliced', quantity: '2', unit: 'pieces', raw: '2 warm pita breads, sliced' },
      { name: 'Fresh parsley and mint', quantity: '¼', unit: 'cup', raw: '¼ cup fresh parsley and mint' },
      { name: 'Salt and black pepper', quantity: 'To taste', unit: '', raw: 'Salt and black pepper to taste' },
    ],
    instructions: [
      'Preheat oven to 220°C (425°F). Toss the chickpeas with 1 tablespoon olive oil, smoked paprika, cumin, and salt. Toss diced eggplant with 1 tablespoon olive oil and salt.',
      'Spread chickpeas and eggplant on a baking sheet and roast for 22–25 minutes until the chickpeas are crisp and the eggplant edges are deeply browned.',
      'Whisk together the remaining 2 tablespoons olive oil, lemon juice, chopped herbs, salt, and black pepper to form a bright dressing.',
      'Divide the cooked farro between four bowls. Spoon a generous dollop of hummus into the center of each bowl.',
      'Arrange roasted chickpeas, charred eggplant, halved cherry tomatoes, cucumber, Kalamata olives, and crumbled feta around the hummus.',
      'Drizzle with the lemon-herb dressing and serve with warm pita wedges on the side.',
    ],
    image: {
      url: LOCAL_HERO_IMAGES['mediterranean-mezze-grain-bowl'].url,
      alt: 'Fresh Mediterranean vegetarian mezze grain bowl with hummus and roasted chickpeas',
      credit: LOCAL_HERO_IMAGES['mediterranean-mezze-grain-bowl'].credit,
      license: LOCAL_HERO_IMAGES['mediterranean-mezze-grain-bowl'].license,
      isLocal: true,
    },
    source: {
      name: 'ALL MATKA Original Test Kitchen',
      url: 'https://allmatka.app/recipes/mediterranean-mezze-grain-bowl',
      license: 'Original Content (ALL MATKA)',
      attribution: 'Original recipe written for ALL MATKA.',
    },
    nutrition: null,
  },
  {
    id: 'matka-gulab-jamun',
    slug: 'gulab-jamun',
    name: 'Gulab Jamun',
    description:
      'Tender, golden-fried milk dumplings soaked in warm green cardamom and rosewater sugar syrup, garnished with slivered pistachios and saffron.',
    cuisine: 'Indian',
    isIndian: true,
    category: 'Desserts',
    diet: 'vegetarian',
    prepMinutes: 20,
    cookMinutes: 25,
    totalMinutes: 45,
    servings: 6,
    difficulty: 'Medium',
    featured: true,
    popular: true,
    recentlyAdded: true,
    ingredients: [
      { name: 'Full-fat milk powder', quantity: '1', unit: 'cup', raw: '1 cup full-fat milk powder' },
      { name: 'All-purpose flour (maida)', quantity: '¼', unit: 'cup', raw: '¼ cup all-purpose flour' },
      { name: 'Baking soda', quantity: '¼', unit: 'tsp', raw: '¼ tsp baking soda' },
      { name: 'Ghee, melted', quantity: '2', unit: 'tbsp', raw: '2 tbsp melted ghee' },
      { name: 'Warm whole milk', quantity: '4', unit: 'tbsp', raw: '4 tbsp warm whole milk (plus extra if needed)' },
      { name: 'Granulated sugar', quantity: '1½', unit: 'cups', raw: '1½ cups granulated sugar' },
      { name: 'Water', quantity: '1½', unit: 'cups', raw: '1½ cups water' },
      { name: 'Green cardamom pods, lightly crushed', quantity: '4', unit: 'whole', raw: '4 green cardamom pods, crushed' },
      { name: 'Rose water', quantity: '1', unit: 'tsp', raw: '1 tsp rose water' },
      { name: 'Saffron strands', quantity: '1', unit: 'pinch', raw: '1 pinch saffron strands' },
      { name: 'Pistachios, finely slivered', quantity: '2', unit: 'tbsp', raw: '2 tbsp slivered pistachios' },
      { name: 'Neutral oil or ghee for frying', quantity: '2', unit: 'cups', raw: '2 cups neutral oil or ghee for frying' },
    ],
    instructions: [
      'In a saucepan, combine sugar, water, crushed cardamom pods, and saffron. Bring to a boil and simmer for 8 minutes until slightly sticky (just under one-string consistency). Remove from heat and stir in rose water.',
      'In a mixing bowl, whisk together milk powder, all-purpose flour, and baking soda. Rub in the melted ghee until crumbly.',
      'Gradually add warm milk a tablespoon at a time to form a soft, slightly tacky dough. Do not knead heavily. Cover and rest for 10 minutes.',
      'Lightly grease your palms and divide the dough into 18–20 equal portions. Roll each smoothly into a crack-free ball.',
      'Heat oil or ghee over low heat until gently warm (not hot). Slide in the dough balls in small batches and fry slowly, stirring the oil gently so they turn an even deep golden brown over 6–8 minutes.',
      'Drain briefly and immediately transfer the warm jamuns into the warm (not boiling) syrup. Let soak for at least 1 hour before serving garnished with pistachios.',
    ],
    image: {
      url: LOCAL_HERO_IMAGES['gulab-jamun'].url,
      alt: 'Warm golden Gulab Jamun in cardamom rose syrup topped with pistachios',
      credit: LOCAL_HERO_IMAGES['gulab-jamun'].credit,
      license: LOCAL_HERO_IMAGES['gulab-jamun'].license,
      isLocal: true,
    },
    source: {
      name: 'ALL MATKA Original Test Kitchen',
      url: 'https://allmatka.app/recipes/gulab-jamun',
      license: 'Original Content (ALL MATKA)',
      attribution: 'Original recipe written for ALL MATKA.',
    },
    nutrition: null,
  },
];

async function fetchTheMealDB() {
  console.log('Fetching TheMealDB recipes...');
  const mealsById = new Map();
  const letters = 'abcdefghijklmnopqrstuvwxyz'.split('');

  await Promise.all(
    letters.map(async (ch) => {
      try {
        const res = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?f=${ch}`);
        const data = await res.json();
        if (data.meals) {
          for (const m of data.meals) mealsById.set(m.idMeal, m);
        }
      } catch {}
    })
  );

  // Also cross-check categories to catch any missed entries
  try {
    const catRes = await fetch('https://www.themealdb.com/api/json/v1/1/list.php?c=list');
    const cats = (await catRes.json()).meals.map((x) => x.strCategory);
    const missingIds = new Set();
    await Promise.all(
      cats.map(async (c) => {
        try {
          const d = await (await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?c=${encodeURIComponent(c)}`)).json();
          if (d.meals) {
            for (const m of d.meals) {
              if (!mealsById.has(m.idMeal)) missingIds.add(m.idMeal);
            }
          }
        } catch {}
      })
    );
    await Promise.all(
      [...missingIds].map(async (id) => {
        try {
          const d = await (await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`)).json();
          if (d.meals?.[0]) mealsById.set(id, d.meals[0]);
        } catch {}
      })
    );
  } catch {}

  console.log(`Fetched ${mealsById.size} raw recipes from TheMealDB.`);

  const recipes = [];
  for (const m of mealsById.values()) {
    const name = String(m.strMeal || '').trim();
    if (!name) continue;
    const ingredients = [];
    for (let i = 1; i <= 20; i++) {
      const ing = String(m[`strIngredient${i}`] || '').trim();
      const meas = String(m[`strMeasure${i}`] || '').trim();
      if (!ing || ing === 'null') continue;
      const { quantity, unit } = parseMeasure(meas);
      ingredients.push({
        name: ing,
        quantity,
        unit,
        raw: meas ? `${meas} ${ing}` : ing,
      });
    }
    const steps = splitInstructions(m.strInstructions);
    if (ingredients.length < 2 || steps.length < 1) continue;

    const cuisine = normalizeCuisine(m.strArea, m.strCountry, name);
    const isIndian = cuisine === 'Indian';
    const isNonVeg = isNonVegByTitleOrIngredients(name, m.strCategory, ingredients);
    const diet = isNonVeg ? 'non-vegetarian' : 'vegetarian';
    const category = mapCategory(m.strCategory, name, m.strInstructions);
    const times = estimateTimesFromSteps(steps, category);
    const difficulty = estimateDifficulty(ingredients.length, steps.length, times.totalMinutes);
    const slug = slugify(name);

    recipes.push({
      id: `tmdb-${m.idMeal}`,
      slug,
      name,
      description: buildDescription(name, cuisine, category, !isNonVeg, ingredients),
      cuisine,
      isIndian,
      category,
      diet,
      prepMinutes: times.prepMinutes,
      cookMinutes: times.cookMinutes,
      totalMinutes: times.totalMinutes,
      servings: 4,
      difficulty,
      featured: false,
      popular: false,
      recentlyAdded: false,
      ingredients,
      instructions: steps,
      allergens: detectAllergens(ingredients),
      nutrition: null,
      image: {
        url: m.strMealThumb || '',
        alt: `${name} — ${cuisine} ${category.toLowerCase()} dish`,
        credit: m.strImageSource ? `Source: ${m.strImageSource}` : 'TheMealDB Open Recipe Photo',
        license: m.strCreativeCommonsConfirmed === 'Yes' ? 'Creative Commons Confirmed' : 'TheMealDB Public Recipe Catalog',
      },
      source: {
        name: 'TheMealDB',
        url: m.strSource || `https://www.themealdb.com/meal/${m.idMeal}`,
        license: 'TheMealDB Open API (Non-commercial / Attribution)',
        attribution: m.strSource ? `Adapted from ${m.strSource} via TheMealDB.` : 'Recipe data from TheMealDB public collection.',
      },
    });
  }
  return recipes;
}

async function fetchWikibooksCategoryMembers(categoryTitle, limit = 500) {
  const url = `https://en.wikibooks.org/w/api.php?action=query&list=categorymembers&cmtitle=${encodeURIComponent(
    categoryTitle
  )}&cmlimit=${limit}&cmnamespace=102&format=json`;
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  const data = await res.json();
  return (data.query?.categorymembers || [])
    .map((m) => m.title)
    .filter((t) => t.startsWith('Cookbook:') && !t.includes('Cuisine of') && !t.includes('Recipes') && !t.includes('Table of'));
}

function parseWikibooksRecipe(title, wikitext) {
  if (!wikitext || wikitext.length < 250) return null;
  if (/^#REDIRECT/i.test(wikitext.trim())) return null;

  const cleanName = title.replace(/^Cookbook:/, '').trim();
  if (!cleanName || cleanName.length < 3 || cleanName.length > 72) return null;

  // Parse summary template
  const summaryMatch = wikitext.match(/\{\{recipesummary([^}]+)\}\}/i);
  const summaryBody = summaryMatch ? summaryMatch[1] : '';
  const getParam = (k) => {
    const m = summaryBody.match(new RegExp(`\\|\\s*${k}\\s*=\\s*([^|\\n}]+)`, 'i'));
    return m ? m[1].trim() : '';
  };

  const imgMatch = summaryBody.match(/\[\[(?:File|Image):([^|\]]+)/i) || wikitext.match(/\[\[(?:File|Image):([^|\]]+)/i);
  const imageFile = imgMatch ? imgMatch[1].trim() : null;
  const rawTime = getParam('time');
  const rawServings = getParam('servings');
  const rawCat = getParam('category');

  // Extract Ingredients section
  const ingSec = wikitext.match(/==+\s*Ingredients\s*==+([\s\S]*?)(?=\n==+|$)/i);
  if (!ingSec) return null;
  const ingLines = ingSec[1]
    .split('\n')
    .filter((l) => /^\s*[*#]/.test(l))
    .map((l) => l.replace(/^\s*[*#]+\s*/, ''))
    .map(parseRawIngredientLine)
    .filter((i) => i && i.name.length >= 2 && i.name.length <= 120);

  if (ingLines.length < 2) return null;

  // Extract Procedure / Directions / Method / Preparation
  const procSec = wikitext.match(/==+\s*(?:Procedure|Directions|Method|Preparation|Instructions)\s*==+([\s\S]*?)(?=\n==+|$)/i);
  if (!procSec) return null;
  const procLines = procSec[1]
    .split('\n')
    .filter((l) => /^\s*(?:[*#]|\d+[.)])/.test(l) || l.trim().length >= 35)
    .map((l) => l.replace(/^\s*(?:[*#]+|\d+[.)])\s*/, ''))
    .map(stripWikiMarkup)
    .filter((l) => l.length >= 16 && !l.startsWith('|') && !l.startsWith('{'));

  const steps = procLines.slice(0, 16);
  if (steps.length < 2) return null;

  // Extract lead description if clean
  let description = '';
  const afterRecipe = wikitext.replace(/\{\{[\s\S]*?\}\}/g, '').split(/\n==+/)[0];
  const paragraphs = afterRecipe
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length >= 45 && !l.startsWith('|') && !l.startsWith('{') && !l.startsWith('[[') && !l.startsWith('!'));
  if (paragraphs.length > 0) {
    description = stripWikiMarkup(paragraphs[0]).replace(/^[:;\s]+/, '').slice(0, 220);
    if (description.length > 0 && !description.endsWith('.')) {
      const lastSpace = description.lastIndexOf(' ');
      if (lastSpace > 80) description = description.slice(0, lastSpace) + '.';
    }
  }

  return {
    title,
    name: cleanName,
    description,
    rawCat,
    rawTime,
    rawServings,
    imageFile,
    ingredients: ingLines.slice(0, 22),
    instructions: steps,
  };
}

async function fetchWikibooksBatch(titles, defaultCuisine) {
  const results = [];
  const chunks = [];
  for (let i = 0; i < titles.length; i += 25) {
    chunks.push(titles.slice(i, i + 25));
  }
  const concurrency = 6;
  for (let i = 0; i < chunks.length; i += concurrency) {
    const group = chunks.slice(i, i + concurrency);
    await Promise.all(
      group.map(async (chunk) => {
        try {
          const url = `https://en.wikibooks.org/w/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&titles=${encodeURIComponent(
            chunk.join('|')
          )}&format=json`;
          const res = await fetch(url, { headers: { 'User-Agent': UA } });
          const data = await res.json();
          const pages = Object.values(data.query?.pages || {});
          for (const p of pages) {
            const content = p.revisions?.[0]?.slots?.main?.['*'];
            const parsed = parseWikibooksRecipe(p.title, content);
            if (parsed) results.push({ ...parsed, defaultCuisine });
          }
        } catch {}
      })
    );
  }
  return results;
}

async function resolveCommonsImages(fileNames) {
  const unique = [...new Set(fileNames.filter(Boolean))];
  const map = new Map();
  const chunks = [];
  for (let i = 0; i < unique.length; i += 35) {
    chunks.push(unique.slice(i, i + 35));
  }
  const concurrency = 5;
  for (let i = 0; i < chunks.length; i += concurrency) {
    const group = chunks.slice(i, i + concurrency);
    await Promise.all(
      group.map(async (chunk) => {
        const titles = chunk.map((f) => 'File:' + f.replace(/^File:/i, '').replace(/ /g, '_')).join('|');
        try {
          const url = `https://commons.wikimedia.org/w/api.php?action=query&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=640&titles=${encodeURIComponent(
            titles
          )}&format=json`;
          const res = await fetch(url, { headers: { 'User-Agent': UA } });
          const data = await res.json();
          const pages = Object.values(data.query?.pages || {});
          for (const p of pages) {
            const info = p.imageinfo?.[0];
            if (!info) continue;
            const imgUrl = info.thumburl || info.url;
            if (!imgUrl || /\.svg$/i.test(imgUrl) || /\.tif$/i.test(imgUrl)) continue;
            const meta = info.extmetadata || {};
            const artist = stripWikiMarkup(meta.Artist?.value || '').slice(0, 80) || 'Wikimedia Commons Contributor';
            const license = stripWikiMarkup(meta.LicenseShortName?.value || 'CC BY-SA');
            const key = String(p.title || '').replace(/^File:/i, '').replace(/_/g, ' ').toLowerCase();
            map.set(key, { url: imgUrl, credit: artist, license });
          }
        } catch {}
      })
    );
  }
  return map;
}

async function fetchWikibooksRecipes() {
  console.log('Fetching Wikibooks Cookbook categories...');
  const categories = [
    ['Category:Indian_recipes', 'Indian', 500],
    ['Category:South_Asian_recipes', 'Indian', 200],
    ['Category:Curry_recipes', 'Indian', 200],
    ['Category:Vegetarian_recipes', 'International', 500],
    ['Category:Vegan_recipes', 'International', 500],
    ['Category:Breakfast_recipes', 'International', 300],
    ['Category:Dessert_recipes', 'International', 500],
    ['Category:Snack_recipes', 'International', 300],
    ['Category:Italian_recipes', 'Italian', 300],
    ['Category:Chinese_recipes', 'Chinese', 300],
    ['Category:Mexican_recipes', 'Mexican', 300],
    ['Category:Japanese_recipes', 'Japanese', 250],
    ['Category:Thai_recipes', 'Thai', 200],
    ['Category:French_recipes', 'French', 300],
    ['Category:Mediterranean_recipes', 'Mediterranean', 200],
    ['Category:Middle_Eastern_recipes', 'Middle Eastern', 200],
    ['Category:Soup_recipes', 'International', 350],
    ['Category:Salad_recipes', 'International', 300],
    ['Category:Pasta_recipes', 'Italian', 250],
    ['Category:Rice_recipes', 'International', 250],
    ['Category:Bread_recipes', 'International', 300],
    ['Category:Chicken_recipes', 'International', 350],
    ['Category:Fish_recipes', 'International', 250],
    ['Category:Side_dish_recipes', 'International', 300],
    ['Category:Appetizer_recipes', 'International', 250],
    ['Category:Main_dish_recipes', 'International', 400],
  ];

  const lists = await Promise.all(
    categories.map(async ([cat, cuisine, lim]) => ({
      cuisine,
      titles: await fetchWikibooksCategoryMembers(cat, lim),
    }))
  );

  const titleToCuisine = new Map();
  for (const { cuisine, titles } of lists) {
    for (const t of titles) {
      if (!titleToCuisine.has(t)) titleToCuisine.set(t, cuisine);
    }
  }

  const allTitles = [...titleToCuisine.keys()];
  console.log(`Found ${allTitles.length} unique Wikibooks Cookbook candidate titles.`);

  const rawParsed = await fetchWikibooksBatch(allTitles, 'International');
  console.log(`Parsed ${rawParsed.length} valid Wikibooks recipes.`);

  const imageMap = await resolveCommonsImages(rawParsed.map((r) => r.imageFile));
  console.log(`Resolved ${imageMap.size} licensed Wikimedia Commons photos.`);

  const recipes = [];
  for (const r of rawParsed) {
    const cuisineHint = titleToCuisine.get(r.title) || 'International';
    const cuisine = normalizeCuisine(cuisineHint === 'Indian' ? 'Indian' : '', '', r.name);
    const isIndian = cuisine === 'Indian';
    const isNonVeg = isNonVegByTitleOrIngredients(r.name, r.rawCat, r.ingredients);
    const diet = isNonVeg ? 'non-vegetarian' : 'vegetarian';
    const category = mapCategory(r.rawCat, r.name, r.instructions.join(' '));
    const parsedTime = parseMinutesString(r.rawTime);
    const times = parsedTime
      ? {
          prepMinutes: Math.max(5, Math.round((parsedTime * 0.3) / 5) * 5),
          cookMinutes: Math.max(5, parsedTime - Math.max(5, Math.round((parsedTime * 0.3) / 5) * 5)),
          totalMinutes: parsedTime,
        }
      : estimateTimesFromSteps(r.instructions, category);

    const imgKey = r.imageFile ? r.imageFile.replace(/^File:/i, '').replace(/_/g, ' ').toLowerCase() : '';
    const imgInfo = imgKey ? imageMap.get(imgKey) : null;
    // Prefer recipes with real verified photos!
    if (!imgInfo) continue;

    const slug = slugify(r.name);
    if (!slug) continue;

    const description =
      r.description && r.description.length >= 40
        ? r.description
        : buildDescription(r.name, cuisine, category, !isNonVeg, r.ingredients);

    recipes.push({
      id: `wb-${slug}`,
      slug,
      name: r.name,
      description,
      cuisine,
      isIndian,
      category,
      diet,
      prepMinutes: times.prepMinutes,
      cookMinutes: times.cookMinutes,
      totalMinutes: times.totalMinutes,
      servings: parseServingsString(r.rawServings),
      difficulty: estimateDifficulty(r.ingredients.length, r.instructions.length, times.totalMinutes),
      featured: false,
      popular: false,
      recentlyAdded: false,
      ingredients: r.ingredients,
      instructions: r.instructions,
      allergens: detectAllergens(r.ingredients),
      nutrition: null,
      image: {
        url: imgInfo.url,
        alt: `${r.name} — ${cuisine} ${category.toLowerCase()} dish`,
        credit: imgInfo.credit,
        license: imgInfo.license,
      },
      source: {
        name: 'Wikibooks Cookbook',
        url: `https://en.wikibooks.org/wiki/${encodeURIComponent(r.title.replace(/ /g, '_'))}`,
        license: 'CC BY-SA 4.0',
        attribution: `Source: Wikibooks Cookbook ("${r.name}"), licensed under CC BY-SA 4.0.`,
      },
    });
  }

  console.log(`Kept ${recipes.length} Wikibooks recipes with verified Commons photos.`);
  return recipes;
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  await fs.mkdir(PUBLIC_DIR, { recursive: true });

  const [tmdb, wb] = await Promise.all([fetchTheMealDB(), fetchWikibooksRecipes()]);

  // Deduplicate cleanly by normalized slug, prioritizing SIGNATURE_RECIPES -> Wikibooks Indian -> TheMealDB -> Wikibooks other
  const bySlug = new Map();

  for (const sig of SIGNATURE_RECIPES) {
    bySlug.set(sig.slug, {
      ...sig,
      allergens: detectAllergens(sig.ingredients),
    });
  }

  for (const r of [...wb, ...tmdb]) {
    if (!r.slug || !r.image?.url) continue;
    if (bySlug.has(r.slug)) continue;
    bySlug.set(r.slug, r);
  }

  // If we somehow fall below 1000 due to image filtering, add remaining Wikibooks recipes? Let's inspect count first
  const allUnique = [...bySlug.values()];
  console.log(`TOTAL UNIQUE VERIFIED RECIPES WITH REAL IMAGES: ${allUnique.length}`);

  // Curate featured / popular / recentlyAdded deterministically (no fake ratings!)
  let featCount = 0;
  let popCount = 0;
  let recentCount = 0;
  for (const r of allUnique) {
    if (r.featured) {
      featCount++;
      popCount++;
      recentCount++;
      continue;
    }
    if (featCount < 18 && r.isIndian) {
      r.featured = true;
      featCount++;
    } else if (featCount < 24 && r.image.url && r.ingredients.length >= 5) {
      r.featured = true;
      featCount++;
    }
    if (popCount < 36 && r.ingredients.length >= 6 && r.instructions.length >= 3) {
      r.popular = true;
      popCount++;
    }
    if (recentCount < 40 && r.source.name === 'Wikibooks Cookbook') {
      r.recentlyAdded = true;
      recentCount++;
    }
  }

  // Partition into the 4 requested JSON files with ZERO overlap between files
  const indian = allUnique.filter((r) => r.isIndian);
  const nonIndian = allUnique.filter((r) => !r.isIndian);
  const nonIndianVeg = nonIndian.filter((r) => r.diet === 'vegetarian');
  const nonIndianNonVeg = nonIndian.filter((r) => r.diet === 'non-vegetarian');

  // Split a rich subset of non-Indian classics into international.json (distinct from veg/non-veg files so sum === total!)
  const international = [];
  const vegetarian = [];
  const nonVegetarian = [];

  for (let i = 0; i < nonIndianVeg.length; i++) {
    if (i % 4 === 0) international.push(nonIndianVeg[i]);
    else vegetarian.push(nonIndianVeg[i]);
  }
  for (let i = 0; i < nonIndianNonVeg.length; i++) {
    if (i % 4 === 0) international.push(nonIndianNonVeg[i]);
    else nonVegetarian.push(nonIndianNonVeg[i]);
  }

  // Sort each file alphabetically (with signature local-photo recipes first in indian.json)
  indian.sort((a, b) => Number(Boolean(b.image.isLocal)) - Number(Boolean(a.image.isLocal)) || a.name.localeCompare(b.name));
  vegetarian.sort((a, b) => Number(Boolean(b.image.isLocal)) - Number(Boolean(a.image.isLocal)) || a.name.localeCompare(b.name));
  nonVegetarian.sort((a, b) => a.name.localeCompare(b.name));
  international.sort((a, b) => Number(Boolean(b.image.isLocal)) - Number(Boolean(a.image.isLocal)) || a.name.localeCompare(b.name));

  // Verify sum matches strictly unique count
  const sum = indian.length + vegetarian.length + nonVegetarian.length + international.length;
  console.log({
    indian: indian.length,
    vegetarianFile: vegetarian.length,
    nonVegetarianFile: nonVegetarian.length,
    internationalFile: international.length,
    sum,
    totalUnique: allUnique.length,
    totalVegAcrossAll: allUnique.filter((r) => r.diet === 'vegetarian').length,
    totalNonVegAcrossAll: allUnique.filter((r) => r.diet === 'non-vegetarian').length,
    totalIndianAcrossAll: indian.length,
    totalInternationalAcrossAll: nonIndian.length,
  });

  const catCounts = { Breakfast: 0, Lunch: 0, Dinner: 0, Snacks: 0, Desserts: 0 };
  for (const r of allUnique) {
    catCounts[r.category] = (catCounts[r.category] || 0) + 1;
  }

  const cuisineCounts = {};
  for (const r of allUnique) {
    cuisineCounts[r.cuisine] = (cuisineCounts[r.cuisine] || 0) + 1;
  }

  const categories = {
    totalRecipes: allUnique.length,
    verifiedWithImages: allUnique.filter((r) => Boolean(r.image?.url)).length,
    files: {
      indian: indian.length,
      vegetarian: vegetarian.length,
      nonVegetarian: nonVegetarian.length,
      international: international.length,
    },
    mealCategories: [
      {
        slug: 'breakfast',
        name: 'Breakfast',
        description: 'Crisp dosas, morning skillets, warm grains, and easy starts.',
        count: catCounts.Breakfast,
        coverImage: LOCAL_HERO_IMAGES['masala-dosa'].url,
      },
      {
        slug: 'lunch',
        name: 'Lunch',
        description: 'Vibrant grain bowls, soups, salads, breads, and midday curries.',
        count: catCounts.Lunch,
        coverImage: LOCAL_HERO_IMAGES['mediterranean-mezze-grain-bowl'].url,
      },
      {
        slug: 'dinner',
        name: 'Dinner',
        description: 'Slow-simmered matka curries, layered biryanis, and hearty mains.',
        count: catCounts.Dinner,
        coverImage: LOCAL_HERO_IMAGES['paneer-butter-masala'].url,
      },
      {
        slug: 'snacks',
        name: 'Snacks',
        description: 'Crisp fritters, small plates, dips, starters, and evening bites.',
        count: catCounts.Snacks,
        coverImage: allUnique.find((r) => r.category === 'Snacks' && r.image.url)?.image.url || LOCAL_HERO_IMAGES['spices-banner'].url,
      },
      {
        slug: 'desserts',
        name: 'Desserts',
        description: 'Syrup-soaked classics, baked tarts, puddings, and sweet endings.',
        count: catCounts.Desserts,
        coverImage: LOCAL_HERO_IMAGES['gulab-jamun'].url,
      },
    ],
    diets: [
      {
        slug: 'vegetarian',
        name: 'Vegetarian',
        count: allUnique.filter((r) => r.diet === 'vegetarian').length,
        coverImage: LOCAL_HERO_IMAGES['paneer-butter-masala'].url,
      },
      {
        slug: 'non-vegetarian',
        name: 'Non-Vegetarian',
        count: allUnique.filter((r) => r.diet === 'non-vegetarian').length,
        coverImage: LOCAL_HERO_IMAGES['hyderabadi-chicken-dum-biryani'].url,
      },
    ],
    cuisines: Object.entries(cuisineCounts)
      .sort((a, b) => (a[0] === 'Indian' ? -1 : b[0] === 'Indian' ? 1 : b[1] - a[1]))
      .map(([name, count]) => ({ name, slug: slugify(name), count })),
    heroBanner: LOCAL_HERO_IMAGES['spices-banner'].url,
    sources: [
      {
        name: 'TheMealDB',
        url: 'https://www.themealdb.com/',
        license: 'TheMealDB Public Recipe API (Attribution)',
      },
      {
        name: 'Wikibooks Cookbook',
        url: 'https://en.wikibooks.org/wiki/Cookbook:Table_of_Contents',
        license: 'CC BY-SA 4.0',
      },
      {
        name: 'Wikimedia Commons',
        url: 'https://commons.wikimedia.org/',
        license: 'Individual CC BY-SA / CC0 / Public Domain per image',
      },
      {
        name: 'ALL MATKA Original Test Kitchen',
        url: 'https://allmatka.app/',
        license: 'Original Content (ALL MATKA)',
      },
    ],
  };

  await Promise.all([
    fs.writeFile(path.join(OUT_DIR, 'indian.json'), JSON.stringify(indian)),
    fs.writeFile(path.join(OUT_DIR, 'vegetarian.json'), JSON.stringify(vegetarian)),
    fs.writeFile(path.join(OUT_DIR, 'non-vegetarian.json'), JSON.stringify(nonVegetarian)),
    fs.writeFile(path.join(OUT_DIR, 'international.json'), JSON.stringify(international)),
    fs.writeFile(path.join(OUT_DIR, 'categories.json'), JSON.stringify(categories, null, 2)),
  ]);

  // Write robots.txt & sitemap.xml
  const baseUrl = 'https://allmatka.app';
  const staticPaths = [
    '/',
    '/recipes',
    '/vegetarian',
    '/non-vegetarian',
    '/indian',
    '/international',
    '/popular',
    '/latest',
    '/search',
    '/saved',
    '/categories/breakfast',
    '/categories/lunch',
    '/categories/dinner',
    '/categories/snacks',
    '/categories/desserts',
    '/policy',
    '/about',
    '/contact',
    '/privacy-policy',
    '/terms',
    '/disclaimer',
  ];

  const today = new Date().toISOString().slice(0, 10);
  const urlsXml = [
    ...staticPaths.map(
      (p) => `  <url><loc>${baseUrl}${p}</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>${p === '/' ? '1.0' : '0.8'}</priority></url>`
    ),
    ...allUnique.map(
      (r) => `  <url><loc>${baseUrl}/recipes/${r.slug}</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>0.6</priority></url>`
    ),
  ].join('\n');

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlsXml}\n</urlset>\n`;
  const robots = `User-agent: *\nAllow: /\nSitemap: ${baseUrl}/sitemap.xml\n`;

  await Promise.all([
    fs.writeFile(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemap),
    fs.writeFile(path.join(PUBLIC_DIR, 'robots.txt'), robots),
  ]);

  console.log('Successfully generated JSON recipe files, sitemap.xml, and robots.txt!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
