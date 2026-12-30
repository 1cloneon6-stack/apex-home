```react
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
              <Info className="w-6 h-6" />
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
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return INITIAL_STATE;
    return {
      ...INITIAL_STATE,
      ...parsed,
      profile: { ...INITIAL_STATE.profile, ...(parsed.profile || {}) },
    };
  } catch (e) {
    return INITIAL_STATE;
  }
}

function saveState(next) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch (e) {}
}

function getPrescription(ex, level) {
  const cfg = LEVEL_PRESCRIPTION[level] || LEVEL_PRESCRIPTION.Easy;
  return {
    sets: cfg.sets,
    target: ex.hold ? cfg.hold : cfg.reps,
    timerSec: ex.hold ? cfg.holdSec : cfg.restSec,
    timerLabel: ex.hold ? `${cfg.holdSec}s hold` : `${cfg.restSec}s rest`,
  };
}

function calcTargets(profile) {
  const w = Number(profile.weightKg) || 70;
  const h = Number(profile.heightCm) || 172;
  const a = Number(profile.age) || 24;
  // Mifflin-St Jeor base estimate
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
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    if (dates.has(key)) {
      streak++;
      d.setDate(d.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

// ============================================================
// COMPACT BODY-PART HIGHLIGHT SVG ICON
// ============================================================
const MUSCLE_PATHS = {
  Abs: 'M9 16h6v8H9z',
  Chest: 'M8 10h8v5H8z',
  Biceps: 'M4 11h3v7H4zM17 11h3v7h-3z',
  Legs: 'M8 26h3v13H8zM13 26h3v13h-3z',
  Back: 'M8 10h8l-2 13h-4z',
  Glutes: 'M8 22h8v6H8z',
  Shoulders: 'M4 10h4v4H4zM16 10h4v4h-4z',
  Triceps: 'M4 12h2.5v9H4zM17.5 12H20v9h-2.5z',
  'Full Body': 'M8 10h8v17H8zM4 11h3v14H4zM17 11h3v14h-3zM8 27h3v11H8zM13 27h3v11h-3z',
};

function BodyPartIcon({ part, active }) {
  return (
    <svg viewBox="0 0 24 40" className="w-[18px] h-[30px] shrink-0 block" aria-hidden="true">
      <g fill="currentColor" opacity="0.22">
        <circle cx="12" cy="5" r="3.8" />
        <path d="M8 10h8v17H8zM4 11h3v15H4zM17 11h3v15h-3zM8 27h3v12H8zM13 27h3v12h-3z" />
      </g>
      <path d={MUSCLE_PATHS[part] || MUSCLE_PATHS['Full Body']} fill={active ? '#ffd6c6' : '#F28B66'} />
    </svg>
  );
}

// ============================================================
// ANIMATED STICK-MAN DEMO (Pure Inline SVG)
// ============================================================
const STICK_UP = '50 12 50 20 50 40 50 32 52 44 50 52 50 65';
const STICK_ALL = '74 36 66 40 40 42 66 52 66 64 40 64 24 64';
const STICK_POSES = {
  'Dead Bug': ['18 55 26 57 52 57 26 45 26 34 52 42 66 42', '18 55 26 57 52 57 26 45 26 34 52 42 66 42 16 50 6 45 66 52 82 55'],
  Plank: ['80 44 72 48 46 55 72 62 84 62 28 62 16 54', '80 42 72 46 46 52 72 62 84 62 28 62 16 54'],
  'Bicycle Crunch': ['26 46 32 50 54 62 26 38 22 46 50 42 64 46 26 38 22 46 72 54 90 52', '26 46 32 50 54 62 26 38 22 46 72 54 90 52 26 38 22 46 50 42 64 46'],
  'Mountain Climber': ['80 32 72 37 48 48 72 50 72 64 32 55 14 64 72 50 72 64 56 54 44 62', '80 32 72 37 48 48 72 50 72 64 56 54 44 62 72 50 72 64 32 55 14 64'],
  'Wall Push-up': ['52 14 52 22 42 42 66 30 82 22 36 54 30 65', '66 18 63 26 49 44 64 38 82 24 40 55 30 65'],
  'Knee Push-up': ['78 32 70 36 46 49 70 50 70 64 28 62 16 50', '78 49 70 52 46 57 58 50 70 64 28 62 16 50'],
  'Push-up': ['80 32 72 37 48 48 72 50 72 64 32 55 14 64', '80 50 72 54 48 58 58 50 72 64 32 61 14 64'],
  'Backpack Curl': [STICK_UP, '50 12 50 20 50 40 50 32 62 23 50 52 50 65'],
  'Hammer Curl': [STICK_UP + ' 50 32 62 23 50 52 50 65', '50 12 50 20 50 40 50 32 62 23 50 52 50 65 50 32 52 44 50 52 50 65'],
  'Towel Isometric Curl': ['50 12 50 20 50 40 50 33 62 35 50 52 50 65', '50 12 50 20 50 40 50 33 62 32 50 52 50 65'],
  'Chair Squat': ['50 12 50 20 50 40 60 26 70 26 50 52 50 65', '52 24 48 31 36 48 60 36 72 34 54 48 52 65'],
  'Reverse Lunge': [STICK_UP, '50 20 50 28 50 48 54 38 52 48 66 48 66 65 54 38 52 48 40 62 22 63'],
  'Calf Raise': [STICK_UP, '50 6 50 14 50 34 50 26 52 38 50 46 53 59'],
  'Bird Dog': [STICK_ALL, STICK_ALL + ' 80 38 94 34 22 44 6 40'],
  Superman: ['76 56 68 59 44 62 80 62 94 62 28 63 10 63', '74 44 68 52 44 62 80 46 94 42 28 58 10 48'],
  'Backpack Row': ['72 26 65 31 42 40 66 43 66 55 48 52 44 65', '72 26 65 31 42 40 52 28 62 40 48 52 44 65'],
  'Glute Bridge': ['14 58 22 61 46 62 34 64 46 64 62 46 70 64', '14 58 22 61 46 46 34 64 46 64 66 45 70 64'],
  'Donkey Kick': [STICK_ALL, STICK_ALL + ' 66 52 66 64 20 36 22 18'],
  'Chair Dip': ['46 20 46 28 48 48 36 38 28 48 64 52 72 65', '46 30 46 38 48 56 34 40 28 48 64 54 72 65'],
  'Pike Push-up': ['76 34 70 40 50 22 72 52 78 65 34 44 20 65', '76 48 70 50 50 24 64 56 78 65 34 44 20 65'],
};

function StickManDemo({ name, width = 92, height = 66, paused = false }) {
  const fallback = [STICK_UP, '50 16 50 24 50 44 40 28 34 18 46 54 44 65 60 28 66 18 54 54 56 65'];
  const raw = STICK_POSES[name] || fallback;
  const q = raw.map((s) => {
    const a = s.split(' ').map(Number);
    return a.length >= 22 ? a : a.concat(a.slice(6));
  });
  const pathOf = (a) => {
    const pt = (i) => `${a[i * 2]} ${a[i * 2 + 1]}`;
    return `M${pt(1)}L${pt(2)}M${pt(1)}L${pt(3)}L${pt(4)}M${pt(2)}L${pt(5)}L${pt(6)}M${pt(1)}L${pt(7)}L${pt(8)}M${pt(2)}L${pt(9)}L${pt(10)}`;
  };
  const p0 = pathOf(q[0]);
  const p1 = pathOf(q[1]);
  const prop = name === 'Wall Push-up' ? 'M84 6V67' : name === 'Chair Squat' || name === 'Chair Dip' ? 'M22 30V67M22 49H38V67' : '';

  return (
    <svg
      viewBox="0 0 100 70"
      width={width}
      height={height}
      role="img"
      aria-label={`${name} demo`}
      className="block shrink-0 text-[#3B8F84]"
      style={{ fill: 'none', stroke: 'currentColor', strokeWidth: 3.4, strokeLinecap: 'round', strokeLinejoin: 'round' }}
    >
      <path d={`M4 67H96${prop}`} opacity="0.28" stroke="#5b6d69" />
      <circle r="5.5" cx={q[0][0]} cy={q[0][1]} fill="currentColor" stroke="none">
        {!paused && (
          <>
            <animate attributeName="cx" values={`${q[0][0]};${q[1][0]};${q[0][0]}`} dur="2.2s" repeatCount="indefinite" />
            <animate attributeName="cy" values={`${q[0][1]};${q[1][1]};${q[0][1]}`} dur="2.2s" repeatCount="indefinite" />
          </>
        )}
      </circle>
      <path d={p0}>
        {!paused && <animate attributeName="d" values={`${p0};${p1};${p0}`} dur="2.2s" repeatCount="indefinite" />}
      </path>
    </svg>
  );
}

// ============================================================
// MAIN APPLICATION
// ============================================================
function ApexHomeApp() {
  const [state, setState] = useState(loadState);
  const [activeTab, setActiveTab] = useState('home');
  const [showProfileModal, setShowProfileModal] = useState(false);

  // Workout filters & modals
  const [exSearch, setExSearch] = useState('');
  const [exEquip, setExEquip] = useState('All');
  const [pausedDemos, setPausedDemos] = useState({});
  const [demoExercise, setDemoExercise] = useState(null);

  // Nutrition state
  const [foodCategory, setFoodCategory] = useState('Lunch');

  // Progress state
  const [weightInput, setWeightInput] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  // Timer Modal state
  const [timerOpen, setTimerOpen] = useState(false);
  const [timerLabel, setTimerLabel] = useState('Rest Timer');
  const [timerPreset, setTimerPreset] = useState(60);
  const [timerLeft, setTimerLeft] = useState(60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerFinished, setTimerFinished] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [customMin, setCustomMin] = useState(1);
  const [customSec, setCustomSec] = useState(0);
  const audioCtxRef = useRef(null);

  // AI Coach Drawer state
  const [aiOpen, setAiOpen] = useState(false);
  const [aiInput, setAiInput] = useState('');
  const [pendingPhoto, setPendingPhoto] = useState(null);
  const fileInputRef = useRef(null);
  const [aiMessages, setAiMessages] = useState([
    {
      role: 'assistant',
      text: 'Hi! I am your APEX HOME Coach. Ask me about today’s workout, protein targets, or tap the Camera icon to upload a meal photo for an editable calorie & macro estimate.',
    },
  ]);

  useEffect(() => {
    saveState(state);
  }, [state]);

  const today = getTodayKey();
  const targets = useMemo(() => calcTargets(state.profile), [state.profile]);
  const streak = useMemo(() => computeStreak(state.workoutHistory), [state.workoutHistory]);
  const todayMeals = state.mealsByDate[today] || [];
  const todayWaterMl = state.waterByDate[today] || 0;
  const todayChecklist = state.checklistByDate[today] || [];

  const eaten = useMemo(
    () =>
      todayMeals.reduce(
        (acc, m) => ({
          cal: acc.cal + (Number(m.cal) || 0),
          protein: acc.protein + (Number(m.protein) || 0),
          carbs: acc.carbs + (Number(m.carbs) || 0),
          fats: acc.fats + (Number(m.fats) || 0),
        }),
        { cal: 0, protein: 0, carbs: 0, fats: 0 }
      ),
    [todayMeals]
  );

  const focusExercises = useMemo(() => {
    if (state.focusPart === 'Full Body') {
      return ['chair-squat', 'push-up', 'backpack-row', 'glute-bridge', 'plank']
        .map((id) => EXERCISES.find((e) => e.i
