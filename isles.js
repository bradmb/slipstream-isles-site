(() => {
  'use strict';
  const one = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  function reveal(element) {
    if (!reduced.matches && element.animate) {
      element.animate([{opacity: .64}, {opacity: 1}], {duration: 200, easing: 'ease-out'});
    }
  }

  // All options are ordinary focusable buttons. Arrow keys also move
  // around a row, or between rows in the responsive garage grid.
  function selector(name, select) {
    const parent = one(name);
    const buttons = [...parent.querySelectorAll('button')];
    buttons.forEach((button, index) => {
      button.addEventListener('click', () => {
        if (button.getAttribute('aria-pressed') === 'true') return;
        buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
        select(button, index);
      });
      button.addEventListener('keydown', event => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        const row = buttons.filter(b => b.offsetTop === button.offsetTop).length;
        const stride = name === '.cars' ? row : 1;
        const keys = {
          ArrowLeft: -1, ArrowRight: 1, ArrowUp: -stride, ArrowDown: stride,
          Home: -index, End: buttons.length - 1 - index,
        };
        if (!Object.hasOwn(keys, event.key)) return;
        event.preventDefault();
        const next = buttons[(index + keys[event.key] + buttons.length) % buttons.length];
        next.focus();
        next.click();
      });
    });
  }

  const forms = {
    road: 'Tidewing 07 drives along a palm-lined road in Port Sol.',
    water: 'A hull unfolds around the orange car as it skims the turquoise bay.',
    air: 'Tidewing 07 glides over Port Sol with its wings spread, a lighthouse and Ferris wheel behind it.',
  };
  selector('.forms', ({dataset: {form}}) => {
    const image = one('.scene img');
    one('.scene source').srcset = 'media/' + form + '-center.webp';
    image.src = 'media/' + form + '.webp';
    image.alt = forms[form];
    reveal(image);
  });

  function showMode(id) {
    all('.destinations article').forEach(article => {
      article.hidden = article.id !== id;
    });
    reveal(document.getElementById(id));
  }
  selector('.modes', button => showMode(button.dataset.mode));
  showMode('freeroam');

  const designs = [
    'an orange sports car with twin racing stripes',
    'a lime-green off-roader with an overhead light bar',
    'a turquoise coupe with a bubble roof',
    'a violet wedge with a high rear wing',
    'a red four-door crew cab pickup',
    'a blue surf van with a cream roof',
    'a yellow rally hatchback with a checkered stripe',
    'a pink open-cockpit speedster with tall fins',
  ];
  selector('.cars', (button, index) => {
    const img = one('.showroom img');
    img.src = 'media/garage-' + index + '.webp';
    img.alt = button.textContent + ', ' + designs[index] + '.';
    one('.showroom figcaption').textContent = button.textContent;
    reveal(img);
  });

  document.documentElement.classList.add('ready');

  // A local file has an opaque origin. When the browser ignores the
  // download attribute, keep this page open beside the full-size image.
  if (location.protocol === 'file:') {
    all('.wallpapers a').forEach(link => {
      link.target = '_blank';
      link.rel = 'noopener';
    });
  }

  // The video and still links remain usable without script or native dialogs.
  const player = one('#player');
  if (!player.showModal) return;

  all('dialog').forEach(dialog => {
    dialog.querySelector('.close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right ||
          event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
  });

  const video = one('#player video');
  const direct = one('#player .direct');
  const cues = [
    [0, 2.4, '[Upbeat music. An engine revs.]'],
    [2.4, 4.5, '[Shops smash apart.]'],
    [4.5, 8, '[Splash! A rising whine, then rushing air.]'],
    [8, 12, '[The flood roars closer.]'],
    [12, 16, '[Water sprays. Boost jets fire.]'],
    [16, 19, '[Start signal. Engines race.]'],
    [19, 22, '[A thud. Water churns.]'],
    [22, 24, '[A chime at the finish.]'],
    [24, 28, '[Hammers tap in rhythm.]'],
    [28, 31, '[Bright music. A breeze picks up.]'],
    [31, 36, '[The rush of water down the slide.]'],
    [36, 40, '[The music carries on softly.]'],
    [40, 45, '[An engine accelerates through the gears.]'],
    [45, 49.5, '[Skis skim the snow. Wind whistles.]'],
    [49.5, 52, '[Jets fire and the wind falls away.]'],
    [52, 56, '[Soft closing chords fade.]'],
  ];
  let captions;
  function addCaptions() {
    if (captions || !window.VTTCue || !video.addTextTrack) return;
    captions = video.addTextTrack('captions', 'English', 'en');
    captions.mode = 'hidden';
    cues.forEach(cue => captions.addCue(new VTTCue(...cue)));
  }

  function followInPlace(event) {
    return !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey;
  }
  all('.watch').forEach(link => link.addEventListener('click', event => {
    if (!followInPlace(event)) return;
    event.preventDefault();
    if (!video.hasAttribute('src')) {
      video.src = link.href;
      addCaptions();
    }
    player.showModal();
    video.play().catch(() => {
      // Native controls remain available if a browser needs another tap.
      if (video.error) direct.hidden = false;
    });
  }));
  video.addEventListener('error', () => { direct.hidden = false; });
  player.addEventListener('close', () => {
    video.pause();
    if (video.readyState >= 1) video.currentTime = 0;
    player.querySelector('details').open = false;
  });

  const lightbox = one('#lightbox');
  const links = all('.prints a');
  let current = 0;
  function show(index) {
    current = (index + links.length) % links.length;
    const link = links[current];
    const img = lightbox.querySelector('img');
    img.src = link.href;
    img.alt = link.querySelector('img').alt;
    lightbox.querySelector('h2').textContent = link.textContent;
    lightbox.querySelector('.pager span').textContent = (current + 1) + ' / ' + links.length;
    reveal(img);
  }
  links.forEach((link, index) => link.addEventListener('click', event => {
    if (!followInPlace(event)) return;
    event.preventDefault();
    show(index);
    lightbox.showModal();
  }));
  one('.prev').addEventListener('click', () => show(current - 1));
  one('.next').addEventListener('click', () => show(current + 1));
  lightbox.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') show(current - 1);
    if (event.key === 'ArrowRight') show(current + 1);
  });
})();
