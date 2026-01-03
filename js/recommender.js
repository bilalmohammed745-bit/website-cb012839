(function(){
   var books = window.READIFY_BOOKS || [];
   var KEY = 'readify_reading_list';

   function loadList(){
     return Readify.loadJSON(KEY, []);
   }

   function saveList(list){
     Readify.saveJSON(KEY, list);
   }

   function getUniqueGenres(){
     var genres = [];
     for(var i = 0; i < books.length; i++){
       var g = books[i].genre;
       if(!g) continue;
       if(genres.indexOf(g) === -1) genres.push(g);
     }
     genres.sort();
     return genres;
   }

   function getBookById(id){
     for(var i = 0; i < books.length; i++){
       if(books[i].id === id) return books[i];
     }
     return null;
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

   function animatePickAgain(btn){
     if(!btn || !btn.animate) return;
     btn.animate(
       [
         { transform: 'translateY(0px) rotate(0deg)' },
         { transform: 'translateY(-2px) rotate(-2deg)' },
         { transform: 'translateY(0px) rotate(2deg)' },
         { transform: 'translateY(-1px) rotate(0deg)' },
         { transform: 'translateY(0px) rotate(0deg)' }
       ],
       { duration: 420, easing: 'cubic-bezier(.2,.9,.2,1)' }
     );
   }

   function pickRandom(list){
     if(!list.length) return null;
     var i = Math.floor(Math.random() * list.length);
     return list[i];
   }

   function getFilteredBooks(ui){
     var genre = ui.genreSelect ? (ui.genreSelect.value || '').trim() : '';
     var length = ui.lengthSelect ? (ui.lengthSelect.value || '').trim() : '';

     var result = [];
     for(var i = 0; i < books.length; i++){
       var b = books[i];
       if(genre && b.genre !== genre) continue;
       if(length && b.length !== length) continue;
       result.push(b);
     }
     return result;
   }

   function renderSuggestion(ui, book){
     if(!ui.resultBox || !ui.saveBtn) return;

     if(!book){
       ui.resultBox.innerHTML = '<div class="help">No books match your filters. Try changing genre/length.</div>';
       ui.saveBtn.disabled = true;
       ui.saveBtn.removeAttribute('data-current-id');
       return;
     }

     ui.resultBox.classList.remove('fade');
     void ui.resultBox.offsetWidth;
     ui.resultBox.classList.add('fade');

     ui.resultBox.innerHTML = '';

     var badge = document.createElement('div');
     badge.className = 'badge';
     badge.textContent = book.genre + ' · ' + book.length + ' · ' + book.pages + ' pages';

     var title = document.createElement('h3');
     title.style.margin = '12px 0 6px';
     title.textContent = book.title;

     var meta = document.createElement('p');
     meta.className = 'help';
     meta.style.margin = '0 0 10px';
     meta.textContent = 'By ' + book.author;

     var syn = document.createElement('p');
     syn.className = 'section-subtitle';
     syn.style.margin = '0';
     syn.textContent = book.synopsis;

     ui.resultBox.appendChild(badge);
     ui.resultBox.appendChild(title);
     ui.resultBox.appendChild(meta);
     ui.resultBox.appendChild(syn);

     ui.saveBtn.disabled = false;
     ui.saveBtn.setAttribute('data-current-id', book.id);
   }

   function createListItem(book){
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
     rm.setAttribute('data-remove-id', book.id);

     actions.appendChild(rm);
     wrap.appendChild(t);
     wrap.appendChild(m);
     wrap.appendChild(actions);

     return wrap;
   }

   function renderReadingList(ui){
     if(!ui.listHost) return;

     var ids = loadList();
     ui.listHost.innerHTML = '';

     if(ids.length === 0){
       var empty = document.createElement('div');
       empty.className = 'help';
       empty.style.gridColumn = 'span 12';
       empty.textContent = 'No saved books yet. Save a recommendation to build your list.';
       ui.listHost.appendChild(empty);
       return;
     }

     for(var i = 0; i < ids.length; i++){
       var book = getBookById(ids[i]);
       if(book){
         ui.listHost.appendChild(createListItem(book));
       }
     }
   }

   function addToList(id){
     var list = loadList();
     if(list.indexOf(id) !== -1) return list;
     list.unshift(id);
     saveList(list);
     return list;
   }

   function removeFromList(id){
     var list = loadList();
     var next = [];
     for(var i = 0; i < list.length; i++){
       if(list[i] !== id) next.push(list[i]);
     }
     saveList(next);
     return next;
   }

   function init(){
     var ui = {
       genreSelect: document.getElementById('recGenre'),
       lengthSelect: document.getElementById('recLength'),
       pickBtn: document.getElementById('pickBtn'),
       againBtn: document.getElementById('againBtn'),
       saveBtn: document.getElementById('saveRec'),
       clearBtn: document.getElementById('clearList'),
       resultBox: document.getElementById('recResult'),
       listHost: document.getElementById('readingList')
     };

     renderGenreOptions(ui.genreSelect);
     renderReadingList(ui);

     function doPick(animate){
       var list = getFilteredBooks(ui);
       var book = pickRandom(list);
       if(animate) animatePickAgain(ui.againBtn);
       renderSuggestion(ui, book);
     }

     if(ui.pickBtn){
       ui.pickBtn.addEventListener('click', function(){
         doPick(false);
       });
     }

     if(ui.againBtn){
       ui.againBtn.addEventListener('click', function(){
         doPick(true);
       });
     }

     if(ui.saveBtn){
       ui.saveBtn.addEventListener('click', function(){
         var id = ui.saveBtn.getAttribute('data-current-id');
         if(!id){
           Readify.toast('No suggestion to save yet.');
           return;
         }
         addToList(id);
         renderReadingList(ui);
         Readify.toast('Saved to your reading list.');
       });
     }

     if(ui.listHost){
       ui.listHost.addEventListener('click', function(e){
         var btn = e.target.closest('[data-remove-id]');
         if(!btn) return;
         var id = btn.getAttribute('data-remove-id');
         removeFromList(id);
         renderReadingList(ui);
         Readify.toast('Removed from list.');
       });
     }

     if(ui.clearBtn){
       ui.clearBtn.addEventListener('click', function(){
         saveList([]);
         renderReadingList(ui);
         Readify.toast('Reading list cleared.');
       });
     }
   }

   document.addEventListener('DOMContentLoaded', init);
 })();
