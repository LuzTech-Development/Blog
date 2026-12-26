function createProgressBar() {
  const progressContainer = document.createElement('div');
  progressContainer.className =
    'progress-container fixed top-0 z-10 h-1 w-full bg-background';

  const progressBar = document.createElement('div');
  progressBar.className = 'progress-bar h-1 w-0 bg-accent';
  progressBar.id = 'myBar';

  progressContainer.appendChild(progressBar);
  document.body.appendChild(progressContainer);
}

function updateScrollProgress() {
  document.addEventListener('scroll', () => {
    const winScroll =
      document.body.scrollTop || document.documentElement.scrollTop;
    const height =
      document.documentElement.scrollHeight -
      document.documentElement.clientHeight;
    const scrolled = (winScroll / height) * 100;
    if (document) {
      const myBar = document.getElementById('myBar');
      if (myBar) {
        myBar.style.width = scrolled + '%';
      }
    }
  });
}
updateScrollProgress();

function addHeadingLinks() {
  const headings = Array.from(
    document.querySelectorAll('#article :is(h2,h3,h4,h5,h6)[id]')
  );
  for (const heading of headings) {
    heading.classList.add('group');
    const link = document.createElement('a');
    link.className =
      'heading-link ms-2 no-underline opacity-75 md:opacity-0 md:group-hover:opacity-100 md:focus:opacity-100';
    link.href = '#' + heading.id;

    const span = document.createElement('span');
    span.ariaHidden = 'true';
    span.innerText = '#';
    link.appendChild(span);
    heading.appendChild(link);
  }
}

function initPost() {
  const article = document.querySelector('#article');
  if (!article || article.hasAttribute('data-post-ready')) return;
  article.setAttribute('data-post-ready', '');
  createProgressBar();
  addHeadingLinks();
}
initPost();
document.addEventListener('astro:page-load', initPost);
