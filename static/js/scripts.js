

const content_dir = 'contents/'
const config_file = 'config.yml'
const section_names = ['home', 'publications', 'teaching', 'awards', 'talks', 'reading']


window.addEventListener('DOMContentLoaded', event => {

    // Activate Bootstrap scrollspy on the main nav element
    const mainNav = document.body.querySelector('#mainNav');
    if (mainNav) {
        new bootstrap.ScrollSpy(document.body, {
            target: '#mainNav',
            offset: 74,
        });
    };

    // Collapse responsive navbar when toggler is visible
    const navbarToggler = document.body.querySelector('.navbar-toggler');
    const responsiveNavItems = [].slice.call(
        document.querySelectorAll('#navbarResponsive .nav-link')
    );
    responsiveNavItems.map(function (responsiveNavItem) {
        responsiveNavItem.addEventListener('click', () => {
            if (window.getComputedStyle(navbarToggler).display !== 'none') {
                navbarToggler.click();
            }
        });
    });


    // Yaml
    fetch(content_dir + config_file)
        .then(response => response.text())
        .then(text => {
            const yml = jsyaml.load(text);
            Object.keys(yml).forEach(key => {
                try {
                    document.getElementById(key).innerHTML = yml[key];
                } catch {
                    console.log("Unknown id and value: " + key + "," + yml[key].toString())
                }

            })
        })
        .catch(error => console.log(error));


    // Marked
    marked.use({ mangle: false, headerIds: false })
    section_names.forEach((name, idx) => {
        if (!document.getElementById(name + '-md')) return;
        fetch(content_dir + name + '.md')
            .then(response => response.text())
            .then(markdown => {
                const html = marked.parse(markdown);
                document.getElementById(name + '-md').innerHTML = html;
            }).then(() => {
                // MathJax
                if (typeof MathJax !== "undefined" && MathJax.typeset) MathJax.typeset();
            })
            .catch(error => console.log(error));
    })

}); 

// Smooth green cursor trail
window.addEventListener('DOMContentLoaded', () => {
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const dots = Array.from({length: 14}, () => {
    const el = document.createElement('span');
    el.setAttribute('aria-hidden', 'true');
    el.style.cssText = 'position:fixed;left:-4px;top:-4px;width:8px;height:8px;border-radius:50%;background:#10b981;pointer-events:none;opacity:0;z-index:9999';
    document.body.appendChild(el);
    return {el, x:0, y:0};
  });
  let x, y, last, frame = 0;
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    dots.forEach(d => d.el.style.opacity = 0);
  }
  function draw(now) {
    const fade = Math.min(1, (420 - (now - last)) / 250);
    if (fade <= 0) return stop();
    let a = x, b = y;
    dots.forEach((d, i) => {
      const t = 1 - i / dots.length;
      d.x += (a - d.x) * 0.32;
      d.y += (b - d.y) * 0.32;
      a = d.x;
      b = d.y;
      d.el.style.transform = 'translate(' + a + 'px,' + b + 'px) scale(' + (0.3 + 0.7*t) + ')';
      d.el.style.opacity = 0.55 * t * fade;
    });
    frame = requestAnimationFrame(draw);
  }
  window.addEventListener('pointermove', e => {
    if (!motion.matches || e.pointerType !== 'mouse') return;
    x = e.clientX;
    y = e.clientY;
    last = performance.now();
    if (!frame) {
      dots.forEach(d => { d.x = x; d.y = y; });
      frame = requestAnimationFrame(draw);
    }
  });
  window.addEventListener('blur', stop);
  document.documentElement.addEventListener('pointerleave', stop);
  motion.addEventListener('change', stop);
});
