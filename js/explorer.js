(function(){
  var books = window.READIFY_BOOKS || [];

  function getUniqueGenres(){
    var genres = [];
    for(var i = 0; i < books.length; i++){
      var g = books[i].genre;
      if(!g) continue;
      if(genres.indexOf(g) === -1){
        genres.push(g);
      }
    }
    genres.sort();
    return genres;
  }

  function renderGenreOptions(genreSelect){
    if(!genreSelect) return;

    genreSelect.innerHTML = '';

    var any = document.createElement('option');
    any.value = '';
    any.textContent = 'Any';
    genreSelect.appendChild(any);

    var genres = getUniqueGenres();
    for(var i = 0; i < genres.length; i++){
      var opt = document.createElement('option');
      opt.value = genres[i];
      opt.textContent = genres[i];
      genreSelect.appendChild(opt);
    }
  }

  function createBookCard(book){
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'book-card';
    btn.setAttribute('data-book-id', book.id);
    btn.setAttribute('aria-label', 'Open details for ' + book.title);

    var cover = document.createElement('div');
    cover.className = 'book-cover';
    
    // Create image element
    var img = document.createElement('img');
    img.alt = 'Cover of ' + book.title;
    img.loading = 'lazy';
    img.style.width = '100%';
    img.style.height = '100%';
    img.style.objectFit = 'cover';
    
    // Set up error handling for the image
    img.onerror = function() {
      // If image fails to load, use the first letter of the title as a fallback
      this.style.display = 'none';
      var fallback = document.createElement('div');
      fallback.className = 'book-cover-fallback';
      fallback.textContent = book.title.charAt(0).toUpperCase();
      this.parentNode.appendChild(fallback);
    };
    
    // Set the image source last to trigger loading
    if (book.image) {
      img.src = book.image;
    } else {
      // If no image URL is provided, trigger the error handler
      img.onerror();
      return cover;
    }
    
    cover.appendChild(img);

    var info = document.createElement('div');
    info.className = 'book-info';

    var title = document.createElement('p');
    title.className = 'book-title';
    title.textContent = book.title;

    var meta = document.createElement('p');
    meta.className = 'book-meta';
    meta.textContent = book.author + ' · ' + book.genre + ' · ' + book.length;

    info.appendChild(title);
    info.appendChild(meta);

    btn.appendChild(cover);
    btn.appendChild(info);

    return btn;
  }

  function renderBooks(list, gridEl, resultsMetaEl){
    if(!gridEl) return;

    gridEl.innerHTML = '';
    for(var i = 0; i < list.length; i++){
      gridEl.appendChild(createBookCard(list[i]));
    }

    if(resultsMetaEl){
      resultsMetaEl.textContent = list.length + ' book' + (list.length === 1 ? '' : 's') + ' shown.';
    }
  }

  function getBookById(id){
    for(var i = 0; i < books.length; i++){
      if(books[i].id === id) return books[i];
    }
    return null;
  }

  function fillSimpleList(listEl, items){
    if(!listEl) return;

    listEl.innerHTML = '';

    if(!items || items.length === 0){
      var li = document.createElement('li');
      li.textContent = 'None';
      listEl.appendChild(li);
      return;
    }

    for(var i = 0; i < items.length; i++){
      var li2 = document.createElement('li');
      li2.textContent = items[i];
      listEl.appendChild(li2);
    }
  }

  function openModal(modalEls, book){
    if(!modalEls || !modalEls.modal) return;

    modalEls.title.textContent = book.title;
    modalEls.meta.textContent = book.author + ' · ' + book.genre + ' · ' + book.length + ' · ' + book.pages + ' pages';
    modalEls.synopsis.textContent = book.synopsis;

    fillSimpleList(modalEls.prequels, book.prequels);
    fillSimpleList(modalEls.sequels, book.sequels);

    modalEls.ratings.innerHTML = '';
    var ratings = book.ratings || [];
    for(var i = 0; i < ratings.length; i++){
      var r = ratings[i];
      var tr = document.createElement('tr');
      var td1 = document.createElement('td');
      var td2 = document.createElement('td');
      var td3 = document.createElement('td');
      td1.textContent = r.source;
      td2.textContent = r.rating;
      td3.textContent = r.note;
      tr.appendChild(td1);
      tr.appendChild(td2);
      tr.appendChild(td3);
      modalEls.ratings.appendChild(tr);
    }

    modalEls.modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    if(modalEls.closeBtn) modalEls.closeBtn.focus();
  }

  function closeModal(modal){
    if(!modal) return;
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function applyFilters(ui){
    var query = (ui.searchInput && ui.searchInput.value ? ui.searchInput.value : '').trim().toLowerCase();
    var genre = ui.genreFilter ? ui.genreFilter.value : '';
    var length = ui.lengthFilter ? ui.lengthFilter.value : '';

    var filtered = [];

    for(var i = 0; i < books.length; i++){
      var book = books[i];

      if(genre && book.genre !== genre) continue;
      if(length && book.length !== length) continue;

      if(query){
        var t = (book.title || '').toLowerCase();
        var a = (book.author || '').toLowerCase();
        var g = (book.genre || '').toLowerCase();
        if(t.indexOf(query) === -1 && a.indexOf(query) === -1 && g.indexOf(query) === -1){
          continue;
        }
      }

      filtered.push(book);
    }

    renderBooks(filtered, ui.grid, ui.resultsMeta);
  }

  function init(){
    var ui = {
      searchInput: document.getElementById('searchInput'),
      genreFilter: document.getElementById('genreFilter'),
      lengthFilter: document.getElementById('lengthFilter'),
      clearBtn: document.getElementById('clearFilters'),
      grid: document.getElementById('bookGrid'),
      resultsMeta: document.getElementById('resultsMeta')
    };

    var modalEls = {
      modal: document.getElementById('bookModal'),
      closeBtn: document.getElementById('closeModal'),
      title: document.getElementById('modalTitle'),
      meta: document.getElementById('modalMeta'),
      synopsis: document.getElementById('modalSynopsis'),
      prequels: document.getElementById('modalPrequels'),
      sequels: document.getElementById('modalSequels'),
      ratings: document.getElementById('modalRatings')
    };

    renderGenreOptions(ui.genreFilter);
    applyFilters(ui);

    if(ui.searchInput){
      ui.searchInput.addEventListener('input', function(){
        applyFilters(ui);
      });
    }

    if(ui.genreFilter){
      ui.genreFilter.addEventListener('change', function(){
        applyFilters(ui);
      });
    }

    if(ui.lengthFilter){
      ui.lengthFilter.addEventListener('change', function(){
        applyFilters(ui);
      });
    }

    if(ui.clearBtn){
      ui.clearBtn.addEventListener('click', function(){
        if(ui.searchInput) ui.searchInput.value = '';
        if(ui.genreFilter) ui.genreFilter.value = '';
        if(ui.lengthFilter) ui.lengthFilter.value = '';
        applyFilters(ui);
      });
    }

    if(ui.grid){
      ui.grid.addEventListener('click', function(e){
        var btn = e.target.closest('[data-book-id]');
        if(!btn) return;

        var id = btn.getAttribute('data-book-id');
        var book = getBookById(id);
        if(!book) return;

        openModal(modalEls, book);
      });
    }

    if(modalEls.closeBtn){
      modalEls.closeBtn.addEventListener('click', function(){
        closeModal(modalEls.modal);
      });
    }

    if(modalEls.modal){
      modalEls.modal.addEventListener('click', function(e){
        if(e.target === modalEls.modal){
          closeModal(modalEls.modal);
        }
      });
    }

    document.addEventListener('keydown', function(e){
      if(!modalEls.modal) return;
      if(modalEls.modal.getAttribute('aria-hidden') !== 'false') return;
      if(e.key === 'Escape'){
        closeModal(modalEls.modal);
      }
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
