import React, { useState, useEffect, useRef, useMemo, Component } from 'react';
import {
  Home,
  Dumbbell,
  Utensils,
  TrendingUp,
  User,
  Play,
  Pause,
  Check,
  CheckSquare,
  Square,
  Clock,
  Timer,
  Camera,
  Send,
  X,
  ChevronRight,
  Plus,
  Minus,
  Flame,
  Droplets,
  Volume2,
  VolumeX,
  ExternalLink,
  Sparkles,
  RotateCcw,
  Search,
  Info,
} from 'lucide-react';

// ============================================================
// ERROR BOUNDARY (Prevents white screen crashes)
// ============================================================
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, info) {
    console.error('APEX HOME ErrorBoundary:', error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-[#e0f2ef] via-[#fdf7f0] to-[#fce8dc]">
          <div className="max-w-md w-full bg-white rounded-3xl p-6 shadow-lg border border-[#dce8e5] text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#fdece5] text-[#F28B66] flex items-center justify-center mx-auto">
              <Info className="w-6 h-6"/>
            </div>
            <h2 className="text-lg font-extrabold text-[#1a2624]">Something went wrong</h2>
            <p className="text-xs text-[#5b6d69] bg-[#f4f7f6] rounded-xl p-3 font-mono break-words">
              {String(this.state.error?.message || this.state.error || 'Unexpected error')}
            </p>
            <button
              type="button"
              onClick={() => {
                try {
                  localStorage.removeItem('apexfit_home_v2');
                } catch (e) {}
                window.location.reload();
              }}
              className="w-full py-3 rounded-2xl bg-[#3B8F84] text-white text-sm font-bold"
            >
              Reset App &amp; Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// ============================================================
// CONSTANTS & DATA (Strictly Home Workouts Only)
// ============================================================
const STORAGE_KEY = 'apexfit_home_v2';
const BODY_PARTS = ['Abs', 'Chest', 'Biceps', 'Legs', 'Back', 'Glutes', 'Shoulders', 'Triceps', 'Full Body'];
const LEVELS = ['Easy', 'Medium', 'Hard'];
const MEAL_CATEGORIES = ['Breakfast', 'Lunch', 'Snacks', 'Dinner'];

const LEVEL_PRESCRIPTION = {
  Easy: { sets: 2, reps: '8–10', hold: '20 sec', restSec: 45, holdSec: 20 },
  Medium: { sets: 3, reps: '12–15', hold: '40 sec', restSec: 60, holdSec: 40 },
  Hard: { sets: 4, reps: '15–20', hold: '60 sec', restSec: 90, holdSec: 60 },
};

const EXERCISES = [
  { id: 'dead-bug', name: 'Dead Bug', muscle: 'Abs', equipment: 'Bodyweight', item: 'Floor / Mat', hold: false, tip: 'Press your lower back gently into the floor while extending opposite arm and leg.', mistake: 'Letting the lower back arch off the floor.' },
  { id: 'plank', name: 'Plank', muscle: 'Abs', equipment: 'Bodyweight', item: 'Floor / Mat', hold: true, tip: 'Hold a straight line from head to heels. Brace your core and squeeze glutes.', mistake: 'Sagging hips or raising hips too high.' },
  { id: 'bicycle-crunch', name: 'Bicycle Crunch', muscle: 'Abs', equipment: 'Bodyweight', item: 'Floor / Mat', hold: false, tip: 'Rotate slowly through your torso; keep elbows wide.', mistake: 'Pulling forward on your neck with your hands.' },
  { id: 'mountain-climber', name: 'Mountain Climber', muscle: 'Abs', equipment: 'Bodyweight', item: 'Floor / Mat', hold: true, tip: 'Keep shoulders over wrists and drive knees briskly toward your chest.', mistake: 'Bouncing hips up and down too fast.' },
  { id: 'wall-push-up', name: 'Wall Push-up', muscle: 'Chest', equipment: 'Household', item: 'Wall', hold: false, tip: 'Hands flat at chest height, lower chest smoothly toward the wall.', mistake: 'Flaring elbows straight out to the sides.' },
  { id: 'knee-push-up', name: 'Knee Push-up', muscle: 'Chest', equipment: 'Bodyweight', item: 'Floor / Mat', hold: false, tip: 'Straight line from head to knees; lower under control.', mistake: 'Bending at the hips instead of lowering the chest.' },
  { id: 'push-up', name: 'Push-up', muscle: 'Chest', equipment: 'Bodyweight', item: 'Floor / Mat', hold: false, tip: 'Lower your chest as one solid piece and press back up with braced abs.', mistake: 'Half reps or dropping the head forward.' },
  { id: 'backpack-curl', name: 'Backpack Curl', muscle: 'Biceps', equipment: 'Household', item: 'Backpack', hold: false, tip: 'Fill a backpack with books, keep elbows pinned at your sides, and curl.', mistake: 'Swinging your lower back to lift the bag.' },
  { id: 'hammer-curl', name: 'Hammer Curl', muscle: 'Biceps', equipment: 'Household', item: 'Water Bottles', hold: false, tip: 'Hold water bottles with palms facing each other and curl smoothly.', mistake: 'Dropping the bottles quickly on the way down.' },
  { id: 'towel-curl', name: 'Towel Isometric Curl', muscle: 'Biceps', equipment: 'Household', item: 'Towel', hold: true, tip: 'Stand on the center of a sturdy towel and pull up hard at 90°.', mistake: 'Holding your breath during the isometric pull.' },
  { id: 'chair-squat', name: 'Chair Squat', muscle: 'Legs', equipment: 'Household', item: 'Chair', hold: false, tip: 'Sit hips back to lightly tap a sturdy chair, then drive through heels.', mistake: 'Letting knees collapse inward.' },
  { id: 'reverse-lunge', name: 'Reverse Lunge', muscle: 'Legs', equipment: 'Bodyweight', item: 'Floor / Mat', hold: false, tip: 'Step back softly, keep chest tall, and push through the front heel.', mistake: 'Leaning forward excessively.' },
  { id: 'calf-raise', name: 'Calf Raise', muscle: 'Legs', equipment: 'Bodyweight', item: 'Wall', hold: false, tip: 'Rise slowly onto the balls of your feet, pause, and lower slowly.', mistake: 'Bouncing rapidly without a top pause.' },
  { id: 'bird-dog', name: 'Bird Dog', muscle: 'Back', equipment: 'Bodyweight', item: 'Floor / Mat', hold: false, tip: 'On all fours, extend opposite arm and leg straight with level hips.', mistake: 'Twisting your torso or arching your neck.' },
  { id: 'superman', name: 'Superman', muscle: 'Back', equipment: 'Bodyweight', item: 'Floor / Mat', hold: false, tip: 'Lie face down, gently lift chest and legs, look at the floor.', mistake: 'Jerking the lower back upward too hard.' },
  { id: 'backpack-row', name: 'Backpack Row', muscle: 'Back', equipment: 'Household', item: 'Backpack', hold: false, tip: 'Hinge at your hips with a flat back and pull the backpack to lower ribs.', mistake: 'Rounding your upper or lower back.' },
  { id: 'glute-bridge', name: 'Glute Bridge', muscle: 'Glutes', equipment: 'Bodyweight', item: 'Floor / Mat', hold: false, tip: 'Drive through your heels to lift hips and squeeze glutes at the top.', mistake: 'Overarching the lower back at the top.' },
  { id: 'donkey-kick', name: 'Donkey Kick', muscle: 'Glutes', equipment: 'Bodyweight', item: 'Floor / Mat', hold: false, tip: 'Press one bent heel toward the ceiling while bracing your core.', mistake: 'Arching the spine to kick higher.' },
  { id: 'chair-dip', name: 'Chair Dip', muscle: 'Triceps', equipment: 'Household', item: 'Chair', hold: false, tip: 'Use a sturdy chair against a wall, lower hips smoothly, and press up.', mistake: 'Shrugging shoulders up toward your ears.' },
  { id: 'pike-push-up', name: 'Pike Push-up', muscle: 'Shoulders', equipment: 'Bodyweight', item: 'Floor / Mat', hold: false, tip: 'Hips high in a V-shape; bend elbows to lower head gently toward floor.', mistake: 'Letting hips drop into a flat push-up.' },
];

const INDIAN_FOODS = [
  { id: 'rice', name: 'Steamed Rice (1 cup)', cal: 205, protein: 4, carbs: 45, fats: 0.4 },
  { id: 'roti', name: 'Whole Wheat Roti (1)', cal: 120, protein: 3.5, carbs: 22, fats: 1.8 },
  { id: 'dal', name: 'Dal Cooked (1 bowl)', cal: 150, protein: 9, carbs: 24, fats: 2 },
  { id: 'paneer', name: 'Paneer (100g)', cal: 265, protein: 18, carbs: 3, fats: 20 },
  { id: 'eggs', name: 'Boiled Eggs (2)', cal: 155, protein: 13, carbs: 1, fats: 11 },
  { id: 'chicken', name: 'Chicken Breast (100g)', cal: 165, protein: 31, carbs: 0, fats: 3.6 },
  { id: 'curd', name: 'Curd / Dahi (1 bowl)', cal: 95, protein: 5, carbs: 7, fats: 5 },
  { id: 'soya', name: 'Soya Chunks (50g dry)', cal: 172, protein: 26, carbs: 16, fats: 0.3 },
  { id: 'milk', name: 'Toned Milk (250ml)', cal: 150, protein: 8, carbs: 12, fats: 7.5 },
  { id: 'banana', name: 'Banana (1 medium)', cal: 105, protein: 1.3, carbs: 27, fats: 0.4 },
  { id: 'almonds', name: 'Almonds (30g)', cal: 175, protein: 6.5, carbs: 6, fats: 15 },
];

const INITIAL_STATE = {
  profile: {
    name: '',
    age: 24,
    weightKg: 70,
    heightCm: 172,
    goal: 'Muscle Building',
    level: 'Easy',
  },
  focusPart: 'Abs',
  difficulty: 'Easy',
  trainerMode: false,
  trainerNote: 'Stay consistent, focus on slow controlled reps, and rest 45–60s between sets.',
  checklistByDate: {},
  workoutHistory: [],
  mealsByDate: {},
  waterByDate: {},
  weightLogs: [],
};

// ============================================================
// HELPERS
// ============================================================
function getTodayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }  function loadState() { try { const raw = localStorage.getItem(STORAGE_KEY); if (!raw) return INITIAL_STATE; const parsed = JSON.parse(raw); if (!parsed \vert{}\vert{} typeof parsed !== 'object') return INITIAL_STATE; return { ...INITIAL_STATE, ...parsed, profile: { ...INITIAL_STATE.profile, ...(parsed.profile \vert{}\vert{} {}) }, }; } catch (e) { return INITIAL_STATE; } }  function saveState(next) { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch (e) {} }  function getPrescription(ex, level) { const cfg = LEVEL_PRESCRIPTION[level] \vert{}\vert{} LEVEL_PRESCRIPTION.Easy; return { sets: cfg.sets, target: ex.hold ? cfg.hold : cfg.reps, timerSec: ex.hold ? cfg.holdSec : cfg.restSec, timerLabel: ex.hold ? `${cfg.holdSec}s hold` : `${cfg.restSec}s rest`,
  };
}

function calcTargets(profile) {
  const w = Number(profile.weightKg) || 70;
  const h = Number(profile.heightCm) || 172;
  const a = Number(profile.age) || 24;
  const bmr = 10 * w + 6.25 * h - 5 * a + 5;
  let calories = Math.round(bmr * 1.45);
  if (profile.goal === 'Weight Loss') calories = Math.max(1400, calories - 350);
  if (profile.goal === 'Muscle Building') calories += 250;
  const protein = Math.round(w * (profile.goal === 'Weight Loss' ? 2.0 : 1.8));
  const fats = Math.round((calories * 0.27) / 9);
  const carbs = Math.max(80, Math.round((calories - protein * 4 - fats * 9) / 4));
  return { calories, protein, carbs, fats, waterMl: 2500 };
}

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function computeStreak(history) {
  if (!Array.isArray(history) || history.length === 0) return 0;
  const dates = new Set(history.map((h) => h.date));
  let streak = 0;
  const d = new Date();
  const todayStr = getTodayKey();
  if (!dates.has(todayStr)) d.setDate(d.getDate() - 1);
  while (true) {
    const key = `${d.getFullYear()}-${
