const log = document.querySelector('#log');
const empty = document.querySelector('#log-empty');

function write(text) {
  const item = document.createElement('li');
  item.textContent = `${new Date().toLocaleTimeString('pl-PL')} · ${text}`;
  log.prepend(item);
  empty.hidden = true;
}

for (const ticker of document.querySelectorAll('coinfetti-gold-ticker')) {
  ticker.addEventListener('price-updated', (event) => {
    const { pricePerGram, date } = event.detail;
    write(`price-updated (${ticker.getAttribute('variant')}): ${pricePerGram} zł/g z ${date}`);
  });
}

for (const card of document.querySelectorAll('coinfetti-coin-card')) {
  card.addEventListener('coin-watched', (event) => {
    const { listingId, watched } = event.detail;
    card.toggleAttribute('watched', watched);
    write(`coin-watched: ${listingId} → ${watched ? 'obserwujesz' : 'nie obserwujesz'}`);
  });
  card.addEventListener('coin-open', (event) => {
    write(
      `coin-open: ${event.detail.listingId} (strona monety: /monety/${event.detail.listingId})`,
    );
  });
}
