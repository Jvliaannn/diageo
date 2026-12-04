// Diageo · démo du test E6.
// Le visiteur choisit entre le pré-diagnostic en ligne et le garagiste, puis peut laisser son email.
// Rien n'est envoyé : les compteurs restent dans ce navigateur (localStorage).
// Panneau de mesures pour le jury : ajouter ?mesures à l'adresse.
(function () {
  'use strict';

  var CLE = 'diageo-mesures';
  function lire() { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { return {}; } }
  function ecrire(m) { try { localStorage.setItem(CLE, JSON.stringify(m)); } catch (e) {} }
  function compter(nom) { var m = lire(); m[nom] = (m[nom] || 0) + 1; ecrire(m); afficherMesures(); }

  // 1. Ordre tiré au hasard à chaque visite : l'option en ligne est à gauche ou à droite.
  //    Le DOM est réordonné (pas seulement l'affichage), pour que lecteurs d'écran et clavier suivent le même ordre.
  var iaAGauche = Math.random() < 0.5;
  if (!iaAGauche) {
    document.querySelectorAll('[data-paire]').forEach(function (paire) {
      var ia = paire.querySelector(':scope > [data-cote="ia"], :scope > [data-choix="ia"]');
      var garage = paire.querySelector(':scope > [data-cote="garage"], :scope > [data-choix="garage"]');
      if (ia && garage) garage.after(ia);
    });
  }

  // Ouvrir la vue jury (?mesures) n'est pas une visite : elle ne compte que si l'on y fait un choix,
  // pour qu'une démo dans le même onglet reste cohérente sans gonfler les visites.
  var vueJury = new URLSearchParams(location.search).has('mesures');
  var visiteComptee = false;
  function compterVisite() {
    if (visiteComptee) return;
    visiteComptee = true;
    compter('visites');
    if (iaAGauche) compter('ia-gauche');
  }
  if (!vueJury) compterVisite();

  // 2. Le choix : le premier clic de la visite est compté, puis la suite s'affiche sous le groupe cliqué.
  var suite = document.querySelector('[data-suite]');
  var rappel = suite.querySelector('[data-rappel]');
  var form = suite.querySelector('form');
  var merci = suite.querySelector('[data-merci]');
  var dejaChoisi = false;
  var reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('[data-choix]').forEach(function (bouton) {
    bouton.addEventListener('click', function () {
      var choix = bouton.getAttribute('data-choix');
      document.querySelectorAll('[data-choix]').forEach(function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-choix') === choix ? 'true' : 'false');
      });
      if (!dejaChoisi) { compterVisite(); compter(choix === 'ia' ? 'choix-ia' : 'choix-garage'); dejaChoisi = true; }

      // Dans le hero, la suite va sous la section : l'insérer dedans ferait remonter le titre sur la photo.
      var groupe = bouton.closest('[data-groupe]');
      (groupe.closest('.hero') || groupe).after(suite);
      rappel.textContent = choix === 'ia'
        ? 'Vous avez choisi de comprendre ce qu\'a votre voiture, maintenant et en ligne.'
        : 'Vous avez choisi de faire examiner votre voiture par un garagiste.';
      suite.hidden = false;
      suite.scrollIntoView({ behavior: reduit ? 'auto' : 'smooth', block: 'center' });
      var champ = form.querySelector('input[type=email]');
      if (!form.hidden) champ.focus({ preventScroll: true });
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var champ = form.querySelector('input[type=email]');
    if (!champ.checkValidity()) { champ.reportValidity(); return; }
    compter('emails');
    form.hidden = true;
    merci.hidden = false;
    merci.focus();
  });

  // 3. Panneau de mesures (jury).
  var panneau = document.querySelector('[data-mesures]');
  function pourcent(a, b) { return b ? Math.round((a / b) * 100) + ' %' : '–'; }
  function afficherMesures() {
    if (!panneau || panneau.hidden) return;
    var m = lire(), ia = m['choix-ia'] || 0, garage = m['choix-garage'] || 0, visites = m.visites || 0;
    var valeurs = {
      'visites': visites,
      'ia': ia,
      'garage': garage,
      'part-ia': pourcent(ia, ia + garage),
      'part-email': pourcent(m.emails || 0, visites),
      'ia-gauche': (m['ia-gauche'] || 0) + ' sur ' + visites
    };
    Object.keys(valeurs).forEach(function (k) {
      var el = panneau.querySelector('[data-m="' + k + '"]');
      if (el) el.textContent = valeurs[k];
    });
  }
  if (panneau && vueJury) {
    panneau.hidden = false;
    panneau.querySelector('[data-remise]').addEventListener('click', function () { ecrire({}); afficherMesures(); });
    // mise à jour en direct quand la page est utilisée dans un autre onglet
    window.addEventListener('storage', function (e) { if (e.key === CLE || e.key === null) afficherMesures(); });
    afficherMesures();
  }
})();
