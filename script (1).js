// Mobile nav toggle
document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if(toggle && links){
    toggle.addEventListener('click', () => {
      links.classList.toggle('open');
    });
  }

  // FAQ accordion
  document.querySelectorAll('.faq-item h3').forEach(h => {
    h.addEventListener('click', () => {
      h.closest('.faq-item').classList.toggle('open');
    });
  });

  // Quote widget (customer-facing, simplified — no configurable business rules exposed)
  const bands = [
    {min:0, max:10, rate:20.50},
    {min:10, max:20, rate:20.25},
    {min:20, max:30, rate:19.99},
    {min:30, max:40, rate:19.75},
    {min:40, max:50, rate:19.50},
    {min:50, max:60, rate:19.25},
  ];
  const MIN_CHARGE = 10.25;
  const ALCOHOL_RATE_KES = 575;
  const FX = 129.5;

  // Fixed markup tiers (matches ShipMint's agreed pricing)
  const TIER1_MAX_USD = 70, TIER1_FEE_USD = 5;
  const TIER2_MAX_USD = 80, TIER2_FEE_USD = 7;
  const TIER3_MAX_KES = 15000, TIER3_FEE_KES = 1000;
  const TIER4_FEE_KES = 1500;

  function fmtKES(n){
    return 'KES ' + n.toLocaleString('en-KE', {maximumFractionDigits:0});
  }

  const priceInput = document.getElementById('q-price');
  const weightInput = document.getElementById('q-weight');
  const catInput = document.getElementById('q-category');

  function calcQuote(){
    if(!priceInput) return;
    const price = parseFloat(priceInput.value) || 0;
    const weight = parseFloat(weightInput.value) || 0;
    const category = catInput.value;

    const itemKES = price * FX;
    let shippingKES = 0;

    if(category === 'alcohol'){
      shippingKES = weight * ALCOHOL_RATE_KES;
    } else {
      if(weight <= 0.5){
        shippingKES = MIN_CHARGE * FX;
      } else {
        let band = bands.find(b => weight > b.min && weight <= b.max) || bands[weight > 60 ? bands.length-1 : 0];
        let usd = Math.max(weight * band.rate, MIN_CHARGE);
        shippingKES = usd * FX;
      }
    }

    let markupKES;
    if(price <= TIER1_MAX_USD) markupKES = TIER1_FEE_USD * FX;
    else if(price <= TIER2_MAX_USD) markupKES = TIER2_FEE_USD * FX;
    else if(itemKES <= TIER3_MAX_KES) markupKES = TIER3_FEE_KES;
    else markupKES = TIER4_FEE_KES;

    const total = itemKES + shippingKES + markupKES;

    document.getElementById('q-out-item').textContent = fmtKES(itemKES);
    document.getElementById('q-out-ship').textContent = fmtKES(shippingKES);
    document.getElementById('q-out-fee').textContent = fmtKES(markupKES);
    document.getElementById('q-out-total').textContent = fmtKES(total);
  }

  [priceInput, weightInput, catInput].forEach(el => {
    if(el){
      el.addEventListener('input', calcQuote);
      el.addEventListener('change', calcQuote);
    }
  });
  calcQuote();
});
