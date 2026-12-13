/* ==========================================================================
   اسلایدر صفحه اصلی — بدون کتابخانه، با پخش خودکار، فلش‌ها، نقطه‌ها و سوایپ
   ========================================================================== */

function initHeroSlider() {
    const root = document.getElementById('hero-slider');
    if (!root) return;

    root.innerHTML = `
      <div class="hero-slider" role="region" aria-roledescription="اسلایدر" aria-label="پیشنهادهای ویژه دیجی کیلومتر">
        <div class="slider-track" data-slider-track>
          ${HERO_SLIDES.map(
              (slide, index) => `
            <article class="slide" aria-roledescription="اسلاید" aria-label="${faDigits(index + 1)} از ${faDigits(
                  HERO_SLIDES.length
              )}">
              <div class="slide-media">
                <img src="${slide.image}" alt="${slide.title}" ${index === 0 ? '' : 'loading="lazy"'} width="1376" height="768">
              </div>
              <div class="slide-content">
                <span class="slide-kicker">${icon('sparkle')} ${slide.kicker}</span>
                <h2 class="slide-title">${slide.title}</h2>
                <p class="slide-text">${slide.text}</p>
                <div class="slide-actions">
                  <a class="btn btn--primary" href="${slide.primary.href}">${slide.primary.label}</a>
                  <a class="btn btn--light" href="${slide.secondary.href}">${slide.secondary.label}</a>
                </div>
              </div>
            </article>`
          ).join('')}
        </div>

        <button class="slider-arrow slider-arrow--prev" type="button" aria-label="اسلاید قبلی" data-slider-prev>
          ${icon('chevronRight')}
        </button>
        <button class="slider-arrow slider-arrow--next" type="button" aria-label="اسلاید بعدی" data-slider-next>
          ${icon('chevronLeft')}
        </button>

        <div class="slider-dots" role="tablist" aria-label="انتخاب اسلاید">
          ${HERO_SLIDES.map(
              (slide, index) =>
                  `<button class="slider-dot${index === 0 ? ' is-active' : ''}" type="button" role="tab" aria-label="اسلاید ${faDigits(
                      index + 1
                  )}" aria-selected="${index === 0}" data-slider-dot="${index}"></button>`
          ).join('')}
        </div>
      </div>`;

    const slider = root.querySelector('.hero-slider');
    const track = root.querySelector('[data-slider-track]');
    const dots = Array.from(root.querySelectorAll('[data-slider-dot]'));
    const prev = root.querySelector('[data-slider-prev]');
    const next = root.querySelector('[data-slider-next]');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const total = HERO_SLIDES.length;
    let index = 0;
    let timer = null;

    function goTo(nextIndex) {
        index = (nextIndex + total) % total;
        track.style.transform = `translateX(-${index * 100}%)`;
        dots.forEach((dot, dotIndex) => {
            dot.classList.toggle('is-active', dotIndex === index);
            dot.setAttribute('aria-selected', String(dotIndex === index));
        });
    }

    function start() {
        if (reduceMotion) return;
        stop();
        timer = window.setInterval(() => goTo(index + 1), 6500);
    }

    function stop() {
        if (timer) {
            window.clearInterval(timer);
            timer = null;
        }
    }

    prev.addEventListener('click', () => {
        goTo(index - 1);
        start();
    });

    next.addEventListener('click', () => {
        goTo(index + 1);
        start();
    });

    dots.forEach((dot) => {
        dot.addEventListener('click', () => {
            goTo(Number(dot.dataset.sliderDot));
            start();
        });
    });

    slider.addEventListener('mouseenter', stop);
    slider.addEventListener('mouseleave', start);
    slider.addEventListener('focusin', stop);
    slider.addEventListener('focusout', (event) => {
        if (!slider.contains(event.relatedTarget)) start();
    });

    // سوایپ لمسی
    let touchStartX = 0;
    slider.addEventListener(
        'touchstart',
        (event) => {
            touchStartX = event.touches[0].clientX;
            stop();
        },
        { passive: true }
    );
    slider.addEventListener(
        'touchend',
        (event) => {
            const delta = event.changedTouches[0].clientX - touchStartX;
            if (Math.abs(delta) > 45) goTo(delta > 0 ? index - 1 : index + 1);
            start();
        },
        { passive: true }
    );

    slider.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowLeft') goTo(index + 1);
        if (event.key === 'ArrowRight') goTo(index - 1);
    });

    start();
}

document.addEventListener('DOMContentLoaded', initHeroSlider);
