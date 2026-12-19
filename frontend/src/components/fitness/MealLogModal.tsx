import { useEffect, useMemo, useState } from 'react';
import { Check, Flame, Minus, Plus, Search, Utensils } from 'lucide-react';
import { useFitnessData } from '@/context/FitnessDataContext';
import { useFitnessToast } from '@/context/FitnessToastContext';
import { FOODS, FOOD_CATEGORIES, MEAL_TYPES } from '@/services/foodLibrary';
import type { Food, FoodCategory, MealType } from '@/types/fitness';
import { cn, round, todayISO, uid } from '@/utils/fitness';
import { Button } from './Button';
import { Modal } from './Modal';

export function MealLogModal({
  open,
  onClose,
  defaultMealType,
}: {
  open: boolean;
  onClose: () => void;
  defaultMealType?: MealType;
}) {
  const { addMeal } = useFitnessData();
  const toast = useFitnessToast();
  const [mealType, setMealType] = useState<MealType>(defaultMealType ?? 'lunch');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<FoodCategory | 'all'>('all');
  const [selected, setSelected] = useState<Food | null>(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!open) return;
    const hour = new Date().getHours();
    setMealType(defaultMealType ?? (hour < 11 ? 'breakfast' : hour < 15 ? 'lunch' : hour < 20 ? 'dinner' : 'snack'));
    setQuery('');
    setCategory('all');
    setSelected(null);
    setQuantity(1);
  }, [open, defaultMealType]);

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return FOODS.filter((food) => {
      const categoryMatch = category === 'all' || food.category === category;
      const searchMatch = !search || food.name.toLowerCase().includes(search);
      return categoryMatch && searchMatch;
    });
  }, [query, category]);

  const handleAdd = () => {
    if (!selected) return;
    addMeal({
      id: uid('meal'),
      date: todayISO(),
      mealType,
      name: selected.name,
      foodId: selected.id,
      serving: selected.serving,
      quantity,
      calories: Math.round(selected.calories * quantity),
      protein: round(selected.protein * quantity, 1),
      carbs: round(selected.carbs * quantity, 1),
      fat: round(selected.fat * quantity, 1),
      createdAt: new Date().toISOString(),
    });
    toast.success(`${selected.name} added to ${mealType}.`);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Log a meal"
      description="Search the demo food library and add it to today's nutrition."
      size="lg"
      icon={<Utensils className="h-4 w-4" />}
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button size="sm" onClick={handleAdd} disabled={!selected} icon={<Plus className="h-3.5 w-3.5" />}>
            {selected ? `Add ${Math.round(selected.calories * quantity)} kcal` : 'Select a food'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div>
          <p className="form-label">Meal</p>
          <div className="grid grid-cols-4 gap-1.5">
            {MEAL_TYPES.map((type) => (
              <button
                key={type.value}
                type="button"
                onClick={() => setMealType(type.value)}
                className={cn(
                  'rounded-lg border px-2 py-2 text-[11px] font-semibold transition',
                  mealType === type.value
                    ? 'border-volt-400/40 bg-volt-400/10 text-volt-300'
                    : 'border-white/[0.07] bg-white/[0.02] text-slate-400 hover:text-white',
                )}
              >
                {type.label}
              </button>
            ))}
          </div>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search chicken, oats, salmon…"
            aria-label="Search foods"
            className="form-input h-10 pl-10"
          />
        </div>

        <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 scrollbar-none">
          {FOOD_CATEGORIES.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setCategory(item.value)}
              className={cn(
                'shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-semibold transition',
                category === item.value
                  ? 'border-volt-400/40 bg-volt-400/10 text-volt-300'
                  : 'border-white/[0.07] bg-white/[0.02] text-slate-500 hover:text-white',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="scrollbar-thin max-h-[286px] space-y-1.5 overflow-y-auto pr-1">
          {filtered.map((food) => {
            const active = selected?.id === food.id;
            return (
              <button
                key={food.id}
                type="button"
                onClick={() => setSelected(food)}
                className={cn(
                  'flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition',
                  active
                    ? 'border-volt-400/35 bg-volt-400/[0.07]'
                    : 'border-white/[0.05] bg-white/[0.02] hover:border-white/15 hover:bg-white/[0.04]',
                )}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/[0.04] text-lg">{food.emoji}</span>
                <span className="min-w-0 flex-1">
                  <span className={cn('block truncate text-xs font-semibold', active ? 'text-white' : 'text-slate-300')}>{food.name}</span>
                  <span className="block text-[10px] text-slate-500">{food.serving} · {food.protein}g protein</span>
                </span>
                <span className="text-right">
                  <span className="block text-xs font-bold text-white">{food.calories}</span>
                  <span className="block text-[9px] uppercase tracking-wide text-slate-600">kcal</span>
                </span>
                {active && <Check className="h-4 w-4 shrink-0 text-volt-400" />}
              </button>
            );
          })}
          {filtered.length === 0 && (
            <div className="rounded-xl border border-dashed border-white/10 py-10 text-center">
              <p className="text-xs text-slate-500">No foods match that search.</p>
            </div>
          )}
        </div>

        {selected && (
          <div className="rounded-xl border border-volt-400/15 bg-volt-400/[0.04] p-3.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.05] text-base">{selected.emoji}</span>
                <div>
                  <p className="text-xs font-semibold text-white">{selected.name}</p>
                  <p className="text-[10px] text-slate-500">{selected.serving} per serving</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setQuantity((current) => Math.max(0.5, round(current - 0.5, 1)))}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-slate-300 transition hover:bg-white/10"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-3 w-3" />
                </button>
                <span className="w-8 text-center text-xs font-semibold text-white">{quantity}×</span>
                <button
                  type="button"
                  onClick={() => setQuantity((current) => Math.min(5, round(current + 0.5, 1)))}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-slate-300 transition hover:bg-white/10"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {[
                { label: 'Calories', value: Math.round(selected.calories * quantity), icon: <Flame className="h-3 w-3" /> },
                { label: 'Protein', value: `${round(selected.protein * quantity, 1)}g`, icon: null },
                { label: 'Carbs', value: `${round(selected.carbs * quantity, 1)}g`, icon: null },
                { label: 'Fat', value: `${round(selected.fat * quantity, 1)}g`, icon: null },
              ].map((macro) => (
                <div key={macro.label} className="rounded-lg border border-white/[0.06] bg-ink-900/50 px-2 py-1.5 text-center">
                  <p className="text-[8px] uppercase tracking-wide text-slate-600">{macro.label}</p>
                  <p className="text-[11px] font-bold text-white">{macro.value}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
