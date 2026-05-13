/* Games page interactivity */
(function(){
  // Memory match game
  const grid = document.getElementById('mem-grid');
  if(grid){
    const symbols = ['🚀','🌕','🛰️','👨‍🚀','⭐','🪐','☄️','🌌'];
    let deck = [...symbols, ...symbols].sort(()=>Math.random()-.5);
    let first=null, lock=false, matches=0;
    const score = document.getElementById('mem-score');
    
    deck.forEach(sym=>{
      const t = document.createElement('div');
      t.className='mem-tile';
      t.innerHTML = `<span class="face">${sym}</span>`;
      t.dataset.sym = sym;
      t.addEventListener('click',()=>{
        if(lock || t.classList.contains('matched') || t.classList.contains('flipped')) return;
        t.classList.add('flipped');
        if(!first){ first = t; return; }
        if(first.dataset.sym === t.dataset.sym){
          first.classList.add('matched'); t.classList.add('matched');
          first=null; matches++;
          if(score) score.textContent = matches+' / 8';
          if(matches === 8) {
            setTimeout(()=> showNotification('🎊 Cosmic Memory Match Complete! Pairs: 8/8'), 300);
          }
        }else{
          lock=true;
          setTimeout(()=>{ first.classList.remove('flipped'); t.classList.remove('flipped'); first=null; lock=false; },700);
        }
      });
      grid.appendChild(t);
    });
  }

  // Breathing instruction with phases
  const breath = document.querySelector('.breath-circle');
  if(breath){
    let phase=0; 
    const phases=[
      {text:'INHALE', duration:4000},
      {text:'HOLD', duration:4000},
      {text:'EXHALE', duration:4000},
      {text:'HOLD', duration:4000}
    ];
    
    function breathePhase(){
      const current = phases[phase];
      breath.textContent = current.text;
      breath.style.transition = `all ${current.duration-300}ms linear`;
      
      if(phase % 2 === 0) breath.style.transform = 'scale(1.1)';
      else breath.style.transform = 'scale(0.7)';
      
      phase = (phase+1)%4;
      setTimeout(breathePhase, current.duration);
    }
    breathePhase();
  }

  // Quick mood log with storage
  document.querySelectorAll('[data-mood]').forEach(b=>{
    b.addEventListener('click',()=>{
      document.querySelectorAll('[data-mood]').forEach(x=>x.classList.remove('active'));
      b.classList.add('active');
      const mood = b.dataset.mood;
      localStorage.setItem('current_mood', mood);
      localStorage.setItem('mood_timestamp', new Date().toISOString());
      
      const out = document.getElementById('mood-out');
      if(out) {
        out.textContent = 'Logged: '+mood+' ✓';
        out.style.color = 'var(--green)';
      }
    });
  });

  // Game card button handlers - link to space games
  const gameLinks = {
    'Zero-G Meditation': 'space games/blue_box/index.html',
    'Solar Soundscape': 'space games/solar_soundscape/index.html',
    'Mission Journal': 'space games/mission_journal/index.html',
    'Orbit Puzzle': 'space games/cube/index.html',
    'Star Tracker': 'space games/Chess-Game/index.html',
    'Pac-Man': 'space games/Pac-Man-Game/index.html',
    'Doodle Jump': 'space games/Doodle-Jump-Game/index.html',
    'Crossy Road': 'space games/Crossy-Road-Game/index.html',
    'Tower Blocks': 'space games/Tower-Blocks/index.html',
    'Rabbit Run': 'space games/rabbit_run/index.html',
    'Table Tennis': 'space games/table_tanis/index.html'
  };

  // Handle game card buttons
  document.querySelectorAll('.game-card button').forEach(btn=>{
    const card = btn.closest('.game-card');
    const title = card.querySelector('h4')?.textContent.trim() || '';
    
    if (title === 'CONNECT WITH LOVED ONES') return; // Skip this section as requested
    
    btn.addEventListener('click', function(e) {
      e.preventDefault();
      // Use title in uppercase or titlecase for lookup since HTML has uppercase
      const normalizedTitle = title.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
      let link = gameLinks[normalizedTitle] || gameLinks[title] || '#';
      
      // Some titles might have hyphens
      if (title === 'ZERO-G MEDITATION') link = gameLinks['Zero-G Meditation'];
      
      if(link && link !== '#'){
        window.location.href = link;
      } else {
        showNotification(`${title} - Feature available soon!`);
      }
    });
  });

  // Games page - link games to space games folder
  const gameGrid = document.querySelector('.game-grid');
  if(gameGrid){
    const games = [
      {title:'PAC-MAN', tag:'CLASSIC', desc:'Navigate mazes collecting pellets while avoiding phantoms. Arcade reflex trainer.', path:'space games/Pac-Man-Game/index.html', emoji:'👻'},
      {title:'DOODLE JUMP', tag:'CASUAL', desc:'Guide the doodle upward while dodging enemies. Momentum and timing puzzle.', path:'space games/Doodle-Jump-Game/index.html', emoji:'📈'},
      {title:'CROSSY ROAD', tag:'ADVENTURE', desc:'Navigate endless procedural terrain. Explore, collect, survive.', path:'space games/Crossy-Road-Game/index.html', emoji:'🛣️'},
      {title:'TOWER BLOCKS', tag:'PUZZLE', desc:'Stack blocks to build the tallest tower. Precision and balance challenge.', path:'space games/Tower-Blocks/index.html', emoji:'🏗️'},
      {title:'CHESS CHALLENGE', tag:'STRATEGY', desc:'Classic chess against AI. Master tactics and endgame patterns.', path:'space games/Chess-Game/index.html', emoji:'♟️'},
      {title:'3D CUBE', tag:'VISUAL', desc:'Rotate and interact with 3D cubes. Spatial reasoning workout.', path:'space games/cube/index.html', emoji:'🎲'},
      {title:'RABBIT RUN', tag:'ARCADE', desc:'Guide the rabbit through obstacles. Reflexes and timing.', path:'space games/rabbit_run/index.html', emoji:'🐰'},
      {title:'TABLE TENNIS', tag:'SPORTS', desc:'Classic paddle game. Speed and accuracy challenge.', path:'space games/table_tanis/index.html', emoji:'🏓'},
      {title:'CAR DRIVING', tag:'SIMULATION', desc:'Drive and navigate terrain. Vehicle control mastery.', path:'space games/car_dtiving/index.html', emoji:'🚗'}
    ];
    
    games.forEach(game=>{
      const card = document.createElement('div');
      card.className = 'game-preview';
      card.style.cursor = 'pointer';
      card.innerHTML = `
        <div class="placeholder-img">${game.emoji}</div>
        <div class="overlay"></div>
        <div class="content">
          <div class="tag">${game.tag}</div>
          <h3>${game.title}</h3>
          <p>${game.desc}</p>
        </div>
      `;
      card.addEventListener('click', ()=> window.location.href = game.path);
      gameGrid.appendChild(card);
    });
  }

  // Memories page - interactive memory cards
  const memGrid = document.querySelector('.memory-grid');
  if(memGrid){
    const memories = [
      {emoji:'👨‍👩‍👧‍👦', title:'FAMILY & FRINDS', desc:'Cherish moments with loved ones. Share stories and laughter across the void.'},
      {emoji:'💕', title:'VIDEO MESSAGES', desc:'Record voice & video messages. Sync when connection resumes.'},
      {emoji:'📝', title:'JOURNAL ENTRIES', desc:'Daily reflections and thoughts. Private encrypted storage.'},
      {emoji:'🎵', title:'MUSIC', desc:'Personal soundtrack. Memories tied to melodies.'},
      {emoji:'📅', title:'TIMELINES', desc:'Interactive timeline of important moments and milestones.'},
      {emoji:'🗺️', title:'LOCATION MEMORIES', desc:'Map pins of meaningful places. Stories from Earth.'},
      {emoji:'🎬', title:'MISSION HIGHLIGHTS', desc:'Curated clips and photos from this mission.'},
      {emoji:'💌', title:'LETTERS', desc:'Messages from friends and family. Read anytime.'}
    ];
    
    const familyPhotos = [
      '0001_1_a-vibrant-photograph-of-four-indian-men-__yKsm17PUTmELciAXyWWLw_PKYzu_NeTcOTMP8H6DN1xg_cover.jpeg',
      '0001_2_a-vibrant-photograph-of-a-group-of-four-_Coscy5JhU2Ge6Aw2FgoLpQ_PKYzu_NeTcOTMP8H6DN1xg.jpeg',
      '0001_3_a-vibrant-photograph-of-a-group-of-four-_jjQpO9OBXPCW9tSlfv4-5Q_PKYzu_NeTcOTMP8H6DN1xg.jpeg',
      '0001_4_a-vibrant-photograph-of-a-group-of-four-_2fMQeYqTXjSQA95xwBrh2g_PKYzu_NeTcOTMP8H6DN1xg.jpeg',
      '0002_1_a-warm-candid-photograph-of-a-young-indi_vIm-pTr8W2W2aR38bsCDhg_QAG0899rTr64j0d8UxfIVQ_cover.jpeg',
      '0002_3_a-warm-candid-photograph-of-a-young-indi_nELZu12jVmWMBLxBvvz6MA_QAG0899rTr64j0d8UxfIVQ.jpeg',
      'a-candid-photograph-of-a-24-year-old-ind_DTQ7qKvoX4uVEcwOsNCoJw_wRMAiVGfQBqhQSIULHrVZg.jpeg',
      'a-heartwarming-photograph-of-two-indian-_zc8QMf18VImoOBH69ZGrPQ_VfnpqiCdQf-15sTM-biMZQ.jpeg',
      'a-photograph-of-a-24-year-old-indian-man_qTXT5GgXW1G4KgkIlZO1Tg_wRMAiVGfQBqhQSIULHrVZg_cover.jpeg',
      'a-warm-candid-photograph-of-two-indian-s_RTwJzsUeXrWDZcmEAkybhA_VfnpqiCdQf-15sTM-biMZQ_cover.jpeg',
      'a-warm-family-photograph-capturing-an-in_X-bJsPBIWJ67hibqimAZEQ_1wFf2cD8SgK1Ep4i9RoA1w_cover_sd.jpeg',
      'a-warm-family-portrait-showing-an-indian_kaWAKXT9UjmRZUl51PsNmQ_1wFf2cD8SgK1Ep4i9RoA1w_sd (1).jpeg',
      'a-warm-family-portrait-showing-an-indian_kaWAKXT9UjmRZUl51PsNmQ_1wFf2cD8SgK1Ep4i9RoA1w_sd.jpeg',
      'a-warm-photograph-of-an-indian-family-en_Pz3avJh4XRqaaRDjfdnMEg_1wFf2cD8SgK1Ep4i9RoA1w_sd.jpeg'
    ];

    const letters = [
      'family letter (1).png',
      'family letter (2).png',
      'friend letter.png',
      'girlfriend letter.png'
    ];

    const missionHighlights = [
      'ChatGPT Image May 13, 2026, 02_15_43 PM.png',
      'ChatGPT Image May 13, 2026, 02_19_02 PM.png'
    ];

    const videoMessages = [
      { name: 'Family Greeting', file: 'Mother_loving_son_and_family_202605131514.mp4' },
      { name: 'Home Update', file: 'WhatsApp Video 2026-05-13 at 3.13.20 PM.mp4' }
    ];

    const photoModal = document.getElementById('photo-modal');
    const photoGallery = document.getElementById('photo-gallery');
    const closeModal = document.getElementById('close-modal');

    const lettersModal = document.getElementById('letters-modal');
    const lettersGallery = document.getElementById('letters-gallery');
    const closeLettersModal = document.getElementById('close-letters-modal');

    const highlightsModal = document.getElementById('highlights-modal');
    const highlightsGallery = document.getElementById('highlights-gallery');
    const closeHighlightsModal = document.getElementById('close-highlights-modal');

    const videosModal = document.getElementById('videos-modal');
    const videosGallery = document.getElementById('videos-gallery');
    const closeVideosModal = document.getElementById('close-videos-modal');

    if (photoModal && photoGallery && closeModal) {
      closeModal.addEventListener('click', () => {
        photoModal.classList.remove('active');
      });

      // Close on escape
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && photoModal.classList.contains('active')) {
          photoModal.classList.remove('active');
        }
      });
    }

    if (lettersModal && lettersGallery && closeLettersModal) {
      closeLettersModal.addEventListener('click', () => {
        lettersModal.classList.remove('active');
      });

      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lettersModal.classList.contains('active')) {
          lettersModal.classList.remove('active');
        }
      });
    }

    if (highlightsModal && highlightsGallery && closeHighlightsModal) {
      closeHighlightsModal.addEventListener('click', () => {
        highlightsModal.classList.remove('active');
      });

      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && highlightsModal.classList.contains('active')) {
          highlightsModal.classList.remove('active');
        }
      });
    }

    if (videosModal && videosGallery && closeVideosModal) {
      closeVideosModal.addEventListener('click', () => {
        videosModal.classList.remove('active');
        // Stop all videos when closing
        videosGallery.querySelectorAll('video').forEach(v => v.pause());
      });

      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && videosModal.classList.contains('active')) {
          videosModal.classList.remove('active');
          videosGallery.querySelectorAll('video').forEach(v => v.pause());
        }
      });
    }

    const musicTracks = [
      { name: 'Baawe samay', file: 'Baawe samay.mp4' },
      { name: 'emiway wandee', file: 'emiway wandee.mp4' },
      { name: 'guess emiway', file: 'guess emiway.mp4' },
      { name: 'hola amigo kr$na', file: 'hola amigo kr$na.mp4' },
      { name: 'knock knock kr$ns', file: 'knock knock kr$ns.mp4' },
      { name: 'kr$na', file: 'kr$na.mp4' },
      { name: 'lil bunty kr$na', file: 'lil bunty kr$na.mp4' },
      { name: 'prathna kr$na', file: 'prathna kr$na.mp4' },
      { name: 'raftaar BMM', file: 'raftaar BMM.mp4' },
      { name: 'raftaar rap pra', file: 'raftaar rap pra.mp4' },
      { name: 'raftaar rap prat', file: 'raftaar rap prat.mp4' },
      { name: 'raftaar', file: 'raftaar.mp4' },
      { name: 'TRAP PRAA (Explicit Warning) - RAFTAAR x PRABH DEEP', file: 'vidssave.com RAFTAAR x PRABH DEEP - TRAP PRAA (Explicit Warning) _ PRAA _ Official Video 48KBPS.mp4' },
      { name: 'woh raat kr$na', file: 'woh raat kr$na.mp4' }
    ];

    const musicModal = document.getElementById('music-modal');
    const musicList = document.getElementById('music-list');
    const closeMusicModal = document.getElementById('close-music-modal');
    const audio = new Audio();
    let currentTrackIndex = -1;

    function formatTime(s) {
      const m = Math.floor(s / 60);
      const sec = Math.floor(s % 60);
      return `${m}:${sec < 10 ? '0' : ''}${sec}`;
    }

    if (musicModal && musicList && closeMusicModal) {
      const playPauseBtn = document.getElementById('play-pause-btn');
      const prevBtn = document.getElementById('prev-track');
      const nextBtn = document.getElementById('next-track');
      const seekBar = document.getElementById('seek-bar');
      const seekFill = document.getElementById('seek-fill');
      const nowPlaying = document.getElementById('now-playing');
      const currTimeTxt = document.getElementById('curr-time');
      const totalTimeTxt = document.getElementById('total-time');

      closeMusicModal.addEventListener('click', () => {
        musicModal.classList.remove('active');
        audio.pause();
      });

      function playTrack(index) {
        if (index < 0 || index >= musicTracks.length) return;
        currentTrackIndex = index;
        const track = musicTracks[index];
        audio.src = `assets/music/${track.file}`;
        audio.play();
        nowPlaying.textContent = `NOW PLAYING: ${track.name}`;
        playPauseBtn.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>';
        
        // Update list active state
        document.querySelectorAll('.music-item').forEach((el, i) => {
          el.classList.toggle('active', i === index);
        });
      }

      playPauseBtn.addEventListener('click', () => {
        if (audio.paused) {
          if (currentTrackIndex === -1) playTrack(0);
          else audio.play();
          playPauseBtn.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>';
        } else {
          audio.pause();
          playPauseBtn.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
        }
      });

      prevBtn.addEventListener('click', () => playTrack((currentTrackIndex - 1 + musicTracks.length) % musicTracks.length));
      nextBtn.addEventListener('click', () => playTrack((currentTrackIndex + 1) % musicTracks.length));

      audio.addEventListener('timeupdate', () => {
        const pct = (audio.currentTime / audio.duration) * 100;
        seekFill.style.width = `${pct}%`;
        currTimeTxt.textContent = formatTime(audio.currentTime);
        if (audio.duration) totalTimeTxt.textContent = formatTime(audio.duration);
      });

      seekBar.addEventListener('click', (e) => {
        const rect = seekBar.getBoundingClientRect();
        const pct = (e.clientX - rect.left) / rect.width;
        audio.currentTime = pct * audio.duration;
      });

      audio.addEventListener('ended', () => playTrack((currentTrackIndex + 1) % musicTracks.length));

      // Inject tracks
      musicTracks.forEach((track, i) => {
        const item = document.createElement('div');
        item.className = 'music-item';
        item.innerHTML = `
          <div class="music-info">
            <div class="music-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg></div>
            <div>
              <div class="music-name">${track.name}</div>
              <div class="music-meta">ARCHIVE_TRACK_${String(i+1).padStart(3, '0')}</div>
            </div>
          </div>
          <div class="text-xs text-muted">SECURE_LINK</div>
        `;
        item.addEventListener('click', () => playTrack(i));
        musicList.appendChild(item);
      });
    }

    memories.forEach(mem=>{
      const card = document.createElement('div');
      card.className = 'memory-card';
      card.innerHTML = `
        <div style="font-size:48px; margin-bottom:16px">${mem.emoji}</div>
        <div class="memory-title">${mem.title}</div>
        <div class="memory-desc">${mem.desc}</div>
      `;
      card.addEventListener('click', ()=>{
        if (mem.title === 'FAMILY & FRINDS' && photoModal && photoGallery) {
          photoGallery.innerHTML = '';
          familyPhotos.forEach(photo => {
            const item = document.createElement('div');
            item.className = 'photo-item';
            item.innerHTML = `
              <img src="assets/family_photos/${photo}" alt="Family Memory" loading="lazy">
              <div class="text-xs text-dim p-2" style="font-size:10px; word-break:break-all; border-top:1px solid var(--border)">${photo}</div>
            `;
            photoGallery.appendChild(item);
          });
          photoModal.classList.add('active');
        } else if (mem.title === 'VIDEO MESSAGES' && videosModal && videosGallery) {
          videosGallery.innerHTML = '';
          videoMessages.forEach(video => {
            const item = document.createElement('div');
            item.className = 'video-item';
            item.innerHTML = `
              <video src="assets/videos/${video.file}" controls></video>
              <div class="text-xs text-dim p-2" style="font-size:10px; border-top:1px solid var(--border)">
                <div class="text-cyan mb-1">${video.name}</div>
                <div>${video.file}</div>
              </div>
            `;
            videosGallery.appendChild(item);
          });
          videosModal.classList.add('active');
        } else if (mem.title === 'MUSIC' && musicModal) {
          musicModal.classList.add('active');
        } else if (mem.title === 'LETTERS' && lettersModal && lettersGallery) {
          lettersGallery.innerHTML = '';
          letters.forEach(letter => {
            const item = document.createElement('div');
            item.className = 'photo-item';
            item.innerHTML = `
              <img src="assets/letters/${letter}" alt="Personal Letter" loading="lazy">
              <div class="text-xs text-dim p-2" style="font-size:10px; word-break:break-all; border-top:1px solid var(--border)">${letter}</div>
            `;
            lettersGallery.appendChild(item);
          });
          lettersModal.classList.add('active');
        } else if (mem.title === 'MISSION HIGHLIGHTS' && highlightsModal && highlightsGallery) {
          highlightsGallery.innerHTML = '';
          missionHighlights.forEach(photo => {
            const item = document.createElement('div');
            item.className = 'photo-item';
            item.innerHTML = `
              <img src="assets/highlights/${photo}" alt="Mission Highlight" loading="lazy">
              <div class="text-xs text-dim p-2" style="font-size:10px; word-break:break-all; border-top:1px solid var(--border)">${photo}</div>
            `;
            highlightsGallery.appendChild(item);
          });
          highlightsModal.classList.add('active');
        } else {
          showNotification(`${mem.title} - Opening...`);
        }
      });
      memGrid.appendChild(card);
    });
  }

  // Global showNotification if not defined in app.js
  if(!window.showNotification){
    window.showNotification = function(msg, duration=3000){
      let notif = document.getElementById('notification');
      if(!notif){
        notif = document.createElement('div');
        notif.id = 'notification';
        notif.style.cssText = `
          position:fixed; top:24px; right:24px; 
          background:rgba(11,15,26,.95); 
          border:1px solid rgba(34,211,238,.3);
          color:#e2e8f0; 
          padding:16px 24px; 
          border-radius:12px;
          z-index:9999;
          font-size:13px;
          letter-spacing:1px;
          backdrop-filter:blur(10px);
          animation:slideIn 0.3s ease-out;
        `;
        const style = document.createElement('style');
        style.textContent = `
          @keyframes slideIn {
            from { transform:translateX(400px); opacity:0; }
            to { transform:translateX(0); opacity:1; }
          }
        `;
        document.head.appendChild(style);
        document.body.appendChild(notif);
      }
      notif.textContent = msg;
      notif.style.display = 'block';
      clearTimeout(notif.timeout);
      notif.timeout = setTimeout(()=>{ notif.style.display = 'none'; }, duration);
    };
  }
})();
