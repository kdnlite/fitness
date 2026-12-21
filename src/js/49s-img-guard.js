  /* stop the long-press / right-click menu (Save image, Open image, Copy) on photos and videos, and dragging them out */
  (function(){
    var isMedia = function(t){ return t && t.closest && t.closest('img,video,picture,svg image,.pics,.yplay,.mx-anbox,.ppbox'); };
    document.addEventListener('contextmenu',function(e){ if(isMedia(e.target)) e.preventDefault(); },true);
    document.addEventListener('dragstart',function(e){ if(isMedia(e.target)) e.preventDefault(); },true);
  })();
