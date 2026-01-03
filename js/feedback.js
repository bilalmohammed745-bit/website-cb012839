(function(){
  var KEY = 'readify_feedback';

  function isValidEmail(email){
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function loadFeedback(){
    return Readify.loadJSON(KEY, []);
  }

  function saveFeedback(list){
    Readify.saveJSON(KEY, list);
  }

  function createFeedbackCard(item){
    var wrap = document.createElement('div');
    wrap.className = 'card';
    wrap.style.gridColumn = 'span 12';
    wrap.style.padding = '14px';
    wrap.style.background = 'rgba(255,255,255,0.04)';

    var top = document.createElement('div');
    top.style.display = 'flex';
    top.style.justifyContent = 'space-between';
    top.style.gap = '12px';
    top.style.flexWrap = 'wrap';

    var nameEl = document.createElement('div');
    nameEl.style.fontWeight = '760';
    nameEl.textContent = item.name;

    var meta = document.createElement('div');
    meta.className = 'help';
    meta.textContent = item.email + ' · ' + (item.createdAt || '').slice(0, 10);

    top.appendChild(nameEl);
    top.appendChild(meta);

    var msg = document.createElement('div');
    msg.className = 'help';
    msg.style.marginTop = '10px';
    msg.textContent = item.message;

    wrap.appendChild(top);
    wrap.appendChild(msg);

    return wrap;
  }

  function renderList(hostEl){
    if(!hostEl) return;

    var list = loadFeedback();
    hostEl.innerHTML = '';

    if(list.length === 0){
      var empty = document.createElement('div');
      empty.className = 'help';
      empty.style.gridColumn = 'span 12';
      empty.textContent = 'No saved feedback yet.';
      hostEl.appendChild(empty);
      return;
    }

    for(var i = list.length - 1; i >= 0; i--){
      hostEl.appendChild(createFeedbackCard(list[i]));
    }
  }

  function showConfirm(confirmBox){
    if(!confirmBox) return;
    confirmBox.style.display = 'block';
    confirmBox.classList.remove('fade');
    void confirmBox.offsetWidth;
    confirmBox.classList.add('fade');
  }

  function hideConfirm(confirmBox){
    if(!confirmBox) return;
    confirmBox.style.display = 'none';
  }

  function init(){
    var form = document.getElementById('feedbackForm');
    var nameInput = document.getElementById('fbName');
    var emailInput = document.getElementById('fbEmail');
    var messageInput = document.getElementById('fbMessage');
    var clearBtn = document.getElementById('clearFeedback');

    var confirmBox = document.getElementById('confirmBox');
    var listHost = document.getElementById('feedbackList');

    renderList(listHost);
    initAccordion();

    if(form){
      form.addEventListener('submit', function(e){
        e.preventDefault();
        hideConfirm(confirmBox);

        var name = (nameInput && nameInput.value ? nameInput.value : '').trim();
        var email = (emailInput && emailInput.value ? emailInput.value : '').trim();
        var message = (messageInput && messageInput.value ? messageInput.value : '').trim();

        if(name.length < 2){
          Readify.toast('Name must be at least 2 characters.');
          if(nameInput) nameInput.focus();
          return;
        }

        if(!isValidEmail(email)){
          Readify.toast('Please enter a valid email.');
          if(emailInput) emailInput.focus();
          return;
        }

        if(message.length < 10){
          Readify.toast('Message must be at least 10 characters.');
          if(messageInput) messageInput.focus();
          return;
        }

        var list = loadFeedback();
        list.push({
          name: name,
          email: email,
          message: message,
          createdAt: new Date().toISOString()
        });
        saveFeedback(list);

        form.reset();
        showConfirm(confirmBox);
        renderList(listHost);
        Readify.toast('Feedback saved locally.');
      });
    }

    if(clearBtn){
      clearBtn.addEventListener('click', function(){
        localStorage.removeItem(KEY);
        renderList(listHost);
        hideConfirm(confirmBox);
        Readify.toast('Saved feedback cleared.');
      });
    }
  }

  function initAccordion(){
    var root = document.getElementById('faq');
    if(!root) return;

    root.addEventListener('click', function(e){
      var btn = e.target.closest('.acc-btn');
      if(!btn) return;

      var item = btn.closest('.acc-item');
      var panel = item ? item.querySelector('.acc-panel') : null;
      if(!panel) return;

      var expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
      panel.hidden = expanded;

      var sign = btn.querySelector('span');
      if(sign) sign.textContent = expanded ? '+' : '–';
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
