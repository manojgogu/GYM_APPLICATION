import type { DietPreference, Food, FoodCategory, MealType } from '@/types/fitness';

export const FOODS: Food[] = [
  { id: 'oats', name: 'Rolled Oats', serving: '80 g dry', calories: 304, protein: 10.6, carbs: 54, fat: 5.5, category: 'carbs', emoji: '🥣' },
  { id: 'banana', name: 'Banana', serving: '1 medium', calories: 105, protein: 1.3, carbs: 27, fat: 0.4, category: 'fruit', emoji: '🍌' },
  { id: 'eggs', name: 'Whole Eggs', serving: '3 large', calories: 234, protein: 18.9, carbs: 1.2, fat: 15.9, category: 'protein', emoji: '🥚' },
  { id: 'egg-whites', name: 'Egg Whites', serving: '6 whites', calories: 100, protein: 21, carbs: 1.5, fat: 0.3, category: 'protein', emoji: '🍳' },
  { id: 'greek-yogurt', name: 'Greek Yogurt', serving: '170 g', calories: 100, protein: 17, carbs: 6, fat: 0.7, category: 'dairy', emoji: '🥛' },
  { id: 'chicken-breast', name: 'Grilled Chicken Breast', serving: '150 g', calories: 248, protein: 46.5, carbs: 0, fat: 5.4, category: 'protein', emoji: '🍗' },
  { id: 'salmon', name: 'Baked Salmon', serving: '150 g', calories: 312, protein: 34, carbs: 0, fat: 18.6, category: 'protein', emoji: '🐟' },
  { id: 'lean-beef', name: 'Lean Beef Steak', serving: '150 g', calories: 312, protein: 39, carbs: 0, fat: 16, category: 'protein', emoji: '🥩' },
  { id: 'tofu', name: 'Firm Tofu', serving: '150 g', calories: 180, protein: 18, carbs: 4, fat: 11, category: 'protein', emoji: '🧊' },
  { id: 'whey', name: 'Whey Protein', serving: '30 g scoop', calories: 120, protein: 24, carbs: 3, fat: 1.5, category: 'protein', emoji: '🥤' },
  { id: 'cottage-cheese', name: 'Cottage Cheese', serving: '150 g', calories: 140, protein: 19, carbs: 5, fat: 5, category: 'dairy', emoji: '🧀' },
  { id: 'brown-rice', name: 'Brown Rice', serving: '150 g cooked', calories: 168, protein: 3.9, carbs: 35, fat: 1.4, category: 'carbs', emoji: '🍚' },
  { id: 'quinoa', name: 'Quinoa', serving: '150 g cooked', calories: 180, protein: 6.6, carbs: 31, fat: 2.9, category: 'carbs', emoji: '🌾' },
  { id: 'sweet-potato', name: 'Sweet Potato', serving: '200 g', calories: 180, protein: 4, carbs: 41, fat: 0.3, category: 'carbs', emoji: '🍠' },
  { id: 'wholegrain-bread', name: 'Wholegrain Bread', serving: '2 slices', calories: 160, protein: 8, carbs: 28, fat: 2, category: 'carbs', emoji: '🍞' },
  { id: 'pasta', name: 'Wholewheat Pasta', serving: '150 g cooked', calories: 237, protein: 8.7, carbs: 47, fat: 1.4, category: 'carbs', emoji: '🍝' },
  { id: 'avocado', name: 'Avocado', serving: '½ fruit', calories: 120, protein: 1.5, carbs: 6.4, fat: 11, category: 'fats', emoji: '🥑' },
  { id: 'almonds', name: 'Almonds', serving: '30 g', calories: 174, protein: 6.4, carbs: 6.1, fat: 15, category: 'fats', emoji: '🌰' },
  { id: 'peanut-butter', name: 'Peanut Butter', serving: '2 tbsp', calories: 190, protein: 7, carbs: 6, fat: 16, category: 'fats', emoji: '🥜' },
  { id: 'olive-oil', name: 'Olive Oil', serving: '1 tbsp', calories: 119, protein: 0, carbs: 0, fat: 13.5, category: 'fats', emoji: '🫒' },
  { id: 'berries', name: 'Mixed Berries', serving: '150 g', calories: 85, protein: 1.1, carbs: 21, fat: 0.5, category: 'fruit', emoji: '🫐' },
  { id: 'apple', name: 'Apple', serving: '1 medium', calories: 95, protein: 0.5, carbs: 25, fat: 0.3, category: 'fruit', emoji: '🍎' },
  { id: 'orange', name: 'Orange', serving: '1 medium', calories: 62, protein: 1.2, carbs: 15, fat: 0.2, category: 'fruit', emoji: '🍊' },
  { id: 'spinach', name: 'Spinach', serving: '100 g', calories: 23, protein: 2.9, carbs: 3.6, fat: 0.4, category: 'veg', emoji: '🥬' },
  { id: 'broccoli', name: 'Broccoli', serving: '150 g', calories: 51, protein: 4.2, carbs: 10, fat: 0.6, category: 'veg', emoji: '🥦' },
  { id: 'mixed-salad', name: 'Garden Salad', serving: '200 g', calories: 80, protein: 3, carbs: 12, fat: 2.5, category: 'veg', emoji: '🥗' },
  { id: 'protein-bar', name: 'Protein Bar', serving: '1 bar (60 g)', calories: 210, protein: 20, carbs: 22, fat: 7, category: 'snack', emoji: '🍫' },
  { id: 'rice-cakes', name: 'Rice Cakes', serving: '2 cakes', calories: 70, protein: 1.4, carbs: 14, fat: 0.5, category: 'snack', emoji: '🍘' },
  { id: 'dark-chocolate', name: 'Dark Chocolate', serving: '20 g', calories: 120, protein: 1.5, carbs: 10, fat: 8, category: 'snack', emoji: '🍫' },
  { id: 'chicken-rice-bowl', name: 'Chicken Rice Bowl', serving: '1 bowl', calories: 620, protein: 45, carbs: 65, fat: 18, category: 'meal', emoji: '🍛' },
  { id: 'salmon-quinoa-bowl', name: 'Salmon Quinoa Bowl', serving: '1 bowl', calories: 640, protein: 42, carbs: 55, fat: 24, category: 'meal', emoji: '🍲' },
  { id: 'overnight-oats', name: 'Protein Overnight Oats', serving: '1 jar', calories: 420, protein: 22, carbs: 58, fat: 11, category: 'meal', emoji: '🥣' },
  { id: 'veggie-omelette', name: 'Veggie Omelette', serving: '1 plate', calories: 360, protein: 24, carbs: 12, fat: 24, category: 'meal', emoji: '🍳' },
  { id: 'lentil-curry', name: 'Lentil Curry & Rice', serving: '1 bowl', calories: 480, protein: 24, carbs: 62, fat: 14, category: 'meal', emoji: '🍛' },
  { id: 'berry-smoothie', name: 'Berry Protein Smoothie', serving: '400 ml', calories: 310, protein: 22, carbs: 45, fat: 6, category: 'meal', emoji: '🥤' },
];

export const FOOD_CATEGORIES: { value: FoodCategory | 'all'; label: string }[] = [
  { value: 'all', label: 'All foods' },
  { value: 'protein', label: 'Protein' },
  { value: 'carbs', label: 'Carbs' },
  { value: 'fats', label: 'Fats' },
  { value: 'fruit', label: 'Fruit' },
  { value: 'veg', label: 'Vegetables' },
  { value: 'dairy', label: 'Dairy' },
  { value: 'snack', label: 'Snacks' },
  { value: 'meal', label: 'Meals' },
];

export const MEAL_TYPES: { value: MealType; label: string }[] = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'snack', label: 'Snack' },
];

export const MEAL_PLANS: Record<
  DietPreference,
  { name: string; description: string; meals: { type: MealType; foodId: string; reason: string }[] }
> = {
  balanced: {
    name: 'Balanced Performance',
    description: 'Even macros with whole foods for steady energy and recovery.',
    meals: [
      { type: 'breakfast', foodId: 'overnight-oats', reason: 'Slow carbs + 22 g protein to start strong' },
      { type: 'lunch', foodId: 'chicken-rice-bowl', reason: 'Complete protein and easy-to-digest carbs' },
      { type: 'snack', foodId: 'greek-yogurt', reason: 'High protein with gut-friendly cultures' },
      { type: 'dinner', foodId: 'salmon-quinoa-bowl', reason: 'Omega-3s support recovery and joints' },
    ],
  },
  high_protein: {
    name: 'High Protein Rebuild',
    description: 'Protein-forward meals to preserve muscle in a deficit or fuel growth.',
    meals: [
      { type: 'breakfast', foodId: 'eggs', reason: 'Complete amino acid profile at breakfast' },
      { type: 'lunch', foodId: 'chicken-rice-bowl', reason: '45 g protein with training-day carbs' },
      { type: 'snack', foodId: 'whey', reason: 'Fast 24 g protein hit after training' },
      { type: 'dinner', foodId: 'lean-beef', reason: 'Creatine, iron and 39 g protein' },
    ],
  },
  vegetarian: {
    name: 'Plant-Forward Strength',
    description: 'Vegetarian meals combining complementary proteins.',
    meals: [
      { type: 'breakfast', foodId: 'greek-yogurt', reason: '17 g protein plus calcium' },
      { type: 'lunch', foodId: 'lentil-curry', reason: 'Lentils + rice make a complete protein' },
      { type: 'snack', foodId: 'cottage-cheese', reason: 'Slow-digesting casein protein' },
      { type: 'dinner', foodId: 'veggie-omelette', reason: 'Eggs and vegetables for a light dinner' },
    ],
  },
  vegan: {
    name: 'Vegan Fuel',
    description: 'Fully plant-based meals built around tofu, legumes and grains.',
    meals: [
      { type: 'breakfast', foodId: 'overnight-oats', reason: 'Oats and plant milk for sustained energy' },
      { type: 'lunch', foodId: 'lentil-curry', reason: '24 g plant protein and fiber' },
      { type: 'snack', foodId: 'almonds', reason: 'Healthy fats and magnesium' },
      { type: 'dinner', foodId: 'salmon-quinoa-bowl', reason: 'Quinoa and vegetables for complete amino acids' },
      { type: 'snack', foodId: 'tofu', reason: 'Swap bowl protein for 18 g tofu protein' },
    ],
  },
  keto: {
    name: 'Low-Carb Keto',
    description: 'High fat, moderate protein and very low carbohydrate.',
    meals: [
      { type: 'breakfast', foodId: 'eggs', reason: 'Zero carb protein and fat' },
      { type: 'lunch', foodId: 'mixed-salad', reason: 'Low-carb volume and fiber' },
      { type: 'snack', foodId: 'avocado', reason: 'Healthy fats to stay satiated' },
      { type: 'dinner', foodId: 'salmon', reason: 'Fatty fish for omega-3s and protein' },
    ],
  },
};

export function foodById(id: string): Food | undefined {
  return FOODS.find((food) => food.id === id);
}
