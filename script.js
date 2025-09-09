(function(){
  const LIMIT = 400;
  const WARN = 300;
  // caffeine mg and approximate base calories for each drink
  const DRINKS = {
    espresso: {mg:60, cal:5},
    americano: {mg:150, cal:5},
    cappuccino: {mg:80, cal:90},
    latte: {mg:100, cal:150},
    coldbrew: {mg:200, cal:5}
  };

  const totalEl = document.getElementById('total');
  const progressEl = document.getElementById('progress');
  const statusEl = document.getElementById('status');
  const logEl = document.getElementById('log');
  const calEl = document.getElementById('calories');

  const btnEsp = document.getElementById('espresso');
  const btnAmer = document.getElementById('americano');
  const btnCap = document.getElementById('cappuccino');
  const btnLatte = document.getElementById('latte');
  const btnCold = document.getElementById('coldbrew');
  const btnReset = document.getElementById('reset');
  const milkEl = document.getElementById('milk');
  const sugarEl = document.getElementById('sugar');

  let state = { total: 0, calories: 0, entries: [] };

  function load(){
    try{
      const raw = localStorage.getItem('caffeineState');
      if(raw){ state = JSON.parse(raw); }
    }catch(e){ console.warn('load failed', e); }
    // ensure calories exists for older saved states
    if(typeof state.calories === 'undefined'){
      state.calories = (state.entries || []).reduce((s, e) => s + (e.cal || 0), 0);
    }
    render();
  }

  function save(){
    try{ localStorage.setItem('caffeineState', JSON.stringify(state)); }catch(e){ console.warn('save failed', e); }
  }

  function add(type){
    const info = DRINKS[type];
    if(!info) return;
    const extras = {
      milk: !!(milkEl && milkEl.checked),
      sugar: !!(sugarEl && sugarEl.checked)
    };
    const extraCalories = (extras.milk ? 50 : 0) + (extras.sugar ? 16 : 0);
    const entry = {
      type,
      mg: info.mg,
      cal: info.cal + extraCalories,
      time: new Date().toISOString(),
      ...extras
    };
    state.entries.unshift(entry);
    state.total += info.mg;
    state.calories += entry.cal;
    save();
    render();
    animatePulse();
  }

  function reset(){
  state = { total:0, calories:0, entries:[] };
  if(milkEl) milkEl.checked = false;
  if(sugarEl) sugarEl.checked = false;
    save();
    render();
  }

  function prettyTime(iso){
    const d = new Date(iso);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function render(){
    totalEl.textContent = state.total;
  calEl.textContent = state.calories;
    const pct = Math.min((state.total / LIMIT) * 100, 100);
    progressEl.style.width = pct + '%';

    // color state
    progressEl.classList.remove('green','yellow','red');
    if(state.total > LIMIT) progressEl.classList.add('red');
    else if(state.total >= WARN) progressEl.classList.add('yellow');
    else progressEl.classList.add('green');

    // status text
    if(state.total > LIMIT) statusEl.textContent = `Over daily limit by ${state.total - LIMIT} mg — consider cutting back.`;
    else if(state.total >= WARN) statusEl.textContent = `Approaching limit: ${LIMIT - state.total} mg left.`;
    else statusEl.textContent = '';

    // log
    logEl.innerHTML = '';
    if(state.entries.length === 0){
      const li = document.createElement('li');
      li.textContent = 'No drinks logged yet.';
      li.style.color = '#6b7280';
      logEl.appendChild(li);
    } else {
      state.entries.forEach(e => {
        const li = document.createElement('li');
  const extras = [];
  if(e.milk) extras.push('milk');
  if(e.sugar) extras.push('sugar');
  const extraText = extras.length ? ` — with ${extras.join(', ')}` : '';
  li.textContent = `${e.type} • ${e.mg} mg • ${e.cal} kcal • ${prettyTime(e.time)}${extraText}`;
        logEl.appendChild(li);
      });
    }

    // accessibility: update aria-valuenow
    progressEl.setAttribute('aria-valuenow', Math.min(state.total, LIMIT));
  }

  function animatePulse(){
    document.querySelector('.app').animate([
      { transform: 'translateY(0)' },
      { transform: 'translateY(-4px)' },
      { transform: 'translateY(0)' }
    ], { duration: 220, easing: 'ease-out' });
  }

  // wire events
  btnEsp.addEventListener('click', () => add('espresso'));
  btnAmer.addEventListener('click', () => add('americano'));
  btnCap.addEventListener('click', () => add('cappuccino'));
  if(btnLatte) btnLatte.addEventListener('click', () => add('latte'));
  if(btnCold) btnCold.addEventListener('click', () => add('coldbrew'));
  btnReset.addEventListener('click', () => { if(confirm('Reset all logged drinks?')) reset(); });

  // keyboard shortcuts (E/A/C/R)
  window.addEventListener('keydown', (e) => {
    if(document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA') return;
    const k = e.key.toLowerCase();
  if(k === 'e') add('espresso');
  if(k === 'a') add('americano');
  if(k === 'c') add('cappuccino');
  if(k === 'l') add('latte');
  if(k === 'b') add('coldbrew');
    if(k === 'r') { if(confirm('Reset all logged drinks?')) reset(); }
  });

  // init
  load();
})();
