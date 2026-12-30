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
  const [isAlarmRinging, setIsAlarmRinging] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [customMin, setCustomMin] = useState(1);
  const [customSec, setCustomSec] = useState(0);
  const audioCtxRef = useRef(null);
  const alarmIntervalRef = useRef(null);
  const alarmTimeoutRef = useRef(null);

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

  // Stop repeating alarm immediately
  const stopAlarm = () => {
    if (alarmIntervalRef.current) {
      clearInterval(alarmIntervalRef.current);
      alarmIntervalRef.current = null;
    }
    if (alarmTimeoutRef.current) {
      clearTimeout(alarmTimeoutRef.current);
      alarmTimeoutRef.current = null;
    }
    setIsAlarmRinging(false);
  };

  // Loud single beep (square wave at max gain)
  const playBeep = () => {
    if (!soundOn) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(1000, ctx.currentTime);
      gain.gain.setValueAtTime(1.0, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.35);
    } catch (e) {}
  };

  // Repeat loud beep every 0.6s for 10 seconds
  const startLoudAlarm = () => {
    stopAlarm();
    if (!soundOn) return;
    setIsAlarmRinging(true);
    playBeep();
    alarmIntervalRef.current = setInterval(playBeep, 600);
    alarmTimeoutRef.current = setTimeout(() => {
      stopAlarm();
    }, 10000);
  };

  // Clean up timers on unmount
  useEffect(() => () => stopAlarm(), []);

  useEffect(() => {
    if (!timerRunning) return;
    if (timerLeft <= 0) {
      setTimerRunning(false);
      setTimerFinished(true);
      startLoudAlarm();
      return;
    }
    const id = setInterval(() => {
      setTimerLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning, timerLeft]);

  const openTimer = (label, seconds) => {
    stopAlarm();
    setTimerLabel(label);
    setTimerPreset(seconds);
    setTimerLeft(seconds);
    setTimerFinished(false);
    setTimerRunning(false);
    setTimerOpen(true);
  };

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
        .map((id) => EXERCISES.find((e) => e.id === id))
        .filter(Boolean);
    }
    return EXERCISES.filter((e) => e.muscle === state.focusPart);
  }, [state.focusPart]);

  const filteredExercises = useMemo(() => {
    return EXERCISES.filter((e) => {
      const matchEquip = exEquip === 'All' || e.equipment === exEquip;
      const q = exSearch.trim().toLowerCase();
      const matchSearch =
        !q ||
        e.name.toLowerCase().includes(q) ||
        e.muscle.toLowerCase().includes(q) ||
        e.item.toLowerCase().includes(q);
      return matchEquip && matchSearch;
    });
  }, [exEquip, exSearch]);

  const toggleChecklist = (exId) => {
    setState((prev) => {
      const curr = prev.checklistByDate[today] || [];
      const exists = curr.includes(exId);
      const nextList = exists ? curr.filter((id) => id !== exId) : [...curr, exId];
      const nextHistory = [...prev.workoutHistory];
      if (!exists && nextList.length === focusExercises.length && !nextHistory.some((h) => h.date === today)) {
        nextHistory.push({ date: today, part: prev.focusPart, count: nextList.length });
      }
      return {
        ...prev,
        checklistByDate: { ...prev.checklistByDate, [today]: nextList },
        workoutHistory: nextHistory,
      };
    });
  };

  const addMeal = (food, category = foodCategory) => {
    setState((prev) => {
      const curr = prev.mealsByDate[today] || [];
      return {
        ...prev,
        mealsByDate: {
          ...prev.mealsByDate,
          [today]: [
            ...curr,
            {
              uid: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              category,
              name: food.name,
              cal: Number(food.cal) || 0,
              protein: Number(food.protein) || 0,
              carbs: Number(food.carbs) || 0,
              fats: Number(food.fats) || 0,
            },
          ],
        },
      };
    });
  };

  const removeMeal = (uid) => {
    setState((prev) => ({
      ...prev,
      mealsByDate: {
        ...prev.mealsByDate,
        [today]: (prev.mealsByDate[today] || []).filter((m) => m.uid !== uid),
      },
    }));
  };

  const adjustWater = (delta) => {
    setState((prev) => ({
      ...prev,
      waterByDate: {
        ...prev.waterByDate,
        [today]: Math.max(0, (prev.waterByDate[today] || 0) + delta),
      },
    }));
  };

  const logWeight = () => {
    const val = parseFloat(weightInput);
    if (!val || val < 25 || val > 250) return;
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, weightKg: val },
      weightLogs: [...prev.weightLogs, { date: today, weightKg: val }],
    }));
    setWeightInput('');
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setPendingPhoto({
        preview: reader.result,
        name: file.name.replace(/\.[^.]+$/, '') || 'Home Meal',
        cal: 380,
        protein: 22,
        carbs: 42,
        fats: 12,
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const sendAiMessage = () => {
    const txt = aiInput.trim();
    if (!txt) return;
    const lower = txt.toLowerCase();
    let reply = `For ${state.focusPart} (${state.difficulty}), focus on slow, controlled reps and rest 45–60s between sets.`;
    if (lower.includes('protein')) {
      reply = `Your daily protein target is ${targets.protein}g. You've logged ${Math.round(eaten.protein)}g so far today.`;
    } else if (lower.includes('water') || lower.includes('hydration')) {
      reply = `You've had ${todayWaterMl}ml of your ${targets.waterMl}ml daily water goal.`;
    } else if (lower.includes('cal') || lower.includes('diet') || lower.includes('food')) {
      reply = `Calories today: ${Math.round(eaten.cal)} / ${targets.calories} kcal. Try paneer, boiled eggs, soya chunks, or dal to hit protein easily.`;
    }
    setAiMessages((prev) => [...prev, { role: 'user', text: txt }, { role: 'assistant', text: reply }]);
    setAiInput('');
  };

  const calPct = Math.min(100, Math.round((eaten.cal / targets.calories) * 100));
  const proPct = Math.min(100, Math.round((eaten.protein / targets.protein) * 100));
  const waterPct = Math.min(100, Math.round((todayWaterMl / targets.waterMl) * 100));
  const doneCount = focusExercises.filter((e) => todayChecklist.includes(e.id)).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#e0f2ef] via-[#fdf7f0] to-[#fce8dc] text-[#1a2624] pb-24">
      <header className="sticky top-0 z-20 backdrop-blur-md bg-white/80 border-b border-[#dce8e5]">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-[#3B8F84] text-white flex items-center justify-center shadow-sm">
              <Dumbbell className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-sm font-extrabold tracking-tight leading-none">APEX HOME</h1>
              <p className="text-[11px] text-[#5b6d69] mt-0.5">Smart Home Fitness</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => openTimer('Quick Rest Timer', 60)}
              className="p-2 rounded-xl bg-[#f0f7f5] text-[#3B8F84] hover:bg-[#e1f0ec]"
              aria-label="Open Timer"
            >
              <Timer className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setAiOpen(true)}
              className="px-3 py-2 rounded-xl bg-[#fdece5] text-[#d96941] text-xs font-bold flex items-center gap-1"
            >
              <Sparkles className="w-3.5 h-3.5" /> Coach
            </button>
            <button
              type="button"
              onClick={() => setShowProfileModal(true)}
              className="p-2 rounded-xl bg-[#f4f7f6] text-[#1a2624]"
              aria-label="Profile"
            >
              <User className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-4 space-y-4">
        {activeTab === 'home' && (
          <>
            <div className="bg-white rounded-3xl p-4 shadow-sm border border-[#dce8e5]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#5b6d69]">
                    Welcome{state.profile.name ? `, ${state.profile.name}` : ''}
                  </p>
                  <h2 className="text-xl font-extrabold mt-0.5">
                    {state.focusPart} Day • {state.difficulty}
                  </h2>
                </div>
                <div className="px-3 py-1.5 rounded-2xl bg-[#fdece5] text-[#d96941] flex items-center gap-1 text-xs font-bold">
                  <Flame className="w-3.5 h-3.5" /> {streak} day streak
                </div>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2">
                <div className="bg-[#f4f9f8] rounded-2xl p-2.5 text-center">
                  <p className="text-[11px] text-[#5b6d69]">Done</p>
                  <p className="text-sm font-extrabold text-[#3B8F84]">
                    {doneCount}/{focusExercises.length}
                  </p>
                </div>
                <div className="bg-[#fdf6f2] rounded-2xl p-2.5 text-center">
                  <p className="text-[11px] text-[#5b6d69]">Calories</p>
                  <p className="text-sm font-extrabold text-[#d96941]">
                    {Math.round(eaten.cal)}/{targets.calories}
                  </p>
                </div>
                <div className="bg-[#f0f6fc] rounded-2xl p-2.5 text-center">
                  <p className="text-[11px] text-[#5b6d69]">Water</p>
                  <p className="text-sm font-extrabold text-[#2b6cb0]">{todayWaterMl}ml</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-4 shadow-sm border border-[#dce8e5] space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold">Focus Area</h3>
                <div className="flex gap-1">
                  {LEVELS.map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setState((prev) => ({ ...prev, difficulty: lvl }))}
                      className={`px-2.5 py-1 rounded-xl text-[11px] font-bold ${
                        state.difficulty === lvl
                          ? 'bg-[#3B8F84] text-white'
                          : 'bg-[#f4f7f6] text-[#5b6d69]'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {BODY_PARTS.map((part) => {
                  const active = state.focusPart === part;
                  return (
                    <button
                      key={part}
                      type="button"
                      onClick={() => setState((prev) => ({ ...prev, focusPart: part }))}
                      className={`shrink-0 px-3 py-2 rounded-2xl flex items-center gap-1.5 text-xs font-bold border transition ${
                        active
                          ? 'bg-[#3B8F84] text-white border-[#3B8F84]'
                          : 'bg-[#f9fbfa] text-[#1a2624] border-[#dce8e5]'
                      }`}
                    >
                      <BodyPartIcon active={active} part={part} />
                      {part}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bg-white rounded-3xl p-4 shadow-sm border border-[#dce8e5] space-y-3">
              <h3 className="text-sm font-extrabold">Today’s Home Checklist</h3>
              <div className="space-y-2.5">
                {focusExercises.map((ex) => {
                  const checked = todayChecklist.includes(ex.id);
                  const rx = getPrescription(ex, state.difficulty);
                  return (
                    <div
                      key={ex.id}
                      className={`p-3 rounded-2xl border flex items-center gap-3 ${
                        checked ? 'bg-[#eef8f6] border-[#3B8F84]/40' : 'bg-[#fbfcfc] border-[#dce8e5]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleChecklist(ex.id)}
                        className="text-[#3B8F84] shrink-0"
                        aria-label={`Toggle ${ex.name}`}
                      >
                        {checked ? <CheckSquare className="w-5 h-5" /> : <Square className="w-5 h-5" />}
                      </button>
                      <div className="flex-1 min-w-0" onClick={() => setDemoExercise(ex)}>
                        <p className={`text-sm font-bold ${checked ? 'line-through text-[#5b6d69]' : ''}`}>
                          {ex.name}
                        </p>
                        <p className="text-[11px] text-[#5b6d69]">
                          {rx.sets} sets • {rx.target} • {ex.item}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => openTimer(ex.name, rx.timerSec)}
                        className="px-2.5 py-1.5 rounded-xl bg-[#f0f7f5] text-[#3B8F84] text-[11px] font-bold flex items-center gap-1 shrink-0"
                      >
                        <Clock className="w-3 h-3" /> {rx.timerSec}s
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {activeTab === 'workouts' && (
          <div className="space-y-4">
            <div className="bg-white rounded-3xl p-4 shadow-sm border border-[#dce8e5] space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[#5b6d69] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={exSearch}
                  onChange={(e) => setExSearch(e.target.value)}
                  placeholder="Search exercise, muscle, or item..."
                  className="w-full pl-9 pr-3 py-2.5 rounded-2xl bg-[#f4f7f6] text-xs outline-none"
                />
              </div>
              <div className="flex gap-2">
                {['All', 'Bodyweight', 'Household'].map((eq) => (
                  <button
                    key={eq}
                    type="button"
                    onClick={() => setExEquip(eq)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                      exEquip === eq ? 'bg-[#3B8F84] text-white' : 'bg-[#f4f7f6] text-[#5b6d69]'
                    }`}
                  >
                    {eq}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {filteredExercises.map((ex) => {
                const isPaused = !!pausedDemos[ex.id];
                const rx = getPrescription(ex, state.difficulty);
                return (
                  <div
                    key={ex.id}
                    className="bg-white rounded-3xl p-3.5 shadow-sm border border-[#dce8e5] flex items-center gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => setPausedDemos((p) => ({ ...p, [ex.id]: !p[ex.id] }))}
                      className="rounded-2xl bg-[#f4f9f8] p-1 shrink-0"
                    >
                      <StickManDemo height={56} name={ex.name} paused={isPaused} width={76} />
                    </button>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-extrabold">{ex.name}</p>
                      <p className="text-[11px] text-[#5b6d69]">
                        {ex.muscle} • {ex.item} • {rx.sets}×{rx.target}
                      </p>
                      <p className="text-[11px] text-[#3B8F84] mt-1 line-clamp-2">{ex.tip}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDemoExercise(ex)}
                      className="p-2 rounded-xl bg-[#f4f7f6] text-[#5b6d69]"
                      aria-label="Details"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'nutrition' && (
          <div className="space-y-4">
            <div className="bg-white rounded-3xl p-4 shadow-sm border border-[#dce8e5] space-y-3">
              <div className="flex justify-between items-center">
                <h2 className="text-sm font-extrabold">Today’s Nutrition</h2>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 rounded-xl bg-[#fdece5] text-[#d96941] text-xs font-bold flex items-center gap-1"
                >
                  <Camera className="w-3.5 h-3.5" /> Snap Meal
                </button>
              </div>
              <div className="space-y-2">
                <div>
                  <div className="flex justify-between text-[11px] font-bold mb-1">
                    <span>Calories</span>
                    <span>
                      {Math.round(eaten.cal)} / {targets.calories} kcal
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#edf3f1] overflow-hidden">
                    <div className="h-full bg-[#F28B66]" style={{ width: `${calPct}%` }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-[11px] font-bold mb-1">
                    <span>Protein</span>
                    <span>
                      {Math.round(eaten.protein)} / {targets.protein} g
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#edf3f1] overflow-hidden">
                    <div className="h-full bg-[#3B8F84]" style={{ width: `${proPct}%` }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-[11px] font-bold mb-1">
                    <span>Water</span>
                    <span>
                      {todayWaterMl} / {targets.waterMl} ml
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#edf3f1] overflow-hidden">
                    <div className="h-full bg-[#3b82f6]" style={{ width: `${waterPct}%` }} />
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="text-xs font-bold flex items-center gap-1 text-[#2b6cb0]">
                  <Droplets className="w-4 h-4" /> Water Intake
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => adjustWater(-250)}
                    className="p-1.5 rounded-xl bg-[#f4f7f6]"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustWater(250)}
                    className="px-3 py-1.5 rounded-xl bg-[#e8f2fc] text-[#2b6cb0] text-xs font-bold"
                  >
                    +250 ml
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-4 shadow-sm border border-[#dce8e5] space-y-3">
              <div className="flex gap-1.5 overflow-x-auto">
                {MEAL_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFoodCategory(cat)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 ${
                      foodCategory === cat ? 'bg-[#3B8F84] text-white' : 'bg-[#f4f7f6] text-[#5b6d69]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <div className="space-y-2">
                {INDIAN_FOODS.map((food) => (
                  <div
                    key={food.id}
                    className="p-2.5 rounded-2xl bg-[#f9fbfa] border border-[#dce8e5] flex items-center justify-between"
                  >
                    <div>
                      <p className="text-xs font-bold">{food.name}</p>
                      <p className="text-[11px] text-[#5b6d69]">
                        {food.cal} kcal • P {food.protein}g • C {food.carbs}g • F {food.fats}g
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => addMeal(food)}
                      className="p-2 rounded-xl bg-[#3B8F84] text-white"
                      aria-label={`Add ${food.name}`}
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {todayMeals.length > 0 && (
              <div className="bg-white rounded-3xl p-4 shadow-sm border border-[#dce8e5] space-y-2">
                <h3 className="text-sm font-extrabold">Logged Today</h3>
                {todayMeals.map((m) => (
                  <div key={m.uid} className="flex items-center justify-between text-xs py-1.5 border-b border-[#edf3f1] last:border-0">
                    <div>
                      <p className="font-bold">
                        {m.name} <span className="text-[10px] text-[#5b6d69]">({m.category})</span>
                      </p>
                      <p className="text-[11px] text-[#5b6d69]">
                        {m.cal} kcal • P {m.protein}g
                      </p>
                    </div>
                    <button type="button" onClick={() => removeMeal(m.uid)} className="text-[#d96941] p-1">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'progress' && (
          <div className="space-y-4">
            <div className="bg-white rounded-3xl p-4 shadow-sm border border-[#dce8e5] space-y-3">
              <h2 className="text-sm font-extrabold">Log Body Weight</h2>
              <div className="flex gap-2">
                <input
                  type="number"
                  step="0.1"
                  value={weightInput}
                  onChange={(e) => setWeightInput(e.target.value)}
                  placeholder={`Current: ${state.profile.weightKg} kg`}
                  className="flex-1 px-3 py-2.5 rounded-2xl bg-[#f4f7f6] text-xs outline-none"
                />
                <button
                  type="button"
                  onClick={logWeight}
                  className="px-4 py-2.5 rounded-2xl bg-[#3B8F84] text-white text-xs font-bold"
                >
                  Save
                </button>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-4 shadow-sm border border-[#dce8e5] space-y-2">
              <h3 className="text-sm font-extrabold">Workout History ({state.workoutHistory.length})</h3>
              {state.workoutHistory.length === 0 ? (
                <p className="text-xs text-[#5b6d69]">Complete today’s checklist to record your first session.</p>
              ) : (
                state.workoutHistory
                  .slice()
                  .reverse()
                  .map((h, i) => (
                    <div key={`${h.date}-${i}`} className="flex justify-between text-xs py-1.5 border-b border-[#edf3f1] last:border-0">
                      <span className="font-bold">{h.date}</span>
                      <span className="text-[#3B8F84] font-semibold">
                        {h.part} ({h.count} done)
                      </span>
                    </div>
                  ))
              )}
            </div>

            <div className="bg-white rounded-3xl p-4 shadow-sm border border-[#dce8e5]">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="w-full py-2.5 rounded-2xl bg-[#fdece5] text-[#d96941] text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset All App Data
                </button>
              ) : (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="flex-1 py-2.5 rounded-2xl bg-[#f4f7f6] text-xs font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      localStorage.removeItem(STORAGE_KEY);
                      setState(INITIAL_STATE);
                      setConfirmReset(false);
                    }}
                    className="flex-1 py-2.5 rounded-2xl bg-[#d96941] text-white text-xs font-bold"
                  >
                    Confirm Reset
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />

      <nav className="fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-[#dce8e5] z-20">
        <div className="max-w-lg mx-auto grid grid-cols-4 py-2">
          {[
            { id: 'home', label: 'Home', Icon: Home },
            { id: 'workouts', label: 'Workouts', Icon: Dumbbell },
            { id: 'nutrition', label: 'Nutrition', Icon: Utensils },
            { id: 'progress', label: 'Progress', Icon: TrendingUp },
          ].map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex flex-col items-center gap-1 py-1 text-[11px] font-bold ${
                  active ? 'text-[#3B8F84]' : 'text-[#5b6d69]'
                }`}
              >
                <Icon className="w-5 h-5" />
                {label}
              </button>
            );
          })}
        </div>
      </nav>

      {demoExercise && (
        <div className="fixed inset-0 z-40 bg-black/40 flex items-end sm:items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-5 space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-base font-extrabold">{demoExercise.name}</h3>
                <p className="text-xs text-[#5b6d69]">
                  {demoExercise.muscle} • {demoExercise.item}
                </p>
              </div>
              <button type="button" onClick={() => setDemoExercise(null)} className="p-2 rounded-xl bg-[#f4f7f6]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-[#f4f9f8] rounded-2xl p-4 flex justify-center">
              <StickManDemo height={112} name={demoExercise.name} width={160} />
            </div>
            <div className="space-y-1.5 text-xs">
              <p>
                <span className="font-bold text-[#3B8F84]">Form Tip:</span> {demoExercise.tip}
              </p>
              <p>
                <span className="font-bold text-[#d96941]">Avoid:</span> {demoExercise.mistake}
              </p>
            </div>
            <a
              href={`https://www.youtube.com/results?search_query=${encodeURIComponent(demoExercise.name + ' proper form home')}`}
              target="_blank"
              rel="noreferrer"
              className="w-full py-2.5 rounded-2xl bg-[#f4f7f6] text-xs font-bold flex items-center justify-center gap-1.5"
            >
              Watch Video Guide <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      )}

      {timerOpen && (
        <div className="fixed inset-0 z-40 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-3xl p-5 space-y-4 text-center">
            <div className="flex justify-between items-center">
              <span className="text-sm font-extrabold">{timerLabel}</span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    if (soundOn) stopAlarm();
                    setSoundOn((s) => !s);
                  }}
                  className="p-2 rounded-xl bg-[#f4f7f6]"
                  aria-label="Toggle Sound"
                >
                  {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopAlarm();
                    setTimerRunning(false);
                    setTimerOpen(false);
                  }}
                  className="p-2 rounded-xl bg-[#f4f7f6]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className={`text-5xl font-extrabold tabular-nums ${timerFinished ? 'text-[#d96941]' : 'text-[#3B8F84]'}`}>
              {formatTime(timerLeft)}
            </div>
            {isAlarmRinging && (
              <button
                type="button"
                onClick={() => {
                  stopAlarm();
                  setTimerFinished(false);
                }}
                className="w-full py-3 rounded-2xl bg-red-600 text-white text-sm font-extrabold shadow-lg animate-pulse"
              >
                Stop Alarm
              </button>
            )}
            <div className="flex justify-center gap-2">
              {[30, 60, 90, 120].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    stopAlarm();
                    setTimerRunning(false);
                    setTimerFinished(false);
                    setTimerPreset(s);
                    setTimerLeft(s);
                  }}
                  className="px-2.5 py-1 rounded-xl bg-[#f4f7f6] text-xs font-bold"
                >
                  {s}s
                </button>
              ))}
            </div>
            <div className="flex items-center justify-center gap-2 text-xs">
              <input
                type="number"
                min="0"
                max="59"
                value={customMin}
                onChange={(e) => setCustomMin(Number(e.target.value) || 0)}
                className="w-14 px-2 py-1 rounded-xl bg-[#f4f7f6] text-center"
              />
              <span>m</span>
              <input
                type="number"
                min="0"
                max="59"
                value={customSec}
                onChange={(e) => setCustomSec(Number(e.target.value) || 0)}
                className="w-14 px-2 py-1 rounded-xl bg-[#f4f7f6] text-center"
              />
              <span>s</span>
              <button
                type="button"
                onClick={() => {
                  stopAlarm();
                  const total = Math.max(5, customMin * 60 + customSec);
                  setTimerRunning(false);
                  setTimerFinished(false);
                  setTimerPreset(total);
                  setTimerLeft(total);
                }}
                className="px-2.5 py-1 rounded-xl bg-[#eef8f6] text-[#3B8F84] font-bold"
              >
                Set
              </button>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  stopAlarm();
                  setTimerFinished(false);
                  setTimerRunning((r) => !r);
                }}
                className="flex-1 py-3 rounded-2xl bg-[#3B8F84] text-white text-sm font-bold flex items-center justify-center gap-1.5"
              >
                {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {timerRunning ? 'Pause' : 'Start'}
              </button>
              <button
                type="button"
                onClick={() => {
                  stopAlarm();
                  setTimerRunning(false);
                  setTimerFinished(false);
                  setTimerLeft(timerPreset);
                }}
                className="px-4 py-3 rounded-2xl bg-[#f4f7f6] text-sm font-bold"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {aiOpen && (
        <div className="fixed inset-0 z-40 bg-black/40 flex items-end sm:items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-4 flex flex-col max-h-[80vh]">
            <div className="flex justify-between items-center pb-3 border-b border-[#dce8e5]">
              <h3 className="text-sm font-extrabold flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#d96941]" /> AI Coach
              </h3>
              <button type="button" onClick={() => setAiOpen(false)} className="p-1.5 rounded-xl bg-[#f4f7f6]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-3 space-y-2">
              {aiMessages.map((msg, i) => (
                <div
                  key={i}
                  className={`p-3 rounded-2xl text-xs max-w-[85%] ${
                    msg.role === 'user' ? 'ml-auto bg-[#3B8F84] text-white' : 'bg-[#f4f7f6] text-[#1a2624]'
                  }`}
                >
                  {msg.text}
                </div>
              ))}
            </div>
            <div className="pt-2 flex gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="p-2.5 rounded-2xl bg-[#fdece5] text-[#d96941]"
                aria-label="Upload meal photo"
              >
                <Camera className="w-4 h-4" />
              </button>
              <input
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendAiMessage()}
                placeholder="Ask about workouts or protein..."
                className="flex-1 px-3 py-2 rounded-2xl bg-[#f4f7f6] text-xs outline-none"
              />
              <button
                type="button"
                onClick={sendAiMessage}
                className="p-2.5 rounded-2xl bg-[#3B8F84] text-white"
                aria-label="Send"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {pendingPhoto && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-3xl p-4 space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-extrabold">Log Meal Photo</h3>
              <button type="button" onClick={() => setPendingPhoto(null)} className="p-1 rounded-xl bg-[#f4f7f6]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <img src={pendingPhoto.preview} alt="Meal preview" className="w-full h-36 object-cover rounded-2xl" />
            <input
              value={pendingPhoto.name}
              onChange={(e) => setPendingPhoto((p) => ({ ...p, name: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl bg-[#f4f7f6] text-xs font-bold"
            />
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { key: 'cal', label: 'Calories' },
                { key: 'protein', label: 'Protein (g)' },
                { key: 'carbs', label: 'Carbs (g)' },
                { key: 'fats', label: 'Fats (g)' },
              ].map(({ key, label }) => (
                <label key={key} className="block">
                  <span className="text-[10px] text-[#5b6d69]">{label}</span>
                  <input
                    type="number"
                    value={pendingPhoto[key]}
                    onChange={(e) => setPendingPhoto((p) => ({ ...p, [key]: Number(e.target.value) || 0 }))}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-[#f4f7f6] font-bold"
                  />
                </label>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                addMeal(pendingPhoto, foodCategory);
                setPendingPhoto(null);
              }}
              className="w-full py-2.5 rounded-2xl bg-[#3B8F84] text-white text-xs font-bold flex items-center justify-center gap-1"
            >
              <Check className="w-4 h-4" /> Add to {foodCategory}
            </button>
          </div>
        </div>
      )}

      {showProfileModal && (
        <div className="fixed inset-0 z-40 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-3xl p-5 space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-extrabold">Your Profile</h3>
              <button type="button" onClick={() => setShowProfileModal(false)} className="p-1.5 rounded-xl bg-[#f4f7f6]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              value={state.profile.name}
              onChange={(e) => setState((p) => ({ ...p, profile: { ...p.profile, name: e.target.value } }))}
              placeholder="Your Name"
              className="w-full px-3 py-2 rounded-xl bg-[#f4f7f6] text-xs"
            />
            <div className="grid grid-cols-3 gap-2 text-xs">
              <input
                type="number"
                value={state.profile.age}
                onChange={(e) => setState((p) => ({ ...p, profile: { ...p.profile, age: Number(e.target.value) || 24 } }))}
                placeholder="Age"
                className="px-2.5 py-2 rounded-xl bg-[#f4f7f6]"
              />
              <input
                type="number"
                value={state.profile.weightKg}
                onChange={(e) => setState((p) => ({ ...p, profile: { ...p.profile, weightKg: Number(e.target.value) || 70 } }))}
                placeholder="kg"
                className="px-2.5 py-2 rounded-xl bg-[#f4f7f6]"
              />
              <input
                type="number"
                value={state.profile.heightCm}
                onChange={(e) => setState((p) => ({ ...p, profile: { ...p.profile, heightCm: Number(e.target.value) || 172 } }))}
                placeholder="cm"
                className="px-2.5 py-2 rounded-xl bg-[#f4f7f6]"
              />
            </div>
            <select
              value={state.profile.goal}
              onChange={(e) => setState((p) => ({ ...p, profile: { ...p.profile, goal: e.target.value } }))}
              className="w-full px-3 py-2 rounded-xl bg-[#f4f7f6] text-xs font-bold"
            >
              <option>Muscle Building</option>
              <option>Weight Loss</option>
              <option>General Fitness</option>
            </select>
            <button
              type="button"
              onClick={() => setShowProfileModal(false)}
              className="w-full py-2.5 rounded-2xl bg-[#3B8F84] text-white text-xs font-bold"
            >
              Save Profile
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ApexHomeApp />
    </ErrorBoundary>
  );
}
