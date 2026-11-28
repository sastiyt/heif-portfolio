(() => {
 'use strict';
 const triggers=[...document.querySelectorAll('[data-qr-pay]')];
 if(!triggers.length)return;
 const dialog=document.createElement('dialog');
 dialog.className='qr-pay-dialog';dialog.setAttribute('aria-labelledby','qr-pay-title');
 dialog.innerHTML=`<div class="qr-pay-head"><div><h2 id="qr-pay-title">QR PAY</h2><p>Scan with any UPI app</p></div><button type="button" class="qr-pay-close" aria-label="Close QR Pay"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div><div class="qr-pay-art" aria-busy="true"><p class="qr-pay-status" role="status">Loading QR card…</p><img alt="HEIF.WORK Scan and Pay card. UPI ID 9313113583@pthdfc" width="2172" height="2896" decoding="async" hidden></div><div class="qr-pay-upi"><span>UPI ID</span><span class="qr-pay-id">9313113583@pthdfc</span></div><div class="qr-pay-actions"><button type="button" data-copy-upi>Copy UPI ID</button><a href="assets/img/payments/heif-qr-pay.jpg" download="HEIF-QR-Pay.jpg">Save QR card</a></div><p class="qr-pay-feedback" role="status" aria-live="polite"></p>`;
 document.body.appendChild(dialog);
 const img=dialog.querySelector('img'),art=dialog.querySelector('.qr-pay-art'),status=dialog.querySelector('.qr-pay-status'),feedback=dialog.querySelector('.qr-pay-feedback');
 let loaded=false,opener=null;
 img.addEventListener('load',()=>{img.hidden=false;status.hidden=true;art.setAttribute('aria-busy','false');});
 img.addEventListener('error',()=>{loaded=false;art.setAttribute('aria-busy','false');status.hidden=false;status.textContent='Could not load the card. Reopen to retry, or use the UPI ID below.';});
 const open=event=>{
  opener=event.currentTarget;feedback.textContent='';dialog.showModal();
  if(!loaded){loaded=true;status.hidden=false;status.textContent='Loading QR card…';art.setAttribute('aria-busy','true');img.src='assets/img/payments/heif-qr-pay.jpg';}
 };
 triggers.forEach(trigger=>trigger.addEventListener('click',open));
 dialog.querySelector('.qr-pay-close').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();});
 dialog.addEventListener('close',()=>{opener?.focus({preventScroll:true});});
 dialog.querySelector('[data-copy-upi]').addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText('9313113583@pthdfc');feedback.textContent='UPI ID copied.';}
  catch{const selection=window.getSelection(),range=document.createRange();range.selectNodeContents(dialog.querySelector('.qr-pay-id'));selection.removeAllRanges();selection.addRange(range);feedback.textContent='Select and copy the UPI ID above.';}
 });
})();
