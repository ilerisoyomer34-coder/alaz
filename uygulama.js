'use strict';
const OYUNLAR = window.OYUNLAR, ana = document.getElementById('ana'), ara = document.getElementById('ara');
const bul = id => OYUNLAR.find(o => o.id === id);
const kucuk = s => s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
const kac = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Favoriler ve son oynananlar yalnızca bu cihazda saklanır.
const bellek = {};
const oku = k => { try { bellek[k] = JSON.parse(localStorage.getItem('alaz-' + k)) || bellek[k] || []; } catch { bellek[k] = bellek[k] || []; } return bellek[k].filter(bul); };
const yaz = (k, v) => { bellek[k] = v; try { localStorage.setItem('alaz-' + k, JSON.stringify(v)); } catch {} };

const simge = {
  yildiz: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.300l-5.600 2.900 1.100-6.200L3 9.600l6.200-.900z"/></svg>',
  tam: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
  oyna: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.500v15l12-7.500z"/></svg>',
  kapat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
};
let tur = 'Hepsi';

const kutu = (o, buyuk) => `<a class="kutu${buyuk ? ' buyuk' : ''}" ${o.dis ? `href="${o.adres}" data-dis="${o.id}"` : `href="#/oyun/${o.id}"`}><img src="kapak/${o.id}.webp" alt="" width="960" height="600">${o.dis ? '<em>Kendi sitesinde</em>' : ''}<span>${kac(o.ad)}</span></a>`;
const serit = (baslik, idler) => idler.length ? `<h2>${baslik}</h2><div class="serit">${idler.map(i => kutu(bul(i))).join('')}</div>` : '';

function evCiz() {
  document.title = 'Alaz Oyun Sitesi | Ücretsiz 3B oyunlar';
  const q = kucuk(ara.value.trim());
  const turler = ['Hepsi', ...new Set(OYUNLAR.map(o => o.tur)), 'Telefonda oyna', 'Arkadaşla oyna'];
  const liste = OYUNLAR.filter(o => q ? kucuk(o.ad + ' ' + o.tur + ' ' + o.ozet).includes(q)
    : tur === 'Hepsi' || o.tur === tur || (tur === 'Telefonda oyna' && o.telefon) || (tur === 'Arkadaşla oyna' && o.cevrimici));
  const hepsi = !q && tur === 'Hepsi';
  ana.innerHTML = `<h1 class="gizli">Alaz Oyun Sitesi: ücretsiz 3B oyunlar</h1><nav class="turler" aria-label="Kategoriler">${turler.map(t => `<button class="tur" data-tur="${t}" aria-pressed="${!q && t === tur}">${t}</button>`).join('')}</nav>`
    + (liste.length ? `<div class="izgara">${liste.map(o => kutu(o, hepsi && o.buyuk)).join('')}</div>`
      : `<div class="bos"><p>“${kac(ara.value.trim())}” için oyun bulunamadı.</p><button class="dugme" data-temizle>Bütün oyunları göster</button></div>`)
    + (hepsi ? serit('Son oynadıkların', oku('son')) + serit('Favorilerin', oku('fav')) : '');
}

function oyunCiz(o) {
  document.title = o.ad + ' | Alaz Oyun Sitesi';
  const fav = oku('fav').includes(o.id);
  const dis = o.dis;
  const kunye = [o.tur, o.cihaz || (o.telefon ? 'Telefon ve bilgisayar' : 'Klavye gerekir'), o.cevrimici && 'Arkadaşla oynanır', dis && 'Kendi sitesinde açılır'].filter(Boolean).join(' · ');
  const benzer = [...OYUNLAR.filter(x => x !== o && x.tur === o.tur), ...OYUNLAR.filter(x => x !== o && x.tur !== o.tur)].slice(0, 8);
  ana.innerHTML = `<article class="oyun">
    <div class="sahne">${dis ? `<a class="perde" href="${o.adres}"` : '<button class="perde"'} aria-label="${kac(o.ad)}: oyna"><img src="kapak/${o.id}.webp" alt=""><b>${simge.oyna}Oyna</b>${dis ? '</a>' : '</button>'}<button class="cik" aria-label="Tam ekrandan çık">${simge.kapat}</button></div>
    <div class="cubuk"><h1>${kac(o.ad)}</h1>
      <button class="dugme fav" aria-pressed="${fav}">${simge.yildiz}<span>${fav ? 'Favorilerde' : 'Favorilere ekle'}</span></button>
      ${dis ? '' : `<button class="dugme tamEkran">${simge.tam}Tam ekran</button>`}</div>
    <div class="bilgi"><p>${kac(o.ozet)}</p>
      ${o.tuslar ? `<div class="tuslar">${o.tuslar.map(([t, a]) => `<span><kbd>${kac(t)}</kbd>${kac(a)}</span>`).join('')}</div>` : ''}
      ${o.not ? `<p>${kac(o.not)}</p>` : ''}
      <p class="kunye">${kunye}${o.yapan ? `<br>Yapan: <a href="${o.kaynak}" target="_blank" rel="noopener">${kac(o.yapan)}</a>` : ''}</p></div>
  </article>${serit('Bunları da dene', benzer.map(x => x.id))}`;
  const sahne = ana.querySelector('.sahne');

  const sonaYaz = () => yaz('son', [o.id, ...oku('son').filter(i => i !== o.id)].slice(0, 10));
  const baslat = () => {
    if (sahne.querySelector('iframe')) return;
    const f = document.createElement('iframe');
    f.src = o.adres; f.title = o.ad; f.allowFullscreen = true;
    f.allow = 'fullscreen; autoplay; gamepad; accelerometer; gyroscope; clipboard-write; screen-wake-lock';
    f.onload = () => { sahne.classList.add('hazir'); f.focus(); };
    setTimeout(() => sahne.classList.add('hazir'), 2500); // oyunun kendi açılış ekranı görünsün
    sahne.style.backgroundImage = `url(kapak/${o.id}.webp)`;
    sahne.querySelector('.perde').remove(); sahne.prepend(f);
    sonaYaz();
  };
  const tamAc = () => {
    baslat();
    // iPhone tam ekran iznini vermez; orada oyun bütün sayfayı kaplar.
    const yedek = () => { sahne.classList.add('tam'); document.body.classList.add('kilit'); };
    if (sahne.requestFullscreen) sahne.requestFullscreen().then(() => sahne.querySelector('iframe').focus(), yedek); else yedek();
  };
  sahne.querySelector('.perde').onclick = dis ? sonaYaz : () => matchMedia('(pointer: coarse)').matches ? tamAc() : baslat();
  sahne.querySelector('.cik').onclick = tamKapat;
  if (!dis) ana.querySelector('.tamEkran').onclick = tamAc;
  // Oyun sayfası açılınca kendiliğinden başlar; telefonda bütün ekranı kaplar.
  if (!dis) {
    baslat();
    if (matchMedia('(max-width: 759px), (max-height: 500px)').matches) { sahne.classList.add('tam'); document.body.classList.add('kilit'); }
  }
  ana.querySelector('.fav').onclick = e => {
    const l = oku('fav'), var_ = l.includes(o.id);
    yaz('fav', var_ ? l.filter(i => i !== o.id) : [o.id, ...l]);
    e.currentTarget.setAttribute('aria-pressed', !var_);
    e.currentTarget.querySelector('span').textContent = var_ ? 'Favorilere ekle' : 'Favorilerde';
  };
}
function tamKapat() { document.querySelector('.sahne.tam')?.classList.remove('tam'); document.body.classList.remove('kilit'); }

function ciz() {
  tamKapat();
  const m = location.hash.match(/^#\/oyun\/([\w-]+)$/), o = m && bul(m[1]);
  o ? oyunCiz(o) : evCiz();
  scrollTo(0, 0);
}
addEventListener('hashchange', ciz);
ara.addEventListener('input', () => { if (location.hash.startsWith('#/oyun/')) { history.pushState(null, '', '#/'); tamKapat(); } evCiz(); });
document.querySelector('.marka').onclick = () => { ara.value = ''; tur = 'Hepsi'; if (!location.hash.startsWith('#/oyun/')) evCiz(); };
document.getElementById('rastgele').onclick = () => {
  const simdi = location.hash.split('/')[2], dar = matchMedia('(pointer: coarse)').matches;
  const aday = OYUNLAR.filter(o => o.id !== simdi && !o.dis && (!dar || o.telefon));
  location.hash = '#/oyun/' + aday[Math.floor(Math.random() * aday.length)].id;
};
ana.addEventListener('click', e => {
  const d = e.target.closest('[data-dis]')?.dataset.dis;
  if (d) yaz('son', [d, ...oku('son').filter(i => i !== d)].slice(0, 10));
  const t = e.target.closest('[data-tur]');
  if (t) { tur = t.dataset.tur; ara.value = ''; const x = document.querySelector('.turler').scrollLeft; evCiz(); document.querySelector('.turler').scrollLeft = x; ana.querySelector('[aria-pressed=true]')?.focus({ preventScroll: true }); }
  if (e.target.closest('[data-temizle]')) { ara.value = ''; tur = 'Hepsi'; evCiz(); }
});
document.getElementById('lisansListe').innerHTML = OYUNLAR.filter(o => o.yapan).map(o => `<p><strong>${kac(o.ad)}</strong><br><a href="${o.kaynak}" target="_blank" rel="noopener">${kac(o.yapan)}</a>${o.lisans ? ` · ${kac(o.lisans)}` : ''}</p>`).join('')
  + '<p>Diğer oyunlar ALAZ’ın kendi oyunlarıdır. Kullandıkları 3B modellerin sahipleri her oyunun içindeki yapımcılar bölümünde yazar.</p>';
document.getElementById('yapanlar').onclick = () => document.getElementById('lisans').showModal();
ciz();
