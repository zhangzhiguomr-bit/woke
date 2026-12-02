'use strict';

const viewer = document.querySelector('#viewer');
const stage = document.querySelector('#stage');
const mediaError = document.querySelector('#media-error');
const mediaDirect = document.querySelector('#media-direct');
let opener;

function openWork(event) {
  if (event.button !== 0 || event.metaKey || event.shiftKey || event.ctrlKey || event.altKey) return;
  const link = event.currentTarget;
  event.preventDefault();
  opener = link;
  document.querySelector('#media-title').textContent = link.dataset.title;
  document.querySelector('#media-kind').textContent = link.dataset.kind;
  mediaError.hidden = true;
  mediaDirect.href = link.dataset.fallback || link.href;

  const isVideo = link.dataset.media === 'video';
  const media = document.createElement(isVideo ? 'video' : 'img');
  if (isVideo) {
    media.controls = true;
    media.playsInline = true;
    media.preload = 'metadata';
    media.setAttribute('aria-label', link.dataset.title);
    const poster = link.querySelector('img');
    if (poster) media.poster = poster.currentSrc || poster.src;
  } else {
    media.alt = link.querySelector('img').alt;
  }
  let fallback = link.dataset.fallback;
  media.addEventListener('error', () => {
    if (!media.isConnected) return;
    if (fallback) {
      media.src = fallback;
      fallback = '';
      return;
    }
    mediaError.hidden = false;
  });
  media.src = link.href;
  stage.replaceChildren(media);
  viewer.showModal();
  document.body.classList.add('modal-open');
  document.querySelector('#close-viewer').focus();
  if (isVideo) media.play().catch(() => {});
}

if (typeof viewer.showModal === 'function') {
  document.querySelectorAll('a[data-media]').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', openWork);
  });
  document.querySelector('#close-viewer').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target !== viewer) return;
    const rect = viewer.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) viewer.close();
  });
  viewer.addEventListener('close', () => {
    const video = stage.querySelector('video');
    stage.replaceChildren();
    if (video) {
      video.pause();
      video.removeAttribute('src');
      video.load();
    }
    document.body.classList.remove('modal-open');
    if (opener?.isConnected) opener.focus({preventScroll: true});
  });
}

const menu = document.querySelector('.work-menu');
if (menu) {
  document.addEventListener('pointerdown', event => {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  });
  document.addEventListener('focusin', event => {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  });
  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      event.preventDefault();
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });
  window.addEventListener('pageshow', () => { menu.open = false; });
}

const sceneControls = document.querySelector('#scene-controls');
if (sceneControls) {
  const hero = document.querySelector('.hero');
  const image = document.querySelector('#scene-art');
  const choices = [...sceneControls.querySelectorAll('button')];
  let lastChoice = 0;
  sceneControls.hidden = false;
  choices.forEach(choice => choice.addEventListener('click', async () => {
    const request = ++lastChoice;
    if (hero.dataset.scene === choice.dataset.scene) return;
    const preload = new Image();
    preload.src = choice.dataset.img;
    try { await preload.decode(); } catch { return; }
    if (request !== lastChoice) return;
    image.src = preload.src;
    image.alt = choice.dataset.alt;
    hero.dataset.scene = choice.dataset.scene;
    choices.forEach(item => item.setAttribute('aria-pressed', String(item === choice)));
  }));
}

const copy = document.querySelector('#copy');
if (copy) {
  const wechat = document.querySelector('#wechat');
  copy.hidden = false;
  let resetMessage;
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(wechat.textContent);
      copy.textContent = '已复制';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(wechat);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      let copied = false;
      try { copied = document.execCommand('copy'); } catch {}
      if (copied) selection.removeAllRanges();
      copy.textContent = copied ? '已复制' : '已选中';
    }
    clearTimeout(resetMessage);
    resetMessage = setTimeout(() => { copy.textContent = '复制'; }, 2400);
  });
}
