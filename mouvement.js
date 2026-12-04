// Diageo · mouvement « s'allumer ».
// Sans JavaScript, ou avec « réduire les animations », tout reste visible et allumé : ce script n'éteint
// que ce qui est encore hors de l'écran, puis l'allume quand le visiteur y arrive.
(function () {
  'use strict';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;

  var racine = document.documentElement;
  racine.classList.add('mouvement-pret');

  // 1. Chaque élément s'allume dès que son haut entre dans l'écran (à 88 % de la hauteur) :
  //    même un bloc très haut s'allume en arrivant, et l'animation finit pendant qu'il est visible.
  var aAllumer = document.querySelectorAll('.arret, .fiche, .reponse-diageo');
  var observateur = new IntersectionObserver(function (entrees) {
    entrees.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('allume'); observateur.unobserve(e.target); }
    });
  }, { threshold: 0, rootMargin: '0px 0px -12% 0px' });
  aAllumer.forEach(function (el) {
    // ce qui est déjà à l'écran au chargement reste allumé, sans animation
    var b = el.getBoundingClientRect();
    if (b.top < innerHeight * 0.85) el.classList.add('allume', 'sans-transition');
    else observateur.observe(el);
  });

  // 2. La route du trajet se remplit de braise au fil du défilement.
  var arrets = document.querySelector('.arrets');
  if (!arrets) return;
  var enAttente = false;
  function majRoute() {
    enAttente = false;
    var b = arrets.getBoundingClientRect();
    var p = (innerHeight * 0.6 - b.top) / b.height;
    arrets.style.setProperty('--route', Math.max(0, Math.min(1, p)).toFixed(3));
  }
  addEventListener('scroll', function () { if (!enAttente) { enAttente = true; requestAnimationFrame(majRoute); } }, { passive: true });
  addEventListener('resize', majRoute);
  majRoute();
})();
