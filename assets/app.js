// Helpers
const $ = (s,el=document)=>el.querySelector(s);
const $$ = (s,el=document)=>Array.from(el.querySelectorAll(s));
const KES = v => `KES ${Number(v||0).toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})}`;
const nights = (a,b)=> {
  const d1=new Date(a), d2=new Date(b);
  return Math.max(0, Math.round((d2 - d1)/(1000*60*60*24)));
};
const getQP = () => Object.fromEntries(new URLSearchParams(location.search));

// Tabs on hero
(function tabs(){
  const wrap = $('.tabs'); if(!wrap) return;
  const buttons = $$('button', wrap);
  const form = $('#searchForm');
  buttons.forEach(btn=>{
    btn.addEventListener('click', ()=>{
      buttons.forEach(b=>b.classList.remove('is-active'));
      btn.classList.add('is-active');
      form.dataset.mode = btn.dataset.tab;
    });
  });
})();

// Homepage search → redirect to reserve page with params
(function search(){
  const form = $('#searchForm'); if(!form) return;
  form.addEventListener('submit', e=>{
    e.preventDefault();
    const qp = new URLSearchParams({
      camp: form.camp.value,
      checkin: form.checkin.value,
      checkout: form.checkout.value,
      guests: form.guests.value
    });
    location.href = `reserve.html?${qp.toString()}`;
  });
})();

// Reservation form logic (price calc + save to localStorage)
(function reservation(){
  const form = $('#reserveForm'); if(!form) return;
  const pricePerNight = 11000; // KES per tent per night (adjust later from WP)
  const totalEl = $('#total');
  const sumIn = $('#sum-in'), sumOut = $('#sum-out'), sumGuests = $('#sum-guests'), sumTotal = $('#sum-total');
  const qp = getQP();

  // prefill from query params
  if(qp.checkin) form.checkin.value = qp.checkin;
  if(qp.checkout) form.checkout.value = qp.checkout;
  if(qp.guests) form.num_guests.value = qp.guests;

  const recalc = () => {
    const n = nights(form.checkin.value, form.checkout.value);
    const tents = Math.max(1, +form.num_tents.value||1);
    const total = n * tents * pricePerNight;
    totalEl.textContent = KES(total);
    if(sumIn) sumIn.textContent = form.checkin.value || '-';
    if(sumOut) sumOut.textContent = form.checkout.value || '-';
    if(sumGuests) sumGuests.textContent = `${form.num_guests.value||1} Guest${(+form.num_guests.value||1)>1?'s':''}`;
    if(sumTotal) sumTotal.textContent = KES(total);
  };
  ['input','change'].forEach(evt => $$('#reserveForm input, #reserveForm select').forEach(el=>el.addEventListener(evt,recalc)));
  recalc();

  form.addEventListener('submit', e=>{
    e.preventDefault();
    // simple validation
    if(!form.checkin.value || !form.checkout.value) return alert('Please pick your dates.');
    if(nights(form.checkin.value, form.checkout.value) <= 0) return alert('Check-out must be after check-in.');

    const data = {
      camp: qp.camp || 'Luxury Tents',
      checkin: form.checkin.value,
      checkout: form.checkout.value,
      num_tents: +form.num_tents.value || 1,
      num_guests: +form.num_guests.value || 2,
      guest_name: form.guest_name.value,
      guest_email: form.guest_email.value,
      guest_phone: form.guest_phone.value,
      guest_id: form.guest_id.value,
      total: $('#total').textContent
    };
    localStorage.setItem('reservation', JSON.stringify(data));
    location.href = 'confirm.html';
  });
})();

// Confirmation modal
(function confirm(){
  const box = $('#confirmBox'); if(!box) return;
  const data = JSON.parse(localStorage.getItem('reservation')||'{}');
  if(!data.checkin){ box.innerHTML = '<p style="color:#fff">No reservation found.</p>'; return; }
  $('#c-camp').textContent = data.camp;
  $('#c-in').textContent = data.checkin;
  $('#c-out').textContent = data.checkout;
  $('#c-guests').textContent = data.num_guests;
  $('#c-tents').textContent = data.num_tents;
  $('#c-total').textContent = data.total;
})();

document.getElementById('ft-year') && (document.getElementById('ft-year').textContent = new Date().getFullYear());