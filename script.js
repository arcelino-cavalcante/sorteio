document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  lucide.createIcons();

  // State Management
  let currentRoll = parseInt(localStorage.getItem('dado_amor_step')) || 1;
  let isRolling = false;

  // Predetermined path mapping (rolls 1, 3, and 5 land on Face 1: Não foi dessa vez)
  const stepToFace = {
    1: 1, // Não foi dessa vez
    2: 2, // Carta
    3: 1, // Não foi dessa vez
    4: 4, // Pix R$ 100
    5: 1, // Não foi dessa vez
    6: 6  // Música
  };

  // DOM Elements
  const cube = document.getElementById('cube');
  const rollButton = document.getElementById('roll-button');
  const resetButton = document.getElementById('reset-button');
  const heartsRow = document.getElementById('hearts-row');
  const chanceText = document.getElementById('chance-text');
  
  // Modals
  const welcomeModal = document.getElementById('welcome-modal');
  const tryAgainModal = document.getElementById('try-again-modal');
  const pixModal = document.getElementById('pix-modal');
  const letterModal = document.getElementById('letter-modal');
  const musicModal = document.getElementById('music-modal');
  const jantarModal = document.getElementById('jantar-modal');
  const pix200Modal = document.getElementById('pix-200-modal');
  
  // Modal Buttons
  const startGameBtn = document.getElementById('start-game-btn');
  const tryAgainCloseBtn = document.getElementById('try-again-close-btn');
  const pixCloseBtn = document.getElementById('pix-close-btn');
  const letterCloseBtn = document.getElementById('letter-close-btn');
  const musicCloseBtn = document.getElementById('music-close-btn');
  const jantarCloseBtn = document.getElementById('jantar-close-btn');
  const pix200CloseBtn = document.getElementById('pix-200-close-btn');
  
  // Pix Copy Elements removed as requested
  
  // Audio Player Elements
  const loveAudio = document.getElementById('love-audio');
  const playPauseBtn = document.getElementById('play-pause-btn');
  const seekSlider = document.getElementById('seek-slider');
  const currentTimeEl = document.getElementById('current-time');
  const totalTimeEl = document.getElementById('total-time');
  const volumeSlider = document.getElementById('volume-slider');
  const loopBtn = document.getElementById('loop-btn');
  const likeBtn = document.getElementById('like-btn');
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');

  // Background floating hearts
  const heartsBg = document.getElementById('hearts-bg');
  function spawnHeart() {
    const heart = document.createElement('div');
    heart.classList.add('floating-heart');
    heart.innerHTML = ['❤️', '💖', '💝', '💕', '✨'][Math.floor(Math.random() * 5)];
    heart.style.left = Math.random() * 100 + 'vw';
    heart.style.animationDuration = Math.random() * 4 + 5 + 's'; // 5s to 9s
    heart.style.fontSize = Math.random() * 1.5 + 0.8 + 'rem';
    heartsBg.appendChild(heart);
    setTimeout(() => {
      heart.remove();
    }, 9000);
  }
  setInterval(spawnHeart, 600);

  // Show Welcome Modal on first visit
  if (!localStorage.getItem('dado_amor_visited')) {
    welcomeModal.showModal();
    localStorage.setItem('dado_amor_visited', 'true');
  }

  startGameBtn.addEventListener('click', () => {
    welcomeModal.close();
  });

  // Cube Rotations Mapping per Face (to show it at the front)
  // Face 1: Front (0, 0)
  // Face 2: Back (0, 180)
  // Face 3: Right (0, -90)
  // Face 4: Left (0, 90)
  // Face 5: Top (-90, 0)
  // Face 6: Bottom (90, 0)
  const faceRotations = {
    1: { x: 0, y: 0 },
    2: { x: 0, y: 180 },
    3: { x: 0, y: -90 },
    4: { x: 0, y: 90 },
    5: { x: -90, y: 0 },
    6: { x: 90, y: 0 }
  };

  // Setup/Render Heart Tracker
  function updateHeartTracker() {
    heartsRow.innerHTML = '';
    const totalChances = 6;
    for (let i = 1; i <= totalChances; i++) {
      const heart = document.createElement('span');
      heart.classList.add('heart-tracker-icon');
      heart.innerHTML = '❤️';
      if (i < currentRoll) {
        heart.classList.add('broken');
        heart.innerHTML = '💔';
      }
      heartsRow.appendChild(heart);
    }
    
    const remaining = Math.max(0, totalChances - currentRoll + 1);
    chanceText.textContent = `Chances restantes: ${remaining} de ${totalChances}`;

    if (currentRoll > 6) {
      rollButton.classList.add('hidden');
      resetButton.classList.remove('hidden');
    } else {
      rollButton.classList.remove('hidden');
      resetButton.classList.add('hidden');
    }
  }

  updateHeartTracker();

  // Position cube at previous face if game already started, else enable preview rotation
  if (currentRoll === 1) {
    cube.classList.add('preview-active');
  } else {
    cube.classList.remove('preview-active');
    const prevStep = currentRoll - 1;
    const prevFace = stepToFace[prevStep] || 1;
    const angles = faceRotations[prevFace] || { x: -22, y: 45 };
    cube.style.transform = `rotateX(${angles.x}deg) rotateY(${angles.y}deg)`;
  }

  // Dice roll execution
  function rollDice() {
    if (isRolling || currentRoll > 6) return;
    isRolling = true;
    rollButton.disabled = true;

    // Stop preview rotation
    cube.classList.remove('preview-active');
    
    // Force reflow to reset transition state
    void cube.offsetHeight;

    // Define target face based on current step
    const targetFace = stepToFace[currentRoll];
    const angles = faceRotations[targetFace];

    // Add multiple spins for dramatic effect
    const spinFactor = currentRoll * 4;
    const finalX = angles.x + (spinFactor * 360);
    const finalY = angles.y + (spinFactor * 360);

    // Apply rotation
    cube.style.transform = `rotateX(${finalX}deg) rotateY(${finalY}deg)`;

    // Wait for transition to complete (3.5s)
    setTimeout(() => {
      showResultModal(targetFace);
      isRolling = false;
    }, 3650);
  }

  rollButton.addEventListener('click', rollDice);

  // Result Modals Display
  function showResultModal(face) {
    if (face === 1) {
      const tryAgainTexts = {
        1: "Ah, quase! O dado caiu no azar... Mas calma, foi só a primeira tentativa!",
        3: "Não foi dessa vez, meu amor! O dado está te testando. Tente novamente!",
        5: "Eita! Bateu na trave... Só mais uma chance! A próxima tem que ser a da música!"
      };
      document.getElementById('try-again-text').textContent = tryAgainTexts[currentRoll] || "Não foi dessa vez, tente novamente!";
      tryAgainModal.showModal();
    } else if (face === 2) {
      letterModal.showModal();
      startLetterLyrics();
    } else if (face === 3) {
      jantarModal.showModal();
    } else if (face === 4) {
      pixModal.showModal();
    } else if (face === 5) {
      pix200Modal.showModal();
    } else if (face === 6) {
      musicModal.showModal();
      // Auto play love audio once unlocked
      setTimeout(() => {
        playAudio();
      }, 500);
    }
  }

  // Modals Close handlers (Progress state on close)
  function advanceGame() {
    currentRoll++;
    localStorage.setItem('dado_amor_step', currentRoll);
    updateHeartTracker();
    rollButton.disabled = false;
  }

  tryAgainCloseBtn.addEventListener('click', () => {
    tryAgainModal.close();
    advanceGame();
  });

  pixCloseBtn.addEventListener('click', () => {
    pixModal.close();
    advanceGame();
  });

  jantarCloseBtn.addEventListener('click', () => {
    jantarModal.close();
    advanceGame();
  });

  pix200CloseBtn.addEventListener('click', () => {
    pix200Modal.close();
    advanceGame();
  });

  // Letter Modal dismisses and advances the game state when 'Vou ler 💖' is clicked

  letterCloseBtn.addEventListener('click', () => {
    stopLetterLyrics();
    letterModal.close();
    advanceGame();
  });

  musicCloseBtn.addEventListener('click', () => {
    pauseAudio();
    musicModal.close();
    advanceGame();
  });

  // Reset Game
  resetButton.addEventListener('click', () => {
    localStorage.removeItem('dado_amor_step');
    currentRoll = 1;
    cube.classList.add('preview-active');
    cube.style.transform = '';
    updateHeartTracker();
    rollButton.disabled = false;
  });

  // Spotify-style scrolling text for Letter modal
  let letterLyricsTimer;
  let activeLetterLyricIndex = 0;

  function startLetterLyrics() {
    const container = document.getElementById('letter-lyrics-container');
    const wrapper = document.getElementById('lyrics-wrapper');
    const lines = wrapper.querySelectorAll('.lyric-line');
    
    // Reset wrapper transform and lines active status
    wrapper.style.transform = 'translateY(80px)';
    lines.forEach(line => line.classList.remove('active'));
    activeLetterLyricIndex = 0;
    
    clearInterval(letterLyricsTimer);
    
    function updateLetterLyric() {
      lines.forEach(line => line.classList.remove('active'));
      
      if (activeLetterLyricIndex < lines.length) {
        const activeLine = lines[activeLetterLyricIndex];
        activeLine.classList.add('active');
        
        // Center the active line in the container (180px height)
        const containerCenter = 90; 
        const lineCenter = activeLine.offsetTop + activeLine.offsetHeight / 2;
        const translateY = containerCenter - lineCenter;
        
        wrapper.style.transform = `translateY(${translateY}px)`;
        activeLetterLyricIndex++;
      } else {
        // Hold on the last lyric line (prepare personal delivery message)
        const lastLine = lines[lines.length - 1];
        lastLine.classList.add('active');
        clearInterval(letterLyricsTimer);
      }
    }
    
    // Initial run
    updateLetterLyric();
    
    // Run every 3.5 seconds
    letterLyricsTimer = setInterval(updateLetterLyric, 3500);
  }

  function stopLetterLyrics() {
    clearInterval(letterLyricsTimer);
  }

  // ==========================================
  // Spotify-style Music Player Logic
  // ==========================================

  let isPlaying = false;
  let updateTimer;

  function formatTime(seconds) {
    if (isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  }

  function playAudio() {
    loveAudio.play().then(() => {
      isPlaying = true;
      musicModal.classList.add('playing');
      const playIcon = document.getElementById('play-icon');
      playIcon.setAttribute('data-lucide', 'pause');
      lucide.createIcons();
      startSeekUpdate();
    }).catch(err => {
      console.error("Audio playback error (needs interaction):", err);
    });
  }

  function pauseAudio() {
    loveAudio.pause();
    isPlaying = false;
    musicModal.classList.remove('playing');
    const playIcon = document.getElementById('play-icon');
    playIcon.setAttribute('data-lucide', 'play');
    lucide.createIcons();
    clearInterval(updateTimer);
  }

  playPauseBtn.addEventListener('click', () => {
    if (isPlaying) {
      pauseAudio();
    } else {
      playAudio();
    }
  });

  // Loop/Repeat Mode
  loopBtn.addEventListener('click', () => {
    loveAudio.loop = !loveAudio.loop;
    loopBtn.classList.toggle('active', loveAudio.loop);
  });

  // Like Button toggle
  likeBtn.addEventListener('click', () => {
    likeBtn.classList.toggle('liked');
  });

  // Volume slider
  volumeSlider.addEventListener('input', (e) => {
    loveAudio.volume = e.target.value / 100;
  });

  // Progress Seek Slider update
  loveAudio.addEventListener('loadedmetadata', () => {
    totalTimeEl.textContent = formatTime(loveAudio.duration);
    seekSlider.max = Math.floor(loveAudio.duration);
  });

  seekSlider.addEventListener('input', () => {
    loveAudio.currentTime = seekSlider.value;
    currentTimeEl.textContent = formatTime(loveAudio.currentTime);
  });

  function startSeekUpdate() {
    clearInterval(updateTimer);
    updateTimer = setInterval(() => {
      if (!isNaN(loveAudio.currentTime)) {
        seekSlider.value = Math.floor(loveAudio.currentTime);
        currentTimeEl.textContent = formatTime(loveAudio.currentTime);
        
        // Sync total time in case loadedmetadata didn't catch it on initial load
        if (loveAudio.duration) {
          totalTimeEl.textContent = formatTime(loveAudio.duration);
          seekSlider.max = Math.floor(loveAudio.duration);
        }

        // Handle lyrics progression simulation based on current time
        updateLyricsProgress(loveAudio.currentTime);
      }
    }, 500);
  }

  // Lyrics timeline mapping (in seconds)
  const lyricsLines = document.querySelectorAll('.lyrics-line');
  function updateLyricsProgress(time) {
    lyricsLines.forEach(line => line.classList.remove('active'));
    if (time >= 0 && time < 10) {
      lyricsLines[0].classList.add('active');
    } else if (time >= 10 && time < 25) {
      lyricsLines[1].classList.add('active');
    } else if (time >= 25) {
      lyricsLines[2].classList.add('active');
    }
  }

  // Audio ended handler
  loveAudio.addEventListener('ended', () => {
    if (!loveAudio.loop) {
      pauseAudio();
      seekSlider.value = 0;
      currentTimeEl.textContent = '0:00';
    }
  });

  // Mock prev/next button functions with cute logs or feedback
  prevBtn.addEventListener('click', () => {
    loveAudio.currentTime = 0;
    playAudio();
  });

  nextBtn.addEventListener('click', () => {
    loveAudio.currentTime = loveAudio.duration - 5; // skip to end
  });
});
