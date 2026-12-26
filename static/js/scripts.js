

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

// Short blue cursor trail. Reuse eight dots and let the browser fade them.
window.addEventListener('DOMContentLoaded', () => {
    const enabled = matchMedia('(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)');
    const dots = [];
    let next = 0, last = null;

    function clearTrail() {
        dots.forEach(dot => dot.getAnimations().forEach(animation => animation.cancel()));
        last = null;
    }

    window.addEventListener('pointermove', event => {
        if (!enabled.matches || event.pointerType !== 'mouse') return;
        const {clientX: x, clientY: y} = event;
        if (last && Math.hypot(x - last.x, y - last.y) < 4) return;
        last = {x, y};
        if (!dots[next]) {
            const dot = document.createElement('span');
            dot.setAttribute('aria-hidden', 'true');
            dot.style.cssText = 'position:fixed;top:0;left:0;width:8px;height:8px;border-radius:50%;background:#10b981;opacity:0;pointer-events:none;z-index:9999';
            document.body.appendChild(dot);
            dots.push(dot);
        }
        const dot = dots[next];
        next = (next + 1) % 14;
        dot.getAnimations().forEach(animation => animation.cancel());
        const position = 'translate(' + (x - 4) + 'px,' + (y - 4) + 'px)';
        dot.animate([
            {transform: position, opacity: 0.55},
            {transform: position + ' scale(0.2)', opacity: 0}
        ], 300);
    }, {passive: true});
    enabled.addEventListener('change', clearTrail);
    document.documentElement.addEventListener('pointerleave', clearTrail);
    window.addEventListener('blur', clearTrail);
});
