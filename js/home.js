(function(){
  function init(){
    var quoteText = document.getElementById('quoteText');
    var quoteSource = document.getElementById('quoteSource');
    var quoteBox = quoteText ? quoteText.closest('.quote-box') : null;

    var aodName = document.getElementById('aodName');
    var aodHighlight = document.getElementById('aodHighlight');
    var aodPick = document.getElementById('aodPick');

    var quotes = window.READIFY_QUOTES || [];

    function showQuote(q){
      if(!quoteText || !quoteSource) return;

      if(quoteBox){
        quoteBox.classList.remove('fade');
        void quoteBox.offsetWidth;
        quoteBox.classList.add('fade');
      }

      quoteText.textContent = q.text;
      quoteSource.textContent = '— ' + q.source;
    }

    if(quotes.length){
      var i = 0;
      showQuote(quotes[i]);

      window.setInterval(function(){
        i = (i + 1) % quotes.length;
        showQuote(quotes[i]);
      }, 4200);
    }

    var author = Readify.getAuthorOfTheDay();
    if(author){
      if(aodName) aodName.textContent = author.name;
      if(aodHighlight) aodHighlight.textContent = author.highlight;
      if(aodPick) aodPick.textContent = author.pick;
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
