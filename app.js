'use strict';

const REGIONS = ['胸部', '背部', '肩部', '手臂', '核心', '臀部', '大腿', '小腿', '全身'];
const BACK_VIEW_REGIONS = new Set(['背部', '臀部']);
const REGION_GROUPS = {
  upper: { label: '上半身', regions: ['胸部', '背部', '肩部', '手臂'] },
  core: { label: '核心', regions: ['核心'] },
  lower: { label: '下半身', regions: ['臀部', '大腿', '小腿'] },
  full: { label: '全身', regions: ['全身'] }
};
const REGION_ALIASES = { 胸: '胸部', 背: '背部', 肩: '肩部', 臀腿: '大腿', 臀: '臀部' };
const DIFFICULTIES = ['初级', '中级', '高级'];
const ENERGY_TABLE = [
  { keys: ['俯卧撑', '标准俯卧撑'], value: 0.0045 },
  { keys: ['跪姿俯卧撑', '跪式俯卧撑'], value: 0.0032 },
  { keys: ['上斜俯卧撑'], value: 0.0028 },
  { keys: ['深蹲', '徒手深蹲'], value: 0.0038 },
  { keys: ['深蹲跳', '跳跃深蹲'], value: 0.0068 },
  { keys: ['弓步蹲', '箭步蹲'], value: 0.0048 },
  { keys: ['保加利亚分腿蹲'], value: 0.0052 },
  { keys: ['臀桥', '静态臀桥'], value: 0.0026 },
  { keys: ['单腿臀桥'], value: 0.0033 },
  { keys: ['开合跳'], value: 0.0055 },
  { keys: ['高抬腿'], value: 0.0058 },
  { keys: ['波比跳', '立卧撑跳'], value: 0.0080 },
  { keys: ['登山跑', '登山者'], value: 0.0056 },
  { keys: ['卷腹', '仰卧卷腹'], value: 0.0022 },
  { keys: ['反向卷腹'], value: 0.0028 },
  { keys: ['仰卧抬腿', '平躺抬腿'], value: 0.0028 },
  { keys: ['俄罗斯转体'], value: 0.0025 },
  { keys: ['平板支撑'], value: 0.0018 },
  { keys: ['侧平板支撑'], value: 0.0019 },
  { keys: ['鸟狗式'], value: 0.0018 },
  { keys: ['死虫式'], value: 0.0017 },
  { keys: ['侧平举', '哑铃侧平举'], value: 0.0024 },
  { keys: ['前平举'], value: 0.0022 },
  { keys: ['俯身飞鸟'], value: 0.0025 },
  { keys: ['臂屈伸', '凳上臂屈伸'], value: 0.0031 },
  { keys: ['弯举', '哑铃弯举'], value: 0.0021 },
  { keys: ['划船', '俯身划船'], value: 0.0032 },
  { keys: ['超人式', '小燕飞'], value: 0.0020 },
  { keys: ['靠墙俯卧撑'], value: 0.0018 },
  { keys: ['靠墙静蹲'], value: 0.0023 },
  { keys: ['提踵', '站姿提踵'], value: 0.0017 },
  { keys: ['髋外展', '侧卧抬腿'], value: 0.0019 },
  { keys: ['蚌式开合'], value: 0.0016 }
];
const ENERGY_MAP = new Map();
ENERGY_TABLE.forEach(entry => entry.keys.forEach(key => ENERGY_MAP.set(key.replace(/\s/g, '').toLowerCase(), entry.value)));

const DIFFICULTY_TABLE = [
  { keys: ['靠墙俯卧撑', '跪姿俯卧撑', '跪式俯卧撑', '上斜俯卧撑'], level: '初级', reason: '支撑稳定、冲击较低，并可通过支撑方式降低难度' },
  { keys: ['俯卧撑', '标准俯卧撑'], level: '中级', reason: '需要基础推力和躯干稳定能力' },
  { keys: ['深蹲', '徒手深蹲', '靠墙静蹲'], level: '初级', reason: '动作节奏可控，容易通过幅度调整强度' },
  { keys: ['臀桥', '静态臀桥', '鸟狗式', '死虫式', '超人式', '小燕飞', '提踵', '站姿提踵', '髋外展', '侧卧抬腿', '蚌式开合', '卷腹', '仰卧卷腹'], level: '初级', reason: '动作稳定、低冲击，适合建立基础控制' },
  { keys: ['弓步蹲', '箭步蹲', '单腿臀桥', '高抬腿', '登山跑', '登山者', '反向卷腹', '仰卧抬腿', '平躺抬腿', '俄罗斯转体', '平板支撑', '侧平板支撑'], level: '中级', reason: '需要一定的力量、协调或躯干稳定能力' },
  { keys: ['侧平举', '哑铃侧平举', '前平举', '俯身飞鸟', '臂屈伸', '凳上臂屈伸', '弯举', '哑铃弯举', '划船', '俯身划船'], level: '中级', reason: '包含负重或支撑控制，需要基础力量与稳定' },
  { keys: ['深蹲跳', '跳跃深蹲', '开合跳', '波比跳', '立卧撑跳'], level: '高级', reason: '包含跳跃或爆发动作，落地冲击和心肺要求较高' },
  { keys: ['保加利亚分腿蹲'], level: '高级', reason: '单侧负重与平衡要求较高' }
];
const DIFFICULTY_MAP = new Map();
DIFFICULTY_TABLE.forEach(entry => entry.keys.forEach(key => DIFFICULTY_MAP.set(key.replace(/\s/g, '').toLowerCase(), { level: entry.level, reason: entry.reason })));
const DIFFICULTY_KEYWORDS = [
  { pattern: /跳|波比|击掌|爆发|倒立|双力臂/, level: '高级', reason: '名称包含跳跃、爆发或高技巧动作特征' },
  { pattern: /哑铃|杠铃|负重|单腿|保加利亚|引体|俯卧撑|弓步|箭步|登山|俄罗斯|侧平板/, level: '中级', reason: '名称包含负重、单侧或较高稳定要求特征' },
  { pattern: /靠墙|跪姿|上斜|臀桥|鸟狗|死虫|蚌式|侧卧|提踵|卷腹/, level: '初级', reason: '名称包含稳定、低冲击或易降阶动作特征' }
];

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const escapeHTML = value => String(value ?? '').replace(/[&<>'"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char]));
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const uid = () => globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
const dateKey = date => {
  const d = date || new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const fromDateKey = key => new Date(`${key}T00:00:00`);
const formatBytes = bytes => {
  if (!bytes) return '0 MB';
  if (bytes >= 1073741824) return `${(bytes / 1073741824).toFixed(1)} GB`;
  return `${Math.max(.1, bytes / 1048576).toFixed(1)} MB`;
};
const safeParse = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
};

const state = {
  db: null,
  exercises: [],
  body: safeParse('light-move-body', null),
  history: safeParse('light-move-history', []),
  selectedRegions: new Set(),
  bodyView: 'front',
  minutes: 20,
  plan: [],
  checked: new Set(),
  workoutStartedAt: null,
  currentView: 'home',
  calendarMonth: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  selectedDate: dateKey(),
  pendingVideo: null,
  pendingMediaType: null,
  pendingThumbnail: null,
  pendingCoverCustom: false,
  nameEdited: false,
  difficultyEdited: false,
  previewURL: null,
  replaceIndex: null,
  confirmAction: null,
  lastPlanSignature: '',
  dragIndex: null
};
const videoURLs = new Map();
let toastTimer;
let cloudDirty = (() => { try { return localStorage.getItem('light-move-cloud-dirty') === '1'; } catch { return false; } })();
let cloudSyncTimer;
let cloudSyncRunning = false;
let cloudSyncAgain = false;
let cloudConflict = false;
let cloudChangeVersion = 0;

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('light-move-db', 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains('exercises')) {
        request.result.createObjectStore('exercises', { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function dbGetAll() {
  return new Promise((resolve, reject) => {
    const request = state.db.transaction('exercises', 'readonly').objectStore('exercises').getAll();
    request.onsuccess = () => resolve(request.result || []);
    request.onerror = () => reject(request.error);
  });
}

function dbPut(exercise) {
  return new Promise((resolve, reject) => {
    const request = state.db.transaction('exercises', 'readwrite').objectStore('exercises').put(exercise);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

function dbDelete(id) {
  return new Promise((resolve, reject) => {
    const request = state.db.transaction('exercises', 'readwrite').objectStore('exercises').delete(id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

function getVideoURL(exercise) {
  if (!exercise.videoBlob) return '';
  if (!videoURLs.has(exercise.id)) videoURLs.set(exercise.id, URL.createObjectURL(exercise.videoBlob));
  return videoURLs.get(exercise.id);
}

function releaseVideoURL(id) {
  if (videoURLs.has(id)) {
    URL.revokeObjectURL(videoURLs.get(id));
    videoURLs.delete(id);
  }
}

function cloudEnabled() {
  return Boolean(window.SoloFitCloud?.isConfigured() && window.SoloFitCloud.hasKey());
}

function persistCloudDirty() {
  try { localStorage.setItem('light-move-cloud-dirty', cloudDirty ? '1' : '0'); } catch { /* Local data stores report their own errors. */ }
}

function updateCloudUI() {
  const cloud = window.SoloFitCloud;
  const status = cloud?.getStatus() || { state: 'unconfigured', message: '' };
  const connected = cloudEnabled();
  const labels = {
    unconfigured: '仅存在本机',
    local: connected ? (cloudDirty ? '等待云同步' : '私密工作区已连接') : '仅存在本机',
    syncing: '正在同步',
    synced: '云端已同步',
    conflict: '同步冲突',
    error: '同步待重试'
  };
  const label = labels[status.state] || '仅存在本机';
  $('#cloud-status-text').textContent = label;
  $('#cloud-status').className = `local-badge is-${status.state}`;
  $('#cloud-modal-state').textContent = label;
  const details = {
    unconfigured: '当前静态站点尚未配置 Supabase，现有离线功能不受影响。',
    local: connected ? (cloudDirty ? '本机有尚未同步的改动，联网后会自动重试。' : '私密工作区已连接。') : '当前改动只保存在此浏览器，可在下方创建私密工作区。',
    syncing: '正在上传改动或检查云端版本，请勿关闭页面。',
    synced: '身体数据、动作元数据和打卡记录已同步；视频仅在需要时下载并缓存到本机。',
    conflict: '检测到其他设备已先更新云端，请选择保留的版本。',
    error: status.message || '网络暂时不可用，本机数据已保留，可稍后重试。'
  };
  $('#cloud-detail').textContent = details[status.state] || details.local;
  $('#cloud-connected-actions').classList.toggle('hidden', !connected);
  $('#cloud-link-field').classList.toggle('hidden', !connected);
  $('#cloud-setup-panel').classList.toggle('hidden', connected || !cloud?.isConfigured());
  $('#cloud-conflict-panel').classList.toggle('hidden', !cloudConflict);
  $('#cloud-sync-now').disabled = status.state === 'syncing';
  $('#cloud-private-link').value = connected ? cloud.getPrivateLink() : '';
}

function markCloudDirty() {
  if (!cloudEnabled()) return;
  cloudDirty = true;
  cloudConflict = false;
  cloudChangeVersion += 1;
  persistCloudDirty();
  window.SoloFitCloud.setStatus('local');
  clearTimeout(cloudSyncTimer);
  cloudSyncTimer = setTimeout(() => syncCloud({ silent: true }), 900);
}

function cloudPayload() {
  return {
    body: state.body,
    history: state.history,
    exercises: state.exercises.map(exercise => {
      const { videoBlob, ...metadata } = exercise;
      return {
        ...metadata,
        mediaSize: videoBlob?.size || exercise.mediaSize || 0,
        hasMedia: Boolean(videoBlob || exercise.mediaPath)
      };
    })
  };
}

async function applyRemoteState(remote) {
  const previous = new Map(state.exercises.map(exercise => [exercise.id, exercise]));
  const remoteExercises = Array.isArray(remote.exercises) ? remote.exercises : [];
  const nextExercises = remoteExercises.map(exercise => {
    const cached = previous.get(exercise.id);
    const canReuse = cached?.videoBlob && cached.mediaPath === exercise.mediaPath && cached.mediaRevision === exercise.mediaRevision;
    return { ...exercise, videoBlob: canReuse ? cached.videoBlob : null };
  });
  const remoteIds = new Set(nextExercises.map(exercise => exercise.id));
  for (const exercise of state.exercises) {
    if (!remoteIds.has(exercise.id)) {
      releaseVideoURL(exercise.id);
      await dbDelete(exercise.id);
    }
  }
  for (const exercise of nextExercises) {
    releaseVideoURL(exercise.id);
    await dbPut(exercise);
  }
  state.exercises = nextExercises;
  state.body = remote.body || null;
  state.history = Array.isArray(remote.history) ? remote.history : [];
  try {
    localStorage.setItem('light-move-body', JSON.stringify(state.body));
    localStorage.setItem('light-move-history', JSON.stringify(state.history));
  } catch { /* IndexedDB still retains the exercise cache. */ }
  state.plan = [];
  state.checked = new Set();
  state.lastPlanSignature = '';
  if (state.currentView === 'workout' || state.currentView === 'plan') navigate('home');
  renderBodySummary();
  renderHomeStats();
  renderLibrary();
  renderRecords();
  updateStorage();
}

async function ensureExerciseMedia(exercise) {
  if (exercise.videoBlob) return exercise.videoBlob;
  if (!exercise.mediaPath || !cloudEnabled()) throw new Error('此素材尚未缓存，请联网并连接私密工作区后重试');
  const blob = await window.SoloFitCloud.download(exercise);
  exercise.videoBlob = blob;
  exercise.mediaSize = blob.size;
  exercise.mediaMime = blob.type || exercise.mediaMime;
  await dbPut(exercise);
  releaseVideoURL(exercise.id);
  return blob;
}

async function syncCloud({ force = false, silent = false } = {}) {
  const cloud = window.SoloFitCloud;
  if (!cloudEnabled() || cloudSyncRunning) {
    if (cloudSyncRunning) cloudSyncAgain = true;
    return;
  }
  cloudSyncRunning = true;
  cloudSyncAgain = false;
  cloud.setStatus('syncing');
  const syncingVersion = cloudChangeVersion;
  try {
    if (cloudDirty) {
      for (const exercise of state.exercises) {
        if (exercise.videoBlob && (!exercise.mediaPath || exercise.mediaUploadedAt !== exercise.mediaRevision)) {
          const uploaded = await cloud.upload(exercise.id, exercise.videoBlob, exercise.mediaFileName || `${exercise.id}.${exercise.mediaType === 'image' ? 'jpg' : exercise.mediaType === 'gif' ? 'gif' : 'mp4'}`);
          exercise.mediaPath = uploaded.path;
          exercise.mediaSize = uploaded.size;
          exercise.mediaMime = uploaded.contentType;
          exercise.mediaUploadedAt = exercise.mediaRevision;
          await dbPut(exercise);
        }
      }
      await cloud.push(cloudPayload(), force);
      if (syncingVersion === cloudChangeVersion) {
        cloudDirty = false;
        persistCloudDirty();
      } else cloudSyncAgain = true;
    } else {
      const remote = await cloud.pull();
      if (syncingVersion === cloudChangeVersion) await applyRemoteState(remote);
      else cloudSyncAgain = true;
    }
    cloudConflict = false;
    cloud.setStatus(cloudDirty ? 'local' : 'synced');
    if (!silent) showToast(cloudDirty ? '云端已更新，本机还有新改动待同步' : '云同步已完成');
  } catch (error) {
    if (error.status === 409) {
      cloudConflict = true;
      cloud.setStatus('conflict');
      if (!$('#cloud-modal').open) $('#cloud-modal').showModal();
    } else {
      cloud.setStatus('error', error.message);
      if (!silent) showToast(`同步失败：${error.message}`);
    }
  } finally {
    cloudSyncRunning = false;
    updateCloudUI();
    if (cloudSyncAgain && cloudDirty) {
      cloudSyncAgain = false;
      clearTimeout(cloudSyncTimer);
      cloudSyncTimer = setTimeout(() => syncCloud({ silent: true }), 1200);
    }
  }
}

async function initCloud() {
  await window.SoloFitCloud?.ready();
  updateCloudUI();
  if (!cloudEnabled()) return;
  if (window.SoloFitCloud.consumeKeyChange()) {
    cloudDirty = false;
    persistCloudDirty();
  }
  await syncCloud({ silent: true });
}

function showToast(message) {
  const toast = $('#toast');
  $('span', toast).textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2800);
}

function showConfirm(title, message, action, confirmText = '确认') {
  $('#confirm-title').textContent = title;
  $('#confirm-message').textContent = message;
  $('#confirm-ok').textContent = confirmText;
  state.confirmAction = action;
  $('#confirm-modal').showModal();
}

function navigate(view) {
  if (view === 'workout' && !state.plan.length) return;
  state.currentView = view;
  $$('.view').forEach(section => section.classList.toggle('is-active', section.dataset.view === view));
  $$('#bottom-nav button').forEach(button => button.classList.toggle('is-active', button.dataset.nav === view || (view === 'plan' && button.dataset.nav === 'home')));
  $('#bottom-nav').classList.toggle('is-hidden', view === 'workout');
  window.scrollTo({ top: 0, behavior: 'instant' });
  if (view === 'library') {
    renderLibrary();
    updateStorage();
  }
  if (view === 'records') renderRecords();
  if (view === 'home') renderHomeStats();
}

function getIntensity(body = state.body) {
  if (!body) return { key: 'medium', name: '中', bmi: 0, sets: 3, factor: 1 };
  const bmi = body.weight / ((body.height / 100) ** 2);
  if (bmi < 18.5) return { key: 'low', name: '低', bmi, sets: 2, factor: .85 };
  if (bmi <= 24) return { key: 'medium', name: '中', bmi, sets: 3, factor: 1 };
  return { key: 'high', name: '高', bmi, sets: 4, factor: 1.18 };
}

function findEnergy(name) {
  return ENERGY_MAP.get(String(name || '').replace(/\s/g, '').toLowerCase()) ?? null;
}

function suggestDifficulty(name) {
  const normalized = String(name || '').replace(/\s/g, '').toLowerCase();
  if (!normalized) return null;
  if (DIFFICULTY_MAP.has(normalized)) return DIFFICULTY_MAP.get(normalized);
  return DIFFICULTY_KEYWORDS.find(rule => rule.pattern.test(normalized)) || null;
}

function getExerciseMediaType(exercise) {
  if (exercise.mediaType) return exercise.mediaType;
  const type = exercise.videoBlob?.type || '';
  if (type === 'image/gif') return 'gif';
  return type.startsWith('image/') ? 'image' : 'video';
}

function getRecommendation(name) {
  const energy = findEnergy(name);
  const intensity = getIntensity();
  const weight = state.body?.weight || 60;
  if (energy === null) return { sets: 3, reps: 12, energy: null, matched: false, intensity, weight };
  const reps = clamp(Math.round((8 + weight * .06 + energy * 900) * intensity.factor), 6, 30);
  return { sets: intensity.sets, reps, energy, matched: true, intensity, weight };
}

function estimateSeconds(exercise) {
  const intensity = getIntensity();
  const sets = Math.max(1, Number(exercise.sets) || 1);
  const reps = Math.max(0, Number(exercise.reps) || 0);
  const secondsPerRep = 3 + Math.min(.5, (exercise.energy || 0) * 70);
  const rest = intensity.key === 'high' ? 30 : 40;
  return Math.round(sets * reps * secondsPerRep + Math.max(0, sets - 1) * rest);
}

function toggleRegion(region) {
  const selectingRegion = !state.selectedRegions.has(region);
  if (region === '全身') {
    state.selectedRegions = state.selectedRegions.has('全身') && state.selectedRegions.size === 1 ? new Set() : new Set(['全身']);
  } else {
    state.selectedRegions.delete('全身');
    if (state.selectedRegions.has(region)) {
      state.selectedRegions.delete(region);
    } else {
      if (state.selectedRegions.size >= 3) state.selectedRegions.delete(state.selectedRegions.values().next().value);
      state.selectedRegions.add(region);
    }
  }
  if (selectingRegion) setBodyView(BACK_VIEW_REGIONS.has(region) ? 'back' : 'front');
  renderRegionOptions();
}

function renderFilterRegions() {
  const select = $('#filter-region');
  const previous = select.value;
  const groupOptions = Object.entries(REGION_GROUPS).map(([key, group]) => `<option value="group:${key}">${group.label}</option>`).join('');
  const regionOptions = REGIONS.map(region => `<option value="region:${region}">${region}</option>`).join('');
  select.innerHTML = `<option value="">全部部位</option><optgroup label="部位大类">${groupOptions}</optgroup><optgroup label="具体部位">${regionOptions}</optgroup>`;
  select.disabled = false;
  select.value = [...select.options].some(option => option.value === previous) ? previous : '';
}

function syncBodyMap() {
  window.SoloFitBodyMap?.update({
    selectedRegions: [...state.selectedRegions],
    view: state.bodyView === 'back' ? 'BACK' : 'FRONT',
    onSelectRegion: toggleRegion
  });
}

function renderRegionOptions() {
  const picker = $('#region-picker');
  if (!picker.children.length) {
    const exerciseRegion = $('#exercise-region').value;
    const regionButton = region => `<button type="button" class="${region === '全身' ? 'region-button-full' : ''}" data-region="${region}" aria-pressed="false">${region}</button>`;
    picker.innerHTML = ['肩部', '胸部', '手臂', '核心', '大腿', '小腿', '背部', '臀部', '全身'].map(regionButton).join('');
    $('#exercise-region').innerHTML = REGIONS.map(region => `<option value="${region}">${region}</option>`).join('');
    $('#exercise-region').value = REGIONS.includes(exerciseRegion) ? exerciseRegion : '胸部';
    renderFilterRegions();
  }
  $$('[data-region]', picker).forEach(button => {
    const selected = state.selectedRegions.has(button.dataset.region);
    button.classList.toggle('is-selected', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
  syncBodyMap();
}

function setBodyView(view) {
  state.bodyView = view;
  $$('[data-body-view]').forEach(button => {
    const active = button.dataset.bodyView === view;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  syncBodyMap();
}

function renderBodySummary() {
  const summary = $('#body-summary');
  if (!state.body) {
    summary.innerHTML = '<span>尚未填写身体数据</span><button type="button" id="body-summary-edit">去填写</button>';
  } else {
    const intensity = getIntensity();
    summary.innerHTML = `<span>${state.body.height} cm · ${state.body.weight} kg · ${intensity.name}强度</span><button type="button" id="body-summary-edit">修改</button>`;
  }
}

function openBodyModal() {
  $('#body-height').value = state.body?.height || '';
  $('#body-weight').value = state.body?.weight || '';
  $('#body-level').value = state.body?.level || '初级';
  updateBMIPreview();
  $('#body-modal').showModal();
}

function updateBMIPreview() {
  const height = Number($('#body-height').value);
  const weight = Number($('#body-weight').value);
  const preview = $('#bmi-preview');
  if (!height || !weight) {
    preview.textContent = '填写后计算今日强度';
    return;
  }
  const intensity = getIntensity({ height, weight });
  preview.innerHTML = `BMI <strong>${intensity.bmi.toFixed(1)}</strong> · 推荐今日采用 <strong>${intensity.name}强度</strong>`;
}

function renderHomeStats() {
  const streak = calculateStreak();
  $('#streak-count').textContent = streak;
  $('#total-count').textContent = state.history.length;
  $('#stat-message').textContent = streak >= 7 ? '稳定发生，已经成为日常。' : streak >= 3 ? '节奏出现了，继续保持。' : state.history.length ? '每一次回来，都值得肯定。' : '小小开始，也算数。';
  $('#latest-plan').classList.toggle('hidden', !state.plan.length || state.currentView === 'workout');
}

function calculateStreak() {
  const days = new Set(state.history.map(record => record.date));
  if (!days.size) return 0;
  const cursor = new Date();
  if (!days.has(dateKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (days.has(dateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function updateEnergyHint() {
  const name = $('#exercise-name').value;
  const result = getRecommendation(name);
  const suggestion = suggestDifficulty(name);
  const hint = $('#energy-hint');
  hint.classList.toggle('is-found', result.matched);
  if (result.matched) {
    hint.textContent = `已匹配内置动作 · 单位耗能 ${result.energy.toFixed(4)} 千卡 / kg / 次`;
    $('#recommend-reason').textContent = `建议 ${result.sets} 组 × ${result.reps} 次 · ${result.weight} kg · ${result.intensity.name}强度`;
  } else {
    hint.textContent = name.trim() ? '未匹配内置动作，建议参数可手动修改' : '选择素材后自动读取文件名，可手动修改';
    $('#recommend-reason').textContent = name.trim() ? '建议 3 组 × 12 次 · 未匹配动作默认值' : '根据动作、体重与 BMI 强度估算';
  }
  if (!state.difficultyEdited) {
    $('#exercise-difficulty').value = suggestion?.level || '';
    $('#difficulty-hint').textContent = suggestion ? `本地建议：${suggestion.reason}，可修改` : name.trim() ? '暂未判断，请手动选择动作难度' : '根据动作名称提供本地建议';
  }
}

function updateAlgorithmDetails() {
  const name = $('#exercise-name').value;
  const result = getRecommendation(name);
  const bodyText = state.body ? `${state.body.height} cm · ${state.body.weight} kg · BMI ${result.intensity.bmi.toFixed(1)}` : '尚未填写身体数据，暂按 60 kg 与中强度演示';
  const calculation = result.matched
    ? `（8 + ${result.weight} × 0.06 + ${result.energy} × 900）× ${result.intensity.factor}，取整并限制在 6～30 次 = ${result.reps} 次`
    : '当前动作未匹配单位耗能，直接使用默认 3 组 × 12 次。';
  $('#algorithm-current').innerHTML = `<span>本次代入</span><strong>${escapeHTML(name.trim() || '尚未输入动作名称')}</strong><p>${bodyText}</p><p>${calculation}</p><b>推荐 ${result.sets} 组 × ${result.reps} 次</b>`;
}

function renderCoverEditor() {
  const isVideo = state.pendingMediaType === 'video';
  $('#cover-editor').classList.toggle('hidden', !isVideo);
  const preview = $('#cover-preview');
  const showCustom = isVideo && state.pendingCoverCustom && state.pendingThumbnail;
  preview.classList.toggle('hidden', !showCustom);
  $('#remove-cover').classList.toggle('hidden', !showCustom);
  if (showCustom) preview.src = state.pendingThumbnail;
  else preview.removeAttribute('src');
  $('#cover-status').textContent = showCustom ? '已选择图片或 GIF，更换动作名称不会影响封面' : '未设置时将自动截取视频画面';
}

function showFormMedia(blob, type, thumbnail = '', exercise = null) {
  const video = $('#video-preview');
  const image = $('#image-preview');
  video.pause();
  video.removeAttribute('src');
  video.removeAttribute('poster');
  video.load();
  image.removeAttribute('src');
  const hasMedia = Boolean(blob);
  video.classList.toggle('hidden', !hasMedia || type !== 'video');
  image.classList.toggle('hidden', !hasMedia || type === 'video');
  $('#upload-placeholder').classList.toggle('hidden', hasMedia);
  $('#video-change').classList.toggle('hidden', !hasMedia);
  if (!hasMedia) return;
  const url = state.previewURL || (exercise ? getVideoURL(exercise) : URL.createObjectURL(blob));
  if (type === 'video') {
    video.src = url;
    video.poster = thumbnail || '';
  } else {
    image.src = url;
  }
}

async function openExerciseModal(id = null) {
  const form = $('#exercise-form');
  form.reset();
  state.pendingVideo = null;
  state.pendingMediaType = null;
  state.pendingThumbnail = null;
  state.pendingCoverCustom = false;
  if (state.previewURL) {
    URL.revokeObjectURL(state.previewURL);
    state.previewURL = null;
  }
  const exercise = state.exercises.find(item => item.id === id);
  if (exercise && !exercise.videoBlob) {
    showToast('正在下载私有素材到本机缓存');
    try { await ensureExerciseMedia(exercise); } catch (error) { showToast(error.message); return; }
  }
  state.nameEdited = Boolean(exercise);
  state.difficultyEdited = Boolean(exercise);
  $('#exercise-id').value = exercise?.id || '';
  $('#exercise-modal-title').textContent = exercise ? '编辑动作' : '录入动作';
  $('#exercise-name').value = exercise?.name || '';
  $('#exercise-region').value = exercise?.region || '胸部';
  $('#exercise-difficulty').value = exercise?.difficulty || '';
  $('#exercise-muscle').value = exercise?.muscle || '';
  $('#exercise-sets').value = exercise?.sets || 3;
  $('#exercise-reps').value = exercise?.reps || 12;
  if (exercise?.videoBlob) {
    state.pendingMediaType = getExerciseMediaType(exercise);
    state.pendingThumbnail = exercise.thumbnail || null;
    state.pendingCoverCustom = Boolean(exercise.customCover);
    showFormMedia(exercise.videoBlob, state.pendingMediaType, exercise.thumbnail, exercise);
  } else {
    showFormMedia(null);
  }
  renderCoverEditor();
  updateEnergyHint();
  if (exercise) $('#difficulty-hint').textContent = `已保存为${exercise.difficulty}，修改名称不会自动覆盖`;
  $('#exercise-modal').showModal();
}

async function captureVideoThumbnail(preview) {
  const source = preview.currentSrc || preview.src;
  if (!source || state.pendingCoverCustom) return;
  try {
    await new Promise((resolve, reject) => {
      if (preview.readyState >= 1) return resolve();
      preview.onloadedmetadata = resolve;
      preview.onerror = reject;
    });
    if (Number.isFinite(preview.duration) && preview.duration > .15) {
      preview.currentTime = Math.min(.1, preview.duration / 3);
      await new Promise(resolve => { preview.onseeked = resolve; setTimeout(resolve, 700); });
    }
    const canvas = document.createElement('canvas');
    canvas.width = preview.videoWidth || 640;
    canvas.height = preview.videoHeight || 360;
    canvas.getContext('2d').drawImage(preview, 0, 0, canvas.width, canvas.height);
    if ((preview.currentSrc || preview.src) === source && !state.pendingCoverCustom) state.pendingThumbnail = canvas.toDataURL('image/jpeg', .72);
  } catch {
    // A text cover is used if this browser cannot capture a frame.
  }
}

async function handleVideoSelection(file) {
  if (!file) return;
  const isVideo = file.type.startsWith('video/');
  const isImage = file.type.startsWith('image/') || /\.(gif|png|jpe?g|webp|avif)$/i.test(file.name);
  if (!isVideo && !isImage) {
    showToast('请选择视频、GIF 或图片文件');
    return;
  }
  const type = isVideo ? 'video' : (file.type === 'image/gif' || /\.gif$/i.test(file.name) ? 'gif' : 'image');
  state.pendingVideo = file;
  state.pendingMediaType = type;
  if (type !== 'video') {
    state.pendingThumbnail = null;
    state.pendingCoverCustom = false;
    $('#exercise-cover').value = '';
  }
  if (!state.nameEdited || !$('#exercise-name').value.trim()) {
    $('#exercise-name').value = file.name.replace(/\.[^.]+$/, '').slice(0, 30);
  }
  if (state.previewURL) URL.revokeObjectURL(state.previewURL);
  state.previewURL = URL.createObjectURL(file);
  showFormMedia(file, type, state.pendingThumbnail);
  renderCoverEditor();
  updateEnergyHint();
  if (type === 'video') await captureVideoThumbnail($('#video-preview'));
}

function handleCoverSelection(file) {
  if (!file || state.pendingMediaType !== 'video') return;
  if (!file.type.startsWith('image/') && !/\.(gif|png|jpe?g|webp|avif)$/i.test(file.name)) {
    showToast('封面请选择图片或 GIF');
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    state.pendingThumbnail = reader.result;
    state.pendingCoverCustom = true;
    $('#video-preview').poster = reader.result;
    renderCoverEditor();
  };
  reader.onerror = () => showToast('封面读取失败，请重新选择');
  reader.readAsDataURL(file);
}

async function saveExercise(event) {
  event.preventDefault();
  const id = $('#exercise-id').value;
  const existing = state.exercises.find(item => item.id === id);
  const videoBlob = state.pendingVideo || existing?.videoBlob;
  if (!videoBlob) {
    showToast('请先上传动作素材');
    return;
  }
  const name = $('#exercise-name').value.trim();
  const difficulty = $('#exercise-difficulty').value;
  if (!difficulty) {
    showToast('请选择动作难度');
    $('#exercise-difficulty').focus();
    return;
  }
  const mediaType = state.pendingMediaType || getExerciseMediaType(existing || {});
  const recommendation = getRecommendation(name);
  const sets = clamp(Number($('#exercise-sets').value), 1, 10);
  const reps = clamp(Number($('#exercise-reps').value), 1, 100);
  const exercise = {
    id: id || uid(),
    name,
    region: $('#exercise-region').value,
    muscle: $('#exercise-muscle').value.trim(),
    difficulty,
    energy: recommendation.energy,
    sets,
    reps,
    manualParams: sets !== recommendation.sets || reps !== recommendation.reps,
    videoBlob,
    mediaType,
    thumbnail: mediaType === 'video' ? (state.pendingThumbnail || existing?.thumbnail || '') : '',
    customCover: mediaType === 'video' && state.pendingCoverCustom,
    mediaPath: existing?.mediaPath || '',
    mediaRevision: state.pendingVideo ? Date.now() : (existing?.mediaRevision || existing?.createdAt || Date.now()),
    mediaUploadedAt: existing?.mediaUploadedAt || 0,
    mediaSize: videoBlob.size,
    mediaMime: videoBlob.type || existing?.mediaMime || '',
    mediaFileName: state.pendingVideo?.name || existing?.mediaFileName || '',
    createdAt: existing?.createdAt || Date.now(),
    updatedAt: Date.now()
  };
  try {
    await dbPut(exercise);
    releaseVideoURL(exercise.id);
    state.exercises = await dbGetAll();
    $('#exercise-modal').close();
    renderLibrary();
    updateStorage();
    markCloudDirty();
    showToast(cloudEnabled() ? '动作已保存，正在同步到私有云端' : (existing ? '动作已更新' : '动作已保存到本机'));
  } catch (error) {
    console.error(error);
    showToast('保存失败，可能是浏览器本地空间不足');
  }
}

function thumbMarkup(exercise, className = '') {
  const type = getExerciseMediaType(exercise);
  if (type !== 'video' && exercise.videoBlob) return `<img class="${className}" src="${getVideoURL(exercise)}" alt="${escapeHTML(exercise.name)}动作素材">`;
  if (exercise.thumbnail) return `<img class="${className}" src="${exercise.thumbnail}" alt="${escapeHTML(exercise.name)}视频封面">`;
  return `<div class="cover-fallback ${className}" aria-hidden="true">${escapeHTML(exercise.name.slice(0, 1))}</div>`;
}

async function openMediaPreview(id) {
  const exercise = state.exercises.find(item => item.id === id);
  if (!exercise) return;
  $('#media-preview-title').textContent = exercise.name;
  $('#media-preview-meta').textContent = `${exercise.region}${exercise.muscle ? ` · ${exercise.muscle}` : ''} · ${exercise.difficulty} · ${exercise.sets} 组 × ${exercise.reps} 次`;
  if (!exercise.videoBlob) {
    $('#media-preview-stage').innerHTML = '<p class="media-preview-meta">正在下载私有素材到本机缓存…</p>';
    $('#media-preview-modal').showModal();
    try { await ensureExerciseMedia(exercise); } catch (error) {
      $('#media-preview-stage').innerHTML = `<p class="media-preview-meta">${escapeHTML(error.message)}</p>`;
      return;
    }
  }
  const type = getExerciseMediaType(exercise);
  $('#media-preview-stage').innerHTML = type === 'video'
    ? `<video controls playsinline preload="metadata" poster="${exercise.thumbnail || ''}" src="${getVideoURL(exercise)}">你的浏览器暂不支持视频播放。</video>`
    : `<img src="${getVideoURL(exercise)}" alt="${escapeHTML(exercise.name)}动作预览">`;
  if (!$('#media-preview-modal').open) $('#media-preview-modal').showModal();
}

function cleanupMediaPreview() {
  const video = $('#media-preview-stage video');
  if (video) video.pause();
  $('#media-preview-stage').innerHTML = '';
}

function renderLibrary() {
  const [filterType, filterValue] = $('#filter-region').value.split(':');
  const groupRegions = filterType === 'group' ? REGION_GROUPS[filterValue]?.regions : null;
  const region = filterType === 'region' ? filterValue : '';
  const difficulty = $('#filter-difficulty').value;
  const keyword = $('#filter-keyword').value.trim().toLowerCase();
  const filtered = state.exercises.filter(exercise =>
    (!groupRegions || groupRegions.includes(exercise.region)) &&
    (!region || exercise.region === region) &&
    (!difficulty || exercise.difficulty === difficulty) &&
    (!keyword || `${exercise.name} ${exercise.muscle}`.toLowerCase().includes(keyword))
  );
  $('#exercise-count').textContent = filtered.length === state.exercises.length ? `${state.exercises.length} 个动作` : `${filtered.length} / ${state.exercises.length} 个动作`;
  $('#library-empty').classList.toggle('hidden', state.exercises.length > 0);
  if (!filtered.length && state.exercises.length) {
    $('#exercise-list').innerHTML = '<div class="empty-state"><h2>没有匹配的动作</h2><p>试试更换部位、难度或搜索词。</p></div>';
    return;
  }
  $('#exercise-list').innerHTML = REGIONS.map(group => {
    const exercises = filtered.filter(exercise => exercise.region === group);
    if (!exercises.length) return '';
    return `<section class="exercise-group"><h2 class="group-title"><span>${group.slice(0, 1)}</span>${group}<small>${exercises.length} 个动作</small></h2><div class="exercise-grid">${exercises.map(exercise => `
      <article class="exercise-card">
        <button class="exercise-cover" data-action="preview" data-id="${exercise.id}" aria-label="预览${escapeHTML(exercise.name)}">
          ${thumbMarkup(exercise)}<span class="cover-play"><svg><use href="#i-play"/></svg></span><span class="difficulty-tag">${exercise.difficulty}</span>
        </button>
        <div class="exercise-info"><h3>${escapeHTML(exercise.name)}</h3><p>${escapeHTML(exercise.muscle || exercise.region)}</p><div class="exercise-params"><span><b>${exercise.sets}</b> 组 × <b>${exercise.reps}</b> 次</span><div class="exercise-actions"><button data-action="edit" data-id="${exercise.id}" aria-label="编辑"><svg><use href="#i-edit"/></svg></button><button data-action="delete" data-id="${exercise.id}" aria-label="删除"><svg><use href="#i-trash"/></svg></button></div></div></div>
      </article>`).join('')}</div></section>`;
  }).join('');
}

async function updateStorage() {
  const ownBytes = state.exercises.reduce((sum, exercise) => sum + (exercise.videoBlob?.size || exercise.mediaSize || 0) + (exercise.thumbnail?.length || 0) * .75, 0);
  try {
    const estimate = await navigator.storage.estimate();
    const usage = estimate.usage || ownBytes;
    const quota = estimate.quota || 0;
    const ratio = quota ? usage / quota : 0;
    $('#storage-text').textContent = quota ? `${formatBytes(usage)} / ${formatBytes(quota)}` : `素材约 ${formatBytes(ownBytes)}`;
    $('#storage-bar').style.width = `${usage ? Math.max(2, Math.min(100, ratio * 100)) : 0}%`;
    $('#storage-card').classList.toggle('is-warning', ratio >= .85);
    if (ratio >= .85) $('#storage-text').textContent = '空间接近上限，请清理动作素材';
  } catch {
    $('#storage-text').textContent = `素材约 ${formatBytes(ownBytes)}`;
    $('#storage-bar').style.width = `${Math.min(100, ownBytes / (500 * 1048576) * 100)}%`;
  }
}

function regionLastTrained() {
  const result = Object.fromEntries(REGIONS.map(region => [region, null]));
  state.history.forEach(record => {
    (record.exercises || []).forEach(exercise => {
      if (exercise.region && (!result[exercise.region] || record.date > result[exercise.region])) result[exercise.region] = record.date;
    });
  });
  return result;
}

function daysSince(key) {
  if (!key) return 999;
  return Math.max(0, Math.round((fromDateKey(dateKey()) - fromDateKey(key)) / 86400000));
}

function shuffle(items) {
  const array = [...items];
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function buildPlan(regenerate = false) {
  const level = DIFFICULTIES.indexOf(state.body?.level || '初级');
  const eligible = state.exercises.filter(exercise => state.selectedRegions.has(exercise.region) && DIFFICULTIES.indexOf(exercise.difficulty) <= level);
  const lastTrained = regionLastTrained();
  const orderedRegions = [...state.selectedRegions].sort((a, b) => daysSince(lastTrained[b]) - daysSince(lastTrained[a]));
  let bestPlan = [];
  let bestSignature = state.lastPlanSignature;
  for (let attempt = 0; attempt < (regenerate ? 12 : 1); attempt++) {
    const groups = orderedRegions.map(region => {
      const items = eligible.filter(exercise => exercise.region === region).map(exercise => {
        const recommendation = !exercise.manualParams ? getRecommendation(exercise.name) : { sets: exercise.sets, reps: exercise.reps };
        return { ...exercise, sets: recommendation.sets, reps: recommendation.reps };
      });
      items.sort((a, b) => (b.energy || 0) - (a.energy || 0));
      return regenerate ? shuffle(items) : items;
    });
    const plan = [];
    let seconds = 0;
    let hasCandidates = true;
    while (hasCandidates && plan.length < 8) {
      hasCandidates = false;
      for (const group of groups) {
        if (!group.length || plan.length >= 8) continue;
        hasCandidates = true;
        const exercise = group.shift();
        const duration = estimateSeconds(exercise);
        if (seconds + duration <= state.minutes * 60) {
          plan.push(exercise);
          seconds += duration;
        }
      }
    }
    if (!plan.length && eligible.length) {
      const fallback = { ...eligible[0] };
      const recommendation = getRecommendation(fallback.name);
      fallback.sets = fallback.manualParams ? fallback.sets : recommendation.sets;
      fallback.reps = fallback.manualParams ? fallback.reps : recommendation.reps;
      while (fallback.sets > 1 && estimateSeconds(fallback) > state.minutes * 60) fallback.sets--;
      while (fallback.reps > 6 && estimateSeconds(fallback) > state.minutes * 60) fallback.reps--;
      if (estimateSeconds(fallback) <= state.minutes * 60) plan.push(fallback);
    }
    const signature = plan.map(item => item.id).join('|');
    bestPlan = plan;
    bestSignature = signature;
    if (!regenerate || signature !== state.lastPlanSignature) break;
  }
  state.lastPlanSignature = bestSignature;
  return bestPlan;
}

function generatePlan(regenerate = false) {
  if (!state.body) {
    showToast('先填写身高和体重，再生成训练');
    openBodyModal();
    return;
  }
  if (!state.selectedRegions.size) {
    showToast('请至少选择一个身体区域');
    return;
  }
  if (!state.exercises.length) {
    navigate('library');
    showToast('动作库还是空的，先录入一个动作吧');
    return;
  }
  const nextPlan = buildPlan(regenerate);
  if (!nextPlan.length) {
    showToast('所选区域暂无匹配难度或时长的动作');
    return;
  }
  if (regenerate && nextPlan.map(item => item.id).join('|') === state.plan.map(item => item.id).join('|')) {
    showToast('可用动作较少，暂时只有这一种组合');
  }
  state.plan = nextPlan;
  renderPlan();
  navigate('plan');
}

function renderPlan() {
  const intensity = getIntensity();
  $('#plan-intensity').textContent = intensity.name;
  $('#plan-bmi').textContent = `BMI ${intensity.bmi.toFixed(1)}`;
  $('#plan-subtitle').textContent = `${[...state.selectedRegions].join('、')} · ${state.minutes} 分钟 · ${state.body.level || '初级'}适配`;
  const level = DIFFICULTIES.indexOf(state.body.level || '初级');
  const eligibleCount = state.exercises.filter(exercise => state.selectedRegions.has(exercise.region) && DIFFICULTIES.indexOf(exercise.difficulty) <= level).length;
  $('#plan-notice').classList.toggle('hidden', state.plan.length >= 4 && eligibleCount >= 4);
  $('#plan-list').innerHTML = state.plan.map((exercise, index) => `
    <article class="plan-item" draggable="true" data-index="${index}">
      <span class="plan-order">${String(index + 1).padStart(2, '0')}</span>
      <button class="drag-handle" aria-label="拖动排序"><svg><use href="#i-grip"/></svg></button>
      ${thumbMarkup(exercise, 'plan-thumb')}
      <div class="plan-item-main"><h3>${escapeHTML(exercise.name)}</h3><p>${exercise.region}${exercise.muscle ? ` · ${escapeHTML(exercise.muscle)}` : ''} · ${exercise.difficulty}</p><div class="inline-params"><label><input type="number" min="1" max="10" value="${exercise.sets}" data-param="sets" data-index="${index}" aria-label="${escapeHTML(exercise.name)}组数">组</label><label><input type="number" min="1" max="100" value="${exercise.reps}" data-param="reps" data-index="${index}" aria-label="${escapeHTML(exercise.name)}每组次数">次 / 组</label><i></i><span class="plan-time">约 ${Math.max(1, Math.round(estimateSeconds(exercise) / 60))} 分钟</span></div></div>
      <div class="plan-item-actions"><button data-plan-action="up" data-index="${index}" aria-label="上移" ${index === 0 ? 'disabled' : ''}><svg><use href="#i-up"/></svg></button><button data-plan-action="down" data-index="${index}" aria-label="下移" ${index === state.plan.length - 1 ? 'disabled' : ''}><svg><use href="#i-down"/></svg></button><button data-plan-action="replace" data-index="${index}" aria-label="替换"><svg><use href="#i-swap"/></svg></button><button data-plan-action="delete" data-index="${index}" aria-label="删除"><svg><use href="#i-trash"/></svg></button></div>
    </article>`).join('');
  updatePlanTotals();
  renderHomeStats();
}

function updatePlanTotals() {
  const seconds = state.plan.reduce((sum, exercise) => sum + estimateSeconds(exercise), 0);
  $('#plan-exercise-total').textContent = state.plan.length;
  $('#plan-duration').textContent = Math.ceil(seconds / 60);
  state.plan.forEach((exercise, index) => {
    const item = $(`.plan-item[data-index="${index}"] .plan-time`);
    if (item) item.textContent = `约 ${Math.max(1, Math.round(estimateSeconds(exercise) / 60))} 分钟`;
  });
  $('#start-workout').disabled = !state.plan.length;
}

function openReplaceModal(index) {
  state.replaceIndex = index;
  const current = state.plan[index];
  const alternatives = state.exercises.filter(exercise => exercise.id !== current.id);
  if (!alternatives.length) {
    showToast('动作库暂无其他动作，请先录入');
    return;
  }
  $('#replace-list').innerHTML = alternatives.map(exercise => `<button class="replace-item" data-replace-id="${exercise.id}">${thumbMarkup(exercise)}<span><strong>${escapeHTML(exercise.name)}</strong><small>${exercise.region} · ${exercise.difficulty} · ${exercise.sets} 组 × ${exercise.reps} 次</small></span><svg><use href="#i-chevron"/></svg></button>`).join('');
  $('#replace-modal').showModal();
}

async function startWorkout() {
  if (!state.plan.length) return;
  const button = $('#start-workout');
  button.disabled = true;
  try {
    const missing = state.plan.filter(exercise => !exercise.videoBlob);
    if (missing.length) {
      showToast('正在准备本次训练的私有素材');
      await Promise.all(missing.map(ensureExerciseMedia));
    }
  } catch (error) {
    showToast(error.message);
    button.disabled = false;
    return;
  }
  state.checked = new Set();
  state.workoutStartedAt = Date.now();
  renderWorkout();
  navigate('workout');
}

function renderWorkout() {
  $('#workout-total').textContent = `/ ${state.plan.length}`;
  $('#workout-list').innerHTML = state.plan.map((exercise, index) => `
    <article class="workout-item ${state.checked.has(index) ? 'is-done' : ''}" data-workout-index="${index}">
      <div class="workout-media">${getExerciseMediaType(exercise) === 'video' ? `<video controls playsinline preload="metadata" poster="${exercise.thumbnail || ''}" src="${getVideoURL(exercise)}">你的浏览器暂不支持视频播放。</video>` : `<img src="${getVideoURL(exercise)}" alt="${escapeHTML(exercise.name)}动作示范">`}</div>
      <div class="workout-item-info"><div class="workout-sequence"><span>MOVEMENT ${String(index + 1).padStart(2, '0')}</span><span>第 ${index + 1} 个 / 共 ${state.plan.length} 个</span></div><h2>${escapeHTML(exercise.name)}</h2><p>${exercise.region}${exercise.muscle ? ` · ${escapeHTML(exercise.muscle)}` : ''}</p><div class="workout-dose"><strong>${exercise.sets}</strong><span>组</span><i>×</i><strong>${exercise.reps}</strong><span>次 / 组</span></div><button class="check-btn" data-check-index="${index}"><span><svg><use href="#i-check"/></svg></span>${state.checked.has(index) ? '已完成' : '完成这个动作'}</button></div>
    </article>`).join('');
  updateWorkoutProgress();
}

function toggleWorkoutCheck(index) {
  if (state.checked.has(index)) state.checked.delete(index);
  else state.checked.add(index);
  const item = $(`.workout-item[data-workout-index="${index}"]`);
  item.classList.toggle('is-done', state.checked.has(index));
  $('.check-btn', item).lastChild.textContent = state.checked.has(index) ? '已完成' : '完成这个动作';
  updateWorkoutProgress();
}

function updateWorkoutProgress() {
  const done = state.checked.size;
  $('#workout-done').textContent = done;
  $('#workout-progress-bar').style.width = `${state.plan.length ? done / state.plan.length * 100 : 0}%`;
  $('#finish-workout').classList.toggle('hidden', done !== state.plan.length || !state.plan.length);
}

function finishWorkout() {
  const elapsedMinutes = Math.max(1, Math.round((Date.now() - state.workoutStartedAt) / 60000));
  const record = {
    id: uid(),
    date: dateKey(),
    timestamp: Date.now(),
    duration: elapsedMinutes,
    plannedDuration: Math.ceil(state.plan.reduce((sum, exercise) => sum + estimateSeconds(exercise), 0) / 60),
    completed: state.checked.size,
    exercises: state.plan.map(exercise => ({ name: exercise.name, region: exercise.region, sets: exercise.sets, reps: exercise.reps }))
  };
  state.history.unshift(record);
  try { localStorage.setItem('light-move-history', JSON.stringify(state.history)); } catch { showToast('记录保存失败，请检查浏览器空间'); }
  markCloudDirty();
  state.selectedDate = record.date;
  state.calendarMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  state.plan = [];
  state.checked = new Set();
  state.lastPlanSignature = '';
  state.workoutStartedAt = null;
  navigate('home');
  renderHomeStats();
  showToast(`打卡成功，连续坚持 ${calculateStreak()} 天`);
}

function renderRecords() {
  $('#record-total').textContent = state.history.length;
  const year = state.calendarMonth.getFullYear();
  const month = state.calendarMonth.getMonth();
  $('#calendar-title').textContent = `${year} 年 ${month + 1} 月`;
  const firstDay = new Date(year, month, 1);
  const offset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const recordsByDate = state.history.reduce((map, record) => {
    (map[record.date] ||= []).push(record);
    return map;
  }, {});
  const cells = [];
  for (let i = 0; i < offset; i++) cells.push('<span class="calendar-day is-blank"></span>');
  for (let day = 1; day <= daysInMonth; day++) {
    const key = dateKey(new Date(year, month, day));
    const classes = ['calendar-day', recordsByDate[key] ? 'has-record' : '', key === dateKey() ? 'is-today' : '', key === state.selectedDate ? 'is-selected' : ''].filter(Boolean).join(' ');
    cells.push(`<button class="${classes}" data-date="${key}" aria-label="${month + 1}月${day}日${recordsByDate[key] ? '，有训练记录' : ''}">${day}<i></i></button>`);
  }
  while (cells.length % 7) cells.push('<span class="calendar-day is-blank"></span>');
  $('#calendar-grid').innerHTML = cells.join('');
  renderRecordDetail(recordsByDate[state.selectedDate] || []);
}

function renderRecordDetail(records) {
  const detail = $('#record-detail');
  if (!records.length) {
    detail.innerHTML = `<div class="record-empty"><svg><use href="#i-leaf"/></svg><h2>${state.selectedDate === dateKey() ? '今天还没有打卡' : '这一天没有训练'}</h2><p>空白不是落下，<br>而是下一次开始的地方。</p></div>`;
    return;
  }
  const totalDuration = records.reduce((sum, record) => sum + record.duration, 0);
  const exercises = records.flatMap(record => record.exercises || []);
  const date = fromDateKey(state.selectedDate);
  detail.innerHTML = `<p class="eyebrow">TRAINING LOG</p><h2>${date.getMonth() + 1} 月 ${date.getDate()} 日，完成</h2><p class="record-date-en">${state.selectedDate.replaceAll('-', ' / ')}</p><div class="record-metrics"><div><strong>${totalDuration}</strong><span>训练分钟</span></div><div><strong>${records.length}</strong><span>完成场次</span></div><div><strong>${exercises.length}</strong><span>动作总数</span></div></div><ol class="record-exercises">${exercises.map((exercise, index) => `<li><span>${String(index + 1).padStart(2, '0')}</span><div>${escapeHTML(exercise.name)}<small> · ${exercise.sets} 组 × ${exercise.reps} 次</small></div></li>`).join('')}</ol>`;
}

function bindEvents() {
  document.addEventListener('click', event => {
    const nav = event.target.closest('[data-nav]');
    if (nav) navigate(nav.dataset.nav);
    const close = event.target.closest('[data-close]');
    if (close) document.getElementById(close.dataset.close).close();
  });

  $('#open-body').addEventListener('click', openBodyModal);
  $('#body-summary').addEventListener('click', event => { if (event.target.closest('button')) openBodyModal(); });
  ['#body-height', '#body-weight'].forEach(selector => $(selector).addEventListener('input', updateBMIPreview));
  $('#body-form').addEventListener('submit', event => {
    event.preventDefault();
    const height = Number($('#body-height').value);
    const weight = Number($('#body-weight').value);
    if (height < 100 || height > 230 || weight < 30 || weight > 250) {
      showToast('请填写有效的身高和体重');
      return;
    }
    state.body = { height, weight, level: $('#body-level').value, updatedAt: Date.now() };
    try { localStorage.setItem('light-move-body', JSON.stringify(state.body)); } catch { showToast('身体数据保存失败'); }
    markCloudDirty();
    renderBodySummary();
    $('#body-modal').close();
    showToast('身体数据已保存，将用于下次训练');
  });

  $('#cloud-status').addEventListener('click', () => {
    updateCloudUI();
    $('#cloud-modal').showModal();
  });
  window.SoloFitCloud?.subscribe(updateCloudUI);
  $('#cloud-sync-now').addEventListener('click', () => syncCloud());
  $('#cloud-copy-link').addEventListener('click', async () => {
    const input = $('#cloud-private-link');
    try {
      await navigator.clipboard.writeText(input.value);
      showToast('私密链接已复制，请只发给信任的设备');
    } catch {
      input.focus();
      input.select();
      showToast('请长按或按 Ctrl+C 复制私密链接');
    }
  });
  $('#cloud-disconnect').addEventListener('click', () => {
    showConfirm('停用此设备的云同步？', '本机缓存和云端数据都会保留；之后可再通过私密链接连接。', () => {
      clearTimeout(cloudSyncTimer);
      window.SoloFitCloud.disconnect();
      cloudConflict = false;
      updateCloudUI();
      showToast('已停用此设备的云同步');
    }, '停用');
  });
  $('#cloud-setup-form').addEventListener('submit', async event => {
    event.preventDefault();
    const button = $('#cloud-create-workspace');
    button.disabled = true;
    try {
      await window.SoloFitCloud.createWorkspace($('#cloud-setup-token').value);
      $('#cloud-setup-token').value = '';
      markCloudDirty();
      await syncCloud();
    } catch (error) {
      showToast(error.message);
    } finally {
      button.disabled = false;
      updateCloudUI();
    }
  });
  $('#cloud-use-remote').addEventListener('click', async () => {
    cloudDirty = false;
    cloudConflict = false;
    cloudChangeVersion += 1;
    persistCloudDirty();
    await syncCloud();
  });
  $('#cloud-overwrite').addEventListener('click', async () => {
    cloudDirty = true;
    cloudConflict = false;
    cloudChangeVersion += 1;
    persistCloudDirty();
    await syncCloud({ force: true });
  });
  window.addEventListener('online', () => { if (cloudEnabled()) syncCloud({ silent: true }); });

  $('.region-selector').addEventListener('click', event => {
    const viewButton = event.target.closest('[data-body-view]');
    if (viewButton) {
      setBodyView(viewButton.dataset.bodyView);
      return;
    }
    const button = event.target.closest('[data-region]');
    if (button) toggleRegion(button.dataset.region);
  });
  $('#time-picker').addEventListener('click', event => {
    const button = event.target.closest('[data-minutes]');
    if (!button) return;
    const value = button.dataset.minutes;
    $$('#time-picker button').forEach(item => item.classList.toggle('is-selected', item === button));
    if (value === 'custom') {
      $('#custom-time-wrap').classList.remove('hidden');
      state.minutes = clamp(Number($('#custom-time').value) || 25, 5, 120);
      $('#custom-time').focus();
    } else {
      state.minutes = Number(value);
      $('#custom-time-wrap').classList.add('hidden');
    }
  });
  $('#custom-time').addEventListener('change', event => {
    state.minutes = clamp(Number(event.target.value) || 25, 5, 120);
    event.target.value = state.minutes;
  });
  $('#generate-plan').addEventListener('click', () => generatePlan(false));
  $('#continue-plan').addEventListener('click', () => { renderPlan(); navigate('plan'); });
  $('#regenerate-plan').addEventListener('click', () => generatePlan(true));

  ['#add-exercise', '#empty-add'].forEach(selector => $(selector).addEventListener('click', () => openExerciseModal()));
  $('#exercise-video').addEventListener('change', event => handleVideoSelection(event.target.files[0]));
  $('#exercise-cover').addEventListener('change', event => handleCoverSelection(event.target.files[0]));
  $('#remove-cover').addEventListener('click', async () => {
    state.pendingThumbnail = null;
    state.pendingCoverCustom = false;
    $('#exercise-cover').value = '';
    $('#video-preview').removeAttribute('poster');
    renderCoverEditor();
    await captureVideoThumbnail($('#video-preview'));
  });
  $('#exercise-name').addEventListener('input', () => {
    state.nameEdited = true;
    updateEnergyHint();
  });
  $('#exercise-difficulty').addEventListener('change', () => {
    state.difficultyEdited = true;
    $('#difficulty-hint').textContent = '已手动选择，系统不会自动覆盖';
  });
  $('#open-algorithm').addEventListener('click', () => {
    updateAlgorithmDetails();
    $('#algorithm-modal').showModal();
  });
  $('#media-preview-modal').addEventListener('close', cleanupMediaPreview);
  $('#apply-recommendation').addEventListener('click', () => {
    const result = getRecommendation($('#exercise-name').value);
    $('#exercise-sets').value = result.sets;
    $('#exercise-reps').value = result.reps;
    showToast(result.matched ? `已采用建议：${result.sets} 组 × ${result.reps} 次` : '已采用默认参数：3 组 × 12 次');
  });
  $('#exercise-form').addEventListener('submit', saveExercise);
  ['#filter-region', '#filter-difficulty'].forEach(selector => $(selector).addEventListener('change', renderLibrary));
  $('#filter-keyword').addEventListener('input', renderLibrary);
  $('#exercise-list').addEventListener('click', event => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const exercise = state.exercises.find(item => item.id === button.dataset.id);
    if (!exercise) return;
    if (button.dataset.action === 'preview') openMediaPreview(exercise.id);
    if (button.dataset.action === 'edit') openExerciseModal(exercise.id);
    if (button.dataset.action === 'delete') {
      showConfirm('删除这个动作？', `「${exercise.name}」和它的动作素材将从本机移除；启用云同步时也会从私有云端删除，此操作无法撤销。`, async () => {
        try {
          await dbDelete(exercise.id);
          releaseVideoURL(exercise.id);
          state.exercises = state.exercises.filter(item => item.id !== exercise.id);
          renderLibrary();
          updateStorage();
          markCloudDirty();
          showToast('动作及素材已删除');
        } catch { showToast('删除失败，请重试'); }
      }, '删除');
    }
  });

  $('#plan-list').addEventListener('click', event => {
    const button = event.target.closest('[data-plan-action]');
    if (!button) return;
    const index = Number(button.dataset.index);
    const action = button.dataset.planAction;
    if (action === 'delete') state.plan.splice(index, 1);
    if (action === 'up' && index > 0) [state.plan[index - 1], state.plan[index]] = [state.plan[index], state.plan[index - 1]];
    if (action === 'down' && index < state.plan.length - 1) [state.plan[index + 1], state.plan[index]] = [state.plan[index], state.plan[index + 1]];
    if (action === 'replace') return openReplaceModal(index);
    state.lastPlanSignature = state.plan.map(item => item.id).join('|');
    renderPlan();
  });
  $('#plan-list').addEventListener('input', event => {
    const input = event.target.closest('[data-param]');
    if (!input) return;
    const index = Number(input.dataset.index);
    state.plan[index][input.dataset.param] = clamp(Number(input.value) || 1, 1, input.dataset.param === 'sets' ? 10 : 100);
    state.plan[index].manualParams = true;
    updatePlanTotals();
  });
  $('#plan-list').addEventListener('dragstart', event => {
    const item = event.target.closest('.plan-item');
    if (!item) return;
    state.dragIndex = Number(item.dataset.index);
    item.classList.add('is-dragging');
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', String(state.dragIndex));
  });
  $('#plan-list').addEventListener('dragover', event => { if (event.target.closest('.plan-item')) event.preventDefault(); });
  $('#plan-list').addEventListener('drop', event => {
    event.preventDefault();
    const target = event.target.closest('.plan-item');
    if (!target || state.dragIndex === null) return;
    const targetIndex = Number(target.dataset.index);
    const [moved] = state.plan.splice(state.dragIndex, 1);
    state.plan.splice(targetIndex, 0, moved);
    state.dragIndex = null;
    renderPlan();
  });
  $('#plan-list').addEventListener('dragend', () => { state.dragIndex = null; renderPlan(); });
  $('#replace-list').addEventListener('click', event => {
    const button = event.target.closest('[data-replace-id]');
    if (!button || state.replaceIndex === null) return;
    const replacement = state.exercises.find(exercise => exercise.id === button.dataset.replaceId);
    const current = state.plan[state.replaceIndex];
    state.plan[state.replaceIndex] = { ...replacement, sets: current.sets, reps: current.reps, manualParams: true };
    state.replaceIndex = null;
    $('#replace-modal').close();
    renderPlan();
    showToast('动作已替换，训练时长已更新');
  });
  $('#start-workout').addEventListener('click', startWorkout);

  $('#workout-list').addEventListener('click', event => {
    const button = event.target.closest('[data-check-index]');
    if (button) toggleWorkoutCheck(Number(button.dataset.checkIndex));
  });
  $('#exit-workout').addEventListener('click', () => { renderPlan(); navigate('plan'); });
  $('#finish-workout').addEventListener('click', finishWorkout);
  $('#finish-early').addEventListener('click', () => {
    showConfirm('提前结束训练？', `已完成 ${state.checked.size} / ${state.plan.length} 个动作。本次打卡仍会保存已选动作清单。`, finishWorkout, '结束并打卡');
  });

  $('#confirm-cancel').addEventListener('click', () => { state.confirmAction = null; $('#confirm-modal').close(); });
  $('#confirm-ok').addEventListener('click', async () => {
    const action = state.confirmAction;
    state.confirmAction = null;
    $('#confirm-modal').close();
    if (action) await action();
  });

  $('#prev-month').addEventListener('click', () => { state.calendarMonth.setMonth(state.calendarMonth.getMonth() - 1); renderRecords(); });
  $('#next-month').addEventListener('click', () => { state.calendarMonth.setMonth(state.calendarMonth.getMonth() + 1); renderRecords(); });
  $('#calendar-grid').addEventListener('click', event => {
    const day = event.target.closest('[data-date]');
    if (!day) return;
    state.selectedDate = day.dataset.date;
    renderRecords();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) $$('video').forEach(video => video.pause());
    else if (cloudEnabled() && !cloudDirty) syncCloud({ silent: true });
  });
}

async function init() {
  renderRegionOptions();
  renderBodySummary();
  renderHomeStats();
  bindEvents();
  const now = new Date();
  const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
  $('#today-date').textContent = `${now.getMonth() + 1} 月 ${now.getDate()} 日 · 周${weekdays[now.getDay()]} · TODAY`;
  try {
    state.db = await openDatabase();
    const storedExercises = await dbGetAll();
    for (const exercise of storedExercises) {
      const region = REGION_ALIASES[exercise.region] || exercise.region;
      if (region !== exercise.region) {
        exercise.region = region;
        await dbPut(exercise);
      }
    }
    state.exercises = storedExercises;
    let historyChanged = false;
    state.history.forEach(record => (record.exercises || []).forEach(exercise => {
      const region = REGION_ALIASES[exercise.region] || exercise.region;
      if (region !== exercise.region) {
        exercise.region = region;
        historyChanged = true;
      }
    }));
    if (historyChanged) localStorage.setItem('light-move-history', JSON.stringify(state.history));
  } catch (error) {
    console.error(error);
    showToast('本地数据库不可用，请使用支持 IndexedDB 的浏览器');
  }
  renderLibrary();
  renderRecords();
  updateStorage();
  await initCloud();
  if (!state.body) setTimeout(openBodyModal, 450);
}

init();
