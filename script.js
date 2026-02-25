let charts = {};
let prevPrices = { btc: 0 };

async function initDashboard() {
    await updateData();
    setInterval(updateData, 60000); // 1 dakikada bir yenile
}

async function updateData() {
    try {
        // 1. Kripto Verileri
        const cryptoRes = await fetch('https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=bitcoin,ethereum,solana,binancecoin&price_change_percentage=24h');
        const cryptoData = await cryptoRes.json();

        // 2. Döviz Verileri
        const fxRes = await fetch('https://api.exchangerate-api.com/v4/latest/USD');
        const fxData = await fxRes.json();
        const usdTry = fxData.rates.TRY;
        const eurTry = usdTry / fxData.rates.EUR;

        // 3. Altın Verileri
        const goldRes = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=pax-gold&vs_currencies=usd');
        const goldData = await goldRes.json();
        const onsPrice = goldData['pax-gold'].usd;
        const gramGold = (onsPrice / 31.1035) * usdTry;

        // ARAYÜZ GÜNCELLEME
        const btc = cryptoData.find(c => c.id === 'bitcoin');
        updateUI('btc', btc.current_price, `$${btc.current_price.toLocaleString()}`, btc.price_change_percentage_24h);
        
        document.getElementById('usd-price').innerText = `${usdTry.toFixed(2)} TL`;
        document.getElementById('eur-price').innerText = `${eurTry.toFixed(2)} TL`;
        document.getElementById('gold-price').innerText = `${gramGold.toFixed(2)} TL`;
        document.getElementById('ons-price').innerText = `Ons: $${onsPrice.toLocaleString()}`;

        // Grafikleri Rastgele Simüle Et (Demo amaçlı anlık trend çizgisi)
        ['btc', 'usd', 'eur', 'gold'].forEach(id => {
            updateMiniChart(id, id === 'btc' ? btc.price_change_percentage_24h : 0.5);
        });

        // Tabloyu Güncelle
        const tableBody = document.getElementById('market-body');
        tableBody.innerHTML = cryptoData.map(coin => `
            <tr>
                <td>${coin.name}</td>
                <td>$${coin.current_price.toLocaleString()}</td>
                <td style="color:${coin.price_change_percentage_24h >=0 ? '#22c55e' : '#ef4444'}">%${coin.price_change_percentage_24h.toFixed(2)}</td>
                <td>$${(coin.market_cap / 1e9).toFixed(1)}B</td>
            </tr>
        `).join('');

        document.getElementById('last-update').innerText = `Son Güncelleme: ${new Date().toLocaleTimeString()}`;

    } catch (e) { console.error("Veri Hatası:", e); }
}

function updateUI(id, price, display, change) {
    const el = document.getElementById(`${id}-price`);
    if (prevPrices[id] > 0 && price !== prevPrices[id]) {
        const card = document.getElementById(`card-${id}`);
        card.classList.add(price > prevPrices[id] ? 'up-flash' : 'down-flash');
        setTimeout(() => card.classList.remove('up-flash', 'down-flash'), 1000);
    }
    el.innerText = display;
    if(document.getElementById(`${id}-change`)) {
        document.getElementById(`${id}-change`).innerText = `%${change.toFixed(2)}`;
    }
    prevPrices[id] = price;
}

function updateMiniChart(id, change) {
    const ctx = document.getElementById(`chart-${id}`).getContext('2d');
    if (charts[id]) charts[id].destroy();

    // Demo veri: Son 7 gün için küçük hareketler
    const data = Array.from({length: 10}, () => Math.floor(Math.random() * 10) + 50);

    charts[id] = new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.map((_, i) => i),
            datasets: [{
                data: data,
                borderColor: change >= 0 ? '#22c55e' : '#ef4444',
                borderWidth: 2,
                pointRadius: 0,
                fill: false,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: { x: { display: false }, y: { display: false } }
        }
    });
}

initDashboard();