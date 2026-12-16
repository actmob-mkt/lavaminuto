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


  // "Quem cuida de tudo": each icon fills a progress line, then the next one lights up and the picture changes
  document.querySelectorAll('#quem-cuida').forEach(function (box) {
    var lis = Array.prototype.slice.call(box.querySelectorAll('ul li'));
    var imgs = Array.prototype.slice.call(box.querySelectorAll('.qc-img'));
    if (!lis.length) return;
    var cur = 0, timer = null;
    var show = function () {
      lis.forEach(function (li, i) { li.classList.toggle('on', i === cur); li.classList.toggle('done', i < cur); });
      imgs.forEach(function (im, i) { im.classList.toggle('on', i === cur); im.setAttribute('aria-hidden', i === cur ? 'false' : 'true'); });
    };
    show();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var start = function () { if (!timer) timer = setInterval(function () { cur = (cur + 1) % lis.length; show(); }, 4000); };
    var stop = function () { clearInterval(timer); timer = null; };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (list) { list[0].isIntersecting ? start() : stop(); }, { threshold: 0.2 }).observe(box);
    } else { start(); }
  });

  // Síndico testimonials: dots switch the quote
  var QUOTES = [
    ['Texto de exemplo: aqui entra o depoimento real do síndico.', 'Nome do síndico (exemplo), Residencial Exemplo A'],
    ['Texto de exemplo 2: aqui entra outro depoimento real de síndico.', 'Nome do síndico (exemplo), Residencial Exemplo B'],
    ['Texto de exemplo 3: aqui entra mais um depoimento real de síndico.', 'Nome do síndico (exemplo), Residencial Exemplo C']
  ];
  document.querySelectorAll('figure').forEach(function (fig) {
    var dots = Array.prototype.slice.call(fig.querySelectorAll('[data-go]'));
    if (!dots.length) return;
    var quote = fig.querySelector('blockquote'), who = fig.querySelector('figcaption');
    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        var n = Number(dot.getAttribute('data-go'));
        quote.textContent = QUOTES[n][0]; who.textContent = QUOTES[n][1];
        dots.forEach(function (d, i) {
          d.setAttribute('aria-current', String(i === n));
          var bar = d.firstElementChild;
          bar.style.width = i === n ? '28px' : '10px';
          bar.style.background = i === n ? '#0B1F4B' : '#7F8BAA';
        });
      });
    });
  });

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
