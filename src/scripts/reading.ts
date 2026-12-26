import {
  Copy24Regular,
  Checkmark24Regular,
  Dismiss24Regular,
  ZoomIn24Regular,
  ZoomOut24Regular
} from '@luztech-development/ui/icons';

function glyph(svg: string) {
  const icon = new DOMParser().parseFromString(
    svg,
    'image/svg+xml'
  ).documentElement;
  icon.setAttribute('aria-hidden', 'true');
  icon.setAttribute('fill', 'currentColor');
  return document.importNode(icon, true);
}

function control(label: string, svg: string) {
  const button = document.createElement('button');
  button.type = 'button';
  button.title = label;
  button.setAttribute('aria-label', label);
  button.className = 'cursor-pointer rounded p-2 hover:text-accent';
  button.append(glyph(svg));
  return button;
}

function copyButton(pre: HTMLElement, code: HTMLElement, pt: boolean) {
  const label = pt ? 'Copiar código' : 'Copy code';
  const button = control(label, Copy24Regular);
  button.classList.add('copy-code');
  const feedback = document.createElement('span');
  feedback.setAttribute('role', 'status');
  const wrapper = document.createElement('div');
  wrapper.className =
    'not-prose flex justify-end items-center gap-2 rounded-t border border-b-0 border-border bg-muted/10 px-1 text-sm';
  pre.classList.add('rounded-t-none');
  wrapper.append(feedback, button);
  pre.before(wrapper);
  pre.style.marginTop = '0';
  let timer: number;
  button.onclick = async () => {
    window.clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(code.textContent ?? '');
      button.replaceChildren(glyph(Checkmark24Regular));
      feedback.textContent = pt ? 'Copiado' : 'Copied';
    } catch {
      feedback.textContent = pt
        ? 'Selecione e copie o código manualmente.'
        : 'Select and copy the code manually.';
    }
    timer = window.setTimeout(() => {
      feedback.textContent = '';
      button.replaceChildren(glyph(Copy24Regular));
    }, 2400);
  };
}

function preview(source: HTMLImageElement, pt: boolean) {
  const dialog = document.createElement('dialog');
  dialog.className = 'image-preview';
  dialog.setAttribute('aria-label', pt ? 'Visualizar imagem' : 'Image preview');
  const close = control(pt ? 'Fechar' : 'Close', Dismiss24Regular);
  const minus = control(pt ? 'Reduzir' : 'Zoom out', ZoomOut24Regular);
  const plus = control(pt ? 'Ampliar' : 'Zoom in', ZoomIn24Regular);
  const toolbar = document.createElement('div');
  toolbar.className = 'flex justify-center gap-2';
  toolbar.append(minus, plus, close);
  const viewport = document.createElement('div');
  viewport.className = 'image-viewport';
  const image = new Image();
  image.alt = source.alt;
  image.src = source.currentSrc || source.src;
  image.draggable = false;
  viewport.append(image);
  dialog.append(toolbar, viewport);
  document.body.append(dialog);
  const dismiss = () => dialog.close();
  document.addEventListener('astro:before-swap', dismiss, { once: true });
  dialog.onclose = () => {
    document.removeEventListener('astro:before-swap', dismiss);
    dialog.remove();
    source.focus({ preventScroll: true });
  };
  close.onclick = dismiss;
  viewport.onclick = e => {
    if (e.target === viewport) dismiss();
  };
  dialog.showModal();
  let scale = 1;
  function zoom(next: number) {
    const old = scale;
    scale = Math.max(1, Math.min(5, next));
    const x =
      (viewport.scrollLeft + viewport.clientWidth / 2) /
      Math.max(1, image.width);
    const y =
      (viewport.scrollTop + viewport.clientHeight / 2) /
      Math.max(1, image.height);
    const fit = Math.min(
      viewport.clientWidth / image.naturalWidth,
      viewport.clientHeight / image.naturalHeight
    );
    if (!image.naturalWidth) return;
    image.style.width = image.naturalWidth * fit * scale + 'px';
    viewport.scrollLeft =
      old === 1
        ? (image.width - viewport.clientWidth) / 2
        : x * image.width - viewport.clientWidth / 2;
    viewport.scrollTop =
      old === 1
        ? (image.height - viewport.clientHeight) / 2
        : y * image.height - viewport.clientHeight / 2;
    minus.disabled = scale <= 1;
    plus.disabled = scale >= 5;
    image.style.cursor = scale === 1 ? 'zoom-in' : 'zoom-out';
  }
  image.onload = () => zoom(1);
  if (image.complete) zoom(1);
  const resize = new ResizeObserver(() => zoom(scale));
  resize.observe(viewport);
  dialog.addEventListener('close', () => resize.disconnect(), { once: true });
  minus.onclick = () => zoom(scale - 0.5);
  plus.onclick = () => zoom(scale + 0.5);
  let drag: { x: number; y: number; left: number; top: number } | undefined;
  let moved = false;
  image.onpointerdown = event => {
    moved = false;
    if (event.pointerType !== 'mouse' || event.button !== 0 || scale === 1)
      return;
    image.setPointerCapture(event.pointerId);
    drag = {
      x: event.clientX,
      y: event.clientY,
      left: viewport.scrollLeft,
      top: viewport.scrollTop
    };
  };
  image.onpointermove = event => {
    if (!drag) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!moved && Math.hypot(dx, dy) < 4) return;
    moved = true;
    viewport.scrollTo(drag.left - dx, drag.top - dy);
  };
  image.onlostpointercapture = () => {
    drag = undefined;
  };
  image.onclick = () => {
    if (!moved) zoom(scale === 1 ? 2 : 1);
  };
  dialog.onkeydown = e => {
    if (e.key === '+' || e.key === '=') zoom(scale + 0.5);
    if (e.key === '-') zoom(scale - 0.5);
  };
  let start = 0;
  const distance = (t: TouchList) =>
    Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  viewport.ontouchstart = e => {
    if (e.touches.length === 2) start = distance(e.touches) / scale;
  };
  viewport.addEventListener(
    'touchmove',
    e => {
      if (e.touches.length === 2 && start) {
        e.preventDefault();
        zoom(distance(e.touches) / start);
      }
    },
    { passive: false }
  );
}

function enhance() {
  const pt = document.documentElement.lang.startsWith('pt');
  for (const pre of document.querySelectorAll<HTMLElement>(
    'pre:not([data-copy-ready])'
  )) {
    const code = pre.querySelector('code');
    if (!code) continue;
    pre.dataset.copyReady = '';
    copyButton(pre, code, pt);
  }
  for (const img of document.querySelectorAll<HTMLImageElement>(
    '.app-prose img:not([data-zoom-ready])'
  )) {
    if (img.closest('a,button')) continue;
    img.dataset.zoomReady = '';
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.setAttribute('aria-haspopup', 'dialog');
    img.setAttribute(
      'aria-label',
      [pt ? 'Ampliar imagem' : 'Zoom image', img.alt].filter(Boolean).join(': ')
    );
    img.onclick = () => preview(img, pt);
    img.onkeydown = e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        img.click();
      }
    };
  }
}
enhance();
document.addEventListener('astro:page-load', enhance);
