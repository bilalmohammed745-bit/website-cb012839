(function(){
  var KEY = 'readify_progress';

  function init(){
    var form = document.getElementById('progressForm');

    var totalPagesInput = document.getElementById('totalPages');
    var pagesReadInput = document.getElementById('pagesRead');
    var speedInput = document.getElementById('speed');

    var saveBtn = document.getElementById('saveProgress');
    var loadBtn = document.getElementById('loadProgress');
    var clearBtn = document.getElementById('clearProgress');

    var pctEl = document.getElementById('pctValue');
    var daysEl = document.getElementById('daysValue');
    var dateEl = document.getElementById('dateValue');
    var fillEl = document.getElementById('progressFill');
    var hintEl = document.getElementById('trackerHint');

    function readInputs(){
      return {
        total: Number(totalPagesInput ? totalPagesInput.value : 0),
        read: Number(pagesReadInput ? pagesReadInput.value : 0),
        speed: Number(speedInput ? speedInput.value : 0)
      };
    }

    function validate(v){
      if(!Number.isFinite(v.total) || v.total <= 0) return 'Total pages must be greater than 0.';
      if(!Number.isFinite(v.read) || v.read < 0) return 'Pages read must be 0 or more.';
      if(v.read > v.total) return 'Pages read cannot exceed total pages.';
      if(!Number.isFinite(v.speed) || v.speed <= 0) return 'Daily reading speed must be greater than 0.';
      return '';
    }

    function formatDate(d){
      var yyyy = d.getFullYear();
      var mm = String(d.getMonth() + 1).padStart(2, '0');
      var dd = String(d.getDate()).padStart(2, '0');
      return yyyy + '-' + mm + '-' + dd;
    }

    function animateNumber(el, from, to){
      if(!el) return;
      from = Number(from) || 0;
      to = Number(to) || 0;
      var start = performance.now();
      var dur = 650;

      function tick(now){
        var t = Math.min(1, (now - start) / dur);
        var eased = 1 - Math.pow(1 - t, 3);
        var v = Math.round(from + (to - from) * eased);
        el.textContent = String(v);
        if(t < 1) requestAnimationFrame(tick);
      }

      requestAnimationFrame(tick);
    }

    function calculate(v){
      var percent = Math.round((v.read / v.total) * 100);
      percent = Readify.clamp(percent, 0, 100);

      var remaining = Math.max(0, v.total - v.read);
      var days = remaining === 0 ? 0 : Math.ceil(remaining / v.speed);

      var finish = new Date();
      finish.setDate(finish.getDate() + days);

      return {
        percent: percent,
        daysRemaining: String(days),
        finishDate: formatDate(finish)
      };
    }

    function showResults(result){
      var prev = pctEl ? Number(pctEl.textContent) : 0;
      animateNumber(pctEl, prev, result.percent);

      if(daysEl) daysEl.textContent = result.daysRemaining;
      if(dateEl) dateEl.textContent = result.finishDate;
      if(fillEl) fillEl.style.width = result.percent + '%';
      if(hintEl) hintEl.textContent = 'Calculated from your inputs. Use Save to store this locally.';
    }

    function saveProgress(v){
      Readify.saveJSON(KEY, {
        total: v.total,
        read: v.read,
        speed: v.speed,
        savedAt: new Date().toISOString()
      });
    }

    function loadProgress(){
      return Readify.loadJSON(KEY, null);
    }

    function setInputs(v){
      if(totalPagesInput) totalPagesInput.value = v.total;
      if(pagesReadInput) pagesReadInput.value = v.read;
      if(speedInput) speedInput.value = v.speed;
    }

    var existing = loadProgress();
    if(existing && typeof existing.total === 'number'){
      setInputs(existing);
      showResults(calculate(existing));
    }

    if(form){
      form.addEventListener('submit', function(e){
        e.preventDefault();
        var v = readInputs();
        var err = validate(v);
        if(err){
          Readify.toast(err);
          return;
        }
        showResults(calculate(v));
      });
    }

    if(saveBtn){
      saveBtn.addEventListener('click', function(){
        var v = readInputs();
        var err = validate(v);
        if(err){
          Readify.toast(err);
          return;
        }
        saveProgress(v);
        Readify.toast('Progress saved locally.');
      });
    }

    if(loadBtn){
      loadBtn.addEventListener('click', function(){
        var v = loadProgress();
        if(!v){
          Readify.toast('No saved progress found.');
          return;
        }
        setInputs(v);
        showResults(calculate(v));
        Readify.toast('Loaded saved progress.');
      });
    }

    if(clearBtn){
      clearBtn.addEventListener('click', function(){
        localStorage.removeItem(KEY);
        Readify.toast('Saved progress cleared.');
      });
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
