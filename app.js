(function(){
  "use strict";

  // ---------- Presets ----------
  // paceRange: target words-per-minute. pauseRatioRange: fraction of reading time that should be silence.
  // intonationRange: target pitch spread in semitones across a paragraph. energyRange: target loudness spread in dB.
  const PRESETS = [
    {id:'subtle', name:'Subtle Depth', tagline:'A natural, everyday lift — barely noticeable, always confident.', lo:-4, hi:-1, resonance:0.93,
      paceRange:[150,190], pauseRatioRange:[0.05,0.18], intonationRange:[3,7], energyRange:[8,16]},
    {id:'narrator', name:'Warm Narrator', tagline:'Smooth and even — built for storytelling and voiceover.', lo:-6, hi:-3, resonance:0.85,
      paceRange:[120,150], pauseRatioRange:[0.12,0.28], intonationRange:[5,10], energyRange:[10,18]},
    {id:'anchor', name:'Broadcast Anchor', tagline:'Clear, measured, and steady delivery.', lo:-6, hi:-4, resonance:0.82,
      paceRange:[150,175], pauseRatioRange:[0.05,0.15], intonationRange:[3,6], energyRange:[6,12]},
    {id:'bond', name:'Smooth & Low (Bond-inspired)', tagline:'Slow, low, and unhurried — the classic deep-voiced secret agent archetype.', lo:-9, hi:-6, resonance:0.72,
      paceRange:[95,125], pauseRatioRange:[0.18,0.35], intonationRange:[1.5,4], energyRange:[4,10]},
    {id:'rampal', name:'Brooding & Intense (Arjun Rampal-inspired)', tagline:'Low, unhurried and quietly menacing — restrained power with a slight edge of intensity.', lo:-8, hi:-5, resonance:0.76,
      paceRange:[100,130], pauseRatioRange:[0.15,0.32], intonationRange:[2,5], energyRange:[6,13]},
    {id:'trailer', name:'Trailer Voice', tagline:'Maximum gravity, for dramatic effect only.', lo:-12, hi:-8, resonance:0.65,
      paceRange:[70,100], pauseRatioRange:[0.25,0.45], intonationRange:[1,4], energyRange:[12,22]},
    {id:'custom', name:'Custom', tagline:'Set your own target depth and tolerance.', lo:-8, hi:-4, resonance:0.85,
      paceRange:[120,170], pauseRatioRange:[0.1,0.25], intonationRange:[3,8], energyRange:[8,16]}
  ];

  let currentPreset = null;
  let presetProgress = {}; // id -> {best, deliveryBest}

  // ---------- Reading practice scripts (original text, written for this tool) ----------
  const SCRIPTS = {
    subtle: [
      "Hey, thanks for jumping on the call a bit early. I wanted to walk you through where things stand before the rest of the team joins. We wrapped up the first round of testing last week, and overall the results were pretty encouraging. There's a short list of fixes left, nothing major, and I think we can have the next version ready well before the deadline.",
      "So I finally got around to cleaning out the garage this weekend, and it took way longer than I expected. There were boxes back there I hadn't opened in years, half of it stuff I forgot we even owned. By the end I had three piles: keep, donate, and absolutely no idea why we kept this. Still feels good to have the space back, though.",
      "Quick update before the meeting starts. The vendor got back to us this morning, and the new pricing looks reasonable, a bit lower than what we budgeted for actually. I've forwarded the contract to legal for a once-over, and should hear back by Thursday. If everything checks out, we could have this signed and moving by next week."
    ],
    narrator: [
      "Long before the town had a name, there was only the river and the pine trees leaning over it, listening. Every autumn, the old fisherman would walk the bank at dusk, counting the lights that flickered on across the water, one house at a time, like stars deciding where to land. He never fished after dark. He said the river kept its own stories then, and a wise man let it tell them in peace.",
      "There's a particular kind of quiet that settles over a kitchen just after the bread comes out of the oven, that first hush before anyone reaches for the knife. My grandmother used to say that silence was the bread thanking the fire. I never quite believed her, but I never once interrupted it either. Some mornings, decades later, I still wait those extra few seconds before I cut the loaf.",
      "The lighthouse keeper had only one rule, passed down from the keeper before him: never let the lamp go dark, not for a storm, not for grief, not for anything the sea could throw at the cliffs. So when the great gale came that November, the light up on the point never once flickered. Ships passing that week never knew how close they'd come to the rocks."
    ],
    anchor: [
      "Good evening. Tonight, city officials confirmed that construction on the new transit line will begin ahead of schedule, with crews expected on site by the end of the month. Local business owners along the route have voiced mixed reactions, citing both the long-term benefits and the short-term disruption to foot traffic. We'll have a full report from the scene coming up after the break.",
      "Officials at the regional water authority say the recent dry spell has pushed reservoir levels to their lowest point in nearly a decade. Residents are being asked to limit outdoor watering to two days a week starting Monday. Authorities stress this is a precautionary measure, not an emergency, and say levels typically recover with seasonal rainfall.",
      "A community center downtown reopened its doors today after an eighteen-month renovation, bringing back a gymnasium, a library wing, and a new kitchen space for after-school programs. Organizers say the project came in under budget, thanks largely to a wave of volunteer labor from local trade unions."
    ],
    bond: [
      "The message arrived at midnight, unsigned, three lines long. By the time anyone thought to trace it, the sender was already three borders away. There are people who disappear by accident, and people who disappear on purpose, and only one of those kinds ever comes back exactly when they intend to. Walking into that embassy, I had a feeling I already knew which kind I was dealing with.",
      "Nobody in that room knew who I worked for, which suited me fine, since most nights I wasn't entirely sure myself. The contact was late, which meant either caution or trouble, and in this line of work the two were rarely worth telling apart. I ordered a drink I had no intention of finishing and watched the door the way you watch weather rolling in over water.",
      "The vault had three locks and one very confident guard, which made it, by the standards of my evening, almost relaxing. I'd been told the documents inside were worthless, which was usually a reliable sign that they were anything but. Somewhere above me, a clock was already counting down to a meeting I had no intention of attending."
    ],
    rampal: [
      "I don't raise my voice. I never have. The ones who shout are the ones who are afraid of being ignored. I would rather you lean in, wondering what I said, than hear every word and forget it by morning. Silence is not empty. It is simply patient, and I have always been very good at waiting.",
      "You think you know what I want, but wanting is a loud thing, and I have been quiet for a long time. Some men build empires so people will notice them. Others build them so no one dares to look away. I have no need to be noticed. I only need you to remember, when the night is long, that I was always in the room.",
      "There was a time I believed that anger was power. It took me years to learn it was only noise. Real power is stillness: the pause before the answer, the look that lasts a second too long. So let me ask you once, calmly, and I would think carefully before you reply."
    ],
    trailer: [
      "In a world rebuilding from the ashes of its own ambition, one decision will determine everything that follows. Some will call it madness. Others will call it the only choice left. This winter, humanity's last gamble begins, and there is no version of tomorrow where everyone survives to see it.",
      "They said the mountain could never be crossed. They said the storm would take everyone who tried. They were wrong about almost everything, except the part where it would cost them more than they ever imagined. One journey. One impossible choice. Everything ends where it began.",
      "Every empire falls eventually, but few of them fall on purpose. This summer, the line between hero and architect of ruin gets thinner than anyone expected. Some legacies are built. Others are demolished, one truth at a time."
    ]
  };
  SCRIPTS.custom = [].concat(SCRIPTS.subtle, SCRIPTS.narrator, SCRIPTS.anchor, SCRIPTS.bond);

  // ---------- DOM ----------
  const $ = (id) => document.getElementById(id);
  const spectrumCanvas = $('spectrum');
  const sctx = spectrumCanvas.getContext('2d');
  const pitchValueEl = $('pitchValue');
  const noteValueEl = $('noteValue');
  const scoreRing = $('scoreRing');
  const scoreNumberEl = $('scoreNumber');
  const depthZoneEl = $('depthZone');
  const depthMarkerEl = $('depthMarker');
  const depthBaselineEl = $('depthBaseline');
  const depthShiftLabel = $('depthShiftLabel');
  const feedbackText = $('feedbackText');
  const micBtn = $('micBtn');
  const calibrateBtn = $('calibrateBtn');
  const calibPromptBox = $('calibPromptBox');
  const calibCountdown = $('calibCountdown');
  const baselineInfo = $('baselineInfo');
  const statusDot = $('statusDot');
  const statusLabel = $('statusLabel');
  const presetActiveLabel = $('presetActiveLabel');
  const presetListEl = $('presetList');
  const customControls = $('customControls');
  const customDepth = $('customDepth');
  const customTolerance = $('customTolerance');
  const customDepthLabel = $('customDepthLabel');
  const customToleranceLabel = $('customToleranceLabel');
  const avgScoreEl = $('avgScore');
  const peakScoreEl = $('peakScore');
  const bestScoreDisplayEl = $('bestScoreDisplay');
  const errorBanner = $('errorBanner');
  const RING_CIRC = 2 * Math.PI * 38;

  const readingDisabledNote = $('readingDisabledNote');
  const readingArea = $('readingArea');
  const readingPresetLabel = $('readingPresetLabel');
  const scriptBox = $('scriptBox');
  const newScriptBtn = $('newScriptBtn');
  const readBtn = $('readBtn');
  const readingTimer = $('readingTimer');
  const readingElapsedEl = $('readingElapsed');
  const resultsEmpty = $('resultsEmpty');
  const resultsBox = $('resultsBox');
  const deliveryNumberEl = $('deliveryNumber');
  const deliveryBestDisplayEl = $('deliveryBestDisplay');
  const deliveryFeedbackEl = $('deliveryFeedback');
  const tryAgainBtn = $('tryAgainBtn');
  const contourWrap = $('contourWrap');
  const contourCanvas = $('contourCanvas');
  const restNote = $('restNote');
  const restText = $('restText');
  const restDismiss = $('restDismiss');
  const tabPractice = $('tabPractice');
  const tabProgress = $('tabProgress');
  const viewPractice = $('viewPractice');
  const viewProgress = $('viewProgress');
  const progCount = $('progCount');
  const progEmpty = $('progEmpty');
  const progBody = $('progBody');
  const progPreset = $('progPreset');
  const progChips = $('progChips');
  const statSessions = $('statSessions');
  const statStreak = $('statStreak');
  const statBest = $('statBest');
  const statTrend = $('statTrend');
  const trendCanvas = $('trendCanvas');
  const trendLegend = $('trendLegend');
  const sessionRows = $('sessionRows');
  const exportBtn = $('exportBtn');
  const clearBtn = $('clearBtn');
  const noiseNote = $('noiseNote');
  const playBtn = $('playBtn');
  const saveClipBtn = $('saveClipBtn');
  const refBtn = $('refBtn');
  const refClearBtn = $('refClearBtn');
  const refFile = $('refFile');
  const refNote = $('refNote');
  const tabWarmup = $('tabWarmup');
  const guideBtn = $('guideBtn');
  const tourEl = $('tour');
  const tourStepLabel = $('tourStepLabel');
  const tourTitle = $('tourTitle');
  const tourBody = $('tourBody');
  const tourDots = $('tourDots');
  const tourSkip = $('tourSkip');
  const tourGo = $('tourGo');
  const tourBack = $('tourBack');
  const tourNext = $('tourNext');
  const viewWarmup = $('viewWarmup');
  const profileSelect = $('profileSelect');
  const profileNewBtn = $('profileNewBtn');
  const profileDelBtn = $('profileDelBtn');
  const profileAdd = $('profileAdd');
  const profileName = $('profileName');
  const profileSaveBtn = $('profileSaveBtn');
  const profileCancelBtn = $('profileCancelBtn');
  const phraseBox = $('phraseBox');
  const phraseToggle = $('phraseToggle');
  const phraseList = $('phraseList');
  const warmStatus = $('warmStatus');
  const warmSteps = $('warmSteps');
  const warmTitle = $('warmTitle');
  const warmText = $('warmText');
  const warmTimer = $('warmTimer');
  const warmPitch = $('warmPitch');
  const warmBar = $('warmBar');
  const warmSummary = $('warmSummary');
  const warmStartBtn = $('warmStartBtn');
  const warmSkipBtn = $('warmSkipBtn');
  const metricEls = {
    pace: {fill:$('fillPace'), score:$('scorePace'), detail:$('detailPace')},
    pause: {fill:$('fillPause'), score:$('scorePause'), detail:$('detailPause')},
    intonation: {fill:$('fillIntonation'), score:$('scoreIntonation'), detail:$('detailIntonation')},
    energy: {fill:$('fillEnergy'), score:$('scoreEnergy'), detail:$('detailEnergy')},
    steadiness: {fill:$('fillSteadiness'), score:$('scoreSteadiness'), detail:$('detailSteadiness')}
  };

  function showError(msg){
    errorBanner.textContent = msg;
    errorBanner.classList.add('show');
  }
  function clearError(){
    errorBanner.classList.remove('show');
    errorBanner.textContent = '';
  }

  // ---------- Storage helpers ----------
  // Uses the artifact storage API when present (claude.ai preview); otherwise falls back to
  // the browser's own localStorage (when the file is opened directly in a tab).
  const store = {
    async get(key){
      try{
        if(window.storage && window.storage.get){
          const r = await window.storage.get(key, false);
          if(r && r.value != null) return r.value;
        }
      }catch(e){}
      try{ return window.localStorage.getItem('vda:'+key); }catch(e){ return null; }
    },
    async set(key, val){
      try{
        if(window.storage && window.storage.set){
          await window.storage.set(key, val, false);
          return;
        }
      }catch(e){}
      try{ window.localStorage.setItem('vda:'+key, val); }catch(e){}
    }
  };
  async function loadJSON(key, fallback){
    try{
      const raw = await store.get(key);
      return raw ? JSON.parse(raw) : fallback;
    }catch(e){ return fallback; }
  }
  async function loadBaseline(){ return loadJSON('baseline', null); }
  async function saveBaseline(data){ await store.set('baseline', JSON.stringify(data)); }
  async function loadProgress(){ return loadJSON('progress', {}); }
  async function saveProgress(data){ await store.set('progress', JSON.stringify(data)); }
  async function loadHistory(){
    const h = await loadJSON('history', []);
    return Array.isArray(h) ? h : [];
  }
  async function saveHistory(){ await store.set('history', JSON.stringify(history)); }

  // ---------- Note naming ----------
  const NOTE_NAMES = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
  function freqToNote(freq){
    if(!freq || freq<=0) return '--';
    const midi = Math.round(12*Math.log2(freq/440)+69);
    const name = NOTE_NAMES[((midi%12)+12)%12];
    const octave = Math.floor(midi/12)-1;
    return name + octave;
  }

  function clamp(v,a,b){ return Math.max(a, Math.min(b,v)); }
  function median(arr){
    if(arr.length===0) return 0;
    const s = arr.slice().sort((a,b)=>a-b);
    const mid = Math.floor(s.length/2);
    return s.length%2 ? s[mid] : (s[mid-1]+s[mid])/2;
  }

  // ---------- Audio state ----------
  let audioCtx=null, analyser=null, micStream=null, sourceNode=null;
  let freqData=null, timeData=null;
  let running=false;
  let rafId=null;

  let smoothedF0=0, hasVoice=false;
  let smoothedCentroid=0;
  let recentShifts=[]; // for stability
  let smoothedScore=0;
  let sess = {n:0, sum:0, peak:0, first:0, last:0}; // running live-session totals
  let lastProgressSave=0;
  let history=[]; // saved sessions: readings and live summaries
  const REST_MS = 15*60*1000;
  let restAnchor = 0, restShown = false;
  let lastContourDraw = 0;
  let noiseProbe = null;      // {start, vals} while the room-noise check is running
  let playingClip = false;    // true while a recording is playing back (live scoring pauses)
  let refTarget = null;       // target learned from an uploaded clip

  let baseline=null; // active profile's calibration: {f0, centroid, calibratedAt}
  let profiles = {active:'default', items:{default:{name:'Default', baseline:null}}};
  let calibrating=false;
  let calibSamples=[];
  let calibTimer=null;

  // ---------- Pitch detection (YIN) ----------
  // x: mono samples at sample rate sr (already reduced to roughly 16 kHz). Returns Hz, or -1 if unvoiced.
  function yinPitch(x, sr){
    const N = x.length;
    const tauMax = Math.min(Math.floor(sr/55), Math.floor(N/2));
    const tauMin = Math.max(2, Math.floor(sr/600));
    const W = N - tauMax;
    if(W < 32 || tauMax <= tauMin+2) return -1;
    const d = new Float32Array(tauMax+1);
    for(let tau=1; tau<=tauMax; tau++){
      let sum = 0;
      for(let j=0;j<W;j++){ const v = x[j]-x[j+tau]; sum += v*v; }
      d[tau] = sum;
    }
    // cumulative mean normalised difference: removes the bias towards very short lags
    const cm = new Float32Array(tauMax+1);
    cm[0] = 1;
    let run = 0;
    for(let tau=1; tau<=tauMax; tau++){
      run += d[tau];
      cm[tau] = run > 0 ? d[tau]*tau/run : 1;
    }
    let tau = -1;
    for(let t=tauMin; t<tauMax; t++){
      if(cm[t] < 0.15){
        while(t+1 < tauMax && cm[t+1] < cm[t]) t++;
        tau = t; break;
      }
    }
    if(tau < 0){ // no clear dip: accept the deepest one only if it is reasonably convincing
      let best = tauMin;
      for(let t=tauMin; t<tauMax; t++){ if(cm[t] < cm[best]) best = t; }
      if(cm[best] < 0.25) tau = best; else return -1;
    }
    let better = tau;
    if(tau > 1 && tau < tauMax){
      const s0 = cm[tau-1], s1 = cm[tau], s2 = cm[tau+1];
      const den = 2*(2*s1 - s2 - s0);
      if(den !== 0) better = tau + (s2 - s0)/den;
    }
    const f = sr/better;
    return (f >= 55 && f <= 600) ? f : -1;
  }

  // Block-average down to roughly 16 kHz (a crude low-pass, which is all pitch needs), then run YIN.
  function detectPitch(buf, sampleRate){
    let sum = 0;
    for(let i=0;i<buf.length;i++){ sum += buf[i]*buf[i]; }
    if(Math.sqrt(sum/buf.length) < 0.012) return -1; // too quiet
    const factor = Math.max(1, Math.floor(sampleRate/16000));
    const n = Math.floor(buf.length/factor);
    const x = new Float32Array(n);
    for(let i=0;i<n;i++){
      let a = 0;
      for(let k=0;k<factor;k++) a += buf[i*factor+k];
      x[i] = a/factor;
    }
    return yinPitch(x, sampleRate/factor);
  }

  function spectralCentroid(freqByteArr, sampleRate, fftSize, maxFreq){
    const nyquist = sampleRate/2;
    const binCount = freqByteArr.length;
    const maxBin = Math.min(binCount, Math.floor(maxFreq/nyquist*binCount));
    let weighted=0, total=0;
    for(let i=1;i<maxBin;i++){
      const mag = freqByteArr[i];
      const freq = i*nyquist/binCount;
      weighted += mag*freq;
      total += mag;
    }
    if(total<=0) return 0;
    return weighted/total;
  }

  // ---------- Spectrum drawing (LED-bar style) ----------
  function drawSpectrum(freqByteArr, sampleRate, binCount){
    const w = spectrumCanvas.width, h = spectrumCanvas.height;
    sctx.clearRect(0,0,w,h);
    const nBands = 48;
    const minF=80, maxF=8000;
    const nyquist = sampleRate/2;
    const gap=2;
    const barW = (w - gap*(nBands-1)) / nBands;
    const segH = 5, segGap=2;
    const nSeg = Math.floor(h/(segH+segGap));

    for(let b=0;b<nBands;b++){
      const f0 = minF*Math.pow(maxF/minF, b/nBands);
      const f1 = minF*Math.pow(maxF/minF, (b+1)/nBands);
      let bin0 = Math.floor(f0/nyquist*binCount);
      let bin1 = Math.max(bin0+1, Math.floor(f1/nyquist*binCount));
      bin1 = Math.min(bin1, binCount);
      let sum=0, count=0;
      for(let i=bin0;i<bin1;i++){ sum += freqByteArr[i]||0; count++; }
      const avg = count>0 ? sum/count : 0;
      const norm = clamp(avg/200, 0, 1);
      const lit = Math.round(norm*nSeg);
      const x = b*(barW+gap);
      for(let s=0;s<nSeg;s++){
        const y = h - (s+1)*(segH+segGap);
        let color;
        if(s < lit){
          const frac = s/nSeg;
          color = frac < 0.6 ? '#2f8f63' : (frac < 0.85 ? '#46e89a' : '#f2a93b');
        } else {
          color = '#1a1d20';
        }
        sctx.fillStyle = color;
        sctx.fillRect(x, y, barW, segH);
      }
    }
  }

  // ---------- Preset UI ----------
  function getActivePresetDef(){
    if(!currentPreset) return null;
    if(currentPreset === 'custom'){
      const depth = parseInt(customDepth.value,10);
      const tol = parseInt(customTolerance.value,10);
      const resonance = clamp(1 - depth/22, 0.55, 0.95);
      const paceLo = clamp(178 - depth*7, 70, 175);
      const paceHi = paceLo + 30;
      const pauseLo = clamp(0.06 + depth*0.018, 0.05, 0.4);
      const pauseHi = pauseLo + 0.15;
      const intonLo = clamp(6 - depth*0.35, 1, 6);
      const intonHi = intonLo + 3;
      const energyLo = clamp(6 + depth*0.6, 4, 18);
      const energyHi = energyLo + 8;
      return {id:'custom', name:'Custom', lo:-(depth+tol), hi:-(depth-tol), resonance,
        paceRange:[paceLo,paceHi], pauseRatioRange:[pauseLo,pauseHi], intonationRange:[intonLo,intonHi], energyRange:[energyLo,energyHi]};
    }
    if(currentPreset === 'ref') return getRefDef();
    return PRESETS.find(p=>p.id===currentPreset);
  }


  function renderPresetList(){
    presetListEl.innerHTML = '';
    listPresets().forEach(p=>{
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'preset-card' + (currentPreset===p.id ? ' active':'');
      const prog = presetProgress[p.id];
      const bestStr = prog && prog.best ? ('Best ' + Math.round(prog.best)) : '';
      const rangeStr = p.id==='custom' ? '' : ('Target: ' + p.lo + ' to ' + p.hi + ' semitones below baseline');
      card.innerHTML =
        '<div class="preset-name"><span>'+p.name+'</span><span class="preset-best">'+bestStr+'</span></div>'+
        '<div class="preset-tagline">'+p.tagline+'</div>'+
        (rangeStr ? '<div class="preset-range">'+rangeStr+'</div>' : '');
      card.addEventListener('click', ()=> selectPreset(p.id));
      presetListEl.appendChild(card);
    });
    customControls.classList.toggle('show', currentPreset==='custom');
  }

  function selectPreset(id){
    logLiveSession(); // save the previous preset's live session before switching
    currentPreset = id;
    sess = {n:0, sum:0, peak:0, first:0, last:0};
    avgScoreEl.textContent = '--';
    peakScoreEl.textContent = '--';
    const def = getActivePresetDef();
    presetActiveLabel.textContent = def ? def.name : 'No preset selected';
    const prog = presetProgress[id];
    bestScoreDisplayEl.textContent = (prog && prog.best) ? Math.round(prog.best) : '--';
    renderPresetList();
    updateDepthZoneVisual();

    if(readingActive) cancelReadingSession();
    clearClip();
    pickRandomScript(id);
    resultsEmpty.style.display = 'block';
    resultsBox.style.display = 'none';
    contourWrap.classList.remove('show');
    refreshReadingPanelVisibility();
  }

  customDepth.addEventListener('input', ()=>{
    customDepthLabel.textContent = customDepth.value;
    if(currentPreset==='custom'){ updateDepthZoneVisual(); }
  });
  customTolerance.addEventListener('input', ()=>{
    customToleranceLabel.textContent = customTolerance.value;
    if(currentPreset==='custom'){ updateDepthZoneVisual(); }
  });

  // Depth track maps semitone shift range [-16 .. +4] across the bar width
  const TRACK_MIN = -16, TRACK_MAX = 4;
  function shiftToPercent(shift){
    return clamp((shift - TRACK_MIN) / (TRACK_MAX - TRACK_MIN) * 100, 0, 100);
  }
  function updateDepthZoneVisual(){
    const def = getActivePresetDef();
    const baselinePct = shiftToPercent(0);
    depthBaselineEl.style.left = baselinePct + '%';
    if(!def) { depthZoneEl.style.left='0%'; depthZoneEl.style.width='0%'; return; }
    const leftPct = shiftToPercent(def.lo);
    const rightPct = shiftToPercent(def.hi);
    depthZoneEl.style.left = leftPct + '%';
    depthZoneEl.style.width = Math.max(1, rightPct-leftPct) + '%';
  }

  // ---------- Scoring ----------
  function pitchScoreFn(shift, lo, hi){
    if(shift>=lo && shift<=hi) return 100;
    if(shift>hi){ return clamp(100 - (shift-hi)*22, 0, 100); }
    return clamp(100 - (lo-shift)*12, 0, 100);
  }
  function resonanceScoreFn(ratio, target){
    if(ratio<=target) return 100;
    return clamp(100 - (ratio-target)*280, 0, 100);
  }
  function stabilityScoreFn(shifts){
    if(shifts.length<4) return 80;
    const mean = shifts.reduce((a,b)=>a+b,0)/shifts.length;
    const variance = shifts.reduce((a,b)=>a+(b-mean)*(b-mean),0)/shifts.length;
    const stdev = Math.sqrt(variance);
    return clamp(100 - stdev*18, 0, 100);
  }

  function pickFeedback(overall, pScore, rScore, sScore, shift, def){
    if(!hasVoice) return 'Keep talking — listening for your voice...';
    if(overall>=85) return "Excellent — that's the tone you're aiming for. Hold it.";
    const lowest = Math.min(pScore, rScore, sScore);
    if(lowest===pScore){
      if(shift > def.hi) return "You're above target — relax your throat and let the pitch sink, like a cello settling onto its lowest string.";
      return "You've gone past the target zone — make sure this still feels relaxed, not forced or strained.";
    }
    if(lowest===rScore){
      return 'Open up your throat and chest — aim the sound lower in your body, like the difference between a violin and a cello.';
    }
    return 'Smooth it out — a steady, even tone reads as more confident than one that wavers.';
  }

  // ---------- Reading practice: scripts ----------
  function pickRandomScript(presetId){
    const pool = SCRIPTS[presetId] || SCRIPTS.custom;
    const text = pool[Math.floor(Math.random()*pool.length)];
    currentScriptText = text;
    currentScriptWordCount = text.trim().split(/\s+/).length;
    if(scriptBox) scriptBox.textContent = text;
  }

  function refreshReadingPanelVisibility(){
    const ready = !!(baseline && currentPreset && running);
    readingDisabledNote.style.display = ready ? 'none' : 'block';
    readingArea.style.display = ready ? 'block' : 'none';
    if(ready){
      const def = getActivePresetDef();
      readingPresetLabel.textContent = def ? def.name : '';
      if(!currentScriptText) pickRandomScript(currentPreset);
      const prog = presetProgress[currentPreset] || {};
      deliveryBestDisplayEl.textContent = prog.deliveryBest ? Math.round(prog.deliveryBest) : '--';
    }
  }

  function cancelReadingSession(){
    readingActive = false;
    discardRecording();
    readingF0Frames = [];
    readingRmsFrames = [];
    readBtn.textContent = 'Start reading';
    newScriptBtn.disabled = false;
    readingTimer.classList.remove('show');
    contourWrap.classList.remove('show');
  }

  // ---------- Canvas helper (crisp on high-DPI screens) ----------
  function prepCanvas(cv){
    const rect = cv.getBoundingClientRect();
    if(rect.width < 10 || rect.height < 10) return null;
    const dpr = window.devicePixelRatio || 1;
    cv.width = Math.round(rect.width * dpr);
    cv.height = Math.round(rect.height * dpr);
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr,0,0,dpr,0,0);
    return {ctx, w: rect.width, h: rect.height};
  }

  // ---------- Reading practice: capture state ----------
  let currentScriptText = '';
  let currentScriptWordCount = 0;
  let readingActive = false;
  let readingStartPerf = 0;
  let readingF0Frames = []; // {t, f0} voiced frames only
  let readingRmsFrames = []; // {t, rms} every frame
  let silenceRms = 0.018; // raised automatically when the room is noisy
  const MIN_PAUSE_MS = 250;

  function computeRMS(buf){
    let sum=0;
    for(let i=0;i<buf.length;i++){ sum += buf[i]*buf[i]; }
    return Math.sqrt(sum/buf.length);
  }

  function rangeScore(value, lo, hi, slope){
    if(value>=lo && value<=hi) return 100;
    if(value>hi) return clamp(100-(value-hi)*slope, 0, 100);
    return clamp(100-(lo-value)*slope, 0, 100);
  }

  // Drop silence before the first word (and, when finished, after the last) so the time you
  // spend clicking buttons does not count as slow pace or pausing.
  function trimSilence(frames, trailing, thr){
    thr = thr || silenceRms;
    let a = 0, b = frames.length-1;
    while(a < frames.length && frames[a].rms < thr) a++;
    if(a >= frames.length) return null;
    if(trailing){ while(b > a && frames[b].rms < thr) b--; }
    return frames.slice(a, b+1);
  }

  // Silent stretches of at least MIN_PAUSE_MS, as {s, e} in performance.now() milliseconds.
  function computePauseSpans(frames, thr, minMs){
    thr = thr || silenceRms;
    minMs = minMs || MIN_PAUSE_MS;
    const spans = [];
    let cur = null;
    for(let i=0;i<frames.length;i++){
      const silent = frames[i].rms < thr;
      if(silent && cur===null) cur = frames[i].t;
      if(!silent && cur!==null){
        if(frames[i].t - cur >= minMs) spans.push({s:cur, e:frames[i].t});
        cur = null;
      }
    }
    if(cur!==null){
      const last = frames[frames.length-1].t;
      if(last - cur >= minMs) spans.push({s:cur, e:last});
    }
    return spans;
  }

  function computeDeliveryResults(def){
    const frames = trimSilence(readingRmsFrames, true);
    if(!frames || frames.length < 15) return null;
    const t0 = frames[0].t, t1 = frames[frames.length-1].t;
    const durationSec = Math.max(0.5, (t1-t0)/1000);
    const wpm = currentScriptWordCount / (durationSec/60);

    const spans = computePauseSpans(frames);
    const totalPauseMs = spans.reduce((a,s)=>a+(s.e-s.s), 0);
    const pauseRatio = clamp(totalPauseMs/(durationSec*1000), 0, 1);

    const f0vals = readingF0Frames.filter(f=>f.t>=t0 && f.t<=t1).map(f=>f.f0);
    let intonSpread = 0;
    if(f0vals.length>6){
      const med = median(f0vals);
      const semis = f0vals.map(f=>12*Math.log2(f/med)).sort((a,b)=>a-b);
      const p10 = semis[Math.floor(semis.length*0.1)];
      const p90 = semis[Math.floor(semis.length*0.9)];
      intonSpread = p90-p10;
    }

    const rmsVals = frames.map(f=>f.rms).filter(r=>r>0.001);
    let energySpread = 0;
    if(rmsVals.length>6){
      const dbs = rmsVals.map(r=>20*Math.log10(r)).sort((a,b)=>a-b);
      const p10 = dbs[Math.floor(dbs.length*0.1)];
      const p90 = dbs[Math.floor(dbs.length*0.9)];
      energySpread = p90-p10;
    }

    let jitterSum=0, jitterCount=0;
    for(let i=1;i<f0vals.length;i++){ jitterSum += Math.abs(f0vals[i]-f0vals[i-1]); jitterCount++; }
    const meanF0 = f0vals.length ? f0vals.reduce((a,b)=>a+b,0)/f0vals.length : 0;
    const jitterPct = (jitterCount>0 && meanF0>0) ? (jitterSum/jitterCount)/meanF0 : 0;

    let shimmerSum=0, shimmerCount=0;
    for(let i=1;i<rmsVals.length;i++){ shimmerSum += Math.abs(rmsVals[i]-rmsVals[i-1]); shimmerCount++; }
    const meanRms = rmsVals.length ? rmsVals.reduce((a,b)=>a+b,0)/rmsVals.length : 0;
    const shimmerPct = (shimmerCount>0 && meanRms>0) ? (shimmerSum/shimmerCount)/meanRms : 0;

    const paceScore = rangeScore(wpm, def.paceRange[0], def.paceRange[1], 1.6);
    const pauseScore = rangeScore(pauseRatio, def.pauseRatioRange[0], def.pauseRatioRange[1], 220);
    const intonationScore = rangeScore(intonSpread, def.intonationRange[0], def.intonationRange[1], 14);
    const energyScore = rangeScore(energySpread, def.energyRange[0], def.energyRange[1], 9);
    const steadinessScore = clamp(100 - jitterPct*420 - shimmerPct*160, 0, 100);

    const overall = paceScore*0.25 + pauseScore*0.15 + intonationScore*0.25 + energyScore*0.20 + steadinessScore*0.15;

    return {wpm, pauseRatio, intonSpread, energySpread, jitterPct, shimmerPct,
      paceScore, pauseScore, intonationScore, energyScore, steadinessScore, overall, def,
      durationSec, t0, t1, frames};
  }

  function fillColor(score){
    return score>=80 ? '#46e89a' : (score>=50 ? '#f2a93b' : '#ff6452');
  }

  // ---------- Pitch contour: drawn live while reading, then kept for the finished reading ----------
  function drawContour(f0frames, spans, t0, t1, def){
    const c = prepCanvas(contourCanvas);
    if(!c) return;
    const ctx = c.ctx, w = c.w, h = c.h;
    ctx.clearRect(0, 0, w, h);
    const padL = 34, padR = 8, padT = 8, padB = 8;
    const pw = w - padL - padR, ph = h - padT - padB;
    const totalMs = Math.max(4000, t1 - t0);

    if(f0frames.length < 5){
      ctx.fillStyle = '#8d9198';
      ctx.font = '12px "JetBrains Mono", monospace';
      ctx.fillText('Listening for your pitch...', padL, h/2);
      return;
    }

    const med = median(f0frames.map(f=>f.f0));
    const pts = [];
    const K = 4; // light moving average, for display only
    for(let i=0;i<f0frames.length;i++){
      let sum = 0, n = 0;
      for(let j=Math.max(0,i-K); j<=Math.min(f0frames.length-1,i+K); j++){ sum += f0frames[j].f0; n++; }
      pts.push({t: f0frames[i].t, st: 12*Math.log2((sum/n)/med)});
    }
    let maxAbs = 0;
    for(const p of pts){ if(Math.abs(p.st) > maxAbs) maxAbs = Math.abs(p.st); }
    const ymax = Math.min(14, Math.max(6, Math.ceil(maxAbs/2)*2));

    const X = (t)=> padL + ((t - t0)/totalMs)*pw;
    const Y = (st)=> padT + (1 - (st + ymax)/(2*ymax))*ph;

    ctx.fillStyle = 'rgba(242,169,59,0.14)'; // pauses
    for(const s of spans){
      const xa = Math.max(padL, X(s.s)), xb = Math.min(padL+pw, X(s.e));
      if(xb > xa) ctx.fillRect(xa, padT, xb-xa, ph);
    }

    if(def){ // target band: the spread is measured p90 to p10, so show +/- half the upper limit
      const half = Math.min(def.intonationRange[1]/2, ymax);
      ctx.fillStyle = 'rgba(70,232,154,0.10)';
      ctx.fillRect(padL, Y(half), pw, Y(-half) - Y(half));
    }

    ctx.strokeStyle = '#2a2e33'; ctx.lineWidth = 1; ctx.setLineDash([4,4]);
    ctx.beginPath(); ctx.moveTo(padL, Y(0)); ctx.lineTo(padL+pw, Y(0)); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#8d9198'; ctx.font = '10px "JetBrains Mono", monospace'; ctx.textAlign = 'right';
    ctx.fillText('+'+ymax, padL-5, padT+8);
    ctx.fillText('0', padL-5, Y(0)+3);
    ctx.fillText('-'+ymax, padL-5, padT+ph);
    ctx.textAlign = 'left';

    ctx.strokeStyle = '#46e89a'; ctx.lineWidth = 1.6; ctx.lineJoin = 'round';
    ctx.beginPath();
    let started = false, prevT = 0;
    for(const p of pts){
      const x = X(p.t), y = Y(clamp(p.st, -ymax, ymax));
      if(!started || p.t - prevT > 150){ ctx.moveTo(x, y); started = true; }
      else { ctx.lineTo(x, y); }
      prevT = p.t;
    }
    ctx.stroke();
  }

  function drawLiveContour(){
    const def = getActivePresetDef();
    const frames = trimSilence(readingRmsFrames, false);
    if(!frames){ drawContour([], [], 0, 0, def); return; }
    const t0 = frames[0].t, t1 = frames[frames.length-1].t;
    drawContour(readingF0Frames.filter(f=>f.t>=t0), computePauseSpans(frames), t0, t1, def);
  }

  function pickDeliveryFeedback(r){
    const scores = {pace:r.paceScore, pause:r.pauseScore, intonation:r.intonationScore, energy:r.energyScore, steadiness:r.steadinessScore};
    if(r.overall>=85) return "Strong, controlled delivery — that's the read you were aiming for.";
    let lowestKey='pace', lowestVal=101;
    for(const k in scores){ if(scores[k]<lowestVal){ lowestVal=scores[k]; lowestKey=k; } }
    if(lowestKey==='pace'){
      if(r.wpm > r.def.paceRange[1]) return "You're moving fast — ease off the throttle a little, like you're choosing each word on purpose rather than racing to the next one.";
      return "You can pick up the pace slightly — even a slow, deliberate voice keeps moving forward, it doesn't stall.";
    }
    if(lowestKey==='pause'){
      if(r.pauseRatio < r.def.pauseRatioRange[0]) return "Add a beat of silence between phrases — pauses are punctuation for your voice, and right now there's barely a comma in there.";
      return "Tighten up the gaps — long silences are starting to break the flow rather than add weight to it.";
    }
    if(lowestKey==='intonation'){
      if(r.intonSpread < r.def.intonationRange[0]) return "Let a little more melody into this — total flatness reads as disengaged rather than composed.";
      return "Rein in the pitch swings a touch — a tighter range reads as more controlled here.";
    }
    if(lowestKey==='energy'){
      if(r.energySpread < r.def.energyRange[0]) return "Push a bit more light and shade into your volume — right now it's sitting fairly flat.";
      return "Smooth out the volume swings — it's reading as uneven rather than expressive.";
    }
    return "There's some shake in the tone — slow down and support the sound from your breath rather than your throat.";
  }

  function renderDeliveryResults(r){
    resultsEmpty.style.display = 'none';
    resultsBox.style.display = 'block';
    deliveryNumberEl.textContent = Math.round(r.overall);
    deliveryNumberEl.style.color = fillColor(r.overall);

    metricEls.pace.fill.style.width = r.paceScore+'%';
    metricEls.pace.fill.style.background = fillColor(r.paceScore);
    metricEls.pace.score.textContent = Math.round(r.paceScore);
    metricEls.pace.detail.textContent = Math.round(r.wpm)+' wpm (target '+r.def.paceRange[0]+'–'+r.def.paceRange[1]+')';

    metricEls.pause.fill.style.width = r.pauseScore+'%';
    metricEls.pause.fill.style.background = fillColor(r.pauseScore);
    metricEls.pause.score.textContent = Math.round(r.pauseScore);
    metricEls.pause.detail.textContent = Math.round(r.pauseRatio*100)+'% silence (target '+Math.round(r.def.pauseRatioRange[0]*100)+'–'+Math.round(r.def.pauseRatioRange[1]*100)+'%)';

    metricEls.intonation.fill.style.width = r.intonationScore+'%';
    metricEls.intonation.fill.style.background = fillColor(r.intonationScore);
    metricEls.intonation.score.textContent = Math.round(r.intonationScore);
    metricEls.intonation.detail.textContent = r.intonSpread.toFixed(1)+' st spread (target '+r.def.intonationRange[0]+'–'+r.def.intonationRange[1]+')';

    metricEls.energy.fill.style.width = r.energyScore+'%';
    metricEls.energy.fill.style.background = fillColor(r.energyScore);
    metricEls.energy.score.textContent = Math.round(r.energyScore);
    metricEls.energy.detail.textContent = r.energySpread.toFixed(1)+' dB spread (target '+r.def.energyRange[0]+'–'+r.def.energyRange[1]+')';

    metricEls.steadiness.fill.style.width = r.steadinessScore+'%';
    metricEls.steadiness.fill.style.background = fillColor(r.steadinessScore);
    metricEls.steadiness.score.textContent = Math.round(r.steadinessScore);
    metricEls.steadiness.detail.textContent = 'jitter '+(r.jitterPct*100).toFixed(1)+'%, shimmer '+(r.shimmerPct*100).toFixed(1)+'%';

    deliveryFeedbackEl.textContent = pickDeliveryFeedback(r);
  }

  async function finishReading(){
    readingActive = false;
    readBtn.textContent = 'Start reading';
    newScriptBtn.disabled = false;
    readingTimer.classList.remove('show');
    const clipBlob = await stopRecording();
    const def = getActivePresetDef();
    const results = computeDeliveryResults(def);
    if(!results){
      contourWrap.classList.remove('show');
      showError("That reading was too short to score — try reading the whole paragraph through.");
      return;
    }
    clearError();
    renderDeliveryResults(results);
    lastResults = {t0: results.t0, t1: results.t1, frames: results.frames, def: def};
    setClip(clipBlob);
    renderPhrasing(results);
    drawContour(readingF0Frames.filter(f=>f.t>=results.t0 && f.t<=results.t1),
      computePauseSpans(results.frames), results.t0, results.t1, def);

    await addHistory({
      type:'reading', preset: currentPreset, presetName: def.name,
      overall: round2(results.overall), durationSec: round2(results.durationSec),
      paceScore: round2(results.paceScore), pauseScore: round2(results.pauseScore),
      intonationScore: round2(results.intonationScore), energyScore: round2(results.energyScore),
      steadinessScore: round2(results.steadinessScore),
      wpm: round2(results.wpm), pauseRatio: round2(results.pauseRatio),
      intonSpread: round2(results.intonSpread), energySpread: round2(results.energySpread),
      jitterPct: round2(results.jitterPct*100), shimmerPct: round2(results.shimmerPct*100)
    });

    const prog = presetProgress[currentPreset] || {};
    if(!prog.deliveryBest || results.overall > prog.deliveryBest){
      prog.deliveryBest = results.overall;
      presetProgress[currentPreset] = prog;
      await saveProgress(presetProgress);
      deliveryBestDisplayEl.textContent = Math.round(prog.deliveryBest);
    }
  }

  function startReading(){
    if(!running){
      showError('Start the microphone first.');
      return;
    }
    clearClip();
    startRecording();
    readingActive = true;
    readingStartPerf = performance.now();
    readingF0Frames = [];
    readingRmsFrames = [];
    readBtn.textContent = 'Finished reading';
    newScriptBtn.disabled = true; // changing the script mid-reading would corrupt the pace calculation
    readingTimer.classList.add('show');
    contourWrap.classList.add('show');
    lastContourDraw = 0;
    resultsEmpty.style.display = 'block';
    resultsBox.style.display = 'none';
    clearError();
  }

  readBtn.addEventListener('click', ()=>{
    if(readingActive) finishReading(); else startReading();
  });
  newScriptBtn.addEventListener('click', ()=>{
    if(readingActive || !currentPreset) return;
    pickRandomScript(currentPreset);
  });
  tryAgainBtn.addEventListener('click', ()=>{
    if(currentPreset) pickRandomScript(currentPreset);
    resultsEmpty.style.display = 'block';
    resultsBox.style.display = 'none';
    contourWrap.classList.remove('show');
    clearClip();
  });

  // ---------- Room noise check ----------
  function finishNoiseProbe(){
    const vals = noiseProbe.vals.slice().sort((a,b)=>a-b);
    noiseProbe = null;
    const floor = vals.length ? vals[Math.floor(vals.length*0.2)] : 0; // quiet-end of the first second
    const db = floor > 0 ? 20*Math.log10(floor) : -90;
    const dbText = Math.round(db) + ' dBFS';
    let cls = '', msg;
    if(db > -30){
      msg = 'Noise check inconclusive (it may have heard you speaking). Stop and restart the mic, staying quiet for the first second.';
      cls = 'warn';
    } else {
      silenceRms = clamp(floor*2.5, 0.018, 0.06);
      if(db < -50){ msg = 'Room noise: quiet (' + dbText + ') — good conditions.'; }
      else if(db < -40){ msg = 'Room noise: moderate (' + dbText + ') — fine, though a quieter spot gives cleaner scores.'; cls = 'warn'; }
      else { msg = 'Room noise: high (' + dbText + ') — pause and steadiness scores may be off. Try a quieter room or sit closer to the mic. (If you were talking, stop and restart the mic and stay quiet for the first second.)'; cls = 'bad'; }
    }
    noiseNote.textContent = msg;
    noiseNote.className = 'noise-note show ' + cls;
  }

  // ---------- Record & playback (kept in memory only) ----------
  let recorder = null, recChunks = [], clipUrl = null, clipExt = '.webm';
  const clipAudio = new Audio();
  clipAudio.addEventListener('play', ()=>{ playingClip = true; playBtn.textContent = '■ Stop'; });
  clipAudio.addEventListener('pause', ()=>{ playingClip = false; playBtn.textContent = '▶ Play back'; });
  clipAudio.addEventListener('ended', ()=>{ playingClip = false; playBtn.textContent = '▶ Play back'; });

  function pickRecorderMime(){
    if(!window.MediaRecorder) return '';
    const options = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
    for(let i=0;i<options.length;i++){
      try{ if(MediaRecorder.isTypeSupported(options[i])) return options[i]; }catch(e){}
    }
    return '';
  }
  function startRecording(){
    if(!window.MediaRecorder || !micStream) return;
    try{
      recChunks = [];
      const mime = pickRecorderMime();
      recorder = mime ? new MediaRecorder(micStream, {mimeType: mime}) : new MediaRecorder(micStream);
      recorder.ondataavailable = (e)=>{ if(e.data && e.data.size) recChunks.push(e.data); };
      recorder.start();
    }catch(e){ recorder = null; }
  }
  function stopRecording(){
    return new Promise((resolve)=>{
      if(!recorder || recorder.state === 'inactive'){ recorder = null; resolve(null); return; }
      const r = recorder;
      recorder = null;
      r.onstop = ()=>{
        const type = r.mimeType || 'audio/webm';
        resolve(recChunks.length ? new Blob(recChunks, {type: type}) : null);
      };
      try{ r.stop(); }catch(e){ resolve(null); }
    });
  }
  function discardRecording(){
    if(recorder){
      const r = recorder;
      recorder = null;
      r.onstop = null;
      try{ if(r.state !== 'inactive') r.stop(); }catch(e){}
    }
    recChunks = [];
  }
  function clearClip(){
    if(!clipAudio.paused) clipAudio.pause();
    if(clipUrl){ URL.revokeObjectURL(clipUrl); clipUrl = null; }
    clipAudio.removeAttribute('src');
    playBtn.style.display = 'none';
    saveClipBtn.style.display = 'none';
  }
  function setClip(blob){
    clearClip();
    if(!blob || !blob.size) return;
    clipUrl = URL.createObjectURL(blob);
    clipAudio.src = clipUrl;
    clipExt = /mp4/.test(blob.type) ? '.m4a' : (/ogg/.test(blob.type) ? '.ogg' : '.webm');
    playBtn.style.display = '';
    saveClipBtn.style.display = '';
  }
  playBtn.addEventListener('click', ()=>{
    if(!clipUrl) return;
    if(!clipAudio.paused){ clipAudio.pause(); clipAudio.currentTime = 0; return; }
    clipAudio.currentTime = 0;
    clipAudio.play().catch(()=>{});
  });
  saveClipBtn.addEventListener('click', ()=>{
    if(!clipUrl) return;
    const a = document.createElement('a');
    a.href = clipUrl;
    a.download = 'vocal-reading-' + new Date().toISOString().slice(0,19).replace(/[:T]/g,'-') + clipExt;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
  });

  // ---------- Learn a target from a reference clip ----------
  const REF_HELP = 'Upload 10–60 seconds of clean speech (no music) from a voice you admire. The clip is analysed in this tab and never uploaded.';

  function getRefDef(){
    if(!refTarget) return null;
    const r = refTarget;
    let lo = -6, hi = -3, depth = 4.5;
    if(baseline){
      const shift = 12*Math.log2(r.f0/baseline.f0);
      const c = clamp(shift, -14, -0.5);
      lo = c - 1.5;
      hi = Math.min(c + 1.5, 0);
      depth = Math.abs(c);
    }
    const r1 = (v)=> Math.round(v*10)/10;
    const w = r.wpm, ps = r.intonSpread, en = r.energySpread, pr = r.pauseRatio;
    return {id:'ref', name:'Reference: ' + r.name, tagline:'Learned from your clip — pitch, pace, pauses, intonation and energy.',
      lo: r1(lo), hi: r1(hi), resonance: clamp(1 - depth/22, 0.55, 0.95),
      paceRange:[clamp(w-18,70,230), clamp(w+18,70,230)],
      pauseRatioRange:[Math.max(0.02, pr-0.06), Math.min(0.6, pr+0.06)],
      intonationRange:[Math.max(1, ps-1.5), ps+1.5],
      energyRange:[Math.max(3, en-3), en+3]};
  }
  function listPresets(){
    if(!refTarget) return PRESETS;
    const list = PRESETS.filter(p=>p.id !== 'custom');
    list.push(getRefDef());
    list.push(PRESETS.find(p=>p.id === 'custom'));
    return list;
  }
  function renderRefNote(){
    refNote.classList.remove('bad');
    if(!refTarget){
      refNote.textContent = REF_HELP;
      refClearBtn.style.display = 'none';
      return;
    }
    refClearBtn.style.display = '';
    const r = refTarget;
    let text = '"' + r.name + '": about ' + Math.round(r.f0) + ' Hz, ~' + Math.round(r.wpm) + ' wpm (estimate), pauses ' +
      Math.round(r.pauseRatio*100) + '%, pitch range ' + r.intonSpread.toFixed(1) + ' semitones, loudness range ' +
      Math.round(r.energySpread) + ' dB.';
    if(baseline){
      const shift = 12*Math.log2(r.f0/baseline.f0);
      if(shift > -0.5) text += ' This voice is not lower than your baseline, so the pitch target sits just below it.';
      else if(shift < -14) text += ' This voice is far below your range, so the pitch target is capped at 14 semitones.';
    } else {
      text += ' Calibrate your baseline to place the pitch target.';
    }
    refNote.textContent = text;
  }

  function percentile(sorted, p){ return sorted[Math.min(sorted.length-1, Math.floor(sorted.length*p))]; }

  // Rough syllable count: loudness peaks that stand out from the dips around them.
  function countSyllables(frames, thr){
    const env = frames.map(f=> 20*Math.log10(Math.max(f.rms, 1e-5)));
    const n = env.length;
    const sm = env.map((v,i)=> (env[Math.max(0,i-1)] + v + env[Math.min(n-1,i+1)])/3);
    const floorDb = 20*Math.log10(thr) + 3;
    let count = 0, lastPeak = -100;
    for(let i=3;i<n-3;i++){
      if(sm[i] < floorDb) continue;
      let isMax = true;
      for(let k=-3;k<=3;k++){ if(k !== 0 && sm[i+k] > sm[i]){ isMax = false; break; } }
      if(!isMax || i - lastPeak < 4) continue;
      let lmin = sm[i], rmin = sm[i];
      for(let k=1;k<=8;k++){
        if(i-k >= 0) lmin = Math.min(lmin, sm[i-k]);
        if(i+k < n) rmin = Math.min(rmin, sm[i+k]);
      }
      if(sm[i] - Math.max(lmin, rmin) >= 2){ count++; lastPeak = i; }
    }
    return count;
  }

  function yieldToUI(){ return new Promise(r=>setTimeout(r, 0)); }

  async function analyseReference(file, onProgress){
    if(file.size > 60*1024*1024) throw new Error('That file is over 60 MB. Please use a shorter clip.');
    const data = await file.arrayBuffer();
    const AC = window.AudioContext || window.webkitAudioContext;
    const ac = new AC();
    let audio;
    try{ audio = await ac.decodeAudioData(data); }
    catch(e){ throw new Error('Could not read that audio file. Try a WAV, MP3 or M4A clip.'); }
    finally{ try{ ac.close(); }catch(e){} }

    const srcRate = audio.sampleRate;
    const nSrc = Math.min(audio.length, Math.floor(60*srcRate)); // analyse up to the first minute
    const chans = [];
    for(let c=0;c<audio.numberOfChannels;c++) chans.push(audio.getChannelData(c));
    const factor = Math.max(1, Math.floor(srcRate/16000));
    const sr = srcRate/factor;
    const nD = Math.floor(nSrc/factor);
    const x = new Float32Array(nD);
    for(let i=0;i<nD;i++){
      let sum = 0;
      for(let c=0;c<chans.length;c++){ for(let k=0;k<factor;k++) sum += chans[c][i*factor+k]; }
      x[i] = sum/(chans.length*factor);
    }

    const N = Math.round(sr*0.048), hop = Math.round(sr*0.020);
    const nFrames = Math.floor((nD - N)/hop) + 1;
    if(nFrames < 250) throw new Error('That clip is too short. Please use at least 5 seconds of speech.');
    const frames = [];
    for(let i=0;i<nFrames;i++){
      let sum = 0;
      const o = i*hop;
      for(let j=0;j<N;j++){ sum += x[o+j]*x[o+j]; }
      frames.push({t: i*hop/sr*1000, rms: Math.sqrt(sum/N), f0: -1});
    }
    const sortedRms = frames.map(f=>f.rms).sort((a,b)=>a-b);
    const thr = Math.max(0.003, percentile(sortedRms, 0.95)*0.1);

    for(let i=0;i<nFrames;i++){
      if(frames[i].rms > thr) frames[i].f0 = yinPitch(x.subarray(i*hop, i*hop+N), sr);
      if(i % 150 === 0){
        onProgress(Math.round(i/nFrames*100));
        await yieldToUI();
      }
    }

    const trimmed = trimSilence(frames, true, thr);
    if(!trimmed || trimmed.length < 200) throw new Error('Could not find enough speech in that clip.');
    const t0 = trimmed[0].t, t1 = trimmed[trimmed.length-1].t;
    const durSec = (t1 - t0)/1000;
    const spans = computePauseSpans(trimmed, thr);
    const pauseMs = spans.reduce((a,sp)=>a+(sp.e-sp.s), 0);
    const pauseRatio = clamp(pauseMs/(durSec*1000), 0, 1);

    const f0vals = trimmed.filter(f=>f.f0 > 0).map(f=>f.f0);
    if(f0vals.length < 60) throw new Error('Not enough clear single-voice speech found. Try a cleaner clip without music or overlapping voices.');
    const med = median(f0vals);
    const semis = f0vals.map(f=>12*Math.log2(f/med)).sort((a,b)=>a-b);
    const intonSpread = percentile(semis, 0.9) - percentile(semis, 0.1);

    const dbs = trimmed.map(f=>f.rms).filter(r=>r>0.001).map(r=>20*Math.log10(r)).sort((a,b)=>a-b);
    const energySpread = dbs.length > 6 ? percentile(dbs, 0.9) - percentile(dbs, 0.1) : 10;

    const syllables = countSyllables(trimmed, thr);
    const wpm = clamp(syllables/durSec*60/1.4, 80, 220);

    return {
      name: file.name.replace(/\.[^.]+$/, '').replace(/[<>&"'`]/g, '').slice(0, 28) || 'clip',
      f0: med, intonSpread: intonSpread, energySpread: energySpread, pauseRatio: pauseRatio,
      wpm: wpm, syllables: syllables, durSec: durSec
    };
  }

  refBtn.addEventListener('click', ()=> refFile.click());
  refFile.addEventListener('change', async ()=>{
    const file = refFile.files && refFile.files[0];
    refFile.value = '';
    if(!file) return;
    refBtn.disabled = true;
    refNote.classList.remove('bad');
    refNote.textContent = 'Reading clip…';
    try{
      const result = await analyseReference(file, (pct)=>{ refNote.textContent = 'Analysing clip… ' + pct + '%'; });
      refTarget = result;
      await store.set('reference', JSON.stringify(result));
      renderPresetList();
      renderRefNote();
      selectPreset('ref');
    }catch(err){
      refNote.textContent = (err && err.message) ? err.message : 'Could not analyse that clip.';
      refNote.classList.add('bad');
    }finally{
      refBtn.disabled = false;
    }
  });
  refClearBtn.addEventListener('click', async ()=>{
    refTarget = null;
    await store.set('reference', 'null');
    if(currentPreset === 'ref') selectPreset(null);
    renderPresetList();
    renderRefNote();
  });

  // ---------- Baseline profiles ----------
  async function loadProfiles(){
    let data = await loadJSON('baselines', null);
    if(!data || !data.items || !Object.keys(data.items).length){
      const old = await loadJSON('baseline', null); // migrate the single baseline from earlier versions
      data = {active:'default', items:{default:{name:'Default', baseline: old}}};
    }
    if(!data.items[data.active]) data.active = Object.keys(data.items)[0];
    return data;
  }
  async function saveProfiles(){ await store.set('baselines', JSON.stringify(profiles)); }
  function activeProfileName(){
    const it = profiles.items[profiles.active];
    return it ? it.name : '';
  }
  function renderProfileUI(){
    profileSelect.innerHTML = '';
    Object.keys(profiles.items).forEach(id=>{
      const o = document.createElement('option');
      o.value = id;
      o.textContent = profiles.items[id].name + (profiles.items[id].baseline ? '' : ' (not calibrated)');
      profileSelect.appendChild(o);
    });
    profileSelect.value = profiles.active;
    profileDelBtn.style.display = Object.keys(profiles.items).length > 1 ? '' : 'none';
  }
  async function switchProfile(id){
    if(!profiles.items[id]) return;
    logLiveSession();
    profiles.active = id;
    baseline = profiles.items[id].baseline;
    recentShifts = [];
    smoothedScore = 0;
    await saveProfiles();
    renderProfileUI();
    renderBaselineInfo();
    updateDepthZoneVisual();
    refreshReadingPanelVisibility();
    if(running){
      feedbackText.textContent = !baseline ? 'Calibrate this profile to begin.' : (!currentPreset ? 'Pick a target voice preset to start scoring.' : 'Profile switched.');
    }
  }
  profileSelect.addEventListener('change', ()=> switchProfile(profileSelect.value));
  profileNewBtn.addEventListener('click', ()=>{
    profileAdd.style.display = 'flex';
    profileName.value = '';
    profileName.focus();
  });
  profileCancelBtn.addEventListener('click', ()=>{ profileAdd.style.display = 'none'; });
  async function addProfile(){
    const name = profileName.value.replace(/[<>&"'`]/g, '').trim().slice(0, 20);
    if(!name) return;
    const id = 'p' + Date.now().toString(36);
    profiles.items[id] = {name: name, baseline: null};
    profileAdd.style.display = 'none';
    await switchProfile(id);
    if(running) feedbackText.textContent = 'Profile added. Press Calibrate baseline to set it.';
  }
  profileSaveBtn.addEventListener('click', addProfile);
  profileName.addEventListener('keydown', (e)=>{ if(e.key === 'Enter') addProfile(); if(e.key === 'Escape') profileAdd.style.display = 'none'; });
  let delArmed = false, delTimer = null;
  profileDelBtn.addEventListener('click', async ()=>{
    if(!delArmed){
      delArmed = true;
      profileDelBtn.textContent = 'Click again to remove';
      delTimer = setTimeout(()=>{ delArmed = false; profileDelBtn.textContent = 'Remove'; }, 4000);
      return;
    }
    clearTimeout(delTimer);
    delArmed = false;
    profileDelBtn.textContent = 'Remove';
    const ids = Object.keys(profiles.items);
    if(ids.length < 2) return;
    delete profiles.items[profiles.active];
    await switchProfile(Object.keys(profiles.items)[0]);
  });

  // ---------- Phrase-by-phrase pause analysis ----------
  function scriptBoundaries(text){
    const toks = text.trim().split(/\s+/);
    const words = [], bounds = [];
    toks.forEach(tok=>{
      if(/^[—–-]+$/.test(tok)){
        if(words.length && (!bounds.length || bounds[bounds.length-1].idx !== words.length)) bounds.push({idx: words.length, kind:'comma'});
        return;
      }
      words.push(tok);
      const m = tok.match(/([,;:.!?…])["')\]]*$/);
      if(m) bounds.push({idx: words.length, kind: /[.!?…]/.test(m[1]) ? 'sentence' : 'comma'});
    });
    const total = words.length;
    return {
      total: total,
      bounds: bounds.filter(b=>b.idx < total).map(b=>({
        idx: b.idx, kind: b.kind, frac: b.idx/total,
        snippet: (b.idx > 5 ? '…' : '') + words.slice(Math.max(0, b.idx-5), b.idx).join(' ')
      }))
    };
  }

  function analysePhrasing(r){
    const sb = scriptBoundaries(currentScriptText);
    if(!sb.bounds.length) return null;
    const spans = computePauseSpans(r.frames, silenceRms, 150);
    const totalPause = spans.reduce((a,sp)=>a+(sp.e-sp.s), 0);
    const totalSpeech = (r.t1 - r.t0) - totalPause;
    if(totalSpeech < 1500) return null;
    let pauseBefore = 0;
    spans.forEach(sp=>{
      sp.pos = ((sp.s - r.t0) - pauseBefore)/totalSpeech; // how far through your actual speaking time this pause fell
      pauseBefore += sp.e - sp.s;
    });
    const TOL = 0.06;
    const pairs = [];
    sb.bounds.forEach((b,bi)=>{ spans.forEach((sp,si)=>{ const d = Math.abs(sp.pos - b.frac); if(d <= TOL) pairs.push({bi, si, d}); }); });
    pairs.sort((x,y)=>x.d-y.d);
    const usedB = {}, usedS = {};
    pairs.forEach(pr=>{ if(usedB[pr.bi] === undefined && usedS[pr.si] === undefined){ usedB[pr.bi] = pr.si; usedS[pr.si] = pr.bi; } });
    const rows = sb.bounds.map((b,bi)=>{
      const si = usedB[bi];
      if(si === undefined) return {snippet:b.snippet, kind:b.kind, status:'none', ms:0};
      const ms = spans[si].e - spans[si].s;
      const need = b.kind === 'sentence' ? 350 : 150;
      return {snippet:b.snippet, kind:b.kind, status: ms >= need ? 'good' : 'short', ms: ms};
    });
    const hes = spans.filter((sp,si)=> usedS[si] === undefined && (sp.e - sp.s) >= 250).map(sp=>sp.e-sp.s);
    const landed = rows.filter(x=>x.status !== 'none').length;
    return {rows, hes, landed, total: rows.length};
  }

  function renderPhrasing(r){
    const a = analysePhrasing(r);
    if(!a){ phraseBox.style.display = 'none'; return; }
    phraseBox.style.display = '';
    phraseList.style.display = 'none';
    phraseToggle.setAttribute('aria-expanded', 'false');
    const hesText = a.hes.length ? (' · ' + a.hes.length + (a.hes.length === 1 ? ' mid-phrase hesitation' : ' mid-phrase hesitations')) : ' · no mid-phrase hesitations';
    phraseToggle.dataset.label = 'Phrasing: pauses at ' + a.landed + ' of ' + a.total + ' punctuation marks' + hesText;
    phraseToggle.textContent = '▸ ' + phraseToggle.dataset.label;
    phraseList.innerHTML = '';
    a.rows.forEach(row=>{
      const div = document.createElement('div');
      div.className = 'phrase-row';
      const t = document.createElement('span');
      t.className = 'phrase-text';
      t.textContent = row.snippet + (row.kind === 'sentence' ? ' (end of sentence)' : '');
      const tag = document.createElement('span');
      tag.className = 'phrase-tag ' + row.status;
      tag.textContent = row.status === 'none' ? 'no pause' : (row.status === 'short' ? 'short ' : '') + (row.ms/1000).toFixed(1) + ' s';
      div.appendChild(t); div.appendChild(tag);
      phraseList.appendChild(div);
    });
    const note = document.createElement('div');
    note.className = 'phrase-note';
    note.textContent = (a.hes.length ? 'Mid-phrase pauses: ' + a.hes.map(m=>(m/1000).toFixed(1) + ' s').join(', ') + '. ' : '') +
      'Pauses are matched to punctuation by their position in your speech, so this is approximate.';
    phraseList.appendChild(note);
  }
  phraseToggle.addEventListener('click', ()=>{
    const open = phraseList.style.display === 'none';
    phraseList.style.display = open ? '' : 'none';
    phraseToggle.setAttribute('aria-expanded', String(open));
    phraseToggle.textContent = (open ? '▾ ' : '▸ ') + (phraseToggle.dataset.label || '');
  });

  // ---------- Warm-up routine ----------
  function warmStats(samples){
    const n = samples.length;
    const voiced = samples.filter(x=>x.f0 > 0).map(x=>x.f0);
    const vf = n ? voiced.length/n : 0;
    let med = 0, stdev = 0, range = 0;
    if(voiced.length > 8){
      med = median(voiced);
      const semis = voiced.map(f=>12*Math.log2(f/med)).sort((x,y)=>x-y);
      range = percentile(semis, 0.9) - percentile(semis, 0.1);
      const mean = semis.reduce((x,y)=>x+y,0)/semis.length;
      stdev = Math.sqrt(semis.reduce((x,y)=>x+(y-mean)*(y-mean),0)/semis.length);
    }
    const shift = (baseline && med > 0) ? 12*Math.log2(med/baseline.f0) : null;
    return {n, vf, med, stdev, range, shift};
  }
  const WARM_STEPS = [
    {id:'hum', title:'Gentle hum', sec:25,
      text:'Close your lips and hum "mmm" at an easy pitch, like a cat purring. You should feel a tickle on your lips and nose. Breathe whenever you need to and keep the hum coming.',
      evaluate:(st)=>({pass: st.vf >= 0.55, score: clamp(st.vf/0.7*100, 0, 100),
        detail: st.n ? 'voiced ' + Math.round(st.vf*100) + '% of the time' : 'no voice detected',
        tip:'Hum a little louder and keep it flowing, like a kettle that never quite boils.'})},
    {id:'trill', title:'Lip trill glide', sec:30,
      text:'Blow air through relaxed lips so they flutter like a motorboat, and glide your pitch up and down like a fire-engine siren. Stretching your whole range is like touching your toes before a run.',
      evaluate:(st)=>({pass: st.range >= 5 && st.vf >= 0.35, score: clamp(st.range/8*100, 0, 100) * (st.vf >= 0.35 ? 1 : 0.6),
        detail: st.n ? 'pitch travelled about ' + st.range.toFixed(1) + ' semitones' : 'no voice detected',
        tip:'Glide further: imagine a long playground slide, all the way down and back up.'})},
    {id:'sustain', title:'Low sustained note', sec:25,
      text:'Sigh down to a low, easy note and hold it steady on "ahh", like a cello bow drawn slowly across one string. Let the pitch sink on its own; do not push it down.',
      evaluate:(st)=>{
        const low = st.shift === null || st.shift <= -1;
        const steady = st.vf >= 0.5 && st.stdev <= 1.2;
        return {pass: steady && low, score: (st.vf >= 0.5 ? clamp(100 - st.stdev*35, 0, 100) : 30) * (low ? 1 : 0.7),
          detail: st.n ? 'wobble ±' + st.stdev.toFixed(1) + ' st' + (st.shift !== null ? ', ' + st.shift.toFixed(1) + ' st vs your baseline' : '') : 'no voice detected',
          tip: !low ? 'Sigh down lower first, then hold, like a lift settling at the ground floor.' : 'Steady it: draw one long, even bow instead of several short strokes.'};
      }},
    {id:'speak', title:'Easy low speaking', sec:25,
      text:'Say slowly, in your lowest comfortable speaking voice: "Many men may make no mistakes." Repeat it with a soft jaw and loose shoulders, like reading a bedtime story to someone nearly asleep.',
      evaluate:(st)=>{
        const low = st.shift === null || st.shift <= -1;
        return {pass: st.vf >= 0.4 && low, score: clamp(st.vf/0.5*100, 0, 100) * (low ? 1 : 0.7),
          detail: st.n ? 'voiced ' + Math.round(st.vf*100) + '%' + (st.shift !== null ? ', ' + st.shift.toFixed(1) + ' st vs your baseline' : '') : 'no voice detected',
          tip: st.vf < 0.4 ? 'Keep speaking through the whole step.' : 'Let your speaking pitch settle a touch lower than usual.'};
      }}
  ];
  const warm = {active:false, idx:-1, samples:[], stepStart:0, results:[], timer:null, startedAt:0};

  function renderWarmSteps(){
    warmSteps.innerHTML = '';
    WARM_STEPS.forEach((st,i)=>{
      const li = document.createElement('li');
      const res = warm.results[i];
      li.className = 'warm-step' + (warm.active && warm.idx === i ? ' current' : '') + (res ? (' done ' + (res.skipped ? 'fail' : (res.pass ? 'pass' : 'fail'))) : '');
      const dot = document.createElement('span');
      dot.className = 'warm-dot';
      dot.textContent = res ? (res.skipped ? '–' : (res.pass ? '✓' : '•')) : (warm.active && warm.idx === i ? '▶' : '○');
      const name = document.createElement('span');
      name.textContent = st.title + ' · ' + st.sec + 's';
      const out = document.createElement('span');
      out.className = 'warm-result';
      out.textContent = res ? (res.skipped ? 'skipped' : res.detail) : '';
      li.appendChild(dot); li.appendChild(name); li.appendChild(out);
      warmSteps.appendChild(li);
    });
  }

  function warmTick(f0, rms){
    warm.samples.push({f0: f0, rms: rms});
    warmPitch.textContent = f0 > 0 ? (Math.round(f0) + ' Hz · ' + freqToNote(f0)) : '-- Hz';
    warmBar.style.width = clamp(rms*9, 0, 1)*100 + '%';
  }

  function beginWarmStep(i){
    warm.idx = i;
    warm.samples = [];
    warm.stepStart = performance.now();
    const st = WARM_STEPS[i];
    warmTitle.textContent = 'Step ' + (i+1) + ' of ' + WARM_STEPS.length + ': ' + st.title;
    warmText.textContent = st.text;
    warmStatus.textContent = 'In progress';
    warmSkipBtn.style.display = '';
    warmStartBtn.textContent = 'Stop warm-up';
    renderWarmSteps();
    clearInterval(warm.timer);
    warmTimer.textContent = st.sec + 's';
    warm.timer = setInterval(()=>{
      const left = st.sec - (performance.now() - warm.stepStart)/1000;
      warmTimer.textContent = Math.max(0, Math.ceil(left)) + 's';
      if(left <= 0) endWarmStep(false);
    }, 200);
  }

  function endWarmStep(skipped){
    clearInterval(warm.timer);
    const st = WARM_STEPS[warm.idx];
    warm.results[warm.idx] = skipped ? {skipped:true, pass:false, score:0, detail:'skipped'} : Object.assign({}, st.evaluate(warmStats(warm.samples)), {tip: null, _tip: st.evaluate(warmStats(warm.samples)).tip});
    if(warm.idx + 1 < WARM_STEPS.length) beginWarmStep(warm.idx + 1);
    else finishWarm();
  }

  async function finishWarm(){
    warm.active = false;
    warmSkipBtn.style.display = 'none';
    warmStartBtn.textContent = 'Run again';
    warmTimer.textContent = '--';
    warmPitch.textContent = '-- Hz';
    warmBar.style.width = '0%';
    warmTitle.textContent = 'Warm-up complete';
    renderWarmSteps();
    const done = warm.results.filter(r=>r && !r.skipped);
    const passed = done.filter(r=>r.pass).length;
    const failed = done.find(r=>!r.pass);
    let msg;
    if(!done.length) msg = 'Every step was skipped, so nothing was measured.';
    else if(passed === done.length) msg = (done.length === 1 ? 'The one step you did was on target.' : 'All ' + done.length + ' steps on target.') + ' Your voice is warm, so head to Practice.';
    else msg = passed + ' of ' + done.length + ' steps on target. ' + (failed && failed._tip ? failed._tip : '') + ' Run it again or carry on to Practice.';
    warmText.textContent = 'Nice work. Warm voices move more freely, so lower targets should feel easier now.';
    warmSummary.textContent = msg;
    warmSummary.style.display = '';
    warmStatus.textContent = done.length ? passed + '/' + done.length + ' on target' : '';
    if(done.length >= 2){
      const avg = done.reduce((a,r)=>a + r.score, 0)/done.length;
      await addHistory({type:'warmup', preset:'warmup', presetName:'Warm-up', overall: round2(avg),
        durationSec: round2((performance.now() - warm.startedAt)/1000)});
    }
  }

  function cancelWarm(){
    clearInterval(warm.timer);
    warm.active = false;
    warm.results = [];
    warmSkipBtn.style.display = 'none';
    warmStartBtn.textContent = 'Start warm-up';
    warmTimer.textContent = '--';
    warmPitch.textContent = '-- Hz';
    warmBar.style.width = '0%';
    warmStatus.textContent = '';
    warmTitle.textContent = 'Warm up before you practise';
    renderWarmSteps();
  }

  warmStartBtn.addEventListener('click', async ()=>{
    if(warm.active){ cancelWarm(); return; }
    warmSummary.style.display = 'none';
    if(readingActive) cancelReadingSession();
    if(!running) await startMic();
    if(!running){
      warmSummary.textContent = 'The microphone is not available. Check the browser permission, or open this file in a normal browser tab.';
      warmSummary.style.display = '';
      return;
    }
    warm.active = true;
    warm.results = [];
    warm.startedAt = performance.now();
    beginWarmStep(0);
  });
  warmSkipBtn.addEventListener('click', ()=>{ if(warm.active) endWarmStep(true); });

  // ---------- History (saved sessions) ----------
  function round2(v){ return Math.round(v*100)/100; }

  async function addHistory(entry){
    entry.t = new Date().toISOString();
    entry.profile = activeProfileName();
    history.push(entry);
    if(history.length > 500) history = history.slice(-500);
    await saveHistory();
    refreshProgressIfVisible();
  }

  // Summarise the live-scoring session so far (needs a couple of seconds of voice to count).
  function logLiveSession(){
    if(!currentPreset || sess.n < 120) return;
    const def = getActivePresetDef();
    const entry = {
      type:'live', preset: currentPreset, presetName: def ? def.name : currentPreset,
      overall: round2(sess.sum/sess.n), peak: round2(sess.peak),
      durationSec: round2((sess.last - sess.first)/1000)
    };
    sess = {n:0, sum:0, peak:0, first:0, last:0};
    addHistory(entry);
  }

  // ---------- Progress view ----------
  const METRIC_LABELS = {overall:'Overall delivery', pace:'Pace', pause:'Pausing', intonation:'Intonation', energy:'Energy', steadiness:'Steadiness'};
  const METRIC_KEYS = {overall:'overall', pace:'paceScore', pause:'pauseScore', intonation:'intonationScore', energy:'energyScore', steadiness:'steadinessScore'};
  let progMetric = 'overall';
  let progFilter = 'all';
  let lastResults = null; // most recent finished reading, kept so its contour can be redrawn

  function refreshProgressIfVisible(){ if(!viewProgress.hidden) renderProgress(); }

  function dayKey(date){ return date.getFullYear()+'-'+(date.getMonth()+1)+'-'+date.getDate(); }
  function computeStreak(){
    const days = new Set(history.map(h=>dayKey(new Date(h.t))));
    const d = new Date();
    if(!days.has(dayKey(d))) d.setDate(d.getDate()-1); // today not practised yet: streak can still be alive
    let n = 0;
    while(days.has(dayKey(d))){ n++; d.setDate(d.getDate()-1); }
    return n;
  }

  function average(arr){ return arr.reduce((a,b)=>a+b,0)/arr.length; }

  function drawTrend(readings){
    const c = prepCanvas(trendCanvas);
    if(!c) return;
    const ctx = c.ctx, w = c.w, h = c.h;
    ctx.clearRect(0, 0, w, h);
    const padL = 34, padR = 14, padT = 12, padB = 24;
    const pw = w - padL - padR, ph = h - padT - padB;
    const key = METRIC_KEYS[progMetric];
    const vals = readings.slice(-40).map(r=>({v:r[key], t:r.t})).filter(p=>typeof p.v === 'number');
    const Y = (v)=> padT + (1 - v/100)*ph;

    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.lineWidth = 1;
    [0,50,100].forEach(g=>{
      ctx.strokeStyle = '#2a2e33';
      ctx.beginPath(); ctx.moveTo(padL, Y(g)); ctx.lineTo(padL+pw, Y(g)); ctx.stroke();
      ctx.fillStyle = '#8d9198'; ctx.textAlign = 'right';
      ctx.fillText(String(g), padL-6, Y(g)+3);
    });
    ctx.textAlign = 'left';

    if(vals.length === 0){
      ctx.fillStyle = '#8d9198';
      ctx.fillText('No reading sessions yet for this filter.', padL+8, h/2);
      return;
    }
    const n = vals.length;
    const X = (i)=> n===1 ? padL+pw/2 : padL + (i/(n-1))*pw;

    ctx.strokeStyle = '#46e89a'; ctx.lineWidth = 2; ctx.lineJoin = 'round';
    ctx.beginPath();
    vals.forEach((p,i)=>{ if(i===0) ctx.moveTo(X(i), Y(p.v)); else ctx.lineTo(X(i), Y(p.v)); });
    ctx.stroke();
    vals.forEach((p,i)=>{
      ctx.fillStyle = (i===n-1) ? '#f2a93b' : '#46e89a';
      ctx.beginPath(); ctx.arc(X(i), Y(p.v), i===n-1 ? 4.5 : 3, 0, Math.PI*2); ctx.fill();
    });

    ctx.fillStyle = '#8d9198';
    const fmt = (iso)=> new Date(iso).toLocaleDateString(undefined, {month:'short', day:'numeric'});
    ctx.textAlign = 'left'; ctx.fillText(fmt(vals[0].t), padL, h-7);
    if(n > 1){ ctx.textAlign = 'right'; ctx.fillText(fmt(vals[n-1].t), padL+pw, h-7); }
    ctx.textAlign = 'left';
  }

  function renderProgress(){
    progCount.textContent = history.length + (history.length === 1 ? ' session' : ' sessions');
    if(history.length === 0){
      progEmpty.style.display = 'block';
      progBody.style.display = 'none';
      return;
    }
    progEmpty.style.display = 'none';
    progBody.style.display = 'block';

    const ids = [];
    history.forEach(h=>{ if(ids.indexOf(h.preset) === -1) ids.push(h.preset); });
    if(progFilter !== 'all' && ids.indexOf(progFilter) === -1) progFilter = 'all';
    progPreset.innerHTML = '';
    const optAll = document.createElement('option');
    optAll.value = 'all'; optAll.textContent = 'All presets';
    progPreset.appendChild(optAll);
    ids.forEach(id=>{
      const o = document.createElement('option');
      const latest = history.slice().reverse().find(h=>h.preset === id);
      o.value = id; o.textContent = latest ? latest.presetName : id;
      progPreset.appendChild(o);
    });
    progPreset.value = progFilter;

    const filtered = history.filter(h=> progFilter === 'all' || h.preset === progFilter);
    const readings = filtered.filter(h=>h.type === 'reading');

    statSessions.textContent = filtered.length;
    statStreak.textContent = computeStreak();
    statBest.textContent = readings.length ? Math.round(Math.max.apply(null, readings.map(r=>r.overall))) : '--';

    const n = readings.length;
    const k = Math.min(5, Math.floor(n/2));
    if(k < 1){
      statTrend.textContent = '--';
      statTrend.style.color = '';
    } else {
      const overalls = readings.map(r=>r.overall);
      const recent = average(overalls.slice(n-k));
      const prev = average(overalls.slice(n-2*k, n-k));
      const diff = recent - prev;
      statTrend.textContent = (diff >= 0 ? '+' : '') + diff.toFixed(1);
      statTrend.style.color = diff >= 0 ? '#46e89a' : '#ff6452';
    }

    drawTrend(readings);
    const shown = Math.min(readings.length, 40);
    trendLegend.textContent = METRIC_LABELS[progMetric] + ' score per reading' +
      (shown ? ' · last ' + shown : '') + ' · amber dot = most recent';

    sessionRows.innerHTML = '';
    filtered.slice().reverse().slice(0, 30).forEach(h=>{
      const tr = document.createElement('tr');
      const cells = [
        new Date(h.t).toLocaleString(undefined, {month:'short', day:'numeric', hour:'numeric', minute:'2-digit'}),
        h.presetName,
        h.type === 'reading' ? 'Reading' : (h.type === 'warmup' ? 'Warm-up' : 'Live'),
        String(Math.round(h.overall))
      ];
      cells.forEach((text, i)=>{
        const td = document.createElement('td');
        td.textContent = text;
        if(i === 2) td.className = 'type-tag';
        if(i === 3) td.className = 'num';
        tr.appendChild(td);
      });
      sessionRows.appendChild(tr);
    });
  }

  function csvCell(v){
    if(v === undefined || v === null) return '';
    return '"' + String(v).replace(/"/g, '""') + '"';
  }
  function exportCSV(){
    const cols = ['t','type','preset','presetName','overall','peak','durationSec','paceScore','pauseScore','intonationScore','energyScore','steadinessScore','wpm','pauseRatio','intonSpread','energySpread','jitterPct','shimmerPct','profile'];
    const header = ['timestamp','type','preset_id','preset_name','overall_score','live_peak_score','duration_sec','pace_score','pause_score','intonation_score','energy_score','steadiness_score','words_per_min','pause_ratio','intonation_spread_st','energy_spread_db','jitter_pct','shimmer_pct','baseline_profile'];
    const lines = [header.join(',')];
    history.forEach(h=> lines.push(cols.map(c=>csvCell(h[c])).join(',')));
    const blob = new Blob([lines.join('\n')], {type:'text/csv;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'vocal-depth-sessions.csv';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(()=>URL.revokeObjectURL(url), 1000);
  }

  let clearArmed = false, clearTimer = null;
  clearBtn.addEventListener('click', async ()=>{
    if(!clearArmed){
      clearArmed = true;
      clearBtn.textContent = 'Click again to confirm';
      clearTimer = setTimeout(()=>{ clearArmed = false; clearBtn.textContent = 'Clear history'; }, 4000);
      return;
    }
    clearTimeout(clearTimer);
    clearArmed = false;
    clearBtn.textContent = 'Clear history';
    history = [];
    await saveHistory();
    renderProgress();
  });
  exportBtn.addEventListener('click', exportCSV);

  progChips.addEventListener('click', (e)=>{
    const b = e.target.closest('.chip');
    if(!b) return;
    progMetric = b.dataset.metric;
    progChips.querySelectorAll('.chip').forEach(c=> c.setAttribute('aria-pressed', String(c === b)));
    renderProgress();
  });
  progPreset.addEventListener('change', ()=>{ progFilter = progPreset.value; renderProgress(); });

  // ---------- Tabs ----------
  function redrawContour(){
    if(!contourWrap.classList.contains('show')) return;
    if(readingActive){ drawLiveContour(); return; }
    if(lastResults){
      drawContour(readingF0Frames.filter(f=>f.t>=lastResults.t0 && f.t<=lastResults.t1),
        computePauseSpans(lastResults.frames), lastResults.t0, lastResults.t1, lastResults.def);
    }
  }
  const TAB_ORDER = ['practice', 'warmup', 'progress'];
  const tabEls = {practice: tabPractice, warmup: tabWarmup, progress: tabProgress};
  const viewEls = {practice: viewPractice, warmup: viewWarmup, progress: viewProgress};
  let currentTab = 'practice';
  function showTab(name){
    if(currentTab === 'warmup' && name !== 'warmup' && warm.active) cancelWarm();
    currentTab = name;
    TAB_ORDER.forEach(k=>{
      viewEls[k].hidden = (k !== name);
      tabEls[k].setAttribute('aria-selected', String(k === name));
    });
    if(name === 'progress') renderProgress();
    else if(name === 'practice'){ fitCanvas(); redrawContour(); }
    else renderWarmSteps();
  }
  TAB_ORDER.forEach(k=>{
    tabEls[k].addEventListener('click', ()=> showTab(k));
    tabEls[k].addEventListener('keydown', (e)=>{
      if(e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const i = TAB_ORDER.indexOf(k);
      const next = TAB_ORDER[(i + (e.key === 'ArrowRight' ? 1 : TAB_ORDER.length-1)) % TAB_ORDER.length];
      showTab(next);
      tabEls[next].focus();
    });
  });


  // ---------- Guided walkthrough ----------
  const TOUR_STEPS = [
    {title:'Welcome: your voice, in a mirror', go:null, body:
      '<p>This app is a <b>mirror and a scoreboard for your voice</b>. It listens through your microphone, shows what your voice is doing in real time, and scores how close you are to a target voice.</p>'+
      '<div class="analogy">It cannot change your voice for you. Like the mirror at the gym, it shows whether the lift is working while you do the lifting.</div>'+
      '<p>Everything runs in your browser. Audio is never uploaded, and your scores are stored on this device only.</p>'+
      '<p>This guide takes about two minutes. You can reopen it any time from the <b>Guide</b> button.</p>'},
    {title:'Step 1: start the mic and calibrate', go:'practice', body:
      '<ol><li>Press <b>Start microphone</b> and allow access. Stay <b>quiet for one second</b>: the app measures your room noise (quiet, moderate or high).</li>'+
      '<li>Press <b>Calibrate baseline</b> and read the sentence aloud for six seconds in your <b>normal, relaxed voice</b>.</li></ol>'+
      '<div class="analogy">Your baseline is the ground floor of a building. Every target is described as "this many floors down" (semitones below your baseline), so a target means the same thing for any voice.</div>'+
      '<div class="tip">Use the <b>Baseline</b> dropdown to keep separate profiles, for example Morning and After warm-up, because your voice is a different instrument at different times of day.</div>'},
    {title:'Step 2: warm up (about 2 minutes)', go:'warmup', body:
      '<p>Open the <b>Warm-up</b> tab and press Start. Four short exercises: a gentle hum, a lip trill glide, a low sustained note, and easy low speaking.</p>'+
      '<div class="analogy">Warming up is stretching before a run. Cold vocal folds are stiff; warm ones move freely, so low notes take less effort and carry less strain risk.</div>'+
      '<p>Each step is timed, shows your live pitch, and tells you whether it was on target with one tip if not.</p>'},
    {title:'Step 3: choose a target voice', go:'practice', body:
      '<p>Pick a card in <b>Target voice presets</b>. They run from a barely-there lift (<b>Subtle Depth</b>) to dramatic (<b>Trailer Voice</b>). Each defines how far below your baseline to sit, plus a pace, pause style, pitch movement and loudness range.</p>'+
      '<ul><li><b>Custom</b>: set your own depth and tolerance.</li><li><b>Learn from a voice clip</b>: upload 10 to 60 seconds of clean speech and the app turns its pitch, speed and pauses into your target.</li></ul>'+
      '<div class="tip">Start with Subtle Depth or Warm Narrator. Deeper is not automatically better: authority also comes from slower pace, pauses, and ending sentences on a falling note.</div>'},
    {title:'Step 4: read your live score', go:'practice', body:
      '<p>While you talk you will see your pitch in Hz and as a note, a <b>voice score ring</b>, and the <b>depth meter</b>.</p>'+
      '<ul><li><b>Depth meter</b>: the amber marker is your voice, the green zone is the target. Left means deeper than your baseline.</li>'+
      '<li><b>Score</b> = pitch (50%) + resonance (30%) + steadiness (20%). Green at 80 or above means you are in the zone.</li>'+
      '<li>The feedback line gives <b>one fix at a time</b>.</li></ul>'+
      '<div class="analogy">It is a guitar tuner: the marker is the needle, the green zone is the in-tune window. You are steering the needle into the window while speaking normally.</div>'},
    {title:'Step 5: reading practice', go:'practice', body:
      '<p>Once the mic is on, your baseline is set and a preset is picked, a <b>script written for that preset</b> appears. Press <b>Start reading</b>, read it aloud at your natural pace, then press <b>Finished reading</b>.</p>'+
      '<ul><li><b>Five scores</b>: pace, pausing, intonation (pitch movement), energy (loudness swing) and steadiness.</li>'+
      '<li><b>Pitch contour</b>: your pitch as a line, with the target movement shaded and your pauses in amber.</li>'+
      '<li><b>Phrasing</b>: whether your pauses landed on commas and full stops.</li>'+
      '<li><b>Play back</b>: hear yourself. It is like a photo of your face instead of your mirror reflection, and much closer to what others hear.</li></ul>'+
      '<div class="tip">Change <b>one thing</b> per attempt, such as slowing down or pausing at full stops, then read again.</div>'},
    {title:'Step 6: track your progress', go:'progress', body:
      '<p>Every reading, live session and warm-up is logged in the <b>Progress</b> tab: a trend chart for any metric, your day streak, best reading, and a recent-sessions table.</p>'+
      '<p>Judge yourself by the <b>trend line</b>, not any single reading. Voices vary day to day like weight on a scale, and the average direction is what counts. <b>Export CSV</b> saves everything to a spreadsheet.</p>'},
    {title:'A 10-minute routine that works', go:null, body:
      '<ol><li><b>Warm up</b> for 2 minutes.</li>'+
      '<li><b>Calibrate</b> for 30 seconds if your profile has not been set today.</li>'+
      '<li><b>Live practice</b> for 2 to 3 minutes on one preset: speak normally and keep the marker in the green zone.</li>'+
      '<li><b>Two or three readings</b>, changing one thing each time.</li>'+
      '<li><b>Play back</b> your best and worst reading and notice the difference.</li>'+
      '<li>Check <b>Progress</b> once a week.</li></ol>'+
      '<div class="analogy">Short and regular beats long and rare, as with the gym: four or five 10-minute sessions a week builds more than one long one. The app suggests a rest after 15 minutes.</div>'+
      '<div class="tip">Never force your voice lower. If you feel tightness, hoarseness or pain, stop and rest. A speech-language pathologist can help with long-term pitch change.</div>'}
  ];
  let tourIdx = 0, tourReturnFocus = null;

  function renderTour(){
    const st = TOUR_STEPS[tourIdx];
    tourStepLabel.textContent = 'Guide · ' + (tourIdx+1) + ' of ' + TOUR_STEPS.length;
    tourTitle.textContent = st.title;
    tourBody.innerHTML = st.body; // static, authored text above
    tourDots.innerHTML = '';
    TOUR_STEPS.forEach((x,i)=>{
      const d = document.createElement('span');
      d.className = 'tour-dot' + (i === tourIdx ? ' on' : '');
      tourDots.appendChild(d);
    });
    tourBack.style.visibility = tourIdx === 0 ? 'hidden' : 'visible';
    tourNext.textContent = tourIdx === TOUR_STEPS.length-1 ? 'Done' : 'Next';
    tourGo.style.display = st.go ? '' : 'none';
    tourSkip.style.display = tourIdx === TOUR_STEPS.length-1 ? 'none' : '';
    tourEl.querySelector('.tour-card').scrollTop = 0;
  }
  function openTour(){
    tourReturnFocus = document.activeElement;
    tourIdx = 0;
    renderTour();
    tourEl.hidden = false;
    tourNext.focus();
  }
  function closeTour(){
    tourEl.hidden = true;
    store.set('tourSeen', '1');
    if(tourReturnFocus && tourReturnFocus.focus){ try{ tourReturnFocus.focus(); }catch(e){} }
  }
  tourNext.addEventListener('click', ()=>{
    if(tourIdx >= TOUR_STEPS.length-1){ closeTour(); return; }
    tourIdx++; renderTour();
  });
  tourBack.addEventListener('click', ()=>{ if(tourIdx > 0){ tourIdx--; renderTour(); } });
  tourSkip.addEventListener('click', closeTour);
  tourGo.addEventListener('click', ()=>{
    const go = TOUR_STEPS[tourIdx].go;
    closeTour();
    if(go) showTab(go);
  });
  guideBtn.addEventListener('click', openTour);
  document.addEventListener('keydown', (e)=>{
    if(tourEl.hidden) return;
    if(e.key === 'Escape'){ closeTour(); return; }
    if(e.key === 'ArrowRight'){ tourNext.click(); return; }
    if(e.key === 'ArrowLeft'){ tourBack.click(); return; }
    if(e.key === 'Tab'){ // keep focus inside the dialog
      const items = Array.prototype.filter.call(tourEl.querySelectorAll('button'), b=> b.offsetParent !== null && b.style.visibility !== 'hidden');
      if(!items.length) return;
      const first = items[0], last = items[items.length-1];
      if(e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
      else if(!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
    }
  });
  tourEl.addEventListener('click', (e)=>{ if(e.target === tourEl) closeTour(); });

  // ---------- Rest reminder ----------
  restDismiss.addEventListener('click', ()=>{
    restAnchor = performance.now();
    restShown = false;
    restNote.classList.remove('show');
  });

  // ---------- Main analysis loop ----------
  function loop(){
    if(!running) return;
    analyser.getByteFrequencyData(freqData);
    analyser.getFloatTimeDomainData(timeData);

    drawSpectrum(freqData, audioCtx.sampleRate, analyser.frequencyBinCount);

    if(noiseProbe){
      noiseProbe.vals.push(computeRMS(timeData));
      if(performance.now() - noiseProbe.start > 1500) finishNoiseProbe();
    }

    const f0 = playingClip ? -1 : detectPitch(timeData, audioCtx.sampleRate);
    const centroid = spectralCentroid(freqData, audioCtx.sampleRate, analyser.fftSize, 4000);

    if(f0 > 0){
      hasVoice = true;
      smoothedF0 = smoothedF0===0 ? f0 : smoothedF0*0.75 + f0*0.25;
      smoothedCentroid = smoothedCentroid===0 ? centroid : smoothedCentroid*0.8 + centroid*0.2;
      pitchValueEl.textContent = Math.round(smoothedF0);
      noteValueEl.textContent = freqToNote(smoothedF0);
    } else {
      hasVoice = false;
    }

    if(warm.active) warmTick(f0, computeRMS(timeData));

    if(readingActive){
      const now = performance.now();
      const rmsNow = computeRMS(timeData);
      readingRmsFrames.push({t: now, rms: rmsNow});
      if(f0 > 0) readingF0Frames.push({t: now, f0: f0});
      readingElapsedEl.textContent = ((now - readingStartPerf)/1000).toFixed(1);
      if(now - lastContourDraw > 120){ lastContourDraw = now; drawLiveContour(); }
    }

    const tNow = performance.now();
    if(!restShown && tNow - restAnchor > REST_MS){
      restShown = true;
      const mins = Math.round((tNow - restAnchor)/60000);
      restText.textContent = "You've been voicing for about " + mins + " minutes. A sip of water and a short rest keeps your voice happy.";
      restNote.classList.add('show');
    }

    if(calibrating){
      if(f0>0) calibSamples.push({f0, centroid});
    } else if(baseline && currentPreset){
      const def = getActivePresetDef();
      if(hasVoice && def){
        const shift = 12*Math.log2(smoothedF0/baseline.f0);
        recentShifts.push(shift);
        if(recentShifts.length>20) recentShifts.shift();

        const ratio = smoothedCentroid / baseline.centroid;
        const pScore = pitchScoreFn(shift, def.lo, def.hi);
        const rScore = resonanceScoreFn(ratio, def.resonance);
        const sScore = stabilityScoreFn(recentShifts);
        const overall = pScore*0.5 + rScore*0.3 + sScore*0.2;
        smoothedScore = smoothedScore===0 ? overall : smoothedScore*0.85 + overall*0.15;

        const tScore = performance.now();
        if(sess.n === 0) sess.first = tScore;
        sess.last = tScore;
        sess.n++;
        sess.sum += smoothedScore;
        if(smoothedScore > sess.peak) sess.peak = smoothedScore;
        avgScoreEl.textContent = Math.round(sess.sum/sess.n);
        peakScoreEl.textContent = Math.round(sess.peak);

        const pct = shiftToPercent(shift);
        depthMarkerEl.style.left = pct + '%';
        depthShiftLabel.textContent = (shift>=0?'+':'') + shift.toFixed(1) + ' semitones';

        scoreNumberEl.textContent = Math.round(smoothedScore);
        const offset = RING_CIRC * (1 - smoothedScore/100);
        scoreRing.setAttribute('stroke-dashoffset', offset);
        scoreRing.setAttribute('stroke', smoothedScore>=80?'#46e89a':(smoothedScore>=50?'#f2a93b':'#ff6452'));

        feedbackText.textContent = pickFeedback(smoothedScore, pScore, rScore, sScore, shift, def);

        const now = performance.now();
        if(now - lastProgressSave > 4000){
          lastProgressSave = now;
          const prog = presetProgress[def.id] || {best:0, sessions:0};
          if(smoothedScore > prog.best) prog.best = smoothedScore;
          presetProgress[def.id] = prog;
          saveProgress(presetProgress);
          bestScoreDisplayEl.textContent = Math.round(prog.best);
        }
      } else {
        feedbackText.textContent = 'Keep talking — listening for your voice...';
      }
    }

    rafId = requestAnimationFrame(loop);
  }

  // ---------- Calibration flow ----------
  function startCalibration(){
    calibrating = true;
    profileSelect.disabled = true;
    calibSamples = [];
    calibPromptBox.style.display = 'block';
    calibrateBtn.disabled = true;
    let secondsLeft = 6;
    calibCountdown.textContent = secondsLeft;
    calibTimer = setInterval(()=>{
      secondsLeft--;
      calibCountdown.textContent = secondsLeft;
      if(secondsLeft<=0){
        clearInterval(calibTimer);
        finishCalibration();
      }
    },1000);
  }

  async function finishCalibration(){
    calibrating = false;
    calibPromptBox.style.display = 'none';
    calibrateBtn.disabled = false;
    if(calibSamples.length < 5){
      profileSelect.disabled = false;
      showError("Calibration didn't pick up enough voice — make sure your mic is working and try again, speaking a bit louder.");
      return;
    }
    clearError();
    const f0s = calibSamples.map(s=>s.f0);
    const centroids = calibSamples.map(s=>s.centroid);
    baseline = {
      f0: median(f0s),
      centroid: median(centroids),
      calibratedAt: new Date().toISOString()
    };
    profiles.items[profiles.active].baseline = baseline;
    await saveProfiles();
    profileSelect.disabled = false;
    renderBaselineInfo();
    feedbackText.textContent = 'Baseline set. Pick a target voice preset to start scoring.';
    updateDepthZoneVisual();
    refreshReadingPanelVisibility();
  }

  function renderBaselineInfo(){
    if(!baseline){
      baselineInfo.textContent = 'No calibration saved for this profile yet.';
      return;
    }
    const d = new Date(baseline.calibratedAt);
    baselineInfo.textContent = 'Baseline: ' + Math.round(baseline.f0) + ' Hz (' + freqToNote(baseline.f0) + ') — calibrated ' + d.toLocaleDateString() + '. Recalibrate any time.';
    if(refTarget){ renderRefNote(); renderPresetList(); updateDepthZoneVisual(); } // reference pitch target depends on the baseline
  }

  // ---------- Mic control ----------
  async function startMic(){
    clearError();
    try{
      micStream = await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true, noiseSuppression:true}});
    }catch(err){
      if(err && err.name === 'NotAllowedError'){
        showError("Microphone access was blocked. Check your browser's permission prompt or site settings. If this preview won't allow mic access at all, try opening this file directly in a browser tab instead.");
      } else {
        showError('Could not access the microphone: ' + (err && err.message ? err.message : 'unknown error') + '.');
      }
      return;
    }
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    sourceNode = audioCtx.createMediaStreamSource(micStream);
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = 0.75;
    sourceNode.connect(analyser);
    freqData = new Uint8Array(analyser.frequencyBinCount);
    timeData = new Float32Array(analyser.fftSize);

    running = true;
    silenceRms = 0.018;
    noiseProbe = {start: performance.now(), vals: []};
    noiseNote.textContent = 'Checking room noise — stay quiet for a second…';
    noiseNote.className = 'noise-note show';
    restAnchor = performance.now();
    restShown = false;
    restNote.classList.remove('show');
    statusDot.classList.add('live');
    statusLabel.textContent = 'Listening';
    micBtn.textContent = 'Stop microphone';
    calibrateBtn.disabled = false;
    if(!baseline){
      feedbackText.textContent = 'Calibrate your baseline to begin.';
    } else if(!currentPreset){
      feedbackText.textContent = 'Pick a target voice preset to start scoring.';
    }
    refreshReadingPanelVisibility();
    loop();
  }

  function stopMic(){
    running = false;
    if(rafId) cancelAnimationFrame(rafId);
    if(readingActive) cancelReadingSession();
    logLiveSession();
    restNote.classList.remove('show');
    noiseProbe = null;
    noiseNote.className = 'noise-note';
    if(warm.active) cancelWarm();
    clearClip();
    if(micStream){ micStream.getTracks().forEach(t=>t.stop()); }
    if(audioCtx){ audioCtx.close(); }
    statusDot.classList.remove('live');
    statusLabel.textContent = 'Idle';
    micBtn.textContent = 'Start microphone';
    pitchValueEl.textContent = '--';
    noteValueEl.textContent = 'No pitch detected';
    sctx.clearRect(0,0,spectrumCanvas.width, spectrumCanvas.height);
    refreshReadingPanelVisibility();
  }


  micBtn.addEventListener('click', ()=>{
    if(running) stopMic(); else startMic();
  });
  calibrateBtn.addEventListener('click', startCalibration);

  // ---------- Canvas resize for crispness ----------
  function fitCanvas(){
    const rect = spectrumCanvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    spectrumCanvas.width = Math.max(300, rect.width * dpr);
    spectrumCanvas.height = 160 * dpr;
    sctx.setTransform(dpr,0,0,dpr,0,0);
  }
  window.addEventListener('resize', ()=>{
    if(!viewPractice.hidden){ fitCanvas(); redrawContour(); }
    else if(!viewProgress.hidden) renderProgress();
  });

  // ---------- Init ----------
  async function init(){
    fitCanvas();
    renderPresetList();
    updateDepthZoneVisual();
    profiles = await loadProfiles();
    baseline = profiles.items[profiles.active].baseline;
    renderProfileUI();
    renderBaselineInfo();
    presetProgress = await loadProgress();
    history = await loadHistory();
    refTarget = await loadJSON('reference', null);
    renderRefNote();
    renderPresetList();
    if(!(await store.get('tourSeen'))) openTour(); // first visit: offer the guide
    refreshReadingPanelVisibility();
  }
  init();

})();
