const i = document.querySelector('#coba'), l = document.querySelector('.hero .label strong');
i.oninput = () => { l.textContent = i.value.trim() || i.placeholder; };
