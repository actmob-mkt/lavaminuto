(function () {
  'use strict';

  // Menu (small screens)
  var burger = document.querySelector('.burger');
  var menu = document.getElementById('menu');
  if (burger && menu) {
    var behind = document.querySelectorAll('main, footer, .bottom-bar');
    var setOpen = function (open) {
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
      menu.classList.toggle('open', open);
      document.body.classList.toggle('locked', open);
      behind.forEach(function (el) { el.inert = open; });
    };
    burger.addEventListener('click', function () {
      setOpen(burger.getAttribute('aria-expanded') !== 'true');
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('open')) { setOpen(false); burger.focus(); }
    });
    window.matchMedia('(min-width:1140px)').addEventListener('change', function (e) {
      if (e.matches) setOpen(false);
    });
  }

  // Word by word reveal of the Home headline
  var words = document.querySelectorAll('[data-word]');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (words.length && !still && 'IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (list) {
      list.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.remove('off'); observer.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -30% 0px' });
    words.forEach(function (word, i) {
      word.classList.add('off');
      word.style.transitionDelay = (i * 90) + 'ms';
      observer.observe(word);
    });
  }

  // Proposal form: checks the fields. Sending is not connected yet.
  var rules = {
    nome: function (v) { return v ? '' : 'Informe o seu nome.'; },
    condominio: function (v) { return v ? '' : 'Informe o nome do condomínio.'; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Informe um email válido.'; },
    telefone: function (v) { return v.replace(/\D/g, '').length >= 10 ? '' : 'Informe o telefone com DDD.'; }
  };
  document.querySelectorAll('form[data-form]').forEach(function (form) {
    var status = form.querySelector('[role="status"]');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var first = null;
      Object.keys(rules).forEach(function (name) {
        var input = form.elements[name];
        var message = rules[name](input.value.trim());
        document.getElementById('erro-' + name).textContent = message;
        input.setAttribute('aria-invalid', String(Boolean(message)));
        if (message && !first) first = input;
      });
      status.textContent = first ? 'Confira os campos indicados.' : 'Dados conferidos. O envio ainda não está ligado nesta versão.';
      if (first) first.focus();
    });
  });
})();
