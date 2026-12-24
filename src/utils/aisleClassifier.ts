export type GroceryAisle =
  | 'Produce'
  | 'Protein & Seafood'
  | 'Dairy & Paneer'
  | 'Grains & Legumes'
  | 'Spices & Pantry'
  | 'Other';

export const AISLE_ORDER: GroceryAisle[] = [
  'Produce',
  'Protein & Seafood',
  'Dairy & Paneer',
  'Grains & Legumes',
  'Spices & Pantry',
  'Other',
];

const AISLE_PATTERNS: [GroceryAisle, RegExp][] = [
  [
    'Protein & Seafood',
    /\b(chicken|beef|pork|lamb|mutton|goat|veal|duck|turkey|bacon|ham|sausage|chorizo|fish|salmon|tuna|cod|haddock|mackerel|sardine|anchovy|anchovies|trout|tilapia|halibut|snapper|prawns?|shrimp|crab|lobster|mussels?|clams?|oysters?|scallops?|squid|calamari|octopus|tofu|tempeh|eggs?|mince|steak|brisket|ribs)\b/i,
  ],
  [
    'Dairy & Paneer',
    /\b(paneer|milk|butter|ghee|cream|cheese|yogurt|yoghurt|curd|buttermilk|whey|parmesan|mozzarella|cheddar|ricotta|feta|mascarpone|khoya|mawa|malai|sour cream|crème fraîche)\b/i,
  ],
  [
    'Produce',
    /\b(tomato|tomatoes|onion|onions|garlic|ginger|potato|potatoes|carrot|carrots|spinach|palak|lettuce|cucumber|pepper|capsicum|chili|chilli|chilies|chillies|lemon|lime|cilantro|coriander leaves|mint|parsley|basil|thyme|rosemary|curry leaves|eggplant|aubergine|brinjal|zucchini|courgette|broccoli|cauliflower|cabbage|mushroom|mushrooms|avocado|apple|banana|mango|berry|berries|strawberry|orange|scallion|spring onion|shallot|celery|beet|pumpkin|squash|peas|green beans|corn|herb)\b/i,
  ],
  [
    'Grains & Legumes',
    /\b(rice|basmati|flour|maida|atta|bread|naan|roti|paratha|pasta|spaghetti|noodle|noodles|couscous|farro|quinoa|oats|oatmeal|semolina|sooji|rava|dal|daal|lentil|lentils|chickpea|chickpeas|chana|rajma|beans|pita|tortilla|breadcrumbs|pastry|batter|barley|bulgur)\b/i,
  ],
  [
    'Spices & Pantry',
    /\b(salt|sugar|honey|oil|olive oil|vinegar|soy sauce|fish sauce|oyster sauce|sesame|tahini|masala|turmeric|cumin|jeera|paprika|cardamom|cinnamon|clove|cloves|star anise|bay leaf|bay leaves|mustard|kasuri methi|fenugreek|saffron|ketchup|paste|stock|broth|baking soda|baking powder|yeast|vanilla|rose water|cashew|almond|pistachio|walnut|peanut|olive|olives|hummus|spice|curry powder|nutmeg|oregano|cocoa|chocolate|maple|syrup|water|coconut milk)\b/i,
  ],
];

export function classifyAisle(ingredientName: string): GroceryAisle {
  const s = String(ingredientName || '').trim();
  for (const [aisle, re] of AISLE_PATTERNS) {
    if (re.test(s)) return aisle;
  }
  return 'Other';
}

/** Extracts the first reasonable minute count mentioned in a cooking step (e.g. "12 minutes" -> 12) */
export function extractStepMinutes(stepText: string): number | null {
  const m = stepText.match(/(\d+)\s*(?:[-–]\s*(\d+)\s*)?(minutes?|mins?|hours?|hrs?)/i);
  if (!m) return null;
  const val = parseInt(m[2] || m[1], 10);
  if (!Number.isFinite(val) || val <= 0) return null;
  const mins = /hour|hr/i.test(m[3]) ? val * 60 : val;
  return mins >= 1 && mins <= 180 ? mins : null;
}
