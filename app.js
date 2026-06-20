// ── CONSTANTS & STATE ────────────────────────────────────────────────
const DEFAULT_API_KEY = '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';
const API_URL = 'https://api.groq.com/openai/v1/chat/completions';

let currentLang = localStorage.getItem('vidyabot_lang') || 'en';
let currentSubject = localStorage.getItem('vidyabot_subj') || 'physics';
let isDarkMode = localStorage.getItem('vidyabot_dark_mode') === 'true';
let isLoading = false;

// Authenticated User State
let currentUser = JSON.parse(localStorage.getItem('vidyabot_active_user')) || null;

// Billing & Checkout state
let selectedPlan = 'monthly'; // 'monthly' or 'yearly'

// Message threads separately per subject & language
let messageHistory = {};

// Saved Doubts Bookmarks
let bookmarks = JSON.parse(localStorage.getItem('vidyabot_bookmarks')) || [];

// ── i18n TRANSLATIONS ────────────────────────────────────────────────
const translations = {
  en: {
    welcome_title: "Ask your doubt in any language",
    welcome_subtitle: "Select a subject above, choose your preferred language, and ask your competitive exam doubts.",
    saved_doubts: "Saved Doubts",
    no_saved: "Bookmarks will appear here. Click \"Save\" on bot responses to pin them.",
    language: "Language:",
    api_settings: "API Settings",
    clear_chat: "Clear Chat",
    api_settings_title: "API Configuration",
    api_desc: "VidyaBot uses the Groq API. You can use the default API key provided, or insert your own key below. Keys are stored locally on your browser.",
    api_key_label: "Groq API Key:",
    reset_default: "Reset Default",
    save_settings: "Save Settings",
    question: "Question:",
    answer: "Solution:",
    remove_bookmark: "Remove Bookmark",
    close: "Close",
    physics: "Physics",
    physics_desc: "Mechanics, Electrodynamics, Optics & Modern Physics.",
    chemistry: "Chemistry",
    chemistry_desc: "Organic, Inorganic & Physical concepts.",
    maths: "Mathematics",
    maths_desc: "Calculus, Algebra, Coordinate Geometry & Vectors.",
    biology: "Biology",
    biology_desc: "Human Physiology, Plant Biology & Genetics.",
    suggested_topics: "Suggested Topics",
    placeholder: "Type your doubt here...",
    hint: "Ask in Gujarati, Hindi, or English",
    thinking: "VidyaBot is thinking...",
    helpful: "Helpful",
    saved: "Saved",
    save: "Save"
  },
  hi: {
    welcome_title: "अपना सवाल किसी भी भाषा में पूछें",
    welcome_subtitle: "ऊपर एक विषय चुनें, अपनी पसंदीदा भाषा चुनें और अपने प्रतियोगी परीक्षा के संदेह पूछें।",
    saved_doubts: "सहेजे गए संदेह",
    no_saved: "बुकमार्क यहाँ दिखाई देंगे। उन्हें पिन करने के लिए बॉट के जवाबों पर \"सहेजें\" पर क्लिक करें।",
    language: "भाषा:",
    api_settings: "API सेटिंग्स",
    clear_chat: "चैट साफ़ करें",
    api_settings_title: "API कॉन्फ़िगरेशन",
    api_desc: "VidyaBot Groq API का उपयोग करता है। आप प्रदान की गई डिफ़ॉल्ट API कुंजी का उपयोग कर सकते हैं, या नीचे अपनी खुद की कुंजी दर्ज कर सकते हैं। कुंजियाँ आपके ब्राउज़र पर स्थानीय रूप से संग्रहीत होती हैं।",
    api_key_label: "Groq API कुंजी:",
    reset_default: "डिफ़ॉल्ट रीसेट करें",
    save_settings: "सेटिंग्स सहेजें",
    question: "प्रश्न:",
    answer: "समाधान:",
    remove_bookmark: "बुकमार्क हटाएं",
    close: "बंद करें",
    physics: "भौतिक विज्ञान",
    physics_desc: "यांत्रिकी, विद्युत गतिकी, प्रकाशिकी और आधुनिक भौतिकी।",
    chemistry: "रसायन विज्ञान",
    chemistry_desc: "कार्बनिक, अकार्बनिक और भौतिक अवधारणाएं।",
    maths: "गणित",
    maths_desc: "कलन, बीजगणित, निर्देशांक ज्यामिति और वेक्टर।",
    biology: "जीव विज्ञान",
    biology_desc: "मानव शरीर क्रिया विज्ञान, पादप जीव विज्ञान और आनुवंशिकी।",
    suggested_topics: "सुझाए गए विषय",
    placeholder: "अपना संदेह यहाँ लिखें...",
    hint: "गुजराती, हिंदी या अंग्रेजी में पूछें",
    thinking: "VidyaBot सोच रहा है...",
    helpful: "मददगार",
    saved: "सहेजा गया",
    save: "सहेजें"
  },
  gu: {
    welcome_title: "કોઈપણ ભાષામાં તમારો પ્રશ્ન પૂછો",
    welcome_subtitle: "ઉપર એક વિષય પસંદ કરો, તમારી મનપસંદ ભાષા પસંદ કરો અને તમારા સ્પર્ધાત્મક પરીક્ષાના પ્રશ્નો પૂછો.",
    saved_doubts: "સાચવેલા પ્રશ્નો",
    no_saved: "બુકમાર્ક અહીં દેખાશે. બોટના જવાબો પર \"સાચવો\" પર ક્લિક કરો.",
    language: "ભાષા:",
    api_settings: "API સેટિંગ્સ",
    clear_chat: "ચેટ સાફ કરો",
    api_settings_title: "API રૂપરેખાંકન",
    api_desc: "VidyaBot Groq API નો ઉપયોગ કરે છે. તમે આપેલ મૂળભૂત API કીનો ઉપયોગ કરી શકો છો, અથવા નીચે તમારી પોતાની કી દાખલ કરી શકો છો. કી તમારા બ્રાઉઝરમાં સાચવવામાં આવે છે.",
    api_key_label: "Groq API કી:",
    reset_default: "રીસેટ કરો",
    save_settings: "સેટિંગ્સ સાચવો",
    question: "પ્રશ્ન:",
    answer: "ઉકેલ:",
    remove_bookmark: "બુકમાર્ક દૂર કરો",
    close: "બંધ કરો",
    physics: "ભૌતિકશાસ્ત્ર",
    physics_desc: "યંત્રશાસ્ત્ર, વિદ્યુત ગતિશાસ્ત્ર, પ્રકાશશાસ્ત્ર અને આધુનિક ભૌતિકશાસ્ત્ર.",
    chemistry: "રસાયણશાસ્ત્ર",
    chemistry_desc: "સેન્દ્રિય, અસેન્દ્રિય અને ભૌતિક રસાયણશાસ્ત્ર.",
    maths: "ગણિત",
    maths_desc: "કલનશાસ્ત્ર, બીજગણિત, યામ ભૂમિતિ અને સદિશ.",
    biology: "જીવવિજ્ઞાન",
    biology_desc: "માનવ શરીરવિજ્ઞાન, વનસ્પતિ જીવવિજ્ઞાન અને આનુવંશિકતા.",
    suggested_topics: "સૂચવેલ વિષયો",
    placeholder: "તમારો પ્રશ્ન અહીં લખો...",
    hint: "ગુજરાતી, હિન્દી અથવા અંગ્રેજીમાં પૂછો",
    thinking: "VidyaBot વિચારી રહ્યો છે...",
    helpful: "મદદરૂપ",
    saved: "સાચવેલ",
    save: "સાચવો"
  }
};

const langConfig = {
  en: {
    subjects: { physics: 'Physics', chemistry: 'Chemistry', maths: 'Maths', biology: 'Biology' },
    samples: {
      physics:   ["What is Newton's 2nd Law?", "Explain electric potential", "How does a transformer work?"],
      chemistry: ["What is Avogadro's number?", "Explain covalent bonds", "What is pH?"],
      maths:     ["Solve: x² - 5x + 6 = 0", "What is integration?", "Explain permutations"],
      biology:   ["Explain DNA replication", "What is osmosis?", "How does photosynthesis work?"]
    }
  },
  hi: {
    subjects: { physics: 'भौतिकी', chemistry: 'रसायन', maths: 'गणित', biology: 'जीव विज्ञान' },
    samples: {
      physics:   ["न्यूटन का दूसरा नियम क्या है?", "विद्युत क्षेत्र समझाएं", "ऊर्जा संरक्षण का नियम"],
      chemistry: ["आवोगाद्रो संख्या क्या है?", "सहसंयोजक बंध समझाएं", "pH क्या होता है?"],
      maths:     ["द्विघात समीकरण हल करें", "समाकलन क्या है?", "क्रमचय और संचय"],
      biology:   ["DNA प्रतिकृति समझाएं", "परासरण क्या है?", "प्रकाश संश्लेषण"]
    }
  },
  gu: {
    subjects: { physics: 'ભૌતિકશાસ્ત્ર', chemistry: 'રસાયણ', maths: 'ગણિત', biology: 'જીવ વિજ્ઞાન' },
    samples: {
      physics:   ["ન્યૂટનનો બીજો નિયમ શું છે?", "વિદ્યુત ક્ષેત્ર સમજાવો", "ઊર્જા સંરક્ષણનો નિયમ"],
      chemistry: ["અવોગ્રાડોની સંખ્યા શું છે?", "સહ-સંયોજક બંધ સમજાવો", "pH શું છે?"],
      maths:     ["દ્વિઘાત સમીકરણ ઉકેલો", "સમાકલન શું છે?", "ક્રમ અને સંચય"],
      biology:   ["DNA પ્રતિકૃતિ સમજાવો", "અભિસરણ શું છે?", "પ્રકાશ સંશ્લેષણ"]
    }
  }
};

const subjectIcons = {
  physics: 'ti-atom',
  chemistry: 'ti-flask',
  maths: 'ti-math-function',
  biology: 'ti-dna'
};

// ── INITIALIZATION ───────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // Initialize Mermaid configuration
  if (window.mermaid) {
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'loose',
      theme: 'default'
    });
  }
  
  initApp();
  
  // Set up backdrop element for mobile sidebar
  const backdrop = document.createElement('div');
  backdrop.className = 'sidebar-backdrop';
  backdrop.addEventListener('click', toggleSidebar);
  document.querySelector('.app-container').appendChild(backdrop);
});

function initApp() {
  // Check Authentication Screen
  checkAuthStatus();

  // Load saved API key if set, else pre-populate settings input with default key placeholder
  const savedKey = getApiKey();
  document.getElementById('api-key-input').value = savedKey === DEFAULT_API_KEY ? '' : savedKey;

  // Set initial UI theme
  setDarkMode(isDarkMode);
  
  // Set initial language and subject
  setLang(currentLang);
  setSubject(currentSubject);
  
  // Load bookmarks
  updateBookmarksUI();

  // Setup input key listeners
  const textarea = document.getElementById('user-input');
  textarea.addEventListener('input', handleInputResize);
  textarea.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });
  
  // Listen for input to toggle send button state
  textarea.addEventListener('input', () => {
    const sendBtn = document.getElementById('send-btn');
    sendBtn.disabled = !textarea.value.trim() || isLoading;
  });
}

// ── AUTHENTICATION ENGINE ────────────────────────────────────────────
function checkAuthStatus() {
  const authScreen = document.getElementById('auth-screen');
  if (currentUser) {
    authScreen.classList.remove('active');
    updateUserUI();
  } else {
    authScreen.classList.add('active');
  }
}

function switchAuthMode(mode) {
  const loginForm = document.getElementById('login-form');
  const signupForm = document.getElementById('signup-form');
  
  if (mode === 'signup') {
    loginForm.style.display = 'none';
    signupForm.style.display = 'flex';
  } else {
    loginForm.style.display = 'flex';
    signupForm.style.display = 'none';
  }
}

function handleSignup() {
  const name = document.getElementById('signup-username').value.trim();
  const email = document.getElementById('signup-email').value.trim();
  const password = document.getElementById('signup-password').value.trim();
  
  if (!name || !email || !password) {
    alert("Please fill all details!");
    return;
  }

  // 1. Verify First Name & Surname are present
  const nameParts = name.split(/\s+/).filter(part => part.length > 0);
  if (nameParts.length < 2) {
    alert("Please enter both your First Name and Surname!");
    return;
  }
  
  // 2. Verify Email Format using Regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    alert("Please enter a valid email address!");
    return;
  }
  
  // 3. Verify Password strength (min 6 chars, 1 capital letter, 1 number)
  const passwordRegex = /^(?=.*[A-Z])(?=.*\d).{6,}$/;
  if (!passwordRegex.test(password)) {
    alert("Password must be at least 6 characters long and contain at least one capital letter and one number!");
    return;
  }
  
  let users = JSON.parse(localStorage.getItem('vidyabot_users')) || [];
  
  // Check if email already registered
  const exists = users.some(u => u.email.toLowerCase() === email.toLowerCase());
  if (exists) {
    alert("Email already registered! Please log in.");
    return;
  }
  
  const newUser = {
    name: name,
    email: email,
    password: password,
    isPro: false,
    freeMessagesCount: 0
  };
  
  users.push(newUser);
  localStorage.setItem('vidyabot_users', JSON.stringify(users));
  
  // Set as active user
  currentUser = newUser;
  localStorage.setItem('vidyabot_active_user', JSON.stringify(newUser));
  
  // Hide Auth Screen
  checkAuthStatus();
  loadThreadHistory(true);
}

function handleLogin() {
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value.trim();
  
  if (!email || !password) {
    alert("Please input email and password!");
    return;
  }
  
  // Verify Email Format using Regex (only if they input an email address)
  if (email.includes('@')) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      alert("Please enter a valid email address format!");
      return;
    }
  }
  
  let users = JSON.parse(localStorage.getItem('vidyabot_users')) || [];
  
  // Search user
  const user = users.find(u => 
    (u.email.toLowerCase() === email.toLowerCase() || u.name.toLowerCase() === email.toLowerCase()) 
    && u.password === password
  );
  
  if (!user) {
    alert("Invalid credentials! Please try again.");
    return;
  }
  
  currentUser = user;
  localStorage.setItem('vidyabot_active_user', JSON.stringify(user));
  
  // Hide Auth Screen and render layout
  checkAuthStatus();
  loadThreadHistory(true);
}

function continueAsGuest() {
  currentUser = {
    name: 'Guest User',
    email: 'guest',
    isPro: false,
    freeMessagesCount: 0
  };
  localStorage.setItem('vidyabot_active_user', JSON.stringify(currentUser));
  checkAuthStatus();
}

function handleLogout() {
  currentUser = null;
  localStorage.removeItem('vidyabot_active_user');
  
  // Reset forms
  document.getElementById('login-form').reset();
  document.getElementById('signup-form').reset();
  
  // Reload auth view
  checkAuthStatus();
}

function updateUserUI() {
  if (!currentUser) {
    const list = document.getElementById('questions-solved-list');
    if (list) list.innerHTML = '';
    return;
  }
  
  // Set sidebar initials & name
  document.getElementById('user-display-name').textContent = currentUser.name;
  
  const initials = currentUser.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  document.getElementById('user-avatar-initials').textContent = initials || 'G';
  
  // Update subscription status UI
  const badge = document.getElementById('user-tier-badge');
  const promoBox = document.getElementById('upgrade-promo-box');
  
  if (currentUser.isPro) {
    badge.textContent = 'Pro';
    badge.className = 'user-tier badge-pro';
    promoBox.style.display = 'none';
  } else {
    badge.textContent = 'Free';
    badge.className = 'user-tier badge-free';
    promoBox.style.display = 'block';
  }

  // Update questions solved doubt history in sidebar
  updateQuestionsSolvedUI();
}

function updateUserInStorage(user) {
  localStorage.setItem('vidyabot_active_user', JSON.stringify(user));
  
  // If registered user (not guest), update in users database
  if (user.email !== 'guest') {
    let users = JSON.parse(localStorage.getItem('vidyabot_users')) || [];
    const index = users.findIndex(u => u.email.toLowerCase() === user.email.toLowerCase());
    if (index !== -1) {
      users[index] = user;
      localStorage.setItem('vidyabot_users', JSON.stringify(users));
    }
  }
}

function clearLocalStorageHistories() {
  const subjects = ['physics', 'chemistry', 'maths', 'biology'];
  const languages = ['en', 'hi', 'gu'];
  
  subjects.forEach(s => {
    languages.forEach(l => {
      localStorage.removeItem(`vidyabot_chat_${s}_${l}`);
    });
  });
}

// ── THEME & VISUAL STATE MANAGEMENT ──────────────────────────────────
function toggleDarkMode() {
  setDarkMode(!isDarkMode);
}

function setDarkMode(dark) {
  isDarkMode = dark;
  localStorage.setItem('vidyabot_dark_mode', dark);
  document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  
  const themeBtn = document.getElementById('theme-toggle-btn');
  themeBtn.innerHTML = dark ? '<i class="ti ti-sun"></i>' : '<i class="ti ti-moon"></i>';
}

function toggleSidebar() {
  const sidebar = document.querySelector('.sidebar');
  const backdrop = document.querySelector('.sidebar-backdrop');
  sidebar.classList.toggle('active');
  backdrop.classList.toggle('active');
}

function handleInputResize() {
  const textarea = document.getElementById('user-input');
  textarea.style.height = 'auto';
  textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
}

// ── LANGUAGE & SUBJECT STATE ─────────────────────────────────────────
function setLang(lang) {
  currentLang = lang;
  localStorage.setItem('vidyabot_lang', lang);
  
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.lang === lang);
  });
  
  translateDOM();
  updateSubjectLabels();
  updateSampleChips();
  updateWelcomeText();
  loadThreadHistory();
}

function setSubject(subj) {
  currentSubject = subj;
  localStorage.setItem('vidyabot_subj', subj);
  
  document.body.className = `theme-${subj}`;
  
  document.querySelectorAll('.subj-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.subj === subj);
  });
  
  updateSampleChips();
  loadThreadHistory();
}

function updateSubjectLabels() {
  const cfg = langConfig[currentLang];
  document.querySelectorAll('.subj-btn').forEach(btn => {
    const s = btn.dataset.subj;
    btn.innerHTML = `<i class="ti ${subjectIcons[s]}"></i> <span class="subj-label">${cfg.subjects[s]}</span>`;
  });
}

function updateSampleChips() {
  const chipsContainer = document.getElementById('sample-chips');
  if (!chipsContainer) return;
  
  const samples = langConfig[currentLang].samples[currentSubject];
  chipsContainer.innerHTML = samples.map(s =>
    `<button class="qs-chip" onclick="askSample(this.textContent)">${s}</button>`
  ).join('');
}

function updateWelcomeText() {
  const t = translations[currentLang];
  document.getElementById('welcome-title').textContent = t.welcome_title;
  document.getElementById('welcome-subtitle').textContent = t.welcome_subtitle;
}

function translateDOM() {
  const t = translations[currentLang];
  
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    if (t[key]) {
      el.textContent = t[key];
    }
  });

  const input = document.getElementById('user-input');
  input.placeholder = t.placeholder;
  
  const hint = document.getElementById('input-hint');
  hint.textContent = t.hint;
}

function askSample(text) {
  document.getElementById('user-input').value = text;
  handleInputResize();
  document.getElementById('send-btn').disabled = false;
  sendMessage();
}

// ── FORMATTING ENGINE (MARKDOWN & LATEX) ─────────────────────────────
function escHtml(s) {
  return String(s)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;');
}

function formatAnswer(text) {
  const placeholders = [];
  let placeholderCount = 0;

  // 1. Extract math-plot visual blocks
  text = text.replace(/```math-plot([\s\S]*?)```/g, (match, code) => {
    const ph = `___MATH_PLOT_${placeholderCount}___`;
    const plotId = `plot-${Date.now()}-${placeholderCount}`;
    
    // Parse equations
    const equations = code.trim().split('\n')
      .map(line => line.replace(/y\s*=\s*/g, '').trim())
      .filter(line => line.length > 0);
    
    const fnsStr = encodeURIComponent(JSON.stringify(equations));
    const html = `<div class="math-plot-container" id="${plotId}" data-fns="${fnsStr}">
      <span class="visual-loading"><i class="ti ti-loader animate-spin"></i> Rendering Interactive Graph...</span>
    </div>`;
    
    placeholders.push({ placeholder: ph, html: html });
    placeholderCount++;
    return ph;
  });

  // 2. Extract mermaid structural blocks
  text = text.replace(/```mermaid([\s\S]*?)```/g, (match, code) => {
    const ph = `___MERMAID_${placeholderCount}___`;
    const mermaidId = `mermaid-${Date.now()}-${placeholderCount}`;
    const rawCode = code.trim();
    const html = `<div class="mermaid" id="${mermaidId}">${rawCode}</div>`;
    
    placeholders.push({ placeholder: ph, html: html });
    placeholderCount++;
    return ph;
  });

  // 3. Extract block math $$...$$
  text = text.replace(/\$\$([\s\S]+?)\$\$/g, (match, math) => {
    const ph = `___MATH_BLOCK_${placeholderCount}___`;
    let html = '';
    try {
      html = katex.renderToString(math.trim(), { displayMode: true, throwOnError: false });
    } catch (e) {
      html = `<div class="formula">${math}</div>`;
    }
    placeholders.push({ placeholder: ph, html: html });
    placeholderCount++;
    return ph;
  });

  // 4. Extract block math \[...\]
  text = text.replace(/\\\[([\s\S]+?)\\\]/g, (match, math) => {
    const ph = `___MATH_BLOCK_${placeholderCount}___`;
    let html = '';
    try {
      html = katex.renderToString(math.trim(), { displayMode: true, throwOnError: false });
    } catch (e) {
      html = `<div class="formula">${math}</div>`;
    }
    placeholders.push({ placeholder: ph, html: html });
    placeholderCount++;
    return ph;
  });

  // 5. Extract inline math $...$
  text = text.replace(/\$([^\s$](?:[^$]*[^\s$])?)\$/g, (match, math) => {
    const ph = `___MATH_INLINE_${placeholderCount}___`;
    let html = '';
    try {
      html = katex.renderToString(math.trim(), { displayMode: false, throwOnError: false });
    } catch (e) {
      html = `<code>${math}</code>`;
    }
    placeholders.push({ placeholder: ph, html: html });
    placeholderCount++;
    return ph;
  });

  // 6. Extract inline math \(...\)
  text = text.replace(/\\\(([\s\S]+?)\\\)/g, (match, math) => {
    const ph = `___MATH_INLINE_${placeholderCount}___`;
    let html = '';
    try {
      html = katex.renderToString(math.trim(), { displayMode: false, throwOnError: false });
    } catch (e) {
      html = `<code>${math}</code>`;
    }
    placeholders.push({ placeholder: ph, html: html });
    placeholderCount++;
    return ph;
  });

  // 7. Parse custom tutor tags (🔢, 📝, ➤)
  
  // Custom formulas: 🔢 [formula]
  text = text.replace(/🔢([^\n]+)/g, (match, content) => {
    const ph = `___MATH_BLOCK_${placeholderCount}___`;
    let html = '';
    try {
      html = katex.renderToString(content.trim(), { displayMode: true, throwOnError: false });
    } catch (e) {
      html = `<div class="formula">${content.trim()}</div>`;
    }
    placeholders.push({ placeholder: ph, html: html });
    placeholderCount++;
    return ph;
  });

  // Custom step-by-step: ➤ [step]
  text = text.replace(/➤([^\n]+)/g, '<div class="step">➤ $1</div>');

  // Custom practice questions: 📝 [practice]
  text = text.replace(/📝([^\n]+)/g, (match, content) => {
    return `<div class="practice"><div class="practice-header"><i class="ti ti-edit"></i> Practice Question</div><div class="practice-content">${content.trim()}</div></div>`;
  });

  // 8. Run marked markdown parser on remaining text
  let parsedHtml = marked.parse(text);

  // 9. Restore all placeholders (LaTeX, diagrams, plots)
  for (const item of placeholders) {
    parsedHtml = parsedHtml.replace(item.placeholder, item.html);
  }

  return parsedHtml;
}

// ── API INTEGRATION & HISTORY ────────────────────────────────────────
function getApiKey() {
  const key = localStorage.getItem('vidyabot_api_key');
  return key ? key : DEFAULT_API_KEY;
}

function getThreadKey() {
  const userPrefix = currentUser ? currentUser.email.replace(/[@.]/g, '_') : 'guest';
  return `vidyabot_chat_${userPrefix}_${currentSubject}_${currentLang}`;
}

function loadThreadHistory(forceShowWelcome = false) {
  const key = getThreadKey();
  const rawHistory = localStorage.getItem(key);
  
  const container = document.getElementById('messages-container');
  const welcome = document.getElementById('welcome-screen');
  
  if (rawHistory) {
    messageHistory[key] = JSON.parse(rawHistory);
  } else {
    messageHistory[key] = [];
  }
  
  const messages = messageHistory[key];
  
  if (messages.length === 0 || forceShowWelcome) {
    welcome.style.display = 'flex';
    if (forceShowWelcome && messages.length > 0) {
      container.innerHTML = '';
      messages.forEach((m, idx) => {
        renderMessage(m.role, m.content, currentSubject, m.bookmarked, idx);
      });
      initializeVisuals();
    } else {
      container.innerHTML = '';
    }
  } else {
    welcome.style.display = 'none';
    container.innerHTML = '';
    messages.forEach((m, idx) => {
      renderMessage(m.role, m.content, currentSubject, m.bookmarked, idx);
    });
    
    // Plot and draw diagrams
    initializeVisuals();
    
    const chatArea = document.getElementById('chat-area');
    chatArea.scrollTop = chatArea.scrollHeight;
  }
}

function saveThreadHistory() {
  const key = getThreadKey();
  localStorage.setItem(key, JSON.stringify(messageHistory[key]));
}

function clearAllHistory() {
  if (confirm(translations[currentLang].clear_chat + "?")) {
    const key = getThreadKey();
    messageHistory[key] = [];
    localStorage.removeItem(key);
    loadThreadHistory();
  }
}

async function sendMessage() {
  if (isLoading) return;
  
  // Paywall enforcement: check if free limit reached
  if (currentUser && !currentUser.isPro && currentUser.freeMessagesCount >= 3) {
    openSubscriptionModal();
    renderError("Free usage tier exceeded (3 questions limit). Upgrade to VidyaBot PRO to unlock unlimited questions.");
    return;
  }

  const inputEl = document.getElementById('user-input');
  const text = inputEl.value.trim();
  if (!text) return;
  
  inputEl.value = '';
  inputEl.style.height = 'auto';
  
  isLoading = true;
  document.getElementById('send-btn').disabled = true;
  
  const subject = currentSubject;
  const lang = currentLang;
  const threadKey = getThreadKey();
  
  document.getElementById('welcome-screen').style.display = 'none';
  
  // Increment messages count for free users
  if (currentUser && !currentUser.isPro) {
    currentUser.freeMessagesCount++;
    updateUserInStorage(currentUser);
    updateUserUI();
  }

  const userMsg = { role: 'user', content: text };
  messageHistory[threadKey].push(userMsg);
  saveThreadHistory();
  
  renderMessage('user', text, subject);
  renderTypingIndicator(subject);
  
  const langNames = { en: 'English', hi: 'Hindi', gu: 'Gujarati' };
  const subjNames = { physics: 'Physics', chemistry: 'Chemistry', maths: 'Mathematics', biology: 'Biology' };

  const systemPrompt = `You are VidyaBot, an expert tutor for Indian competitive exams: GUJCET, JEE (Main & Advanced), and NEET. You help Class 11 and 12 students from Gujarat and across India.

LANGUAGE RULE: The student has selected ${langNames[lang]}. You MUST respond ONLY in ${langNames[lang]}. If Gujarati, write the entire response in Gujarati script. If Hindi, use Devanagari. If English, use English.

SUBJECT: ${subjNames[subject]}

RESPONSE FORMAT — always follow this structure:
1. Clear concept explanation in 2-3 sentences
2. Key formula or principle: 🔢 [formula here]
3. Step-by-step solution using ➤ for each step (at least 3-4 steps)
4. Exactly 2 practice questions using 📝 prefix

STYLE RULES:
- Use **bold** for important terms
- Simple language suitable for a 16-17 year old student
- Use relatable Indian examples (cricket ball, auto-rickshaw, roti, etc.)
- Be warm and encouraging
- For Gujarati/Hindi: still write formulas and numbers in standard math notation
- Connect to GUJCET/JEE/NEET exam patterns where relevant

VISUAL AIDS & PROBLEM SOLVING RULES:
- MATHEMATICAL PLOTTING: When explaining curves, coordinates, functions, parabolas, trigonometric graphs, or equations, you MUST output a \`\`\`math-plot code block containing the formula to plot (e.g. y = x^2 - 5*x + 6 or y = sin(x)). You can output multiple lines in the block to plot multiple functions together.
- STRUCTURAL FLOWCHARTS: When detailing chemical reaction pathways, multi-step biological cycles (like DNA replication flow or cellular processes), or physics circuits and force progressions, you MUST output a \`\`\`mermaid code block outlining a flowchart (e.g. TD or LR graph). Do not put HTML in the diagram.`;

  try {
    const apiMessages = messageHistory[threadKey].slice(-10).map(m => ({ role: m.role, content: m.content }));
    const apiKey = getApiKey();
    
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + apiKey
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        max_tokens: 1200,
        messages: [{ role: 'system', content: systemPrompt }, ...apiMessages]
      })
    });

    removeTypingIndicator();

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.error?.message || 'API Error: Status ' + response.status);
    }

    const data = await response.json();
    const reply = data.choices[0].message.content;
    
    const botMsg = { role: 'assistant', content: reply, bookmarked: false };
    messageHistory[threadKey].push(botMsg);
    saveThreadHistory();
    
    const msgIndex = messageHistory[threadKey].length - 1;
    renderMessage('bot', reply, subject, false, msgIndex);
    
  } catch (err) {
    console.error(err);
    removeTypingIndicator();
    
    // Decrement free count on failure so the user is not charged for failed attempts
    if (currentUser && !currentUser.isPro && currentUser.freeMessagesCount > 0) {
      currentUser.freeMessagesCount--;
      updateUserInStorage(currentUser);
      updateUserUI();
    }

    const errMsgs = {
      en: 'Something went wrong. Check your API key in settings and try again.',
      hi: 'कुछ गलत हो गया। सेटिंग्स में API कुंजी जांचें और पुन: प्रयास करें।',
      gu: 'કંઈક ખોટું થયું. સેટિંગ્સમાં API કી તપાસો અને ફરી પ્રયાસ કરો.'
    };
    renderError(errMsgs[lang] || err.message);
  } finally {
    isLoading = false;
    document.getElementById('send-btn').disabled = false;
    inputEl.focus();
  }
}

// ── DOM RENDERING ────────────────────────────────────────────────────
function renderMessage(role, content, subject, isBookmarked = false, index = null) {
  const container = document.getElementById('messages-container');
  const chatArea = document.getElementById('chat-area');
  const t = translations[currentLang];
  const subjectsLabels = langConfig[currentLang].subjects;
  
  const msgWrapper = document.createElement('div');
  msgWrapper.className = `msg-wrapper ${role === 'user' ? 'user' : 'bot'}`;
  
  if (role === 'user') {
    msgWrapper.innerHTML = `<div class="bubble">${escHtml(content)}</div>`;
  } else {
    const msgId = index !== null ? index : (messageHistory[getThreadKey()].length - 1);
    
    msgWrapper.innerHTML = `
      <div class="bot-header">
        <div class="bot-avatar"><i class="ti ti-school"></i></div>
        <span class="bot-name">VidyaBot</span>
        <span class="subj-tag">${subjectsLabels[subject]}</span>
      </div>
      <div class="bubble">
        <div class="answer-block">${formatAnswer(content)}</div>
      </div>
      <div class="feedback-row">
        <button class="fb-btn" onclick="markHelpful(this)">
          <i class="ti ti-thumb-up"></i> <span>${t.helpful}</span>
        </button>
        <button class="fb-btn ${isBookmarked ? 'saved' : ''}" onclick="toggleBookmark(this, ${msgId}, '${subject}')">
          <i class="ti ${isBookmarked ? 'ti-bookmark-filled' : 'ti-bookmark'}"></i> <span>${isBookmarked ? t.saved : t.save}</span>
        </button>
      </div>`;
  }
  
  container.appendChild(msgWrapper);
  
  // Render D3 and Mermaid assets
  initializeVisuals();
  
  chatArea.scrollTop = chatArea.scrollHeight;
}

function renderTypingIndicator(subject) {
  const container = document.getElementById('messages-container');
  const chatArea = document.getElementById('chat-area');
  const subjectsLabels = langConfig[currentLang].subjects;
  
  const div = document.createElement('div');
  div.className = 'msg-wrapper bot';
  div.id = 'typing-indicator-msg';
  
  div.innerHTML = `
    <div class="bot-header">
      <div class="bot-avatar"><i class="ti ti-school"></i></div>
      <span class="bot-name">VidyaBot</span>
      <span class="subj-tag">${subjectsLabels[subject]}</span>
    </div>
    <div class="typing-indicator">
      <div class="dot"></div><div class="dot"></div><div class="dot"></div>
    </div>`;
    
  container.appendChild(div);
  chatArea.scrollTop = chatArea.scrollHeight;
}

function removeTypingIndicator() {
  const indicator = document.getElementById('typing-indicator-msg');
  if (indicator) {
    indicator.remove();
  }
}

function renderError(text) {
  const container = document.getElementById('messages-container');
  const chatArea = document.getElementById('chat-area');
  
  const div = document.createElement('div');
  div.className = 'error-bubble';
  div.innerHTML = `<i class="ti ti-alert-circle"></i> <span>${escHtml(text)}</span>`;
  
  container.appendChild(div);
  chatArea.scrollTop = chatArea.scrollHeight;
}

function markHelpful(btn) {
  const t = translations[currentLang];
  btn.innerHTML = `<i class="ti ti-thumb-up-filled"></i> <span>${t.helpful}!</span>`;
  btn.style.color = 'var(--primary)';
}

// ── BOOKMARKS / SAVED DOUBTS MANAGEMENT ──────────────────────────────
function toggleBookmark(btn, msgId, subject) {
  const t = translations[currentLang];
  const isCurrentlySaved = btn.classList.contains('saved');
  const threadKey = getThreadKey();
  const content = messageHistory[threadKey][msgId].content;
  
  let question = "Tutor Solution";
  const userIndex = msgId - 1;
  if (userIndex >= 0 && messageHistory[threadKey][userIndex]) {
    question = messageHistory[threadKey][userIndex].content;
  }
  
  if (isCurrentlySaved) {
    bookmarks = bookmarks.filter(b => !(b.id === msgId && b.subject === subject && b.lang === currentLang));
    btn.classList.remove('saved');
    btn.innerHTML = `<i class="ti ti-bookmark"></i> <span>${t.save}</span>`;
    
    if (messageHistory[threadKey] && messageHistory[threadKey][msgId]) {
      messageHistory[threadKey][msgId].bookmarked = false;
      saveThreadHistory();
    }
  } else {
    const bookmarkItem = {
      id: msgId,
      question: question,
      answer: content,
      subject: subject,
      lang: currentLang,
      date: new Date().toLocaleDateString()
    };
    
    bookmarks.push(bookmarkItem);
    btn.classList.add('saved');
    btn.innerHTML = `<i class="ti ti-bookmark-filled"></i> <span>${t.saved}</span>`;
    
    if (messageHistory[threadKey] && messageHistory[threadKey][msgId]) {
      messageHistory[threadKey][msgId].bookmarked = true;
      saveThreadHistory();
    }
  }
  
  localStorage.setItem('vidyabot_bookmarks', JSON.stringify(bookmarks));
  updateBookmarksUI();
}

function updateBookmarksUI() {
  const list = document.getElementById('saved-list');
  if (bookmarks.length === 0) {
    list.innerHTML = `<div class="saved-empty" data-i18n="no_saved">${translations[currentLang].no_saved}</div>`;
    return;
  }
  
  list.innerHTML = bookmarks.map((b, idx) => `
    <button class="saved-item" onclick="viewBookmark(${idx})">
      <div class="saved-item-header">
        <span class="saved-item-subject" style="color: var(--primary)">${langConfig[currentLang].subjects[b.subject]}</span>
        <span style="font-size:10px; color: var(--text-tertiary)">${b.date}</span>
      </div>
      <div class="saved-item-text">${escHtml(b.question)}</div>
    </button>
  `).join('');
}

function viewBookmark(bookmarkIndex) {
  const bookmark = bookmarks[bookmarkIndex];
  if (!bookmark) return;
  
  const subjectsLabels = langConfig[currentLang].subjects;
  
  document.getElementById('bookmark-subj-tag').textContent = subjectsLabels[bookmark.subject];
  document.getElementById('bookmark-subj-tag').className = `subj-tag theme-${bookmark.subject}`;
  document.getElementById('bookmark-title').textContent = bookmark.question.substring(0, 30) + (bookmark.question.length > 30 ? '...' : '');
  
  document.getElementById('bookmark-question-content').textContent = bookmark.question;
  document.getElementById('bookmark-answer-content').innerHTML = formatAnswer(bookmark.answer);
  
  // Render D3 and Mermaid diagrams in bookmark overlay modal
  initializeVisuals();
  
  const delBtn = document.getElementById('bookmark-delete-btn');
  delBtn.onclick = () => {
    removeBookmark(bookmarkIndex);
    closeBookmarkModal();
  };
  
  const modal = document.getElementById('bookmark-modal');
  modal.classList.add('active');
}

function removeBookmark(bookmarkIndex) {
  const bookmark = bookmarks[bookmarkIndex];
  if (bookmark) {
    if (bookmark.subject === currentSubject && bookmark.lang === currentLang) {
      const threadKey = getThreadKey();
      if (messageHistory[threadKey] && messageHistory[threadKey][bookmark.id]) {
        messageHistory[threadKey][bookmark.id].bookmarked = false;
        saveThreadHistory();
      }
    }
  }
  
  bookmarks.splice(bookmarkIndex, 1);
  localStorage.setItem('vidyabot_bookmarks', JSON.stringify(bookmarks));
  updateBookmarksUI();
  loadThreadHistory();
}

function closeBookmarkModal() {
  document.getElementById('bookmark-modal').classList.remove('active');
}

// ── API CONFIGURATION MODAL ──────────────────────────────────────────
function openSettingsModal() {
  const savedKey = localStorage.getItem('vidyabot_api_key') || '';
  document.getElementById('api-key-input').value = savedKey;
  document.getElementById('settings-modal').classList.add('active');
}

function closeSettingsModal() {
  document.getElementById('settings-modal').classList.remove('active');
}

function togglePasswordVisibility() {
  const input = document.getElementById('api-key-input');
  const btn = input.nextElementSibling;
  
  if (input.type === 'password') {
    input.type = 'text';
    btn.innerHTML = '<i class="ti ti-eye-off"></i>';
  } else {
    input.type = 'password';
    btn.innerHTML = '<i class="ti ti-eye"></i>';
  }
}

function resetDefaultKey() {
  document.getElementById('api-key-input').value = '';
  localStorage.removeItem('vidyabot_api_key');
  closeSettingsModal();
  alert(currentLang === 'gu' ? 'મૂળભૂત API કી પુનઃસ્થાપિત કરી!' : (currentLang === 'hi' ? 'डिफ़ॉल्ट API कुंजी रीसेट की गई!' : 'Reset to default API key!'));
}

function saveSettings() {
  const val = document.getElementById('api-key-input').value.trim();
  if (val) {
    localStorage.setItem('vidyabot_api_key', val);
  } else {
    localStorage.removeItem('vidyabot_api_key');
  }
  closeSettingsModal();
}

// ── SUBSCRIPTIONS & CHECKOUT GATEWAY ──────────────────────────────────
let activePaymentMethod = 'card'; // 'card' or 'upi'

function openSubscriptionModal() {
  // Reset payment screen elements to original state
  document.getElementById('pricing-screen-content').style.display = 'block';
  document.getElementById('checkout-screen-content').style.display = 'none';
  document.getElementById('payment-success-content').style.display = 'none';
  
  // Reset payment tabs
  setPaymentMethod('card');
  
  // Clear forms
  document.getElementById('card-holder').value = '';
  document.getElementById('card-number').value = '';
  document.getElementById('card-expiry').value = '';
  document.getElementById('card-cvv').value = '';
  document.getElementById('upi-id').value = '';
  
  document.getElementById('subscription-modal').classList.add('active');
}

function closeSubscriptionModal() {
  document.getElementById('subscription-modal').classList.remove('active');
}

function toggleBillingCycle() {
  const isYearly = document.getElementById('pricing-billing-checkbox').checked;
  const priceEl = document.getElementById('pro-pricing-price');
  
  const mLabel = document.getElementById('monthly-toggle-label');
  const yLabel = document.getElementById('yearly-toggle-label');
  
  if (isYearly) {
    selectedPlan = 'yearly';
    priceEl.innerHTML = '₹1,999<span class="price-period">/year</span>';
    mLabel.classList.remove('active');
    yLabel.classList.add('active');
  } else {
    selectedPlan = 'monthly';
    priceEl.innerHTML = '₹299<span class="price-period">/month</span>';
    mLabel.classList.add('active');
    yLabel.classList.remove('active');
  }
}

function proceedToCheckout() {
  const priceText = selectedPlan === 'yearly' ? '₹1,999 / year' : '₹299 / month';
  document.getElementById('checkout-summary-text').textContent = `Upgrade to VidyaBot Pro Tutor - ${priceText}`;
  
  // Transition views
  document.getElementById('pricing-screen-content').style.display = 'none';
  document.getElementById('checkout-screen-content').style.display = 'block';
}

function backToPricing() {
  document.getElementById('pricing-screen-content').style.display = 'block';
  document.getElementById('checkout-screen-content').style.display = 'none';
}

function setPaymentMethod(method) {
  activePaymentMethod = method;
  
  const cardTab = document.getElementById('method-btn-card');
  const upiTab = document.getElementById('method-btn-upi');
  const cardForm = document.getElementById('card-payment-form');
  const upiForm = document.getElementById('upi-payment-form');
  
  if (method === 'card') {
    cardTab.classList.add('active');
    upiTab.classList.remove('active');
    cardForm.style.display = 'block';
    upiForm.style.display = 'none';
  } else {
    cardTab.classList.remove('active');
    upiTab.classList.add('active');
    cardForm.style.display = 'none';
    upiForm.style.display = 'block';
  }
}

function formatCardNumber(input) {
  let value = input.value.replace(/\D/g, '');
  let formatted = '';
  for (let i = 0; i < value.length; i++) {
    if (i > 0 && i % 4 === 0) {
      formatted += ' ';
    }
    formatted += value[i];
  }
  input.value = formatted;
}

function formatCardExpiry(input) {
  let value = input.value.replace(/\D/g, '');
  if (value.length > 2) {
    input.value = value.substring(0, 2) + '/' + value.substring(2, 4);
  } else {
    input.value = value;
  }
}

function simulatePayment() {
  // Validate Card payment fields
  if (activePaymentMethod === 'card') {
    const holder = document.getElementById('card-holder').value.trim();
    const num = document.getElementById('card-number').value.trim();
    const exp = document.getElementById('card-expiry').value.trim();
    const cvv = document.getElementById('card-cvv').value.trim();
    
    if (!holder || !num || !exp || !cvv) {
      alert("Please fill in all credit card details!");
      return;
    }
    if (num.replace(/\s/g, '').length < 16) {
      alert("Please enter a complete 16-digit card number!");
      return;
    }
    if (exp.length < 5) {
      alert("Please enter a valid expiry date (MM/YY)!");
      return;
    }
    if (cvv.length < 3) {
      alert("Please enter a valid 3-digit CVV!");
      return;
    }
  }
  
  // Validate UPI payment fields
  if (activePaymentMethod === 'upi') {
    const upiId = document.getElementById('upi-id').value.trim();
    if (!upiId) {
      alert("Please enter your UPI ID!");
      return;
    }
    // Basic UPI VPA format validation: username@bankname
    const upiRegex = /^[\w.\-_]{2,256}@[a-zA-Z]{2,64}$/;
    if (!upiRegex.test(upiId)) {
      alert("Please enter a valid UPI ID (e.g. name@upi or mobile@okaxis)!");
      return;
    }
  }

  const payBtn = document.getElementById('pay-submit-btn');
  payBtn.disabled = true;
  payBtn.innerHTML = '<span>Processing Payment...</span> <i class="ti ti-loader animate-spin"></i>';
  
  setTimeout(() => {
    // Payment Successful simulation
    document.getElementById('checkout-screen-content').style.display = 'none';
    document.getElementById('payment-success-content').style.display = 'block';
    
    // Reset payment button state
    payBtn.disabled = false;
    payBtn.innerHTML = '<span>Pay securely</span> <i class="ti ti-lock"></i>';
    
    // Update current user to PRO
    if (currentUser) {
      currentUser.isPro = true;
      updateUserInStorage(currentUser);
      updateUserUI();
    }
  }, 2000);
}

// ── VISUALIZATIONS RENDERER HOOK ─────────────────────────────────────
function initializeVisuals() {
  // 1. Render function plots (D3 + Function Plot)
  document.querySelectorAll('.math-plot-container:not(.plotted)').forEach(container => {
    const id = container.id;
    const fnsRaw = container.getAttribute('data-fns');
    if (!fnsRaw) return;
    
    try {
      const fns = JSON.parse(decodeURIComponent(fnsRaw));
      const plotData = fns.map(fn => ({
        fn: fn,
        graphType: 'polyline'
      }));
      
      container.innerHTML = '';
      
      functionPlot({
        target: `#${id}`,
        width: container.clientWidth || 500,
        height: 300,
        grid: true,
        xAxis: { domain: [-6, 6] },
        yAxis: { domain: [-6, 6] },
        data: plotData
      });
      
      container.classList.add('plotted');
    } catch (e) {
      console.error("Error rendering graph:", e);
      container.innerHTML = `<div class="error-bubble"><i class="ti ti-alert-circle"></i> Graph rendering failed: ${e.message}</div>`;
    }
  });

  // 2. Render structural diagrams (Mermaid.js)
  if (window.mermaid && document.querySelectorAll('.mermaid:not([data-processed="true"])').length > 0) {
    try {
      mermaid.run();
    } catch (e) {
      console.error("Mermaid run error:", e);
    }
  }
}

// ── NAVIGATION FOR PREVIOUS QUESTIONS SOLVED ──────────────────────────
function loadSpecificChat(subject, lang) {
  // Set active subject and render theme
  currentSubject = subject;
  localStorage.setItem('vidyabot_subj', subject);
  document.body.className = `theme-${subject}`;
  document.querySelectorAll('.subj-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.subj === subject);
  });
  
  // Set active language and render i18n
  currentLang = lang;
  localStorage.setItem('vidyabot_lang', lang);
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.lang === lang);
  });
  
  translateDOM();
  updateSubjectLabels();
  updateSampleChips();
  updateWelcomeText();
  
  // Load thread history showing past messages (not welcome screen)
  loadThreadHistory(false);
}

function updateQuestionsSolvedUI() {
  const list = document.getElementById('questions-solved-list');
  if (!list) return;
  
  if (!currentUser) {
    list.innerHTML = '';
    return;
  }
  
  const subjects = ['physics', 'chemistry', 'maths', 'biology'];
  const languages = ['en', 'hi', 'gu'];
  const userPrefix = currentUser.email.replace(/[@.]/g, '_');
  
  let solvedQuestions = [];
  
  subjects.forEach(subj => {
    languages.forEach(lang => {
      const key = `vidyabot_chat_${userPrefix}_${subj}_${lang}`;
      const raw = localStorage.getItem(key);
      if (raw) {
        const msgs = JSON.parse(raw);
        msgs.forEach((m, idx) => {
          if (m.role === 'user') {
            solvedQuestions.push({
              question: m.content,
              subject: subj,
              lang: lang,
              index: idx
            });
          }
        });
      }
    });
  });
  
  if (solvedQuestions.length === 0) {
    list.innerHTML = `<div class="solved-empty">No questions asked yet. Ask a doubt to see history.</div>`;
    return;
  }
  
  // Show last 5 unique questions
  solvedQuestions.reverse();
  const uniqueQuestions = [];
  const seenTexts = new Set();
  
  for (const q of solvedQuestions) {
    if (!seenTexts.has(q.question)) {
      seenTexts.add(q.question);
      uniqueQuestions.push(q);
    }
    if (uniqueQuestions.length >= 5) break;
  }
  
  list.innerHTML = uniqueQuestions.map(q => `
    <button class="solved-item" onclick="loadSpecificChat('${q.subject}', '${q.lang}')">
      <div class="solved-item-meta">
        <span class="solved-item-subject" style="color: var(--primary)">${langConfig[currentLang].subjects[q.subject]}</span>
        <span class="solved-item-lang">${q.lang.toUpperCase()}</span>
      </div>
      <div class="solved-item-text">${escHtml(q.question)}</div>
    </button>
  `).join('');
}
