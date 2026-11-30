(() => {
  const header = document.querySelector('.header');
  const verMais = document.querySelector('.sobre-ver-mais');
  const sobreExtra = document.querySelector('#sobre-extra');

  if (verMais && sobreExtra) {
    verMais.addEventListener('click', () => {
      const aberto = sobreExtra.classList.toggle('aberto');
      verMais.setAttribute('aria-expanded', String(aberto));
      verMais.firstChild.textContent = aberto ? 'Ver menos ' : 'Ver mais ';
    });
  }

  if (!header) return;

  let ultimaPosicao = window.scrollY;
  let ticking = false;
  const limite = 80;

  const atualizarHeader = () => {
    const posicaoAtual = window.scrollY;
    const rolandoParaCima = posicaoAtual < ultimaPosicao;

    if (posicaoAtual <= limite) {
      header.classList.remove('header--fixed', 'header--hidden');
    } else if (rolandoParaCima) {
      header.classList.add('header--fixed');
      header.classList.remove('header--hidden');
    } else {
      header.classList.add('header--fixed', 'header--hidden');
    }

    ultimaPosicao = Math.max(posicaoAtual, 0);
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(atualizarHeader);
      ticking = true;
    }
  }, { passive: true });
})();
