(function(){
  var books = window.READIFY_BOOKS || [];
  var KEY = 'readify_completed_books';

  var audio = {
    ctx: null,
    nodes: [],
    current: 'off'
  };

  function ensureAudio(){
    if(audio.ctx) return audio.ctx;
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if(!Ctx) return null;
    audio.ctx = new Ctx();
    return audio.ctx;
  }

  function stopSound(){
    for(var i = 0; i < audio.nodes.length; i++){
      var n = audio.nodes[i];
      try{ n.disconnect(); }catch(e){}
      try{ if(n.stop) n.stop(0); }catch(e){}
    }
    audio.nodes = [];
    audio.current = 'off';
  }

  function noiseSource(ctx){
    var bufferSize = ctx.sampleRate * 2;
    var buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    var data = buffer.getChannelData(0);
    for(var i = 0; i < bufferSize; i++){
      data[i] = (Math.random() * 2 - 1);
    }
    var src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    return src;
  }

  function setStatus(statusEl, text){
    if(statusEl) statusEl.textContent = 'Sound: ' + text;
  }

  function startRain(statusEl){
    var ctx = ensureAudio();
    if(!ctx){
      Readify.toast('Your browser does not support audio.');
      return;
    }

    stopSound();

    var src = noiseSource(ctx);

    var hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 700;

    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 4200;

    var gain = ctx.createGain();
    gain.gain.value = 0.18;

    src.connect(hp);
    hp.connect(lp);
    lp.connect(gain);
    gain.connect(ctx.destination);

    src.start();

    audio.nodes.push(src, hp, lp, gain);
    audio.current = 'rain';
    setStatus(statusEl, 'Rain');
  }

  function startFire(statusEl){
    var ctx = ensureAudio();
    if(!ctx){
      Readify.toast('Your browser does not support audio.');
      return;
    }

    stopSound();

    var src = noiseSource(ctx);

    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1400;

    var gain = ctx.createGain();
    gain.gain.value = 0.14;

    src.connect(lp);
    lp.connect(gain);
    gain.connect(ctx.destination);

    src.start();

    var crackleTimer = setInterval(function(){
      if(!audio.ctx) return;
      var t = ctx.currentTime;
      var v = 0.06 + Math.random() * 0.12;
      gain.gain.cancelScheduledValues(t);
      gain.gain.setValueAtTime(0.10, t);
      gain.gain.linearRampToValueAtTime(v, t + 0.02);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.12);
    }, 420 + Math.floor(Math.random() * 200));

    var stopper = {
      disconnect: function(){ clearInterval(crackleTimer); }
    };

    audio.nodes.push(src, lp, gain, stopper);
    audio.current = 'fire';
    setStatus(statusEl, 'Fireplace');
  }

  function startCafe(statusEl){
    var ctx = ensureAudio();
    if(!ctx){
      Readify.toast('Your browser does not support audio.');
      return;
    }

    stopSound();

    var src = noiseSource(ctx);

    var hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 900;

    var gainNoise = ctx.createGain();
    gainNoise.gain.value = 0.06;

    var osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 110;

    var gainOsc = ctx.createGain();
    gainOsc.gain.value = 0.03;

    src.connect(hp);
    hp.connect(gainNoise);
    gainNoise.connect(ctx.destination);

    osc.connect(gainOsc);
    gainOsc.connect(ctx.destination);

    src.start();
    osc.start();

    audio.nodes.push(src, hp, gainNoise, osc, gainOsc);
    audio.current = 'cafe';
    setStatus(statusEl, 'Cafe');
  }

  function loadCompleted(){
    return Readify.loadJSON(KEY, []);
  }

  function saveCompleted(ids){
    Readify.saveJSON(KEY, ids);
  }

  function renderSelect(selectEl){
    if(!selectEl) return;

    selectEl.innerHTML = '';

    var opt0 = document.createElement('option');
    opt0.value = '';
    opt0.textContent = 'Choose a book…';
    selectEl.appendChild(opt0);

    for(var i = 0; i < books.length; i++){
      var b = books[i];
      var opt = document.createElement('option');
      opt.value = b.id;
      opt.textContent = b.title + ' — ' + b.author;
      selectEl.appendChild(opt);
    }
  }

  function createCompletedCard(book){
    var wrap = document.createElement('div');
    wrap.className = 'card';
    wrap.style.gridColumn = 'span 6';
    wrap.style.padding = '14px';
    wrap.style.background = 'rgba(255,255,255,0.04)';

    var t = document.createElement('div');
    t.style.fontWeight = '760';
    t.textContent = book.title;

    var m = document.createElement('div');
    m.className = 'help';
    m.textContent = book.author + ' · ' + book.genre + ' · ' + book.length;

    var actions = document.createElement('div');
    actions.className = 'actions';
    actions.style.marginTop = '10px';

    var rm = document.createElement('button');
    rm.type = 'button';
    rm.className = 'btn btn-danger';
    rm.textContent = 'Remove';
    rm.setAttribute('data-remove-completed', book.id);

    actions.appendChild(rm);
    wrap.appendChild(t);
    wrap.appendChild(m);
    wrap.appendChild(actions);

    return wrap;
  }

  function findBookById(id){
    for(var i = 0; i < books.length; i++){
      if(books[i].id === id) return books[i];
    }
    return null;
  }

  function renderCompleted(listEl){
    if(!listEl) return;

    var ids = loadCompleted();
    listEl.innerHTML = '';

    if(ids.length === 0){
      var empty = document.createElement('div');
      empty.className = 'help';
      empty.style.gridColumn = 'span 12';
      empty.textContent = 'No completed books yet. Mark one when you finish reading.';
      listEl.appendChild(empty);
      return;
    }

    for(var i = 0; i < ids.length; i++){
      var book = findBookById(ids[i]);
      if(book){
        listEl.appendChild(createCompletedCard(book));
      }
    }
  }

  function addCompleted(id){
    var ids = loadCompleted();
    if(ids.indexOf(id) !== -1) return ids;
    ids.unshift(id);
    saveCompleted(ids);
    return ids;
  }

  function removeCompleted(id){
    var ids = loadCompleted();
    var next = [];
    for(var i = 0; i < ids.length; i++){
      if(ids[i] !== id) next.push(ids[i]);
    }
    saveCompleted(next);
    return next;
  }

  function init(){
    var statusEl = document.getElementById('soundStatus');

    var rainBtn = document.getElementById('soundRain');
    var fireBtn = document.getElementById('soundFire');
    var cafeBtn = document.getElementById('soundCafe');
    var offBtn = document.getElementById('soundOff');

    var selectEl = document.getElementById('completedSelect');
    var markBtn = document.getElementById('markCompleted');
    var listEl = document.getElementById('completedList');

    renderSelect(selectEl);
    renderCompleted(listEl);

    if(rainBtn) rainBtn.addEventListener('click', function(){ startRain(statusEl); });
    if(fireBtn) fireBtn.addEventListener('click', function(){ startFire(statusEl); });
    if(cafeBtn) cafeBtn.addEventListener('click', function(){ startCafe(statusEl); });
    if(offBtn) offBtn.addEventListener('click', function(){
      stopSound();
      setStatus(statusEl, 'Off');
    });

    if(markBtn && selectEl){
      markBtn.addEventListener('click', function(){
        var id = (selectEl.value || '').trim();
        if(!id){
          Readify.toast('Please select a book first.');
          return;
        }
        addCompleted(id);
        renderCompleted(listEl);
        Readify.toast('Marked as completed.');
      });
    }

    if(listEl){
      listEl.addEventListener('click', function(e){
        var btn = e.target.closest('[data-remove-completed]');
        if(!btn) return;
        var id = btn.getAttribute('data-remove-completed');
        removeCompleted(id);
        renderCompleted(listEl);
        Readify.toast('Removed from completed list.');
      });
    }

    window.addEventListener('beforeunload', function(){
      stopSound();
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
