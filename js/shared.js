(function(){
  function qs(sel, root){
    return (root || document).querySelector(sel);
  }

  function qsa(sel, root){
    return Array.from((root || document).querySelectorAll(sel));
  }

  function clamp(n, min, max){
    return Math.min(max, Math.max(min, n));
  }

  function safeParseJSON(value, fallback){
    try{
      var parsed = JSON.parse(value);
      return parsed == null ? fallback : parsed;
    }catch(e){
      return fallback;
    }
  }

  function loadJSON(key, fallback){
    return safeParseJSON(localStorage.getItem(key), fallback);
  }

  function saveJSON(key, value){
    localStorage.setItem(key, JSON.stringify(value));
  }

  function toast(message){
    var el = qs('#toast');
    if(!el) return;
    el.textContent = message;
    el.setAttribute('aria-hidden','false');
    window.clearTimeout(toast._t);
    toast._t = window.setTimeout(function(){
      el.setAttribute('aria-hidden','true');
    }, 2600);
  }

  function dayOfYear(d){
    var start = new Date(d.getFullYear(), 0, 0);
    var diff = d - start;
    var oneDay = 1000 * 60 * 60 * 24;
    return Math.floor(diff / oneDay);
  }

  function getAuthorOfTheDay(){
    var authors = window.READIFY_AUTHORS || [];
    if(!authors.length) return null;
    var today = new Date();
    var idx = dayOfYear(today) % authors.length;
    return authors[idx];
  }

  function markCurrentNav(){
    var path = (location.pathname || '').split('/').pop();
    if(!path) path = 'index.html';
    qsa('.nav-links a').forEach(function(a){
      var href = a.getAttribute('href');
      if(href === path){
        a.setAttribute('aria-current','page');
      }else{
        a.removeAttribute('aria-current');
      }
    });
  }

  function initNav(){
    var btn = qs('[data-nav-toggle]');
    var header = qs('.header');
    if(!btn || !header) return;

    btn.addEventListener('click', function(){
      var open = header.classList.toggle('nav-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    document.addEventListener('click', function(e){
      if(!header.classList.contains('nav-open')) return;
      var within = header.contains(e.target);
      if(!within){
        header.classList.remove('nav-open');
        btn.setAttribute('aria-expanded','false');
      }
    });

    document.addEventListener('keydown', function(e){
      if(e.key === 'Escape' && header.classList.contains('nav-open')){
        header.classList.remove('nav-open');
        btn.setAttribute('aria-expanded','false');
      }
    });
  }

  function initRevealOnScroll(){
    var targets = qsa('.reveal');
    if(!targets.length) return;

    if(!('IntersectionObserver' in window)){
      targets.forEach(function(t){ t.classList.add('is-visible'); });
      return;
    }

    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    targets.forEach(function(t){ io.observe(t); });
  }

  function initNewsletter(){
    var form = qs('[data-newsletter-form]');
    if(!form) return;

    var input = qs('input[type="email"]', form);
    var key = 'readify_newsletter_email';

    var saved = localStorage.getItem(key);
    if(saved && input){
      input.value = saved;
    }

    form.addEventListener('submit', function(e){
      e.preventDefault();
      if(!input) return;
      var email = (input.value || '').trim();
      var ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if(!ok){
        toast('Please enter a valid email address.');
        input.focus();
        return;
      }
      localStorage.setItem(key, email);
      toast('Subscribed. We saved your email locally.');
      form.reset();
    });
  }

  function registerServiceWorker(){
    if(!('serviceWorker' in navigator)) return;
    window.addEventListener('load', function(){
      navigator.serviceWorker.register('service-worker.js').catch(function(){
      });
    });
  }

  window.Readify = {
    qs: qs,
    qsa: qsa,
    clamp: clamp,
    loadJSON: loadJSON,
    saveJSON: saveJSON,
    toast: toast,
    getAuthorOfTheDay: getAuthorOfTheDay
  };

  document.addEventListener('DOMContentLoaded', function(){
    initNav();
    markCurrentNav();
    initRevealOnScroll();
    initNewsletter();
    registerServiceWorker();
  });
})();
