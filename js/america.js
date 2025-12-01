// * ===========================
//    Hangman: Complete JS (clean, reorganized)
//    - Multi-word rows + visible spaces (non-guessable)
//    - Win detection ignores spaces
//    - Keyboard (on-screen + physical)
//    - Timer, confetti, music, modals, scoreboard
//    =========================== */

// /* ---------------------------
//    CONFIG / DATA
//    --------------------------- */
const MAX_WRONG = 7;

const WORDS = [
  "DEWEY","MOCK BATTLE","KAWIT","MALOLOS","OTIS",
  "TREATY OF PARIS","BENEVOLENT ASSIMILATION","JONES LAW","COMMONWEALTH","FUNSTON",
  "TYDINGS MCDUFFLE","PHILIPPINE COMMISSION","SOVEREIGNITY","MACABEBE","PALANAN"
];

const HINTS = {
  "DEWEY": "U.S. naval commander who defeated the Spanish",
  "MOCK BATTLE": "Staged fight that prevented Filipinos from entering Intramuros ",
  "KAWIT": "Town where Independence was proclaimed in 1898",
  "MALOLOS": "Location of the First Philippine Congress",
  "OTIS": "U.S. general who enforced American control",

  "TREATY OF PARIS": "Agreement that transferred the Philippines to the U.S. Educated Filipino reformists",
  "BENEVOLENT ASSIMILATION": "U.S. proclamation promising to 'civilize' the islands",
  "JONES LAW": "1916 act promising eventual independence",
  "COMMONWEALTH": "Transitional government before full independence ",
  "FUNSTON": "U.S. officer who captured Aguinaldo",

  "TYDINGS MCDUFFLE": "Act that created a 10-year timetable for independence ",
  "PHILIPPINE COMMISSION": "U.S.-appointed body that governed before civil rule",
  "SOVEREIGNITY": "The authority to rule over a territory",
  "MACABEBE": "Native scouts who aided the Americans ",
  "PALANAN": "Town where Aguinaldo was captured"
};

const TOPICS = {
  "DEWEY": "Start of American Intervention ",
  "MOCK BATTLE": "Transition from Spanish to American Control ",
  "KAWIT": "Declaration of Independence",
  "MALOLOS": "First Philippine Republic ",
  "OTIS": "Early American Governance",

  "TREATY OF PARIS": "Legal Basis of American Colonization",
  "BENEVOLENT ASSIMILATION": "American Justification for Rule",
  "JONES LAW": "U.S. Legislative Changes ",
  "COMMONWEALTH": "Path to Independence ",
  "FUNSTON": "Ending Organized Resistance",

  "TYDINGS MCDUFFLE": "Institutional Path to Freedom",
  "PHILIPPINE COMMISSION": "Early American Colonial Administration ",
  "SOVEREIGNITY": "U.S. Legal Claims After 1898",
  "MACABEBE": "Military Support for U.S. Rule ",
  "PALANAN": "End of the First Philippine Republic"
};

const TRIVIA = {
    "DEWEY":   `Commodore George Dewey led 
the Battle of Manila Bay on May 
1, 1898, helping end Spanish rule 
in the Philippines.`,
    "MOCK BATTLE": `The Mock Battle of Manila 
(August 13, 1898) was secretly 
arranged so Spain could 
surrender to the U.S. instead of 
the Filipino troops.`,
    "KAWIT": `Emilio Aguinaldo declared 
    Philippine Independence at Kawit, 
    Cavite on June 12, 1898.` ,
    "MALOLOS": `The Malolos Congress drafted the 
    Malolos Constitution and 
    inaugurated the First Philippine 
    Republic in 1899.`,
    "OTIS": `General Elwell Otis replaced 
    General Merritt and pushed 
    forward the U.S. assertion of 
    sovereignty over the islands. `,
  
    "TREATY OF PARIS": `Signed on December 10, 1898, 
    the treaty forced Spain to cede 
    the Philippines to the U.S. for $20 
    million.`,
    "BENEVOLENT ASSIMILATION":`McKinley’s proclamation 
    (December 21, 1898) framed 
    American rule as uplifting and 
    benevolent — but Filipinos saw it 
    as colonization.`,
    "JONES LAW":    `The Jones Law created an 
    elected Filipino legislature and 
    was the first official U.S. promise 
    of independence “once a stable 
    government is established."` ,
    "COMMONWEALTH": `Established in 1935 under the 
    Tydings-McDuffie Act, the 
    Commonwealth prepared 
    Filipinos for self-rule with Quezon 
    as president.` ,
    "FUNSTON": `Frederick Funston captured 
    Aguinaldo in 1901 through a 
    deceptive mission using disguised 
    Macabebe scouts.`,
  
    "TYDINGS MCDUFFLE": `Passed in 1934, it led to the 
    establishment of the 
    Commonwealth and set July 4, 
    1946 as Independence Day. `,
    "PHILIPPINE COMMISSION": `Headed by William Howard Taft, 
    the commission acted as the 
    legislative body for the islands 
    before an elected Filipino 
    assembly existed. `,
    "SOVEREIGNITY": `The U.S. claimed sovereignty 
    over the Philippines after 
    purchasing it from Spain, despite 
    Filipino declarations of 
    independence.`,
    "MACABEBE": `The Macabebe scouts previously 
    served Spain and later helped the 
    U.S., especially in Aguinaldo’s 
    capture.`,
    "PALANAN": `Aguinaldo was captured on March 
    23, 1901 in Palanan, Isabela, 
    which led to the collapse of 
    organized Filipino resistance. `
  };

/* ---------------------------
   FIXED LAYOUTS: words that should be split into separate centered rows
   (each entry is an array of words to render on separate rows)
   --------------------------- */
const FIXED_LAYOUTS = {
  "MOCK BATTLE": ["MOCK", "BATTLE"],
  "TREATY OF PARIS": ["TREART", "OF", "CONSPIRACY"],
  "BENEVOLENT ASSIMILATION": ["BENEVOLENT", "ASSIMILATION"],
  "JONES LAW": ["JONES", "LAW"],
  "TYDINGS MCDUFFLE": ["TYDINGS", "MCDUFFLE"],
  "PHILIPPINE COMMISSION": ["PHILIPPINE", "COMMISSION"]
};

/* ---------------------------
   STATE
   --------------------------- */
let currentLevel = 0;                // index into WORDS
let selectedWord = "";
let guessedLetters = new Set();      // guessed letters (uppercase)
let wrongGuesses = 0;
let levelStartTime = 0;
let levelTimes = [];                 // seconds per level
let musicToggleState = true;

/* ---------------------------
   DOM REFERENCES
   --------------------------- */
const wordContainer = document.getElementById('wordContainer');
const keyboard = document.getElementById('keyboard');
const hangmanImg = document.getElementById('hangmanImg');
const instructionModal = document.getElementById('instructionModal');
const startBtn = document.getElementById('startBtn');
const winModal = document.getElementById('winModal');
const winRetryBtn = document.getElementById('winRetryBtn');
const loseModal = document.getElementById('loseModal');
const retryBtn = document.getElementById('retryBtn');
const loseHomeBtn = document.getElementById('loseHomeBtn');
const exitModal = document.getElementById('exitModal');
const cancelExitBtn = document.getElementById('cancelExitBtn');
const confirmExitBtn = document.getElementById('confirmExitBtn');
const confettiCanvas = document.getElementById('confettiCanvas');
const confettiCtx = confettiCanvas.getContext && confettiCanvas.getContext('2d');
const musicToggle = document.getElementById('musicToggle');
const homeIcon = document.getElementById('homeIcon');
const bgMusic = document.getElementById('bgMusic');
const levelIconsContainer = document.getElementById('levelIconsContainer');
const scoreboardModal = document.getElementById('scoreboardModal');
const scoreboardContent = document.getElementById('scoreboardContent');
const scoreboardCloseBtn = document.getElementById('scoreboardCloseBtn');
const totalLevels = WORDS.length;

/* ---------------------------
   HELPERS
   --------------------------- */
function openModal(modal){ if(!modal) return; modal.classList.add('show'); modal.setAttribute('aria-hidden','false'); }
function closeModal(modal){ if(!modal) return; modal.classList.remove('show'); modal.setAttribute('aria-hidden','true'); }

function formatTime(seconds){
  const m = Math.floor(seconds/60).toString().padStart(2,'0');
  const s = (seconds % 60).toString().padStart(2,'0');
  return `${m}:${s}`;
}

function safePlay(audio){
  try{ audio.play(); }catch(e){}
}
function safePause(audio){
  try{ audio.pause(); audio.currentTime = 0; }catch(e){}
}

/* ---------------------------
   LEVEL ICONS
   --------------------------- */
function renderLevelIcons(){
  levelIconsContainer.innerHTML = '';
  for(let i=0;i<totalLevels;i++){
    const icon = document.createElement('div');
    icon.className = 'level-icon';
    icon.title = `Level ${i+1}`;
    if(i < currentLevel) icon.classList.add('completed');
    if(i === currentLevel) icon.classList.add('current');
    levelIconsContainer.appendChild(icon);
  }
}

/* ---------------------------
   RENDER WORD BOXES
   - If FIXED_LAYOUTS contains the word, each sub-word is its own centered row
   - Boxes with letters get data-letter attribute (guessed by handleGuess)
   - Space boxes are visible but do NOT get data-letter (so they are ignored by guesses)
   --------------------------- */
/* ---------------------------
   RENDER WORD BOXES (multi-word friendly)
   --------------------------- */
/* ---------------------------
   RENDER WORD BOXES (multi-word friendly)
   --------------------------- */
   function renderWordBoxes() {
    wordContainer.innerHTML = '';
    selectedWord = selectedWord.toUpperCase();
  
    // Split phrase by spaces
    const words = selectedWord.split(" ");
  
    words.forEach(word => {
      const row = document.createElement('div');
      row.className = 'word-row';
      row.style.display = 'flex';
      row.style.justifyContent = 'center';
      row.style.gap = '0.5vw';
      row.style.marginBottom = '0.5vw';
  
      for (const ch of word) {
        const box = document.createElement('div');
        box.className = 'letter-box';
        box.dataset.letter = ch;  // guessable
        box.textContent = guessedLetters.has(ch) ? ch : "_";
        row.appendChild(box);
      }
  
      wordContainer.appendChild(row);
  
      // Add a small space row for visual separation if not last word
      if(word !== words[words.length-1]){
        const spacer = document.createElement('div');
        spacer.style.height = '2vw';
        wordContainer.appendChild(spacer);
      }
    });
  }
  

/* ---------------------------
   KEYBOARD (on-screen)
   --------------------------- */
function buildKeyboard(){
  keyboard.innerHTML = '';
  for(let i=65;i<=90;i++){
    const letter = String.fromCharCode(i);
    const btn = document.createElement('button');
    btn.className = 'btn';
    btn.textContent = letter;
    btn.addEventListener('click', () => handleGuess(letter, btn));
    keyboard.appendChild(btn);
  }
}

function disableAllKeys(){
  Array.from(keyboard.children).forEach(b => b.disabled = true);
}
function enableAllKeys(){
  Array.from(keyboard.children).forEach(b => b.disabled = false);
}

/* ---------------------------
   HANDLE GUESS
   - btn parameter optional (from on-screen click)
   - only letter boxes with data-letter are matched; space boxes are ignored
   --------------------------- */
function handleGuess(letter, btn){
  if(!letter || typeof letter !== 'string') return;
  letter = letter.toUpperCase();

  // find the on-screen button if not provided
  if(!btn) {
    btn = Array.from(keyboard.children).find(b => b.textContent === letter);
  }
  if(btn) btn.disabled = true;

  // if already guessed, ignore
  if(guessedLetters.has(letter)) return;
  guessedLetters.add(letter);

  // reveal matches
  let found = false;
  const boxes = Array.from(wordContainer.querySelectorAll('.letter-box'));
  boxes.forEach(b => {
    const target = b.dataset.letter;
    if(target && target === letter){
      b.textContent = letter;
      found = true;
    }
  });

  // Win check (letters only)
  if(checkWin()){
    stopLevelTimer();
    document.getElementById('winTrivia').textContent = TRIVIA[selectedWord] || "Well done!";
    triggerConfetti();
    openModal(winModal);
    disableAllKeys();
    return;
  }

  // incorrect guess
  if(!found){
    wrongGuesses++;
    updateHangmanImage();
    softShake();
    if(wrongGuesses >= MAX_WRONG){
      disableAllKeys();
      openModal(loseModal);
    }
  }
}

/* ---------------------------
   CHECK WIN
   - Remove spaces and verify all letters present in guessedLetters
   --------------------------- */
function checkWin(){
  const lettersOnly = selectedWord.replace(/\s/g, '');
  // if there're no letters (edge-case), treat as win
  if(lettersOnly.length === 0) return true;
  return lettersOnly.split('').every(ch => guessedLetters.has(ch));
}

/* ---------------------------
   HANGMAN IMAGE
   --------------------------- */
function updateHangmanImage(){
  const stage = Math.min(wrongGuesses + 1, MAX_WRONG + 1);
  hangmanImg.src = `assets/images/stickman/america/stage${stage}.png`;
}

/* ---------------------------
   ANIMATIONS
   --------------------------- */
function softShake(){
  hangmanImg.classList.remove('soft-shake');
  void hangmanImg.offsetWidth;
  hangmanImg.classList.add('soft-shake');
}

/* ---------------------------
   CONFETTI
   --------------------------- */
function triggerConfetti(){
  if(!confettiCtx) return;
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
  const confettis = Array.from({length:120}, () => ({
    x: Math.random()*window.innerWidth,
    y: Math.random()*window.innerHeight,
    r: Math.random()*6 + 4,
    d: Math.random()*30 + 10,
    color: `hsl(${Math.random()*360},70%,60%)`,
    tilt: Math.random()*10 - 10,
    tiltAngle: Math.random()*Math.PI*2,
    tiltAngleIncrement: Math.random()*0.07 + 0.05
  }));

  let anim;
  function render(){
    confettiCtx.clearRect(0,0,confettiCanvas.width, confettiCanvas.height);
    confettis.forEach(f => {
      f.tiltAngle += f.tiltAngleIncrement;
      f.y += (Math.cos(f.d) + 3 + f.r/2) / 2;
      f.x += Math.sin(f.tiltAngle);
      f.tilt = Math.sin(f.tiltAngle - f.d/3) * 12;
      confettiCtx.beginPath();
      confettiCtx.lineWidth = f.r/2;
      confettiCtx.strokeStyle = f.color;
      confettiCtx.moveTo(f.x + f.tilt + f.r/4, f.y);
      confettiCtx.lineTo(f.x + f.tilt, f.y + f.tilt + f.r/4);
      confettiCtx.stroke();
    });
    anim = requestAnimationFrame(render);
  }
  render();
  setTimeout(()=> cancelAnimationFrame(anim), 4000);
}

/* ---------------------------
   TIMER
   --------------------------- */
function startLevelTimer(){ levelStartTime = Date.now(); }
function stopLevelTimer(){
  const elapsed = Math.floor((Date.now() - levelStartTime)/1000);
  levelTimes[currentLevel] = elapsed;
}

/* ---------------------------
   SCOREBOARD
   --------------------------- */
function getDifficultyTimes(){
  const easyTime = levelTimes.slice(0,5).reduce((a,b)=>a+(b||0),0);
  const mediumTime = levelTimes.slice(5,10).reduce((a,b)=>a+(b||0),0);
  const difficultTime = levelTimes.slice(10,15).reduce((a,b)=>a+(b||0),0);
  const totalTime = levelTimes.reduce((a,b)=>a+(b||0),0);
  return { easyTime, mediumTime, difficultTime, totalTime };
}

function showScoreboard(){
  const times = getDifficultyTimes();
  scoreboardContent.innerHTML = `
    <strong>Easy (Levels 1-5):</strong> ${formatTime(times.easyTime)}<br>
    <strong>Medium (Levels 6-10):</strong> ${formatTime(times.mediumTime)}<br>
    <strong>Difficult (Levels 11-15):</strong> ${formatTime(times.difficultTime)}<br>
    <strong>Overall Time:</strong> ${formatTime(times.totalTime)}
  `;
  openModal(scoreboardModal);
}

/* ---------------------------
   INITIALIZE / NAV / RESTART
   --------------------------- */
function initGame(){
  guessedLetters = new Set();
  wrongGuesses = 0;
  selectedWord = WORDS[currentLevel].toUpperCase();

  document.getElementById('gameTitle').textContent = `Topic: ${TOPICS[selectedWord] || "General"}`;
  document.getElementById('levelDisplay').textContent = `Level: ${currentLevel + 1}`;
  document.getElementById('hint').textContent = `Hint: ${HINTS[selectedWord] || 'No hint available'}`;

  renderWordBoxes();
  buildKeyboard();
  updateHangmanImage();
  renderLevelIcons();
  enableAllKeys();
  closeModal(winModal);
  closeModal(loseModal);
  closeModal(exitModal);
  startLevelTimer();
}

/* ---------------------------
   EVENT LISTENERS (single set)
   --------------------------- */

/* Start game from instructions */
startBtn.addEventListener('click', ()=> {
  closeModal(instructionModal);
  initGame();
  safePlay(bgMusic);
  musicToggleState = true;
  musicToggle.textContent = '🎵';
});

/* Music toggle */
musicToggle.addEventListener('click', ()=>{
  if(musicToggleState){ safePause(bgMusic); musicToggle.textContent = '🔇'; musicToggleState = false; }
  else { safePlay(bgMusic); musicToggle.textContent = '🎵'; musicToggleState = true; }
});

/* Home / exit flow */
homeIcon.addEventListener('click', ()=> {
  safePause(bgMusic);
  localStorage.setItem('skipLoading','true');
  openModal(exitModal);
});
confirmExitBtn.addEventListener('click', ()=> {
  safePause(bgMusic);
  localStorage.setItem('skipLoading','true');
  window.location.href = 'index.html';
});
cancelExitBtn.addEventListener('click', ()=> closeModal(exitModal));

/* Lose modal */
loseHomeBtn.addEventListener('click', ()=> {
  safePause(bgMusic);
  localStorage.setItem('skipLoading','true');
  window.location.href = 'index.html';
});
retryBtn.addEventListener('click', ()=> {
  closeModal(loseModal);
  initGame();
});

/* Win modal - next level */
winRetryBtn.addEventListener('click', ()=> {
  closeModal(winModal);
  stopLevelTimer(); // ensure timer stored for current level
  currentLevel++;
  if(currentLevel >= WORDS.length){
    // finished all levels -> show scoreboard and wrap to first level
    currentLevel = 0;
    showScoreboard();
  } else {
    initGame();
  }
});

scoreboardPlayAgainBtn.addEventListener('click', () => {
  safePause(bgMusic);        // stop music first
  currentLevel = 0;          // reset to level 1
  levelTimes = [];           // clear previous times
  initGame();                // restart the game
  safePlay(bgMusic);         // resume music if needed
  closeModal(scoreboardModal); // close scoreboard
});


/* Scoreboard close -> Home */
scoreboardCloseBtn.addEventListener('click', ()=> {
  safePause(bgMusic);
  localStorage.setItem('skipLoading','true');
  window.location.href='index.html';
});



/* Keyboard - physical keys */
document.addEventListener('keydown', (e) => {
  const key = e.key.toUpperCase();
  if(!/^[A-Z]$/.test(key)) return;
  const btn = Array.from(keyboard.children).find(b=>b.textContent === key);
  if(btn && !btn.disabled) handleGuess(key, btn);
});


const carouselPages = [
  {
    title: "📝 American Era Hangman",
    content: `Welcome to the American Period Hangman Challenge! 
            <br> In this game, you will guess words related to our chosen focus: how the United States established its colonial government in the Philippines and 
                    how the country slowly progressed toward self-rule and independence.  
            <br> <br> Your goal is to correctly guess all 15 mystery words—from Easy, Medium, to Hard—before your hangman is completed.`
  },
  {
    title: "🎮 How to Play",
    content: `The game master will show you: Hint, Topic Name, and blank spaces representing the letters of the mystery word. 
            <br>You will guess one letter at a time. For every wrong guess, a part of the hangman is drawn. If you guess the word correctly before the drawing is completed, you win the round. <br>After each correct word, a short Trivia will be revealed to deepen your understanding on how Filipinos resisted Spanish rule. `
  },
  {
    title: "🏗 Game Structure",
    content: `The game has 15 words, grouped by difficulty:<br><br>
    
      -5 Easy words – basic people and events<br>
      -5 Medium words – reform movements and major revolts<br>
      -5 Hard words – complex concepts, political conflicts, and advanced topics<br>
    `
  },
  {
    title: "🏆 Goal of the Game",
    content: `Guess all 15 words correctly. Learn how Filipinos resisted Spanish rule across centuries.<br>
     Understand how revolts, reformists, and revolution shaped national consciousness`
  }
];

let currentPage = 0;
const titleEl = document.getElementById("carouselTitle");
const contentEl = document.getElementById("carouselContent");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");

function updateCarousel() {
  const page = carouselPages[currentPage];
  titleEl.textContent = page.title;
  contentEl.innerHTML = `<p>${page.content}</p>`;
  
  prevBtn.disabled = currentPage === 0;
  nextBtn.disabled = currentPage === carouselPages.length - 1;
}

prevBtn.addEventListener("click", () => {
  if (currentPage > 0) currentPage--;
  updateCarousel();
});

nextBtn.addEventListener("click", () => {
  if (currentPage < carouselPages.length - 1) currentPage++;
  updateCarousel();
});

startBtn.addEventListener("click", () => {
  document.getElementById("instructionModal").classList.remove("show");
  // Call your initGame() or start game logic here
});

updateCarousel(); // Initialize carousel

/* Show instructions on load */
openModal(instructionModal);

/* Render initial icons */
renderLevelIcons();