// Responsive navigation: moves links that do not fit into the More dropdown.
const nav = document.querySelector('.site-nav');
const navLinks = document.querySelector('.nav-links');
const moreMenu = document.querySelector('.more-menu');
const moreDropdown = document.querySelector('.more-dropdown');
const moreButton = document.querySelector('.more-button');

// Save the links in their original order so they can be restored on resize.
const originalLinks = Array.from(navLinks.children);

function updateNavigation() {
  // Return links to the main navigation before measuring.
  originalLinks.forEach(link => navLinks.appendChild(link));
  moreDropdown.replaceChildren();
  moreMenu.classList.remove('active', 'open');
  moreButton.setAttribute('aria-expanded', 'false');

  // On small screens, allow the CSS layout to wrap and don't calculate overflow.
  if (window.innerWidth <= 650) return;

  const navWidth = nav.clientWidth;
  const navGap = parseFloat(getComputedStyle(nav).columnGap) || 0;
  const linkGap = parseFloat(getComputedStyle(navLinks).columnGap) || 0;

  // Temporarily reveal More so its width can be measured.
  moreMenu.style.visibility = 'hidden';
  moreMenu.style.display = 'block';
  const moreWidth = moreMenu.getBoundingClientRect().width;

  function linksWidth() {
    let total = 0;
    Array.from(navLinks.children).forEach(link => total += link.getBoundingClientRect().width);
    total += Math.max(0, navLinks.children.length - 1) * linkGap;
    return total;
  }

  // If all links fit, hide More again and finish.
  if (linksWidth() <= navWidth) {
    moreMenu.style.display = 'none';
    moreMenu.style.visibility = '';
    return;
  }

  // Move links from the end until the visible links plus More fit.
  while (navLinks.children.length > 1 && linksWidth() + navGap + moreWidth > navWidth) {
    moreDropdown.prepend(navLinks.lastElementChild);
  }

  moreMenu.classList.toggle('active', moreDropdown.children.length > 0);
  moreMenu.style.visibility = '';
  moreMenu.style.display = '';
}

moreButton.addEventListener('click', event => {
  event.stopPropagation();
  const isOpen = moreMenu.classList.toggle('open');
  moreButton.setAttribute('aria-expanded', String(isOpen));
});

document.addEventListener('click', event => {
  if (!moreMenu.contains(event.target)) {
    moreMenu.classList.remove('open');
    moreButton.setAttribute('aria-expanded', 'false');
  }
});

// Recalculate when the navigation container changes size.
const navObserver = new ResizeObserver(updateNavigation);
navObserver.observe(nav);
window.addEventListener('resize', updateNavigation);
if (document.fonts) document.fonts.ready.then(updateNavigation);
window.addEventListener('load', updateNavigation);
updateNavigation();
