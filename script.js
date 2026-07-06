const header = document.querySelector('.site-header');
const menuButton = document.querySelector('.menu-btn');

menuButton.addEventListener('click', () => {
  const open = header.classList.toggle('menu-open');
  document.body.classList.toggle('menu-open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
});

document.querySelectorAll('nav a').forEach(link => link.addEventListener('click', () => {
  header.classList.remove('menu-open');
  document.body.classList.remove('menu-open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', '打开菜单');
}));

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('menu-open')) {
    header.classList.remove('menu-open');
    document.body.classList.remove('menu-open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', '打开菜单');
    menuButton.focus();
  }
});

document.querySelectorAll('[data-scroll]').forEach(button => button.addEventListener('click', () => {
  document.querySelector(button.dataset.scroll)?.scrollIntoView({ behavior: 'smooth' });
}));

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

const story = document.querySelector('.hero-story');
const storySheet = story.querySelector('.story-sheet');
const storyScroll = story.querySelector('.story-scroll');
const storyCopy = story.querySelector('.story-copy:not(.story-copy-clone)');
const storyTrigger = document.querySelector('.story-trigger');
const storyClose = story.querySelector('.story-close');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const mobileViewport = window.matchMedia('(max-width: 850px)');
let storyPaused = false;
let storyResumeTimer;
let storyFrame;
let storyLastTime;
let storyReturnFocus;
let storyPosition = 0;

function setStoryPaused(paused) {
  storyPaused = paused;
  storyScroll.classList.toggle('is-paused', paused);
}

function pauseStoryTemporarily() {
  setStoryPaused(true);
  window.clearTimeout(storyResumeTimer);
  storyResumeTimer = window.setTimeout(() => {
    if (!storyScroll.matches(':hover') && !storyScroll.contains(document.activeElement)) {
      setStoryPaused(false);
    }
  }, 4000);
}

function animateStory(time) {
  if (!storyLastTime) storyLastTime = time;
  const elapsed = Math.min(time - storyLastTime, 50);
  storyLastTime = time;
  if (!storyPaused && !reducedMotion.matches && !mobileViewport.matches && storyCopy.offsetHeight) {
    const pixelsPerMillisecond = storyCopy.offsetHeight / 35000;
    const loopPoint = storyCopy.offsetHeight + 36;
    storyPosition += elapsed * pixelsPerMillisecond;
    if (storyPosition >= loopPoint) storyPosition -= loopPoint;
    storyScroll.scrollTop = storyPosition;
  }
  storyFrame = window.requestAnimationFrame(animateStory);
}

function openStory() {
  storyReturnFocus = document.activeElement;
  story.classList.add('is-open');
  story.setAttribute('role', 'dialog');
  story.setAttribute('aria-modal', 'true');
  story.setAttribute('aria-hidden', 'false');
  storyTrigger.setAttribute('aria-expanded', 'true');
  document.body.classList.add('story-open');
  setStoryPaused(true);
  storyClose.focus();
}

function closeStory() {
  story.classList.remove('is-open');
  story.removeAttribute('role');
  story.removeAttribute('aria-modal');
  storyTrigger.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('story-open');
  storyScroll.scrollTop = 0;
  storyPosition = 0;
  setStoryPaused(false);
  storyReturnFocus?.focus();
}

storyScroll.addEventListener('mouseenter', () => setStoryPaused(true));
storyScroll.addEventListener('mouseleave', () => setStoryPaused(false));
storyScroll.addEventListener('focusin', () => setStoryPaused(true));
storyScroll.addEventListener('focusout', () => setStoryPaused(false));
storyScroll.addEventListener('wheel', pauseStoryTemporarily, { passive: true });
storyScroll.addEventListener('touchstart', () => setStoryPaused(true), { passive: true });
storyScroll.addEventListener('touchend', pauseStoryTemporarily, { passive: true });
storyScroll.addEventListener('scroll', () => {
  if (storyPaused || mobileViewport.matches) storyPosition = storyScroll.scrollTop;
}, { passive: true });
storyTrigger.addEventListener('click', openStory);
storyClose.addEventListener('click', closeStory);
story.addEventListener('click', event => {
  if (story.classList.contains('is-open') && event.target === story) closeStory();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && story.classList.contains('is-open')) closeStory();
});
mobileViewport.addEventListener('change', event => {
  if (!event.matches && story.classList.contains('is-open')) closeStory();
});
storyFrame = window.requestAnimationFrame(animateStory);

document.querySelector('form').addEventListener('submit', event => {
  event.preventDefault();
  const button = event.currentTarget.querySelector('button');
  button.textContent = '✓';
  event.currentTarget.querySelector('input').value = '';
});
