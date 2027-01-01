(() => {
  const KEY = "cafeOfMamaState_v1";
  const blank = () => ({
    name: "",
    mood: "",
    modelCategory: "",
    modelName: "",
    path: "",
    fightType: "",
    location: "",
    collection: "",
    items: [],
    secretItems: [],
    wordleAnswers: Array(6).fill(""),
    wordleCluesSolved: false,
    secretCodeVerified: false,
    secretVisited: false,
    payment: "At the counter"
  });
  let state = blank();
  try { state = {...blank(), ...JSON.parse(localStorage.getItem(KEY) || "{}")}; } catch {}
  const save = () => localStorage.setItem(KEY, JSON.stringify(state));
  window.CafeState = {
    get: () => state,
    set: (key, value) => { state[key] = value; save(); },
    toggleItem: item => { state.items = state.items.includes(item) ? state.items.filter(x => x !== item) : [...state.items, item]; save(); },
    reset: () => { state = blank(); save(); }
  };
})();