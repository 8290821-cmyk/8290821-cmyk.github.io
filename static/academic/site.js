// Progressive enhancement: links and page navigation work without JavaScript.
const navLinks = [...document.querySelectorAll('.site-header nav a')];
const sections = navLinks.map(link => document.querySelector(link.hash)).filter(Boolean);
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      for (const link of navLinks) {
        if (link.hash === `#${entry.target.id}`) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    }
  }, { rootMargin: '-10% 0px -65% 0px' });
  sections.forEach(section => observer.observe(section));
}

const boards = document.querySelectorAll('.folio .board');
if (boards.length && window.HTMLDialogElement) {
  const viewer = document.createElement('dialog');
  viewer.className = 'viewer';
  viewer.setAttribute('aria-label', 'Image viewer');
  viewer.innerHTML = `<nav><span></span>
    <button aria-label="Zoom out">−</button><button aria-label="Fit image">Fit</button>
    <button aria-label="Zoom in">+</button><button aria-label="Close" autofocus>✕</button>
    </nav><div tabindex="0"><img draggable="false" alt=""></div>`;
  document.body.append(viewer);
  const stage = viewer.querySelector('div');
  const picture = viewer.querySelector('img');
  const [minus, fit, plus, close] = viewer.querySelectorAll('button');
  let ratio, base, scale, drag;
  function zoom(value, x = stage.clientWidth / 2, y = stage.clientHeight / 2) {
    const rect = picture.getBoundingClientRect();
    const area = stage.getBoundingClientRect();
    const fx = (area.left + x - rect.left) / rect.width;
    const fy = (area.top + y - rect.top) / rect.height;
    scale = Math.max(1, Math.min(12, value));
    picture.style.width = base * scale + 'px';
    stage.scrollLeft = fx * picture.offsetWidth - x;
    stage.scrollTop = fy * picture.offsetHeight - y;
  }
  function measure() {
    base = Math.min(stage.clientWidth, stage.clientHeight * ratio);
  }
  boards.forEach(link => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    const source = link.querySelector('img');
    ratio = source.naturalWidth / source.naturalHeight || 8 / 3;
    picture.style.aspectRatio = String(ratio);
    picture.alt = viewer.querySelector('span').textContent = source.alt;
    picture.src = link.href;
    viewer.showModal();
    measure();
    // Start at reading size and keep the clicked detail under the pointer.
    const rect = source.getBoundingClientRect();
    const x = event.detail ? (event.clientX - rect.left) / rect.width : 0.5;
    const y = event.detail ? (event.clientY - rect.top) / rect.height : 0.5;
    zoom(Math.max(1.3, Math.min(4, 2250 / base)));
    stage.scrollLeft = x * picture.offsetWidth - stage.clientWidth / 2;
    stage.scrollTop = y * picture.offsetHeight - stage.clientHeight / 2;
  }));
  minus.onclick = () => zoom(scale / 1.4);
  plus.onclick = () => zoom(scale * 1.4);
  fit.onclick = () => zoom(1);
  close.onclick = () => viewer.close();
  viewer.onclose = () => { picture.removeAttribute('src'); drag = null; };
  window.addEventListener('resize', () => {
    if (viewer.open) { measure(); zoom(scale); }
  });
  stage.addEventListener('wheel', event => {
    if (event.ctrlKey) return;
    event.preventDefault();
    const rect = stage.getBoundingClientRect();
    zoom(scale * Math.exp(-event.deltaY * 0.002), event.clientX - rect.left, event.clientY - rect.top);
  }, {passive:false});
  stage.onpointerdown = e => {
    if (e.pointerType === 'touch' || e.button !== 0) return;
    stage.setPointerCapture(e.pointerId);
    drag = [e.clientX + stage.scrollLeft, e.clientY + stage.scrollTop];
  };
  stage.onpointermove = e => {
    if (!drag) return;
    stage.scrollLeft = drag[0] - e.clientX;
    stage.scrollTop = drag[1] - e.clientY;
  };
  stage.onlostpointercapture = () => { drag = null; };
}
