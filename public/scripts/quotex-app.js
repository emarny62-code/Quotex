
/* === Script Block 1 === */

(function(){
  function init(){
    const inp=document.getElementById('invest-inp');
    const unit=document.getElementById('invest-unit');
    const wrap=inp&&inp.closest('.invest-amount-inline');
    if(!inp||!unit||!wrap) return;
    let measure=document.getElementById('investment-amount-stable-measure-v87');
    if(!measure){
      measure=document.createElement('span');
      measure.id='investment-amount-stable-measure-v87';
      measure.setAttribute('aria-hidden','true');
      Object.assign(measure.style,{position:'fixed',left:'-10000px',top:'-10000px',visibility:'hidden',whiteSpace:'pre',width:'auto',height:'auto',margin:'0',padding:'0',border:'0'});
      document.body.appendChild(measure);
    }
    function sync(){
      const value=String(inp.value==null?'':inp.value).replace(/[^0-9.-]/g,'')||'1';
      const cs=getComputedStyle(inp);
      measure.style.fontFamily=cs.fontFamily;
      measure.style.fontSize=cs.fontSize;
      measure.style.fontWeight=cs.fontWeight;
      measure.style.letterSpacing=cs.letterSpacing;
      measure.style.lineHeight=cs.lineHeight;
      measure.textContent=value;
      const w=Math.max(1,Math.ceil(measure.getBoundingClientRect().width));
      inp.style.setProperty('width',w+'px','important');
      inp.style.setProperty('min-width',w+'px','important');
    }
    window.syncInvestmentAmountStableV87=sync;
    inp.addEventListener('input',sync);
    inp.addEventListener('change',sync);
    sync();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();



/* === Script Block 2 === */

(function(){
  function initAuthUI(){
    var root=document.getElementById('auth-page');
    if(!root || root.dataset.authUiReady==='1') return;

    // Password eye buttons
    root.querySelectorAll('.video-field-password .video-eye').forEach(function(eye){
      if(eye.dataset.ready==='1') return;
      var input=eye.parentElement && eye.parentElement.querySelector('input');
      if(!input) return;
      function toggle(){
        var show=input.type==='password';
        input.type=show?'text':'password';
        eye.classList.toggle('visible',show);
        eye.setAttribute('aria-label',show?'Hide password':'Show password');
      }
      eye.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();toggle();});
      eye.addEventListener('keydown',function(e){
        if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();toggle();}
      });
      eye.dataset.ready='1';
    });

    // Country selector: names only. Bangladesh is selected by default.
    // First tap only opens the list (no keyboard). Second tap enables the
    // input/focus so the mobile keyboard can be opened intentionally.
    var input=document.getElementById('countrySearch');
    var drop=document.getElementById('countryDropdown');
    var sel=document.getElementById('reg-country');
    var countries=[
      ['Bangladesh','BD'],['India','IN'],['Pakistan','PK'],['United States','US'],
      ['United Kingdom','GB'],['Nigeria','NG'],['Brazil','BR'],['Germany','DE']
    ];
    if(input && drop && sel && input.dataset.ready!=='1'){
      var countryTyping=false;
      function render(v,open){
        v=String(v||'').toLowerCase().trim();
        var rows=countries.filter(function(c){return !v||c[0].toLowerCase().indexOf(v)>=0;});
        drop.innerHTML=rows.map(function(c){return '<div class="country-option" role="option" data-code="'+c[1]+'" data-name="'+c[0]+'"><span>'+c[0]+'</span></div>';}).join('') || '<div class="country-empty">No country found</div>';
        if(open!==false){drop.classList.add('open');drop.style.display='block';input.setAttribute('aria-expanded','true');}
      }
      function close(){drop.classList.remove('open');drop.style.display='none';input.setAttribute('aria-expanded','false');}
      function enableTyping(){
        countryTyping=true;
        input.removeAttribute('readonly');
        input.focus({preventScroll:true});
        try{input.setSelectionRange(input.value.length,input.value.length);}catch(e){}
      }
      input.value='Bangladesh'; sel.value='BD'; input.setAttribute('readonly','readonly');
      render('',false);
      input.addEventListener('click',function(e){
        e.stopPropagation();
        if(!countryTyping){
          if(drop.classList.contains('open')){
            enableTyping();
            render(input.value);
            return;
          }
          render('');
          input.setAttribute('readonly','readonly');
          return;
        }
        render(input.value);
      });
      input.addEventListener('focus',function(e){
        if(!countryTyping){e.preventDefault();input.blur();return;}
        render(input.value);
      });
      input.addEventListener('input',function(){if(countryTyping) render(input.value);});
      drop.addEventListener('click',function(e){
        var row=e.target.closest('.country-option');
        if(!row) return;
        input.value=row.dataset.name; sel.value=row.dataset.code;
        countryTyping=false; input.setAttribute('readonly','readonly');
        close();
      });
      document.addEventListener('click',function(e){
        if(!input.contains(e.target)&&!drop.contains(e.target)){
          countryTyping=false; input.setAttribute('readonly','readonly'); close();
        }
      });
      input.dataset.ready='1';
    }

    // Keep the custom agreement checkbox synchronized with its real input.
    root.querySelectorAll('.video-check input').forEach(function(i){
      if(i.dataset.ready==='1') return;
      i.addEventListener('change',function(){
        i.parentElement.classList.toggle('checked',i.checked);
        if(i.closest('#tab-registration') || i.closest('#reg-form')) updateRegistrationButtonState();
      });
      i.dataset.ready='1';
    });

    // Promo Apply button becomes active-looking only while the promo field has text.
    root.querySelectorAll('.video-promo').forEach(function(box){
      var promoInput=box.querySelector('input');
      if(!promoInput) return;
      function syncPromoState(){box.classList.toggle('has-value',promoInput.value.trim().length>0);}
      syncPromoState();
      if(promoInput.dataset.promoStateReady!=='1'){
        promoInput.addEventListener('input',syncPromoState);
        promoInput.addEventListener('change',syncPromoState);
        promoInput.dataset.promoStateReady='1';
      }
    });

    // Non-functional visual-only links/buttons must not navigate away.
    root.querySelectorAll('.video-promo button').forEach(function(b){
      if(b.dataset.ready==='1') return;
      b.addEventListener('click',function(e){e.preventDefault();});
      b.dataset.ready='1';
    });

    // Google button feedback so tapping it guides users to email login/registration instead of appearing dead.
    root.querySelectorAll('.video-google').forEach(function(btn){
      if(btn.dataset.ready==='1') return;
      btn.addEventListener('click',function(e){
        e.preventDefault();
        var isReg=!!btn.closest('#reg-form');
        var errTarget=document.getElementById(isReg?'reg-err':'login-err');
        var msg='Google Sign-In is unavailable right now. Please continue with your Email and Password.';
        if(typeof showAuthErrorTemporarily==='function' && errTarget) showAuthErrorTemporarily(errTarget, msg);
        if(typeof toast==='function') toast(msg, 'info');
        var emailFocus=document.getElementById(isReg?'reg-email':'login-email');
        if(emailFocus){ try{ emailFocus.focus(); }catch(_e){} }
      });
      btn.dataset.ready='1';
    });

    var regBox=document.getElementById('tab-registration') || document.getElementById('reg-form');
    if(regBox && regBox.dataset.regStateReady!=='1'){
      regBox.addEventListener('change',function(e){
        if(e.target && e.target.matches('.video-check-row input[type=checkbox]')){
          e.target.parentElement.classList.toggle('checked',e.target.checked);
          updateRegistrationButtonState();
        }
      });
      regBox.dataset.regStateReady='1';
    }
    root.dataset.authUiReady='1';
    updateRegistrationButtonState();
    switchAuthTab('login');
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',initAuthUI,{once:true});
  else initAuthUI();
})();



/* === Script Block 3 === */

(function(){
  function updateRegistrationFooter(){
    var footer=document.getElementById('registration-quotex-footer');
    var page=document.getElementById('auth-page');
    if(!footer || !page || !document.documentElement.classList.contains('registration-scroll')){
      if(footer) footer.classList.remove('registration-footer-revealed');
      return;
    }
    var max=Math.max(0,page.scrollHeight-page.clientHeight);
    var y=page.scrollTop;
    /* Reveal only when the user has reached the bottom portion of Registration. */
    var atBottom=(max<=8 || y>=max-12);
    footer.classList.toggle('registration-footer-revealed',atBottom);
  }
  function bind(){
    var page=document.getElementById('auth-page');
    if(page){ page.addEventListener('scroll',updateRegistrationFooter,{passive:true}); }
    window.addEventListener('resize',updateRegistrationFooter,{passive:true});
    updateRegistrationFooter();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',bind,{once:true}); else bind();
  window.addEventListener('load',updateRegistrationFooter,{once:true});
})();



/* === Script Block 4 === */

      (function(){
        var b=document.getElementById('jump-live-btn');
        if(!b) return;
        function go(e){
          if(e){ e.preventDefault(); e.stopPropagation(); if(e.stopImmediatePropagation) e.stopImmediatePropagation(); }
          if(typeof jumpToLiveCandle==='function') jumpToLiveCandle(e);
        }
        b.addEventListener('pointerup',go,{capture:true});
        b.addEventListener('click',go,{capture:true});
        b.addEventListener('touchend',go,{capture:true,passive:false});
      })();
      


/* === Script Block 5 === */

// ============================================================
// FULL JAVASCRIPT — COMPLETE FIXED VERSION
// ============================================================

// ── STORAGE ──
function _getStoreKey(){
  try{
    var base = JSON.parse(localStorage.getItem('qx_store')||'{}');
    var email = base.loggedIn || base.currentUserEmail || '';
    if(email) return 'qx_store_' + email.replace(/[^a-z0-9]/gi,'_').toLowerCase();
  }catch(e){}
  return 'qx_store';
}
function _demoBalanceKey(email){
  return 'qx_demo_balance_'+String(email||'').toLowerCase().replace(/[^a-z0-9]/gi,'_');
}
// Dedicated Live-balance persistence. This is intentionally separate from the
// general store so a refresh during/after an Entry cannot fall back to an old
// zero balance while Firebase is still bootstrapping.
function _liveBalanceKey(email){
  return 'qx_live_balance_'+String(email||'').toLowerCase().replace(/[^a-z0-9]/gi,'_');
}
function _getSavedLiveBalance(email, fallback){
  try{
    var em=String(email||'').toLowerCase();
    if(em){
      var raw=localStorage.getItem(_liveBalanceKey(em));
      if(raw){
        var d=JSON.parse(raw);
        if(d && Number.isFinite(Number(d.balance))) return Number(d.balance);
      }
    }
  }catch(e){}
  var n=Number(fallback);
  return Number.isFinite(n) ? n : 0;
}
function _persistLiveBalance(email, value, stamp){
  var n=Number(value);
  if(!Number.isFinite(n) || n<0) return;
  try{
    var ts=Number(stamp)||0;
    localStorage.setItem(_liveBalanceKey(email), JSON.stringify({balance:Math.round(n*100)/100,ts:ts}));
  }catch(e){}
}
function _getLiveBalanceStamp(email){
  try{
    var raw=localStorage.getItem(_liveBalanceKey(email));
    if(raw){ var d=JSON.parse(raw); return Number(d&&d.ts)||0; }
  }catch(e){}
  return 0;
}
function _getSavedDemoBalance(email, fallback){
  try{
    var em=String(email||'').toLowerCase();
    if(em){
      var raw=localStorage.getItem(_demoBalanceKey(em));
      if(raw){
        var d=JSON.parse(raw);
        if(d && Number.isFinite(Number(d.balance))) return Number(d.balance);
      }
    }
  }catch(e){}
  var n=Number(fallback);
  return Number.isFinite(n) ? n : 10000;
}
function _persistDemoBalance(email, value, stamp){
  var n=Number(value);
  if(!Number.isFinite(n) || n<0) return;
  try{
    var ts=Number(stamp)||Date.now();
    localStorage.setItem(_demoBalanceKey(email), JSON.stringify({balance:Math.round(n*100)/100,ts:ts}));
  }catch(e){}
}
function _markDemoBalanceChanged(email, value){
  var n=Number(value);
  if(!Number.isFinite(n) || n<0) return 0;
  var ts=Date.now();
  try{
    STORE.demoBalUpdatedAt=ts;
    _persistDemoBalance(email,n,ts);
  }catch(e){}
  return ts;
}
function _getDemoBalanceStamp(email){
  try{
    var raw=localStorage.getItem(_demoBalanceKey(email));
    if(raw){ var d=JSON.parse(raw); return Number(d&&d.ts)||0; }
  }catch(e){}
  return 0;
}

function loadStore(){
  try{
    var _authState='';
    var _savedAuth=null;
    var _savedAuthEmail='';
    try{
      _authState=localStorage.getItem('qx_auth_state_v1')||'';
      _savedAuth=JSON.parse(localStorage.getItem('qx_logged_in')||'null');
      _savedAuthEmail=String(_savedAuth&&_savedAuth.email||'').trim();
    }catch(_eAuthRead){ _savedAuth=null; _savedAuthEmail=''; }
    // A deliberate Logout removes qx_logged_in. Otherwise the durable login
    // marker is the source of truth across refreshes and browser re-entry.
    if(_authState==='logged_out' && !_savedAuthEmail){
      var _loggedOut=JSON.parse(localStorage.getItem('qx_store')||'{}');
      _loggedOut.loggedIn=''; _loggedOut.currentUserEmail='';
      delete _loggedOut.liveBal; delete _loggedOut.liveBalUpdatedAt;
      delete _loggedOut.demoBal; delete _loggedOut.demoBalUpdatedAt;
      delete _loggedOut.selectedAcc;
      return _loggedOut;
    }
    var key = _savedAuthEmail
      ? 'qx_store_' + _savedAuthEmail.replace(/[^a-z0-9]/gi,'_').toLowerCase()
      : _getStoreKey();
    var data = JSON.parse(localStorage.getItem(key)||'{}');
    var base = JSON.parse(localStorage.getItem('qx_store')||'{}');
    if(_savedAuthEmail){
      data.loggedIn=_savedAuthEmail;
      data.currentUserEmail=_savedAuthEmail;
      try{ localStorage.setItem('qx_auth_state_v1','logged_in'); }catch(_eAuthStateRestore){}
    }
    // Dedicated refresh-safe account state. Demo balance and selected account
    // are restored before any Firebase/bootstrap code can replace them.
    try{
      var _em = String((data.loggedIn||data.currentUserEmail||base.loggedIn||base.currentUserEmail||'')).toLowerCase();
      if(_em){
        var _savedDemo=_getSavedDemoBalance(_em, NaN);
        if(Number.isFinite(_savedDemo)){ data.demoBal=_savedDemo; data.demoBalUpdatedAt=_getDemoBalanceStamp(_em); }
        var _savedLive=_getSavedLiveBalance(_em, NaN);
        var _savedLiveTs=_getLiveBalanceStamp(_em);
        var _storedLiveTs=Math.max(Number(data.liveBalUpdatedAt)||0,Number(data.balanceUpdatedAt)||0);
        if(Number.isFinite(_savedLive) && _savedLiveTs>=_storedLiveTs){ data.liveBal=_savedLive; data.liveBalUpdatedAt=_savedLiveTs; data.balanceUpdatedAt=Math.max(Number(data.balanceUpdatedAt)||0,_savedLiveTs); }
        var _ak='qx_selected_account_'+_em.replace(/[^a-z0-9]/gi,'_');
        var _as=localStorage.getItem(_ak);
        if(_as==='demo'||_as==='live') data.selectedAcc=_as;
      }
    }catch(e){}
    // Never hydrate account-specific values from the shared bootstrap store.
    // That store may belong to the previously logged-in account. Only retain
    // non-sensitive market preferences as a fallback; balances and account
    // selection are restored exclusively from this account's own store/keys.
    if(base.selectedAsset && !data.selectedAsset) data.selectedAsset = base.selectedAsset;
    if(base.selectedAssetTab && !data.selectedAssetTab) data.selectedAssetTab = base.selectedAssetTab;
    if(!data.loggedIn){
      try{
        var savedAuth = _savedAuth || JSON.parse(localStorage.getItem('qx_logged_in')||'null');
        var savedEmail=String(savedAuth&&savedAuth.email||'').trim();
        if(savedEmail){
          data.loggedIn = savedEmail;
          data.currentUserEmail = savedEmail;
        }
      }catch(e){}
    }
    return data;
  }catch(e){return {};}
}
function saveStore(data){
  try{
    var email = data.loggedIn || data.currentUserEmail || '';
    var key = email ? 'qx_store_' + email.replace(/[^a-z0-9]/gi,'_').toLowerCase() : 'qx_store';
    localStorage.setItem(key, JSON.stringify(data));
    var base = JSON.parse(localStorage.getItem('qx_store')||'{}');
    if(Object.prototype.hasOwnProperty.call(data,'loggedIn')) base.loggedIn = data.loggedIn || '';
    if(Object.prototype.hasOwnProperty.call(data,'currentUserEmail')) base.currentUserEmail = data.currentUserEmail || '';
    // Keep a durable browser-local login marker. It is intentionally removed
    // only by the explicit Logout action, so refresh/re-entry restores this user.
    if(email){
      localStorage.setItem('qx_logged_in', JSON.stringify({email:email,ts:Date.now()}));
      localStorage.setItem('qx_auth_state_v1','logged_in');
    }
    // Account selection and balances must never be mirrored to the shared
    // bootstrap record, because a different login could inherit those values.
    // Keep only harmless market preferences globally for compatibility.
    if(data.selectedAsset) base.selectedAsset = data.selectedAsset;
    if(data.selectedAssetTab) base.selectedAssetTab = data.selectedAssetTab;
    delete base.selectedAcc;
    delete base.liveBal;
    delete base.liveBalUpdatedAt;
    delete base.demoBal;
    delete base.demoBalUpdatedAt;
    // Demo balance is intentionally kept in a dedicated per-user key so a
    // refresh/Firebase bootstrap can never fall back to the default $10,000.
    if(email && Number.isFinite(Number(data.demoBal))){
      // Preserve the real balance-change timestamp. Ordinary saveStore() calls
      // must not make an old local balance look newer than Firebase on another device.
      var _dbStamp = Number(data.demoBalUpdatedAt)||Number(STORE.demoBalUpdatedAt)||_getDemoBalanceStamp(email)||0;
      _persistDemoBalance(email, Number(data.demoBal), _dbStamp);
    }
    if(email && Number.isFinite(Number(data.liveBal))){
      var _lbStamp = Number(data.liveBalUpdatedAt)||Number(data.balanceUpdatedAt)||Number(STORE.liveBalUpdatedAt)||_getLiveBalanceStamp(email)||0;
      _persistLiveBalance(email, Number(data.liveBal), _lbStamp);
    }
    if(email && (data.selectedAcc==='demo'||data.selectedAcc==='live')){
      localStorage.setItem('qx_selected_account_'+email.replace(/[^a-z0-9]/gi,'_'), String(data.selectedAcc));
    }
    localStorage.setItem('qx_store', JSON.stringify(base));
    try{ if(typeof _saveOpenTradesDurable==='function') _saveOpenTradesDurable(); }catch(_e){}
  }catch(e){}
}
function clearUserStore(email){
  if(!email) return;
  var key = 'qx_store_' + email.replace(/[^a-z0-9]/gi,'_').toLowerCase();
  localStorage.removeItem(key);
}

// Persist the exact local balance separately so an in-progress trade can never
// be replaced by an older Firebase/account snapshot after a page refresh.
function saveTradeBalanceSnapshot(){
  try{
    var email=(STORE.currentUserEmail||STORE.loggedIn||'').toLowerCase();
    if(!email || !S || !S.bals) return;
    var open=(S.openTrades||[]).filter(function(t){return t&&t.status==='open';}).map(function(t){
      return {
        id:String(t.id),dir:t.dir||'',acc:t.acc||'live',isDemo:t.isDemo===true,
        amount:Number(t.amount)||0,price:Number(t.price)||0,entryPrice:Number(t.entryPrice||t.price)||0,
        asset:t.asset||'',pay:Number(t.pay)||0,status:'open',userEmail:t.userEmail||email,
        openedAt:t.openedAt||'',openedAtMs:Number(t.openedAtMs)||0,
        entryCandleTime:Number(t.entryCandleTime)||0,endTime:Number(t.endTime)||0,endTimeMs:Number(t.endTimeMs)||0,
        durationSec:Number(t.durationSec)||0,openTime:Number(t.openTime)||0
      };
    });
    var liveNow=Number(S.bals.live)||0;
    var demoNow=(Number.isFinite(Number(S.bals.demo)) ? Number(S.bals.demo) : 10000);
    var key='qx_trade_balance_'+email.replace(/[^a-z0-9]/gi,'_');
    var previous=null;
    try{ previous=JSON.parse(localStorage.getItem(key)||'null'); }catch(_ePrev){}
    var previousTrades=Array.isArray(previous&&previous.trades)?previous.trades:[];
    var liveChanged=!previous || Number(previous.live)!==liveNow;
    var demoChanged=!previous || Number(previous.demo)!==demoNow;
    var stateChanged=liveChanged || demoChanged ||
      Number(previous.pending||0)!==open.length || JSON.stringify(previousTrades)!==JSON.stringify(open);
    var ts=stateChanged ? Date.now() : (Number(previous&&previous.ts)||Number(STORE.balanceUpdatedAt)||Date.now());
    if(stateChanged) {
      STORE.balanceUpdatedAt=Math.max(Number(STORE.balanceUpdatedAt)||0, ts);
      if(liveChanged){
        STORE.liveBalUpdatedAt=Math.max(Number(STORE.liveBalUpdatedAt)||0, ts);
      }
      if(demoChanged){
        STORE.demoBalUpdatedAt=Math.max(Number(STORE.demoBalUpdatedAt)||0, ts);
      }
    }
    else STORE.balanceUpdatedAt=Math.max(Number(STORE.balanceUpdatedAt)||0, Number(previous&&previous.balanceUpdatedAt)||ts);
    localStorage.setItem(key, JSON.stringify({
      live:liveNow, demo:demoNow, pending:open.length, trades:open, ts:ts,
      balanceUpdatedAt:Number(STORE.balanceUpdatedAt)||ts, version:7
    }));
  }catch(e){}
}
// V31: refresh-safe balance journal.  Every real local balance mutation gets a
// small per-user journal entry.  On refresh, Firebase is accepted only when its
// authoritative timestamp is newer; otherwise the last local mutation is
// restored and safely published with a timestamp compare, so an old payload can
// never put the stake/payout back after a hard refresh.
function _balanceGuardKey(email){
  return 'qx_balance_guard_'+String(email||'').toLowerCase().replace(/[^a-z0-9]/gi,'_');
}
function _saveBalanceGuard(email){
  try{
    email=String(email||'').toLowerCase(); if(!email||!S||!S.bals) return;
    var live=Number(S.bals.live), demo=Number(S.bals.demo);
    if(!Number.isFinite(live)||!Number.isFinite(demo)) return;
    var prev=null, key=_balanceGuardKey(email);
    try{prev=JSON.parse(localStorage.getItem(key)||'null');}catch(e){}
    var liveChanged=!prev || Number(prev.live)!==live;
    var demoChanged=!prev || Number(prev.demo)!==demo;
    var changed=liveChanged || demoChanged;
    var ts=changed?Date.now():Math.max(Number(prev.ts)||0,Number(STORE.balanceUpdatedAt)||0);
    localStorage.setItem(key,JSON.stringify({live:Math.round(live*100)/100,demo:Math.round(demo*100)/100,ts:ts,source:'user'}));
    STORE.balanceUpdatedAt=Math.max(Number(STORE.balanceUpdatedAt)||0,ts);
    if(liveChanged) STORE.liveBalUpdatedAt=Math.max(Number(STORE.liveBalUpdatedAt)||0,ts);
    if(demoChanged) STORE.demoBalUpdatedAt=Math.max(Number(STORE.demoBalUpdatedAt)||0,ts);
  }catch(e){}
}
function _getBalanceGuard(email){
  try{
    var raw=localStorage.getItem(_balanceGuardKey(email));
    if(raw){var g=JSON.parse(raw); if(g&&Number.isFinite(Number(g.live))&&Number.isFinite(Number(g.demo))) return g;}
  }catch(e){}
  return null;
}
async function _restoreRefreshSafeBalance(email){
  try{
    email=String(email||'').toLowerCase(); if(!email) return false;
    // Reconcile interrupted entry/settlement operations BEFORE painting Firebase's
    // current balance. This prevents the old pre-trade balance flashing briefly
    // on screen after refresh, then jumping when the pending operation is replayed.
    if(fbDb && typeof _replayPendingBalanceOps==='function'){
      try{ await _replayPendingBalanceOps(email); }catch(_eReplayBeforePaint){}
    }
    if(fbDb){
      var snap=await fbDb.ref('qx_user_balances/'+uKey(email)).get();
      if(snap.exists()){
        var auth=snap.val()||{};
        var authTs=Math.max(Number(auth.liveBalUpdatedAt)||0,Number(auth.demoBalUpdatedAt)||0,Number(auth.balanceUpdatedAt)||0);
        var al=Number(auth.liveBal), ad=Number(auth.demoBal);
        if(Number.isFinite(al)){
          S.bals.live=al; STORE.liveBal=al;
          STORE.liveBalUpdatedAt=Number(auth.liveBalUpdatedAt)||authTs||0;
          _persistLiveBalance(email,al,STORE.liveBalUpdatedAt);
        }
        if(Number.isFinite(ad)){
          S.bals.demo=ad; STORE.demoBal=ad;
          STORE.demoBalUpdatedAt=Number(auth.demoBalUpdatedAt)||Number(auth.balanceUpdatedAt)||0;
          _persistDemoBalance(email,ad,STORE.demoBalUpdatedAt||0);
        }
        STORE.balanceUpdatedAt=Math.max(Number(STORE.balanceUpdatedAt)||0,authTs);
        STORE._authoritativeBalancesLoaded=true;
        updateBal(); updateWithdrawalSection(); saveStore(STORE);
        return true;
      }
    }
    // If the authoritative node does not exist yet, a local value may be used
    // only as a temporary bootstrap display. It is never pushed to Firebase.
    var g=_getBalanceGuard(email);
    if(g && Number.isFinite(Number(g.live)) && Number.isFinite(Number(g.demo))){
      S.bals.live=Number(g.live); S.bals.demo=Number(g.demo);
      STORE.liveBal=S.bals.live; STORE.demoBal=S.bals.demo;
      // Keep UI in Syncing state until the Firebase account balance is confirmed.
      updateBal();
      return false;
    }
    return false;
  }catch(e){console.warn('[BAL] refresh guard:',e&&e.message||e);return false;}
}


function restoreTradeBalanceSnapshot(){
  try{
    var email=(STORE.currentUserEmail||STORE.loggedIn||'').toLowerCase();
    if(!email || !S) return false;
    var key='qx_trade_balance_'+email.replace(/[^a-z0-9]/gi,'_');
    var raw=localStorage.getItem(key);
    if(!raw) return false;
    var snap=JSON.parse(raw);
    if(!snap) return false;
    var now=Math.floor(Date.now()/1000);
    // IMPORTANT: this journal is for OPEN TRADES only. Balance is never restored
    // from this local snapshot because qx_user_balances is the single durable
    // source of truth. This prevents an old $8.11 snapshot from replacing a
    // current Firebase balance such as $5.50 after refresh/login.
    var snapTrades=Array.isArray(snap.trades)?snap.trades.filter(function(t){
      return t && t.status==='open' && t.id && !_isCancelledTrade(t.id) && Number(t.endTime||0)>now;
    }):[];
    var current=(S.openTrades||[]).filter(function(t){return t&&t.status==='open'&&!_isCancelledTrade(t.id);});
    var byId={};
    current.forEach(function(t){byId[String(t.id)]=t;});
    snapTrades.forEach(function(t){ byId[String(t.id)]=Object.assign({},byId[String(t.id)]||{},t); });
    S.openTrades=Object.keys(byId).map(function(k){return byId[k];});
    STORE.pendingTradeBalance=S.openTrades.length>0;
    return S.openTrades.length>0;
  }catch(e){ console.warn('[TRADE] restore open-trade journal:',e&&e.message||e); }
  return false;
}
let STORE = loadStore();

// ── CONSTANTS & DEVICE LOCK SYSTEM ──
const ADM_USER = 'limonabc123';
const ADM_PASS = '12345678';
const QX_GLOBAL_TX_LOCAL_KEY = 'qx_global_transactions_local';
const QX_LOCAL_BALANCES_KEY = 'qx_user_balances_local';
let _qxAdminToken = (function(){ try{ return localStorage.getItem('qx_adm_token_v1')||''; }catch(_e){ return ''; } })();
let _qxUserToken = (function(){ try{ return localStorage.getItem('qx_user_token_v1')||''; }catch(_e){ return ''; } })();
let _admPollTimer = null;
let _userSyncPollTimer = null;

function _setQxAdminToken(tok){
  _qxAdminToken = String(tok||'');
  try{
    if(_qxAdminToken) localStorage.setItem('qx_adm_token_v1', _qxAdminToken);
    else localStorage.removeItem('qx_adm_token_v1');
  }catch(_e){}
}
function _setQxUserToken(tok){
  _qxUserToken = String(tok||'');
  try{
    if(_qxUserToken) localStorage.setItem('qx_user_token_v1', _qxUserToken);
    else localStorage.removeItem('qx_user_token_v1');
  }catch(_e){}
}
async function _ensureUserServerSession(email){
  var norm=typeof normalizeLoginEmail==='function' ? normalizeLoginEmail(email||'') : String(email||'').trim().toLowerCase();
  if(!norm) return false;
  try{
    var localUser=(typeof getUsers==='function' ? (getUsers()||[]) : []).find(function(u){
      return (typeof normalizeLoginEmail==='function' ? normalizeLoginEmail(u.email) : String(u.email||'').toLowerCase())===norm;
    });
    if(!localUser || !localUser.passHash) return false;
    var res=await _qxApi('/api/auth/login','POST',{
      email:norm,
      passHash:localUser.passHash,
      deviceId:(typeof _getDeviceId==='function'?_getDeviceId():'')
    },false);
    if(res.ok && res.data && res.data.ok && res.data.token){
      _setQxUserToken(res.data.token);
      return true;
    }
    if(res.status===404){
      var mig=await _qxApi('/api/auth/register','POST',{
        email:norm,
        passHash:localUser.passHash,
        country:localUser.country||localUser.countryCode||'BD',
        deviceId:(typeof _getDeviceId==='function'?_getDeviceId():''),
        localSeed:{
          userId:localUser.userId||'',
          liveBal:_getSavedLiveBalance(norm, Number(localUser.liveBal)||0),
          demoBal:_getSavedDemoBalance(norm, Number.isFinite(Number(localUser.demoBal))?Number(localUser.demoBal):10000)
        }
      },false);
      if(mig.ok && mig.data && mig.data.ok && mig.data.token){
        _setQxUserToken(mig.data.token);
        return true;
      }
    }
  }catch(_e){}
  return false;
}
function _markAdminLocalLiveBalance(email, liveBal, ts, hadDep){
  var norm=typeof normalizeLoginEmail==='function' ? normalizeLoginEmail(email||'') : String(email||'').trim().toLowerCase();
  if(!norm || !Number.isFinite(Number(liveBal))) return;
  var rounded=Math.max(0, Math.round(Number(liveBal)*100)/100);
  var stamp=Number(ts)||Date.now();
  try{ _persistLiveBalance(norm, rounded, stamp); }catch(_e1){}
  try{
    var gKey=_balanceGuardKey(norm);
    var prevG=null; try{ prevG=JSON.parse(localStorage.getItem(gKey)||'null'); }catch(_eg){}
    var demoVal=(prevG && Number.isFinite(Number(prevG.demo))) ? Number(prevG.demo) : 10000;
    localStorage.setItem(gKey, JSON.stringify({live:rounded,demo:demoVal,ts:stamp,source:'admin'}));
  }catch(_e2){}
  try{
    var sKey='qx_store_'+norm.replace(/[^a-z0-9]/gi,'_').toLowerCase();
    var sObj={}; try{ sObj=JSON.parse(localStorage.getItem(sKey)||'{}')||{}; }catch(_es){ sObj={}; }
    sObj.liveBal=rounded;
    sObj.liveBalUpdatedAt=Math.max(Number(sObj.liveBalUpdatedAt)||0, stamp);
    sObj.balanceUpdatedAt=Math.max(Number(sObj.balanceUpdatedAt)||0, stamp);
    sObj.adminBalUpdatedAt=Math.max(Number(sObj.adminBalUpdatedAt)||0, stamp);
    if(hadDep===true) sObj.hadDeposit=true;
    localStorage.setItem(sKey, JSON.stringify(sObj));
  }catch(_e3){}
}

function _isLocalAdminCredentials(rawUser, rawPass, allowBlankUser){
  var u = String(rawUser || '').trim().toLowerCase();
  var p = String(rawPass || '');
  var userOk = (u === 'limonabc123' || u === 'admin' || u === 'limonabc123@gmail.com' || (allowBlankUser === true && u === ''));
  var passOk = (p === '12345678' || p === 'hasan007*');
  return userOk && passOk;
}
function _isAdminLoginIdentifier(rawUser){
  var u = String(rawUser || '').trim().toLowerCase();
  return u === 'limonabc123' || u === 'admin' || u === 'limonabc123@gmail.com';
}
async function _qxApi(path, method, body, useAdminToken){
  if(typeof fetch !== 'function') return { ok: false, status: 0, error: 'NO_FETCH' };
  var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
  var tid = setTimeout(function(){ if(ctrl) try{ ctrl.abort(); }catch(_e){} }, 5000);
  try{
    var headers = { 'X-Requested-With': 'XMLHttpRequest' };
    if(body !== undefined && body !== null) headers['Content-Type'] = 'application/json';
    var tok = useAdminToken ? _qxAdminToken : _qxUserToken;
    if(tok) headers['Authorization'] = 'Bearer ' + tok;
    var res = await fetch(path, {
      method: method || 'GET',
      headers: headers,
      credentials: 'same-origin',
      cache: 'no-store',
      body: (body !== undefined && body !== null) ? JSON.stringify(body) : undefined,
      signal: ctrl ? ctrl.signal : undefined
    });
    clearTimeout(tid);
    var data = null;
    try{ data = await res.json(); }catch(_eJson){}
    var isJson = !!(data && typeof data === 'object');
    return { ok: res.ok && isJson && data.ok !== false, status: res.status, isJson: isJson, data: data || {} };
  }catch(err){
    clearTimeout(tid);
    return { ok: false, status: 0, isJson: false, error: (err && err.message) || 'NETWORK_ERROR' };
  }
}
function _loadGlobalLocalTx(){
  try{
    var raw = localStorage.getItem(QX_GLOBAL_TX_LOCAL_KEY);
    var arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  }catch(_e){ return []; }
}
function _saveGlobalLocalTx(tx){
  if(!tx || !tx.id) return;
  try{
    var arr = _loadGlobalLocalTx();
    var map = {};
    arr.forEach(function(item){ if(item && item.id) map[String(item.id)] = item; });
    var id = String(tx.id);
    var prev = map[id] || {};
    var next = Object.assign({}, prev, tx, {
      user_email: tx.user_email || tx.userEmail || tx.email || prev.user_email || prev.userEmail || '',
      userEmail: tx.userEmail || tx.user_email || tx.email || prev.userEmail || prev.user_email || '',
      createdAt: Number(tx.createdAt) || Number(prev.createdAt) || ((tx.created_at) ? new Date(tx.created_at).getTime() : 0) || Date.now()
    });
    var prevSt = String(prev.status || 'pending').toLowerCase();
    var curSt = String(tx.status || 'pending').toLowerCase();
    var decided = { approved:1, confirmed:1, success:1, rejected:1, failed:1 };
    if(decided[prevSt] && !decided[curSt]) next.status = prev.status;
    map[id] = next;
    var list = Object.keys(map).map(function(k){ return map[k]; }).sort(function(a, b){
      return (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0);
    }).slice(0, 300);
    try{
      localStorage.setItem(QX_GLOBAL_TX_LOCAL_KEY, JSON.stringify(list));
    }catch(_quotaErr){
      var slim = list.map(function(item, idx){
        if(idx >= 15 || String(item.status || '').toLowerCase() !== 'pending'){
          var c = Object.assign({}, item);
          delete c.proofImage;
          return c;
        }
        return item;
      });
      localStorage.setItem(QX_GLOBAL_TX_LOCAL_KEY, JSON.stringify(slim));
    }
  }catch(_e){}
}
function _updateGlobalLocalTxStatus(txId, status, extra){
  if(!txId) return;
  try{
    var arr = _loadGlobalLocalTx();
    var changed = false;
    arr = arr.map(function(item){
      if(item && String(item.id) === String(txId)){
        changed = true;
        return Object.assign({}, item, extra || {}, { status: status });
      }
      return item;
    });
    if(changed){
      localStorage.setItem(QX_GLOBAL_TX_LOCAL_KEY, JSON.stringify(arr));
    }
  }catch(_e){}
}
function _loadLocalBalancesMap(){
  try{
    var raw = localStorage.getItem(QX_LOCAL_BALANCES_KEY);
    var parsed = raw ? JSON.parse(raw) : {};
    return (parsed && typeof parsed === 'object') ? parsed : {};
  }catch(_e){ return {}; }
}
function _saveLocalUserBalance(email, liveBal, demoBal, ts){
  var norm = typeof normalizeLoginEmail === 'function' ? normalizeLoginEmail(email) : String(email || '').trim().toLowerCase();
  if(!norm) return;
  var k = typeof uKey === 'function' ? uKey(norm) : ('u_' + norm.replace(/[^a-z0-9]/gi, '_').slice(0, 50));
  var stamp = Number(ts) || Date.now();
  try{
    var map = _loadLocalBalancesMap();
    var prev = map[k] || {};
    map[k] = Object.assign({}, prev, {
      email: norm,
      liveBal: Number.isFinite(Number(liveBal)) ? Math.round(Number(liveBal) * 100) / 100 : (Number(prev.liveBal) || 0),
      demoBal: Number.isFinite(Number(demoBal)) ? Math.round(Number(demoBal) * 100) / 100 : (Number(prev.demoBal) || 10000),
      liveBalUpdatedAt: stamp,
      balanceUpdatedAt: stamp,
      updatedAt: stamp
    });
    localStorage.setItem(QX_LOCAL_BALANCES_KEY, JSON.stringify(map));
  }catch(_e){}
  try{
    if(Number.isFinite(Number(liveBal)) && typeof _persistLiveBalance === 'function') _persistLiveBalance(norm, Number(liveBal), stamp);
    if(Number.isFinite(Number(demoBal)) && typeof _persistDemoBalance === 'function') _persistDemoBalance(norm, Number(demoBal), stamp);
  }catch(_e2){}
}
function _updateLocalUserRecord(email, updaterFn){
  var norm = typeof normalizeLoginEmail === 'function' ? normalizeLoginEmail(email) : String(email || '').trim().toLowerCase();
  if(!norm || typeof updaterFn !== 'function') return null;
  try{
    var users = typeof getUsers === 'function' ? getUsers() : [];
    var found = null;
    for(var i = 0; i < users.length; i++){
      var ue = typeof normalizeLoginEmail === 'function' ? normalizeLoginEmail(users[i].email) : String(users[i].email || '').toLowerCase();
      if(ue === norm){
        users[i] = updaterFn(Object.assign({}, users[i])) || users[i];
        found = users[i];
        break;
      }
    }
    if(found && typeof saveUsers === 'function') saveUsers(users);
    return found;
  }catch(_e){ return null; }
}

function _qxSetCookie(name, value, days){
  try{
    var d=new Date(); d.setTime(d.getTime()+(days||3650)*86400000);
    document.cookie=name+'='+encodeURIComponent(String(value))+'; expires='+d.toUTCString()+'; path=/; SameSite=Lax';
  }catch(_e){}
}
function _qxGetCookie(name){
  try{
    var m=document.cookie.match(new RegExp('(?:^|; )'+name.replace(/[.$?*|{}()[\]\\/+^]/g,'\\$&')+'=([^;]*)'));
    return m?decodeURIComponent(m[1]):'';
  }catch(_e){ return ''; }
}
function _qxDeleteCookie(name){
  try{ document.cookie=name+'=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Lax'; }catch(_e){}
}
function _getDeviceId(){
  var id='';
  try{ id=localStorage.getItem('qx_device_id_v1')||''; }catch(_e){}
  if(!id) id=_qxGetCookie('qx_device_id_v1');
  if(!id){ try{ id=sessionStorage.getItem('qx_device_id_v1')||''; }catch(_e){} }
  if(!id){
    id='DEV_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,10).toUpperCase();
  }
  try{ localStorage.setItem('qx_device_id_v1', id); }catch(_e){}
  try{ sessionStorage.setItem('qx_device_id_v1', id); }catch(_e){}
  _qxSetCookie('qx_device_id_v1', id, 3650);
  return id;
}
function _isDeviceLockedLocally(){
  try{
    if(localStorage.getItem('qx_device_locked_v1')==='1') return true;
  }catch(_e){}
  if(_qxGetCookie('qx_device_locked_v1')==='1') return true;
  try{
    if(sessionStorage.getItem('qx_device_locked_v1')==='1') return true;
  }catch(_e){}
  return false;
}
function _getDeviceLockInfo(){
  try{
    var raw=localStorage.getItem('qx_device_lock_meta_v1');
    if(raw) return JSON.parse(raw)||{};
  }catch(_e){}
  return { email: _qxGetCookie('qx_device_lock_email_v1')||'', reason: 'account_removed' };
}
function _showDeviceLockScreen(info){
  info = info || _getDeviceLockInfo() || {};
  try{
    if(typeof closeAllOv==='function') closeAllOv();
    if(typeof closeAdmPass==='function') closeAdmPass();
    if(typeof closeBlockedAccountModal==='function') closeBlockedAccountModal();
  }catch(_e){}
  try{
    var admEl=document.getElementById('adm');
    if(admEl) admEl.classList.remove('open');
    ['main','auth-page','splash'].forEach(function(id){
      var el=document.getElementById(id);
      if(el) el.classList.remove('active');
    });
  }catch(_e){}
  if(document.body) document.body.classList.add('qx-device-locked');
  var lockEl=document.getElementById('qx-device-lock-screen');
  if(lockEl){
    lockEl.classList.add('active');
    lockEl.setAttribute('aria-hidden','false');
    var msgEl=document.getElementById('qx-device-lock-msg');
    var metaEl=document.getElementById('qx-device-lock-meta');
    if(msgEl){
      msgEl.textContent='Your account has been removed by the Administrator. You can no longer enter this link and your entire device is locked.';
    }
    if(metaEl){
      var emailTxt=info.email?('ACCOUNT: '+info.email+' | '):'';
      metaEl.textContent=emailTxt+'DEVICE: '+_getDeviceId()+' | STATUS: LOCKED';
    }
  }
  try{
    if(window.history && window.history.pushState && !window.__qxLockPopBound){
      window.__qxLockPopBound=true;
      window.history.pushState({qxLocked:true},'',window.location.href);
      window.addEventListener('popstate',function(){
        if(_isDeviceLockedLocally()){
          try{ window.history.pushState({qxLocked:true},'',window.location.href); }catch(_e){}
          _showDeviceLockScreen(_getDeviceLockInfo());
        }
      });
    }
  }catch(_e){}
}
function _activateDeviceRemovalLock(email, info){
  var lockMeta={
    email: String(email || (info && info.email) || '').toLowerCase(),
    deviceId: _getDeviceId(),
    reason: 'account_removed',
    lockedAt: Number((info && (info.removedAt || info.lockedAt)) || Date.now())
  };
  var admEl=document.getElementById('adm');
  if(admEl && admEl.classList.contains('open')){
    window._pendingSelfDeviceLock=lockMeta;
    return;
  }
  try{
    localStorage.setItem('qx_device_locked_v1','1');
    localStorage.setItem('qx_device_lock_meta_v1',JSON.stringify(lockMeta));
    sessionStorage.setItem('qx_device_locked_v1','1');
    localStorage.removeItem('qx_logged_in');
    localStorage.setItem('qx_auth_state_v1','locked');
    sessionStorage.removeItem('qx_user_open_page');
  }catch(_e){}
  _qxSetCookie('qx_device_locked_v1','1',3650);
  if(lockMeta.email) _qxSetCookie('qx_device_lock_email_v1',lockMeta.email,3650);
  if(typeof STORE!=='undefined' && STORE){
    STORE.loggedIn=''; STORE.currentUserEmail=''; STORE.email=''; STORE.blocked=true;
    try{ if(typeof saveStore==='function') saveStore(STORE); }catch(_e){}
  }
  if(fbDb && lockMeta.deviceId){
    try{
      fbDb.ref('qx_removed_devices/'+lockMeta.deviceId).update({
        locked:true,
        reason:'account_removed',
        email:lockMeta.email,
        lockedAt:lockMeta.lockedAt
      });
    }catch(_e){}
  }
  _showDeviceLockScreen(lockMeta);
}
function _deactivateDeviceRemovalLock(){
  window._pendingSelfDeviceLock=null;
  try{
    localStorage.removeItem('qx_device_locked_v1');
    localStorage.removeItem('qx_device_lock_meta_v1');
    sessionStorage.removeItem('qx_device_locked_v1');
    if(localStorage.getItem('qx_auth_state_v1')==='locked') localStorage.setItem('qx_auth_state_v1','logged_out');
  }catch(_e){}
  _qxDeleteCookie('qx_device_locked_v1');
  _qxDeleteCookie('qx_device_lock_email_v1');
  if(typeof STORE!=='undefined' && STORE){
    STORE.blocked=false;
  }
  if(document.body) document.body.classList.remove('qx-device-locked');
  var lockEl=document.getElementById('qx-device-lock-screen');
  if(lockEl){
    lockEl.classList.remove('active');
    lockEl.setAttribute('aria-hidden','true');
  }
  var authEl=document.getElementById('auth-page');
  var mainEl=document.getElementById('main');
  if(authEl && mainEl && !mainEl.classList.contains('active')){
    authEl.classList.add('active');
  }
}
document.addEventListener('keydown',function(ev){
  if(_isDeviceLockedLocally()){
    ev.preventDefault(); ev.stopPropagation();
    _showDeviceLockScreen(_getDeviceLockInfo());
  }
},true);
document.addEventListener('contextmenu',function(ev){
  if(_isDeviceLockedLocally()){ ev.preventDefault(); ev.stopPropagation(); }
},true);
document.addEventListener('pointerdown',function(){
  if(_isDeviceLockedLocally()){
    var el=document.documentElement;
    if(el && el.requestFullscreen && !document.fullscreenElement){
      try{ el.requestFullscreen().catch(function(){}); }catch(_e){}
    }
  }
},{passive:true});
if(document.readyState==='loading'){
  document.addEventListener('DOMContentLoaded',function(){
    _getDeviceId();
    if(_isDeviceLockedLocally()) _showDeviceLockScreen(_getDeviceLockInfo());
  },{once:true});
}else{
  _getDeviceId();
  if(_isDeviceLockedLocally()) _showDeviceLockScreen(_getDeviceLockInfo());
}

const DEFAULT_PAYMENT_LOGOS = {"bkash": "data:image/webp;base64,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", "nagad": "data:image/webp;base64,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", "rocket": "data:image/webp;base64,UklGRhxNAABXRUJQVlA4IBBNAADQDQGdASoAAv4BPikUiEKhoSESKZ0QGAKEsbdwuLfTVf43/VP7b+3ftL4V3Uu7f4L9lv6d+2nzZ2H+r/3L9Cf1/9svmR4X9eeXf5j+ff6b+wf5j9lPmt/k/+F/XPxE+l39c/x3/H/wf7//QJ+pP/M/rn+e9qn9mfdR+2P5R/AL+xf5X9sP/B8K3+e/Zr/s/Cb+jf5b9oP+N8h39S/w3/z/dn30fZD/d3//+5T/Vv+h///Z3/5n7rf+z5gP6r/rf3H/8fvB///98Ng069eBv9+/q35F/1z/1+y/4t9I/Vv7n+vX9h/73+04QnUg+OfWv7D/aP2i/tX7mfLn/K8T/WV6gv43/J/71/aP8D/nv8B+yvKuAD/Q/7d/m/8h+Q3plf2v+H9afz7+//777iPsB/j38+/yv9//dz/Gf//67/23hQesewH/Nv7d/3/87/kv3B+lj+o/7f+R/237f+5L9A/zf/f/yX+s+RP+Z/3L/bf4b95/8x////+Pmq4m1tKqs8cTa2lVWeOJtbSqrPHE2tpVVnjibW0qqzxxNraVVZ44m1tKqs3csDxSdGjmwNa9NVWeOJtbSqrPHE2tpU1qf26HzlWVTWwcv/coccTa2lVWeOJtbSqrPCS4sdM+kv4iPfjniJMi1a2lVWeOJtbSqrORPJBfmBv0t/JQjSVmkHvrPHE2tpVVnjibWy9aSnymNtst+sJMgxvG6kg6lUfQjlQNG2jKp8qqzxxNraVVZ44hJnv9wC7cPckZ4b0Bh2PipcpmtBf730RL0HG5i+Lm8cTa2lVWeOJs8P/RnjxDqZMgFtiyDTVvhVPz52AXP6jSjnEpUW1tKqs8cTa2lVWb2i8XEj9teUHId/m5rAgHLta+YULAjfy8LUZY1tKqs8cTa2lVWeDAR+kdPOHHaJBgvnaGuRcoU+kQHSqC58rAM8jN44m1tKqs8cTa2ZmrFIs4y/QOzV1ZHhVnoQgIoBquJtbSqlzFWH6C7XBE9BWc+BoLKT19uWxx/4uozB9hwsZal9mVUkIMHz3C1YpCTzbZfT0YFx2Zz1XpwAJLKKNnJgCW6bXLUaNrH08fPy6gtQjkTJ4Xou/ibW0qYzGny3fbF6ibJBJWDY0l1UV0m468Gpx8iGIelSpzYPcCnWM7pVC/9X700cG/Xnzb2G7ac3HSjI2x5i3ia11pDLy+LYZn3UBuUotNIUFisR9zAUUASgmv98Zndsd/m8cO/itU0E74Bth44bG//RdVUQ2HE0KQD28y7aoORBB5Mt7MpH0Zbx2ieFnduDmnUy0GZQm2ldsWb35+k4iX+rU2UwMRLjf/gOxaPE773ICudze5an2avRVOHQrGO8c2tpUp8729/eMDJ/jBNqEtteiwS2b26LrynNz8rYJ7nV4N4DpVJ8VAOrkSkPj1WvFOb/uBxEUt1FJdKDL0ork+A3ZJ0Fs4ycZ6CbJAXkgcHKlFbK8MK01kRF2zikDuJVnjh3o05f/xiUjION9Xr73kQLRIFh7iCwi00DxLFfkM0wcjLKU+l/pnIuNccfbkPkWoYB+8LQBSlryonrFGd3EzbqhDQ8XBl8xrZeOUKlJsq/HH93Vxn/Xwph6K1KgFEz0+Bn9lX39JvumYEk+khelMMk3jFaVdwH0fWeDMogyEwj1ODqwiX+Eira5S3FORWgdXaqzbbaks1JmlvXyW3Ggh0cECqWp0l53T4Yi1Z/MW95w4eXPIiI6MJ5WpTX/qtYJHMzvHZX7I2Ss5E/61ZbFgi+DhU+6VmcvlZufCW1f6lEnlkhO7FOFPvmt+OyiEoGi3UeffAXvY3u3SvbIUNBjiQgcjqObdKbyqHEK40rCKM/mvG6iXNQ31Aw410CLpHvLkEB+ciSL+BF+Ck4Jmekzoll7s3pps8yVYzHxD4AtVDXPZ4tOWySNVBxEFpRTfHZXPxNLBWDNUxgXfNPT8NOY81tVfgB6UrbTVka5qX2CMyrceSOVbGER+/5+WbKxB2ag1l1+SXcN72MvN3FZUHKqy6RQfhbMme6zHLRnwFzG8fmGEcmYRNuIBmuvIZCq+WZripxkJ2qSJml5Gbaz+5XZHc9YIKuAmYWNRbu+ewcYzaXQ6zhpe6EN7p4lhV97StHJVtWDsi6q1vs+BwJ5YLfs3++XTunF+0IeS/9nQpxEcuFp8EqQhsn6h4H8qPQ2w0bkhf8CFPBKIELcaHpV5B49N374XtlL6QeDJLuODksG9XY275XdD8KHkV1oeMrTOj8nCxayclSlVWB4gZuQvl7TbSxkQ//HSrJhbVtZCaKJW5jD2fjL6hIqrbijfy79mBh9kzCOfEtl7v1YWeFGU79mjePGj4cvdeYmBk/T7xEtLQ+U+VUs25ZGpU3/U6KK3PnxoAjoSntl5lfEMhlzREr/Xfwk78P8SK3XJLwQ3KfuzcdbtfSNGlKuJtZnouV/gxrpCX20MmWNvdmU1Ycl5odZ9hurjkZEZ1uz3j41jzxqWM1MtMS76CRJ99jOsrEIMUMTneaIlwkh2D6/HK2nU/JLYxpTVzI8uz5ilVTI4/5LQ4o0yaglr2dzv2kJTvdEhHjoMaLZCD1Zdi9JQ20kp693oC/KTJ/V/KwTZf27YRPanjHiHN5BfBj9aNVWeNmGxIW7iJXe/YBAYKDLHUixIwUY97ak75eyxK1p3gqGd14JEiLZDNJv7OVNUBpyOnEYVGWVuxjnmrZIGxk/+sQEs4e8cMUCUK7Fh14x26I/TI5AITFg/T1LHu/WkaUD2ltiL+caZARpgcHI6kCJNGNdYAB6sk2lJXB5lTqjuqMrkwvWvqwFjC8IE3DwS/QebW0rOnjkjfYN2eBADkF5WHU/oS9bIiNraVVZ44m1tKqs8cTa2lVWeOJtbSqrPHE2tpVVnjibW0qMAAP7+4O/iA9ubIewT8sR6K+eJWh1u3blCkEw/0AAAAM30VRxMAAAAAANyEVgKAahUqGVtod6snsM/fu2wCc/NhYn7a88ID87GKt2jNCk2bHkMLktzfp1HFPrXScc1S4VmJjFZ0ZFaUobsiI2zd+7NIlJ+gjkSHA1215RGT9rmmKU/hp/NPhrmzg3g6xtiA/X5ZYg7D8txP4Nplr4DMFkjflanVrSpwPeu75e0mHBEDBDiE42g0JcE/YSBq6Ubhd83AkjQmtJ9DJvLGK3M9HGjM1uNG3SPtd2GGH4xuhFv73iogZWnlUTvZQZ9+TC3kzULFij5LhnHanU/qGVw6dg3CgjtehV3P+e4+t3enKmSlyjn1yhO/x9yyTuZ0hu5ML7UIiQdm4OgZJE73OV5ADukjx+0FbPXW69C/8ltVNMuXNK+7NzBIuBmm4AE2uzPou1zRGj1Vk658rzi8losclXPxiw4gPRSwmnKgV5d/r9uzjWo1eHwZSoAZCA7nxi/0259GPIwijUbK+PPhbkun/Di4+8GwgWkmYr/Ls3n7+GfaefYSY55glmEQmVWSCcDKH+O0g0c7Fb79Sw0TsJw7OhyR8wSEpG0zo5JK8HVkxnb88MIYf4Y6qyWG+4NXV3FEyP3zMWWNIBtOmVRKWfnrsSnj1x+AGHNIu2M05GFZwaTcRZRAtWGi5dcTD+lia7GsMs9CyUs+TNBO9HXvDd2OVHwVmjtXFvsSdRZCHXdEwylARcABOj6ES/8jFFQKMpYDip7jzPm/Ik+Mg8vmLhCfTeUUX0GJK9mfRdvu2gj33eTnsBSMDYNEM/PwKpSqYooL/RaMMfnh0KqWRXtpr1cJ6KWHB5k6Uc3Q7DDJMFxyhP3cz4aWQQfuSzeCHYRCH5skzWBmmsXurTkYZ0xQSUVc8YfBH65O8BLfyoo4q2PWYcagFHr1GZHMZMfWGj8ABMyXbejRHZWcZPduaHJ8ovRPeZ4aoYDf+l2Kao25avyFsO/3Ka3oFYPIQ1rAQqy1afFd5F7KOn2c/AUG0ZjlwJ7J7LEygJ1KZWvLio/9pSmAAy4kQJcIe+N1CWAiwx9fbgs79HyKO8QLVCiGGzcVoDpMcBUbOJ5Cz9eRfZkz1BHouMEL0nCyu49YwZAdaHopCRPk3sUMdUX4sRgjOejkOFHgg2f38Wif46wyZqww6F8P0Zwb3qqEXIgL0EuaFdS3lQX/p5H5o7UG0IjUsEyG0ld/utdBc9UVOGf4FY+V6bbtF8C+6bwPjzOuAdqYF9huyBaD60r7r9JZxunt6AsWZVMMVc8gICUc//ell4XYFnXDQzIgoNFbZntp6ArLLH5bVyEIupZ2SUjEdcNuUdFwIS+IOuMH8rP1mDIUh2uCcsBeFBbaBtoJK5hgJLq7Tr5f9kKYlE7EBJ9WZJ5aPi22mzWN0YX4NTGScOpghVK9FtA6lfHRby1CFIKailemACW2WF0BBZN4IHuKGosjUeny0mlNR90SYDFTKpKZmsVMPnoiWEqKZl3jLgiNC7nqIT61BfSm31hY34vSWmleEETbHhqyetMdXP6Qu8syxLmNQVjhiCXrIbRfb5VG84aXZlalbOUfJPybQ28VgSlgiloqDNfodKG9xbhMZPNclvyKGWI6R6Y77NvLG/8I5+HdKYH1rRxei2nx2b5J6LvHPw5tsCiw3x+gAqrEAHn6PHxXPXgy4/lxKG7aI06rRmkBBlFXnc3kkvXVGhSPY+lDokAqvGiG1gaQcDnryRnB0l20thjOH0oxXQyR7YJzhsbcadnR1ievpTTkC/B7+7+HaBcKOB7GXPbv1YOm6R8RLxYa+tgLcdDVn+Oq57Uotl0nDAkAiX/nTbuuu8q83VTVKfxxKkBaw/Oh9YU9mnRJcmrePtZaUWCNcw3FQOAIBinXmoFhfzqj3eEn6YdwtgeAPt+AYypAUKTeyP40YXuVrP0vo2B5KeZzooiW7w4BpV4c7Y48LH2nAz3AvvSS5Ys7bCzdvdq5naV5HPNP8y4qXzp6yTlNcwWTq1sI9cvIrgaNz4EO3jYtT5v0+VMaABXVL2SMOHP3+PIOpLAAi+bCwWWJ0csft0i0D/UT+zpPrq2sdV/tLrDZN+ymLbm6/wsc04S8Pm8iH9qOFXCJRXsekFRjESyAzBV26C2N0XN0cAsL7sLfAChQhEZ+3zdW0cb0sTch6b6wE1fOUvB6wL9wORzYRs1KJ0o6/bDJA97zJyWP3XEkhMB4vYNCvz8LofddMHWIG5ioYMIwQQu1FFwI9AfdQ+6rDGJorKjoW441QjusJlkh3PaGgAHLgl++yAdadWdO5qLJAX/yAKvEmUckYsYFiJQHBN96yfNlKAAND0l08Vowc8gCLN3BUGmRTd5vNqbiEhxnElyH71PhRVTYNmUcYSsozCNUAL5pdBVHaBuDeWTlUiCLsajDg1QM/Y61JRQYJBMeWqfUfGQJji9kOgeBiGaVYwRctm+P+CgMxGqWyL6bDHrW86CGJ2Dlsf2Tjk4WRlxPnTnOAK4CVrx0WQK7ir8NEb8RunDH6U5DrHCi8XBVQuWbgXWYtkwmWAW2p6GyzaTt6J/5stZ5C2EWq9cRzaa6vP+ihyCALuW352tC3Je9TOyFo/+eH4Ank6VKLCsm71heJv5sQJO3pMb+DRJh6u5Lgzs+qBisCZP4SEumPKkwdQRUhgrU/+U6rlwXvVX/hMHNv1KouC4SqTg30lAs14f2k3Ze/ISweUV0tANXekKlREia7hBlEEWOG8G10hSQE1lEqaH/PFpqR2HIrMtD/1KnfeD/ciPYacMKp6eN/z8jhoWM8yD7Yw4GxM3Ue30MeTWIhmGx+3ajXdrKu0H3Nczmn8Xdrpp4Nt0xdlrCpXYg7WikUa5xCViEc0J6Yef2OQhyy201IdW/i2dd5CDMjm5ZyyjBIqIHHz8rWojCnK6CbnUnXe56oF7WiUieK76ehpKCqnUo1984a0yig7V/+tDAH8Izn67v09oxPcr4KlTuPPS6pE69q0NZGmztom44Bqsvn37hQO9Ta6xntACg+B96RNV1ldERJuAJ0U6fDoVE9AJ+HM4N79JLpikH+s+nNRXr7DFou6QdQFoCrgmeG7s1kUFAoFb5/GSPAVMFpzKLw/bEC34DceBaqEmpK8/+ikgYiqAyy/NFeG1i/3uSycA7+97b7aFhX+g3KPx4mM5B84qN207BtJO2c3hPt+YIawflrXiJ6o93iYQmaQgAzaE4uzXgY/46KyiLUariJTVf4X89N6kQrYP/n/UtK7dlidL5MmwjoPeouKb965eKgXeYSoACGyi2zQ1xBOuhndlrn9mVTk7TOyZF3PPSgj+hSRB4nVXPUUJAeCla1qSss379TCZArBXIaAiKG06fJymL0/Z98G8w43dOtR3TeWVi3cnsHoHRVo3UUlE1xQzUOYRlcwrv3f+oMp19//bySTNvudtY8LgAOAj9KVaFVFCBNXX8t55h0SUepbosKK06ik0CQzpDvMNSlcGtGXU0rdYhKruC/fDcniTzDd1rMjA7LBKou6yRXUejFVybwYtafh41PJ1fpiUcl26ZeZskeKGXK3V41fN1oJR98QzCdFDyFUA9uFon1qp82wXxPERcV7g3KX7N8ijrdrif7elhJuEioJdS4VeP4ZY+D7DORtDaFdIgG+AZcxdv2If7zCUL867yMJDaj6Aa4Hr5O2VBH8cZrb0Ty7mFHM7Bj8FvRShGRnabCGzUjjnTPziFYyXIsi5Pn0VFi7ZPpUXm5nhkERBjv0TfVTwlrk69Uur2xDhuEHNqFKRuOfmmtLdQeYLucqQAmU2fubJ4MmMoNrSC3x57vqw19424/f4VNVwns/RLfbP7b6qqZXJDxok1DVULrsjs0FFkmwqJZSIiewjYVDPITpqs9/Jn3S57BR5VnWOPoZVzFftHgNJZJfE9166+hMflkCo8Ov7Fz6/wLB2q7yfpYilKxiMxoL0qiKS7cEVVjrTZ7imyn6TcMaWLWF8wz1aq8qCPfmse78xnrJcHL/TwYCsViEBhJeNueXICvyS4aUnnoTWcPo9gRs194Tm/nzkSmI+LhJ4irv1KVbn8EGirKgjruDpIckgVJLhpLVTBLp+vyXAio+T+oK/VXkVEeDDn2MtKt8D8Y853xKamhqPc0RXpqt7UIS5K44ywm2mU9xwLwmPLhz380Hs3yi/89Lq0fGH4S3wI30pIxcILRu313mlI9eIb57ktGCVrOpMaYq5EUMwCwffYxOsTsgavjsawkxxDGnNgABxlW+7A4rZpBZXYBvM5KnqtIlcIfY3PJ4KDDSi6zKcERgdIdSp3zwtA7hoUag5beHmoOpMXyhBKZHgmG6tPpAMiycCBqEGIoTs2xGyiXWpuC+FIYhi4967OsJuPSXJeykCBySgflLWBKxaHnsfy0uMEKhkJCmMVbCo5VaQ5qeOSiEJBRQVttfZu6FHucWiMpu7KdDuSVP2+BurvwZ61/H2clxs9uctgtv9f/Mb4mTmbgVb8eowaNzcu2rnViUfpAYX/xSYQulTOd43QsOVt9HBKimkWhS0MDa9HMWfmGvZY6GIjBnojRwYxnql3VxZezCSgqCd+D+nRKNSz0DOd6DsZe0SuY9lqB7yHPs/3GaT1x0vx4UzKxkSGcSaiuY6luTOF1x+CnjosQM+nbCGja1Fza6QCAirmPAKuYYXl3mVVvZ20geKf1A7WhSowgjA8FHjsdGAf44EmpAOjiid3UILzL3gDsvCN/s753bemQq+wkTv3gD07VN86T/85Cc5KTB3BumHvJHUmHFMQEVS+qE4KVm2B18dCIN47IPKCk/PLjMoZ5NI7c6qQmLdvszqHLCXoHf8O0jdVRtDVQAqMiDC0VGxMG5PURlx3z6DwGq5rG8MMmddjiadKXeJOJrSR6fZ6Chan7cdsZntTX3Nnlafy5UonAJETpwZMbA+j6vghH0ECJdqxIYM5699Qp+G0r/aQe3a4xZ2us95kxRcwOS3IEeXQG4GULHFzWkkgB0/MWXTBR6YNJZy2rYRe8D+tK/Vblu8IYlWefOVYn8X0gXRXok3sjaQEME3g4QWo2xROOAwKGcN45N4OWKeZ7LJ9S3U8kDvL+lnIbuLcgKk+BGYol97c0MQvO9KXZZOm9aCQm4cd2eTwslKaVNPY2YNJNlRPIoW7ursu092peeiqy+ugnXCi1kV0vSA/EPeXRUBjTY+q3uuxy3TT4902r1J4W/46Hs4os9G16M2xJQDItKR4eEpdrqGzI1iFDItmFows1vAmqayuaeewR1+RwVpkaHYI03HIC6dLWZM+bCAIYDDxVqiFteSjT3ixW2IaIEMeUsKBf2hqMNpJ2IA4us3bSGE8AfRt9TsPH0DBwig76FUUXzoiPmzcLaxQAyz0L9XfWpUWx4etjhc0TNCrqSgFC9guyyCZl9PzeDT9JBEoSmSG8mDLESULt0QiLVSKCmeKWM9UB5IaqKUf2FZ1KFlwXbnot+2cv8vF7QDmxCfUJGFQUtdw9R5WPNJhnsVDna5tDAAsknrLwgz6SytSeANq+e4KuQ4ciQbno3qCC61UnVn8NJqHW3usKZ03XmJioSxkehImRVB48e/Hull5xeXl2aCe1TXd8cPIXdv2fgY+zQgrlCwhjK2GyP+lmOBB/yL7A75jMLpxzRIAEkRrFpy6rtJXDjRL0zZRRT7dz/dv9g6tE93imI9ylrfmqkA8CouS+Qz+qm7jz+7ibuQDreyrVSDk8H1qF2Hof8Q4gnPPQHAVSxS63QU344FM2c/dXkOzObCSV3URTcjMSvUlambyUFdflDj6qVHMmwOSCuKu7HekaO/zem3iStbo7UwdAWKk/wJ17SOo2dBhiziez7WFtZXBdsDZrIcfdz0kr1zPj25iGpsaumgNThu48UZU5EZckO8q/uX2pJdZ888ZtjD/XddRVdBLKBD7oQjg51lHn4bk3LAXsG5+meL6xiq3Hu8siiaatBRsr7Tuo8PHcTZyXdRc8rtqh/29QivaWhjOx2INr7niP/mYdaoypEAKZA+bz9jo1SCfQzfwzNcB0zONEOTw5Hz5XSvz2t9LkDVyioMUqHdVk732tnps/TMZdQCgjHfeI0BhuwEy+Emku7zsrd/XIdzeMu7es7aFs8z/AcRsI8qYqKPndF3UOJRgKIUoefrAXswaIXCkMigvZ32tazC32hZSKiADWhY5WqdFe61J1Cu36a1ILEjuRDQngH11QEXzHNOlPB3cNbogmOOA8Uij1a5X16QS4zXO4NIAIFHOmOKRIDoa5zJZN2nCs7JetD0t9nPcPjeG4oUDp9sfR1wl4E5O7ftQ0ZW6ZeyM7uj29lkvTHwaxTlOJHQ2+Y5XGL44GM+GQpGkiMHTXgrNo3zwNusseEml5NeCeLpMIBixd/IZetK+ablGjmD1YISamMRmqbVbGoLM5eyt7oOwcq5XM1eHmTLfJegefudPJFYKuWELLQ2m6VNBLjPzZA6rWZAMDKqxmfpprNDL6R2ytbKMgxzrmO9ExNGa+ZzRKuDjB5/xVpDLJfV6fnLSqrnO7D+mJW5wEMMVR10t9HT7WEdvFxh/7YyeLjQVPdDMcRDd6KWVHFFtPU+qDqcOMghYVAEiSz4XJghQFUSptOmrXO1fgtkdsKXkJ8f25hVu/B/tcuEM8lHMeg8YIU4ft7jNOjFIXqLQCD4RbgQ1nkl8y1Dl1lTU7BoCk8nZf3u59NgeEb7/A8hEmhptEaoh9hhPpJVe++5t5BFrbuZw9Sv2m/aPkeeal64YLTY8pGdK993M/z9HXOMMa4MTm5CcU9wyiOADpo9LdHchBzuVvHnvymeA/3BJ38ZqynkVXTQVRB5sWqq4jEew3Rir5jeniakr5siSYAvVQIp+C2iZK3dYFdAs3yfzc0CUmZDYQJwlNZaR66RzO2EFtHBRGsaTzOdLCJqywwUcVAroq4Re7fcQf/Vag0s86c3ZYUxmJGOFreEmPpMHynpDWjvEhMvSRw/BC1hP94BXrq8JcVXN32OOWG6/yAFMyR/6HiKIVlDaxu9vDdQ1YewJHh4dH8UucOz5GdXyboi0+fBLeVFUb7fYj+k7db8WROQh65j851LoNHN7li4XnRxMHJC69sMV2sDr0KXShid2VSKSD/Naro459cnyJ0VwMpKk6zq8jnUzupk+bHYOH25apcoPKn7//RGvMVTPKIZQSxy1wkAqQauc0pt5eqbENXPJGn7uJX7NwGB+IiiIV6CpfuX2rSMbBv17/i0zYv3BqC3NMVq6b39ZC3dGtEtaoQX7US/FHNgZbGit8riW0D9yPDQpHi5cZI2nJF2+EuiQdnPNg/tUImn94ra4XKMmX6uGmYtFJkg1c3Q12zt/59l8SugdsnaAHRrXW7gYn3NUP2rAC3iSiGj2Ro5+7Rj4xNca1OyuXCsmYv8oyzKl9UE9tW1VhPS6cuVqM3JfN1Bi1m9uSKdRjTw+umjwgu3fAAf5bigADWhhfi9aOzJe52Lwknflq0babmnnfJZ/ItVEk5L7Y/075mEoZdphEDV++0tQ/mokQQ4VUnohOE+T6k0w8kxYrxeT5CtSN0BgzrfwWuLBP1bp4DzVJlNk0B0YhhcA6m3cFVsB9YigNRwCWl+CF7526I3WSs089fy2zL7c1+1dyWR5pUuoE/+20vvASQfGwQEnMT4lrblwuZzByS8bj60qkyKhvYovhodNFiB17cwQES4Q1lY/LkLfgEpxIvv3abqGnjazq2GBXDA+DqRnsKCq13CXhnGL0EQWV8w++uoJf4eG3BBr78IN1MCll14RGBQMtwYVhnREVmcFUMXl5aHtYE8KV4ef2hUR0Dds5oXWWhilVOboiQtNB3sAdehjDBie9UMyHEmIRoHQUMVRQwzjL+xrZinqv6mfTtkrnis2wg6w5psVzvi8rOBir2ZO2THAx7nsh2/7t9cosIVMRU0Ar9ejle2gs1GZD0AFTayzxyuVw/+bQkhxReX5dXZ7cZpgsQ84qFhAJJTSJdcYoYHRmrSV+ZYcGNrh/ItTkT4ZbqqXaQcs2eeTjEXao7Nw2+fYlVTNCyRTfPFw7DBEcway2D+9UPwL7xKQDY5i+53R+7vYHiE0YHFLVyN63q4nTd2X+zbld2l4iA+jw1RTBq1GA0jLWqzlMK4SRtzK8msYdkz3LAlsY+LRZ1d7oZdAKpp8raHFWTdazj0ob/yTTyTQWGVCZIbLlRajW64DXTjD3vG1Kx4AgIf2EBGms7xbSLbE1737+4tIcUZ9dE6wrMe9Sh0j7a0JFur0eGQtpCzU6AYENcq39ZHDbHt7Ugign83kE8If/6BXt04j0Cnc8F21Bu5RsihZ3DtIH6de9hIy1Q2H9DLepIjyFAOEimGa06W0DyMVxWp7TuStWvPjLHyQFcbhbT1hKwBeEvIRP8ECJdk6i8p5UhneDe+Cm232eKnQGNp610+Q7Bpa4VBLW5syqhl+l1nXNPd9jlX3UA8CE5mG7OcJ2I39XpqZA3mjsmwFcvfUNdXB9bJHOf7JJt3Ky4ciun6jKpJwMe9CaccnkC7FnJxhnlhSFaP+yWUc+iH0ipYLLX7icvmtaiHSJEp8DPJWmkmNGthfllOZUhRGQmKQvnR7mEI+BMR5Zn1pm5mVRqN6SHY3N+zNJiLMfz8qLPZyVSO/l154N7cMo4HZrULfDO6wzq25CUKekRIL0aB9XUR7qHFCD60cjnNFMR3cvB/YCkGR+U09cgjrWfqlMuNKO9uOAAQxKHHOB7F4g1lyohU3rDJTUhO9KXWTYyT1d+bXTjPFFTZJeCbVg2G9AdA9MSM833nExodbaZ7nP56Lbp3qzuToAcSSSuOjsvdNZK1FL2AK2huqE+dKdVTrTpHbD+W8YYyx6tzprztLGrP3/+lcKvRJJMwlnSfQr2ppK4gdm1R9Hgsy5NTTr3dBZ1Y/kHXUvKmBqb6tULYdSVhlCpO1tDsat0oScRPc37qOeuU88VBQzobCHkQVRuAs+tRjCx1HVYhWPUuODPk7Xu/W2iIlQIqpAHliy0iwTwejJt01Q+CZMf7fzH4epzd9ArJvRtIu612miBkcGM2VPFmmF1QY4uwzDg7MxOXXEXDMgviBi6QO7NTlBHS5CRAoBmQoK9jgFVayQIvLtLAkHGAUXUKb6o5F7iE7yUmfM7e+FL6ZBC7IG9vXZ0OOxJc+1HDAQrxguKuTnxzG8lmqY/Th+RZbs67U8T0y8+kILw5MqRhpMiJ36dR1ksOyreqieBft5/d0ZWtVQvAQ+cTfc0LOCVL7fUZJ0mjYHH2eN5aOYBHqie6jThfHbRo/snIGpz2BlB9VAMysviEpRTzTmBYr2UU5kpKwhwWyl/Nf11xGNvxp+kF+W84LkXhE5IEj7jH0LKoeC0YKsk9LMJrLOGJa/830xHMJPxYE1jGXtAAghFGxPOXdCSSpet5pghsXmtUgQ/2OHFwXMHG9jdvr8gujT+Nav247xH5KMiPqCdGgsrADDyELZynqE64PwiK3PkBfNiqB0Zf7IQZ5DqU1ltkokrlCzFZ2QwFK3hN8/pw8UPYW7c9MEbfm/ngDRz3Sf0cH+nErcn8Xt3gbI59edtzioJz213b5VJCikE5UgVD6ffHVgbVwXEkA5/r4CRuJs4Je8lT99C1mJiF+MX9NpKMB0UIchZ7Uerg5/nsInpx4bR3Iqw2u/FveOPnwx7mZsbb7+G1VINt3W0EZwZIQHXR3iPFC/K80YIdxq/XImHjYHUH0tZn5DDPLXAOGidqWppapGeflZg4DgkOtQVm+k33pvsGeywGAUnP0BCbhLYzYlTBgi0qTFzysd8QLcK62VNCZtcqVNGklXY+MKN+78vaZ4QS/d0eff0QqoPajK1Lq4v/9+0kQkDWg31FwhRWGqrc6wKGaIazsf90pnQbt4o5tTSmZfdxS6oLpSomJb29vWVFJfSC2j9AwUJjglHrPc3TLsMguj6vugIkijobkhNVTeVY4E4nkS8SRVpcA4lMIBQxw30pQHJ3twM23jtpvb84T8Zd4ncX7jhlYZzFZrh4U/uBYWKl3jy87DUiNCSe39dWEQrbuvu6mL9Qj3h+h5fxfxqA1Hn1MiKf8q9ntxNh8qdGWeeafLOSXWfM9M/CvPGEUM/Xnq4CXxS9YVt29zj0uabbAhN1fPnqXl5SW07jRI/fxw/dZFDqc4XmmCnRp108N1Am1dIj5Q0UCaC1IfF2JeahGE8Ou0m3jDthYH+ToigToieh0/xGscCmBZYyWZhOuXwDZZMkCtiZUAtpAaz/7C3MCxKOaK+Z81eo1K7KChI9cPGA4C1eZbv9uMse/+WUw4jRJBK9gEb6gheo4F1AciXxtf8keS5IBkc11wQzKdk8p9abd2+Ie/ObA88E3xunX+7gsQ3klNKMgtdDbMchAEa/VKApNci5cZNZM3NfzDNPze1UrylUOvaS5iEUxWJTrokwACZl8wYcu5DBghQWuV9/J9nQMCpphbUaM69P++Al/UF/kt5ulGY6njtwkBbNodaF77toZYWy3PlfLgruB9XSzoHyKdTqRWd+KDfMiTi/4xR+kxszPXPM9xXy7lMBbaLr59IkJGuNtuTAcXeHsePRZ7k6YKpUBN+chXRiDZ4F1q5K+BzRBQ8VMBwkCrFzEp1MkWZxfxeWR/o76tVH8LfM94OiV0gYYgkJ6FJHXbC0kwfofgxDNBOI5XOLpsBt94vr30WxwZBIMgsb6YJp9w+EcU+0mgYrCaewuRFGXUmkiCGx7rUSWrNzi8bR2hrIMBzpzfZBXrll/NJKpmdCW/MWDukFBeqjsRV4NKTDxKYOtEL2h8zqZ+dvhOpZITPb/AjwwtPZPN8AnApsoBF2itmgUpmq6QnqAIn6S7SsgCo4mi7OLGq88pBZ8ii9ybtfKLkSm/KkK9xqgmaZDwK9EGEEZAV8qsktPmxh+UtJm+qm0nuaFdqvbXGcrNFpQHW/XGBwq8jfEFp3oXKvI4EPH5MVOZcOxjU2HFSroRwnAnBdxs68xDlH06ybHqlrS1a8jNjUa39mTqgpS970SlhcHiADJm4hEKCcDvSMx35B3PaJPuNIfo/upH2D+6R9VfICX2EtJWQQvoqwtPfY2V0kbhFSzHOV2qBhymZN/ZdqIdBDXBKtgImPBpkkBoHEv/S/HpK4oTJ0qsi4FIl6bz8W8HR5nTWOdTGI/mVcSxzxH+6Z201M9tB5wmcIgyx/fWzCaAwwwHyGEwlmEjccjjiw4kwNZ/bQ2KDH07piuw9dNk07BOx5fYyjLP49U15MWzao7a9isUDUPISVM1Fk2PeGGOFc42Y7606av2g1lIhxbZg0F3EI42XU2auG+8qOM3YstXOySS9WVH42CtlGDxX8y/DI8n8g8SH1DIGOL35rd1ULRxES3RrXK2ghacZ82bKBNKlOfDf4Zbe/cPrI0jVu6dnfQK5BbZbP1CAbutr8c9Irv6NVG03cmdnFpWTaQnO4ChTqYI+3JgBFbDgEGADK/UR2TY9wotZe1wVDz31+Iiw9JYF9Bc65CvnECgZAptnSZu3l2Yugljta30pBFVm5JeRP+VibBQBFOWuLW9Y/YxsZfIDbFIpjJvaW6zEM6v6+HmztmtMEKKAlwuxXMt2EvZBiso2JIHIr4ASWvUknK6yQzubQ3v80QYs0eyTT2uGm7dBTSdZel2q/W/OpkkD7qKlPx+hS/wi+xCC8vM7ZzrxiCn8JFiHyBWAGGamtM56oP0LB5UJefxOQ1+8QBoVqSS1D3yaIFq0sQHNXokicJSzet3KdJ4SxAtT8JPgSszMo9lwzM9uZSw2Y621lncb4U4x/EypF47amdMxHJVmX+z7TPTOTTrYSphTXnLEzdGfwD/glYwAzgsthvK4DNu1fy7G/XgXN4xM70D4j+0dNbQkXHfd9vMIYs5NNCYOYmFwf1brM7zYUfphFjwibOTMZdP1Uu6w68TxlQxK8QK8i5amZjYGFHNAFEbt/9f78kLpSSATraZgh1dnne+CD9CH1zYvm+G8Mr8f7/hOPHpQbv6PuFgU5nuzCINizWefCcOC1hnOfc4YLK29VA+InpW2YEkNYLZAd5tw/SJl3DAXVZ1/M3Yt2nrgVQAAKqqZTGvngMYMS4D9jB42powyT+CQG6COnksQh0A4O0StBdEmD+8HFTp2bZDFDtcfD6MfabQYeeOZhOARN3aCOq1acUHcdREWFqEt69z28hD60mmX/aEjpR6yAXaP62/5+Yc751DfbyY/ikF2J6U7P2gximKWPinjIYzKR+2ktmHIlVExEFlNWjy99mB5m7xMakl935IXoc+aM8xcX6tzkXLf+TAdfCfCD6p7Kx6dxOSwH4PcskrY8X4r5N+Vpt0j7Ch2TCwbhYyBVzjshviMD/RO4dq8UNOTIziB0Ng810JyW84riOcCeCAmnxhg91N2AR7BgHjL46hCxgFS0izmgncWYPCaKpPJIf99HRbiAQT+ePSz8c9MiAkVpo6gHnuNN1NWx5NSDxUzZlIXaUWiwWxOUal2yXKBUannjXqrI6Tyn7kx5jVNcCJGB0KKmOHwcHJssodrP/gE126jFZ9fPjnUQs0XXrXT8p1ehhFeU/CVcyMm3mu0Dve6j6Yz+wt/ySESXMJZAexidaYvR0GRVpQlE/hwJVSNugVHyDuzlUufg6lVNQmAjqzs8okKHp0asTVz1HUzjVy/OST4++IZXYKK0Sz010qjV1dMcNEs7f2MtBd78Rj7cCUItSS5PC7SQXBzlByfXVhjzU/wCibiA1WjRkVpJ7g6JRe+OL/PhR53OBTXWIT4Vlb3nhFJVd1DhPY99cPVsBUK07jpSkuODDKJoFl+MxfqfsAf83BdzjEFZSpqfbPoiAq4rRmTuiAGf6IFjJacwwgGWh5WNWXKIbZw3cJ3uKAxSmLVaP221mzRuisRYeIgNWKXvt4hsj8Vsi1szR1eaxgba7p9rYKT67K8nBoVqDHKjmSq4xrBi16BBPhUNoSzg7dDfVXpG9HdsW3m/xrer9+OBlLOTHYS8RZjGoZym5U6bQFgo8Orprolidz1XDkMc4jwQa8cTXx7c4ETvMfTcqaUCFIbi6fznSkuR5t/RCZNyLmhGlRhbpsWaVZYEbIOOXuj1oGr7B5A+tua5jMAi+EyOPIkKyr8rN/ky1XXCQOH5SlzpsE0Dr564qgHButg2Y/KgwcSWsDIV+fVO3fBylLaQCjZ53v/0oFGG8WGaBqw63YSl4dMUnQdXGnRytQaAfguarJcv8cI+9RbB+vAuhQ5anHtyVwTTb43i5QbYF9ohoYh6694j+zOvr1y3l/5ACoOwZkENZ9gxJRUpj1o8SixIHVbjC7sFcbvjVJ5Z0Wk639Aq+nwdG1SEHdMajAGE2BKLog36wKtZdBvzaVTJqV6mCCD/FKCimGH9da9Aq1VChcrKuy8wJQ2fTkVZcphdfG76H5LQy8BjboRSOW2OZ5/CJvOMzwauhNnmmHHA4CMch8jurcmiLmy1Vr525HBeTcIJgG7ZWVbk9GJIY3vCusKnUVX067EmfnVmPB0B81VRMHASz+smWH2V8VYoteYWHKSo3Ts8yu2xrnyqbb4rxQmc07KRLHtXCJ3DrYSBdVZZdw1NP2rI19oaNIP/ppbcE/RjkCp9g2f8ur9Mdee3gCdhWmbBCMPMuX5Z7+EbCJ0Iiz4ClZJKGy62KvFWoI1m/gy9HRFkT17oOuo0h5miYJY0JCVuW4DB221GB/6gPB4JwqxnODw6bgWNrI+yUpDqTu7GM5LdS8hdUAqASNAi4uFuMBnESIv9ZfoVFYBRNH8/QhBEdlZuAS686r9Qr+jbuR8Vyu5yfmzR6dFNnttvVHlBvfwN8qsAv62tAXErwkfbhDkrGK3yGTMJyvIv0Yv5pEVlkXJ0kAV+bZHMNGo3DQNDXOqKWkqPHkDY3N16reqxnkjZZIfLODMtbKWMjlg+jnuUuh2t1LqR6AQjrm6eYlNXEYpNmu+cv+uVwsrHOZXHYYmdrpslIXNv3NDntJiLcKv+zwHaOl2ZSguMH/Rmh/MsLM5HUuqABnWMU/FZRSV9Fl5wqBFjD39Fe7sOgT7YapGIl7EizHMEXBCKmE8H+31lzaTfFGOjZMNX+CAKwCumkNBzwGvwt36s9RJUhBOffC8lrouXjwGknFlhJeC2SrHT97d4DMXyMRWrMLpoXc64M8sgeXyOG96mUZbFbrcJH234WvgTF8w6uR7HhpuAtSact5UxE7TqwUTgOxF2vawNDg+o4Pr5PzSrCTPZIdPf1tmzt9c1cjaWThGxGjAGL8iBYUQYj7qgnyl15gz+Vrzv7pTr1IE5tEqxsgJ6ze1/wOB2JQe6ABseb73Ntw58KPhZUgGQMbm7iCZ0nPONMwXrwI266huMfmrumvjQE17KwO7ETVYWdCYVp2vDX9yGwJxFu1ppreSZpLMHXyU5PgUpEs1+6NGOJIKFkClPP77V/wehBTGvjRO7xixhlyqM1VPqcmzys43y8dziueyIeIxDuEbFbyvWf4Jop/6vta2Aznk3+F05wmniPfo8Yn9UuVc/+HUXhF8hZ2iJIdFUZ2//m1ZYqUbv2vpCVwViwRuwKldAymOtXfmbQ2UL6tZJb2rNPgMSeIMRGvDZG8BWfzM/Rri4Zs4owwzGM9LeAlIH6+I9Bfgeaw+kJm8ehfmVwQCr9baVO2r2aDfi+OkxkSDq0c0iWrZsbOD8ITjz1I7GKDvBoE20KBEMJS4GGb09aVyrKMiV9QJhDh9bjvqQrlI5jgOLYFu3guSMcGUkmW7XECnNOxbD4RAaYVLCgvSVtiW9uhaHM2nNDrCfJzuTSi47U5Ov77IysImw5fEJYw1fAG6TarEKOfDMiwjs6OyoSwsG2R1jPZry76plSaQc6Zn7SvRPoZ9bE26kMt+eFuTeyS9AsBQcCsMY6lriKJxJwK2mDxfe/XvKFD/zIZX81lySKNvj8UghytPitt4y6PbfN/EQJPvE+etZrvQKVaMSGJsHWF/6BM+pRawtDGiQFhY6w+y/SmWVLpH9cCTZHuhFaTKcHTgOpmP0ZpV2zRbd/3+UEWVHdcNuizbesaiWa57r1JKxpm/kJdAJoCyP+c4fiwjUnPo2NtJO/hXMbbiY0bI3sC5VsPjsPfPIaxPyKnKgTjwmUFjzkejHaF5GkXhcUULYjozgzisVQp/4MO2rc4/+plHMvKPnrJsO1rD0kxdvx9BWeiLyywaEKtywdItsdOQ/DXlc7prUd0lSlCngCiEJjOPNtL2ld97Y3MCo5wzRhOSWIFPCPNmIqnfJLBQPOGyxgyIPw3NGQ0bq0iK2CJZMtDO3krXES6Rc0h4NH9MaElDokZ4+vmcy7xb8yfHIKJU9YMD9zUgDAT/1/dcuTSyO/LSSv/X+3L/t/bgRS82Na2FEQnJiAhVoyNulsiGVaazm1Pv/UkgJ8yqcAwKBO+LyUv/NJPQouU6CM/NcQI3m8ASwvz4pelnhVc+NuxXBNmjCl82MXD7Ajlfru8McVuPgZLHIU5y+eDicls5sV4miVkXs6+WEUaNcokJmnDwnqkgTqMg5enFTwyufw75gTiRAcnLU1GL+xcD93eSw6PbLYlXVk25DV3V2N9b+mLq5hYAMNSWjkM2oeZ0y/7qk5D3YUz2Yv/lnAkgpp0/q4idDBQm1Ww+Z9mHse4hczuYzve9TxDYigbz1a8401XGrdvzLSVWF11ILoLLkemL4mJh1QQnF77lPoY9cOY8/nQieTp11+0xStFfyCiEVhxx0aYSqV9CC9uY6/UvDCfdVXGqB4Jo6E4/sFAjSi5Igij0QbQbde+z5qo6W9aJzEs5Vj8uWM12WfhXFK349HcYxa/oYZEDdrupbAbLDa3l+hjd4jsZdBtXh8tMSO4sSWceYTMplLXVSNBOgK79VkSQWOdrgsFXyTjdV7WJAZBzLjDnn6rirqX3ByuCuU79snVl4/8jPQ+eHcqshIij7A78FAE2t9YVL8NJKkOe9mZ0bYD462dtmpC/2Q4eDQocaDlrsWPSoBpWav4JkjDknjkfnsg5BWtRrmT0vS2EBLkqjG5Gb7MoB9LGzc6uAR951qdSWSyHRRBmrPfdITArYYq62pzl1Nf+UbvXOGsMKs4ls7w4y4uMnGBre+t1VVkHHrONsmUDeusjqM2NHAcepGovjxdDPVzqjFBXXQ+j3/Ej2EGXUoEk0uJF90x35pBzFZEosbd6k10Wup6atXCiPMx1iXpxTDXoSFaux3qSenPM2dG7zJ2OhgBvpsEPAbz+8/pYgwaNxKshAcP+nB8Y/NkJ0SiEiJ/7ts5ZDQMSYSEg7ioOjZ/PH4OJqdxDWCjQuJcAcFexaA8FOTaz6SyACWEhBVkvJ/Mtdhe1nt7pwe6j2PsQ8PpYcTIbZGGBpFOGbVjgOLYQQ6a5jUkzMxfOzMfSJV1CKPdDGd6DSdKzNNN8uGTbWStMGYofVYAZSewhKDt77ZGPFc8Cg5mupzmPWkoGFJGvjvqznaBaNKm9LUmQ8WqlKIKgsed7hKPz4TQ8AiOZz5DHf8z65wmjBHeEaI6lDiyTlBnBiwr9uhRZCPs23tQekG7C4pCicVSKgUkF/zx+6GWUGLdZT5fCzwNY9O+7fSrxM73SmY7xVIM7lPjmc8dPs+ZeJ5NgZ/8DYcz+SIZLN+iHUsyGpr+270I8h7hA3bpz8p69eHPtMVqRssTQG+kGftXoSejrM5u+NeVW2fWmkHyP2YKRONnEJxWOsqUD/esuTNCeCdK16OLkVnLnL4TSec0rbEHqZirNziPsYCNiaSyhDQnePh+G6QVOSOHmnE9lSdHrMbmU7hsd2CRj5L3Rt4XM17bpPOXpDyCBcR7MwD0ke1gjHF2YmXsRPhz8njoJtKhaFrnmYeiIIbDGDXQrQmtmf1AE8Pdy30gr+zNRhP95d7pQcIqd5eRX1unHPRzgufTgaNb+C86+PdpOAlpr2QW3UrGEcKf2z7Z7Y8TmK3cR/CWYm5BcMfCAC4akO7Fbp5Ykf7TxKS25uOjoa4DWUrGPQdG7Qe6sEbY8XFSNlDE3BAUhnZtoNtjHUKW9oi8vLvobPkEwqiqz5n3upbVWOo4yvq9OWntnl58pPxFTUygiyYvpVf8mg267ePDAlySzpBGQDfNHbnc1PKvJnfZ9seg1NM9lDU0qUl+RRc6xoFgLuUADwI4HH5W0kIRfwR+p7op4Ctma/1rTaGX0Z8RNCPl7/9GXiwzSYHgFdpC3uwKtFf4ZGk33DpvDwyiV82UAxF992f2W8ustDouIKAWefzDF9Qvb8bIqxk3UZmLys1J4kOhuHH/KCbVcwT7be1zQyAJ5N8pi+OrkMy81m2F2/jtJafWOP1Kju8rzoSluj5pNCVFzmB+DkiPmNvEOgtektHBrTxvzWXI8X4bjR43+ltzwicBxGBd9+K+QIJPIgyrVp267DrROW9lnFFAdkMlBTglRp62wqcyNfrahJiGue3MBgcTikUpFsjfUnlyJHOexDECDqC8uTPOmVBlVA/KgA0aGBrcSr0iAqCJev7U7HYlWxNVsJFFTHbmQuSYfPvJkftoHcCF/9FdcrznvPDXg3qVGhHxri3mRFAW6AT7AS7EvzGDAni8qafRN6gcHWNByoqVJ6DlTdjjxfEqmI8sYw6Clqakg19RnswZ7LLeaOMmyMTgeNsx8pnHFbhefe9nBCMP1oYB30zP/ig1msWtKeG/4tL9oVLzbV6jYtjqqeHvuX1lZP0oaUa7uDZRgqZhcBU0s+EP4FoTPdC4wGt30aIIccdzSiPb2jzfL87qrQKb1s4eBSa+9IiuFjf+vGp2G/I7cbDRSa1WMfGMyoIYL0RiVtluonT0Zf/wKI+TAxxJE37Auw4gonLQ5sTBT1cykNWdIskHxSjLazPrQ53KCPpdKDt2St4q6s79qQDqtrrcLdmlsP9Y7RKs/8xEtzgMJ2O0NBMxn0y7oJ4uQCsXba0rxEPJ1Esq7POD875waWJVIfK7FVOFnFbOQOtdbZqZ9l4Soglxj45n8Ub/1GSRprJkeEnR1DLtjcNvYA8XHjNdc6kfvbCUpHncfGpFuYyGePqZ/glQ+1Zt7X+ZP62zKWQXAfRR/qU9I6S1u67XYVEFWocSfyygK+46kIsZ1nE5JVcuYum1dmUg5UXrfGwEriRxAoH5aXhbtaWrfUDoM1vjhpnLP4lhozcWazeOhw50tKODdhlgYPRoGel+srUTe62Ai7dXgZ0gT41Hyw3Z1uE2O4JSjyCoTVYz+Oyqw/qeSFddNTCcBqwPWwaSWbNmH1iVW0nUc8eEi12clsYLF2W/gKlrQbBIx75sXCJJ0Bz8BuP+ELkZ693io0mqyon4BuPynSpk1RoaFIwVnCLULStxbfMhhDWXb/aJ1V+CN92ekjTK0ZUBBlMbfBG+7PSjNq63zM3fGumcP45oI1P1g/v4lplgWk8Rla6W/P7Yn/96zHPQ3RypgG/xaKRKgEiHtCV6lRIJkv8SiQbOTXJAGvwZ+4nzgdH/VY86L/EsK1TgvGX2FJ5ipzouRc6QIyQN3mTCUKJCpaxeYArugGs98UX8JzhWxtVoeVt3f3dRS6g/2LgCrwhRJLJIcadv8iXh79RAzRocJnp9jQsLaElKG/JV3TMRYLWTX5Kp+8vdzvC7pMz9z7Q3LtVIcHWf2cicKOifQlDOX9TUJ/aknhrm9OceBiMCqNM6hP5TkdwhkyZobxAl6VXDy03hXQ92yyGPlFpG+b+BOnOSnb28X5vUD3TgYkhcwcHlD9wAvYaupdMmO7Q8a/OpXwCWqtjz9X7y7+A88G7IAuGg3n3mCch3nisvIab3JVS9h2mllH4NgBtl346FRWQ6k9yDmZEon3voXGsOOR4fNmPYBLYW9EMZN24koaWv4Zr9Lfw25ibP2EbPs51S5rV5UgAzh8r7l7KBiR86sEJt0sbX/b+9dL++kAZfK6TauaE1ZLbjXaKc77EvCMWe7n1JbSvDDBQk6LscP4YlIp/ut6chleif4V2IM/9wbixUUB9MlPyraoTEWGHUXJlCg+PAyRxLIvrOSM22uT9+kxUZXB/apDWh4J+5SgUOcYEnapCRCyzmigpYZVE6g3SLEPq6jqCbCW5eW/b3wjKhYBYgZzr9locEQopbIgDzqnX0/w+FcTS6wvMmNKwYMtbOiIoaUEo2wX64X8YCh1qJNM9z7Vhvfhkj6/4wxfAxBzf4NYv35FhTSpJVBAFDPYfrlEJye9ltXNw2ikdya5KjaUu28Jzlq3fx+VinpDN09RnLtagKDnZHQVq+iMRHalkWZ1+CMgbJCrLlbGEyZoRAFxCyA2U35NeB7uz0pg8l943BHqXT4cOr+Pn8F6pY61PEninGdNbe2fNFhktWgEbkJfzzWNNQm18ibYpjiXgWfbQC/AZJZ1kay5ZRQ3nxz4kOxLtlQ2nq27C6kg0IDkgU3DTrLvpg9CCDPBcjaMwBK/Rfiusk4tuYnBI/jOk9hBB13/VOIkZKXmwIotV9c3T04dUWMNOICohhDn44MjX/11ikD0VPsXiNg162YvXj/Hptl74I71XscUrZ5h4EcJt+iZ9ftkgEeeGaLUXp5/Kv+x07FqOGRkgKfsauJnezOthD2uFTdDvTGx8dJey6Fyq8eqK4UH9NuYCpGw5J4dykGOvzZ2fzADH7I6AtdfJjP/oCw27Flc+gjziVKk+gD4j6s7DnjoqweVuDnVaufzSuL5nHwhvx7Vaah8qJz0qXDvm59gB2lWayOUthwJ50GHKb2+lNV4fnfs3lApiyMChUCCvHK/xndZYQwT7it85yKlxV5Ov82dnJ+TiJTZwJcx7L6jypd3vBKLACXLaXY/I9EGbv/YjYCtYhn9QuQFIykRFtCn8u9IYD3bqLmeUV2sGXJVvo0/G+UftbhaA39G2wldTqeG3Z6IKDTy7pBM3VRRr/3g2S67rjpBUyHrytL4bXG0VfRky3q9/wKLFsccyR1CbUy3auIgFMXAFzPVqZmX5Kre1DcLC4d1NY0oZYWvg5T0lflZ9/DsLLBD0AUScN/cjJL2O+XaIzb5pg+xav1y4WOe/GwfqNnNVV6sUecdILhorUJA2OGnHeTAv+LQrvHa2SOLvKOtrEpE9emm1YTfwn5CVmdGC6PW84vwVfpX3bRywV6b1w/3xohxguwWfnlurYbLzmWGGgTRXPyQzrWeeW7H3eshFzharK2mQzESX9Q+z2cEqtvzTFBuT2SJoKrj7XbPdJkDIOwoduRf0c0aUUUMUucBxwk50ioE0oUnE0KUfEfd+1ABrdWg2x846j/Px/M08nfUfspW5FYMAsZa98M76GbY4oXQSqHsgdk9LO9t9o3PfU1jWSEUjrbT9jQhuwJNKBXeu324uGsJW9lKTJN/FZT7pcMUTb15qANhUAT6Erv7iFY8wDfbZsh3Tn9rfX3flXxaQvEUj65SKUqZySelMe60kUSmzO8aeqSTqXu1kY5mb1MF9gcczJfEIVA2M/LqWIzypbrnH/k2N5f6gT7p9HnRZyISIYAO0JgBe53Hv88BR4w3x0RIDUflKuLflBFrdoRsW7sPP5tmZ3GlpGW++/IL+ATKCGXl0t/dfMsSxY8TnDEfZAFKOYAi3p9iTSWwM9m4S2wytfoskFAdt7a2i064+IHvexf3YTmgGn48e1Y6/FIMyFi7RKKyXPcsMzLKQGcffkPZ/cijzGRTKCgL1nAGV7rZmU3BRLkBmJ0e8RBeCqe3r4mTMwnyANek+sdjgyG1xIlEh2FsHBpnFxhkQZUkGlPz2qQcGGs2COFpDEN+3a73cEEZJLvtXWtzUXl+lwpV+iJ/x/cEtmtGz0QrbwnLttsyiaOisoJ5JIbKFeGg3dvMNXq7U3UJoLG9VG27pBXSoS32tx8gF0zbvatnY1lUIDazOh81K8+wff7YcgQPzVLBvWAngfV1DZQ4qOBQ4JhdqEltGhXnTQFC4bmpr/1d+KlW/5BkJdqupq8HbCgQ6MIOd8Dje2pyNbh5S6g5qXecYOm3nxLurTnfi6nq/DHMQ0TYkfqA49XR2Ev5lRLToHrlkjFFsGrX1WirFpaRgwpFfsKZR5Kb6v7tMhlOpviyhlk5S771F4sKa5g/SSfAH+DqZ7Zq7VKr0fCuA6T/w+be1np8d8JtxJhZubhWvZood8ahCNdUF0N7qX/9zmQmeJ98z6vh/Op6Gn7pLaMoU77zki9qpHVGZxEsxebcS4Grzhj5+jiLUl9/SU3ZfsVMDk9+gSdH2aMN5mSxDxvFUU0o0vfbziDsFZtGNH7r03ajuFUyTvz3PJJcIPqn9V3ds6TeLpIRw+pV2zhTZxi4XRrZaejAh6Z7VhhTJ16ODXRUCGZAbUB00M2hblG6Wuru/RCg4ElBOy46IkMZMAS2PZQJgBWWxC548zIg22GiOg9WziGyaZW9+h874kMhZPAWJ8jbO8KP00C3gbIXXy6g+L7hKoj3oyKot5oCahSSwcrEihz39lChcMtoEf04JJEqYacnBcKsD0aJ+xgAODVeqN2G4mpLdP+G93zD/yH4+VsLhzY22OeY7uhepm535jLlUHV17UFO0OvzOH9qE2S+N6qzT3mY+NILLiMgQkezYE4NaCxagkt1IwOYm+Z++myJvIIV89S/CgRIZQIZvjdU8TDoJj4BZpMlFeUv811obVLG/Yo475EKQ95Z6WLnHzsrBOAPpWqDmOCFLfNn7lq/OqEdncLzg/EvExCil5zbbM9qT3gqxmCTnms8ZcCPDjRGpRswB8z6amM3z8ehu7sFOVB4N7sYYuGt8wluxkMSnnfitU7iJ/t+3aVZRz1d9QxJK68rJEKijKXr2KQTz2+dbZT3evHpgG9TST+SiH6j0sGZi6J4DsdMGlDf1oH56JUlHD9WOmbbdW8ygnJ9sYGMPiaqWGqPF7OWpI8IS6iqDbrn3ae8itVnRIBd2Tnw2+oL+hOUm92QV+qReSOWRNcr3xs8WXnMIn0oRHLafcbOHrnHEPVeUxCW+dtXr+KQrmQlF8V2JtkQ5O+Gp1tpbVHYmYcc71ATTCXMFDhkBmTq4zoaF5AoA+9qLILV2NzSZCcH3B5SPAwYcGqDFttXUhOL0yF+c4iO5g/U86W8HE20ylcxnfexyDwYM/4AszG9FHE70G1TEghn8O2NPBJ9asqHDXnyNncnmkHaH5pCdhcVTRXlMOEAeAYxIxdtYArPkhkFcombp9+S3GvqFbzXzahskGP5iw0uzAwgT6gqoee21YpSmJjrxNp5XXXYOYREeJCVGM6TPN1iFKZpFhSIzoJ7obXhLfq4iMtYCnMcBRPVyKEP+Art6b3eLTKiAapM+b+lFEngfwAAbVxMvfC8sLa7ne7laij9jev8ZJLtVu9EzL0NNJSHOqf5ZvEeLJrnrLAH8rjv01axByuCSSIh1Mre5MNEwgDcqfqvg+vlfjwxZY799Uz0u1PioOWF2/rnmUIAmAAKyumw3VzzFBK54dRT/OxKg4NXU4yY4GD1XLLBSEKiXEAdrxIKRNgibzdCwLRTIKFTWzfJTW/ZPbAcNSSyrp+QZA7oQg63p5LUGTURrJy3Z5fEd9ez6ClI6ACfRO+z7wbs0nLQUoXXdaLWBYp17TEl3+y5WNtkazRBqLdIzSlXKPm21etZWITlHiEM18fhJoAvQuShsnjlvT18F1hrLka2H9/VxtMXFtE1I1z4qLyFUZ7zRBD05+WLTqeKzABw5Opq3jX+cMTRKpLL/6NAi/YPRGZUaBRZcM3/8fcynRyGKHFWJ56/3O3ZCT/tNfcPxYpeIMm5/r3sYOIiIMbXo9+icZXpjDMUg7o3dZ+Aj0Ay/mhKwUsM3bF3I+kM18X+fBT35jfPjhzzcuUdoyCffzHKXgPLM4ufQnsy1VZgYnMJpLutXygY3jD2IP2AqaSg0kymIvJ2upV4nHQg+4VZHVpU5t9LQHzn++/UtanvyrdjXAK2L9qYqZ2EjdLAh0oxjo/LJjXBgTz53ebLR0A/7LdphnORExRZZgZOqU6GrijsFPrxby71LfcqaNAtuXaiHCw+sock56afObz0SGzZbnEQur9GQ9YTmfEM7VE5bIqCswpJM2k6q+YXKpLht8JnU0kFtr8bEcGfFF/5j5/DL7LJh+h2VmCf+QGtJwqr20T1Rp4AIEzV1QL5QqTA65pB7lgnT7ntJ3tc1vqcnJZ1ZYEmrYh+Lj4IFJ5UadRzh5KBQS2ZbGmHf2gWifecUNwdgb4yBr0hIw1fa5ou9Ro/nE9w8PRGDAgwNijOhJ7r1b9u8ljpTpk7ITRrsY1G8mt2f7Yn0uIAYAAANcASkUXgIBODtCcAEf8ZO+6oOZRsRzmcKY4HMdeVga0WVh5PLQ3wZlbjbpAZ0CCtACgjhgwwE5S82a5MA3kAOW6+vAAAAG5CIyokhFX8KOiolE4A+gAMAAA=", "binance": "data:image/webp;base64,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", "usdt_trc": "data:image/webp;base64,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", "usdt_bep": "data:image/webp;base64,UklGRpZJAABXRUJQVlA4WAoAAAAQAAAA/wEA/gEAQUxQSMMZAAANt2GmbRsl5Q9zNNp7DCIiL0VpcPJwgjNNA0QcuW3kSFD1zHQw6v8P7lQ9G84R/Z8A/mWlkp5C6crzZNtRTT1zP4bbmuohRZBtqUZcZjPFkGcWhddJWtyxEXeYJo9HZRuBYshuEzyGFXIMK+QgW8CP4cfwPdMGngDZguoObkhqbaS6h7sk5DcXCkHdf01h3LaNJLr/ujMznj3eETEB/nJ28v5q686IOW+t1leLWtRisaen58g+rDgQsihFSFPD//R227at1LZtpVQbOp7/YP7/PzmEkj6A+BjOSv80iIgJ0G1bextJkvR9PwCSJlyEzO4e/f6vpPVMVmVmhJsiCfz/d1EyI8KMqKuJiAn4H0//P/3/9P/T/0//P/3/9P/T/0//P/3/XyApakuJEDtDMLilCBA90QoGesVaQLeCgO7pi/Ku/v94yzsEPxAIgEDodmvRaP0AIBMJG24GCEms7tBPyhuYd+jPkV/hPbflXUn5iEACFLC6chT2gqxS/OuaqCQoyPUSlh330OfI+3f1BdL3sq/oDrvxtbb4szQ7PA03hKkPkCkfmhEBLojF7ZEFou+An3On3OvnGet7fbHvGF7lOwn4ARZChAzKqf665CR1ASTqpoBMUKhbclPim8rdgp8Fgj/GZ3oLwbzPBIQIGswjZ6ELMk35/N9tYCYQdwZdwfKbfFi+Un7g5UdufgC5JkAxyuv725urA1BRSrRiBpE8xgJhNuXTNbEDpIy3tJZ9BgA9SAbQWao0rWtsPtuvXyuLYWMLAGMyr237OcEMbi2AORCEsPFzII3zl0RsbzmmJ29LhbYc0TS+JsC4vUCfikLcdpjy+c12CVucMkD7fVqaNlyanv1/v9E2GQAXnj/l27zlEMcDQG21HIkBcbsVwzkGF7jVQkx7A1yx0WB0m5zY8iXnCGvcaKnUNXIhN5y1mz3tatRNZp6n6+lLIra8btf004d22mYywszNuOWASJSwyW2H+Q9RAGLL08OBcaSv2lzM1s6J2PqCAqlYFTY2I0kCC7ceIFcuKUIbyzKJenmPDrBebi//srtcfWMpCYZi6IHOJBCgNtWU26/yPdkByFhWPh189i3FvD991YuhDxJKKa9NZTsZoioxi50gEUprZHIrpcL1VFlg6gPwNr6kt5mjuJFAIMACoRdGKbwuQ7LYRrQxvqy2N3RDAk27XbvVcRNZlNGXL58MPdGl58P6BWUTkQHHlNgVzAAqZFuI43T5H7Qd0RUVGLNWRrTto0yuGDK645DrquzYuiTlLg7ojAQUeSjz2rR1Ct297tEhW83vp6+3G7aOIKmUHkHkpBVJG6cc/A9zmaxHQLIoh6GusWEYNi7L5aOhU6bkyRBbJgnXsDGjU5rA3dCatgt3afmFaUSvVLTX94d6rdRWAZSRknUL5CACFtimVMrJznNhtzCd4+WVy6JNAkNK403sF9dV0xFrwyZlxloOIrqGEJGc2iTjfvmlKqNvzs33T4kerg0Cy+6G/sksF2xz0GSLS8U6h8B8HT88r+e2NZTh7pFI9g3QfB5ej+uyOQyAe8kieicFIUhB2yLt0x9+G3fooPIWyuOUatOGYCgVLIXsIIiwJAAQNmQyXpPvMtFBCa5zOz7lpWpD5Gk9OQZ0UQF+XZ8/lnmJDcGgyMG6CACRcBCENkJSTrr4e6GXUphbfnpZ5roNKCjRB7CbCMHgQFuxEQau5zaMoHoJQAop3cS8Cewpfv6a9waho2odn8rXWxpjC7AZMZLoq8xTPbeSqYevKC9szIa+SrHKDjZf4+FjVjCMYF8BSM+jX1c+fCm1Gelg6K40FfhsDXroyDKdfvUPRH+Vc9zVmdH8kaNkZrFjjwGwK8sZDD5yNuqCOg5EhyWgivF9LPNDV/BltiGhz9Ldjs9a/JEjEDSzToOElNyYIh61rJTaenlPdFul7OMhr80ftD8tMRLsNrCSRND5mHGw9guKEV132T3vltoetGn45Y94l9Bz5bfd+2mZHXrACG8oY1bXoVLUSJl6wHLmTZWidR2I5cYPH3iZ9XAhRaAldGApJzbxwWLkHEtLO/Yfb8ojLBx6qJBS0eX6KaEDrb6fUjAaHmoLpRUHUwcSTAGB0CNlY779nxhIsP8Q7Xo7/PPL9VQfKRXTJaWEHiyoRZrGVuNxIpIiYCM6segyLwPgj5Il89TWZ3Tj5vI8Tja7HiQiCJTUjwQCgIhHedgtv7jt2I0ILLf68infZj1EjDyWy/rR0I0FePXjmK4VD7Hltng6ZHRlk9Xgvrhmf9LI5WcORF8O+LIM757a+bw/goHB3Jn+rGiB7VWppHoeR3RntSXtp2hvtjcwZvr1A9idEBqP+NqgBycB1TAmoj+bcvILrEEPzW5Y/2/kA9GhBXjbHcfL+bFBQtQDuxRAkpnCA0Ojr1UYhE4ljRkGlx6WQXF1jWCnkrArg5vcHxYx6GUA1acIjGImnI8JIz+1P7ztBoPQq+mN//ypXq6PiQwa25qJjk14HgcsekyKsIhj34LJ1fKU3PWIlPUXYYe+LbTK8XlY6wNCwMkk9i2AagQoPJxJZrzwBd3bb+3p3X5e6qNBIA+qR/TvCE8HW1ZCj4Vl3nKdBlC9i0Jr2u/c/bEoT+3/XoYdIfRuIdqZH97zbXkkGEAODSR6OGEQmxL5OCRiDqZM9HG1Umx1JfBRYAJqRCLYyYAnLUvKIh8EmNXGAUQnJ5IoWiXsMaCN46//b3xCR/em5/fLr/MuPQQMWUIM7GkGDaaT5cfADjpzmTKofiaCFmbN/BEoQ/y2ciCEji7kTE+qSXePQYtggaGv0+gmQLj7iQwu189CVyfg6/Bu//Urde/IIOVHmbranyrttC7p/pW0fNGBFHo7AZDF1tXv3Fh+/nk6JPR4KabJ6q3eNVIEBxN7HM08ubW4Z2UsV3hOIHq8InY7oa7w+8WEUBRDr49xcM4VvFdESlxxIDq9wBzTU6qr7hXLlN9+YbcDLuf17qd0nuM+EQhEvgHqd2thYQzcqcPT7f9+RYWh44dKLmOrfpdyaV9vdKHnz5FgiYq4P0R2AcWEni9VxzSo6v7kkb5UJfT+1tPw/tWXFbo3f0qNpt5HQMkkEPd2GPnl1zIa+n9oabtjmWvcFdIGXr6ioP8HXDHsc11xX+mSJlP/E1DACOG+lrRclimD/Q/Al3V6HtwrdEcMCChD/xCQlAZzT7onS22zHwaA/wigtJx9tyd4R26tzX48DNA/AgQt1zhMpnuSBCEk2j8CAEgUYbojgcs8fTCzANj9xLjU549t8bgj0vm6+8xSVhe6vwkenthwT8VrS1McMsoIgB1PwOLcx77NuiuAuH6xlwN2+xLo+WyYz+O/HiMC9wbtzV8PhEnseZIZKMx+d4BoaJ685v1eYKdzxLU9/YdIdcU9lr1dJwsrxdHrqVg87cMX3CcsK2N1qCQD2ONa2E6p3hz3Oqyev9yi7o4liB5f5/I+hwfud4Q3GDnB0eVdZnDpjkHTGJe39Wr7PcDOJnI64oJkuOtl8svqzfY7BTo7oenQfl2nMeyekcnEVgEk62yQUcw7VGTeszQehtvpOt+m4yCyq5kTfJ9++c2OBbxbIJljVQrb0dHZzZAMqNlA3HEyl0nLZV2wmwzsZwQUdNv9hKvSFPlu/Wnxt9grHYe5dTSgGpiP9nZhhvGecb7lJw5HnrLU04SMgC4sCTDxfkE2+oxhtgNWsZ8BvlJ8fse3hoZ0xwA7L8NRR0MlurrAjDHXN2Ui3zUsHM0naMou9jMBKsx9mKIB4D1DwblOsKfcakcDUET49HJ8W4iW7hqXix2MiZK6GsAEDH6WEfcNwsCT6LsnNLGnQaG1HV/L2bHM9wzIF2fRkNPN1NUAmXb79Q1y3jfcMlYZYzA4u5pB5pWDuTfXPcOgL2tCfMje0NUltaV8PNyqL9XvmtDMmAxwsqcBMKaS3ggL3HViSrdbIIanNItdDQpfpn/9rq21Nd0v0MqyxBhlpyb0dvn+efLVI3jHQCUml4mJENjTaMQcu2erHvcMzJN+a8F4HmNFX4/QWZ//ebjd5LpjgOIt9nsey3xVX4MFDmluTEbeM2gVmj2bFVyd6mkEI3ZTemsY7xpkl3N+KuMzEoSeHpVinPjb7ZDFewYtNzxxPBAJDqqbARIw+eDgfYOkq5e9ng+3E4Se3mKckNnmGHjXILytu72STOjtybBaBNKdgxY6eCp60tyobkYgnE8WM2HgXQNQT3bBYRfDFV3dG58Ot6vGoN27dRbMPSIh1NFAWgRSg909BZYl/T87vrYToW5GyNv+hV8XjvcOgEIVabxB6OmUcklnL/kByLsmnb/EhLZS3QwWGSIA190b4WeetPun4QuJfu7AgEhaGh5BigneEkB1MyABCBn0ANgBS6x/1PF9O5H9LELH/fo2+wPAhDSnmzA1q+jpGrJfG6m7B2ANZzw9RYUc7GTicmb09hAAcQEt/1TaYupk5GK97rWsj0IUpp+KO9jL4GQjio+BnEtLe+4+2AJ2MeEyx59HtaaHAMByxajxOaL2MWAuL3/ssAb1KFQSbAlFAXax1aLZkF16DCBdY7mtnw+tQl0soQ3H0tZHAXFVIA0DZkMvP0AB9jCgwhvqnF5SC/axajkOtT4OANfm6/SSau1jXlqastZHIpAEpGCCwP6FsICM1MOQRrt5XPz1WQvUw9Qcw+iBh5GEw5N2JWaihxMmIIUeBoCWw9UaXobq7F2iqBhHtPZAIKd04XodPyWv3Qsg5zCquR4IQEGjWWqyDgYECRGPhbS4jTw8LQ3sXZcLh4vcCgC3lYN/el1mR/eePMJ2Y1FAz1PYqGDnwlqyHUB8xWjD88iKvh1jHjLthp+Z0rC3tVrfAjJMdlOBOdhu6ak0sGt1eTv9/jJv7QaAeSbW/XOaHX17WmsxO7JUozJWZQuwY1WHI1vqS9Tr+vIUq6lfNbOOg2lLooLkU2kLenYgyZYqlXD4GU+DB7uVMS3cEpipeav5fb55v3rfdgTwSCmGXIPdyhyvck9SyWu02/n5kFayS0Uixq5SLQjbT3WFuhRgKe0KiEHhmGMaBPapMV21KwDaGWMcP6XfWqfiosthY+s1kfsPuKBfW+6MEIvboHfPZSE7VDPH63prYwBc3Gifd74IPTppxd6ucumltlIU7E7DrBXuDeBn5Js+TK32J8ZkZXtTZ2Xmna0N7E2SIbk3cMze1nN5LivYl6LGJft7W0ztcMQt0JuNcYeWDChFtQHBvhRiG4SS5+bX9eMuVlNXghF3CFHNmA5sLdiXMtli5sE96tUOQwN70j7TLKpiHV+xVutK4R4BcJLMFp4hsBsJbVPOeXG/3Z6PrEQ3DtwmQOc2JPs8zCewG222Gle3o+UxL2A3kvYJwHrViOeP9NqPwq1aVmTsXxkJYifabukaqcw/7TmLfajdgq7Nko1TrOjEbhdWuGut9i5XZ/8p1nYB7RLrXF6T1y7Ujq0rEixDTNF7Etww+HALv/jT+9rAvuPUlgEesPZUMKPzRgvaMSvNEZ72Wc5+E+ks3LEh5TPXmZ93c0PHmdBh0x0wpOJ09hsI2TYb8yy/1qcXLmCvefN0Wu0azbQQvjumxdFpx9RtA7CEoKdjrJSDPcaQ2TnAr220/Dn7YuoxKYu9ixNTyp+SHOwx17H3cqzOI6cPXJ2dJWDmODYPwDxz0O6QZqGzCg1Iu7dUFUXylOhgTyEQw92DdFE7xce9V6irMGjyAMbVadjlWA1dNWF8CLCyNdSaX1Jz9pMYj1OXhwDAgrZML2y1o3DJ05pHQTAYkpQksJeQwjwIaeJcfVk/PmGBOkmX8/Hb66UHgWSVUcOEmeilgc2jAJBDdXi1p+zODpLTHMfwQA5Mp/AlfSx17SGMFzr1SABBGC3LDV10jtaFx1LSHLbTcb9UsHe4UBjStgBwXdMQnw/1iu4pgLDA5lwiTMedjgxnxxCAlgtQtTkAf+OY8rupNXRMAq1Oe9yETYIx58GqwH4BhBFCYIvKOXu5rk9PaQG7haeApcBWna9MbTpidfRKWQDBDeNo5lLJcrBLwJVKbm2zAH6rcYt/GjCbukQsaSzy2DBRYUxlWALsErKg2LaMxrKEr+vu1RaxOwSiYpjesGmNNiOW6UWt9QdIzfIOW9cTQRBI3huEhjFi2TxDSbcat/rxgBvZEQTOC5+B7QOiJtGGobnQEYmAZHBtH2CwtiqW/Jwr2A0UUKQBF2zj9YqRh3f21voBFAoOCRu5nlPh7hUz1Q0kMpHYypJmTzs9vWome4CsrXZMdtlMAC5rLvbBWIUeSEGyJN9SiwI4BnY5nNuvEUIe37Ct28X3C98Pa9t+Cjk0GbbWyUakZOHkD0x8iACB5svWUmCutc1Pr3YDf0ACQiowI8CHJthu/voaN20tAJeaENMBS+AHTPxpGAKAHhrK1sB0CmzwuUQAHrsSzh+M2BqSRJX9kAyPqwh3HT3XVVsMmZdWl/jnEovpB4P5wqN58Phub9keF4bVW/mQNAsbPZCYDJDbD0UWSIQMCuGxZcCAiIiNZmVcKpY2vKYZ/GGIcY3xg0bL3n7+j19eDwXpMYmxQFMahl+x1ZkZq1R3u1xr+mGQuLWPEwuK++ltKXuzeEwAqsaU8hVbXmaA2GwI4Q8gIjwmpeRnrcYy4PwVQwH4aCSEW6TBTrHphgFX1xwfd1H5CSlebuM7G/NZQErTsf23/8HnvSU9GsA/cGj/8rVp0wE6eZnwoSznHwIoWJCaAwAIQlAigno4ZEi4LVnY+qpszY4527A6vzOxzSjPebIT/nxiSrz8zL3dqj0WarYs/HyMtv0AzFfuePioxfGdE7qklwPGK/6iISXNvp9QoMcCauv19voa6ILLognTK0ETvycFfFICv8ZfAsgkU7PI4gMhemCw07q4ugACVy/D8uFZs/jdCDzP+w/Y2Snw16Y9rm3+Ga8fFicfhia/4ad/u2/ohydPI8ehVXy/pDyaEYvw1xMMV8DSKjyMZDRLY4t+oIoW0srnoTq/C7EtOmjIOOFvLwevuP6CvM8ygHcvAouPnw2tdgQA7ay2Dq/w9n0A7ZQ/HpBv+HsgTjhxejqmIB5AVdSqz7yiM9ar0ZSSU9+DFDHIIs7x9wBkYIrJ3A28d6LEnHK9ruoMkt3WWNaXoy3gNybitB4+chy+4O+cDlgab7/xaQ8Q4N0SVdFcH/b1VoXuaFViHMZYhW+c5LrGwDzj726wSL6U53F14o6TEKJyGk5N6JCWw+HOXZbzGxJb1TGm5G/4PdPk9FZnjIUJ4D2K0GLu4zv4ZUaXHJJdVFd+GtaGb3o52T9PZlf8rhmKdvvtdHjJKLjPBmtV1PwTTw29UhEFloBm344gZEKttd8HkJPRDklucZ+QQENivTR1CxvzLdq6PL1ygd9C1Mn3nzDxjN/d0pRTnH+5jTkPBeQ9SeKyeDb7p7KeK/olzbRa1fCkpfEtSS2hCWnFN2g5iZcTXlLOdNzbPNd1V3Dw5uibi8vi+aCKKvB3EuGV+xjpb/g2PbzGdKCZJA8B1D0Q2eiB4ZhH/hFC9/SrUrafjAv1O1G8rPY5p3zBtxtaTul1SkdclxQS7iHRHPNaPuaSTy3YP+IUE8un3Brx+9s6Urr5t4Tr2/BuzIf8FRDupQGCCD83Ef1TjkV4wu6dLeDvILarpp/ywDO+ZdGrKDMe9hGsDoH6cYmCqlN6GYy6oJsu5zxgOqK134PALT48R57xzfNcJfzTYa0wGSD8uAkGWqXF+G5pN/TTuamIgOUQ+HcR4eG7KPI3fPuaHYjXU5gwhCFA/ZBEyOmWBibiyyL0VMXN2y0+HluF/i4UL/P0niU3fQcQPXCr456HMWaF48dMaWaFnifu41qFzvoVMI7kavj7mqKJxkX4PtVwUwM4rIT0owJZbSXIdW1CZ1VDdfeaXlNz/k2in3H4mEs64bsNVKniK1JBThGSC/4QoqiVTpWDlSi6oc/yFlrHY6rtb4Mti457DjO+b13V1vQxpRELGpEfNHBrbOml5COujcEuIyUQxWkS+FeIkBsxUKf4zsJguShaCwW48Ib/JvFPQrDmzpFE/KaAiC6bJtzWWP3p1RfqryB0nqdPI/Mp8J2nCUGfEc6jpf2xlpeF/ZsgCL6ASFO2gS0WdFzSFtAw0qrw1xK1pQPyInz3REK+yWsKJIpekn81IbmuMqQXltKioe9qyGsTIw6liX9G9Kv2U1b6ih+jMChCXi/p7NnX41gHiN7hl/RONAhBhMlAotgF/Zc52SnCy2uq9c/Bbhe+P4ILfpBEBmAXV5uL/O3LiXWa1uXwnS/2KmLOXCAqM7+j6M0Z7D4AAiiwREF/RgJjMC1MP4g/35gi9cpaQbWGI7xaX5JFBDATaiYay1EeEQLRgxVaWnm2lHwJIM5t98l2vAg/2ALOK6Y5Tr2+JOZ5mDUmXdk9yThMggwLjkkmIDzQl8/X6X3sxlUAELOPwYYfc53fPOdv/PF7pv1DYxmAcbeDlzhLy5rjwH4AFN7Um26ejIcBSa1peN4lnfGDnjzTeHCcEmRapZmR43sBcdMwEVJClxbrb3r37CV/uaSXVKYTfvTn9XYWyZfVCXUkyjCjoODgeAlLbbUm9Or1K18OQKMI4Nx+dNX5gmS/t+ylJBsDzMpx0LVOtK5qQujW0eQtTcifMaQ3/PiDEchWrItmYkICCKw6pvg1Lvt6s2PiTuWKu2lcDwPOQlYCsUBZeKG5yl9fmOeSiaWF7kdeRQQ6ywSSFkn8WhdCERHCvc7k7uRXu+BExT/0M/6//5/+f/r/6f+n/5/+f/r/6f+n/5/+/++iAFZQOCCsLwAAcP8AnQEqAAL/AT4pFIhCoaEhE5ucXBgChLK3cLoXtVd+Of5/++7yWT/d35n8gvy3+amxP1/7//3L9s/mT3ydpeVJ5F+kf6r/Af5f9sfmD/y/V3+pf+37gX8V/m3+y/r3+o/aLuteZv91/2W92f/pexP+l+pP/FP91/8uyo/unqI/sP6tH/f/cb4Q/25/eH4DP5N/Wf+f+f/cAf+H2H/4B6h/Cr8ZP1G84f77+RX7leyv4/9f/gvys/ejQTfeP9F/iuOXgBfiv8t/vfo9RWXDXtt9m/339//JvXc/1L/Zcw7QC/lf9N/zn9k/xn7M/SP/a/9z7nve7+X/6T/g/5P8nPsI/if8y/yv9l/x3/z/x///+qD2N+gZ+on3ukNhAUVF1MqGQgKKi6mVDIQFFRdTKhkICiouplQyEBRUXUyoZCAoqLqZUMhAUVF1MqGQgKKi6mVDIQFFRdTKhkICiouplQyEBRUXUyoZCAoqLqZDLIqvUvpoQdiMehGppwDWa3ne+YVF5HL55SKlQoQ0pCkAjHS+OA6O1+4P7gfCeGC/OvoXS2uPk2D7NpQe/lmpW59xiom98xMUoZCAoqJJzA6yf/objepWCQhtf8f8rBMnKhj7c/Vr0FleqwqVFzgmYghf4kJRdTKhj9qvS4ebqhM1/zeE+inyhDgabXdD2gcQkErnk7foPeaIK1h+Rc4IUKKZSTOCioupXeqH3g98lm4b35toRzfUqGQgCkhGD5mUdGajwukEsquClS8bg/uB9KEQb8ktevhUSYbOgkdHH0PJBt8tcqOEkDYs1ulW0Wk7JvtMcOGImlPWoCiogw3WONHBux+t2UwxF5JkKJ898vp+sOl/NO/6dMF/VDm12sn31beC5/56shwGEmFNwk3hpzw4dTKbB/pLRLPFEkmnwRbWGwiDig3+uchn5Ltkm/tx8fRWZK9Qr29KP1KpxIUA+0Ft0JqBBLf5Z4xh3gVOlb9pqg/f3y06AVgrP1Pdq+ff2//XCMl4Yt1xeHkhKH8GooQiS2Ieba8UuYMlDxQpFlW5+GEQy5ZVWScirdgN1JroMiY9Uq7jF0qv1/V7neWWq3oxQvOAvNDu8uNRu99gbQhAcDWwrx+g3cJGWkupKgOMPgwpwFRBK41P4MheDsnu5z3FyaVRHzJhz2IUMGB6LMk0RDJrw8BQwoqet8I9hrbvM/8ngn1XB6Grjx7/QxVOZ5TR33EOE+Py4NJgTv2/jZ/0byvvNVsWRNweUhUDJGLeD0Pk3lixULl21MHicNfrtFSnIfM+GOG0gfml990Z6OAGlXd4z0MjZSmk1yrgDZakHiTKCzASzh/lJ/GiuY5L6CDykjggbEQJeZ5tveJftj1xnHT+Ut2L9RrB6nlEnAVZHwKnuhwnUsx2954EA6583Fd0DKqnwRBQiH2bfsLPgO2rBoPOQMslLG5D4BrAdWXUvYJAO66FYkukPO257wPMdFz8hZd9FOLfqxxShHJq2MugeBflCd6PWwwcE/OOLsyda2/G9g4TR56wg8mnD+59M9KIqQYOfU8J5rmKjsb46oGHf7rhOpOmO/BmD4UqifdEmAu5lViHgaVEd54V3GyDjLzVjRJ1kL4JqB/qv+ITh/TVfJsB3YDMT7IyhLDUks0vL8Y2XxmRj0Ocio7X6ocCTdZXXwAROpEogGnlywcwKYqjPIK1Egpertl5yVuKoeII+EQp6myRFjtZQNHY2dKE5q9I89nM3cnPNcfXw3gTj/0RWcGaOmrRELFxvwLw/bFOVepkj0QyQDjL/4DjWvIa5OAlKwayKkwMHxcrFFFEekDiRJ88M80o2QjDFfy6ZtVtmWgxsPg8cg1kFFo32jpMF7bP7eeaYZ+7UoBHuz+5F1odJXmCwRdPwHkq0LPgKHLTOCiouDfF+hIDqjeeimz7qUO3PXDKkBmyMJBsMJfovxU0dRi14fnxbNNerSz5TMIjzrTE8psFW5quq2GkFhPlIfTQTFDnOUsQD626ocseCodcPAakQ3JHX4H0kP2So7X7g1WxyChXziUXc2oq86ZWT5+7AztOeoSZ4lnQ99NbuoHWfUjpF1ScM7lcmDWdsPaJDhNVQI/7I8mR79eapfUPxSs3ikhONikc0x+NqdVMVwk8T9qHkKUMhAUUsAroSsvbblJdquYOX5vTVsxnZMJ7XSb4062OVh4PCloE8v0Z52Z/hNQL+GvcqtozfLLDIKpRfUJz9VILgEi0zgv+z0oKerNUZmEupROZYAuplQyAmRPAN4MbbYl04G8MfthNC7+K7lPaRyJZyoZCf0FHORWgvl0UTJTIDv8AD8+bvYKG6VFgr4Kk17LOkpOqQzNHBUcmZsfE17EM6nwVF1MpunlLRfCqwjF0AebWnCKDKcvMbSHWbyGiDrPUgTrYrzaYSOf1lNhN0Jrpr1nPfZe7basanENiOsF9py65TijHqG3nhzzns+p8FRdTKbqWaX+UYzCCIzjpgX9TJexYM/fpcWrBnbagydPrH4mzQnZDGR4ENiwg4gYAl7DDHMWqs9pgM7uPXbDPywRcNC/k2WGDPqfBUXUyoY/dBhnbMdaKcjbIaNHsLhMHlwFvf+YjxQEmB50e1rxtRySsWfxO3/9OTOra42gXwSD+4MhAUVF1LU/IlRdTKhkICiouplQyEBRUXUyoZCAoqLqZUMhAUVF1MqGQgKKi6mVDIQFFRdTKhkICiouplQyEBRUXUyoZCAoqLqZUMhAUVEAAAP7/440AAAAAAAAAAAAAAAAAAAAAGZ/F/sSPy8nHCLbYaD1fdiD771HF2mDAgvRBAFQ6lMjMvQf8TJOJOQWkdnDlqQAMtpPrSUDOWQQpTTBiKOj3th7UpXAYSjaHnoihs3hHK5jqTI0k1GmDRj02lhe3gVGX0qfy+pqOFbrpdq78L2wRCRDb25Db7XYMyA4EBkKrtgDJ+ekTrfBKe0HE9Ib0AP0Pj7es8hW3ga9KdbDRPOcC5OQCVlVke2bGHFdeFH+Ioh3WPlqQIIL4VNKUq2v4wMhAXEf7ZrcRHNC70UpgbiJVg5NEDwsljWjNxR9FtPvvDm0WraQ5qAzAUsrVmSwEVZgSf6Z8Xf+ISTV3YBOJE5e5Li6s5NLdzDd378XyNOngN/+HcHXCG4nUZNBOnWGt6PH9C+GwWHFe9tNMTqw214/vzp1NRyrMKixgPo207IkzV0RUSNaXTPKvGAvs5zW0fLtkxfbM04L4+FwbiGP33aOnlMZGacI1ke+Btb/CiYgCCCAzCD34pBdoBdlrnETLiN47rvnU/Efjuy9sD9HrdD7pi1BFV8v5OfidmhqSKjXGlyKddu6ns6SvWUaW+NP9M/K3XUvKRaDYFUZvhebgPR/gSRc/a4foRx+0SbJZ25Q8reICOTgACw/jidXGgHMf/cU6SrBr5WcCNiVy0SzLx9K/6tTcHc0dyL2i4ftTgYVu7j8su1dc40XP1veScEqHkUU6DUHmj8KiT4TpDy2z/QyZDSEhOmsosUbYRomBKyh7p9xE2BO3Wt96dzcI3hrhlN2X4qZNG2iyMOZnjwIYLbKFhCXB7CfiYqKPQKWzC6yWvcVUiqFErKD6czqzeyyzTg2oNOWF2kOL/OYea6wA/6i8xjuw6Gi1SZUWqQJet1gbCLfAzN+/2KIfZgOwRh6dmK+gHZVNr0Ip7nTBDi8m0M44/xdqfKFZSmDX8AhCIrt3o/KbIRMc3EWOqzyBokpTV72/xcIO/+Qei8fmvLwxGZf5uEi1+KnJoI57CQPsr3/GQjLN+udVvmKShloL5Qd10HwU2sLEdPbdqUAd4m7aePhmfmoNQ//TDwxYBFi/5nsTjpHfaq74tqOUykLdgln2g3uvuy6xyDA3/pVM19zDOsbSzp7U1pFMjpm1IMl1j8xxqGvP8sCOgC1XiRf90TQRMMPV6HX/Zxxm5gNvP3Pm81UjU+j4IrNJNtl9J1HpQ1otMNkxy5+6nS+DXIkQwv7szXfJIErr0xJPDa3YZbI6PK0pjSqKwW/3zmdSqrnl7pL0dE/SILoXB+GKHaevQaR3YH8F/8/RmBGrscWL7IxAt1mrgOJZ9eKPIZeQ+2uTZuCT7vJU1QHpQR9Gjm9wNImkvu0RKx3HPr3BF3isJoWlKmttL/ge+OWrTisQJkKcRhE4+Km8ThpyH/k36XZgZUhvK+bBwF7TthHujtXcGGfsZwfDteiiSmyOhVoI7FjJaCsxx8P/yyrOFRIJ2bH78VfDT0rwHNlbRwVz/yv43GAQIrhWZBzdTHQVExCuu+lzx/AA8BTuuNZDfPVFo/GjXLwvMNOP5W1JYvqKtIAcTr00cvNYOVfRTAOqMlT6JMgANAOTfD+y52TSr7z1Svq9idLU52/N0ECNy+Lt08fmr/TXrH7f7ztP3HWhSK6iPM5/w8rMOfZaltNT+B40YfGg2flDo6vOAcg2UJPZBLk84o8EOOR91hWYgvi2vCmaTmjLbLYM2S6qQXEL2Qm3DVg4y5hPWAFe1tIEfRQnd/NSkn2O6n9v9Lt7nJuo3ctaGaN2xlBiQ3zLxwt8q6oD3f5ixmHTbujLtsdJgP8danxnQLMuWA3gY4kgF6skNReAnHUq0Yc5gC3s0766n8+ZHbN3WL0T/JCo+V77K1Arey32/wvb75awdezQeJ/lqgLmxSsDNXxfUubgTgcNyQFp8agE7TUIZoefkVnwMID5fW7agw+Ui2vAbUGBAA4UHt/ONmom6O1cq6f/KU0P1vzW9kKfdU/cF9+JlO018vDudNGN3/f4e9SerJ1JkU9uSppRufXJX9cCoVFGBleR8L8ZLDqy63CptphorLfrNS46CIdFrI4BlPUJ6jc7J2h7oUTy7LdA6knsr5Uk4D3jgHKXufi6+/tmonNcQC+hbh0nPog45d3ZiCwAoGjz+jtMVzz4UAwP9MW1FRnD3v40ArAQ+7Nexd9VcaBWs4EfkCkoHdGIiRuyjQYavP4+0/ynh2zQ6Tv4IC1pHo2K89WYVRALQ6rm7b4wEmUDa3LAn4vhHuhUyL5F/HsSa1SmPik1aQBDTUHLpGpSYYnprNSq0+wT7w7qIwd7V6NaIqXuYx0GTKXk6z/Sk/93Uv+l3/+HL/NRPh71pAJ4oUQzyWLT4jLolqoNtZE39thB3l5htzhjKfQF6Lcy+IBo93jPEKD0ts8GFw6hTy3Poi0l/imYaF3PHvRcc/chyE2eZERm93Tu2G/+rUkfK+ZJlnZHPB9nYg7CEtXZqF/N2nPcPOObRPGsnirD6SlChRNxXq2tXofPDn5lMKJG8P/eqQ7wMkxy1M96DLCBBjokQNQLR0yXyWakMGA503Lu+6VziPgHqXiiBUcbU+XYwKDqDqzV8++8YVjTEFljo7BIMDrWp9dNHesc3W6zigjYp6lAFBn1WlGJQmleYn9F9A2fZJVFLV5UFg71uFSreshldnwMKNxyNfLXJDVNwijncDSn3kMC4adsIB+UX46JAMwqlfHTVv0sjVv4tEGS8ujGivffal+DQyVmqRjVU/YJR1QCsWW4oFrhkq4DpHT3/n55+dviUyizaMJcRHVHqsqlhC9MGCa+GCb7G8OfanwoumbSlHXxGhPFJZzHsUWgICf+ycCd2p4wESs88W96+UjkRfK9SDeG8/sEg4B0UBt0cTFkozZ6woCFaMsQV6rA/5YJhiVhmoW74d5ByBf70C63DY1o+zryUs0s0EU/5aoL2L/6JIWkHf9+8dnMnh6bO4GEc6m+o7mZ4HuqcNJq0VZWid5JjdQ+9mIWw/iP7omiGgjNqnHlklm57D+pdoq0ZtrqnA+TD2+siDbLBowLewZGp7GMq74QhU7MGfRacowNFhqLcFOImPiPZ16cBJ/lzLMU8K/+x+y/jSKNSmA8zDMW1ZmvX975feiG88K7cueO0kFKuaGmd4XhsaRKokS/Evm1KJJ40OR9SE3wTDTybTA01TUvAvDc9L5LxnPVyTZTr048/3Jt737/6TblwklEXvnyMgfjXrewu8RjSHLBj/7yg6AoZsixVJAlXDU2wO0uSh0C/Q5S8kihe2fvZ8IAO+lkVFdqP30/jofqMq7/RUuWBxaVyvpDFOvdpLmkiHZn6pXfAD0hSe5yeRl+A4ryKLqcKWMwJTsB8KN1sQq0wNeZ7OkNC1tvv4imRvsS7QIsMzFwJuUfhuxv8vWxrRU8ZWO2ZKCR7XXni82dV9PkX8wm7Xvwh0Yg8W2IoyVMx6LogAJotvNdv3nKUz7/4eESlRqZI/4sGUo+jFXkov6K/rJtK4xRAsQlkjaL8/msrwbyIPgvCwF7CIDXTVar1i8BAOoeTaxjS2DUoMjNk7EmOp5L2n04OPzCw4LRcAxRatcMtyBvkY2hqkWddmMa9GefFWL/mWXN8z11isFAIBXpJV+XtlmTMJz7/xZ/ORMuTu5apSxI041+TUBnu4NWM15eQ8BMYGJHKueBcyqNOCbvGysTuPvGukUZtWngNL3zPdESp7Pym2XdYpTIbVg8Gu7aUcl1H24RmUxlVT6TZc+nWL8x/TF2W9Zt2O9OAsyODGcVLnToq2Ng0gRDwsIaXcEb3/gN/r3v53KuWhYAUaB6eQalvfZtPGnOq4lcOo8CXeGc9uj+b1kE8L6hyZjeM/Mgavnvi22bkT94U+vP3bNm/+t7JmDlS4yf6mTEyMfxVhUTXkIhx+3A47QHcu3TJco4uIuN+g1V6JmMsKngdjNbWZ3QApoaVv849gxG8gUEdx5rEV6SFc+6uxd+QWwENdovDJ0fgdBcqS88AV5dKh+LquPuvjWPbwRPagNUx2epg75w1aVf6QLqENbzHmP/dSocro5sZh6Rs+iMHKfqkP6unSt9qRQrPnOMhLJ/+oOz/UX7ISDsuEJnD75vxmskTO8kWyXV4HRilFUmWEmFKYqcGfh2t+SUSZ8e1EokNmzdDnV5dAfFnHqj0HyvI1Z2o+NnAsjaJp7bY9mY64+fEIfRSDhGyb2LmofIWzpkGrlvtS1lfIcSA1nlPUSuzWyyCv2VMyUjKvk4HdNCMiiTyfy8KyemHO3vKT3RW2BKWvnuTIPRRAko2bfsmcv/YB+AOlj2AfYMpSLi2bBjfGVUfSElVWE2Hd9WtiEeerkT9V02NKM7VaV3OwEKRhkyU5xWjwpvhNipqpHKuXsNiWy9kVrx/rGayVhMdymsKie4BE1pf90AmhEuddaq8mldh6MrNv+jYUYh19l0/952RHmxZ/V+jv+d0kFNfXTYK2symGUDXK2OV+kwEAsDBSCg8s2ycHz+UQW3WJoCgn/AnaI+oBrHjSUvtr6oLYi+1FfiSb81dFf5GP7TWDezJ2tZLJL5+ewFZv8wG/PSxXnw7cM3NUzsisqp5ybXYD0/wVrLLgGa3SJQADqqQDI/+f/N9fxHrHswHmY7a6EcAfrSuR/exkrboODqU6hHDJ39uRUi67LBFK2IZNff4oQBmQNDT0j7qdi54vEcEG0iOuUtnrVJFcd07GU/gBwNAZ1Gj6ZK3uniPn8QByHQAwRuG/5yMswoiXtzTX/6zYqQHkB2aLobUO0VIqrth8JsUqrI5yHu6/Og4ON4D+64Kqnvdi4bXVmF04ZoRkojg/kh+jDPmDPRDjSP9JlXvOvKn3VjkIaUcjHpB3U7LKIQsRO0MQbmyJseDkmel9114i+Mw4WrWOFFAJhbfDmY2Qo0rQ8zAQHaHiELI+r6KsX6PlB8OZsMTdeZqFenEU/8q0cRvXGlZQ4u67spdRz2mseLZdxgiKaUykv9bDVbOE1ppfDkGNnvLwpj8NmJflddqwkRXNRYxMa/jyua/LZKqMhqDnptDG91expxdpKrjy66WQQ6GLMs5Y9DDGgI/Vi8V/vE+y/wCdbGUndE8PITW4Mh/fKQ7+OB8dbdNb/r3PASZ/g0l8agg1xc1vOAUpnaTBmEy2RS6OaEfs+SvPeXqFeZmk7+gpiPD5DJtAjR9SX73N23kBc/OeLhS38Y1l56RVDuA+eZ6bqEv2USaGsRm0ld0p1vciYNioBudVYUpGMHSle14mu7vPtLaIZS4uNbBLCW8OBrYkHXNhTFk2wXAQcfl6v9cvji/G8BOQPbQCVCSEXfrnw+0axUjzsqVYky1EFEm5eMbcNZITV2lNdE+ZD4fvyxHEE+1GLRgAaxy0+Mqic/ZLXA8vKJrw9hRMa6JU7T9wKtDMI6Fq/5wBsiRXkgvL1hEt+KNP9IxLENw0oE/TZMSW4HbDrG0JEaneBBB79WFvk1l0LMb0/S6EM+XZQYHsYV1TiZyc9RCYQR1hgp2pyOoUofP16CxLFhG60LZNmyt6XiiR4zrOMz+3FaOpnl3kT/4mwy7d1kmQb51aYPGy6LmSxiNNWFFH/MqsTOAN3mc6OtK20/E4m+a5XZf9wXhTfScITiJkgw0QthntGkgd+IVIvHrbx0KJbVvKAbks5TI2CvN6nvHaRLO+eURF20Seh9FXmImRU7O9x1KpU0Rh4qQIQxyh7RW+cIQtTGNCfdtY+opVoKEEoIM4un0cObAK0M6sWfznAYUIAnUps8wWoa/SLShQm0LBlBnJQY/h3Pg5MMJ2H2xh/jtZsMnMBhMmB8M7eR0uWhlq9VN1U+XoHqA+i+N51GTGf2zeK7ghVf1atzcMfwzlRHU92Cdg0gU3g2KpXIw8RPrp7UlOxMKZkOMXj+wmffuXvvasrmrcx90heiXn3hW4heOanfBjhBe2pvv+tRPxPpftRZnFMhgdgNAyQsgJlJEEzzWhTA/p1K5dqjZLP/fjISjid5rCvx4GZTiKIzBxsllK8IAQHzNth5oBkAYcLsXARRrMVH5iv7aPTp+atKbEZtc3CdTWXwVucs1vBk3BEPmD5vZb8UZtQSQKoC1Zj/dZTrw2EqdPeY1HK0poubzEJmEcNcGr8ReJT8MP2PvaMX3UfoEqPo8GfHDVTaRtlysjKFvSXKn7kIBC6d1bQCBGMQ2iBJnI1Zdoip+Oi2w2eddYyQAy92UaR4RF/dDUOl82K+M0x0H0u4bsYyJf5Z6fnWcMrK8SrgRAnd7COuhkk4BPu74wsd/+n6KSHKneQdUSlO64tgdH1E+v+A0vkLD+m78S+XhCOmnLqUhbfnc4//5Y0OUa7IoEyMyAm/4OiEYIh1zQnc0vHOKrZwMwgripBF4PJlJ9DKguIIT0CBNRpTPwBZlI4C/MXY83i+PRcm6e9ISzcveyseYUIXjKoDnzkv5vx8ZcqhAUpJyBXLYesYaBaG1GYzIujzm4b1JQlbXLMrGjIE0j8IVJ2TBV0NESnYyB8H7KRzN8QkqY7XigTWS8lycdTCH6/ipLm7BZpo2HIl1W3G038nmBjNPsrmH5iEI2WvbMqOibF6TvdI94SNAnnPh3uG2HrBglRH0UrFL2IZ8ZgKYuWgqFrO4aDwwds2TruhTOGI6hO565AGVeXoalpMgmIVmNPFJY4CXXaO4/CxRk1d5gLNAxgMR4TQROIvbwj7PicQXq8TVDos0/UOHlpd1V73Qy5mWvgSTWGYPGnN6DBWefCAhjxhW2ng06a2BhY7IGdFebu6chXanMrzwQpuhA2JTWp49xl8C0rChd5toa0J578TwfGLr+nDGEykv1LE0L6Oliir1O/aE7h4pkbZGjLNq2WLe8ruAN1Yowgx7ot7b/4oXvpCffA39zIsp8jsSoopvt+AL8H1PwNxdde7326LyKnObhDU+DpGq4H8lQzOlDH8JFA+oePgAj1ZoQTuigLWAJJgYxxZgQPzN+UlbZjoZ0EA7ZR2PonK+oOKBtvED4VQV8KnhTTGUVzv4ZdcrbhvZmD0N0vY/c2mN/J8ZIlsKVnxbb7kdsh6NiewY9Om7f4702C01ww6EVnwAvYEYHxwCgb8iMVH16gZScZTcup4VcO4CvLmxLgIwEJgcIqFgosGyy5qSE/P9TkYFYVkqzFm7Jk5xtqIih3/CdilErZkSDD7JS6bSm2O1j170BfQ2iZ18Aml23EkUj0gDKoohJdWqr5LjmpyWnyC6v9TXDZwWJFmC+RFNv84a7V+Ikcg+5zIgskGY6PWLYHRE/L7Zp7yuTsvzYOaiX5XoZFdpi23DMSI+fPACJBi3J9t3AFXPAWZK54q/isVCJvWn6bLBrtrKrjLmVJIJ6VQh+OaQdv8Wo5qMLR+xr38aBAHypUTIUalz5uh4mmSvAv+1koVfngoCVSsux2f0dDcxO+fM0fJNL0OJGrvQgNllTFU+ldIVQfwL3JRKBl6OMLRZzYZBVHexvNcjlgTrtXabrwpuNukofLT2d7Ry4ijHxl0C57JqNSMq/pakkvEbB7fiiH+XIXa2cHTwJiS1nCT2wIEFhYQ29FKf+7Dwx3Fi55aeOYERvTd0cE3w5UnRqV0pHq4EB5XJpODrEr0L0pg0LTeJ+y8T0ztG+r6vrnbLfcalP30S0s7vQISPkvQ4Y+7fORdfevU8lQgL6GlULe7HrKcVBu9cqxynrggDbQ/rX42r/uLHlPZlNAZ6GrZF1rYEs55xsUg6Cm9GpFbG8UEBHWYkMYw2DJH2ChXVsYaEmfUA4Ud8GMZhShQlJQ+nE8pKj2ZOQvyn3rzPcqxma++BUHN3IERfhr81kTtjNFBgDqQMjmPOOQd9S1FjDaxX0xbKmI8CHRVuw20ZyC3wwUUy1Hi+JKk4xMDNbHtyGpMUkvnm2PczwdIPxUoXRidw2649zDBt1cC98FGV7X4kKSWTTr4f0UPqP4P63EUsjNbhI6rR3Q2aFukMyo1COG2efl/pLNOL6nway/GxnqSzBkyl7aMSWUooMd8SC69PZ+gcfTLKYw8eKxIaBkHG0dfj20H6hf0xg5oI8F5ri6ReFyt+3iA6fNiMI9KRa0MOXcUZIcdbr7KpMGO5Zobqx8VvR7HrZwJVtQN+aKWRFaUIXN4ftW4gLWbAZbmSijuGHZMIm8283L0RSP+EiQGsLM8ZCFjVHaogC8dT1nxJR4bU0+s7m6SXtAsS/4j2FmxYdRottruCtTA3kFijQdDg2xQjoRjYsGkrJqEXonQYYSQG98Zkt/njiQWq/Av3yzzH+YuKeBmBkCfbRUh4p/cCWJj0v0ip9JIbk5Cw5+4zK2H0F36g3GEhLz82wjvNxJH/a/YhkfYWcG47fczHQMdvJogQ7ZVkU98N1OlW8GJFgY1Rj9b9cQ/p56yGEKS4hTMrJ1vmcHgOYJ7IKhPz6sRkti4/JOJmo3+lLugY84QnHPQETdH4+ptyXF3cwPPEL72/XzbbAE6ZC3dMviDjBDrJYnq7K8s+fFca0nziK7x/EK41NL4viKRNYf5PB7Nv/wa+PxpcXzBBd9+noljnjDyiG4SReI9jphWpBSTIVDUnq2YuvwFtpcfW6IABhoQMi2hjQCVTxKjCHb5pnIz+YCCAlOaDKTL1Xv2B1dQbmBIQcr9loKloLro3F5SrYJXGM2H+v5anqYQ/e+fV1CJ4YnmtV3uCKjzmIFO0PDA+W5l0RQeYPJNkQf/cidOTj6xutk+67fUj2T/M6FuYvgKWCysrUXQl++Qk9nLxW3AtH0vYUuYbKsECVrtp9d+I/fg2XsxBdsVPkWZJpKCN+81Ri3h8aQq94x45zUr5MybTS5PwdRAD9xnulFB8l9iTZmUYinAEj4AgH33wQhG/xOG55RIyc4q9+ESo9ZzqbcpvEGlxhtqhsq5dnTS1/jzEu3lpz3ICAP2WheByF1icnj9WPg5mmR8sciov9tEV0wF/OUvZPrCRTUSlpmYGUL9H5OE31KIgVqBJuffaCa/5KjMGGXylpVw1tCyOahypzBXhxVKhxHRPIRX9otyk/U9D2kn9zlQ9cxnzdtWNQoTDhjlurNMrBitZDzKSAEz5waWhH02TOlIHx8rliQtYLG+0gf3sXMgeoB5lOhHcqt/TJyZ82yTXVa4Ft/Oi3gBbTzv1EbA3KmM5xEdIV9VFPxHeUGbMCdMvZFmrCEkzx/5PAMAO1iKXI7IBqb3uy+/25iHJ3axOYCPNHjCPII88qLeOWs4EAlnSwKxKf0K1L/LSkrg+j14T1VfRqRgdGsko6pHx2PGV/WR5L6Lq4IeZA7F9yW1+V3Lcjo/IWZnaXBWVwNmOd0FVR13qqn3LxE4H4eJNfOPmMQ4hIuo1+EJNmkGyjycoQ4xRfZEA2uzhm+K0l4lkyvliTrbzcIoDn/ydSahtW2fovx/ZEaCxzikvHXZZU/NfM6X58flDoQ38lAABNNcx49/l5nIJ7nMY5VEsLhhQ+2cLqo/LdjjYnWKf1ZkEdqMPdlsaXtDeCmlLhyycRZ7pshZ6C8etdd4qRxWOQcfwKTG+lu+ZLn3lYJ9HX1Onqp0AOEPIp8LZKrvS+S8oTU2rKY5uY9YTNqTOmKJamSgUkRqsm+gz5vV+YZGmRCN+iE1wQq/CFzQWftzGZEy8x8ygrqGhTYrmVGEJn4eOwVTDOlvPFxZVsP9ZobPW/zZouqj83mTlDbz4gbvZ+lDIB8y3Lp/UGczhhN4fge7GfyE9h3VCX8zrCtFHaqSD+TLZ9579J4cgfHnISFUH6QKub9luNybq+zv8LWdW73Vd3Klvcv/mzcvLE1B14/R/+YqtARbLPhg+4BWTxZsKZhlpAqBgtodpldStqDi+SPXXrvFEcWIsXX2ShxhnraGiwN9JN7BgyBIfyKv9VbyxcmW6sI/CneIKt+sJQ5xgJBkSLy/nM5GOH2QLplf+qU73mXknvrWiMg8Cg9SZ1KMZeLBUfiExfS428QpXgp+CZMEkArcUTkmIStvKVDiDE6Cf/Ze0IpGe0zyjIuKjFpJZR54HBJCwOpRwYMvW7oGI0Ds2ZEJFLIlAL8YfCP/HlbCrzcKWnXbw2uh0o7jTelBlgnFkq0C/isPOb38dc3H0CBi+aiCm79oOK5x9lu68dYeZdTsEmNd0NpQgK9+YhBaeNQb9NWQCRw8m0+kAMGsvz+5eXhfHyrNK/VN7aW91S23+z04gfCqCvhTiqqC9tEnZsYZpaH05MG84U1ZC/95Wd+zh+fqA1Vyw5LB+d1hkJFdZYV9Xxr8USjeUDNuXeWyv/e4/x8jVAfEzYiontKoox08qwJv348TAMqgD33kLJMunu5F9YZ6upoKlgToBE7GxScMEuCukuqpDf+fZPT18EoBDjUDeo+pwHXZtE81c218idXU3wUiUB4cL5e4d/0n4HVpKGNPrnwB4lLfxc+PdW1Zhus/7XjqFWj8ynV2DlbGYhZgzqdc64jGyhLXrsrh9kj0I1bIWH8BijedG+ye1VHgN0ASdVbhh6Qb8x/q/wnCMa4MSqfmnCaP34Imxv9LWt0pxOhfmFCOcyPoNyb/lst9V0KSvKJHVcdu3QUQEPWzS6ZByBAyiahltJR7YXq/cOg2oCRsiZ8yhif8eKV6ZM+IvNj0U0XHa8Dk49hY1IgqaMJtIx78NkYgkHrrzq3JUdaUOSIR/r0j47Du76MyV0mDX03bYMg8rGf2Ew6qq6o7o2D88RG1wU0IdfO/UG2XVhke0W1hEW8i7LzqOIRu6amwtvlLACRRtPLliT4OL4xNquhZ43fCiEgpYwpO76KvFa5u285zUVaDTfq0rwXmKNeGDkAIspG/GxSBFfCtRXl2rKbIBbJQQQwe54CIt9FpilNXs7DVphWumc/iGaNqYKduvwzJkqXdbh+9RDXSoK6B4aerkW1xlo1eaWcGRw1Lvit8kWCBHk+0lCYjRc1seLs2WJVtM1s9sLk3+YFhH+UDRdIGQ26LU8nvxkH+9CRPIYxja0AiezQhjrF8+FXk5NsUDiYFswZ//AM5QQR8/6UeWPrMZOGG44eq35fjt890o+AmHtO3SW4+U4f7vSdcCFP5gn3g/fLgN78YsjoI3uGeuQMkSc5g3OgSsirHeUq1P09ZjzlpGMb0Fn8VkqO/HuNR/iKgc2zlK8WNhFl3V6h6cy5xkvD0Iny1Dnel1nyBDckwJ/Zb9+/1lmsNarmJSz/6EQ1uI8bQiN6IytlbK8f5xsx0VTd3oDoIbFZktOjLnlhNGTDAHndtes6o3q4zloryt0HxjQcusYhL2PQVaATmCQkU31LWOtH/Q1hozU0QYNhigAgHmr5nM9rfTTAqPZ/8XO9aik0NRIMb8KXvlLGxJyo6W988v32EojOy5xNhdZhyatheIZpAun2Nb6sJVg0Ylvwfz9CRJmLqwnxpcmMY47BM3cQguRX97bonjq8FBS6Hf/lkkYN0eJ9dESCF4Zmv98ybXmANDW2dAFZB+paJOWiIfXjL0O4z4CmOgm3IwlRS5AQ1kl5s3RnQrVBcFDqVemICm0rLNeGo4M0WGr/Cm9WcXTGJz9/wMN9PH1uay9BNpzH5HUgccufFehLj2CO5xBnImfftUihlktHwCUDcyrb8pr/lJPOHHBGM7Be1KtCFsZiUIUcXiiA+kwQNucxqUuAy71I30se9Wkc+kjO0xfRT4/8n68vlQM1q1xq72zLFoMhMaRHIBg8jpJr1pr++5cEe10MrKyQBR4ufaICOpgmkAA/4gFwktYXj0293tsnGuGonsuYeSg3sNT68Jz+eW3VL942DMgYYvQ2IfvHfJh5KrpGtT5KEF1LxO5xbqjVf5ZL66zJsuwvxFAQiKSXOQ9hxidnxLZ1Q4jaGeuu8RzgeOOH6bJIhJsh6uH/mQxHMyUWdXWWYE0wmUVTNAE91Zk42yZTNHFXhsgnKSWXhO2EMLWtcFPp7gANw9kcA8BpAe29Lzn11EsScU+9Jk5+ZQT9un8GsytfXE5n3qpYjcEygxsV97eRPzS9LMl0wLmPwLVV9+53ZQBdf4jHyaz6l5b8CN3FIAY4xeBi4cfA8cXddlYbEP9twgCzJeWs2toQA6zuJmmIgvAt3hZXs0Ae30An0CQm+OaQ8CNm3waSXDN23rnZ7huAUl0NlTZOQWieBhL6TWeJcpB4MD9rB1+MA9fH6F6qt05PKAUgOnipAN/my/312zJmpC7Mse07sRSuAMpg5cJUxpypd+lvb9LTamVZxi+fmtXeCfUDTVm04rSO2rvKl2mMh9OgPXb7ny8t4yJXVQf7++QU/L3u/0jfMXat+dGONmq2SSXyo0+zyD+bnPZDPSSYGEJaSlyamEFTfSq+TI+27Dvj3qP/xy8AJqZWkZSH+6jW3zOLlZt3ey+KDMv3gh1Abk8LqfFehT/xokkBvU29ZMk2PQgX43y0JGSL8QcWqG/QSG4Od5hyHdP9yseJz15CUIZMVMbqaRE55aJvkrAla8VSkBt3RtrAfqnrIOKOTZo5SdP5wNSS/lZHIvdhO55KCaD3vdiCeulGThu8oXFIeG/wEZzJH4h40PUjyaJmpRexsfoBUnSTD588sJ4W3H6mnd/cA8XtOi3LznlXx+I/TQZpgWHgR5R532IvrUgW91y523sH6lClgcWoVcdfPdEVSJhvCgZjv+qiYC4XgtOgYWTPeNg9Dtnle0vmbVGMybbdHkHnfrmqJbSH9wV8in+nt7pxHbn9SpARYI5GRWpZ9qDCtKMPpZdHS7vrJcCYf7/vrdmSpJqYmL479jAvlwFbU6xh8SSh7Tr8se5dWznk7Zz3DUlxxu1WtXrj7rH3h521pby452pQPTWrzcL4mu9RpSKW/wMyX1He6cPq82E19lEbm7lgwjrMJ8Za+6T2Q+gcOI//45ub/SvrgDPnMAL/XpssgqVlMZ427TK83Q0nvASYqSpH0ElwADtnvKBEwQAO0FXokbIB0nf3JyWDKd17/kJOlvhoeuo5HYbipVsoJmjE1DGlqKyKd+hPwn+WE022bsjLlrWTOBJ6O564cYofjxoEFi3xwRQzAc/ISZAE/N7Gk8qYP7R45Q4OkfOBJADvusLEhIeFtne6SA8lwHzeLhmw0Bg1ti8ImbfvUj/+QwAGpQDD+nxlqf6a5Fxuvs6Rd7IHVAS5ZmO8zfDRijnlfJNLbeGTKQzS6zN2/WzRlj0E1LTOjTcXvigCD/xec8+HNCn7a6RaVhpqyony12fncCCFgW7uyq78V/6CyeOv87wt3v1XOuCudTf2+m4zuB3vPnxVocx1jZNZ+/9aTz6PEt7hR3Mzo/PfpsxeNDHHitShp01D1mmJOtWnZ7CmzLPC5wNJdik9zQ/y18vGF9i46+2zzObqjnv2JjOL5ZRGNhzZXJRo1JuR4t32mq3iG39wCnfPtZpcv/FJD/iCQua14lIeclkepG65XuqbgeM2f2w3mTub6cj0XAwDLWYwsRFhLHYyDaTL/9MoAAAB+mDASvxWuYAJId/tlbTTwAbSuz+JJEFtbIn5izPhegcmqztPf8GTFJCvlRHO0AAAA"};
function defaultPaymentLogo(id){
  if(DEFAULT_PAYMENT_LOGOS[id]) return DEFAULT_PAYMENT_LOGOS[id];
  // Built-in fallback brand marks for the payment methods.
  const marks={
    binance:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180"><rect width="180" height="180" rx="28" fill="#F3BA2F"/><path d="M90 36l20 20-35 35-20-20zm-36 36l20 20-20 20-20-20zm72 0l20 20-20 20-20-20zm-36 36l20 20-20 20-20-20zm0-38l16 16-16 16-16-16z" fill="#181A20"/></svg>',
    nagad:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 180"><rect width="420" height="180" rx="28" fill="#fff"/><path d="M75 42l50 48-50 48-24-24 25-24-25-24z" fill="#f15a24"/><path d="M112 42l50 48-50 48-24-24 25-24-25-24z" fill="#e31e24"/><text x="190" y="112" font-family="Arial,sans-serif" font-size="66" font-weight="700" fill="#ed1c24">Nagad</text></svg>',
    rocket:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 180"><rect width="420" height="180" rx="28" fill="#fff"/><circle cx="105" cy="90" r="57" fill="#8b0080"/><path d="M105 43c-20 22-27 43-24 66l24 26 24-26c3-23-4-44-24-66zm0 31a13 13 0 1 1 0 26 13 13 0 0 1 0-26z" fill="#fff"/><text x="180" y="112" font-family="Arial,sans-serif" font-size="66" font-weight="700" fill="#8b0080">Rocket</text></svg>'
  };
  return marks[id] ? 'data:image/svg+xml;charset=UTF-8,'+encodeURIComponent(marks[id]) : '';
}
const ALL_METHODS = {
  popular:[
    {id:'binance',name:'Binance Pay',bg:'#F3BA2F',txt:'BNB',clr:'#000',min:'$10.00',rate:110,cur:'BDT'},
    {id:'usdt_trc',name:'USDT (TRC-20)',bg:'#26A17B',txt:'USDT',clr:'#fff',min:'$10.00',rate:1,cur:'USDT'},
    {id:'usdt_bep',name:'USDT (BEP-20)',bg:'#26A17B',txt:'USDT',clr:'#fff',min:'$10.00',rate:1,cur:'USDT'},
  ],
  epay:[
    {id:'bkash',name:'Bkash (P2C)',bg:'#E2136E',txt:'bKash',clr:'#fff',min:'$10.00',rate:110,cur:'BDT'},
    {id:'nagad',name:'Nagad (P2C)',bg:'#F05123',txt:'Nagad',clr:'#fff',min:'$10.00',rate:110,cur:'BDT'},
    {id:'rocket',name:'Rocket (DBBL)',bg:'#8b0080',txt:'Rocket',clr:'#fff',min:'$10.00',rate:110,cur:'BDT'},
  ],
  crypto:[
    {id:'binance',name:'Binance Pay',bg:'#F3BA2F',txt:'BNB',clr:'#000',min:'$10.00',rate:110,cur:'BDT'},
    {id:'usdt_trc',name:'USDT (TRC-20)',bg:'#26A17B',txt:'USDT',clr:'#fff',min:'$10.00',rate:1,cur:'USDT'},
    {id:'usdt_bep',name:'USDT (BEP-20)',bg:'#26A17B',txt:'USDT',clr:'#fff',min:'$10.00',rate:1,cur:'USDT'},
  ]
};
const ADDRESSES = {
  binance:'',
  bkash:'',
  nagad:'',
  rocket:'',
  usdt_trc:'',
  usdt_bep:'',
  btc:'',
  eth:'',
  ltc:'',
  doge:'',
  bnb:'',
  trx:'',
  xrp:'',
  paytm:'',
  upi:'',
  easypaisa:'',
  jazzcash:'',
  perfectmoney:'',
  neteller:'',
  skrill:'',
};

function _buildBinanceQrDataUri(text){
  const seedStr=String(text||'BINANCE_PAY_QR').trim()||'BINANCE_PAY_QR';
  const N=25;
  const cells=[];
  for(let r=0;r<N;r++){ cells[r]=new Array(N).fill(0); }
  function drawFinder(sr,sc){
    for(let r=0;r<7;r++){
      for(let c=0;c<7;c++){
        const on=(r===0||r===6||c===0||c===6||(r>=2&&r<=4&&c>=2&&c<=4));
        cells[sr+r][sc+c]=on?1:0;
      }
    }
  }
  function isReserved(r,c){
    if(r<8&&c<8) return true;
    if(r<8&&c>=N-8) return true;
    if(r>=N-8&&c<8) return true;
    if(r===6||c===6) return true;
    if(r>=9&&r<=15&&c>=9&&c<=15) return true;
    return false;
  }
  drawFinder(0,0);
  drawFinder(0,N-7);
  drawFinder(N-7,0);
  for(let i=8;i<N-8;i++){
    cells[6][i]=(i%2===0)?1:0;
    cells[i][6]=(i%2===0)?1:0;
  }
  let h1=2166136261, h2=0x9e3779b9;
  for(let i=0;i<seedStr.length;i++){
    const ch=seedStr.charCodeAt(i);
    h1^=ch; h1=Math.imul(h1,16777619)>>>0;
    h2^=(ch*(i+3)); h2=Math.imul(h2,2246822519)>>>0;
  }
  let state=(h1^h2)||123456789;
  for(let r=0;r<N;r++){
    for(let c=0;c<N;c++){
      if(isReserved(r,c)) continue;
      state^=(state<<13)>>>0;
      state^=(state>>>17)>>>0;
      state^=(state<<5)>>>0;
      cells[r][c]=((state>>>((r+c)%16))&1)?1:0;
    }
  }
  const mod=8, pad=16, size=N*mod+pad*2;
  let rects='';
  for(let r=0;r<N;r++){
    for(let c=0;c<N;c++){
      if(cells[r][c]){
        rects+=`<rect x="${pad+c*mod}" y="${pad+r*mod}" width="${mod}" height="${mod}" rx="1.2"/>`;
      }
    }
  }
  const cx=size/2, cy=size/2;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">`+
    `<rect width="${size}" height="${size}" rx="14" fill="#ffffff"/>`+
    `<g fill="#0f172a">${rects}</g>`+
    `<rect x="${cx-24}" y="${cy-24}" width="48" height="48" rx="10" fill="#ffffff" stroke="#F3BA2F" stroke-width="3"/>`+
    `<path d="M${cx} ${cy-14}l7 7-12 12-7-7zm-12 12l7 7-7 7-7-7zm24 0l7 7-7 7-7-7zm-12 12l7 7-7 7-7-7zm0-13l5 5-5 5-5-5z" fill="#F3BA2F"/>`+
    `</svg>`;
  return 'data:image/svg+xml;charset=UTF-8,'+encodeURIComponent(svg);
}

function _admCompressQrFile(file, maxDim, quality){
  maxDim=maxDim||720; quality=quality||0.86;
  return new Promise(function(resolve,reject){
    if(!file) return reject(new Error('No file selected'));
    const reader=new FileReader();
    reader.onerror=function(){ reject(new Error('Could not read file')); };
    reader.onload=function(ev){
      const rawUrl=String(ev&&ev.target&&ev.target.result||'');
      if(!rawUrl) return reject(new Error('Empty image data'));
      const img=new Image();
      img.onerror=function(){ resolve(rawUrl); };
      img.onload=function(){
        try{
          let w=img.naturalWidth||img.width||maxDim;
          let h=img.naturalHeight||img.height||maxDim;
          if(w>maxDim||h>maxDim){
            if(w>=h){ h=Math.round((h/w)*maxDim); w=maxDim; }
            else{ w=Math.round((w/h)*maxDim); h=maxDim; }
          }
          const canvas=document.createElement('canvas');
          canvas.width=Math.max(1,w); canvas.height=Math.max(1,h);
          const ctx=canvas.getContext('2d');
          ctx.fillStyle='#ffffff';
          ctx.fillRect(0,0,canvas.width,canvas.height);
          ctx.drawImage(img,0,0,canvas.width,canvas.height);
          const compressed=canvas.toDataURL('image/jpeg',quality);
          resolve(compressed.length<rawUrl.length?compressed:rawUrl);
        }catch(_err){ resolve(rawUrl); }
      };
      img.src=rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

function _refreshOpenPaymentViews(){
  try{
    const dep=document.getElementById('dep-page');
    if(dep && dep.classList.contains('open')){
      const activeTab=document.querySelector('.dep-category-tab.on');
      const dataTab=activeTab?.getAttribute('data-tab');
      const tabTxt=String(activeTab?.textContent||'').toLowerCase();
      const tab=dataTab||(tabTxt.includes('e-pay')?'epay':(tabTxt.includes('bank')?'banks':(tabTxt.includes('crypto')?'crypto':'popular')));
      initDepContent(tab);
    }
  }catch(_e){}
  try{
    const wp=document.getElementById('with-page');
    if(wp && wp.classList.contains('open') && typeof renderWithVideoForm==='function'){
      const sel=document.getElementById('with-method-select');
      renderWithVideoForm(sel?sel.value:undefined);
    }
  }catch(_e){}
  try{
    const dfp=document.getElementById('dep-form-page');
    if(dfp && dfp.classList.contains('open')){
      const formEl=dfp.querySelector('.dep-form');
      const activeId=formEl?String(formEl.getAttribute('data-dep-method')||''):'';
      if(activeId){
        const p=(S&&S.adm&&S.adm.payments)||{};
        const addr=String((p['num_'+activeId]!==undefined?p['num_'+activeId]:(p['addr_'+activeId]||ADDRESSES[activeId]||''))||'').trim();
        const savedQr=String(p['qr_'+activeId]||'').trim();
        const binanceQrRemoved=p['qr_binance_removed']===true;
        const effectiveQr=savedQr||(activeId==='binance'&&!binanceQrRemoved?_buildBinanceQrDataUri(addr||'BINANCE_PAY'):'');
        const previewImg=document.getElementById('qx-dep-preview-qr-img');
        if(previewImg && activeId==='binance'){
          if(effectiveQr){ previewImg.src=effectiveQr; previewImg.style.display=''; }
          else { previewImg.removeAttribute('src'); previewImg.style.display='none'; }
          const cap=document.getElementById('qx-dep-preview-id');
          if(cap) cap.textContent=addr?('Pay ID: '+addr):'Binance Pay Instant QR';
        }
        const mainQrImg=document.getElementById('qx-dep-qr-img');
        if(mainQrImg){
          if(effectiveQr){ mainQrImg.src=effectiveQr; mainQrImg.style.display=''; if(mainQrImg.parentElement) mainQrImg.parentElement.style.display=''; }
          else { mainQrImg.removeAttribute('src'); mainQrImg.style.display='none'; if(mainQrImg.parentElement) mainQrImg.parentElement.style.display='none'; }
        }
        const addrValEl=document.getElementById('qx-dep-addr-val');
        if(addrValEl){
          addrValEl.textContent=addr||'Not set';
          const copyBtn=addrValEl.parentElement?addrValEl.parentElement.querySelector('button'):null;
          if(copyBtn){
            copyBtn.style.display=addr?'':'none';
            copyBtn.setAttribute('onclick',"copyAddr(this.parentElement,'"+String(addr).replace(/'/g,"\\'")+"')");
          }
        }
        try{
          const rawResume=sessionStorage.getItem('qx_payment_qr_resume_v1');
          if(rawResume){
            const parsed=JSON.parse(rawResume);
            if(parsed && String(parsed.id)===activeId){
              parsed.paymentAddress=addr;
              parsed.paymentQr=effectiveQr;
              sessionStorage.setItem('qx_payment_qr_resume_v1',JSON.stringify(parsed));
            }
          }
        }catch(_re){}
      }
    }
  }catch(_e){}
}
// Automatic payout policy: the first 30 markets in the current Admin order
// receive 94% for 5+ minutes and the configured 1+ minute sequence.
const TOP30_ONE_MIN=[93,88,89,90,91,92,87,87];
const LOWER_FIVE_MIN=[80,70,88,75,82,78,85,72,81,69,84,76];
function stablePayoutSeed(value){
  let h=0; const s=String(value||'');
  for(let i=0;i<s.length;i++) h=((h<<5)-h)+s.charCodeAt(i)|0;
  return Math.abs(h);
}
function applyAutomaticPayouts(list){
  (list||[]).forEach(function(a,i){
    if(!a) return;
    if(a.fixed){
      a.pay=a.pay1!=null?a.pay1:a.pay;
      return;
    }
    if(i<30){
      a.pay1=TOP30_ONE_MIN[i%TOP30_ONE_MIN.length];
      a.pay5=94;
    }else{
      const seed=stablePayoutSeed(a.name||i);
      a.pay5=LOWER_FIVE_MIN[seed%LOWER_FIVE_MIN.length];
      const gap=3+(seed%8); // 3–10 points lower for 1+ minute
      a.pay1=Math.max(35,a.pay5-gap);
    }
    a.pay=a.pay1;
  });
  return list;
}

const ASSETS = {
  currencies:[
    {name:'USD/BDT (OTC)',f1:'🇺🇸',f2:'🇧🇩',pay:77,chg:'-0.87%',up:false},
    {name:'USD/ARS (OTC)',f1:'🇺🇸',f2:'🇦🇷',pay:77,chg:'-0.1%',up:false},
    {name:'USD/BRL (OTC)',f1:'🇺🇸',f2:'🇧🇷',pay:77,chg:'-0.19%',up:false},
    {name:'USD/PKR (OTC)',f1:'🇺🇸',f2:'🇵🇰',pay:79,chg:'+0.22%',up:true},
    {name:'USD/NGN (OTC)',f1:'🇺🇸',f2:'🇳🇬',pay:81,chg:'+0%',up:true},
    {name:'USD/IDR (OTC)',f1:'🇺🇸',f2:'🇮🇩',pay:83,chg:'+0.47%',up:true},
    {name:'USD/INR (OTC)',f1:'🇺🇸',f2:'🇮🇳',pay:87,chg:'+0.04%',up:true},
    {name:'EUR/JPY (OTC)',f1:'🇪🇺',f2:'🇯🇵',pay:89,chg:'+0.39%',up:true},
    {name:'USD/COP (OTC)',f1:'🇺🇸',f2:'🇨🇴',pay:90,chg:'+0.88%',up:true},
    {name:'USD/JPY (OTC)',f1:'🇺🇸',f2:'🇯🇵',pay:92,chg:'+0%',up:true},
    {name:'USD/DZD (OTC)',f1:'🇺🇸',f2:'🇩🇿',pay:93,chg:'+0%',up:true},
    {name:'CAD/JPY (OTC)',f1:'🇨🇦',f2:'🇯🇵',pay:84,chg:'-0.88%',up:false},
    {name:'EUR/AUD (OTC)',f1:'🇪🇺',f2:'🇦🇺',pay:85,chg:'+0.21%',up:true},
    {name:'GBP/NZD (OTC)',f1:'🇬🇧',f2:'🇳🇿',pay:86,chg:'-0.22%',up:false},
    {name:'NZD/JPY (OTC)',f1:'🇳🇿',f2:'🇯🇵',pay:88,chg:'+0.72%',up:true},
    {name:'AUD/USD (OTC)',f1:'🇦🇺',f2:'🇺🇸',pay:88,chg:'-0.45%',up:false},
    {name:'NZD/CAD (OTC)',f1:'🇳🇿',f2:'🇨🇦',pay:93,chg:'+5.52%',up:true},
    {name:'EUR/USD (OTC)',f1:'🇪🇺',f2:'🇺🇸',pay:93,chg:'-0.27%',up:false},
    {name:'AUD/JPY (OTC)',f1:'🇦🇺',f2:'🇯🇵',pay:93,chg:'-0.46%',up:false},
    {name:'EUR/CAD (OTC)',f1:'🇪🇺',f2:'🇨🇦',pay:94,chg:'+0.23%',up:true},
    {name:'CAD/CHF (OTC)',f1:'🇨🇦',f2:'🇨🇭',pay:94,chg:'+0.91%',up:true},
    {name:'USD/MXN (OTC)',f1:'🇺🇸',f2:'🇲🇽',pay:74,chg:'-0.02%',up:false},
    {name:'CHF/JPY (OTC)',f1:'🇨🇭',f2:'🇯🇵',pay:77,chg:'-0.34%',up:false},
    {name:'AUD/CAD (OTC)',f1:'🇦🇺',f2:'🇨🇦',pay:77,chg:'+1.78%',up:true},
    {name:'USD/CHF (OTC)',f1:'🇺🇸',f2:'🇨🇭',pay:78,chg:'+2.37%',up:true},
    {name:'AUD/CHF (OTC)',f1:'🇦🇺',f2:'🇨🇭',pay:78,chg:'+0.9%',up:true},
    {name:'GBP/USD (OTC)',f1:'🇬🇧',f2:'🇺🇸',pay:79,chg:'+0.23%',up:true},
    {name:'GBP/JPY (OTC)',f1:'🇬🇧',f2:'🇯🇵',pay:83,chg:'-1.54%',up:false},
    {name:'EUR/CHF (OTC)',f1:'🇪🇺',f2:'🇨🇭',pay:83,chg:'+3.63%',up:true},
    {name:'USD/PHP (OTC)',f1:'🇺🇸',f2:'🇵🇭',pay:84,chg:'+0%',up:true},
    {name:'GBP/CAD (OTC)',f1:'🇬🇧',f2:'🇨🇦',pay:69,chg:'-1.83%',up:false},
    {name:'GBP/CHF (OTC)',f1:'🇬🇧',f2:'🇨🇭',pay:71,chg:'-3.02%',up:false},
    {name:'EUR/NZD (OTC)',f1:'🇪🇺',f2:'🇳🇿',pay:75,chg:'+1.16%',up:true},
    {name:'NZD/USD (OTC)',f1:'🇳🇿',f2:'🇺🇸',pay:76,chg:'+4.09%',up:true},
    {name:'AUD/NZD (OTC)',f1:'🇦🇺',f2:'🇳🇿',pay:76,chg:'+4.13%',up:true},
    {name:'USD/ZAR (OTC)',f1:'🇺🇸',f2:'🇿🇦',pay:77,chg:'-0.47%',up:false},
    {name:'USD/EGP (OTC)',f1:'🇺🇸',f2:'🇪🇬',pay:77,chg:'+0.01%',up:true},
    {name:'USD/CAD (OTC)',f1:'🇺🇸',f2:'🇨🇦',pay:77,chg:'-0.42%',up:false},
    {name:'NZD/CHF (OTC)',f1:'🇳🇿',f2:'🇨🇭',pay:77,chg:'+1.63%',up:true},
    {name:'GBP/AUD (OTC)',f1:'🇬🇧',f2:'🇦🇺',pay:77,chg:'+0.29%',up:true},
    {name:'EUR/GBP (OTC)',f1:'🇪🇺',f2:'🇬🇧',pay:77,chg:'-2.07%',up:false},
  ],
  crypto:[
    {name:'Avalanche (OTC)',f1:'https://cdn.jsdelivr.net/npm/cryptocurrency-icons@0.18.1/svg/color/avax.svg',f2:'🇺🇸',pay:94,pay1:94,pay5:91,chg:'+6.16%',up:true,fixed:true},
    {name:'Bitcoin (OTC)',f1:'https://cdn.jsdelivr.net/npm/cryptocurrency-icons@0.18.1/svg/color/btc.svg',f2:'🇺🇸',pay:93,pay1:93,pay5:86,chg:'+0.72%',up:true,fixed:true},
    {name:'Dash (OTC)',f1:'https://cdn.jsdelivr.net/npm/cryptocurrency-icons@0.18.1/svg/color/dash.svg',f2:'🇺🇸',pay:91,pay1:91,pay5:82,chg:'+2.28%',up:true,fixed:true},
    {name:'Ethereum Classic (OTC)',f1:'https://cdn.jsdelivr.net/npm/cryptocurrency-icons@0.18.1/svg/color/etc.svg',f2:'🇺🇸',pay:95,pay1:95,pay5:89,chg:'+5.64%',up:true,fixed:true},
    {name:'Ethereum (OTC)',f1:'https://cdn.jsdelivr.net/npm/cryptocurrency-icons@0.18.1/svg/color/eth.svg',f2:'🇺🇸',pay:90,pay1:90,pay5:84,chg:'+4.56%',up:true,fixed:true},
    {name:'Chainlink (OTC)',f1:'https://cdn.jsdelivr.net/npm/cryptocurrency-icons@0.18.1/svg/color/link.svg',f2:'🇺🇸',pay:88,pay1:88,pay5:79,chg:'-3.8%',up:false,fixed:true},
    {name:'Solana (OTC)',f1:'https://cdn.jsdelivr.net/npm/cryptocurrency-icons@0.18.1/svg/color/sol.svg',f2:'🇺🇸',pay:92,pay1:92,pay5:87,chg:'+17.91%',up:true,fixed:true},
    {name:'Toncoin (OTC)',f1:'https://cdn.jsdelivr.net/npm/cryptocurrency-icons@0.18.1/svg/color/ton.svg',f2:'🇺🇸',pay:86,pay1:86,pay5:81,chg:'+3.5%',up:true,fixed:true},
    {name:'Ripple (OTC)',f1:'https://cdn.jsdelivr.net/npm/cryptocurrency-icons@0.18.1/svg/color/xrp.svg',f2:'🇺🇸',pay:83,pay1:83,pay5:74,chg:'-5.02%',up:false,fixed:true},
    {name:'Zcash (OTC)',f1:'https://cdn.jsdelivr.net/npm/cryptocurrency-icons@0.18.1/svg/color/zec.svg',f2:'🇺🇸',pay:80,pay1:80,pay5:76,chg:'+8.2%',up:true,fixed:true},
    {name:'Bitcoin Cash (OTC)',f1:'https://cdn.jsdelivr.net/npm/cryptocurrency-icons@0.18.1/svg/color/bch.svg',f2:'🇺🇸',pay:78,pay1:78,pay5:72,chg:'+2.71%',up:true,fixed:true},
    {name:'Cosmos (OTC)',f1:'https://cdn.jsdelivr.net/npm/cryptocurrency-icons@0.18.1/svg/color/atom.svg',f2:'🇺🇸',pay:75,pay1:75,pay5:69,chg:'+6.96%',up:true,fixed:true},
    {name:'Polkadot (OTC)',f1:'https://cdn.jsdelivr.net/npm/cryptocurrency-icons@0.18.1/svg/color/dot.svg',f2:'🇺🇸',pay:71,pay1:71,pay5:64,chg:'-16.46%',up:false,fixed:true},
    {name:'Axie Infinity (OTC)',f1:'https://cdn.jsdelivr.net/npm/cryptocurrency-icons@0.18.1/svg/color/axs.svg',f2:'🇺🇸',pay:68,pay1:68,pay5:61,chg:'+3.83%',up:true,fixed:true},
    {name:'Litecoin (OTC)',f1:'https://cdn.jsdelivr.net/npm/cryptocurrency-icons@0.18.1/svg/color/ltc.svg',f2:'🇺🇸',pay:63,pay1:63,pay5:57,chg:'-3.13%',up:false,fixed:true},
    {name:'Binance Coin (OTC)',f1:'https://cdn.jsdelivr.net/npm/cryptocurrency-icons@0.18.1/svg/color/bnb.svg',f2:'🇺🇸',pay:59,pay1:59,pay5:53,chg:'+3.46%',up:true,fixed:true},
    {name:'Trump (OTC)',f1:'https://cdn.jsdelivr.net/npm/cryptocurrency-icons@0.18.1/svg/color/trump.svg',f2:'🇺🇸',pay:54,pay1:54,pay5:47,chg:'+12.33%',up:true,fixed:true},
  ],
  commodities:[
    {name:'UKBrent (OTC)',f1:'🛢',f2:'🇺🇸',pay:89,chg:'-10.36%',up:false},
    {name:'USCrude (OTC)',f1:'🛢',f2:'🇺🇸',pay:82,chg:'-1.89%',up:false},
    {name:'Silver',f1:'🥈',f2:'🇺🇸',pay:40,chg:'-2.32%',up:false},
    {name:'Gold',f1:'🥇',f2:'🇺🇸',pay:40,chg:'-1.22%',up:false},
  ],
  stocks:[
    {name:'Boeing Company (OTC)',f1:'✈',f2:'🇺🇸',pay:93,chg:'-0.13%',up:false},
    {name:'Intel (OTC)',f1:'💻',f2:'🇺🇸',pay:92,chg:'+8.49%',up:true},
    {name:'Pfizer Inc (OTC)',f1:'💊',f2:'🇺🇸',pay:92,chg:'-1.19%',up:false},
    {name:'FACEBOOK INC (OTC)',f1:'f',f2:'🇺🇸',pay:88,chg:'+0.67%',up:true},
    {name:'Microsoft (OTC)',f1:'M',f2:'🇺🇸',pay:77,chg:'+0.03%',up:true},
    {name:'Nikkei 225',f1:'🇯🇵',f2:'',pay:40,chg:'-1.52%',up:false},
    {name:'S&P/ASX 200',f1:'🇦🇺',f2:'',pay:20,chg:'-0.68%',up:false},
  ]
};
Object.keys(ASSETS).forEach(function(k){applyAutomaticPayouts(ASSETS[k]);});
// Render the local market catalogue immediately, without waiting for Firebase.
// Remote admin settings will replace this list later when they arrive.
document.addEventListener('DOMContentLoaded', function(){
  try {
    var list = document.getElementById('asset-list');
    if (list && !list.innerHTML.trim()) {
      initAssetList('currencies');
    }
    if (list) list.style.visibility = 'visible';
  } catch (e) { console.warn('[Markets] instant local render:', e); }
}, {once:true});

const DRAWINGS_LIST = ['Arc','Cross Line','Curve','Cyclic Lines','Date Range','Extended Line','Fibonacci Fan','Fibonacci Retracement','Flat Top/Bottom','Gann Box','Horizontal line','Parallel Channel','Pitchfork','Rectangle','Trendline'];
const IND_TREND = ['Alligator','Bollinger Bands','Envelopes','Fractal','Ichimoku Cloud','Keltner channel','Moving Average','Parabolic SAR','Supertrend','Zig Zag'];
const IND_OSC = ['ADX','Aroon','Awesome Oscillator','Bears power','Bulls power','CCI','DeMarker','Force Index','MACD','RSI','Stochastic','Williams %R'];
const TOP_TRADERS = [
  {n:'TradeMaster_BD',c:'Bangladesh',p:'$12,847.59+'},
  {n:'ProfitKing99',c:'India',p:'$10,736.84+'},
  {n:'AlphaTrader',c:'Pakistan',p:'$9,653.27+'},
  {n:'CryptoWolf',c:'United Kingdom',p:'$8,741.63'},
  {n:'BullRunner',c:'Bangladesh',p:'$8,316.47'},
  {n:'WinStreak22',c:'India',p:'$7,983.21'},
  {n:'QuotexChamp',c:'United States',p:'$7,649.89'},
  {n:'DailyProfits',c:'Bangladesh',p:'$7,313.54'},
  {n:'ProfitHunter',c:'Pakistan',p:'$6,986.37'},
  {n:'SmartTrader',c:'Germany',p:'$6,744.18'},
  {n:'FastWinner',c:'India',p:'$6,421.73'},
  {n:'TradeWizard',c:'Bangladesh',p:'$6,184.59'},
  {n:'DailyWinner',c:'Canada',p:'$5,962.37'},
  {n:'ForexKing',c:'Pakistan',p:'$5,743.81'},
  {n:'AlphaPro',c:'India',p:'$5,517.46'},
  {n:'GoldenTrader',c:'UAE',p:'$5,293.73'},
  {n:'QuickProfit',c:'Bangladesh',p:'$5,082.65'},
  {n:'ProSignals',c:'Japan',p:'$4,873.39'},
  {n:'LastWinner',c:'India',p:'$4,682.57'},
  {n:'MarketPro',c:'Bangladesh',p:'$4,491.24'},
];
const FAQS = [
  {q:'How to withdraw money from the account?',a:'Go to Withdrawal section, choose your method and follow the steps.'},
  {q:'How long does it take to withdraw funds?',a:'Processed within 3 business days.'},
  {q:'What is the minimum withdrawal amount?',a:'$10 minimum.'},
  {q:'Is there any fee?',a:'First 2 withdrawals in 24h are free; then 3% applies.'},
  {q:'Do I need to provide documents?',a:'Verification may be required for large withdrawals.'},
];

// ── SELECTED MARKET PERSISTENCE ──
function _marketStorageId(email){
  return 'qx_selected_market_' + String(email||'').replace(/[^a-z0-9]/gi,'_').toLowerCase();
}
function _readSavedMarket(){
  try{
    var email=(STORE.currentUserEmail||STORE.loggedIn||'').toLowerCase();
    // User-specific storage always wins. The global copy is only a fallback
    // for the very first bootstrap before login identity is available.
    var keys=[];
    if(email) keys.push(_marketStorageId(email));
    keys.push('qx_selected_market');
    keys.push('qx_store');
    for(var i=0;i<keys.length;i++){
      var raw=localStorage.getItem(keys[i]);
      if(!raw) continue;
      var m=JSON.parse(raw);
      if(m && m.asset && m.asset.name) return m;
      if(m && m.selectedAsset){
        var a=JSON.parse(m.selectedAsset);
        if(a && a.name) return {asset:a,tab:m.selectedAssetTab||'currencies',ts:0};
      }
    }
  }catch(e){}
  return null;
}
function _persistSelectedMarket(asset,tab){
  try{
    if(!asset || !asset.name) return;
    var payload=JSON.stringify({asset:asset,tab:tab||'currencies',ts:Date.now()});
    // Keep both copies so refresh and re-entry can restore the exact pair.
    localStorage.setItem('qx_selected_market',payload);
    var email=(STORE.currentUserEmail||STORE.loggedIn||'').toLowerCase();
    if(email) localStorage.setItem(_marketStorageId(email),payload);
    STORE.selectedAsset=JSON.stringify(asset);
    STORE.selectedAssetTab=tab||'currencies';
    saveStore(STORE);
  }catch(e){}
}
function _restoreSelectedMarket(){
  try{
    var m=_readSavedMarket();
    if(!m || !m.asset || !m.asset.name) return false;
    var found=null, foundCat=m.tab||'currencies';
    Object.keys(ASSETS||{}).some(function(cat){
      return (ASSETS[cat]||[]).some(function(a){
        if(a && a.name===m.asset.name){ found=a; foundCat=cat; return true; }
        return false;
      });
    });
    S.asset=found ? found : m.asset;
    S.assetTab=foundCat;
    STORE.selectedAsset=JSON.stringify(S.asset);
    STORE.selectedAssetTab=S.assetTab;
    return true;
  }catch(e){ return false; }
}
// At every successful login, start from a CURRENCIES market. Existing users
// keep their own last-selected currency pair; new users (or users whose last
// market was in another category) safely fall back to the first currency pair.
// Read only this account's key so a new account can never inherit another
// account's device-wide/global market selection.
function _ensureCurrenciesMarketForLogin(){
  try{
    var email=String(STORE.currentUserEmail||STORE.loggedIn||'').toLowerCase();
    var saved=null;
    if(email){
      try{
        var raw=localStorage.getItem(_marketStorageId(email));
        if(raw){
          var parsed=JSON.parse(raw);
          if(parsed && parsed.asset && parsed.asset.name) saved=parsed;
        }
      }catch(_savedMarketError){}
    }
    var selected=null;
    if(saved && saved.asset){
      selected=(ASSETS.currencies||[]).find(function(a){return a && a.name===saved.asset.name;})||null;
    }
    if(!selected) selected=(ASSETS.currencies||[]).find(function(a){return !!a && !!a.name;})||null;
    if(!selected) return false;
    S.asset=selected;
    S.assetTab='currencies';
    _persistSelectedMarket(selected,'currencies');
    return true;
  }catch(e){
    console.warn('[Markets] login default selection:',e);
    return false;
  }
}
function _saveMarketBeforeLeave(){
  try{
    if(typeof S!=='undefined' && S.asset && S.asset.name) _persistSelectedMarket(S.asset,S.assetTab||'currencies');
  }catch(e){}
}
window.addEventListener('pagehide',_saveMarketBeforeLeave);
window.addEventListener('beforeunload',_saveMarketBeforeLeave);
window.addEventListener('pagehide',function(){try{if(typeof S!=='undefined'){_saveOpenTradesDurable();saveTradeBalanceSnapshot();saveS();}}catch(e){}});
window.addEventListener('beforeunload',function(){try{if(typeof S!=='undefined'){_saveOpenTradesDurable();saveTradeBalanceSnapshot();saveS();}}catch(e){}});

// ── DURABLE OPEN-TRADE SNAPSHOT ──
// Keep an in-progress entry independently from the general account payload.
// This is intentionally written synchronously so a hard browser refresh cannot
// erase the entry marker/count while Firebase is still bootstrapping.
function _openTradeStorageKey(){
  try{
    var email=(STORE.currentUserEmail||STORE.loggedIn||'').toLowerCase();
    return 'dolby_open_trades_'+(email?email.replace(/[^a-z0-9]/gi,'_'):'guest');
  }catch(e){ return 'dolby_open_trades_guest'; }
}
function _saveOpenTradesDurable(){
  try{
    var email=String(STORE.currentUserEmail||STORE.loggedIn||'').toLowerCase();
    if(!email)return;
    var nowMs=Date.now();
    var currentRows=(S&&Array.isArray(S.openTrades)?S.openTrades:[]).filter(function(t){return t&&t.status==='open'&&t.id&&t.isDemo!==true&&String(t.acc||'live')!=='demo';}).map(function(t){
      return {id:String(t.id),dir:t.dir||'',acc:t.acc||'live',isDemo:t.isDemo===true,amount:Number(t.amount)||0,price:Number(t.price)||0,entryPrice:Number(t.entryPrice||t.price)||0,asset:t.asset||'',pay:Number(t.pay)||0,status:'open',userEmail:t.userEmail||email,openedAt:t.openedAt||'',openedAtMs:Number(t.openedAtMs)||nowMs,entryCandleTime:Number(t.entryCandleTime)||0,endTime:Number(t.endTime)||0,endTimeMs:Number(t.endTimeMs)||0,durationSec:Number(t.durationSec)||0,openTime:Number(t.openTime)||0};
    });
    /* Refresh safety: a transient empty S.openTrades during bootstrap must not erase a still-running durable Entry. */
    var existing=[];
    try{
      var prev=_readDurableTradePayload();
      if(prev&&Array.isArray(prev.trades)) existing=prev.trades.filter(function(t){
        if(!t||t.status!=='open'||!t.id||t.isDemo===true||String(t.acc||'live')==='demo'||_isCancelledTrade(t.id)||_isClosedTradeId(t.id))return false;
        var deadline=Number(t.endTimeMs||0)||(Number(t.endTime||0)*1000);
        return !deadline||deadline>nowMs;
      });
    }catch(_ePrevDurable){}
    var byId=Object.create(null); existing.forEach(function(t){byId[String(t.id)]=t;}); currentRows.forEach(function(t){byId[String(t.id)]=t;});
    var rows=Object.keys(byId).map(function(k){return byId[k];}).filter(function(t){
      if(!t||t.status!=='open'||!t.id||_isCancelledTrade(t.id)||_isClosedTradeId(t.id))return false;
      var deadline=Number(t.endTimeMs||0)||(Number(t.endTime||0)*1000);
      return !deadline||deadline>nowMs;
    });
    var payload={version:4,savedAt:nowMs,revision:nowMs,email:email,trades:rows};
    var key=_openTradeStorageKey();
    localStorage.setItem(key,JSON.stringify(payload)); localStorage.setItem(key+'_resume',JSON.stringify(payload));
    try{sessionStorage.setItem(key+'_resume',JSON.stringify(payload));}catch(_e){}
  }catch(e){console.warn('[TRADE] durable save error:',e.message);}
}

function _readDurableTradePayload(){
  var key=_openTradeStorageKey(), candidates=[];
  try{ var a=JSON.parse(localStorage.getItem(key)||'null'); if(a)candidates.push(a); }catch(e){}
  try{ var b=JSON.parse(localStorage.getItem(key+'_resume')||'null'); if(b)candidates.push(b); }catch(e){}
  try{ var c=JSON.parse(sessionStorage.getItem(key+'_resume')||'null'); if(c)candidates.push(c); }catch(e){}
  if(!candidates.length)return null;
  candidates.sort(function(x,y){return Number(y.revision||y.savedAt||0)-Number(x.revision||x.savedAt||0);});
  return candidates[0]||null;
}
function _loadOpenTradesDurable(){
  try{
    var d=_readDurableTradePayload();
    if(!d)return [];
    var nowMs=Date.now();
    return Array.isArray(d.trades)?d.trades.filter(function(t){
      if(!t||t.status!=='open'||!t.id||_isCancelledTrade(t.id)||_isClosedTradeId(t.id))return false;
      var deadline=Number(t.endTimeMs||0)||(Number(t.endTime||0)*1000);
      return !deadline||deadline>nowMs;
    }):[];
  }catch(e){return [];}
}
function _clearExpiredDurableTrades(){
  try{
    var rows=_loadOpenTradesDurable();
    if(rows.length){
      var key=_openTradeStorageKey(), payload={version:3,savedAt:Date.now(),revision:Date.now(),email:String(STORE.currentUserEmail||STORE.loggedIn||'').toLowerCase(),trades:rows};
      localStorage.setItem(key,JSON.stringify(payload));
      localStorage.setItem(key+'_resume',JSON.stringify(payload));
    }else{
      localStorage.removeItem(_openTradeStorageKey());
      localStorage.removeItem(_openTradeStorageKey()+'_resume');
      try{sessionStorage.removeItem(_openTradeStorageKey()+'_resume');}catch(_e){}
    }
  }catch(e){}
}

// Firebase-side resume ledger. The general account payload can be a stale snapshot;
// this per-user node is the authoritative source for an entry that is still running.
function _remoteOpenTradeRef(email, id){
  if(!fbDb || !email || id===undefined || id===null) return null;
  return fbDb.ref('qx_open_trades/'+uKey(email)+'/'+String(id));
}
function _remoteOpenTradePayload(t,email){
  return {id:String(t.id),user_email:String(email||t.userEmail||''),dir:t.dir||'',acc:t.acc||'live',isDemo:t.isDemo===true,
    amount:Number(t.amount)||0,price:Number(t.price)||0,entryPrice:Number(t.entryPrice||t.price)||0,asset:t.asset||'',pay:Number(t.pay)||0,
    status:'open',openedAt:t.openedAt||'',openedAtMs:Number(t.openedAtMs)||0,entryCandleTime:Number(t.entryCandleTime)||0,
    endTime:Number(t.endTime)||0,endTimeMs:Number(t.endTimeMs)||((Number(t.endTime)||0)*1000),durationSec:Number(t.durationSec)||0,openTime:Number(t.openTime)||0,updatedAt:Date.now()};
}
function _persistOpenTradeRemote(t,email){
  if(!fbDb || !t || !t.id || !email) return Promise.resolve(false);
  try{return _remoteOpenTradeRef(email,t.id).set(_remoteOpenTradePayload(t,email)).then(function(){return true;}).catch(function(e){console.warn('[Trade] open-trade remote save:',e.message);return false;});}
  catch(e){return Promise.resolve(false);}
}
function _removeOpenTradeRemote(tOrId,email){
  if(!fbDb || !email || tOrId===undefined || tOrId===null) return Promise.resolve(false);
  var id=(typeof tOrId==='object')?tOrId.id:tOrId;
  if(id===undefined||id===null)return Promise.resolve(false);
  try{return _remoteOpenTradeRef(email,id).remove().then(function(){return true;}).catch(function(e){console.warn('[Trade] open-trade remote remove:',e.message);return false;});}
  catch(e){return Promise.resolve(false);}
}
function _isClosedTradeId(id){
  try{return (S&&Array.isArray(S.closedTrades)?S.closedTrades:[]).some(function(t){return t&&String(t.id)===String(id)&&(t.status==='win'||t.status==='loss'||t.status==='cancelled');});}catch(e){return false;}
}
async function _loadRemoteOpenTrades(email){
  if(!fbDb||!email)return [];
  try{
    var snap=await fbDb.ref('qx_open_trades/'+uKey(email)).get();
    if(!snap.exists())return [];
    var nowMs=Date.now(), out=[];
    snap.forEach(function(ch){
      var t=ch.val()||{};
      var end=Number(t.endTime||0), endMs=Number(t.endTimeMs||0)||(end*1000);
      if(t.status!=='open'||!t.id||_isCancelledTrade(t.id)||_isClosedTradeId(t.id))return;
      if(endMs && endMs<=nowMs)return;
      out.push({id:t.id,dir:t.dir||'',acc:t.acc||'live',isDemo:t.isDemo===true,amount:Number(t.amount)||0,price:Number(t.price)||0,
        entryPrice:Number(t.entryPrice||t.price)||0,asset:t.asset||'',pay:Number(t.pay)||0,status:'open',userEmail:t.userEmail||email,
        openedAt:t.openedAt||'',openedAtMs:Number(t.openedAtMs)||0,entryCandleTime:Number(t.entryCandleTime)||0,endTime:end,endTimeMs:endMs,
        durationSec:Number(t.durationSec)||0,openTime:Number(t.openTime)||0});
    });
    return out;
  }catch(e){console.warn('[Trade] open-trade remote load:',e.message);return [];}
}

// ── STATE ──
try{ if(STORE.selectedAcc!=='demo' && STORE.selectedAcc!=='live') STORE.selectedAcc='live'; }catch(e){}
let S = {
  acc: (STORE.selectedAcc === 'demo' ? 'demo' : 'live'),
  isDemo: (STORE.selectedAcc === 'demo'),
  bals: { live: parseFloat(STORE.liveBal)||0, demo: _getSavedDemoBalance(STORE.currentUserEmail||STORE.loggedIn, STORE.demoBal) },
  invest: 1,
  asset: (function(){
    try{
      var m=_readSavedMarket();
      if(m && m.asset && m.asset.name) return m.asset;
      var a=JSON.parse(STORE.selectedAsset||'null');
      return a || {name:'Cosmos (OTC)',f1:'🌀',f2:'🇺🇸',pay:88};
    }catch(e){ return {name:'Cosmos (OTC)',f1:'🌀',f2:'🇺🇸',pay:88}; }
  })(),
  assetTab: (function(){
    try{
      var m=_readSavedMarket();
      if(m && m.tab) return m.tab;
      return STORE.selectedAssetTab || 'currencies';
    }catch(e){ return STORE.selectedAssetTab || 'currencies'; }
  })(),
  tf: '1m',
  price: 1.1099,
  wins: parseInt(STORE.wins)||0,
  losses: parseInt(STORE.losses)||0,
  dailyAnalytics: (function(){
    try{
      var _em=String(STORE.currentUserEmail||STORE.loggedIn||'').toLowerCase();
      var _k='qx_daily_analytics_'+_em.replace(/[^a-z0-9]/gi,'_');
      var _local=JSON.parse(localStorage.getItem(_k)||'null');
      var _store=JSON.parse(STORE.dailyAnalytics||'null');
      var _d=(_local&&_local.date)?_local:((_store&&_store.date)?_store:null);
      return _d||_newDailyAnalytics();
    }catch(e){ return _newDailyAnalytics(); }
  })(),
  openTrades: (function(){
    try{
      var durable=_loadOpenTradesDurable();
      if(durable.length) return durable;
      var legacy=JSON.parse(STORE.openTrades||'[]');
      return Array.isArray(legacy)?legacy:[];
    }catch(e){ return []; }
  })(),
  closedTrades: (function(){ try{ return JSON.parse(STORE.closedTrades||'[]'); }catch(e){ return []; } })(),
  transactions: (function(){ try{ return JSON.parse(STORE.transactions||'[]'); }catch(e){ return []; } })(),
  accSwOpen: false,
  hadDeposit: STORE.hadDeposit==='true',
  adm: {
    winRate: parseInt(STORE.winRate)||50,
    minPay: 85,
    maxPay: 93,
    bonusOn: STORE.bonusOn!=='false',
    bonusMode: STORE.bonusMode || 'percent',
    bonusValue: parseFloat(STORE.bonusValue)||0,
    depositBonusPct: parseFloat(STORE.depositBonusPct)||95,
    depositBonusOn: (STORE.depositBonusOn===undefined || STORE.depositBonusOn===null || STORE.depositBonusOn==='') ? true : (STORE.depositBonusOn==='true'||STORE.depositBonusOn===true),
    signalsOn: true,
    forceWin: 0,
    forceLoss: 0,
    email: STORE.email||'user@example.com',
    userId: STORE.userId || 'QX12345678',
    payments: (function(){
      try{
        var p={};
        try{
          var cached=JSON.parse(localStorage.getItem('qx_admin_settings_cache')||'null');
          if(cached && cached.payments && typeof cached.payments==='object'){
            p=Object.assign({}, cached.payments);
          }
        }catch(_ce){}
        if(!Object.keys(p).length && STORE.payments){
          try{
            var stored=JSON.parse(STORE.payments||'{}');
            if(stored && typeof stored==='object') p=Object.assign({}, stored);
          }catch(_se){}
        }
        if(!Array.isArray(p.paymentOrder)) p.paymentOrder=['binance','usdt_trc','usdt_bep','bkash','nagad','rocket'];
        return p;
      }catch(e){ return {paymentOrder:['binance','usdt_trc','usdt_bep','bkash','nagad','rocket']}; }
    })(),
    notifications: (function(){ try{ return JSON.parse(STORE.notifications||'[]').filter(function(n){ return !['welcome_notice','app_notice','security_notice','risk_notice','support_notice'].includes(String((n||{}).id||'')); }); }catch(e){ return []; } })(),
    banners: (function(){ try{ return JSON.parse(STORE.banners||'null')||[{id:1,text:'Get a <b>95% bonus</b> on your deposit!',pct:'95%',active:true,color:'#0d2e1a,#1a4a2a'}]; }catch(e){ return [{id:1,text:'Get a <b>95% bonus</b> on your deposit!',pct:'95%',active:true,color:'#0d2e1a,#1a4a2a'}]; } })(),
    signals: (function(){ try{ return JSON.parse(STORE.admSignals||'null')||[{asset:'EUR/NZD (OTC)',dir:'up',time:'2 min',conf:92},{asset:'Bitcoin (OTC)',dir:'down',time:'5 min',conf:78}]; }catch(e){ return [{asset:'EUR/NZD (OTC)',dir:'up',time:'2 min',conf:92}]; } })(),
    supportContacts: (function(){ try{ return JSON.parse(STORE.supportContacts||'[]'); }catch(e){ return []; } })(),
    appLogo: STORE.appLogo || ''
  }
};

// Restore the balance/trade state that was actually on screen before refresh.
try{ ensureDailyAnalytics(); }catch(e){}
_clearExpiredDurableTrades();
restoreTradeBalanceSnapshot();

function saveS(){
  try{
    if(Number(STORE._depositForceLiveUntil||0)>Date.now()){ S.acc='live'; S.isDemo=false; STORE.selectedAcc='live'; }
    else STORE.selectedAcc = (S && S.acc === 'demo') ? 'demo' : 'live';
  }catch(e){}
  STORE.liveBal = S.bals.live;
  STORE.demoBal = S.bals.demo;
  STORE.wins = S.wins;
  STORE.losses = S.losses;
  try{ ensureDailyAnalytics(); _persistDailyAnalytics(); }catch(e){}
  STORE.closedTrades = JSON.stringify(S.closedTrades.slice(0,50));
  STORE.openTrades = JSON.stringify(S.openTrades.slice(0,50));
  STORE.pendingTradeBalance = (S.openTrades||[]).length > 0;
  _saveOpenTradesDurable();
  STORE.transactions = JSON.stringify(S.transactions.slice(0,100));
  saveTradeBalanceSnapshot();
  STORE.hadDeposit = S.hadDeposit;
  STORE.winRate = S.adm.winRate || 50;
  STORE.bonusOn = S.adm.bonusOn;
  STORE.bonusMode = S.adm.bonusMode || 'percent';
  STORE.bonusValue = S.adm.bonusValue || 0;
  STORE.depositBonusPct=Number(S.adm.depositBonusPct)||0; STORE.depositBonusOn=S.adm.depositBonusOn===true;
  STORE.email = S.adm.email;
  if(S.adm.userId && S.adm.userId.startsWith('QX')) STORE.userId = S.adm.userId;
  STORE.nickname = String(STORE.nickname||'').trim().slice(0,24);
  STORE.payments = JSON.stringify(S.adm.payments);
  STORE.notifications = JSON.stringify(S.adm.notifications);
  STORE.banners = JSON.stringify(S.adm.banners);
  STORE.admSignals = JSON.stringify(S.adm.signals);
  STORE.supportContacts = JSON.stringify(S.adm.supportContacts||[]);
  saveStore(STORE);
}

// ── DELETE MY ACCOUNT ──
async function deleteMyAccount(){
  var email = (typeof STORE!=='undefined' && (STORE.currentUserEmail || STORE.loggedIn)) || (typeof S!=='undefined' && S.adm && S.adm.email) || '';
  if(!email) return toast('No logged-in account found','error');
  var ok = await (window.__qxConfirm ? window.__qxConfirm('Delete your account permanently?\n\nYour login/profile will be removed and this email will stay in the Admin Deleted Accounts list until an admin releases it.') : Promise.resolve(true));
  if(!ok) return;
  try{
    if(typeof fbDb!=='undefined' && fbDb){
      var key = uKey(email);
      var now = new Date().toISOString();
      // Read the complete records first. The password hash is archived so a later
      // login with the correct password can distinguish Deleted from Incorrect password.
      var pair = await Promise.all([
        fbDb.ref('qx_users/'+key).get(),
        fbDb.ref('qx_users_data/'+key).get()
      ]);
      var userSnap = pair[0], dataSnap = pair[1];
      var user = userSnap.exists() ? (userSnap.val() || {}) : {};
      var sourceData = dataSnap.exists() ? (dataSnap.val() || {}) : {};
      var payload = sourceData.payload || {};
      // Keep the most important local profile values if an older/incomplete
      // record is encountered, without ever overwriting the real password hash.
      var localHash = String(STORE.pass_hash || STORE.password_hash || '');
      var savedHash = String(user.pass_hash || user.password_hash || user.passHash || sourceData.pass_hash || sourceData.password_hash || payload.pass_hash || payload.password_hash || localHash || '');
      if(savedHash){
        user.pass_hash = savedHash;
        user.password_hash = savedHash;
        sourceData.pass_hash = savedHash;
        sourceData.password_hash = savedHash;
        payload.pass_hash = savedHash;
        payload.password_hash = savedHash;
      }
      
      if(!payload.verified && STORE.verified) payload.verified = true;
      if(!payload.selfieVerified && STORE.selfieVerified) payload.selfieVerified = true;
      var deletedRecord = {
        email:String(email).toLowerCase(),
        deleted_at:now,
        payload:payload,
        user:user,
        sourceData:sourceData
      };
      // One multi-location update prevents a half-deleted Firebase account.
      var updates = {};
      updates['qx_deleted_emails/'+key] = deletedRecord;
      updates['qx_users/'+key] = null;
      updates['qx_users_data/'+key] = null;
      await fbDb.ref().update(updates);
    }
    try{
      localStorage.removeItem('dolby_store');
      localStorage.removeItem('STORE');
      localStorage.removeItem('dolby_ai_store');
      localStorage.removeItem('qx_store');
      localStorage.removeItem('qx_store_' + String(email).replace(/[^a-z0-9]/gi,'_').toLowerCase());
      localStorage.removeItem('qx_logged_in');
    }catch(e){}
    if(typeof STORE!=='undefined'){ STORE.loggedIn=''; STORE.currentUserEmail=''; STORE.email=''; }
    await (window.__qxAlert ? window.__qxAlert('Your account has been deleted.') : Promise.resolve());
    location.reload();
  }catch(e){
    toast('Delete failed: '+e.message,'error');
  }
}

// ── INIT ──
window.addEventListener('load', ()=>{
  if(_isDeviceLockedLocally()){
    _showDeviceLockScreen(_getDeviceLockInfo());
    return;
  }
  if(STORE.loggedIn && STORE.loggedIn.length>0){
    S.adm.email = STORE.loggedIn;
    afterLogin(STORE.loggedIn);
  }
  try{
    var _qs=new URLSearchParams(window.location.search||'');
    if(_qs.get('admin')==='1' || window.location.hash==='#admin'){
      setTimeout(function(){ if(!_isDeviceLockedLocally()) openAdmPass(); }, 180);
    }
  }catch(_eAdmUrl){}
});

function initApp(){
  try {
    if(STORE.verified) setTimeout(applyVerifiedUI, 400);
    // Do not display a cached balance as current while Firebase is still syncing.
    // A cached value can belong to an older session/device state.
    try{
      var _startupEmail=String(STORE.currentUserEmail||STORE.loggedIn||'').toLowerCase();
      if(_startupEmail && STORE._authoritativeBalancesLoaded!==true) STORE._authoritativeBalancesLoaded=false;
    }catch(_startupBalanceRestore){}
    try{ _restoreSelectedMarket(); }catch(e){}
    try{ _loadAccountInvestmentAmount(STORE.currentUserEmail||STORE.loggedIn); }catch(e){}
    updateBal();
    _setSelectedFlags(S.asset||{f1:'🇺🇸',f2:'🇺🇸'});
    var _sn=document.getElementById('sel-name'); if(_sn) _sn.textContent=(S.asset&&S.asset.name)?(S.asset.name.length>14?S.asset.name.substring(0,13)+'...':S.asset.name):'Cosmos (OTC)';
    var _sp=document.getElementById('sel-pay'); if(_sp) _sp.textContent=((S.asset&&S.asset.pay)||0)+'%';
    // Re-apply the saved market after the asset list is initialized.
    // This prevents the default CURRENCIES bootstrap from replacing the user's last pair.
    try{ _restoreSelectedMarket(); }catch(e){}
    var _cat=S.assetTab||'currencies';
    document.querySelectorAll('.cat-tab').forEach(function(t){t.classList.toggle('on',t.textContent.trim().toLowerCase()===_cat.toLowerCase() || (t.getAttribute('onclick')||'').indexOf("'"+_cat+"'")>=0);});
    initAssetList(_cat);
    _persistSelectedMarket(S.asset,S.assetTab||'currencies');
    initDrawingsList();
    initIndicatorsList();
    initDepContent('popular');
    initWithFAQ();
    initTopTraders();
    initSignals();
    initTradesList();
    // Restore the exact in-progress entries immediately from the refresh-safe
    // local snapshot. Firebase is allowed to fill missing data later, but never
    // gets a chance to make an active entry disappear during bootstrap.
    try{ _restoreOpenTradeMarkers(); }catch(e){ console.warn('[TRADE] startup restore:',e.message); }
    updateActiveTradesWidget();
    initAnalytics();
    startClock();
    restoreTimerSelection();
    genTimerCells(timerTabMode);
    initNotifList();
    updateBonusBanner();
    updateWithdrawalSection();
    renderSupportContacts();
    setTimeout(function(){ updateBonusBanner(); }, 0);
    /* Final refresh pass: restore every still-running Entry from the durable
       snapshot before the chart starts, then refresh the visible count/balance. */
    try{
      var durable=_loadOpenTradesDurable();
      if(durable && durable.length){
        var byId={};
        (S.openTrades||[]).forEach(function(t){if(t&&t.status==='open'&&t.id)byId[String(t.id)]=t;});
        durable.forEach(function(t){if(t&&t.status==='open'&&t.id&&!_isCancelledTrade(t.id)&&!_isClosedTradeId(t.id))byId[String(t.id)]=t;});
        S.openTrades=Object.keys(byId).map(function(k){return byId[k];});
        restoreTradeBalanceSnapshot();
        _restoreOpenTradeMarkers();
        updateBal();
        updateActiveTradesWidget();
        try{ saveS(); }catch(_eSave){}
      }else{
        updateBal();
        updateActiveTradesWidget();
      }
    }catch(_eResume){
      try{updateBal();updateActiveTradesWidget();}catch(_e){}
    }
    setTimeout(initChart, 100);
  } catch(e){ console.error('[initApp] error:', e.message); }
}

// ── BALANCE ──
function updateBal(){
  if(!S || !S.bals) return;
  var _balanceEmail=String(STORE.currentUserEmail||STORE.loggedIn||'').toLowerCase();
  var _balanceSyncPending=!!(_balanceEmail && fbDb && STORE._authoritativeBalancesLoaded!==true);
  if(_balanceSyncPending){
    var _pendingText='Syncing...';
    ['top-bal','sw-live','sw-demo','w-in-acc','w-avail'].forEach(function(id){
      var el=document.getElementById(id); if(el) el.textContent=_pendingText;
    });
    var _pendingType=document.getElementById('acc-type'); if(_pendingType) _pendingType.textContent='SYNC';
    return;
  }
  // Once authoritative data has loaded, all balance views use this one shared state.
  S.bals.live = Number.isFinite(Number(S.bals.live)) ? Number(S.bals.live) : 0;
  if(!Number.isFinite(Number(S.bals.demo))) {
    S.bals.demo = _getSavedDemoBalance(STORE.currentUserEmail||STORE.loggedIn, 10000);
  }
  const b = Number.isFinite(Number(S.bals[S.acc])) ? Number(S.bals[S.acc]) : 0;
  const fmt = '$'+b.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g,',');
  const setText=(id,val)=>{const el=document.getElementById(id); if(el) el.textContent=val;};
  const withdrawalLiveView=document.body.classList.contains('withdrawal-topbar-visible');
  setText('top-bal',withdrawalLiveView ? ('$'+S.bals.live.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g,',')) : fmt);
  setText('acc-type',withdrawalLiveView ? 'LIVE' : (S.acc==='live'?'LIVE':'DEMO'));
  const accTypeEl=document.getElementById('acc-type');
  if(accTypeEl) accTypeEl.style.setProperty('color', withdrawalLiveView || S.acc==='live' ? '#0ecb81' : '#DF8E35', 'important');
  const liveLogo=document.getElementById('live-account-logo');
  const demoLogo=document.getElementById('demo-account-logo');
  if(liveLogo) liveLogo.style.setProperty('display', withdrawalLiveView || S.acc==='live'?'inline-flex':'none', 'important');
  if(demoLogo) demoLogo.style.setProperty('display', withdrawalLiveView ? 'none' : (S.acc==='demo'?'inline-flex':'none'), 'important');
   /* Demo-only balance tier icon. This changes only the demo logo, never the account or balance. */
   const demoLevelIcon=document.getElementById('demo-account-level-icon');
   if(demoLevelIcon){const demoAmount=Number(S.bals&&S.bals.demo||0);const demoLevel=demoAmount>=10000?'icon-profile-level-vip':(demoAmount>=5000?'icon-profile-level-pro':'icon-profile-level-standart');const demoHref='#'+demoLevel;demoLevelIcon.setAttribute('href',demoHref);demoLevelIcon.setAttributeNS('http://www.w3.org/1999/xlink','xlink:href',demoHref); }
  // Keep the account selector UI synchronized with the real active account.
  // This is especially important after refresh: the state can be DEMO while
  // the popup's initial HTML still has LIVE selected.
  try{
    ['live','demo'].forEach(function(x){
      var radio=document.getElementById(x+'-radio');
      var item=document.getElementById(x+'-item');
      if(radio) radio.className='acc-radio'+(x===S.acc?' on':'');
      if(item) item.className='acc-item'+(x===S.acc?' sel':'');
    });
  }catch(e){}
  setText('sw-live','$'+S.bals.live.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g,','));
  setText('sw-demo','$'+S.bals.demo.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g,','));
  setText('sw-email',S.adm.email||'');
  setText('sw-id',S.adm.userId||'');
  // Always apply the eye state LAST. Firebase/account-switch refreshes call
  // updateBal() repeatedly, so the mask must be reapplied after every repaint.
  applyBalanceVisibility();
  setText('acct-email-disp',S.adm.email||'');
  setText('acct-id-disp',S.adm.userId||'');
  setText('acct-email-fi',S.adm.email||'');
  setText('fi-uid',S.adm.userId||'');
  if(withdrawalLiveView){
    setText('w-in-acc',S.bals.live.toFixed(2)+' $');
    setText('w-avail',S.bals.live.toFixed(2)+' $');
  }else if(S.acc==='demo'){
    setText('w-in-acc','0.00$');
    setText('w-avail','0.00$');
  }else{
    setText('w-in-acc',b.toFixed(2)+' $');
    setText('w-avail',b.toFixed(2)+' $');
  }
  try{ updatePayout(); updateAnalytics(); }catch(e){}
}

async function resetDemo(){
  var email=STORE.currentUserEmail||STORE.loggedIn;
  S.bals.demo=10000; STORE.demoBal=10000;
  var ts=_markDemoBalanceChanged(email,10000);
  STORE.balanceUpdatedAt=ts;
  saveS(); updateBal();
  if(fbDb && email && typeof _setAuthoritativeBalanceExact==='function'){
    var _resetOp='demo-set:'+Date.now();
    _savePendingBalanceSet(email,'demo',10000,_resetOp);
    try{ await _setAuthoritativeBalanceExact(email,'demo',10000,_resetOp); }catch(e){ console.warn('[DEMO] reset sync:',e&&e.message||e); }
  }
  try{if(typeof sbSaveUserData==='function')await sbSaveUserData(email);}catch(e){}
  toast('Demo balance reset to $10,000.00','info');
}
function setDemoBalance(){ openDemoBalanceEditor(); }
function openDemoBalanceEditor(){
  var existing=document.getElementById('demo-balance-editor');
  if(existing){
    closeDemoBalanceEditor();
    return;
  }
  var anchor=document.getElementById('demo-item');
  var parent=document.getElementById('acc-sw');
  if(!anchor||!parent)return;
  var wrap=document.createElement('div');
  wrap.id='demo-balance-editor';
  wrap.className='demo-balance-modal';
  wrap.innerHTML='<div class="demo-balance-card" role="dialog" aria-modal="false" aria-label="Edit Demo Balance">'+
    '<div class="demo-balance-head"><div><div class="demo-edit-title">Edit Demo Balance</div></div></div>'+
    '<label class="demo-input-label" for="demo-balance-input">New value</label>'+
    '<div class="demo-input-wrap"><input id="demo-balance-input" type="number" min="0" max="10000" step="0.01" inputmode="decimal" autocomplete="off" placeholder="10000.00" oninput="updateDemoBalanceLimit()"></div>'+
    '<div id="demo-balance-max-note" class="demo-balance-max-note" style="display:none">Max. $10000</div>'+
    '<div class="demo-editor-actions"><button type="button" class="demo-save-btn" onclick="saveDemoBalanceFromEditor()">Confirm</button></div>'+
    '</div>';
  anchor.insertAdjacentElement('afterend',wrap);
  requestAnimationFrame(function(){
    wrap.classList.add('open');
    var i=document.getElementById('demo-balance-input');
    if(i){i.value=Number(S.bals.demo||0).toFixed(2);}
  });
}
function updateDemoBalanceLimit(){var i=document.getElementById('demo-balance-input'),n=document.getElementById('demo-balance-max-note');if(!i||!n)return;var v=parseFloat(i.value);n.style.display=Number.isFinite(v)&&v>10000?'block':'none';}
function setDemoBalanceQuick(v){var i=document.getElementById('demo-balance-input');if(i){i.value=Number(v).toFixed(2);updateDemoBalancePreview();}}
function closeDemoBalanceEditor(){var w=document.getElementById('demo-balance-editor');if(!w)return;w.classList.remove('open');setTimeout(function(){if(w&&w.parentNode)w.parentNode.removeChild(w);},180);}
async function saveDemoBalanceFromEditor(){
  var i=document.getElementById('demo-balance-input');if(!i)return;var amount=Number(String(i.value).replace(/,/g,'').trim());
  if(!Number.isFinite(amount)||amount<0){toast('Enter a valid demo balance','down');i.focus();return;}
  if(amount>10000){var note=document.getElementById('demo-balance-max-note');if(note)note.style.display='block';i.focus();return;}
  amount=Math.round(amount*100)/100;
  var email=STORE.currentUserEmail||STORE.loggedIn;
  S.bals.demo=amount; STORE.demoBal=amount;
  var ts=_markDemoBalanceChanged(email,amount);
  STORE.balanceUpdatedAt=ts;
  saveS(); updateBal();
  closeDemoBalanceEditor();
  toast('Demo balance set to $'+amount.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}),'up');
  // Demo balance edits are authoritative SET operations, not legacy payload writes.
  // Writing only qx_users_data allowed the old demo balance to come back later when
  // the authoritative qx_user_balances listener refreshed the screen.
  if(fbDb && email && typeof _setAuthoritativeBalanceExact==='function'){
    var _setOp='demo-set:'+Date.now()+'-'+Math.floor(Math.random()*1000000);
    _savePendingBalanceSet(email,'demo',amount,_setOp);
    _setAuthoritativeBalanceExact(email,'demo',amount,_setOp).then(function(v){
      if(v){
        if(Number.isFinite(Number(v.demoBal))){ S.bals.demo=Number(v.demoBal); STORE.demoBal=Number(v.demoBal); }
        STORE.demoBalUpdatedAt=Number(v.demoBalUpdatedAt)||STORE.demoBalUpdatedAt||0;
        STORE.balanceUpdatedAt=Math.max(Number(STORE.balanceUpdatedAt)||0,Number(v.balanceUpdatedAt)||0);
        _persistDemoBalance(email,S.bals.demo,STORE.demoBalUpdatedAt||Date.now());
        updateBal(); saveStore(STORE);
      }
    }).catch(function(e){console.warn('[DEMO] authoritative set:',e&&e.message||e);});
  }
}
let balanceVisibilityHidden = false;
function toggleBalanceVisibility(){
  // Only change the presentation state here. The actual balance values always
  // remain in S.bals and are never replaced by the mask.
  balanceVisibilityHidden = !balanceVisibilityHidden;
  applyBalanceVisibility();
}
function applyBalanceVisibility(){
  const eye=document.getElementById('balance-eye-btn');
  if(eye){
    eye.classList.toggle('is-hidden', balanceVisibilityHidden);
    eye.setAttribute('aria-label', balanceVisibilityHidden ? 'Show balance' : 'Hide balance');
    eye.setAttribute('title', balanceVisibilityHidden ? 'Show balance' : 'Hide balance');
  }

  // IMPORTANT: never save the visible text from the DOM and never use the
  // masked value as state. updateBal() may repaint these elements after a
  // Firebase callback or account switch, so the displayed values must always
  // be rebuilt from the current numeric state.
  const mask='********';
  const money=function(v){
    var n=Number(v);
    if(!Number.isFinite(n)) n=0;
    return '$'+n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g,',');
  };
  const withdrawalLiveView=document.body.classList.contains('withdrawal-topbar-visible');
  const activeBalance=withdrawalLiveView ? S.bals.live : S.bals[S.acc];
  const values={
    'top-bal': withdrawalLiveView ? money(S.bals.live) : money(activeBalance),
    'sw-live': money(S.bals.live),
    'sw-demo': money(S.bals.demo),
    'sw-email': String(S.adm.email||''),
    'sw-id': String(S.adm.userId||'')
  };

  Object.keys(values).forEach(function(id){
    const el=document.getElementById(id);
    if(!el) return;
    el.textContent=balanceVisibilityHidden ? mask : values[id];
  });
}
function toggleAccSw(){
  var panel=document.getElementById('acc-sw');
  if(!panel) return;
  // Toggle from the actual rendered state. Keep this operation atomic so a
  // second tap always closes the same panel instead of reopening it.
  var isOpen = panel.style.display === 'block' || panel.classList.contains('open');
  var nextOpen = !isOpen;
  S.accSwOpen = nextOpen;
  panel.style.display = nextOpen ? 'block' : 'none';
  panel.classList.toggle('open', nextOpen);
  // The chart toolbar must never appear over the account switcher.
  document.body.classList.toggle('account-switcher-open', nextOpen);
  var arr=document.getElementById('top-arr');
  if(arr){
    arr.classList.toggle('is-open', nextOpen);
    arr.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
    arr.textContent = '';
  }
  var bg=document.getElementById('pop-bg');
  if(bg) bg.classList.toggle('on', nextOpen);
}
function switchAcc(t){
  // Demo/Live selection remains selectable on Withdrawal. The top navigation
  // is visually forced to Live while that page is open.
  // Changing Demo/Live account must immediately remove any visible P/L result.
  // A result/trade marker belongs only to the account that placed that trade.
  if(typeof hidePremiumTradeResult==='function') hidePremiumTradeResult();
  if(typeof openTradeMarkers!=='undefined' && Array.isArray(openTradeMarkers)){
    // Keep the trades in memory, but never leave the previous account's marker
    // visible while the account selector is switching. drawChart() will render
    // only markers belonging to the newly selected account.
    openTradeMarkers = openTradeMarkers.filter(function(m){
      return m && (!m.tradeRef || m.tradeRef.status==='open');
    });
  }
  S.acc = (t === 'demo' ? 'demo' : 'live');
  S.isDemo = (S.acc === 'demo');
  // Persist the selected account immediately, independently of balance/trade saves.
  STORE.selectedAcc = S.acc;
  try{
    // Persist Demo/Live per signed-in account. Do not rely on the shared
    // bootstrap store, which can be overwritten by another account/session.
    var _accEmail=String(STORE.currentUserEmail||STORE.loggedIn||'').trim().toLowerCase();
    if(_accEmail){
      var _accKey='qx_selected_account_'+_accEmail.replace(/[^a-z0-9]/gi,'_');
      localStorage.setItem(_accKey,S.acc);
      var _accountStoreKey='qx_store_'+_accEmail.replace(/[^a-z0-9]/gi,'_');
      var _accountStore=JSON.parse(localStorage.getItem(_accountStoreKey)||'{}');
      _accountStore.loggedIn=_accEmail;
      _accountStore.currentUserEmail=_accEmail;
      _accountStore.selectedAcc=S.acc;
      localStorage.setItem(_accountStoreKey,JSON.stringify(_accountStore));
    }
  }catch(e){}
  saveStore(STORE);
  ['live','demo'].forEach(x=>{
    document.getElementById(x+'-radio').className='acc-radio'+(x===t?' on':'');
    document.getElementById(x+'-item').className='acc-item'+(x===t?' sel':'');
  });
  updateBal();
  // Repaint immediately so a Demo trade can never remain visible after
  // switching to Live (and vice versa). The trade/history widgets are also
  // account-filtered and must refresh at the same moment.
  try{ updateActiveTradesWidget(); }catch(e){}
  try{ drawChart(); }catch(e){}
  try{ if(typeof window._qxRefreshLeaderboardFromLocalTrade==='function') window._qxRefreshLeaderboardFromLocalTrade(); }catch(e){}
  // On Withdrawal, switching Demo/Live must never auto-open the balance selector.
  // The selector opens only when the top balance box is explicitly clicked.
  if(document.body.classList.contains('withdrawal-topbar-visible')){
    S.accSwOpen=false;
    var swPanel=document.getElementById('acc-sw'); if(swPanel) swPanel.style.display='none';
    var swBg=document.getElementById('pop-bg'); if(swBg) swBg.classList.remove('on');
    var swArr=document.getElementById('top-arr');
    if(swArr){ swArr.classList.remove('is-open'); swArr.setAttribute('aria-expanded','false'); swArr.textContent=''; }
  }else{
    toggleAccSw();
  }
  toast('Switched to '+(S.acc==='demo'?'Demo Account':'Live Account'),'info');
}
function applyProfileAvatar(){
  var av=document.getElementById('profile-avatar');
  var src=STORE.profileAvatar||'';
  if(av && src){ av.innerHTML='<img src="'+src+'" class="profile-selfie-avatar">'; }
}
function uploadProfilePhoto(input){
  var file=input&&input.files&&input.files[0]; if(!file) return;
  if(!file.type||file.type.indexOf('image/')!==0){toast('Please choose an image file.','error');input.value='';return;}
  var reader=new FileReader(); reader.onload=function(ev){var img=new Image();img.onload=function(){try{var max=320,scale=Math.min(max/img.width,max/img.height,1),w=Math.max(1,Math.round(img.width*scale)),h=Math.max(1,Math.round(img.height*scale));var c=document.createElement('canvas');c.width=w;c.height=h;var ctx=c.getContext('2d');ctx.drawImage(img,0,0,w,h);var avatar=c.toDataURL('image/jpeg',0.72);STORE.profileAvatar=avatar;applyProfileAvatar();saveStore(STORE);_saveAccountMeta(STORE.currentUserEmail||STORE.loggedIn||'');var em=STORE.currentUserEmail||STORE.loggedIn||'';if(fbDb&&em){fbDb.ref('qx_users/'+uKey(em)).update({profileAvatar:avatar}).then(function(){return sbSaveUserData(em);}).catch(function(e){console.warn('[FB] profile photo sync:',e);});}else if(em){sbSaveUserData(em).catch(function(){});}toast('Profile photo updated','up');}catch(e){toast('Could not save profile photo','error');}};img.onerror=function(){toast('Could not read image','error');};img.src=ev.target.result;};reader.readAsDataURL(file);input.value='';
}

function applyProfileFieldLocks(){
  // Once identity verification is complete, these identity fields become
  // permanently read-only for the user. Other profile fields remain editable.
  var verified=STORE.verified===true;
  var fname=document.getElementById('fi-fname');
  var lname=document.getElementById('fi-lname');
  var country=document.getElementById('fi-country');
  var dob=document.getElementById('fi-dob');
  var address=document.getElementById('fi-address');
  [fname,lname,country,dob,address].forEach(function(el){
    if(!el) return;
    el.disabled=verified;
    el.setAttribute('aria-readonly',verified?'true':'false');
    el.title=verified?'Locked after account verification':'';
    if(verified){
      el.style.cursor='not-allowed';
      el.style.opacity='0.65';
    }else{
      el.style.cursor='';
      el.style.opacity='';
    }
  });
  var countryArrow=document.getElementById('fi-country-arrow');
  if(countryArrow) countryArrow.style.opacity=verified?'0.45':'1';
}

function saveProfile(){
  // Validate every required Personal data field before changing or saving anything.
  var requiredProfileFields=[
    {id:'fi-nickname',label:'Nickname'},
    {id:'fi-fname',label:'First Name',stored:STORE.verified?STORE.profileFname:null},
    {id:'fi-lname',label:'Last Name',stored:STORE.verified?STORE.profileLname:null},
    {id:'fi-dob',label:'Date of birth',stored:STORE.verified?STORE.profileDob:null},
    {id:'fi-country',label:'Country',stored:STORE.verified?STORE.profileCountry:null},
    {id:'fi-address',label:'Address',stored:STORE.verified?STORE.profileAddress:null}
  ];
  document.querySelectorAll('#account-page .fi-wrap.profile-field-missing').forEach(function(w){w.classList.remove('profile-field-missing');});
  var missingProfileFields=[];
  requiredProfileFields.forEach(function(field){
    var el=document.getElementById(field.id);
    var value=field.stored!==null&&field.stored!==undefined?String(field.stored||'').trim():String(el&&el.value||'').trim();
    if(!value){
      missingProfileFields.push(field);
      var wrap=el&&el.closest('.fi-wrap');
      if(wrap) wrap.classList.add('profile-field-missing');
    }
  });
  if(missingProfileFields.length){
    var firstMissing=document.getElementById(missingProfileFields[0].id);
    if(firstMissing){
      try{firstMissing.scrollIntoView({behavior:'smooth',block:'center'});}catch(e){}
      try{firstMissing.focus({preventScroll:true});}catch(e){try{firstMissing.focus();}catch(_e){}}
    }
    var missingNames=missingProfileFields.map(function(f){return f.label;});
    toast('Please complete: '+missingNames.join(', '),'error');
    return;
  }
  const nickname=document.getElementById('fi-nickname')?.value.trim().slice(0,24)||'';
  const fnameEl=document.getElementById('fi-fname');
  const lnameEl=document.getElementById('fi-lname');
  const countryEl=document.getElementById('fi-country');
  const fname=STORE.verified ? String(STORE.profileFname||'').trim() : (fnameEl?.value.trim()||'');
  const lname=STORE.verified ? String(STORE.profileLname||'').trim() : (lnameEl?.value.trim()||'');
  const country=STORE.verified ? String(STORE.profileCountry||'Bangladesh') : (countryEl?.value||'Bangladesh');
  // Date of birth is an identity field: after verification, always preserve
  // the verified value and ignore any later UI/DOM change to the date input.
  const dob=STORE.verified ? String(STORE.profileDob||'') : (document.getElementById('fi-dob')?.value||'');
  const address=STORE.verified ? String(STORE.profileAddress||'').trim() : (document.getElementById('fi-address')?.value.trim()||'');
  STORE.nickname=nickname;
  STORE.profileFname=fname; STORE.profileLname=lname; STORE.profileCountry=country; STORE.profileDob=dob; STORE.profileAddress=address;
  STORE.profileUpdatedAt=Date.now();
  // Keep the document-verification panel available until verification is complete.
  if(STORE.verified!==true) STORE.documentVerificationStarted=true;
  // Keep the local account record synchronized for offline/refresh recovery.
  try{
    var em=String(STORE.currentUserEmail||STORE.loggedIn||'').toLowerCase();
    if(em){
      var users=getUsers();
      for(var i=0;i<users.length;i++){
        if(String(users[i].email||'').toLowerCase()===em){
          users[i].nickname=nickname;
          // Save all profile fields to this account. Once verified, the three
          // identity fields are read from STORE only, so they cannot be changed.
          users[i].profileFname=String(STORE.profileFname||'');
          users[i].profileLname=String(STORE.profileLname||'');
          users[i].profileCountry=String(STORE.profileCountry||'Bangladesh');
          users[i].profileDob=String(STORE.profileDob||'');
          users[i].profileAddress=String(STORE.profileAddress||'');
          users[i].profileUpdatedAt=Number(STORE.profileUpdatedAt)||Date.now();
          users[i].verified=STORE.verified===true;
          users[i].selfieVerified=STORE.selfieVerified===true;
          users[i].documentVerificationStarted=STORE.documentVerificationStarted===true;
          break;
        }
      }
      saveUsers(users);
    }
  }catch(e){}
  _saveAccountMeta(STORE.currentUserEmail||STORE.loggedIn||'');
  saveStore(STORE);
  updateLeaderboardSelfName();
  // Wait for the account-wide save. The nickname is written to both Firebase
  // user data and the account record, so it survives refresh and other phones.
  try{
    var _saveEmail=STORE.currentUserEmail||STORE.loggedIn||'';
    if(_saveEmail && fbDb){
      var _nickValue=String(STORE.nickname||'').trim().slice(0,24);
      var _accountPatch={
        nickname:_nickValue,
        profileFname:String(STORE.profileFname||''),
        profileLname:String(STORE.profileLname||''),
        profileCountry:String(STORE.profileCountry||'Bangladesh'),
        profileDob:String(STORE.profileDob||''),
        profileAddress:String(STORE.profileAddress||''),
        profileUpdatedAt:Number(STORE.profileUpdatedAt)||Date.now(),
        documentVerificationStarted:STORE.documentVerificationStarted===true
      };
      if(STORE.verified===true){
        _accountPatch.verified=true;
      }
      if(STORE.selfieVerified===true) _accountPatch.selfieVerified=true;
      // Write the account record directly as well as the normal user payload.
      // This makes nickname/verification durable across refreshes and devices.
      Promise.resolve(fbDb.ref('qx_users/'+uKey(_saveEmail)).update(_accountPatch)).then(function(){
        return sbSaveUserData(_saveEmail);
      }).catch(function(){});
    }
  }catch(e){}
  toast('Profile saved successfully!','up');
  // Show a short loading state, then open and retain document verification
  // until the account verification flow is completed.
  if(STORE.verified!==true){
    var documentSection=document.getElementById('documents-verification-section');
    var documentLoading=document.getElementById('documents-verification-loading');
    if(documentSection) documentSection.style.display='none';
    if(documentLoading) documentLoading.style.display='flex';
    setTimeout(function(){
      if(documentLoading) documentLoading.style.display='none';
      if(documentSection){
        documentSection.style.display='block';
        try{ documentSection.scrollIntoView({behavior:'smooth',block:'start'}); }catch(e){}
      }
    },1000);
  }
}

// ── VERIFICATION ──
function applyVerifiedUI(){
  try{applyProfileAvatar();}catch(e){}
  try{applyProfileFieldLocks();}catch(e){}
  var badge=document.getElementById('verify-badge');
  // Keep the verification line under the profile logo in its original compact style.
  // Premium verification is shown in the other verification/status areas.
  if(badge){ badge.className='acct-verify yes'; badge.innerHTML='<span class="profile-verify-icon">✓</span><span>Verified</span>'; badge.onclick=function(){ toast('Premium verified account','up'); }; }
  var statusEl=document.getElementById('email-verify-status');
  if(statusEl) statusEl.innerHTML='<span class="email-verified-text">Verified</span>';
  var docBox=document.getElementById('doc-verify-box');
  if(docBox) docBox.innerHTML='<div style="background:linear-gradient(135deg,rgba(37,99,235,.10),rgba(14,203,129,.10));border:1px solid rgba(96,165,250,.30);border-radius:10px;padding:11px;display:flex;gap:9px;align-items:center"><span class="selfie-verify-badge"><span class="sv-check">✓</span> Verified</span><div style="font-size:12px;color:var(--up);font-weight:700">Account verified automatically after selfie verification.</div></div>';
}
function startVerify(){
  if(STORE.verified){ applyVerifiedUI(); toast('Already verified!','up'); return; }
  var documentSection=document.getElementById('documents-verification-section');
  if(documentSection){
    try{ documentSection.scrollIntoView({behavior:'smooth',block:'center'}); }catch(e){}
  }
} 
function openIdentityPrivacyModal(){
  var modal=document.getElementById('identity-privacy-modal');
  var loading=document.getElementById('identity-privacy-loading');
  var content=document.getElementById('identity-privacy-content');
  var ack=document.getElementById('identity-privacy-ack');
  var btn=document.getElementById('identity-privacy-continue');
  if(!modal) return;
  var modalBase=modal.querySelector(':scope > div');
  if(modalBase) modalBase.style.display='';
  var verificationPanel=document.getElementById('identity-verification-progress');
  if(verificationPanel) verificationPanel.style.display='none';
  // Render above all app navigation and overlays, even when the account panel has transforms.
  if(modal.parentElement!==document.body) document.body.appendChild(modal);
  document.body.classList.add('identity-privacy-open');
  modal.classList.add('identity-privacy-intro');
  if(ack) ack.checked=false;
  if(btn){btn.disabled=true;btn.style.opacity='.48';btn.style.cursor='not-allowed';}
  if(loading) loading.style.display='flex';
  if(content) content.style.display='none';
  var docLoading=document.getElementById('identity-document-step-loading');
  var docStep=document.getElementById('identity-document-step');
  if(docLoading) docLoading.style.display='none';
  if(docStep) docStep.style.display='none';
  modal.style.display='flex';
  setTimeout(function(){
    if(!document.getElementById('identity-privacy-modal') || modal.style.display==='none') return;
    if(loading) loading.style.display='none';
    if(content) content.style.display='block';
  },1000);
}
function closeIdentityPrivacyModal(){
  _clearIdentityVerificationTimers();
  var progress=document.getElementById('identity-verification-progress');
  if(progress)progress.style.display='none';
  var modal=document.getElementById('identity-privacy-modal');
  var modalBase=modal&&modal.querySelector(':scope > div');
  if(modalBase)modalBase.style.display='';
  if(modal) modal.style.display='none';
  document.body.classList.remove('identity-privacy-open');
}
function updateIdentityPrivacyContinue(){
  var ack=document.getElementById('identity-privacy-ack');
  var btn=document.getElementById('identity-privacy-continue');
  if(!btn) return;
  var enabled=!!(ack&&ack.checked);
  btn.disabled=!enabled;
  btn.style.opacity=enabled?'1':'.48';
  btn.style.cursor=enabled?'pointer':'not-allowed';
}
function continueIdentityPrivacy(){
  var modal=document.getElementById('identity-privacy-modal');
  if(modal) modal.classList.remove('identity-privacy-intro');
  var ack=document.getElementById('identity-privacy-ack');
  if(!ack || !ack.checked) return;
  var privacy=document.getElementById('identity-privacy-content');
  var loading=document.getElementById('identity-document-step-loading');
  var step=document.getElementById('identity-document-step');
  if(privacy) privacy.style.display='none';
  if(step) step.style.display='none';
  if(loading) loading.style.display='flex';
  var countrySelect=document.getElementById('identity-issuing-country');
  var savedCountry=String((typeof STORE!=='undefined' && (STORE.profileCountry||STORE.country)) || 'Bangladesh').trim();
  if(countrySelect){
    var found=false;
    for(var i=0;i<countrySelect.options.length;i++){
      if(countrySelect.options[i].value.toLowerCase()===savedCountry.toLowerCase()){
        countrySelect.selectedIndex=i; found=true; break;
      }
    }
    if(!found){
      var opt=document.createElement('option'); opt.value=savedCountry; opt.textContent=savedCountry;
      countrySelect.insertBefore(opt,countrySelect.firstChild); countrySelect.selectedIndex=0;
    }
    countrySelect.disabled=true;
    countrySelect.setAttribute('aria-disabled','true');
    countrySelect.style.pointerEvents='none';
    countrySelect.style.opacity='1';
    updateIdentityCountryFlag();
  }
  setTimeout(function(){
    if(!document.getElementById('identity-privacy-modal') || document.getElementById('identity-privacy-modal').style.display==='none') return;
    if(loading) loading.style.display='none';
    if(step) step.style.display='block';
  },1000);
}
function updateIdentityCountryFlag(){
  var sel=document.getElementById('identity-issuing-country');
  var flag=document.getElementById('identity-issuing-flag');
  if(!sel||!flag) return;
  var flags={'Bangladesh':'🇧🇩','India':'🇮🇳','Pakistan':'🇵🇰','Nepal':'🇳🇵','United Arab Emirates':'🇦🇪','Saudi Arabia':'🇸🇦','United Kingdom':'🇬🇧','United States':'🇺🇸','Canada':'🇨🇦','Australia':'🇦🇺'};
  flag.textContent=flags[sel.value]||'🌐';
}
function continueIdentityDocumentStep(){
  var country=document.getElementById('identity-issuing-country');
  var selected=document.querySelector('input[name="identity-document-type"]:checked');
  if(!country||!country.value||!selected){toast('Please select the issuing country and document type','info');return;}
  var btn=document.getElementById('identity-document-continue');
  if(btn&&btn.disabled) return;
  if(btn) btn.disabled=true;
  STORE.identityDocumentCountry=country.value;
  STORE.identityDocumentType=selected.value;
  try{localStorage.setItem('qx_identity_document_choice',JSON.stringify({country:country.value,type:selected.value}));}catch(e){}
  var step=document.getElementById('identity-document-step');
  var loading=document.getElementById('identity-document-step-loading');
  var upload=document.getElementById('identity-document-upload-step');
  var flag=document.getElementById('identity-upload-country-flag');
  var typeText=document.getElementById('identity-upload-selected-type-text');
  var countryFlag=document.getElementById('identity-issuing-flag');
  if(flag&&countryFlag) flag.textContent=countryFlag.textContent;
  if(typeText) typeText.textContent=selected.value;
  if(step) step.style.display='none';
  if(upload) upload.style.display='none';
  if(loading) loading.style.display='flex';
  var modal=document.getElementById('identity-privacy-modal');
  if(modal) modal.scrollTop=0;
  setTimeout(function(){
    if(modal&&modal.style.display==='none') return;
    if(loading) loading.style.display='none';
    if(upload) upload.style.display='block';
    if(btn) btn.disabled=false;
    if(modal) modal.scrollTop=0;
  },1000);
}
function backToIdentityDocumentStep(){
  var upload=document.getElementById('identity-document-upload-step');
  var step=document.getElementById('identity-document-step');
  if(upload) upload.style.display='none';
  if(step) step.style.display='block';
  var modal=document.getElementById('identity-privacy-modal');
  if(modal) modal.scrollTop=0;
}
function getIdentityUploadCard(side){
  var step=document.getElementById('identity-document-upload-step');
  if(!step) return null;
  var cards=step.querySelectorAll('.identity-upload-card');
  return cards[side==='back'?1:0]||null;
}
function identityUploadIconMarkup(){
  return '<svg class="identity-upload-cloud-logo" viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 16.2a4.2 4.2 0 0 0-1.1-8.25A6.1 6.1 0 0 0 7.2 6.7a4.8 4.8 0 0 0-.4 9.5"/><path d="M12 21V11m-4 4 4-4 4 4"/></svg>';
}
function identityDeleteIconMarkup(){
  return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2m3 0-.9 14H5.9L5 6m4 4v6m6-6v6"/></svg>';
}
function handleIdentitySideUpload(input,side){
  var file=input&&input.files&&input.files[0];
  if(!file) return;
  var allowed=/\.(jpe?g|png|heic|webp)$/i.test(file.name||'') || /^image\/(jpeg|png|heic|webp)$/i.test(file.type||'');
  if(!allowed){toast('Please select JPG, PNG, HEIC or WEBP image','info');input.value='';return;}
  if(file.size>50*1024*1024){toast('File size must not exceed 50 MB','info');input.value='';return;}

  var card=getIdentityUploadCard(side);
  if(!card){toast('Upload area not found. Please reopen verification.','info');return;}
  var icon=card.querySelector('.identity-upload-icon');
  var copy=card.querySelector('.identity-upload-copy');
  var prompt=document.getElementById(side==='front'?'identity-front-prompt':'identity-back-prompt');
  if(!icon||!copy) return;

  if(input._identityTimer){clearInterval(input._identityTimer);input._identityTimer=null;}
  if(input._identityReader){try{input._identityReader.abort();}catch(e){}input._identityReader=null;}
  var oldUrl=icon.getAttribute('data-preview-url');
  if(oldUrl){try{URL.revokeObjectURL(oldUrl);}catch(e){}}
  card.querySelectorAll('.identity-upload-delete').forEach(function(btn){btn.remove();});
  copy.querySelectorAll('.identity-upload-progress,.identity-upload-result,.identity-upload-progress-error').forEach(function(el){el.remove();});
  icon.innerHTML='<span class="identity-upload-spinner" aria-label="Uploading"></span>';
  card.classList.add('is-uploading');
  card.classList.remove('is-uploaded');

  var progress=document.createElement('div');
  progress.className='identity-upload-progress';
  progress.innerHTML='<span class="identity-upload-percent">0% uploaded</span>';
  copy.appendChild(progress);
  if(prompt) prompt.style.display='none';

  var started=Date.now();
  var duration=2500;
  var completed=false;
  var previewUrl='';
  try{previewUrl=URL.createObjectURL(file);}catch(e){}
  function updateProgress(){
    if(completed) return;
    var percent=Math.min(100,Math.floor(((Date.now()-started)/duration)*100));
    var label=progress.querySelector('.identity-upload-percent');
    if(label) label.textContent=percent+'% uploaded';
    if(percent>=100) finishUpload();
  }
  function finishUpload(){
    if(completed) return;
    completed=true;
    if(input._identityTimer){clearInterval(input._identityTimer);input._identityTimer=null;}
    if(previewUrl) icon.setAttribute('data-preview-url',previewUrl);
    icon.innerHTML='';
    if(previewUrl){
      var preview=document.createElement('img');
      preview.className='identity-upload-preview-image';
      preview.alt=(side==='front'?'Front':'Back')+' side document preview';
      preview.onload=function(){};
      preview.onerror=function(){
        icon.innerHTML=identityUploadIconMarkup();
        icon.removeAttribute('data-preview-url');
        try{URL.revokeObjectURL(previewUrl);}catch(e){}
      };
      preview.src=previewUrl;
      icon.appendChild(preview);
    }else{
      icon.innerHTML=identityUploadIconMarkup();
    }

    card.classList.remove('is-uploading');
    card.classList.add('is-uploaded');
    progress.remove();
    if(prompt){prompt.style.display='';prompt.textContent='Uploaded';}

    var deleteButton=document.createElement('button');
    deleteButton.type='button';
    deleteButton.className='identity-upload-delete';
    deleteButton.setAttribute('aria-label','Delete '+(side==='front'?'front':'back')+' side image');
    deleteButton.title='Delete image';
    deleteButton.innerHTML=identityDeleteIconMarkup();
    deleteButton.addEventListener('click',function(event){
      event.preventDefault();
      event.stopPropagation();
      clearIdentitySideUpload(side);
    });
    card.appendChild(deleteButton);
    updateIdentityUploadActionText();
  }
  input._identityTimer=setInterval(updateProgress,50);
  updateProgress();
  updateIdentityUploadActionText();
}
var _identityVerificationTimers=[];
function _clearIdentityVerificationTimers(){
  _identityVerificationTimers.forEach(function(t){clearTimeout(t);});
  _identityVerificationTimers=[];
}
function clickIdentityUploadAction(){
  var front=document.getElementById('identity-front-file');
  var back=document.getElementById('identity-back-file');
  var frontCard=getIdentityUploadCard('front');
  var backCard=getIdentityUploadCard('back');
  if(frontCard&&frontCard.classList.contains('is-uploading')) return;
  if(backCard&&backCard.classList.contains('is-uploading')) return;
  if(!front||!front.files||!front.files.length){if(front)front.click();return;}
  if(!frontCard||!frontCard.classList.contains('is-uploaded')) return;
  if(!back||!back.files||!back.files.length){if(back)back.click();return;}
  if(!backCard||!backCard.classList.contains('is-uploaded')) return;
  startIdentityVerificationAnimation();
}
function identityImageToCompactDataUrl(file){
  return new Promise(function(resolve,reject){
    if(!file || !/^image\//i.test(file.type||'')){reject(new Error('Please select a valid image file.'));return;}
    var url='';
    try{url=URL.createObjectURL(file);}catch(e){reject(e);return;}
    var img=new Image();
    img.onload=function(){
      try{
        var maxSide=1800,scale=Math.min(1,maxSide/Math.max(img.naturalWidth||img.width,img.naturalHeight||img.height));
        var w=Math.max(1,Math.round((img.naturalWidth||img.width)*scale));
        var h=Math.max(1,Math.round((img.naturalHeight||img.height)*scale));
        var canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
        var ctx=canvas.getContext('2d');if(!ctx)throw new Error('Image processing is not supported on this device.');
        ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);ctx.drawImage(img,0,0,w,h);
        var data=canvas.toDataURL('image/jpeg',0.76);
        URL.revokeObjectURL(url);resolve(data);
      }catch(e){try{URL.revokeObjectURL(url);}catch(_e){}reject(e);}
    };
    img.onerror=function(){try{URL.revokeObjectURL(url);}catch(e){}reject(new Error('Could not read one of the images. Please use JPG or PNG.'));};
    img.src=url;
  });
}
async function saveIdentityDocumentsToFirebase(){
  var front=document.getElementById('identity-front-file');
  var back=document.getElementById('identity-back-file');
  var email=String(STORE.currentUserEmail||STORE.loggedIn||'').trim();
  if(!email)throw new Error('Please sign in again before submitting documents.');
  if(!front||!front.files||!front.files[0]||!back||!back.files||!back.files[0])throw new Error('Please upload both sides of your document.');
  var ready=await _ensureFirebaseReady(15000);
  if(!ready||!fbDb)throw new Error('Could not connect to Firebase. Please try again.');
  var frontData=await identityImageToCompactDataUrl(front.files[0]);
  var backData=await identityImageToCompactDataUrl(back.files[0]);
  var key=uKey(email), ref=fbDb.ref('qx_users_data/'+key);
  var snap=await ref.get();
  if(!snap.exists())throw new Error('Your account record was not found. Please sign in again.');
  var current=snap.val()||{}, payload=Object.assign({},current.payload||{});
  var docs={
    front:frontData,
    back:backData,
    type:String(STORE.identityDocumentType||'Identity Card'),
    country:String(STORE.identityDocumentCountry||STORE.profileCountry||'Bangladesh'),
    frontName:String(front.files[0].name||'front.jpg').slice(0,120),
    backName:String(back.files[0].name||'back.jpg').slice(0,120),
    uploadedAt:Date.now(),
    status:'submitted'
  };
  payload.identityDocuments=docs;
  payload.identityDocumentType=docs.type;
  payload.identityDocumentsSubmittedAt=docs.uploadedAt;
  payload.updatedAt=Date.now();
  await ref.update({payload:payload,email:email,updated_at:new Date().toISOString()});
  var authRef=fbDb.ref('qx_users/'+key);
  var result=await authRef.transaction(function(cur){
    if(cur===null)return;
    var next=Object.assign({},cur,{verified:true,selfieVerified:false,identityDocumentsSubmittedAt:docs.uploadedAt});
    return next;
  });
  if(!result||!result.committed)throw new Error('Document images were saved, but account status could not be updated. Please contact support.');
  payload.verified=true;payload.selfieVerified=false;payload.updatedAt=Date.now();
  await ref.update({payload:payload,email:email,updated_at:new Date().toISOString()});
  STORE.verified=true;STORE.selfieVerified=false;STORE.documentVerificationStarted=false;
  STORE.identityDocumentsSubmittedAt=docs.uploadedAt;
  saveStore(STORE);_saveAccountMeta(email);
  return docs;
}
async function startIdentityVerificationAnimation(){
  var modal=document.getElementById('identity-privacy-modal');
  var base=modal&&modal.querySelector(':scope > div');
  var panel=document.getElementById('identity-verification-progress');
  var animation=document.getElementById('identity-verification-animation');
  var success=document.getElementById('identity-verification-success');
  var title=document.getElementById('identity-verification-stage-title');
  var copy=document.getElementById('identity-verification-stage-copy');
  if(!modal||!panel||!base)return;
  _clearIdentityVerificationTimers();
  base.style.display='none';
  panel.style.display='flex';
  if(animation)animation.style.display='flex';
  if(success)success.style.display='none';
  if(title)title.textContent='Verifying your ID';
  if(copy){
    copy.textContent='This may take few minutes. Please\nwait while we complete the check.';
    copy.style.maxWidth='340px';
    copy.style.fontSize='16px';
    copy.style.lineHeight='1.5';
    copy.style.whiteSpace='pre-line';
    copy.style.marginTop='6px';
    copy.style.color='#f1f2f6';
  }
  document.body.classList.add('identity-privacy-open');
  // Upload both compressed document images to the signed-in user's Firebase record
  // before showing the completed state. Admin Panel reads these from payload.identityDocuments.
  try{
    await saveIdentityDocumentsToFirebase();
  }catch(uploadError){
    if(panel)panel.style.display='none';
    if(base)base.style.display='';
    document.body.classList.remove('identity-privacy-open');
    toast(uploadError&&uploadError.message?uploadError.message:'Could not upload documents. Please try again.','error');
    return;
  }
  // Keep the short waiting message visible throughout the verification stage.
  _identityVerificationTimers.push(setTimeout(function(){
    if(title)title.textContent='Verifying your data';
  },2800));
  _identityVerificationTimers.push(setTimeout(function(){
    if(animation)animation.style.display='none';
    if(success)success.style.display='flex';
    var resultCard=document.getElementById('identity-verification-result-card');
    if(resultCard){
      resultCard.style.border='0';
      resultCard.style.borderRadius='0';
      resultCard.style.padding='72px 20px 20px';
      resultCard.style.marginTop='0';
      resultCard.style.width='100%';
      resultCard.style.boxSizing='border-box';
    }
    if(title){
      title.textContent='Your profile has been verified';
      title.style.fontSize='38px';
      title.style.lineHeight='1.42';
      title.style.fontWeight='800';
      title.style.margin='0 0 18px';
      title.style.color='#fff';
    }
    if(copy){
      copy.textContent='You may close this page';
      copy.style.maxWidth='100%';
      copy.style.fontSize='28px';
      copy.style.lineHeight='1.35';
      copy.style.margin='0';
      copy.style.color='#f1f2f6';
    }
  },5200));
  // Automatically close ten seconds after the verified-success screen appears.
  _identityVerificationTimers.push(setTimeout(function(){
    closeIdentityVerificationProgress();
    toast('Your profile has been verified','info');
  },15200));
}
function closeIdentityVerificationProgress(){
  _clearIdentityVerificationTimers();
  var modal=document.getElementById('identity-privacy-modal');
  var panel=document.getElementById('identity-verification-progress');
  var base=modal&&modal.querySelector(':scope > div');
  if(panel)panel.style.display='none';
  if(base)base.style.display='';
  if(modal)modal.style.display='none';
  document.body.classList.remove('identity-privacy-open');
}
function updateIdentityUploadActionText(){
  var action=document.getElementById('identity-upload-action');
  var front=document.getElementById('identity-front-file');
  var back=document.getElementById('identity-back-file');
  var frontCard=getIdentityUploadCard('front');
  var backCard=getIdentityUploadCard('back');
  if(!action) return;
  var frontSelected=!!(front&&front.files&&front.files.length);
  var backSelected=!!(back&&back.files&&back.files.length);
  var frontUploading=!!(frontCard&&frontCard.classList.contains('is-uploading'));
  var backUploading=!!(backCard&&backCard.classList.contains('is-uploading'));
  var frontUploaded=!!(frontCard&&frontCard.classList.contains('is-uploaded'));
  var backUploaded=!!(backCard&&backCard.classList.contains('is-uploaded'));
  action.disabled=false;
  action.style.opacity='1';
  action.style.cursor='pointer';
  if(frontUploading){
    action.textContent='Uploading Front side...';
    action.disabled=true;
  }else if(!frontSelected){
    action.textContent='Upload Front side';
  }else if(!frontUploaded){
    action.textContent='Uploading Front side...';
    action.disabled=true;
  }else if(backUploading){
    action.textContent='Uploading Back side...';
    action.disabled=true;
  }else if(!backSelected){
    action.textContent='Upload Back side';
  }else if(!backUploaded){
    action.textContent='Uploading Back side...';
    action.disabled=true;
  }else{
    action.textContent='Continue';
  }
  if(action.disabled){
    action.style.opacity='.65';
    action.style.cursor='not-allowed';
  }
}
function clearIdentitySideUpload(side){
  var input=document.getElementById(side==='front'?'identity-front-file':'identity-back-file');
  var card=getIdentityUploadCard(side);
  if(!input||!card) return;
  if(input._identityTimer){clearInterval(input._identityTimer);input._identityTimer=null;}
  if(input._identityReader){try{input._identityReader.abort();}catch(e){}input._identityReader=null;}
  var icon=card.querySelector('.identity-upload-icon');
  var oldUrl=icon&&icon.getAttribute('data-preview-url');
  if(oldUrl){try{URL.revokeObjectURL(oldUrl);}catch(e){}}
  input.value='';
  card.classList.remove('is-uploading','is-uploaded');
  if(icon){icon.removeAttribute('data-preview-url');icon.innerHTML=identityUploadIconMarkup();}
  card.querySelectorAll('.identity-upload-delete').forEach(function(btn){btn.remove();});
  var copy=card.querySelector('.identity-upload-copy');
  if(copy) copy.querySelectorAll('.identity-upload-progress,.identity-upload-result,.identity-upload-progress-error').forEach(function(el){el.remove();});
  var prompt=document.getElementById(side==='front'?'identity-front-prompt':'identity-back-prompt');
  if(prompt){prompt.style.display='';prompt.innerHTML='Choose from your<br>device';}
  updateIdentityUploadActionText();
}
function handleIdentityDocumentUpload(input){
  var file=input && input.files && input.files[0];
  var status=document.getElementById('identity-document-status');
  if(!file) return;
  var isImage=file.type && file.type.indexOf('image/')===0;
  var isPdf=file.type==='application/pdf' || /\.pdf$/i.test(file.name||'');
  if(!isImage && !isPdf){
    if(status){status.style.display='block';status.style.color='#ff8b8b';status.textContent='Please select an image or PDF document.';}
    input.value='';
    return;
  }
  if(status){
    status.style.display='block';
    status.style.color='#b9e4ff';
    status.textContent='Selected: '+file.name+' — ready for document submission.';
  }
  toast('Document selected successfully','up');
}
function completeSelfieVerification(input){
  var fname=(STORE.profileFname||'').trim(), lname=(STORE.profileLname||'').trim(), country=(STORE.profileCountry||'').trim(), address=(STORE.profileAddress||'').trim();
  var err=document.getElementById('verify-err');
  if(!(fname&&lname&&country&&address)){ if(err) err.textContent='Please complete and save First Name, Last Name, Country and Address first.'; return; }
  var file=input && input.files && input.files[0];
  if(!file){ return; }
  if(!file.type || file.type.indexOf('image/')!==0){ if(err) err.textContent='Please select an image selfie.'; return; }
  // Convert the selfie to a compact profile image so it can safely persist in the user record.
  var reader=new FileReader();
  reader.onload=function(ev){
    var img=new Image();
    img.onload=function(){
      try{
        var size=320, scale=Math.min(size/img.width,size/img.height,1);
        var w=Math.max(1,Math.round(img.width*scale)), h=Math.max(1,Math.round(img.height*scale));
        var c=document.createElement('canvas'); c.width=w; c.height=h;
        var ctx=c.getContext('2d'); ctx.drawImage(img,0,0,w,h);
        var avatar=c.toDataURL('image/jpeg',0.78);
        // Verification selfie is used only for this verification step; it is not saved as the profile photo.
        STORE.selfieAvatar='';
        STORE.verified=true; STORE.selfieVerified=true; STORE.documentVerificationStarted=false;
        var completedDocSection=document.getElementById('documents-verification-section');
        var completedDocLoading=document.getElementById('documents-verification-loading');
        if(completedDocSection) completedDocSection.style.display='none';
        if(completedDocLoading) completedDocLoading.style.display='none';
        _saveAccountMeta(STORE.currentUserEmail||STORE.loggedIn||'');
        saveStore(STORE);
        var prev=document.getElementById('selfie-preview');
        if(prev){ prev.style.display='block'; prev.innerHTML='<div style="font-size:11px;color:var(--up);font-weight:700;margin-top:7px">Selfie verification completed ✓</div>'; }
        // Persist the verification flags directly to the account record first.
        // This is permanent and cannot be downgraded by a later refresh payload.
        try{
          var _ve=STORE.currentUserEmail||STORE.loggedIn||'';
          if(fbDb && _ve){ fbDb.ref('qx_users/'+uKey(_ve)).transaction(function(cur){ if(cur===null) return; var n=Object.assign({},cur,{verified:true,selfieVerified:true}); return n; }).catch(function(){}); }
        }catch(_vSaveErr){}
        // Save verification status only; the verification selfie is never stored as a profile image.
        sbSaveUserData(STORE.currentUserEmail||STORE.loggedIn||'').catch(function(e){ console.warn('[FB] verification save error:',e); });
        applyVerifiedUI();
        document.getElementById('verify-step-1').style.display='none';
        document.getElementById('verify-step-2').style.display='block';
        toast('✓ Verification completed','up');
      }catch(e){ if(err) err.textContent='Could not save selfie. Please try again.'; }
    };
    img.onerror=function(){ if(err) err.textContent='Could not read selfie image. Please try again.'; };
    img.src=ev.target.result;
  };
  reader.readAsDataURL(file);
}
function sendVerifyEmail(){ toast('Email verification is not required for account verification.','info'); }
function resendCode(){ toast('Email verification is not required for account verification.','info'); }
function submitVerifyCode(){ completeSelfieVerification(document.getElementById('selfie-file')); }
function closeVerifyModal(){ var m=document.getElementById('verify-modal'); if(m)m.style.display='none'; }
function toggle2FA(type,el){
  el.classList.toggle('on');
  const on=el.classList.contains('on');
  el.style.background=on?'#168fe8':'#384155';
  toast('2FA '+(type==='login'?'login':'withdrawal')+': '+(on?'ON':'OFF'),'info');
}
function openAddCardVerification(){
  toast('Card verification is only required after a bank card deposit.','info');
}

// ── BONUS ──
let bonusBannerDismissed=false;
function dismissBonusBanner(e){
  if(e){
    e.preventDefault();
    e.stopPropagation();
    if(typeof e.stopImmediatePropagation==='function') e.stopImmediatePropagation();
  }
  bonusBannerDismissed=true;
  const bar=document.getElementById('bonus-bar');
  if(bar){
    bar.classList.add('bonus-dismissed');
    bar.style.setProperty('display','none','important');
    bar.style.setProperty('visibility','hidden','important');
    bar.style.setProperty('opacity','0','important');
    bar.style.setProperty('pointer-events','none','important');
  }
  return false;
}
function updateBonusBanner(){
  const bar=document.getElementById('bonus-bar'); if(!bar)return;
  /* Show the saved/default banner immediately on refresh. Firebase Admin state
     remains authoritative and can hide it later if the Admin has turned it off. */
  bar.classList.remove('bonus-awaiting-admin-state');
  if(bonusBannerDismissed){ bar.style.display='none'; return; }
  const pct=Number(S.adm.depositBonusPct)||Number(S.adm.bonusValue)||95;
  const on=(S.adm.depositBonusOn === true);
  if(on && pct>0){
    bar.style.display='flex';
    bar.style.visibility='visible';
    bar.style.opacity='1';
    bar.style.pointerEvents='auto';
    bar.style.background='linear-gradient(90deg,#0d2e1a,#1a4a2a)';
    const txt=bar.querySelector('.bonus-txt'); if(txt)txt.innerHTML='Get a <b>'+pct+'% bonus</b> on your deposit!';
    const p=bar.querySelector('.bonus-pct'); if(p)p.textContent=pct+'%';
    bar.setAttribute('aria-label','Get a '+pct+'% bonus on your deposit');
  }else{
    bar.style.setProperty('display','none','important');
    bar.style.setProperty('visibility','hidden','important');
    bar.style.setProperty('opacity','0','important');
    bar.style.setProperty('pointer-events','none','important');
  }
}

// ── CHART ENGINE ──
let chartCanvas=null, chartCtx=null, chartW=0, chartH=0;
let currentChartType='candles';
let liveRunning=false;
const TF_SECS={'5s':5,'10s':10,'15s':15,'30s':30,'1m':60,'2m':120,'3m':180,'5m':300,'10m':600,'15m':900,'30m':1800,'1h':3600,'4h':14400,'1d':86400};
const PRICE_W=58, TIME_H=28;
let zoomLevel=1.70, targetZoom=1.70, zoomAnimId=0, panOffset=0;
// The live candle may temporarily slide into the round-number box while the
// chart is dragged right. On release it smoothly returns to its normal spot.
let liveDragOffsetX=0, liveReturnAnimId=0;
// Compositor-level drag offset: keeps candle movement 1:1 with the finger/mouse.
let _dragVisualX=0;
let priceScale=1, targetPriceScale=1, priceScaleAnimId=0;
const MIN_PRICE_SCALE=0.35, MAX_PRICE_SCALE=3.25;
let priceScaleAnchorPrice=null, priceScaleAnchorY=null;
// Vertical price-axis anchoring is only active while the user is actually
// scaling the price axis. It must not leak into horizontal/pinch zoom, or the
// stale anchor can pull the candle stack upward and off-screen.
let priceScaleAnchorActive=false;
// Last rendered price viewport. The vertical scale gesture must anchor to the
// exact round-number/price position that the user touched, not to the chart
// center. Keeping the rendered viewport here also prevents scale calculations
// from using a stale approximation of the visible candles.
let _lastPriceViewportMin=null, _lastPriceViewportMax=null;
let _lastPriceViewportBaseRange=null, _lastPriceViewportRawRange=null;
// Broker-style zoom range: allow both the dense overview and the very large
// candles seen during pinch-zoom in the reference video.
const MIN_ZOOM=0.08, MAX_ZOOM=3.20;
function _zoomBaseLiveX(z){
  const zz=Math.max(MIN_ZOOM,Math.min(MAX_ZOOM,z));
  const step=Math.max(8,Math.round(16*zz));
  const cw=Math.max(4,Math.min(42,step-3,Math.floor(step*0.72)));
  const TIMER_W=48, TIMER_GAP=10, TIMER_X=Math.max(4,chartW-PRICE_W-TIMER_W-6);
  const liveRight=Math.max(cw/2+6,chartW-cw/2-1);
  const right=Math.max(cw/2+6,TIMER_X-TIMER_GAP-cw/2);
  const center=Math.max(cw/2+6,Math.min(liveRight,(chartW-PRICE_W)*0.50));
  const progress=Math.pow(Math.max(0,Math.min(1,(zz-0.22)/(MAX_ZOOM-0.22))),0.95);
  return right+(center-right)*progress;
}
function _maxLiveDrag(){
  // While dragging RIGHT, let the running candle travel all the way across
  // the round-number/price-label area. It stays inside the canvas, so the
  // latest candle remains visible instead of being clipped or disappearing.
  const candleW = getCandleW();
  const canvasRight = Math.max(candleW/2 + 2, chartW - candleW/2 - 1);
  return Math.max(0, canvasRight - _liveBaseXForDrag());
}
function _liveBaseXForDrag(){
  const timerW=44, timerGap=6;
  const timerX=Math.max(4,chartW-PRICE_W-timerW-6);
  return Math.max(CW/2+6, timerX-timerGap-CW/2);
}
function _setLiveDrag(dx){
  const amount=Math.max(0, Number(dx)||0);
  // panOffset already moves the whole market by dx; this offset only supplies
  // the extra travel needed to let the live candle enter the price-number box.
  const panShift = Math.max(0, Number(panOffset)||0) * getCandleStep();
  const extra = Math.max(0, amount - panShift);
  liveDragOffsetX=Math.min(_maxLiveDrag(), extra);
  if(liveReturnAnimId){ cancelAnimationFrame(liveReturnAnimId); liveReturnAnimId=0; }
}
function _releaseLiveCandle(){
  if(Math.abs(liveDragOffsetX)<0.1){ liveDragOffsetX=0; drawChart(); return; }
  const start=liveDragOffsetX, t0=performance.now(), duration=180;
  if(liveReturnAnimId) cancelAnimationFrame(liveReturnAnimId);
  const step=()=>{
    const q=Math.min(1,(performance.now()-t0)/duration);
    const ease=1-Math.pow(1-q,3);
    liveDragOffsetX=start*(1-ease);
    drawChart();
    if(q<1) liveReturnAnimId=requestAnimationFrame(step);
    else { liveDragOffsetX=0; liveReturnAnimId=0; drawChart(); }
  };
  liveReturnAnimId=requestAnimationFrame(step);
}
function jumpToLiveCandle(ev){
  if(ev){ ev.preventDefault(); ev.stopPropagation(); }
  // Return smoothly to the running candle without changing zoom or chart data.
  if(typeof _dragRaf !== 'undefined' && _dragRaf){ cancelAnimationFrame(_dragRaf); _dragRaf=0; }
  _chartDirectDrag=false;
  if(typeof liveReturnAnimId !== 'undefined' && liveReturnAnimId){ cancelAnimationFrame(liveReturnAnimId); liveReturnAnimId=0; }
  if(chartCanvas) chartCanvas.style.transform='translate3d(0,0,0)';
  const startPan=Number(panOffset)||0;
  const startLive=Number(liveDragOffsetX)||0;
  if(Math.abs(startPan)<0.01 && Math.abs(startLive)<0.5){
    panOffset=0; liveDragOffsetX=0; drawChart(); return;
  }
  const t0=performance.now(), dur=220;
  function step(now){
    const q=Math.min(1,(now-t0)/dur), e=1-Math.pow(1-q,3);
    panOffset=startPan*(1-e);
    liveDragOffsetX=startLive*(1-e);
    drawChart();
    if(q<1) liveReturnAnimId=requestAnimationFrame(step);
    else { panOffset=0; liveDragOffsetX=0; liveReturnAnimId=0; drawChart(); }
  }
  liveReturnAnimId=requestAnimationFrame(step);
}
function updateJumpLiveButton(){
  const b=document.getElementById('jump-live-btn');
  if(!b) return;
  const away=(Math.abs(Number(panOffset)||0)>0.01 || Math.abs(Number(liveDragOffsetX)||0)>0.5);
  b.classList.toggle('hidden', !away);
}

function _clampPan(v){
  // Panning reveals older candles while the live candle stays permanently
  // visible and screen-anchored just left of the round-number/timer box.
  return Math.max(0, Math.min(Math.max(0, candles.length - 1), Number(v)||0));
}
let _zoomAnchorX=null;
let _zoomAnchorMarketX=null;
let _zoomAnchorActive=false;
function _zoomStepFor(z){
  const zz=Math.max(MIN_ZOOM,Math.min(MAX_ZOOM,Number(z)||1));
  return Math.min(65.05,Math.max(5,4+11*zz));
}
function _zoomCandleWFor(z){
  const st=_zoomStepFor(z);
  return Math.max(3,Math.min(88,st-1));
}
function _zoomLiveXFor(z){
  const plotW=Math.max(1,chartW-PRICE_W);
  const timerW=52, timerGap=8;
  const timerX=Math.max(4,plotW-timerW-7);
  const fixedHalf=Math.max(8,Math.min(22, _zoomCandleWFor(1.70)/2));
  return Math.max(fixedHalf+6,timerX-timerGap-fixedHalf);
}
function _beginZoomAnchor(focusX){
  if(!chartW) return;
  const st=_zoomStepFor(zoomLevel);
  const lx=_zoomLiveXFor(zoomLevel);
  const x=Number.isFinite(focusX) ? Math.max(0,Math.min(chartW-PRICE_W,focusX)) : (chartW-PRICE_W)/2;
  // Convert the candle under the fingers into one continuous market-space
  // coordinate. That exact candle is what must remain under the pinch center
  // while the spacing changes; the running candle is NOT the zoom anchor.
  _zoomAnchorX=x;
  _zoomAnchorMarketX=(Number(panOffset)||0)+(x-lx-(Number(liveDragOffsetX)||0))/st;
  _zoomAnchorActive=true;
}
function _applyZoomAnchor(z){
  if(!_zoomAnchorActive || !Number.isFinite(_zoomAnchorMarketX) || !Number.isFinite(_zoomAnchorX)) return;
  const st=_zoomStepFor(z);
  const lx=_zoomLiveXFor(z);
  // Recalculate pan from the selected market coordinate at EVERY animation
  // frame. This keeps the selected historical candle fixed under the fingers
  // instead of making the whole candle stack slide left/right.
  const next=_zoomAnchorMarketX-(_zoomAnchorX-lx-(Number(liveDragOffsetX)||0))/st;
  panOffset=_clampPan(next);
}
function _endZoomAnchor(){
  _zoomAnchorActive=false;
  _zoomAnchorX=null;
  _zoomAnchorMarketX=null;
}
function setTargetZoom(z, focusX){
  const nz=Math.min(MAX_ZOOM,Math.max(MIN_ZOOM,z));
  // Refresh the anchor from the CURRENT pinch midpoint before every zoom step.
  // This means whichever historical candle is between the fingers stays there
  // even when the midpoint moves slightly during a real two-finger gesture.
  if(Number.isFinite(focusX)){
    _beginZoomAnchor(focusX);
  }
  targetZoom=nz;
  _applyZoomAnchor(targetZoom);
  if(zoomAnimId) return;
  const animate=()=>{
    const d=targetZoom-zoomLevel;
    if(Math.abs(d)<0.00025){
      zoomLevel=targetZoom;
      _applyZoomAnchor(zoomLevel);
      zoomAnimId=0;
      drawChart();
      return;
    }
    // Faster response in both directions, with zoom-out intentionally fastest.
    const zoomEase = d < 0 ? 0.72 : 0.62;
    zoomLevel += d*zoomEase;
    _applyZoomAnchor(zoomLevel);
    drawChart();
    zoomAnimId=requestAnimationFrame(animate);
  };
  zoomAnimId=requestAnimationFrame(animate);
}
function setTargetPriceScale(v, anchorY, anchorPrice){
  let requested=Math.max(MIN_PRICE_SCALE,Math.min(MAX_PRICE_SCALE,Number(v)||1));
  // Never allow the vertical scale to become so tight that the visible candle
  // range is pushed through the bottom/top of the chart. The reference keeps
  // a small breathing margin around the candle stack even at maximum scale.
  if(Number.isFinite(_lastPriceViewportBaseRange) && Number.isFinite(_lastPriceViewportRawRange) && _lastPriceViewportRawRange>0){
    const safeFraction=0.90;
    const safeMax=(_lastPriceViewportBaseRange*safeFraction)/_lastPriceViewportRawRange;
    requested=Math.min(requested,Math.max(MIN_PRICE_SCALE,Math.min(MAX_PRICE_SCALE,safeMax)));
  }
  targetPriceScale=requested;
  if(Number.isFinite(anchorY)) priceScaleAnchorY=Math.max(TIME_H+4,Math.min(chartH-TIME_H-4,anchorY));
  if(Number.isFinite(anchorPrice)) priceScaleAnchorPrice=anchorPrice;
  if(Number.isFinite(anchorY) && Number.isFinite(anchorPrice)) priceScaleAnchorActive=true;
  if(priceScaleAnimId)return;
  const step=()=>{
    const d=targetPriceScale-priceScale;
    if(Math.abs(d)<0.0005){priceScale=targetPriceScale;priceScaleAnimId=0;drawChart();return;}
    priceScale+=d*0.22;
    drawChart();
    priceScaleAnimId=requestAnimationFrame(step);
  };
  priceScaleAnimId=requestAnimationFrame(step);
}
function _priceAtYForScale(y){
  if(!chartH || !chartW || !live) return null;
  const plotH=Math.max(1,chartH-TIME_H);
  // Use the exact range that is currently on screen. This makes grabbing a
  // round-number label behave like a real price axis: that price stays under
  // the finger while the scale changes.
  if(Number.isFinite(_lastPriceViewportMin) && Number.isFinite(_lastPriceViewportMax) && _lastPriceViewportMax>_lastPriceViewportMin){
    const q=1-((y-TIME_H)/plotH);
    return _lastPriceViewportMin + q*(_lastPriceViewportMax-_lastPriceViewportMin);
  }
  return null;
}

// Dense broker-style candle spacing: zooming enlarges the whole candle slot,
// but the gap between neighboring candles stays small instead of exploding.
function getCandleStep(){
  const z=Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Number(zoomLevel)||1));
  // Continuous spacing is important: fractional zoom values prevent the
  // candle positions from "jumping" one pixel at a time during animation.
  return Math.min(65.05, Math.max(5, 4 + 11*z));
}
function getCandleW(){
  const step=getCandleStep();
  // Keep the body slightly inside its slot while allowing it to grow smoothly.
  return Math.max(3, Math.min(88, step-1));
}

// ── MARKET ENGINE ──

function stableMarketSeed(symbol){
  const str=String(symbol||'MARKET');
  let h=2166136261>>>0;
  for(let i=0;i<str.length;i++){
    h^=str.charCodeAt(i);
    h=Math.imul(h,16777619);
  }
  return (h>>>0)||1;
}

class MarketEngine {
  constructor(base, seed) {
    this.p = base;
    this.rng = (seed == null ? ((Date.now() ^ Math.floor(this._R()*0xffffffff)) >>> 0) : (Number(seed) >>> 0)) || 1;
    this.dp = base>=10000?2:base>=1000?2:base>=100?3:base>=10?4:base>=1?5:6;
    if(base >= 10000) this.baseVol = 0.0018;
    else if(base >= 1000) this.baseVol = 0.0015;
    else if(base >= 100) this.baseVol = 0.0012;
    else if(base >= 10) this.baseVol = 0.0010;
    else this.baseVol = 0.0008;
    this.h = this.baseVol * this.baseVol;
    this.omega = this.h * 0.04;
    this.alpha = 0.10;
    this.beta = 0.88;
    this.lastRet = 0;
    this.trendFast = 0; this.tftT = 0;
    this.trendSlow = 0; this.tstT = 0;
    this.regime = 0; this.regimeT = 0;
    this.mean = base; this.meanT = 0;
    this.mom1 = 0; this.mom5 = 0;
    // Dynamic support/resistance bands. Price is gently attracted to the
    // middle of the range and pushed away when it gets too close to either edge.
    this.srCenter = base;
    this.srSupport = base * (1 - this.baseVol * 18);
    this.srResistance = base * (1 + this.baseVol * 18);
    this.srWidth = Math.max(base * this.baseVol * 18, base * 0.00025);
  }
  _R() {
    var x = (this.rng + 0x6D2B79F5) >>> 0;
    this.rng = x;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  }
  _N() {
    var u = Math.max(1e-15, this._R());
    var v = this._R();
    var z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    return Math.max(-4.5, Math.min(4.5, z));
  }
  tick() {
    this.h = this.omega + this.alpha * this.lastRet * this.lastRet + this.beta * this.h;
    var maxH = Math.pow(this.baseVol * 6, 2);
    this.h = Math.max(1e-12, Math.min(this.h, maxH));
    var sig = Math.sqrt(this.h);
    // Most markets stay range-bound. A small selected group occasionally enters
    // a gentle UP/DOWN trend for a short period, then returns to ranging.
    var assetName = String((typeof S!=='undefined' && S.asset && S.asset.name) || '');
    var trendMarket = /Bitcoin|Ethereum|Gold|EUR\/USD|GBP\/JPY/.test(assetName);
    if(--this.regimeT <= 0){
      var r = this._R();
      if(trendMarket && r < 0.16){
        // 8% UP + 8% DOWN on selected markets only.
        this.regime = r < 0.08 ? 3 : 4;
        this.regimeT = 35 + Math.floor(this._R() * 90);
        this.trendDir = this.regime===3 ? 1 : -1;
      } else if(r < 0.08){
        this.regime = 2; this.regimeT = 4 + Math.floor(this._R() * 10);
      } else {
        this.regime = 0; this.regimeT = 30 + Math.floor(this._R() * 80);
      }
    }
    var vMul = 0.58; // Default remains controlled and ranging
    if(--this.tftT <= 0){ this.trendFast = (this._R()-0.5)*sig*0.9*vMul; this.tftT = 3+Math.floor(this._R()*8); }
    if(--this.tstT <= 0){ this.trendSlow = (this._R()-0.5)*sig*0.30; this.tstT = 14+Math.floor(this._R()*55); }
    // Selected trend markets get a visible but controlled directional bias.
    var trendBias = (trendMarket && (this.regime===3 || this.regime===4))
      ? this.trendDir * sig * 1.55 : 0;
    if(--this.meanT <= 0){ this.meanT = 100+Math.floor(this._R()*200); this.mean = this.mean*0.997 + this.p*0.003; }
    var mr = Math.log(Math.max(1e-10,this.mean)/Math.max(1e-10,this.p))*0.004;
    var noise = this._N() * sig * vMul;
    var jump = this._R() < 0.0008 ? this._N() * sig * 0.8 * vMul : 0;
    var srRange = Math.max(this.srResistance-this.srSupport, this.p*this.baseVol*10);
    var srPos = (this.p-this.srSupport)/srRange;
    var srForce = 0;
    // Strong range-bound behavior: support pushes price upward,
    // resistance pushes it downward, with a mild pull toward the midpoint.
    if(srPos > 0.68) srForce -= sig * Math.pow((srPos-0.68)/0.32, 1.15) * 5.2;
    else if(srPos < 0.32) srForce += sig * Math.pow((0.32-srPos)/0.32, 1.15) * 5.2;
    else srForce += (0.50-srPos) * sig * 0.75;
    var ret = this.trendFast*0.03 + this.trendSlow*0.01 + noise*0.28 + mr*0.08 + jump*0.005 + srForce*0.72 + trendBias*0.42;
    // During a trend, widen the active range slightly so the directional move
    // can develop without turning every market into a trend market.
    if(trendMarket && (this.regime===3 || this.regime===4)) ret += trendBias*0.16;
    ret = Math.max(-this.baseVol*0.55, Math.min(this.baseVol*0.55, ret));
    this.mom1 = 0.72*this.mom1 + 0.28*ret;
    this.mom5 = 0.90*this.mom5 + 0.10*ret;
    var final = (ret*0.52 + this.mom1*0.28 + this.mom5*0.15 + mr*0.05) * 0.78;
    this.lastRet = final;
    this.p = this.p * Math.exp(final);
    // Slowly trail the market so S/R behaves like real swing levels rather than fixed lines.
    this.srCenter = this.srCenter * 0.999 + this.p * 0.001;
    this.srWidth = Math.max(this.srWidth * 0.9997 + Math.abs(this.p*this.baseVol)*0.0003, this.p*this.baseVol*14);
    this.srSupport = this.srCenter - this.srWidth;
    this.srResistance = this.srCenter + this.srWidth;
    if(!isFinite(this.p) || this.p <= 0) this.p = this.mean;
    return this.p;
  }
  candle(t, n) {
    n = n || Math.max(5, Math.floor((TF_SECS[S.tf]||60) / 0.25));
    var o = this.p, h = o, l = o;
    for(var i=0; i<n; i++){ var px = this.tick(); if(px > h) h = px; if(px < l) l = px; }
    var c = this.p;
    h = Math.max(h, o, c); l = Math.min(l, o, c);
    var body = Math.abs(c-o);
    // Keep candles visually substantial: allow a natural wick while preventing
    // extreme spikes. The chart renderer uses a wider candle step so bodies
    // do not collapse into tiny, crowded candles.
    var maxWick = Math.max(o * this.baseVol * 1.10, body * 1.65, Math.abs(o)*0.000018);
    h = Math.min(h, Math.max(o,c) + maxWick);
    l = Math.max(l, Math.min(o,c) - maxWick);
    // Avoid tiny near-flat bodies; keep a clear bullish/bearish candle body.
    var minBody = Math.max(o * this.baseVol * 0.16, Math.abs(o)*0.000010);
    if(body < minBody){
      var dir = this.lastRet >= 0 ? 1 : -1;
      c = o + dir * minBody;
      c = Math.max(l, Math.min(h, c));
      body = Math.abs(c-o);
      h = Math.min(h, Math.max(o,c) + Math.max(body*1.05, o*this.baseVol*0.60));
      l = Math.max(l, Math.min(o,c) - Math.max(body*1.05, o*this.baseVol*0.60));
    }
    var move = Math.abs(c-o)/o;
    var vol = Math.floor((600 + move*400000) * (0.7 + this._R()*0.6));
    return { t, o: +o.toFixed(this.dp), h: +h.toFixed(this.dp), l: +l.toFixed(this.dp), c: +c.toFixed(this.dp), vol };
  }
}

const BASE_PRICES={
  'Bitcoin (OTC)':95000,'Ethereum (OTC)':3400,'Litecoin (OTC)':92,
  'Dogecoin':0.195,'Binance Coin (OTC)':630,'Ripple (OTC)':2.28,
  'UKBrent (OTC)':76.4,'USCrude (OTC)':72.8,'Gold':3050,'Silver':34.2,
  'EUR/USD':1.0812,'GBP/USD':1.2698,'USD/JPY':151.8,'AUD/JPY':98.6,
  'NZD/JPY (OTC)':91.4,'EUR/NZD (OTC)':1.7320,'NZD/USD (OTC)':0.5710,
  'Cosmos (OTC)':1.1097,'EUR/GBP (OTC)':0.8521,'USD/CAD':1.3645,
  'AUD/USD':0.6498,'GBP/JPY':192.4,'USD/CHF':0.8942,
  'FACEBOOK INC (OTC)':612,'Microsoft (OTC)':415,'Intel (OTC)':24.8,
  'Amazon (OTC)':215,'Axie Infinity (OTC)':6.4,'Bitcoin Cash (OTC)':468,
  'DEFAULT':1.1097
};
function _chartSeed(){
  var key=String(S.asset&&S.asset.name||'DEFAULT')+'|'+String(S.tf||'1m');
  var h=2166136261;
  for(var i=0;i<key.length;i++){ h^=key.charCodeAt(i); h=Math.imul(h,16777619); }
  return (h>>>0)||1;
}
function getBasePrice(){
  var n=S.asset.name, base=BASE_PRICES[n]||BASE_PRICES['DEFAULT'];
  for(var k of Object.keys(BASE_PRICES)){ if(n.includes(k.split(' ')[0])){ base=BASE_PRICES[k]; break; } }
  var x=(_chartSeed()%10001)/10000-0.5;
  return base*(1+x*0.0008);
}

let eng = new MarketEngine(1.1097);
let candles = [];
let live = null;
let openTradeMarkers = [];
// Stable market key: trade markers must only be shown on the exact market where the trade was opened.
function _marketKey(asset){
  return String((asset && asset.name) || asset || '').trim().toLowerCase().replace(/\s+/g,' ');
}
/* ═══════════════════════════════════════════════════════════════════
   SHARED MARKET CLOCK / CANDLE STREAM
   One deterministic market stream is shared by every browser/user.
   Firebase stores the authoritative snapshot; localStorage is only a
   fast visual cache and is never the source of truth for the market.
   ═══════════════════════════════════════════════════════════════════ */
var _sharedMarket = { enabled:false, path:'', clientId:'', leader:false, timer:null, off:null, ready:false, lastPublish:0, lastAppliedAt:0, waiting:false, lastRemoteUpdatedAt:0, generation:0, localRevision:0, remoteRevision:0, streamEpoch:0, localSavedAt:0 };
(function(){
  try{
    var k='dolby_shared_market_client_id';
    _sharedMarket.clientId=localStorage.getItem(k)||('c_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,10));
    localStorage.setItem(k,_sharedMarket.clientId);
  }catch(e){ _sharedMarket.clientId='c_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2); }
})();
function _chartStateKey(){
  var a=String(S.asset&&S.asset.name||'DEFAULT').replace(/[^a-z0-9]+/gi,'_');
  return 'dolby_chart_shared_cache_v7_'+a+'_'+String(S.tf||'1m');
}
function _sharedMarketKey(){
  var a=String(S.asset&&S.asset.name||'DEFAULT').replace(/[^a-z0-9]+/gi,'_').toLowerCase();
  var tf=String(S.tf||'1m').replace(/[^a-z0-9]+/gi,'_').toLowerCase();
  return a+'_'+tf;
}
function _sharedMarketPath(){ return 'qx_market_stream_v5/'+_sharedMarketKey(); }
function _cloneChartPayload(){
  return {version:34,marketKey:_chartIdentity(),savedAt:Date.now(),candleSec:Number(TF_SECS[S.tf]||60),
    candles:candles.slice(-1200).map(function(c){return Object.assign({},c)}),
    live:Object.assign({},live),eng:JSON.parse(JSON.stringify(eng)),panOffset:Number(panOffset)||0,
    zoomLevel:Number(zoomLevel)||1.70};
}
function _saveChartState(){
  try{ if(!live||!eng)return; var p=_cloneChartPayload(); p.localRevision=Number(_sharedMarket.localRevision||0); p.streamRevision=Number(_sharedMarket.localRevision||0); p.streamEpoch=Number(_sharedMarket.streamEpoch||0); _sharedMarket.localSavedAt=Number(p.savedAt||Date.now()); localStorage.setItem(_chartStateKey(),JSON.stringify(p)); }catch(e){}
}
function _isValidCandle(c){
  if(!c || !Number.isFinite(Number(c.t))) return false;
  var o=Number(c.o),h=Number(c.h),l=Number(c.l),cl=Number(c.c);
  return [o,h,l,cl].every(Number.isFinite) && h>=Math.max(o,cl) && l<=Math.min(o,cl) && h>=l;
}
function _sanitizeChartCandles(arr){
  if(!Array.isArray(arr)) return [];
  return arr.filter(_isValidCandle).slice(-1200).map(function(c){return Object.assign({},c)});
}
function _chartIdentity(){ return _marketKey(S.asset)+'|'+String(S.tf||'1m'); }
function _chartStateMatchesCurrentMarket(st){
  try{
    if(!st || String(st.marketKey||'')!==_chartIdentity()) return false;
    if(!st.live || !_isValidCandle(st.live)) return false;
    var base=getBasePrice(), px=Number(st.live.c);
    return Number.isFinite(base)&&Number.isFinite(px)&&base>0&&px>0&&Math.abs(px-base)/base<=0.35;
  }catch(e){ return false; }
}
function _safePanOffset(v){
  var n=Number(v);
  if(!Number.isFinite(n) || n<0) return 0;
  // Use the EXACT same continuous candle step as the renderer. The old clamp
  // used a different 16*z formula, so the drag limit and the actual candle
  // positions disagreed; near the edge that caused candles to jump/pop out.
  var step=getCandleStep();
  var maxVis=Math.max(5,Math.floor(Math.max(1,chartW-PRICE_W)/step));
  var maxPan=Math.max(0,candles.length-maxVis);
  return Math.max(0,Math.min(maxPan,n));
}
function _restoreLocalChartState(){
  try{
    var st=JSON.parse(localStorage.getItem(_chartStateKey())||'null');
    if(!st||!_chartStateMatchesCurrentMarket(st)||!st.eng||!Array.isArray(st.candles))return false;
    var sec=Number(TF_SECS[S.tf]||60), now=Math.floor(Date.now()/1000), saved=Number(st.savedAt||0);
    if(saved>100000000000)saved=Math.floor(saved/1000); if(!saved)saved=Date.now()/1000;
    _sharedMarket.remoteRevision=Number(st.streamRevision||0); _sharedMarket.streamEpoch=Number(st.streamEpoch||0);
    candles=_sanitizeChartCandles(st.candles);
    if(candles.length<5 || !_isValidCandle(st.live)) return false;
    eng=Object.assign(new MarketEngine(Number(st.live.c)||getBasePrice(),st.eng.rng||_chartSeed()),st.eng);
    live=Object.assign({},st.live); panOffset=Number(st.panOffset)||0;
    panOffset=_safePanOffset(panOffset);
    zoomLevel=Math.max(MIN_ZOOM,Math.min(MAX_ZOOM,Number(st.zoomLevel)||1.70)); targetZoom=zoomLevel;
    _sharedMarket.localRevision=Number(st.streamRevision||st.localRevision||0); _sharedMarket.localSavedAt=Number(st.savedAt||Date.now());
    var elapsed=Math.max(0,(Date.now()-saved*1000));
    var ticks=Math.min(180000,Math.floor(elapsed/200));
    for(var j=0;j<ticks;j++){
      var px=eng.tick(); live.h=Math.max(live.h,px); live.l=Math.min(live.l,px); live.c=px;
      live.vol=(live.vol||0)+Math.floor(100+eng._R()*400);
    }
    now=Math.floor(Date.now()/1000);
    while(now>=Number(live.t)+sec){
      candles.push(Object.assign({},live)); if(candles.length>1200)candles.shift();
      var cp=Number(live.c)||Number(eng.p)||getBasePrice();
      live={t:Number(live.t)+sec,o:cp,h:cp,l:cp,c:cp,vol:0}; eng.p=cp;
    }
    eng.p=Number(live.c)||eng.p; S.price=eng.p; _saveChartState(); return true;
  }catch(e){return false;}
}
function _applySharedSnapshot(st){
  try{
    if(!st||!_chartStateMatchesCurrentMarket(st)||!st.eng||!Array.isArray(st.candles))return false;
    var incomingRev=Number(st.streamRevision||0);
    _sharedMarket.remoteRevision=Math.max(Number(_sharedMarket.remoteRevision||0),incomingRev);
    _sharedMarket.localRevision=Math.max(Number(_sharedMarket.localRevision||0),incomingRev);
    _sharedMarket.streamEpoch=Number(st.streamEpoch||st.createdAt||_sharedMarket.streamEpoch||0);
    candles=_sanitizeChartCandles(st.candles);
    if(candles.length<5 || !_isValidCandle(st.live))return false;
    eng=Object.assign(new MarketEngine(Number(st.live.c)||getBasePrice(),st.eng.rng||_chartSeed()),st.eng);
    live=Object.assign({},st.live);
    if(Number.isFinite(st.panOffset))panOffset=Number(st.panOffset);
    panOffset=_safePanOffset(panOffset);
    if(Number.isFinite(st.zoomLevel)){zoomLevel=Math.max(MIN_ZOOM,Math.min(MAX_ZOOM,Number(st.zoomLevel)));targetZoom=zoomLevel;}
    _sharedAdvanceFrom(Number(st.updatedAt||st.savedAt||Date.now()));
    _sharedMarket.lastAppliedAt=Date.now();
    _sharedMarket.waiting=false;
    _saveChartState(); return true;
  }catch(e){ console.warn('[shared chart apply]',e); return false; }
}
function _sharedSnapshot(){
  var p=_cloneChartPayload(); p.updatedAt=Date.now(); p.leaderId=_sharedMarket.clientId;
  p.streamRevision=Number(_sharedMarket.localRevision||0);
  p.streamEpoch=Number(_sharedMarket.streamEpoch||0);
  return p;
}
function _sharedStop(){
  if(_sharedMarket.timer){clearInterval(_sharedMarket.timer);_sharedMarket.timer=null;}
  if(_sharedMarket.off&&fbDb&&_sharedMarket.path){try{fbDb.ref(_sharedMarket.path).off('value',_sharedMarket.off);}catch(e){}}
  _sharedMarket.off=null; _sharedMarket.leader=false; _sharedMarket.ready=false; _sharedMarket.waiting=false; _sharedMarket.lastRemoteUpdatedAt=0; _sharedMarket.localRevision=0; _sharedMarket.remoteRevision=0; _sharedMarket.streamEpoch=0; _sharedMarket.localSavedAt=0; _sharedMarket.lastAppliedAt=0; _sharedMarket.generation++;
}
function _sharedTickAndMaybePublish(){
  if(!live||!eng)return;
  if(_sharedMarket.enabled && !_sharedMarket.leader)return;
  // Keep the normal chart simulation exactly as before, but make volume deterministic.
  var now=Math.floor(Date.now()/1000), sec=Number(TF_SECS[S.tf]||60);
  // Catch up every expired candle. This makes the stream lossless after a
  // background tab, slow device, or temporary timer pause.
  while(now>=Number(live.t)+sec){
    live.h=Math.max(live.h,live.o,live.c); live.l=Math.min(live.l,live.o,live.c);
    candles.push(Object.assign({},live)); if(candles.length>1200)candles.shift();
    var cp=Number(live.c)||eng.p||getBasePrice(); live={t:Number(live.t)+sec,o:cp,h:cp,l:cp,c:cp,vol:0}; eng.p=cp;
  }
  var p=eng.tick(); live.c=p; live.h=Math.max(live.h,p); live.l=Math.min(live.l,p);
  live.vol=(live.vol||0)+Math.floor(100+eng._R()*400); S.price=p;
  if(_sharedMarket.enabled && _sharedMarket.leader) _sharedMarket.localRevision=Number(_sharedMarket.localRevision||0)+1;
}
function _sharedAdvanceFrom(stampMs){
  if(!live||!eng)return;
  var at=Number(stampMs)||Date.now(); if(at<100000000000)at*=1000;
  var nowMs=Date.now(), elapsed=Math.max(0,nowMs-at);
  var ticks=Math.min(180000,Math.floor(elapsed/200));
  var sec=Number(TF_SECS[S.tf]||60);
  for(var k=0;k<ticks;k++){
    var virtualMs=at+(k+1)*200;
    if(virtualMs >= (Number(live.t)+sec)*1000){
      live.h=Math.max(live.h,live.o,live.c); live.l=Math.min(live.l,live.o,live.c);
      candles.push(Object.assign({},live)); if(candles.length>1200)candles.shift();
      var cp=Number(live.c)||Number(eng.p)||getBasePrice();
      live={t:Number(live.t)+sec,o:cp,h:cp,l:cp,c:cp,vol:0}; eng.p=cp;
    }
    var px=eng.tick(); live.c=px; live.h=Math.max(live.h,px); live.l=Math.min(live.l,px);
    live.vol=(live.vol||0)+Math.floor(100+eng._R()*400);
  }
  // Never leave the live candle behind the real wall-clock candle boundary.
  var nowSec=Math.floor(nowMs/1000);
  while(nowSec >= Number(live.t)+sec){
    live.h=Math.max(live.h,live.o,live.c); live.l=Math.min(live.l,live.o,live.c);
    candles.push(Object.assign({},live)); if(candles.length>1200)candles.shift();
    var cp2=Number(live.c)||Number(eng.p)||getBasePrice();
    live={t:Number(live.t)+sec,o:cp2,h:cp2,l:cp2,c:cp2,vol:0}; eng.p=cp2;
  }
  eng.p=Number(live.c)||eng.p; S.price=eng.p;
}
function _sharedBecomeLeader(){
  if(!fbDb||!_sharedMarket.path)return;
  var ref=fbDb.ref(_sharedMarket.path), me=_sharedMarket.clientId, now=Date.now();
  ref.transaction(function(cur){
    if(!cur){
      var fresh=_sharedSnapshot();
      fresh.leaderId=me; fresh.leaseUntil=now+6000; fresh.createdAt=now;
      fresh.streamVersion=5; fresh.streamRevision=Number(fresh.streamRevision||0)||1;
      fresh.streamEpoch=now;
      return fresh;
    }
    var stale=Number(cur.leaseUntil||0)<now;
    if(cur.leaderId===me || stale){
      cur.leaderId=me; cur.leaseUntil=now+6000; cur.streamVersion=5;
      if(!Number(cur.streamEpoch))cur.streamEpoch=Number(cur.createdAt||now);
      if(!Number(cur.streamRevision))cur.streamRevision=1;
      return cur;
    }
    return;
  },function(err,committed,snap){
    if(err||!snap||!snap.exists())return;
    var v=snap.val()||{};
    if(v.leaderId!==me)return;
    _sharedMarket.leader=true;
    _sharedMarket.ready=true;
    _sharedMarket.waiting=false;
    _sharedMarket.streamEpoch=Number(v.streamEpoch||v.createdAt||Date.now());
    _sharedMarket.remoteRevision=Number(v.streamRevision||1);
    _sharedMarket.localRevision=Math.max(Number(_sharedMarket.localRevision||0),Number(v.streamRevision||1));
    _applySharedSnapshot(v);
    try{
      // IMPORTANT: never register onDisconnect().set(v) here. That would write
      // this leader's OLD snapshot back into Firebase when the page refreshes
      // or the connection closes, rolling the whole market backwards.
      // Leader expiry is handled by leaseUntil, so the last committed snapshot
      // remains authoritative during a disconnect.
      ref.onDisconnect().cancel();
    }catch(e){}
    if(!_sharedMarket.timer){
      _sharedMarket.timer=setInterval(function(){
        if(!_sharedMarket.leader)return;
        _sharedTickAndMaybePublish();
        var nowMs=Date.now();
        if(nowMs-_sharedMarket.lastPublish>=500){
          var payload=_sharedSnapshot();
          payload.leaderId=me; payload.leaseUntil=nowMs+6000; payload.streamVersion=5;
          payload.streamEpoch=_sharedMarket.streamEpoch||Number(v.streamEpoch||v.createdAt||nowMs);
          var nextRev=Number(_sharedMarket.localRevision||0);
          ref.transaction(function(cur){
            if(!cur || cur.leaderId!==me)return;
            var serverRev=Number(cur.streamRevision||0);
            // Never move the stream backwards. A reconnecting/stale browser
            // can only publish when its revision is at least the server's.
            if(serverRev>nextRev)return;
            payload.streamRevision=nextRev;
            payload.leaseUntil=Date.now()+6000;
            return payload;
          },function(e,c,sn){
            if(!c){
              // A newer leader/server revision exists; stop this clock rather
              // than overwriting the authoritative market with old candles.
              if(sn&&sn.exists()){
                var cur=sn.val()||{};
                _sharedMarket.leader=false;
                _sharedMarket.remoteRevision=Number(cur.streamRevision||0);
                _applySharedSnapshot(cur);
              }
              if(_sharedMarket.timer){clearInterval(_sharedMarket.timer);_sharedMarket.timer=null;}
            } else if(sn&&sn.exists()){
              var sv=sn.val()||{};
              _sharedMarket.remoteRevision=Number(sv.streamRevision||nextRev);
              _sharedMarket.lastRemoteUpdatedAt=Number(sv.updatedAt||payload.updatedAt||0);
            }
          });
          _sharedMarket.lastPublish=nowMs;
        }
        // IMPORTANT: this Firebase publish timer only publishes market state.
        // Trade expiry, balance settlement, active-trade UI and chart painting
        // are owned by the single dedicated market clock below. Keeping those
        // operations out of this network timer prevents duplicate work and
        // removes the candle/timer hitch that occurred during rapid entries.
      },200);
    }
    _sharedMarket.lastPublish=Date.now();
    _sharedMarket.lastRemoteUpdatedAt=Number(v.updatedAt||0);
    _saveChartState();
  },false);
}
function _sharedStart(){
  if(!fbDb||!fbEnabled) return false;
  _sharedStop();
  _sharedMarket.enabled=true;
  _sharedMarket.path=_sharedMarketPath();
  _sharedMarket.waiting=true;
  var ref=fbDb.ref(_sharedMarket.path), me=_sharedMarket.clientId, gen=_sharedMarket.generation;

  _sharedMarket.off=function(snap){
    if(gen!==_sharedMarket.generation || !_sharedMarket.enabled) return;
    var v=snap.val();
    if(!v || !v.live || !v.eng || !Array.isArray(v.candles)) return;
    var ts=Number(v.updatedAt||v.savedAt||0), rev=Number(v.streamRevision||0);
    if(rev && rev < Number(_sharedMarket.remoteRevision||0)) return;
    if(!rev && ts && ts < Number(_sharedMarket.lastRemoteUpdatedAt||0)) return;
    // A browser can save its exact current snapshot a few hundred ms before
    // Firebase receives the leader's next commit. Never let an older remote
    // snapshot roll that browser backwards during refresh/reconnect.
    var localSaved=Number(_sharedMarket.localSavedAt||0), localRev=Number(_sharedMarket.localRevision||0);
    var remoteEpoch=Number(v.streamEpoch||v.createdAt||0), localEpoch=Number(_sharedMarket.streamEpoch||0);
    if(localSaved && ts && remoteEpoch && localEpoch && remoteEpoch===localEpoch){
      if(rev && localRev && rev < localRev) return;
      if(rev && localRev && rev===localRev && ts+1200 < localSaved) return;
      if(!rev && ts+1200 < localSaved) return;
    }
    _sharedMarket.remoteRevision=Math.max(Number(_sharedMarket.remoteRevision||0),rev);
    _sharedMarket.lastRemoteUpdatedAt=Math.max(Number(_sharedMarket.lastRemoteUpdatedAt||0),ts);
    if(v.leaderId!==me){
      _sharedMarket.leader=false;
      _applySharedSnapshot(v);
    }
    _sharedMarket.ready=true;
    _sharedMarket.waiting=false;
  };
  ref.on('value',_sharedMarket.off);

  ref.once('value').then(function(snap){
    if(gen!==_sharedMarket.generation || !_sharedMarket.enabled) return;
    var v=snap.val();
    if(v && v.live && v.eng && Array.isArray(v.candles)){
      _sharedMarket.remoteRevision=Number(v.streamRevision||0);
      _sharedMarket.streamEpoch=Number(v.streamEpoch||v.createdAt||0);
      _sharedMarket.lastRemoteUpdatedAt=Number(v.updatedAt||v.savedAt||0);
      // The server snapshot is authoritative. Never rebuild it from the page's
      // original history and never let localStorage overwrite it.
      _applySharedSnapshot(v);
      _sharedMarket.ready=true;
      _sharedMarket.waiting=false;
      var lease=Number(v.leaseUntil||0);
      if(v.leaderId===me || lease < Date.now()) _sharedBecomeLeader();
      else setTimeout(function(){
        if(gen!==_sharedMarket.generation || !_sharedMarket.enabled || _sharedMarket.leader)return;
        ref.once('value').then(function(ss){
          if(gen!==_sharedMarket.generation || !_sharedMarket.enabled)return;
          var q=ss.val()||{};
          if(Number(q.leaseUntil||0)<Date.now())_sharedBecomeLeader();
        }).catch(function(){});
      },6500);
    }else{
      // Only an actually empty Firebase path may create a new stream. This is
      // an atomic transaction, so two users can never create two independent
      // starting candles for the same market/timeframe.
      _sharedBecomeLeader();
    }
  }).catch(function(e){
    console.warn('[shared market] Firebase read failed:',e&&e.message?e.message:e);
    if(gen!==_sharedMarket.generation)return;
    // Firebase is unavailable: preserve the exact local state, but DO NOT
    // create a new candle/history. It will reconcile when Firebase reconnects.
    _sharedMarket.enabled=false;
    _sharedMarket.waiting=false;
    if(!_restoreLocalChartState()) buildHistory();
    drawChart();
  });
  return true;
}
function buildHistory(){
  // Never manufacture a fresh market when Firebase is configured. Restore the
  // exact last snapshot only as an immediate visual placeholder; _sharedStart()
  // will replace it with the authoritative shared stream as soon as Firebase
  // responds. A new stream is created only by the atomic Firebase transaction.
  var hadLocal = false;
  try{ hadLocal = _restoreLocalChartState(); }catch(e){ hadLocal = false; }
  if(hadLocal){ _sharedMarket.waiting=!!fbEnabled; return; }
  _sharedMarket.waiting=!!fbEnabled;
  zoomLevel=1.70; targetZoom=1.70; panOffset=0; priceScale=1; targetPriceScale=1; priceScaleAnchorPrice=null; priceScaleAnchorY=null;
  var base=getBasePrice(); eng=new MarketEngine(base,_chartSeed()); candles=[];
  var sec=TF_SECS[S.tf]||60, now=Math.floor(Date.now()/1000), candleStart=Math.floor(now/sec)*sec;
  var tickMap={'5s':8,'10s':12,'15s':16,'30s':22,'1m':40,'2m':50,'3m':55,'5m':60,'10m':65,'15m':70,'30m':80,'1h':90,'4h':100,'1d':120};
  var tpc=tickMap[S.tf]||40, historyLen=Math.min(1200,Math.max(850,Math.floor(1100*(1+(zoomLevel-1)*0.18))));
  for(let i=historyLen;i>=1;i--)candles.push(eng.candle(candleStart-i*sec,tpc));
  live={t:candleStart,o:eng.p,h:eng.p,l:eng.p,c:eng.p,vol:0}; S.price=eng.p; if(!fbEnabled)_saveChartState();
}

(function(){
  // Replaces the previous client-clock/rollback-prone market synchronizer.
  // The Firebase record is the durable authority; localStorage is only a
  // temporary startup cache. Snapshots are monotonic and written every 200ms.
  var oldStart = _sharedStart;
  try{ if(typeof _sharedStop==='function') _sharedStop(); }catch(e){}

  _sharedMarket = {enabled:false,path:'',clientId:_sharedMarket.clientId||'',leader:false,timer:null,off:null,ready:false,lastPublish:0,lastAppliedAt:0,waiting:false,lastRemoteUpdatedAt:0,generation:0,localRevision:0,remoteRevision:0,streamEpoch:0,localSavedAt:0,lastStateAt:0};
  if(!_sharedMarket.clientId){
    try{_sharedMarket.clientId=localStorage.getItem('dolby_shared_market_client_id')||('c_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2));localStorage.setItem('dolby_shared_market_client_id',_sharedMarket.clientId);}catch(e){_sharedMarket.clientId='c_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2);}
  }
  function path(){
    var a=String(S.asset&&S.asset.name||'DEFAULT').replace(/[^a-z0-9]+/gi,'_').toLowerCase();
    var tf=String(S.tf||'1m').replace(/[^a-z0-9]+/gi,'_').toLowerCase();
    return 'qx_market_stream_v7/'+a+'_'+tf;
  }
  function payload(){
    var now=Date.now();
    return {version:41,streamVersion:7,marketKey:_chartIdentity(),updatedAt:now,stateAt:now,savedAt:now,
      streamEpoch:Number(_sharedMarket.streamEpoch||0),streamRevision:Number(_sharedMarket.localRevision||0),
      leaderId:_sharedMarket.clientId,leaseUntil:now+5000,candleSec:Number(TF_SECS[S.tf]||60),
      candles:(candles||[]).slice(-1200).map(function(c){return Object.assign({},c)}),
      live:live?Object.assign({},live):null,eng:eng?JSON.parse(JSON.stringify(eng)):null,
      panOffset:Number(panOffset)||0,zoomLevel:Number(zoomLevel)||1.70};
  }
  function localSave(){
    try{
      if(!live||!eng)return;
      var p=payload(); p.localRevision=Number(_sharedMarket.localRevision||0); p.streamRevision=Number(_sharedMarket.localRevision||0);
      localStorage.setItem(_chartStateKey(),JSON.stringify(p));
      _sharedMarket.localSavedAt=Number(p.stateAt||p.savedAt||Date.now());
      _sharedMarket.lastStateAt=_sharedMarket.localSavedAt;
    }catch(e){}
  }
  _saveChartState=localSave;

  function apply(st, allowEqual){
    if(!st||!_chartStateMatchesCurrentMarket(st)||!st.eng||!Array.isArray(st.candles))return false;
    st.candles=_sanitizeChartCandles(st.candles);
    if(st.candles.length<5)return false;
    var rev=Number(st.streamRevision||0), ts=Number(st.stateAt||st.updatedAt||st.savedAt||0);
    var epoch=Number(st.streamEpoch||st.createdAt||0);
    var curRev=Number(_sharedMarket.remoteRevision||0), curTs=Number(_sharedMarket.lastRemoteUpdatedAt||0), localTs=Number(_sharedMarket.localSavedAt||0), localEpoch=Number(_sharedMarket.streamEpoch||0);
    if(epoch && localEpoch && epoch!==localEpoch) {
      // A genuinely new stream epoch supersedes an old local cache.
    } else {
      if(rev && curRev && rev<curRev)return false;
      if(ts && curTs && ts<curTs)return false;
      // Critical: never roll a refreshed page back to an older Firebase snapshot.
      if(localTs && ts && ts<localTs && !allowEqual)return false;
    }
    candles=st.candles.slice(-1200).map(function(c){return Object.assign({},c)});
    eng=Object.assign(new MarketEngine(Number(st.live.c)||getBasePrice(),st.eng.rng||_chartSeed()),st.eng);
    live=Object.assign({},st.live);
    if(Number.isFinite(st.panOffset))panOffset=Number(st.panOffset);
    if(Number.isFinite(st.zoomLevel)){zoomLevel=Math.max(MIN_ZOOM,Math.min(MAX_ZOOM,Number(st.zoomLevel)));targetZoom=zoomLevel;}
    _sharedMarket.remoteRevision=Math.max(curRev,rev);
    _sharedMarket.localRevision=Math.max(Number(_sharedMarket.localRevision||0),rev);
    _sharedMarket.streamEpoch=epoch||_sharedMarket.streamEpoch||Date.now();
    _sharedMarket.lastRemoteUpdatedAt=Math.max(curTs,ts);
    _sharedMarket.lastAppliedAt=Date.now();
    _sharedMarket.lastStateAt=ts||Date.now();
    S.price=Number(live.c)||eng.p; eng.p=S.price;
    _sharedMarket.waiting=false;
    localSave();
    return true;
  }
  _applySharedSnapshot=apply;
  _sharedSnapshot=payload;

  _sharedStop=function(){
    if(_sharedMarket.timer){clearInterval(_sharedMarket.timer);_sharedMarket.timer=null;}
    if(_sharedMarket.off&&fbDb&&_sharedMarket.path){try{fbDb.ref(_sharedMarket.path).off('value',_sharedMarket.off);}catch(e){}}
    _sharedMarket.off=null; _sharedMarket.leader=false; _sharedMarket.ready=false; _sharedMarket.waiting=false;
    _sharedMarket.generation++; _sharedMarket.lastPublish=0; _sharedMarket.lastAppliedAt=0; _sharedMarket.lastRemoteUpdatedAt=0;
    _sharedMarket.localRevision=0; _sharedMarket.remoteRevision=0; _sharedMarket.streamEpoch=0; _sharedMarket.localSavedAt=0; _sharedMarket.lastStateAt=0;
  };

  function tick(){
    if(!live||!eng)return;
    var now=Math.floor(Date.now()/1000), sec=Number(TF_SECS[S.tf]||60);
    while(now>=Number(live.t)+sec){
      live.h=Math.max(live.h,live.o,live.c); live.l=Math.min(live.l,live.o,live.c);
      candles.push(Object.assign({},live)); if(candles.length>1200)candles.shift();
      var cp=Number(live.c)||Number(eng.p)||getBasePrice();
      live={t:Number(live.t)+sec,o:cp,h:cp,l:cp,c:cp,vol:0}; eng.p=cp;
    }
    var px=eng.tick(); live.c=px; live.h=Math.max(live.h,px); live.l=Math.min(live.l,px);
    live.vol=(live.vol||0)+Math.floor(100+eng._R()*400); S.price=px;
    _sharedMarket.localRevision=Number(_sharedMarket.localRevision||0)+1;
  }
  function advanceFrom(stamp){
    if(!live||!eng)return;
    var at=Number(stamp)||Date.now(); if(at<100000000000)at*=1000;
    var now=Date.now(), elapsed=Math.max(0,now-at), steps=Math.min(180000,Math.floor(elapsed/200)), sec=Number(TF_SECS[S.tf]||60);
    for(var i=0;i<steps;i++){
      var vm=at+(i+1)*200;
      if(vm>=((Number(live.t)+sec)*1000)){
        live.h=Math.max(live.h,live.o,live.c);live.l=Math.min(live.l,live.o,live.c);candles.push(Object.assign({},live));if(candles.length>1200)candles.shift();
        var cp=Number(live.c)||Number(eng.p)||getBasePrice();live={t:Number(live.t)+sec,o:cp,h:cp,l:cp,c:cp,vol:0};eng.p=cp;
      }
      var px=eng.tick();live.c=px;live.h=Math.max(live.h,px);live.l=Math.min(live.l,px);live.vol=(live.vol||0)+Math.floor(100+eng._R()*400);
    }
    var ns=Math.floor(now/1000);
    while(ns>=Number(live.t)+sec){
      live.h=Math.max(live.h,live.o,live.c);live.l=Math.min(live.l,live.o,live.c);candles.push(Object.assign({},live));if(candles.length>1200)candles.shift();
      var cp2=Number(live.c)||Number(eng.p)||getBasePrice();live={t:Number(live.t)+sec,o:cp2,h:cp2,l:cp2,c:cp2,vol:0};eng.p=cp2;
    }
    S.price=Number(live.c)||eng.p;eng.p=S.price;
  }
  _sharedAdvanceFrom=advanceFrom;

  function becomeLeader(){
    if(!fbDb||!_sharedMarket.path||!_sharedMarket.enabled)return;
    var ref=fbDb.ref(_sharedMarket.path), me=_sharedMarket.clientId, now=Date.now(), gen=_sharedMarket.generation;
    ref.transaction(function(cur){
      if(!cur || !_chartStateMatchesCurrentMarket(cur)){
        var p=payload();p.leaderId=me;p.leaseUntil=now+5000;p.createdAt=now;p.streamEpoch=now;p.streamRevision=Math.max(1,Number(_sharedMarket.localRevision||0));return p;
      }
      var stale=Number(cur.leaseUntil||0)<=now;
      if(cur.leaderId===me||stale){cur.leaderId=me;cur.leaseUntil=now+5000;cur.streamVersion=6;if(!Number(cur.streamEpoch))cur.streamEpoch=Number(cur.createdAt||now);return cur;}
      return;
    },function(err,committed,snap){
      if(err||!snap||!snap.exists()||gen!==_sharedMarket.generation||!_sharedMarket.enabled)return;
      var remote=snap.val()||{};
      if(remote.leaderId!==me)return;
      var rts=Number(remote.stateAt||remote.updatedAt||0), lts=Number(_sharedMarket.localSavedAt||0);
      if(remote.streamEpoch && _sharedMarket.streamEpoch && Number(remote.streamEpoch)===Number(_sharedMarket.streamEpoch) && lts>rts){
        // Local cache is newer than the last committed server snapshot. Keep it;
        // the newly acquired lease will immediately publish that newer state.
        _sharedMarket.localRevision=Math.max(Number(_sharedMarket.localRevision||0),Number(remote.streamRevision||0));
      } else if(rts>=lts){ apply(remote,true); }
      _sharedMarket.leader=true;_sharedMarket.ready=true;_sharedMarket.waiting=false;
      if(!_sharedMarket.streamEpoch)_sharedMarket.streamEpoch=Number(remote.streamEpoch||remote.createdAt||Date.now());
      if(!_sharedMarket.timer){
        _sharedMarket.timer=setInterval(function(){
          if(!_sharedMarket.leader||!_sharedMarket.enabled)return;
          tick();
          var nowMs=Date.now(), p=payload();
          p.leaderId=me;p.leaseUntil=nowMs+5000;p.streamEpoch=_sharedMarket.streamEpoch;
          ref.transaction(function(cur){
            if(!cur||cur.leaderId!==me)return;
            var serverRev=Number(cur.streamRevision||0);
            // Never overwrite a newer committed state.
            if(serverRev>Number(p.streamRevision||0))return;
            p.streamRevision=Math.max(serverRev+1,Number(p.streamRevision||0));
            _sharedMarket.localRevision=Number(p.streamRevision);
            return p;
          },function(e,c,sn){
            if(c&&sn&&sn.exists()){
              var sv=sn.val()||{};_sharedMarket.remoteRevision=Number(sv.streamRevision||0);_sharedMarket.lastRemoteUpdatedAt=Number(sv.stateAt||sv.updatedAt||0);_sharedMarket.lastPublish=Date.now();
              localSave();
            }else if(sn&&sn.exists()){
              var cur=sn.val()||{};_sharedMarket.leader=false;_sharedMarket.remoteRevision=Number(cur.streamRevision||0);apply(cur,true);
              if(_sharedMarket.timer){clearInterval(_sharedMarket.timer);_sharedMarket.timer=null;}
            }
          },false);
          // Trade expiry and chart painting are handled by the dedicated market
          // clock. This Firebase publisher must stay network-only.
        },200);
      }
    },false);
  }
  _sharedBecomeLeader=becomeLeader;

  _sharedStart=function(){
    if(!fbDb||!fbEnabled)return false;
    _sharedStop();
    _sharedMarket.enabled=true;
    _sharedMarket.path=path();
    _sharedMarket.waiting=true;
    var ref=fbDb.ref(_sharedMarket.path), me=_sharedMarket.clientId, gen=_sharedMarket.generation;

    // Restore the last exact state only as a resume screen. Firebase must win
    // when newer, but an older initial Firebase/cache event must NEVER roll the
    // chart back to the candle from which the page was originally opened.
    var haveLocal=false;
    try{ haveLocal=_restoreLocalChartState(); }catch(e){}
    var localResumeAt=Number(_sharedMarket.localSavedAt||0);
    var localResumeEpoch=Number(_sharedMarket.streamEpoch||0);
    var initialResolved=false;

    _sharedMarket.off=function(snap){
      if(gen!==_sharedMarket.generation||!_sharedMarket.enabled)return;
      // Firebase's on('value') can immediately deliver an older cached value.
      // Do not touch the chart until the authoritative once('value') baseline
      // has been resolved.
      if(!initialResolved)return;
      var v=snap.val();
      if(!v||!_chartStateMatchesCurrentMarket(v)||!v.eng||!Array.isArray(v.candles))return;
      var ts=Number(v.stateAt||v.updatedAt||v.savedAt||0),
          rev=Number(v.streamRevision||0),
          epoch=Number(v.streamEpoch||v.createdAt||0);
      var curRev=Number(_sharedMarket.remoteRevision||0), curTs=Number(_sharedMarket.lastRemoteUpdatedAt||0);
      if(rev&&curRev&&rev<curRev)return;
      if(ts&&curTs&&ts<curTs)return;
      if(haveLocal&&localResumeAt&&ts&&epoch&&localResumeEpoch&&epoch===localResumeEpoch&&ts<localResumeAt)return;
      if(v.leaderId!==me){
        _sharedMarket.leader=false;
        apply(v,false);
      }
      _sharedMarket.remoteRevision=Math.max(curRev,rev);
      _sharedMarket.lastRemoteUpdatedAt=Math.max(curTs,ts);
      _sharedMarket.ready=true;
      _sharedMarket.waiting=false;
    };
    ref.on('value',_sharedMarket.off);

    ref.once('value').then(function(snap){
      if(gen!==_sharedMarket.generation||!_sharedMarket.enabled)return;
      var v=snap.val();
      initialResolved=true;
      if(v&&_chartStateMatchesCurrentMarket(v)&&v.eng&&Array.isArray(v.candles)){
        var ts=Number(v.stateAt||v.updatedAt||v.savedAt||0),
            rev=Number(v.streamRevision||0),
            epoch=Number(v.streamEpoch||v.createdAt||0),
            lease=Number(v.leaseUntil||0),
            localAt=Number(_sharedMarket.localSavedAt||0),
            localEp=Number(_sharedMarket.streamEpoch||0);
        var localNewer=!!(localAt&&ts&&localEp&&epoch&&localEp===epoch&&localAt>ts);

        _sharedMarket.streamEpoch=epoch||localEp||Date.now();
        _sharedMarket.remoteRevision=Math.max(Number(_sharedMarket.remoteRevision||0),rev);
        _sharedMarket.lastRemoteUpdatedAt=Math.max(Number(_sharedMarket.lastRemoteUpdatedAt||0),ts);

        // Newer Firebase state is authoritative. If our resume is newer, keep
        // it and let this client publish it only when it owns/gets the lease.
        if(!localNewer) apply(v,true);
        _sharedMarket.ready=true;
        _sharedMarket.waiting=false;
        if(v.leaderId===me||lease<=Date.now()||localNewer) becomeLeader();
      }else{
        try{ buildHistory(); }catch(e){}
        becomeLeader();
      }
    }).catch(function(e){
      console.warn('[shared market v6]',e&&e.message?e.message:e);
      if(gen!==_sharedMarket.generation)return;
      initialResolved=true;
      _sharedMarket.enabled=false;
      _sharedMarket.waiting=false;
      try{ if(!_restoreLocalChartState()) buildHistory(); }catch(x){ buildHistory(); }
    });
    return true;
  };
  // Replace the generic timer's shared branch so followers advance only from
  // the latest authoritative snapshot and never create an independent stream.
  if(typeof startLiveTick==='function'){
    // The existing function already checks _sharedMarket.enabled and calls the
    // shared catch-up routine; leave its public contract intact.
  }
})();

function formatPrice(p){
  if(!p || isNaN(p) || !isFinite(p)) return '0.00000';
  if(p >= 10000) return p.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g,',');
  if(p >= 1000) return p.toFixed(2);
  if(p >= 100) return p.toFixed(3);
  if(p >= 10) return p.toFixed(4);
  if(p >= 1) return p.toFixed(5);
  if(p >= 0.1) return p.toFixed(6);
  return p.toFixed(8);
}
function toHeikin(cs){
  const ha = [];
  for(let i=0; i<cs.length; i++){
    const c = cs[i];
    const hc = (c.o+c.h+c.l+c.c)/4;
    const ho = i===0 ? (c.o+c.c)/2 : (ha[i-1].o+ha[i-1].c)/2;
    ha.push({t:c.t, o:ho, h:Math.max(c.h,ho,hc), l:Math.min(c.l,ho,hc), c:hc, vol:c.vol});
  }
  return ha;
}
function roundRect(ctx,x,y,w,h,r){
  ctx.beginPath();
  ctx.moveTo(x+r,y); ctx.lineTo(x+w-r,y); ctx.quadraticCurveTo(x+w,y,x+w,y+r);
  ctx.lineTo(x+w,y+h-r); ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  ctx.lineTo(x+r,y+h); ctx.quadraticCurveTo(x,y+h,x,y+h-r);
  ctx.lineTo(x,y+r); ctx.quadraticCurveTo(x,y,x+r,y);
  ctx.closePath();
}
var _rafPending=false;
var _chartDirectDrag=false;
function drawChart(){
  if(!chartCanvas||!chartCtx||!live) return;
  // During a pointer drag render immediately. Waiting for a queued RAF here
  // makes slow finger movement visibly trail behind the finger.
  if(_chartDirectDrag){ _drawChartCore(); updateJumpLiveButton(); return; }
  if(_rafPending) return;
  _rafPending=true;
  requestAnimationFrame(function(){ _rafPending=false; _drawChartCore(); updateJumpLiveButton(); });
}

function _drawChartCore(){
  if(!chartCanvas||!chartCtx||!live) return;
  const W=chartW, H=chartH;
  const PW=PRICE_W, TH=TIME_H;
  const plotW=W-PW, plotH=H-TH;
  const ctx=chartCtx;
  const STEP=getCandleStep(), CW=getCandleW();
  // Keep the chart width unchanged. The timer is only a small overlay; it must
  // not create a dark/empty lane or reduce the candle drawing area.
  const candlePlotW = W; // candles may pass underneath timer and round-number overlays
  ctx.fillStyle = '#1c1f2b';
  ctx.fillRect(0, 0, W, H);
  // Draw the user-selected persistent background before candles/grid so the
  // chart remains fully interactive while the image sits underneath it.
  try{
    const bgState=(typeof window._qxBackgroundState==='function') ? window._qxBackgroundState() : null;
    if(bgState && bgState.image){
      ctx.save();
      ctx.globalAlpha=Math.max(0.10, Math.min(1, Number(bgState.opacity||100)/100));
      ctx.drawImage(bgState.image,0,0,W,H);
      ctx.restore();
    }
  }catch(_bgDrawErr){}
  if(typeof S!=='undefined' && S && S.acc==='demo'){
    ctx.save();
    ctx.fillStyle='rgba(255,255,255,0.028)';
    const wmSize=Math.round(Math.min(plotW*0.30,126));
    ctx.font='800 '+wmSize+'px Inter, Arial, sans-serif';
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.fillText('DEMO',plotW*0.5,TH+plotH*0.43);
    ctx.restore();
  }
  const all = candles.length && live && candles[candles.length-1].t===live.t ? [...candles.slice(0,-1),live] : [...candles,live];
  const displayData = currentChartType==='heikin' ? toHeikin(all) : all;
  const maxVis = Math.max(5, Math.floor(candlePlotW / STEP));
  const totalLen = displayData.length;
  // Keep a generous off-screen candle buffer on BOTH sides of the viewport.
  // The previous implementation rebuilt the visible array every time a whole
  // candle slot was crossed. That made a candle jump from completely absent to
  // the chart edge during a drag. Rendering a stable absolute-index window
  // fixes that: candles enter/leave through the clipped edge continuously.
  var safePan=_safePanOffset(panOffset);
  if(safePan!==panOffset) panOffset=safePan;
  const wholePan = Math.floor(Math.max(0, Number(panOffset)||0));
  const RENDER_BUFFER = Math.max(4, Math.ceil(8 / Math.max(0.5, STEP/20)));
  var startIdx = Math.max(0, totalLen - maxVis - wholePan - RENDER_BUFFER);
  var endIdx = Math.min(totalLen, totalLen + RENDER_BUFFER);
  var vis = displayData.slice(startIdx, endIdx);
  if(!vis.length) return;
  // Vertical auto-range follows the candles that are actually visible while
  // the market is panned.  The reference behavior continuously re-fits the
  // price range as older candles enter from the left: a newly exposed low/high
  // does not instantly snap the whole chart, it smoothly takes its place in the
  // vertical range during the drag.  Interpolating the two neighboring candle
  // windows gives that same bottom-to-top repositioning without changing the
  // candle data or horizontal pan logic.
  const liveT=Number(live&&live.t);
  const _autoRangeAtPan=(pv)=>{
    const p=Math.max(0,Math.min(Math.max(0,totalLen-maxVis),Number(pv)||0));
    const s=Math.max(0,totalLen-maxVis-Math.floor(p));
    const e=Math.min(totalLen,s+maxVis);
    let lo=Infinity, hi=-Infinity, used=0;
    for(let ai=s;ai<e;ai++){
      const c=displayData[ai]; if(!c) continue;
      // Keep the running candle fully inside the viewport during zoom. Its
      // current high/low are included so horizontal zoom cannot push the live
      // candle above the top edge or below the bottom edge of the chart.
      if(Number(c.t)===liveT) {
        const cl=Number(c.l), ch=Number(c.h), cc=Number(c.c);
        if(Number.isFinite(cl)) lo=Math.min(lo,cl);
        if(Number.isFinite(ch)) hi=Math.max(hi,ch);
        if(Number.isFinite(cc)) { lo=Math.min(lo,cc); hi=Math.max(hi,cc); }
        used++;
        continue;
      }
      lo=Math.min(lo,Number(c.l)); hi=Math.max(hi,Number(c.h)); used++;
    }
    if(!used || !Number.isFinite(lo) || !Number.isFinite(hi)){
      const fallback=displayData[displayData.length-1]||live;
      lo=Number(fallback&&fallback.l)||0;
      hi=Number(fallback&&fallback.h)||lo;
    }
    if(lo===hi){ lo*=0.999; hi*=1.001; }
    return {lo,hi};
  };
  const autoPan=Math.max(0,Math.min(Math.max(0,totalLen-maxVis),Number(panOffset)||0));
  const autoA=_autoRangeAtPan(Math.floor(autoPan));
  const autoB=_autoRangeAtPan(Math.ceil(autoPan));
  const autoF=autoPan-Math.floor(autoPan);
  let mn=autoA.lo+(autoB.lo-autoA.lo)*autoF;
  let mx=autoA.hi+(autoB.hi-autoA.hi)*autoF;
  if(mn===mx){ mn*=0.999; mx*=1.001; }
  // Broker-style viewport: center the visible price action around the middle of
  // the plot and leave generous top/bottom breathing room. This prevents zooming
  // from pushing candles into the round-number price labels/grid lines.
  const rawRange = Math.max(mx-mn, Math.abs(mx)*0.00005, 0.001);
  // Vertical price-axis zoom: dragging the round-number/price scale up or down
  // changes candle height while keeping the selected price under the finger.
  const baseRange = Math.max(rawRange*1.85, Math.abs((mn+mx)/2)*0.00020, 0.001);
  const scaledRange = Math.max(baseRange / Math.max(MIN_PRICE_SCALE, Math.min(MAX_PRICE_SCALE, priceScale||1)), 0.00000001);
  const baseCenter = (mn+mx)/2;
  let centerPrice = baseCenter;
  if(priceScaleAnchorActive && Number.isFinite(priceScaleAnchorPrice) && Number.isFinite(priceScaleAnchorY)){
    const q = 1 - ((priceScaleAnchorY-TH)/Math.max(1,plotH));
    const anchoredMn = priceScaleAnchorPrice - q*scaledRange;
    centerPrice = anchoredMn + scaledRange/2;
  }
  mn = centerPrice - scaledRange/2;
  mx = centerPrice + scaledRange/2;
  // Keep the exact rendered viewport available to the price-axis gesture.
  // Also remember the auto-range inputs so the gesture can enforce the same
  // small top/bottom safety margin as the reference chart.
  _lastPriceViewportMin=mn;
  _lastPriceViewportMax=mx;
  _lastPriceViewportBaseRange=baseRange;
  _lastPriceViewportRawRange=rawRange;
  const pr = mx-mn;
  function py(p){ return TH + plotH - Math.floor(((p-mn)/pr)*plotH); }
  // The horizontal candle positions are derived from absolute market indices.
  // During pinch zoom, _applyZoomAnchor changes panOffset so the selected
  // historical candle remains at the pinch point; no running-candle lock is used.
  const TIMER_W = 52, TIMER_GAP = 8;
  const TIMER_X = Math.max(4, plotW - TIMER_W - 7);
  const FIXED_LIVE_HALF = Math.max(8, Math.min(22, _zoomCandleWFor(1.70)/2));
  const LIVE_X = Math.max(FIXED_LIVE_HALF + 6, TIMER_X - TIMER_GAP - FIXED_LIVE_HALF);
  function cx(i){
    // Position candles from their ABSOLUTE market index, not from the current
    // slice length. This is the key to smooth panning: changing the render
    // buffer can never reposition an already-visible candle.
    const absIdx = startIdx + i;
    const panShift = panOffset * STEP;
    return LIVE_X + panShift + liveDragOffsetX - (totalLen - 1 - absIdx) * STEP;
  }

  // ── Grid & Price Axis ──
  ctx.fillStyle = 'rgba(14,17,24,0)';
  ctx.fillRect(plotW, 0, PW, H);
  function niceStep(range, count){ if(!range || range<=0) return 0.001; const rough=range/count; const mag=Math.pow(10,Math.floor(Math.log10(rough))); const nice=[1,2,2.5,5,10]; for(let n of nice){ if(rough <= n*mag) return n*mag; } return mag*10; }
  const step = niceStep(pr, 6);
  const firstP = Math.ceil(mn/step)*step;
  const priceTicksArr = [];
  for(let p=firstP; p<=mx; p+=step){ priceTicksArr.push(+p.toFixed(10)); }
  ctx.lineWidth = 1; ctx.setLineDash([]);
  priceTicksArr.forEach(function(gp){
    const yPos = py(gp);
    if(yPos < TH+16 || yPos > TH+plotH-28) return;
    ctx.strokeStyle = 'rgba(255,255,255,'+(0.030*(gridOpacity/8))+')';
    ctx.beginPath(); ctx.moveTo(0, Math.round(yPos)+0.5); ctx.lineTo(W, Math.round(yPos)+0.5); ctx.stroke();
    ctx.fillStyle = '#9aa3b2';
    ctx.font = '600 11px Inter, Arial, sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText(formatPrice(gp), W-7, yPos-4);
  });
  // Subtle mid-price guide keeps the candles visually centered like common broker charts.
  const midPrice = (Math.max(...vis.map(c=>c.h)) + Math.min(...vis.map(c=>c.l))) / 2;
  const midY = py(midPrice);
  if(midY > TH+2 && midY < TH+plotH-2){
    ctx.strokeStyle='rgba(255,255,255,0.025)';
    ctx.setLineDash([3,4]);
    ctx.beginPath(); ctx.moveTo(0,midY); ctx.lineTo(plotW,midY); ctx.stroke();
    ctx.setLineDash([]);
  }
  // ── Bottom Time Axis (video-style) ──
  // Labels use the real market timeline. When the chart is dragged right,
  // the labels move with the candles and future timestamps appear instantly
  // in the empty area, matching the supplied video.
  function _niceTimeStep(secSpan){
    const target=Math.max(1, secSpan/5);
    const choices=[1,2,4,5,8,10,15,20,30,60,120,180,300,600,900,1200,1800,3600,7200,14400,21600,43200,86400];
    for(const v of choices) if(target<=v) return v;
    return choices[choices.length-1];
  }
  const axisCandleSec=Math.max(1, Number(TF_SECS[S.tf]||60));
  const dragX=Number(liveDragOffsetX)||0;
  const axisStartT=live.t + ((0 - LIVE_X - panOffset*STEP - dragX)/STEP)*axisCandleSec;
  const axisEndT=live.t + ((plotW - LIVE_X - panOffset*STEP - dragX)/STEP)*axisCandleSec;
  const axisMinT=Math.min(axisStartT,axisEndT), axisMaxT=Math.max(axisStartT,axisEndT);
  const timeStep=_niceTimeStep(axisMaxT-axisMinT);
  const firstTick=Math.ceil(axisMinT/timeStep)*timeStep;
  ctx.font='500 10.5px Inter, Arial, sans-serif';
  ctx.textAlign='center';
  ctx.textBaseline='alphabetic';
  ctx.fillStyle='#9aa3b2';
  ctx.strokeStyle='rgba(255,255,255,'+(0.030*(gridOpacity/8))+')';
  ctx.lineWidth=1;
  ctx.setLineDash([]);
  for(let t=firstTick, guard=0; t<=axisMaxT+timeStep && guard<80; t+=timeStep,guard++){
    const x=LIVE_X + panOffset*STEP + dragX + ((t-live.t)/axisCandleSec)*STEP;
    if(x < -30 || x > plotW+30) continue;
    ctx.beginPath(); ctx.moveTo(Math.round(x)+0.5,0); ctx.lineTo(Math.round(x)+0.5,TH+plotH-22); ctx.stroke();
    const d=new Date(t*1000);
    const hh=String(d.getHours()).padStart(2,'0');
    const mm=String(d.getMinutes()).padStart(2,'0');
    let label=hh+':'+mm;
    if(timeStep < 60) label=hh+':'+mm+':'+String(d.getSeconds()).padStart(2,'0');
    ctx.fillText(label, x, TH+plotH-10);
  }



  // ── Candles ──
  // Keep candle bodies strictly inside the chart and always leave a visible gap between candles.
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, TH, W, plotH);
  ctx.clip();
  const _gc=window.getGraphCandleColors?window.getGraphCandleColors():{up:'#16b353',down:'#e24832'};
  const UP_BODY=_gc.up, DN_BODY=_gc.down;
  const UP_WICK=_gc.up, DN_WICK=_gc.down;
  if(currentChartType === 'area'){
    const areaG = ctx.createLinearGradient(0, TH, 0, TH+plotH);
    areaG.addColorStop(0, 'rgba(24,144,255,0.25)');
    areaG.addColorStop(1, 'rgba(24,144,255,0.02)');
    ctx.beginPath();
    ctx.moveTo(cx(0), py(vis[0].c));
    vis.forEach((c,i)=>{ if(i>0) ctx.lineTo(cx(i), py(c.c)); });
    ctx.lineTo(cx(vis.length-1), TH+plotH);
    ctx.lineTo(cx(0), TH+plotH);
    ctx.closePath();
    ctx.fillStyle = areaG; ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx(0), py(vis[0].c));
    vis.forEach((c,i)=>{ if(i>0) ctx.lineTo(cx(i), py(c.c)); });
    ctx.strokeStyle='#1890ff'; ctx.lineWidth=1.5; ctx.stroke();
  } else if(currentChartType === 'line'){
    ctx.beginPath();
    vis.forEach((c,i)=>{ i===0?ctx.moveTo(cx(i),py(c.c)):ctx.lineTo(cx(i),py(c.c)); });
    ctx.strokeStyle='#1890ff'; ctx.lineWidth=1.5; ctx.stroke();
  } else if(currentChartType === 'bars'){
    vis.forEach((c,i)=>{
      const x = cx(i); if(x<0||x>W) return;
      const isUp = c.c >= c.o;
      const col = isUp ? UP_BODY : DN_BODY;
      ctx.strokeStyle = col; ctx.lineWidth=1.2;
      ctx.beginPath(); ctx.moveTo(x, py(c.h)); ctx.lineTo(x, py(c.l)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x-CW/2, py(c.o)); ctx.lineTo(x, py(c.o)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, py(c.c)); ctx.lineTo(x+CW/2, py(c.c)); ctx.stroke();
    });
  } else {
    vis.forEach((c,i)=>{
      const x = cx(i);
      if(x < -CW/2 || x > W+CW/2) return; // allow candles to enter/leave through the clipped edge smoothly
      const isUp = c.c >= c.o;
      let bodyTop = py(Math.max(c.o,c.c));
      let bodyBot = py(Math.min(c.o,c.c));
      // Never let a candle collapse into a 1px dash. Keep every candle visibly rectangular.
      const minBodyPx = Math.max(1.5, Math.min(3, Math.round(CW * 0.22)));
      let bodyH = Math.max(minBodyPx, bodyBot - bodyTop);
      if(bodyBot - bodyTop < minBodyPx){
        const mid = (bodyTop + bodyBot) / 2;
        bodyTop = Math.round(mid - minBodyPx/2);
        bodyBot = bodyTop + minBodyPx;
      }
      const bodyX = Math.floor(x - CW/2);
      // Keep the wick exactly centered on the candle body, including fractional pan/zoom positions.
      const wickX = bodyX + CW / 2;
      ctx.strokeStyle = isUp ? UP_WICK : DN_WICK;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(wickX, py(c.h));
      ctx.lineTo(wickX, py(c.l));
      ctx.stroke();
      ctx.fillStyle = isUp ? UP_BODY : DN_BODY;
      ctx.globalAlpha = 1; ctx.fillRect(bodyX, bodyTop, CW, bodyH);
    });
  }
  ctx.restore();

  // ── Visible High / Low Price Badges ──
  if(currentChartType==='candles' || currentChartType==='heikin' || currentChartType==='bars'){
    let maxHi=-Infinity, maxX=0, minLo=Infinity, minX=0;
    vis.forEach((c,i)=>{
      const x=cx(i);
      if(x<10 || x>plotW-10) return;
      if(Number(c.h)>maxHi){ maxHi=Number(c.h); maxX=x; }
      if(Number(c.l)<minLo){ minLo=Number(c.l); minX=x; }
    });
    if(Number.isFinite(maxHi) && Number.isFinite(minLo) && maxHi>minLo){
      ctx.save();
      ctx.font='600 10px Inter, Arial, sans-serif';
      ctx.textAlign='center';
      ctx.textBaseline='middle';
      const drawExtrema=(price, xPos, isHigh)=>{
        const txt=formatPrice(price);
        const pw=Math.ceil(ctx.measureText(txt).width)+12;
        const ph=17;
        const bx=Math.max(4, Math.min(plotW-pw-4, Math.round(xPos-pw/2)));
        let by=isHigh ? Math.round(py(price)-ph-4) : Math.round(py(price)+4);
        by=Math.max(TH+26, Math.min(TH+plotH-ph-28, by));
        ctx.fillStyle='#282e3b';
        roundRect(ctx, bx, by, pw, ph, 4);
        ctx.fill();
        ctx.fillStyle='#8992a3';
        ctx.fillText(txt, bx+pw/2, by+ph/2+0.5);
      };
      drawExtrema(maxHi, maxX, true);
      drawExtrema(minLo, minX, false);
      ctx.restore();
    }
  }

  // ── Running Candle Countdown & Trade Window Guides ──
  const candleSec = TF_SECS[S.tf] || 60;
  const candleNow = Math.floor(Date.now()/1000);
  const candleEnd = (Math.floor(candleNow / candleSec) + 1) * candleSec;
  const rem = Math.max(0, candleEnd - candleNow);
  const tmm = String(Math.floor(rem/60)).padStart(2,'0');
  const tss = String(rem%60).padStart(2,'0');
  const tStr = tmm + ':' + tss;
  const liveIdx2 = vis.length-1;
  const liveX2 = cx(liveIdx2);
  const liveY2 = py(live.c);
  const endTradeX = Math.round(liveX2 + Math.max(9, CW/2 + 6));
  const beginTradeX = Math.round(liveX2 - Math.max(10, CW/2 + 6));
  if(beginTradeX > 80 && beginTradeX < plotW - 10){
    ctx.save();
    ctx.strokeStyle='rgba(255,255,255,0.09)';
    ctx.lineWidth=1;
    ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(beginTradeX+0.5, TH); ctx.lineTo(beginTradeX+0.5, TH+plotH-24); ctx.stroke();
    ctx.restore();
  }
  if(endTradeX > 40 && endTradeX < plotW - 4){
    ctx.save();
    ctx.strokeStyle='rgba(255,255,255,0.78)';
    ctx.lineWidth=1.1;
    ctx.setLineDash([4,4]);
    ctx.beginPath(); ctx.moveTo(endTradeX+0.5, TH); ctx.lineTo(endTradeX+0.5, TH+plotH-24); ctx.stroke();
    ctx.setLineDash([]);
    if(endTradeX + 76 < plotW){
      ctx.fillStyle='rgba(148,163,184,0.58)';
      ctx.beginPath();
      ctx.moveTo(endTradeX+12, TH+6);
      ctx.lineTo(endTradeX+16, TH+3);
      ctx.lineTo(endTradeX+16, TH+9);
      ctx.closePath();
      ctx.fill();
      ctx.font='500 10.5px Inter, Arial, sans-serif';
      ctx.textAlign='left';
      ctx.textBaseline='top';
      ctx.fillText('End of trade', endTradeX+12, TH+12);
    }
    ctx.restore();
  }
  const tW2 = 42;
  const tH2 = 19;
  const tX2 = Math.min(plotW - tW2 - 6, Math.max(liveX2 + CW/2 + 12, endTradeX + 26));
  let tY2 = liveY2 - tH2/2;
  tY2 = Math.max(TH+3, Math.min(TH+plotH-tH2-26, tY2));

  // ── Trade Markers: compact, exact entry-candle markers ──
  const currentMarkerAsset = _marketKey(S.asset);
  // Never show a marker from another market, even after switching markets or refreshing.
  const visibleTradeMarkers = openTradeMarkers.filter(om => {
    const markerAsset = _marketKey(om.marketKey || om.asset || (om.tradeRef && om.tradeRef.asset) || '');
    const tradeOpen = !om.tradeRef || om.tradeRef.status === 'open';
    const markerAcc = (om.acc || (om.tradeRef && om.tradeRef.acc) || 'live');
    return tradeOpen && markerAcc === S.acc && markerAsset === currentMarkerAsset;
  });
  if(visibleTradeMarkers.length){
    const markerLayout=[];

    // Reference behavior: every new entry is the newest/rightmost marker.
    // Older markers automatically reflow to the LEFT when their price-level
    // would otherwise make two boxes overlap. A new price level starts again
    // from the first slot near the newest entry instead of inheriting the old
    // row's far-left position.
    const newestMarker = visibleTradeMarkers[visibleTradeMarkers.length-1];
    const newestEntryTime = Number(newestMarker.entryCandleTime || newestMarker.openTime || 0);
    let newestGlobalIdx = -1;
    if(newestEntryTime){
      newestGlobalIdx = displayData.findIndex(c => Number(c.t) === newestEntryTime);
      if(newestGlobalIdx < 0){
        let bestDiff=Infinity;
        displayData.forEach(function(c,i){
          const d=Math.abs(Number(c.t)-newestEntryTime);
          if(d<bestDiff){bestDiff=d;newestGlobalIdx=i;}
        });
      }
    }
    if(newestGlobalIdx < 0) newestGlobalIdx = totalLen - 1;
    const newestEntryX = cx(newestGlobalIdx - startIdx);

    // Slightly larger timer box so the countdown remains easy to read.
    const markerH = 18;
    const markerW = 38;
    const gap = 24;
    const entrySerialGap = 5;
    const entrySlotW = markerW + entrySerialGap;
    const placedSlots=[];

    // Lay out newest -> oldest. The newest entry always gets slot 0. An older
    // entry uses the first slot that is not already occupied by a newer box at
    // the same vertical level. This produces the exact visual behavior where
    // repeated entries move inward/left one-by-one, while entries at a new
    // price level start again near the newest entry.
    for(let mi=visibleTradeMarkers.length-1; mi>=0; mi--){
      const om=visibleTradeMarkers[mi];
      const isUp = om.dir === 'up';
      const trCol = isUp ? '#0ecb81' : '#f6465d';
      const entryY = py(Number(om.entryPrice||0));
      const _deadlineMs = Number(om.endTimeMs) || ((Number(om.endTime||0))*1000);
      const remaining = Math.max(0, Math.ceil((_deadlineMs - Date.now())/1000));
      const timeStr = _formatTradeRemaining(remaining);
      const markerAmount = Number(om.amount||0);
      const amountLabel = (Number.isFinite(markerAmount) && Math.abs(markerAmount-Math.round(markerAmount))<0.000001)
        ? String(Math.round(markerAmount)) + ' $'
        : (Number.isFinite(markerAmount) ? markerAmount.toFixed(2).replace(/0+$/,'').replace(/\.$/,'') + ' $' : '0 $');
      const markerLabel = shortOrderLabelEnabled ? timeStr : amountLabel;

      let slot=0;
      while(true){
        const slotBusy = placedSlots.some(function(pl){
          if(pl.slot!==slot) return false;
          const verticalGap=2;
          const aTop=entryY-markerH/2-verticalGap;
          const aBottom=entryY+markerH/2+verticalGap;
          const bTop=pl.entryY-markerH/2;
          const bBottom=pl.entryY+markerH/2;
          return aTop < bBottom && aBottom > bTop;
        });
        if(!slotBusy) break;
        slot++;
      }

      // All boxes share the newest entry's horizontal anchor. Only the slot
      // changes, so taking a fresh entry automatically moves the older boxes
      // left without moving them to the old entry candle's x-position.
      const markerX = newestEntryX - markerW - gap - (slot * entrySlotW);
      const markerY = Math.max(TH+3, Math.min(TH+plotH-markerH-3, entryY - markerH/2));
      const lineY = markerY + markerH/2;

      placedSlots.push({slot,entryY});
      markerLayout.push({om,isUp,trCol,entryX:newestEntryX,markerX,markerY,markerW,markerH,lineY,remaining,timeStr,markerLabel});
    }

    // PASS 1: draw every horizontal entry line first. A line belonging to a
    // box farther left therefore remains UNDER any box it passes behind.
    markerLayout.forEach(function(m){
      ctx.save();
      ctx.strokeStyle = m.trCol;
      ctx.globalAlpha = 0.82;
      ctx.lineWidth = 1;
      ctx.beginPath();
      // No horizontal line on the left side of any entry box.
      ctx.moveTo(m.markerX + m.markerW, m.lineY);
      ctx.lineTo(plotW, m.lineY);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.restore();
    });

    // PASS 2: paint the boxes/timers over the lines so no line appears on top
    // of a box. The entry dot itself remains at the newest-entry anchor.
    markerLayout.forEach(function(m){
      const {om,entryX,markerX,markerY,markerW,markerH,lineY,remaining,timeStr,markerLabel,trCol}=m;
      ctx.save();

      ctx.fillStyle = trCol;
      ctx.beginPath();
      ctx.arc(entryX, lineY, 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = trCol;
      roundRect(ctx, markerX, markerY, markerW, markerH, 4);
      ctx.fill();

      ctx.fillStyle = shortOrderLabelEnabled && remaining <= 5 ? '#fff1a8' : '#ffffff';
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';
      ctx.font = '700 11px Inter, Arial, sans-serif';
      ctx.fillText(markerLabel, markerX + markerW/2, lineY + 0.1);

      om._screenMarkerX = markerX;
      om._screenMarkerY = markerY;
      om._screenMarkerW = markerW;
      om._screenMarkerH = markerH;
      om._screenEntryX = entryX;
      om._screenEntryY = lineY;
      ctx.restore();
    });
  }

  // Keep every RESULT (P/L) attached to its own entry candle/price during pan and zoom.
  if(typeof premiumResultCards!=='undefined' && premiumResultCards.size){
    premiumResultCards.forEach(function(item){
      const rtr=item.trade;
      const et=Number(rtr._resultEntryCandleTime||rtr.entryCandleTime||0);
      const ep=Number(rtr._resultEntryPrice||rtr.entryPrice||rtr.price||0);
      if(et&&ep){
        const ri=vis.findIndex(c=>Number(c.t)===et);
        if(ri>=0){
          item.el.style.visibility='visible';
          positionPremiumResultAtChartPoint(cx(ri),py(ep),item.el);
        }else{
          // If the entry is panned completely out of view, hide only that result.
          item.el.style.visibility='hidden';
        }
      }
    });
  }

  // Timer is a transparent overlay; candles remain visible even underneath the box.

  // ── Current Price Line & Pill ──
  const liveY = py(live.c);
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.58)';
  ctx.lineWidth = 1.1;
  ctx.setLineDash([4,4]);
  ctx.beginPath(); ctx.moveTo(0, liveY); ctx.lineTo(plotW, liveY); ctx.stroke();
  ctx.setLineDash([]);
  if(liveX2 >= 0 && liveX2 <= plotW){
    ctx.fillStyle='#e2e8f0';
    ctx.beginPath(); ctx.arc(liveX2, liveY, 2.8, 0, Math.PI*2); ctx.fill();
  }
  const ptStr=formatPrice(live.c);
  const ptH=22, ptW=Math.max(48, PW-6);
  const ptX=plotW+2;
  const ptY=Math.max(TH+2, Math.min(TH+plotH-ptH-24, liveY-ptH/2));
  ctx.fillStyle='#1d85df';
  roundRect(ctx, ptX, ptY, ptW, ptH, 5);
  ctx.fill();
  ctx.fillStyle='#ffffff';
  ctx.font='700 11px Inter, Arial, sans-serif';
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.fillText(ptStr, ptX+ptW/2, ptY+ptH/2+0.5);
  ctx.restore();

  // Repaint only the small running countdown after the price line/price label.
  ctx.save();
  ctx.fillStyle='#272c3a';
  ctx.strokeStyle='rgba(255,255,255,0.08)';
  ctx.lineWidth=1;
  roundRect(ctx,tX2,tY2,tW2,tH2,4);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle='#cbd5e1';
  ctx.font='600 10.5px Inter, Arial, sans-serif';
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.fillText(tStr,tX2+tW2/2,tY2+tH2/2+0.5);
  ctx.restore();

  // ── Fixed Clock & Beginning of Trade Info ──
  const now2=new Date();
  const utc6=new Date(now2.getTime()+6*3600000);
  const utcStr=[utc6.getUTCHours(),utc6.getUTCMinutes(),utc6.getUTCSeconds()].map(v=>String(v).padStart(2,'0')).join(':');
  const ux=56, uy=TIME_H-9;
  ctx.save();
  ctx.fillStyle='#16c76c';
  ctx.beginPath(); ctx.arc(ux+6, uy+7, 3.2, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle='#f1f5f9';
  ctx.font='600 11px Inter, Arial, sans-serif';
  ctx.textAlign='left';
  ctx.textBaseline='alphabetic';
  ctx.fillText(utcStr, ux+14, uy+11);
  ctx.fillStyle='#7d879c';
  ctx.font='500 10px Inter, Arial, sans-serif';
  ctx.fillText('UTC', ux+14, uy+23);
  const infoX=ux+74, infoY=uy+10;
  ctx.fillStyle='#1e88e5';
  ctx.beginPath(); ctx.arc(infoX, infoY, 7.5, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle='#ffffff';
  ctx.font='700 10px Inter, Arial, sans-serif';
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.fillText('i', infoX, infoY+0.5);
  if(beginTradeX > infoX + 20 && beginTradeX < plotW - 70){
    ctx.fillStyle='rgba(148,163,184,0.58)';
    ctx.font='500 10.5px Inter, Arial, sans-serif';
    ctx.textAlign='right';
    ctx.textBaseline='top';
    ctx.fillText('Beginning of trade', beginTradeX-6, TH+12);
  }
  ctx.restore();
  drawIndicatorOverlays(ctx, vis, py, plotW, plotH, TH, STEP, CW);
}

// ── Indicators ──
let activeIndicators = new Set();
function drawIndicatorOverlays(ctx, vis, py, plotW, plotH, TH, STEP, CW){
  if(!activeIndicators || activeIndicators.size===0) return;
  if(typeof py !== 'function') return;
  var all = [...vis];
  var closes = all.map(c=>c.c);
  var n = closes.length;
  if(n<2) return;
  function iToX(i){ return i*STEP + CW/2; }
  activeIndicators.forEach(function(ind){
    ctx.save(); ctx.lineWidth=1.5; ctx.setLineDash([]);
    if(ind==='Moving Average' || ind==='Supertrend'){
      var period=14; var col=ind==='Supertrend'?'#a855f7':'#f0b90b';
      ctx.strokeStyle=col; ctx.beginPath(); var started=false;
      for(var i=period-1; i<n; i++){
        var sum=0; for(var k=0; k<period; k++) sum+=closes[i-k];
        var ma=sum/period; var x=iToX(i); var y=py(ma);
        if(!started){ ctx.moveTo(x,y); started=true; } else ctx.lineTo(x,y);
      }
      ctx.stroke();
    }
    else if(ind==='Bollinger Bands'){
      var per=20, mult=2; ctx.strokeStyle='rgba(24,144,255,0.7)';
      var upper=[], lower=[], mid=[];
      for(var i=per-1; i<n; i++){
        var s=0; for(var k=0; k<per; k++) s+=closes[i-k];
        var m=s/per; var v=0; for(var k=0; k<per; k++) v+=Math.pow(closes[i-k]-m,2);
        var sd=Math.sqrt(v/per);
        upper.push({i,v:m+mult*sd}); lower.push({i,v:m-mult*sd}); mid.push({i,v:m});
      }
      ctx.strokeStyle='rgba(240,185,11,0.5)'; ctx.lineWidth=1;
      ctx.beginPath(); mid.forEach((p,j)=>{ var x=p.i*STEP+CW/2, y=py(p.v); j===0?ctx.moveTo(x,y):ctx.lineTo(x,y); }); ctx.stroke();
      ctx.strokeStyle='rgba(24,144,255,0.7)'; ctx.lineWidth=1.5;
      ctx.beginPath(); upper.forEach((p,j)=>{ var x=p.i*STEP+CW/2, y=py(p.v); j===0?ctx.moveTo(x,y):ctx.lineTo(x,y); }); ctx.stroke();
      ctx.beginPath(); lower.forEach((p,j)=>{ var x=p.i*STEP+CW/2, y=py(p.v); j===0?ctx.moveTo(x,y):ctx.lineTo(x,y); }); ctx.stroke();
    }
    else if(ind==='RSI'){
      var rsiH=Math.min(40, plotH*0.15), rsiY=TH+plotH-rsiH-2, rsiPer=14;
      ctx.fillStyle='rgba(14,17,23,0.7)'; ctx.fillRect(0, rsiY, plotW, rsiH);
      ctx.strokeStyle='rgba(255,255,255,0.06)'; ctx.lineWidth=1; ctx.strokeRect(0, rsiY, plotW, rsiH);
      ctx.fillStyle='#848e9c'; ctx.font='9px monospace'; ctx.textAlign='left';
      ctx.fillText('RSI(14)', 4, rsiY+11);
      var rsiVals=[];
      for(var i=rsiPer; i<n; i++){
        var gains=0, losses=0;
        for(var k=1; k<=rsiPer; k++){
          var d=closes[i-k+1]-closes[i-k];
          if(d>0) gains+=d; else losses-=d;
        }
        var ag=gains/rsiPer, al=losses/rsiPer;
        var rs=al===0?100:ag/al;
        rsiVals.push({i, v:100-(100/(1+rs))});
      }
      ctx.strokeStyle='#a855f7'; ctx.lineWidth=1.5;
      ctx.beginPath();
      rsiVals.forEach((p,j)=>{ var x=p.i*STEP+CW/2; var y=rsiY+rsiH*(1-p.v/100); j===0?ctx.moveTo(x,y):ctx.lineTo(x,y); });
      ctx.stroke();
      ctx.strokeStyle='rgba(255,255,255,0.15)'; ctx.lineWidth=1; ctx.setLineDash([3,3]);
      [70,50,30].forEach(function(level){ var ly=rsiY+rsiH*(1-level/100); ctx.beginPath(); ctx.moveTo(0,ly); ctx.lineTo(plotW,ly); ctx.stroke(); });
      ctx.setLineDash([]);
    }
    else if(ind==='MACD'){
      var macdH=Math.min(40, plotH*0.15), macdY=TH+plotH-macdH-2;
      ctx.fillStyle='rgba(14,17,23,0.7)'; ctx.fillRect(0, macdY, plotW, macdH);
      ctx.fillStyle='#848e9c'; ctx.font='9px monospace'; ctx.textAlign='left';
      ctx.fillText('MACD(12,26,9)', 4, macdY+11);
      function ema(data, period){ var k=2/(period+1), em=data[0], res=[em]; for(var i=1;i<data.length;i++){ em=data[i]*k+em*(1-k); res.push(em); } return res; }
      if(closes.length>26){
        var ema12=ema(closes,12), ema26=ema(closes,26);
        var macdLine=ema12.map((v,i)=>v-ema26[i]);
        var signal=ema(macdLine,9);
        var mn=Math.min.apply(null,macdLine), mx=Math.max.apply(null,macdLine);
        var range=Math.abs(mx-mn)||0.001;
        ctx.strokeStyle='#1890ff'; ctx.lineWidth=1.5;
        ctx.beginPath();
        macdLine.forEach((v,i)=>{ var x=i*STEP+CW/2; var y=macdY+macdH/2-(v/range)*macdH*0.4; i===0?ctx.moveTo(x,y):ctx.lineTo(x,y); });
        ctx.stroke();
        ctx.strokeStyle='#f0b90b'; ctx.lineWidth=1;
        ctx.beginPath();
        signal.forEach((v,i)=>{ var x=i*STEP+CW/2; var y=macdY+macdH/2-(v/range)*macdH*0.4; i===0?ctx.moveTo(x,y):ctx.lineTo(x,y); });
        ctx.stroke();
      }
    }
    ctx.restore();
  });
}

// ── Chart Init ──
function initChart(){
  const el=document.getElementById('chart-cont');
  if(!el){ setTimeout(initChart,200); return; }
  chartCanvas=document.getElementById('main-canvas');
  if(!chartCanvas){
    chartCanvas=document.createElement('canvas');
    chartCanvas.id='main-canvas';
    chartCanvas.style.cssText='position:absolute;top:0;left:0;display:block';
    el.appendChild(chartCanvas);
  }
  chartCtx=chartCanvas.getContext('2d');
  function measure(){
    const dpr=window.devicePixelRatio||1;
    chartW=el.offsetWidth||window.innerWidth;
    chartH=el.offsetHeight;
    if(chartH<80){
      const tb=document.querySelector('.topbar');
      const bn=document.getElementById('bonus-bar');
      const bot=document.querySelector('.trade-bot');
      const nav=document.querySelector('.bnav');
      chartH=window.innerHeight - (tb?tb.offsetHeight:50) - (bn&&bn.style.display!=='none'?bn.offsetHeight:32) - (bot?bot.offsetHeight:220) - (nav?nav.offsetHeight:52);
      chartH=Math.max(chartH,160);
    }
    chartCanvas.width=Math.floor(chartW*dpr);
    chartCanvas.height=Math.floor(chartH*dpr);
    chartCanvas.style.width=chartW+'px';
    chartCanvas.style.height=chartH+'px';
    chartCtx.setTransform(1,0,0,1,0,0);
    chartCtx.scale(dpr,dpr);
  }
  measure();
  buildHistory();
  _restoreOpenTradeMarkers();
  drawChart();
  // Price-axis vertical scaling, like the reference video: drag on the
  // round-number labels/price scale up for larger candles and down for smaller ones.
  let priceAxisScaling=false, priceAxisStartY=0, priceAxisStartScale=1, priceAxisAnchorY=0, priceAxisAnchorPrice=null;
  el.addEventListener('touchstart', function(e){
    if(e.touches.length!==1) return;
    const rect=el.getBoundingClientRect();
    const x=e.touches[0].clientX-rect.left, y=e.touches[0].clientY-rect.top;
    if(x>=chartW-PRICE_W-2){
      priceAxisScaling=true;
      priceScaleAnchorActive=true; priceAxisStartY=y; priceAxisStartScale=targetPriceScale||priceScale||1;
      // Anchor to the exact round-number/price position being touched.
      priceAxisAnchorY=Math.max(TIME_H+4, Math.min(chartH-TIME_H-4, y));
      priceAxisAnchorPrice=_priceAtYForScale(priceAxisAnchorY);
      e.preventDefault(); e.stopPropagation();
    }
  }, {passive:false,capture:true});
  el.addEventListener('touchmove', function(e){
    if(!priceAxisScaling || e.touches.length!==1) return;
    const rect=el.getBoundingClientRect();
    const y=e.touches[0].clientY-rect.top;
    const delta=priceAxisStartY-y;
    // Smooth, broker-like vertical price scale. A 160px drag is about 2x.
    const next=priceAxisStartScale*Math.exp(delta/230);
    setTargetPriceScale(next,priceAxisAnchorY,priceAxisAnchorPrice);
    e.preventDefault(); e.stopPropagation();
  }, {passive:false,capture:true});
  el.addEventListener('touchend', function(e){
    if(priceAxisScaling){priceAxisScaling=false; priceScaleAnchorActive=false; e.preventDefault(); e.stopPropagation();}
  }, {passive:false,capture:true});
  el.addEventListener('touchcancel', function(){priceAxisScaling=false; priceScaleAnchorActive=false;}, {passive:false,capture:true});
  let priceAxisMouse=false, priceAxisMouseY=0, priceAxisMouseScale=1, priceAxisMouseAnchorY=0, priceAxisMouseAnchorPrice=null;
  el.addEventListener('mousedown', function(e){
    const rect=el.getBoundingClientRect(), x=e.clientX-rect.left, y=e.clientY-rect.top;
    if(x>=chartW-PRICE_W-2){
      priceAxisMouse=true;
      priceScaleAnchorActive=true; priceAxisMouseY=y; priceAxisMouseScale=targetPriceScale||priceScale||1;
      priceAxisMouseAnchorY=Math.max(TIME_H+4, Math.min(chartH-TIME_H-4, y));
      priceAxisMouseAnchorPrice=_priceAtYForScale(priceAxisMouseAnchorY);
      e.preventDefault(); e.stopPropagation();
    }
  }, true);
  el.addEventListener('mousemove', function(e){
    if(!priceAxisMouse) return;
    const rect=el.getBoundingClientRect(), y=e.clientY-rect.top;
    const next=priceAxisMouseScale*Math.exp((priceAxisMouseY-y)/230);
    setTargetPriceScale(next,priceAxisMouseAnchorY,priceAxisMouseAnchorPrice);
    e.preventDefault(); e.stopPropagation();
  }, true);
  el.addEventListener('mouseup', function(){priceAxisMouse=false; priceScaleAnchorActive=false;}, true);
  el.addEventListener('mouseleave', function(){priceAxisMouse=false; priceScaleAnchorActive=false;}, true);

  let lastTouchDist=0, touchStartX=0, panStart=0, touchDragActive=false, touchLastDx=0;
  let _dragRaf=0, _dragSeq=0;
  function _beginVisualDrag(){
    _chartDirectDrag=true;
    _dragVisualX=0;
    // Do not transform the whole canvas during a drag. The price/round-number
    // axis is drawn on the same canvas and must stay fixed on the far right.
    if(chartCanvas) chartCanvas.style.transform='translate3d(0,0,0)';
  }
  function _queueDragFrame(){
    if(_dragRaf) return;
    const seq=++_dragSeq;
    _dragRaf=requestAnimationFrame(function(){
      _dragRaf=0;
      if(!_chartDirectDrag || seq!==_dragSeq) return;
      // Draw the newly exposed candles at the display refresh rate. The
      // compositor transform below keeps the finger-to-chart movement 1:1
      // even if this canvas redraw takes longer than a touch event.
      _drawChartCore();
    });
  }
  function _updateVisualDrag(dx){
    dx=Number(dx)||0;
    _dragVisualX=dx;
    const step=getCandleStep();
    const nextPan=_clampPan(panStart+dx/step);
    panOffset=nextPan;
    // The canvas is already rendered at panOffset*step. Only the fractional
    // remainder is handled by the compositor, so movement never doubles.
    // Never apply the residual drag as a CSS transform to the full canvas:
    // that would move the fixed right-side round-number/price labels.
    if(chartCanvas) chartCanvas.style.transform='translate3d(0,0,0)';
    _queueDragFrame();
  }
  function _finishVisualDrag(cancel){
    if(_dragRaf){ cancelAnimationFrame(_dragRaf); _dragRaf=0; }
    _dragSeq++;
    if(cancel) panOffset=panStart;
    _dragVisualX=0;
    touchDragActive=false;
    _chartDirectDrag=false;
    if(chartCanvas) chartCanvas.style.transform='translate3d(0,0,0)';
    drawChart();
  }
  el.addEventListener('touchstart', e=>{
    if(e.touches.length===2){
      if(touchDragActive) _finishVisualDrag(true);
      lastTouchDist=Math.hypot(e.touches[0].clientX-e.touches[1].clientX, e.touches[0].clientY-e.touches[1].clientY);
      const rect=el.getBoundingClientRect();
      e._chartPinchMidX=(e.touches[0].clientX+e.touches[1].clientX)/2-rect.left;
      e._chartPinchMidY=(e.touches[0].clientY+e.touches[1].clientY)/2-rect.top;
      // Zoom must never inherit an old price-axis anchor. The zoom gesture
      // changes candle spacing horizontally; its Y viewport remains centered
      // on the currently visible market range.
      priceScaleAnchorActive=false;
      priceScaleAnchorPrice=null;
      priceScaleAnchorY=null;
      _beginZoomAnchor(e._chartPinchMidX);
    } else if(e.touches.length===1){
      touchStartX=e.touches[0].clientX; panStart=panOffset; touchDragActive=true; touchLastDx=0; _beginVisualDrag();
    }
  }, {passive:true});
  el.addEventListener('touchmove', e=>{
    if(e.touches.length===2){
      const rect=el.getBoundingClientRect();
      const dist=Math.hypot(e.touches[0].clientX-e.touches[1].clientX, e.touches[0].clientY-e.touches[1].clientY);
      const midX=(e.touches[0].clientX+e.touches[1].clientX)/2-rect.left;
      if(lastTouchDist>0){
        const rawRatio=dist/lastTouchDist;
        // Larger pinch steps make zoom-out react immediately instead of lagging.
        const ratio=Math.max(0.80,Math.min(1.24,rawRatio));
        // Keep the pinch midpoint fixed in chart space. This is the key
        // broker-style zoom behavior shown in the reference video.
        setTargetZoom(targetZoom*ratio,midX);
      }
      lastTouchDist=dist;
      e.preventDefault();
    } else if(e.touches.length===1 && touchDragActive){
      const dx=e.touches[0].clientX-touchStartX;
      touchLastDx=dx;
      _updateVisualDrag(dx);
      e.preventDefault();
    }
  }, {passive:false});
  el.addEventListener('touchend', function(e){
    if(e.touches && e.touches.length<2) _endZoomAnchor();
    if(touchDragActive){
      _finishVisualDrag(false);
    }
  }, {passive:true});
  el.addEventListener('touchcancel', function(){
    _endZoomAnchor();
    if(touchDragActive) _finishVisualDrag(true);
  }, {passive:true});
  // UTC+6 clock is intentionally fixed here; it is not draggable.
  window._utcX=60; window._utcY=TIME_H-9;
  let mouseDragging=false, mouseDragX=0, mousePanStart=0, mouseLastDx=0;
  el.addEventListener('mousedown', e=>{
    if(e.button!==0) return;
    mouseDragging=true; _chartDirectDrag=true; mouseDragX=e.clientX; mousePanStart=panOffset; mouseLastDx=0;
    if(chartCanvas) chartCanvas.style.transform='translate3d(0,0,0)';
    el.style.cursor='grabbing';
  });
  el.addEventListener('mousemove', e=>{
    if(!mouseDragging) return;
    const dx=e.clientX-mouseDragX;
    mouseLastDx=dx;
    const step=getCandleStep();
    const nextPan=_clampPan(mousePanStart+dx/step);
    panOffset=nextPan;
    // Keep the right-side price/round-number axis screen-fixed while dragging.
    if(chartCanvas) chartCanvas.style.transform='translate3d(0,0,0)';
    if(!_dragRaf){
      _dragRaf=requestAnimationFrame(function(){
        _dragRaf=0;
        if(mouseDragging) _drawChartCore();
      });
    }
  });
  function _endMouseDrag(cancel){
    if(!mouseDragging) return;
    if(_dragRaf){ cancelAnimationFrame(_dragRaf); _dragRaf=0; }
    panOffset=cancel ? mousePanStart : panOffset;
    mouseDragging=false; _chartDirectDrag=false;
    if(chartCanvas) chartCanvas.style.transform='translate3d(0,0,0)';
    el.style.cursor=cancel?'default':'crosshair';
    drawChart();
  }
  el.addEventListener('mouseup', ()=>_endMouseDrag(false));
  el.addEventListener('mouseleave', ()=>_endMouseDrag(true));
  el.style.cursor='crosshair';
  el.addEventListener('wheel', e=>{
    e.preventDefault();
    const factor=e.deltaY>0?0.93:1.37;
    const rect=el.getBoundingClientRect();
    priceScaleAnchorActive=false;
    priceScaleAnchorPrice=null;
    priceScaleAnchorY=null;
    _endZoomAnchor();
    setTargetZoom(targetZoom*factor,e.clientX-rect.left);
  }, {passive:false});
  if(window.ResizeObserver){ new ResizeObserver(()=>{ measure(); drawChart(); resizeDrawCanvas(); }).observe(el); }
  setTimeout(function(){ initDrawCanvas(); hookDrawOnChart(); }, 200);
  if(!liveRunning) startLiveTick();
}

function loadChartType(type){ currentChartType=type; if(_sharedMarket.enabled)_sharedStop(); _endZoomAnchor(); buildHistory(); panOffset=0; setTargetZoom(zoomLevel); drawChart(); if(fbEnabled) setTimeout(_sharedStart,0); }
function setTF(tf, el){
  document.querySelectorAll('.tf-c').forEach(c=>c.classList.remove('on'));
  el.classList.add('on');
  document.getElementById('tf-lbl').textContent = tf;
  S.tf = tf;
  // FIXED: rebuild history on TF change
  if(typeof tdActive !== 'undefined' && tdActive){
    tdStop(); setTimeout(tdLoad, 200);
  } else {
    if(_sharedMarket.enabled)_sharedStop();
    buildHistory();
    panOffset = 0;
    drawChart();
    if(fbEnabled) setTimeout(_sharedStart,0);
  }
  closeAllPop();
  toast('⏱ Timeframe: '+tf, 'info');
}
function setCT(type,el){
  // Resolve the clicked chart-style row safely on both mouse and mobile touch.
  var validTypes=['candles','area','bars','heikin','line'];
  if(!validTypes.includes(type)) return;
  var row=el && el.closest ? el.closest('.ct-row') : null;
  if(!row) row=document.querySelector('.ct-row[onclick*="setCT(\''+type+'\'"]');
  document.querySelectorAll('#ct-pop .ct-row').forEach(function(r){r.classList.toggle('on',r===row);});
  currentChartType=type;
  try {
    loadChartType(type);
    // Ensure the new rendering mode is painted immediately after the tap.
    requestAnimationFrame(function(){ if(typeof drawChart==='function') drawChart(); });
  } catch(err) {
    console.error('Chart style change failed:',err);
    toast('Chart style could not be changed','error');
    return;
  }
  closeAllPop();
  toast('Chart: '+type,'info');
}
function toggleTFPop(){
  const tf=document.getElementById('tf-pop');
  const ct=document.getElementById('ct-pop');
  ct.style.display='none';
  const o=tf.style.display==='block';
  tf.style.display=o?'none':'block';
  document.getElementById('pop-bg').classList.toggle('on', !o);
}
function toggleCTPop(){
  const ct=document.getElementById('ct-pop');
  const tf=document.getElementById('tf-pop');
  const bg=document.getElementById('pop-bg');
  if(!ct || !tf || !bg) return;
  tf.style.display='none';
  const o=ct.style.display==='block';
  ct.style.display=o?'none':'block';
  bg.classList.toggle('on', !o);
  // On mobile the balance-switcher backdrop can sit above this menu and
  // silently swallow taps. Lower only the backdrop while chart-type choices
  // are open; the chart toolbar/menu then remains the top clickable layer.
  if(!o) bg.style.setProperty('z-index','90','important');
  else bg.style.removeProperty('z-index');
}

window.addEventListener('pagehide',function(){try{_saveChartState();_saveOpenTradesDurable();saveS();}catch(e){}});
// v5 refresh guard: keep a second tiny resume pointer so an Android/WebView reload
// cannot accidentally fall back to the original chart bootstrap.
window.addEventListener('pagehide',function(){try{if(live&&eng)localStorage.setItem('dolby_market_resume_v5',JSON.stringify({key:_chartStateKey(),savedAt:Date.now()}));}catch(e){}});
window.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden'){try{_saveChartState();_saveOpenTradesDurable();saveS();}catch(e){}}});
window.addEventListener('beforeunload',function(){try{_saveChartState();_saveOpenTradesDurable();saveS();}catch(e){}});
document.addEventListener('visibilitychange',function(){
  if(document.visibilityState==='hidden'){
    try{ _saveChartState(); saveS(); }catch(e){}
  }
});

function startLiveTick(){
  // Legacy stub. The single authoritative market clock is installed later in
  // the chart-clock IIFE. Do not create a second 200ms interval here.
  if(liveRunning) return;
  liveRunning=true;
  startLiveTick._legacyDisabled=true;
  return;
  /* legacy interval intentionally disabled
  setInterval(function(){
    var nowMs=Date.now();
    if(_sharedMarket.enabled){
      var nShared=Math.floor(nowMs/1000);
      // Trade settlement is owned ONLY by the millisecond-accurate market clock.
      // This shared/network clock must never settle trades from second-rounded
      // deadlines, otherwise a payout can appear slightly before the countdown ends.
      if(!_sharedMarket.leader && _sharedMarket.lastAppliedAt && live && eng){
        _sharedAdvanceFrom(_sharedMarket.lastAppliedAt);
        _sharedMarket.lastAppliedAt=nowMs;
      }
      if(nShared!==startLiveTick._lastTradeWidgetSec){
        startLiveTick._lastTradeWidgetSec=nShared;
        setTimeout(function(){try{updateActiveTradesWidget();}catch(e){}},0);
      }
      try{ _saveChartState(); }catch(e){}
      // IMPORTANT: chart painting is throttled. A heavy canvas paint must never
      // monopolize the main thread while the user is tapping UP/DOWN repeatedly.
      if(nowMs-startLiveTick._lastDrawMs>=500){
        startLiveTick._lastDrawMs=nowMs;
        requestAnimationFrame(function(){try{drawChart();}catch(e){}});
      }
      return;
    }
    if(!live||!eng)return;
    _sharedTickAndMaybePublish();
    var now=Math.floor(nowMs/1000);
    // Settlement is intentionally NOT performed here. The dedicated 200ms
    // market clock below is the single owner of trade expiry and uses endTimeMs.
    if(now!==startLiveTick._lastTradeWidgetSec){
      startLiveTick._lastTradeWidgetSec=now;
      setTimeout(function(){try{updateActiveTradesWidget();}catch(e){}},0);
    }
    if(nowMs-startLiveTick._lastDrawMs>=500){
      startLiveTick._lastDrawMs=nowMs;
      requestAnimationFrame(function(){try{drawChart();}catch(e){}});
    }
    var ss=Math.floor(nowMs/1000);
    if(ss!==startLiveTick._lastSaveSec){startLiveTick._lastSaveSec=ss;_saveChartState();}
  },200);
}
  */
}

// ── DRAWING ENGINE ──
var drawings=[], drawTool='cursor', drawColors=['#f0b90b','#1890ff','#0ecb81','#ef4444','#a855f7','#ffffff'];
var drawColorIdx=0, drawColor=drawColors[0];
var drawCanvas=null, drawCtx=null, drawActive=false, drawState=null;
function initDrawCanvas(){
  drawCanvas=document.getElementById('draw-canvas');
  if(!drawCanvas) return;
  var chartCont=document.getElementById('chart-cont');
  var W=chartCont.offsetWidth, H=chartCont.offsetHeight;
  drawCanvas.width=W; drawCanvas.height=H;
  drawCanvas.style.width=W+'px'; drawCanvas.style.height=H+'px';
  drawCtx=drawCanvas.getContext('2d');
  drawCanvas.addEventListener('touchstart', onDrawTouchStart, {passive:false});
  drawCanvas.addEventListener('touchmove', onDrawTouchMove, {passive:false});
  drawCanvas.addEventListener('touchend', onDrawTouchEnd, {passive:false});
  drawCanvas.addEventListener('mousedown', onDrawMouseDown);
  drawCanvas.addEventListener('mousemove', onDrawMouseMove);
  drawCanvas.addEventListener('mouseup', onDrawMouseUp);
  redrawAll();
}
function toggleDrawToolbar(){
  var tb=document.getElementById('draw-toolbar');
  if(!tb) return;
  drawActive=!drawActive;
  if(drawActive){
    tb.classList.add('open');
    if(!drawCanvas||!drawCtx) initDrawCanvas();
    drawCanvas.style.display='block';
    drawCanvas.style.pointerEvents='auto';
    var cc=document.getElementById('chart-cont');
    if(cc) cc.style.pointerEvents='none';
    setDrawTool('line');
  } else {
    tb.classList.remove('open');
    drawCanvas.style.display='none';
    drawCanvas.style.pointerEvents='none';
    var cc2=document.getElementById('chart-cont');
    if(cc2) cc2.style.pointerEvents='';
    drawState=null; drawTool='cursor';
    document.querySelectorAll('.dtb').forEach(b=>b.classList.remove('active'));
  }
  var btn=document.getElementById('draw-toggle-btn');
  if(btn) btn.style.color=drawActive?'#1890ff':'';
}
function setDrawTool(tool){
  drawTool=tool;
  document.querySelectorAll('.dtb').forEach(b=>b.classList.remove('active'));
  var el=document.getElementById('dt-'+tool);
  if(el) el.classList.add('active');
  if(drawCanvas) drawCanvas.style.cursor = tool==='cursor'?'default':tool==='erase'?'cell':'crosshair';
  drawState=null;
}
function cycleDtColor(){
  drawColorIdx=(drawColorIdx+1)%drawColors.length;
  drawColor=drawColors[drawColorIdx];
  var dot=document.getElementById('dt-color-dot');
  if(dot) dot.style.background=drawColor;
}
function clearAllDrawings(){ drawings=[]; redrawAll(); updateDrawCount(); }
function updateDrawCount(){
  var el=document.getElementById('draw-count');
  if(el) el.textContent = drawings.length>0 ? drawings.length : '0';
}
function canvasToChart(x,y){
  if(!chartCanvas) return {x:x, y:y};
  var W=chartCanvas.width, H=chartCanvas.height;
  var PW=PRICE_W||60, TH=TIME_H||20;
  var plotW=W-PW, plotH=H-TH;
  var allC=[...candles, live].filter(Boolean);
  var step=getCandleStep?getCandleStep():8;
  var visible=Math.floor(plotW/step);
  var startIdx=Math.max(0, allC.length-visible-(panOffset||0));
  var endIdx=Math.min(allC.length, startIdx+visible+1);
  var vis=allC.slice(startIdx, endIdx);
  if(!vis.length) return {x:x,y:y};
  var hi=Math.max.apply(null, vis.map(c=>c.h||c.c));
  var lo=Math.min.apply(null, vis.map(c=>c.l||c.c));
  var pad=(hi-lo)*0.1||0.001;
  hi+=pad; lo-=pad;
  var price=hi - (y/plotH)*(hi-lo);
  var timeIdx=startIdx + x/step;
  return { price:price, timeIdx:timeIdx, rawX:x, rawY:y };
}
function chartToCanvas(price, timeIdx){
  if(!chartCanvas) return {x:0,y:0};
  var W=chartCanvas.width, H=chartCanvas.height;
  var PW=PRICE_W||60, TH=TIME_H||20;
  var plotW=W-PW, plotH=H-TH;
  var allC=[...candles, live].filter(Boolean);
  var step=getCandleStep?getCandleStep():8;
  var visible=Math.floor(plotW/step);
  var startIdx=Math.max(0, allC.length-visible-(panOffset||0));
  var hi, lo;
  var endIdx=Math.min(allC.length, startIdx+visible+1);
  var vis=allC.slice(startIdx, endIdx);
  if(!vis.length) return {x:0,y:0};
  hi=Math.max.apply(null, vis.map(c=>c.h||c.c));
  lo=Math.min.apply(null, vis.map(c=>c.l||c.c));
  var pad=(hi-lo)*0.1||0.001;
  hi+=pad; lo-=pad;
  var y=((hi-price)/(hi-lo))*plotH;
  var timerW=48, timerGap=10;
  var timerX=Math.max(4, plotW-timerW-6);
  var rightLiveX=Math.max(step/2+6, timerX-timerGap-step/2);
  var centerLiveX=Math.max(step/2+6, Math.min(plotW-step/2-6, plotW*0.50));
  var maxZoom=(typeof MAX_ZOOM!=='undefined'?MAX_ZOOM:4.0);
  var zp=Math.max(0,Math.min(1,((zoomLevel||0.22)-0.22)/(maxZoom-0.22)));
  var zcb=Math.pow(zp,0.95);
  var zoomLiveX=rightLiveX+(centerLiveX-rightLiveX)*zcb;
  var maxPanShift=Math.max(0, timerX-timerGap-zoomLiveX-step/2);
  var panShift=Math.min(maxPanShift, Math.max(0, Math.round((panOffset||0)*step)));
  var liveX=Math.min(timerX-timerGap-step/2, zoomLiveX+panShift);
  var x=liveX - (vis.length - 1 - (timeIdx-startIdx))*step;
  return {x:x, y:y};
}
function getTouchPos(e){ var rect=drawCanvas.getBoundingClientRect(); var t=e.touches[0]; return {x:t.clientX-rect.left, y:t.clientY-rect.top}; }
function getMousePos(e){ var rect=drawCanvas.getBoundingClientRect(); return {x:e.clientX-rect.left, y:e.clientY-rect.top}; }
function onDrawStart(pos){
  if(drawTool==='cursor'){ onDrawSelect(pos); return; }
  if(drawTool==='erase'){ onDrawErase(pos); return; }
  var pt=canvasToChart(pos.x, pos.y);
  drawState={ tool:drawTool, color:drawColor, x1:pos.x, y1:pos.y, x2:pos.x, y2:pos.y, price1:pt.price, timeIdx1:pt.timeIdx };
}
function onDrawSelect(pos){ var hit=findDrawingAt(pos.x,pos.y); selectedDraw=hit; }
function onDrawErase(pos){ var idx=drawings.findIndex(d=>isNearDrawing(d,pos.x,pos.y)); if(idx!==-1){ drawings.splice(idx,1); redrawAll(); updateDrawCount(); } }
function onDrawMove(pos){
  if(!drawState) return;
  drawState.x2=pos.x; drawState.y2=pos.y;
  var pt=canvasToChart(pos.x,pos.y);
  drawState.price2=pt.price; drawState.timeIdx2=pt.timeIdx;
  redrawAll(); renderDrawInProgress();
}
function onDrawEnd(pos){
  if(!drawState) return;
  drawState.x2=pos.x; drawState.y2=pos.y;
  var pt=canvasToChart(pos.x,pos.y);
  drawState.price2=pt.price; drawState.timeIdx2=pt.timeIdx;
  var dx=drawState.x2-drawState.x1, dy=drawState.y2-drawState.y1;
  if(Math.sqrt(dx*dx+dy*dy)>5){ drawings.push(Object.assign({}, drawState)); updateDrawCount(); }
  drawState=null; redrawAll();
}
function onDrawTouchStart(e){ e.preventDefault(); e.stopPropagation(); if(e.touches.length>0) onDrawStart(getTouchPos(e)); }
function onDrawTouchMove(e){ e.preventDefault(); e.stopPropagation(); if(e.touches.length>0) onDrawMove(getTouchPos(e)); }
function onDrawTouchEnd(e){ e.preventDefault(); e.stopPropagation(); var rect=drawCanvas.getBoundingClientRect(); var t=e.changedTouches[0]; if(t) onDrawEnd({x:t.clientX-rect.left, y:t.clientY-rect.top}); }
var _mouseDown=false;
function onDrawMouseDown(e){ _mouseDown=true; onDrawStart(getMousePos(e)); }
function onDrawMouseMove(e){ if(_mouseDown) onDrawMove(getMousePos(e)); }
function onDrawMouseUp(e){ if(_mouseDown){ _mouseDown=false; onDrawEnd(getMousePos(e)); } }
function redrawAll(){
  if(!drawCtx||!drawCanvas) return;
  drawCtx.clearRect(0,0,drawCanvas.width,drawCanvas.height);
  drawings.forEach(d=>{ renderDrawing(d,false); });
}
function renderDrawInProgress(){
  if(!drawState||!drawCtx) return;
  renderDrawing(drawState,true);
}
function renderDrawing(d, inProgress){
  var ctx=drawCtx;
  var W=drawCanvas.width, H=drawCanvas.height;
  ctx.save();
  ctx.strokeStyle=d.color||'#f0b90b';
  ctx.fillStyle=(d.color||'#f0b90b')+'22';
  ctx.lineWidth=1.5;
  ctx.setLineDash(inProgress?[4,4]:[]);
  var x1=d.x1, y1=d.y1, x2=d.x2, y2=d.y2;
  if(d.price1 !== undefined && d.timeIdx1 !== undefined && !inProgress){
    var c1=chartToCanvas(d.price1, d.timeIdx1);
    var c2=chartToCanvas(d.price2 || d.price1, d.timeIdx2 || d.timeIdx1);
    if(d.tool!=='hline' && d.tool!=='vline'){ x1=c1.x; y1=c1.y; x2=c2.x; y2=c2.y; }
    else if(d.tool==='hline'){ x1=0; x2=W-(PRICE_W||60); y1=y2=c1.y; }
    else if(d.tool==='vline'){ x1=x2=c1.x; y1=0; y2=H-(TIME_H||20); }
  } else if(d.tool==='hline'){ x1=0; x2=W-(PRICE_W||60); }
  else if(d.tool==='vline'){ x1=x2=d.x1; y1=0; y2=H-(TIME_H||20); }
  ctx.beginPath();
  if(d.tool==='line'){
    ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
    ctx.beginPath(); ctx.arc(x1,y1,3,0,Math.PI*2); ctx.fillStyle=d.color; ctx.fill();
    ctx.beginPath(); ctx.arc(x2,y2,3,0,Math.PI*2); ctx.fill();
  } else if(d.tool==='hline'){
    ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
    var price=d.price1||0; ctx.font='10px monospace'; ctx.fillStyle=d.color;
    ctx.fillText(price.toFixed(5), x2-55, y1-3);
  } else if(d.tool==='vline'){
    ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
  } else if(d.tool==='rect'){
    ctx.rect(x1,y1,x2-x1,y2-y1); ctx.stroke(); ctx.fill();
  }
  ctx.restore();
}
function isNearDrawing(d,mx,my,threshold){
  threshold=threshold||8;
  var x1=d.x1,y1=d.y1,x2=d.x2,y2=d.y2;
  if(d.tool==='hline'){ return Math.abs(my-y1)<threshold; }
  if(d.tool==='vline'){ return Math.abs(mx-x1)<threshold; }
  var dx=x2-x1, dy=y2-y1, len=Math.sqrt(dx*dx+dy*dy);
  if(len<1) return false;
  var dist=Math.abs(dy*mx-dx*my+x2*y1-y2*x1)/len;
  return dist<threshold;
}
function findDrawingAt(mx,my){ for(var i=drawings.length-1;i>=0;i--){ if(isNearDrawing(drawings[i],mx,my)) return drawings[i]; } return null; }
function resizeDrawCanvas(){
  if(!drawCanvas) return;
  var el=document.getElementById('chart-cont');
  if(!el) return;
  drawCanvas.width=el.offsetWidth; drawCanvas.height=el.offsetHeight;
  drawCanvas.style.width=el.offsetWidth+'px'; drawCanvas.style.height=el.offsetHeight+'px';
  redrawAll();
}
var _origDrawChart=null;
function hookDrawOnChart(){
  if(_origDrawChart) return;
  var _orig=drawChart;
  drawChart=function(){ _orig(); if(drawActive && drawings.length>0) setTimeout(redrawAll,16); };
  _origDrawChart=_orig;
}
var _subToolsOpen=false;
function toggleChartSubTools(){
  _subToolsOpen=!_subToolsOpen;
  var sub=document.getElementById('chart-sub-tools');
  var btn=document.getElementById('lb-threedot');
  var tfBtn=document.getElementById('tf-lbl');
  var tfPop=document.getElementById('tf-pop');
  var ctPop=document.getElementById('ct-pop');
  var popBg=document.getElementById('pop-bg');
  if(sub) sub.classList.toggle('open', _subToolsOpen);
  if(btn) btn.classList.toggle('active-tool', _subToolsOpen);
  if(tfBtn) tfBtn.classList.toggle('active-tool', _subToolsOpen);
  if(_subToolsOpen){
    /* Open the candle timeframe choices immediately with the three-dot tools. */
    if(ctPop) ctPop.style.display='none';
    if(tfPop) tfPop.style.display='block';
    if(popBg) popBg.classList.add('on');
  }else{
    if(tfPop) tfPop.style.display='none';
    if(ctPop) ctPop.style.display='none';
    if(popBg) popBg.classList.remove('on');
  }
}

// ── TIMER ──
let timerTabMode='timer';

// Keep the selected TIMER option when the page is refreshed/reconnected.
// This only persists the user's timer choice; it does not change any UI layout.
const TIMER_SELECTION_KEY='qx_selected_timer_v1';
// TIME mode can optionally follow the first (next valid) TIME box automatically.
// This is persisted so the behaviour continues even while the popup is closed.
let timeAutoFirstSelected=false;
function _getAutoTimeFirst(){
  const now=new Date();
  const bd=new Date(now.getTime()+6*60*60*1000);
  const h=bd.getUTCHours(), mm=bd.getUTCMinutes(), sec=bd.getUTCSeconds();
  // Before 30 seconds: next minute. From 30 seconds onward: skip the nearly
  // finished minute and follow the following minute, leaving at least 30s.
  let total=h*60+mm+(sec>=30?2:1);
  total=((total%1440)+1440)%1440;
  return `${String(Math.floor(total/60)).padStart(2,'0')}:${String(total%60).padStart(2,'0')}`;
}
function restoreTimerSelection(){
  try{
    const saved=JSON.parse(localStorage.getItem(TIMER_SELECTION_KEY)||'null');
    if(!saved || !saved.value) return;
    const input=document.getElementById('timer-inp');
    if(saved.mode==='time'){
      timerTabMode='time';
      timeAutoFirstSelected=saved.autoFirst===true;
      if(input) input.value=timeAutoFirstSelected?_getAutoTimeFirst():String(saved.value);
      document.querySelectorAll('.timer-tab').forEach((t,i)=>t.classList.toggle('on',i===1));
    }else if(saved.mode==='timer'){
      timerTabMode='timer';
      timeAutoFirstSelected=false;
      if(input) input.value=String(saved.value);
      document.querySelectorAll('.timer-tab').forEach((t,i)=>t.classList.toggle('on',i===0));
    }
  }catch(_e){}
}
function saveTimerSelection(value,mode,autoFirst){
  try{
    if(mode==='timer' && value) {
      localStorage.setItem(TIMER_SELECTION_KEY,JSON.stringify({mode:'timer',value:String(value)}));
    }else if(mode==='time' && value){
      localStorage.setItem(TIMER_SELECTION_KEY,JSON.stringify({mode:'time',value:String(value),autoFirst:autoFirst===true}));
    }
  }catch(_e){}
}
function syncAutoTimeSelection(){
  if(timerTabMode!=='time' || !timeAutoFirstSelected) return;
  const input=document.getElementById('timer-inp');
  if(!input) return;
  const next=_getAutoTimeFirst();
  if(String(input.value)!==next){
    input.value=next;
    saveTimerSelection(next,'time',true);
  }
  // If the popup is open, refresh its cells too. If it is closed, only the
  // selected field changes; no popup is opened or forced on the user.
  const pop=document.getElementById('timer-pop');
  if(pop && pop.style.display!=='none') genTimerCells('time');
}

function openTimerPop(){
  genTimerCells(timerTabMode);
  const pop=document.getElementById('timer-pop');
  const box=pop&&pop.querySelector('.timer-box');
  const field=document.getElementById('timer-inp');
  if(!pop||!box||!field) return;
  pop.style.display='block';
  requestAnimationFrame(()=>{
    const r=field.closest('.qx-field-wrap')?.getBoundingClientRect() || field.getBoundingClientRect();
    const bw=Math.min(195,Math.max(0,window.innerWidth-18));
    box.style.width=bw+'px';
    box.style.minWidth=bw+'px';
    box.style.maxWidth=bw+'px';
    const bh=box.getBoundingClientRect().height;
    let left=r.left-9;
    let top=r.top-bh-12;
    if(left+bw>window.innerWidth-9) left=window.innerWidth-9-bw;
    if(left<9) left=9;
    if(top<8) top=8;
    box.style.left=Math.round(left)+'px';
    box.style.top=Math.round(top)+'px';
    box.style.bottom='auto';
  });
}
function closeTimerPop(){ document.getElementById('timer-pop').style.display='none'; }
function switchTimerTab(m,el){ timerTabMode=m; document.querySelectorAll('.timer-tab').forEach(t=>t.classList.remove('on')); el.classList.add('on'); genTimerCells(m); }
function genTimerCells(m){
  const g=document.getElementById('timer-grid');
  if(!g) return;
  const currentValue=String(document.getElementById('timer-inp')?.value||'');
  if(m==='timer'){
    const opts=[['00:00:05','00:05'],['00:00:10','00:10'],['00:00:15','00:15'],['00:00:30','00:30'],['00:01:00','01:00'],['00:02:00','02:00'],['00:05:00','05:00'],['00:10:00','10:00'],['00:15:00','15:00'],['00:30:00','30:00'],['01:00:00','01:00:00'],['02:00:00','02:00:00']];
    g.innerHTML=opts.map(x=>`<div class="timer-c${currentValue===x[0]?' on':''}" onclick="pickTimer('${x[0]}',this)">${x[1]}</div>`).join('');
  } else {
    // TIME mode is always based on Bangladesh time (UTC+6), matching the
    // UTC+6 clock shown on the chart. The list is rebuilt from the real
    // current minute whenever the popup opens, so stale times cannot appear.
    const now=new Date();
    const bd=new Date(now.getTime()+6*60*60*1000);
    const h=bd.getUTCHours(), m2=bd.getUTCMinutes(), sec=bd.getUTCSeconds();
    const firstOffset=(sec>=30?2:1);
    const add=(mn)=>{ let total=h*60+m2+mn; total%=1440; return `${String(Math.floor(total/60)).padStart(2,'0')}:${String(total%60).padStart(2,'0')}`; };
    const times=[add(firstOffset),add(firstOffset+1),add(firstOffset+2),add(firstOffset+4),add(firstOffset+9),add(firstOffset+14),add(firstOffset+19),add(firstOffset+29),add(firstOffset+59),add(firstOffset+89),add(firstOffset+119),add(firstOffset+179)];
    const selectedValue=timeAutoFirstSelected?_getAutoTimeFirst():currentValue;
    g.innerHTML=times.map(t=>`<div class="timer-c${selectedValue===t?' on':''}" onclick="pickTimer('${t}',this)">${t}</div>`).join('');
  }
}
function pickTimer(t,el){
  document.querySelectorAll('#timer-grid .timer-c').forEach(c=>c.classList.remove('on'));
  if(el) el.classList.add('on');
  const input=document.getElementById('timer-inp');
  if(input) input.value=t;
  if(timerTabMode==='time'){
    // The first TIME box is a moving selection. Once chosen, it automatically
    // follows the first valid box as the running minute advances. Other TIME
    // boxes remain fixed until the user explicitly selects another one.
    timeAutoFirstSelected=!!el && el.parentElement && el===el.parentElement.querySelector('.timer-c');
    if(timeAutoFirstSelected) t=_getAutoTimeFirst();
  }else{
    timeAutoFirstSelected=false;
  }
  if(input) input.value=t;
  saveTimerSelection(t,timerTabMode,timeAutoFirstSelected);
  closeTimerPop();
}

// ── CLOCK ──
function startClock(){
  const tick=()=>{ const el=document.getElementById('utc-clock'); const n=new Date(); const str=[n.getUTCHours(),n.getUTCMinutes(),n.getUTCSeconds()].map(v=>String(v).padStart(2,'0')).join(':'); if(el) el.textContent=str; };
  tick(); setInterval(tick,1000);
}
// Keep a previously selected first TIME box synchronized with the running
// minute even when the TIME popup is closed. The switch happens at :30, so
// the selected expiry never drops into the final 30 seconds.
setInterval(syncAutoTimeSelection,1000);
// Restore the exact last selected market without overwriting it during bootstrap.
try{
  _restoreSelectedMarket();
  // Do not overwrite a previously saved market during bootstrap.
  // The selected market is persisted immediately only by selectAsset/pagehide.
}catch(e){}


// ── DIRECT FLAG IMAGES ──
function _flagCode(flag){
  if(!flag) return '';
  const cps=[...flag].map(c=>c.codePointAt(0));
  if(cps.length!==2 || cps.some(c=>c<0x1F1E6||c>0x1F1FF)) return '';
  return cps.map(c=>String.fromCharCode(97+(c-0x1F1E6))).join('');
}
function _flagHtml(flag, cls){
  if(/^https?:\/\//i.test(flag||'')) return `<img class="${cls}" src="${flag}" alt="" draggable="false">`;
  const code=_flagCode(flag);
  if(code) return `<img class="${cls}" src="https://flagcdn.com/w40/${code}.png" alt="" draggable="false">`;
  return flag ? `<span class="${cls} ${cls}-text">${flag}</span>` : '';
}
function _setSelectedFlags(a){
  const wrap=document.querySelector('.a-flags-selected');
  if(!wrap) return;
  // Restore the original circular flag images beside the selected market.
  // Keep the same compact overlapping layout used in the market list.
  const f1=(a&&a.f1)||'';
  const f2=(a&&a.f2)||'';
  wrap.innerHTML=`${_flagHtml(f1,'a-flag')}${f2?_flagHtml(f2,'a-flag2'):''}`;
}

// ── ASSET LIST ──
function initAssetList(cat){
  const list=document.getElementById('asset-list');
  if(!list) return;
  const selectedName=String((S && S.asset && S.asset.name) || '');
  list.innerHTML=(ASSETS[cat]||[]).map((a,i)=>{
    const selected=selectedName && a && a.name===selectedName;
    return `
    <div class="a-row${selected?' selected-market':''}" onclick="selectAsset(${i},'${cat}')">
      <button style="background:none;border:none;cursor:pointer;padding:0;color:var(--gold);font-size:14px" onclick="event.stopPropagation();this.style.opacity=this.style.opacity==='0.3'?'1':'0.3'">${selected?'★':'☆'}</button>
      <div class="a-flags">${_flagHtml(a.f1,'af1')}${a.f2?_flagHtml(a.f2,'af2'):''}</div>
      <div class="a-info"><div class="a-nm">${a.name}</div><div class="a-pr">Profit 1+ min <span>${Number(a.pay1!=null?a.pay1:a.pay)||0}%</span>   5+ min <span>${Number(a.pay5!=null?a.pay5:Math.min(Number(a.pay||0)+2,93))||0}%</span></div></div>
      <span class="a-chg ${a.up?'up':'dn'}">${a.up?'▲':'▼'} ${a.chg}</span>
    </div>`;
  }).join('');
}
function assetTab(cat,el){
  document.querySelectorAll('.cat-tab').forEach(t=>t.classList.remove('on'));
  el.classList.add('on');
  S.assetTab=cat;
  STORE.selectedAssetTab=cat;
  try{ saveStore(STORE); }catch(e){}
  document.getElementById('asset-search').value='';
  initAssetList(cat);
}
function selectAsset(idx,cat){
  const a=ASSETS[cat][idx];
  S.asset=a;
  S.assetTab=cat;
  // Persist immediately in both global and user-scoped storage.
  _persistSelectedMarket(a,cat);
  // Markers stay stored for their own markets, but only the active market is rendered.
  openTradeMarkers = openTradeMarkers.filter(m => !m.tradeRef || m.tradeRef.status === 'open');
  _setSelectedFlags(a);
  document.getElementById('sel-name').textContent=a.name.length>14?a.name.substring(0,13)+'...':a.name;
  document.getElementById('sel-pay').textContent=Number(a.pay1!=null?a.pay1:a.pay)+'%';
  updatePayout();
  closeOv('asset-page');
  if(typeof tdActive!=='undefined' && tdActive){ tdStop(); setTimeout(tdLoad,300); }
  else {
    if(_sharedMarket.enabled)_sharedStop();
    panOffset=0; liveDragOffsetX=0; priceScale=1; targetPriceScale=1;
    priceScaleAnchorPrice=null; priceScaleAnchorY=null;
    _lastPriceViewportMin=null; _lastPriceViewportMax=null; _lastPriceViewportBaseRange=null; _lastPriceViewportRawRange=null;
    buildHistory();
    if(fbEnabled) setTimeout(_sharedStart,0);
  }
  drawChart();
  toast('Selected: '+a.name,'info');
}
function selectAssetByName(name,cat){
  const list=ASSETS[cat]||[];
  const idx=list.findIndex(function(a){return a&&a.name===name;});
  if(idx>=0) selectAsset(idx,cat);
}
function filterAssets(q){
  const cat=S.assetTab;
  const list=document.getElementById('asset-list');
  if(!q){ initAssetList(cat); return; }
  const filtered=(ASSETS[cat]||[]).filter(a=>a.name.toLowerCase().includes(q.toLowerCase()));
  list.innerHTML=filtered.map((a)=>`
    <div class="a-row" onclick="selectAssetByName(${JSON.stringify(a.name)},'${cat}')">
      <button style="background:none;border:none;cursor:pointer;padding:0;color:var(--gold);font-size:14px">☆</button>
      <div class="a-flags">${_flagHtml(a.f1,'af1')}</div>
      <div class="a-info"><div class="a-nm">${a.name}</div><div class="a-pr">Profit 1+ <span>${Number(a.pay1!=null?a.pay1:a.pay)||0}%</span> · 5+ <span>${Number(a.pay5!=null?a.pay5:a.pay)||0}%</span></div></div>
      <span class="a-chg ${a.up?'up':'dn'}">${a.chg}</span>
    </div>`).join('');
}

// ── TRADING ──
let investMode='amount';
// Dollar entry is stored separately from the calculated value used in
// Percentage mode, and is scoped to the signed-in account on this device.
let dollarInvestAmount=1;
function _investmentAmountKey(email){
  return 'qx_entry_dollar_amount_'+String(email||'').trim().toLowerCase().replace(/[^a-z0-9]/g,'_');
}
function _saveAccountInvestmentAmount(value){
  try{
    var email=String((STORE&& (STORE.currentUserEmail||STORE.loggedIn))||'').trim().toLowerCase();
    var amount=Number(value);
    if(!email || !Number.isFinite(amount) || amount<1) return false;
    dollarInvestAmount=Math.round(amount*100)/100;
    localStorage.setItem(_investmentAmountKey(email),String(dollarInvestAmount));
    return true;
  }catch(e){ return false; }
}
function _loadAccountInvestmentAmount(email){
  try{
    var em=String(email||((STORE&&(STORE.currentUserEmail||STORE.loggedIn))||'')).trim().toLowerCase();
    var raw=em?localStorage.getItem(_investmentAmountKey(em)):null;
    var amount=raw===null?1:Number(raw);
    if(!Number.isFinite(amount)||amount<1) amount=1;
    dollarInvestAmount=Math.round(amount*100)/100;
    if(investMode!=='percent') S.invest=dollarInvestAmount;
    var inp=document.getElementById('invest-inp');
    if(inp && investMode!=='percent'){
      inp.value=String(dollarInvestAmount); inp.min='1'; inp.removeAttribute('max'); inp.step='0.01'; inp.dataset.mode='amount';
      var unit=document.getElementById('invest-unit'); if(unit) unit.textContent='$';
      // The amount field has a deliberately compact, dynamic width. Recalculate
      // it after restoring the saved value so large amounts (e.g. 50000) are not
      // visually clipped to their first digit on the initial refresh paint.
      var _syncRestoredAmount=function(){
        try{
          if(typeof window.syncInvestmentAmountNoJumpV88==='function') window.syncInvestmentAmountNoJumpV88();
          else if(typeof window.syncInvestmentAmountStableV87==='function') window.syncInvestmentAmountStableV87();
        }catch(_eAmountWidth){}
      };
      _syncRestoredAmount();
      if(typeof requestAnimationFrame==='function') requestAnimationFrame(_syncRestoredAmount);
      setTimeout(_syncRestoredAmount,0);
    }
    return dollarInvestAmount;
  }catch(e){ dollarInvestAmount=1; return 1; }
}
function toggleInvestMode(){
  if(investMode==='amount'){
    var currentInput=document.getElementById('invest-inp');
    var currentAmount=Number(currentInput&&currentInput.value!==''?currentInput.value:S.invest);
    if(Number.isFinite(currentAmount)&&currentAmount>=1) _saveAccountInvestmentAmount(currentAmount);
    investMode='percent';
  }else{
    investMode='amount';
  }
  const inp=document.getElementById('invest-inp');
  const unit=document.getElementById('invest-unit');
  if(!inp) return;
  if(investMode==='percent'){
    inp.type='number'; inp.min='1'; inp.max='100'; inp.step='1';
    inp.value=Math.min(100,Math.max(1,Math.round((S.invest/Math.max(S.bals[S.acc],1))*100)));
    inp.dataset.mode='percent';
    if(unit) unit.textContent='%';
  }else{
    // Restore the last user-selected dollar amount instead of resetting to $1.
    S.invest=dollarInvestAmount;
    inp.value=String(dollarInvestAmount);
    inp.min='1'; inp.removeAttribute('max'); inp.step='0.01';
    inp.dataset.mode='amount';
    if(unit) unit.textContent='$';
  }
  const tradeBot=document.querySelector('.trade-bot');
  const investSummary=document.getElementById('investment-summary-row');
  if(tradeBot) tradeBot.classList.toggle('percent-investment-open',investMode==='percent');
  if(investSummary) investSummary.setAttribute('aria-hidden',investMode==='percent'?'false':'true');
  updatePayout();
  if(typeof window.syncInvestmentAmountStableV87==='function') requestAnimationFrame(window.syncInvestmentAmountStableV87);
}
function changeAmt(d){
  if(investMode==='percent'){
    const inp=document.getElementById('invest-inp');
    const pct=Math.min(100,Math.max(1,(parseInt(inp.value)||1)+d));
    inp.value=pct;
    S.invest=Math.round((S.bals[S.acc]*pct/100)*100)/100;
  }else{
    dollarInvestAmount=Math.max(1,Math.round((Number(dollarInvestAmount)||1)+d));
    S.invest=dollarInvestAmount;
    _saveAccountInvestmentAmount(dollarInvestAmount);
    const inp=document.getElementById('invest-inp');
    if(inp){ inp.value=S.invest; inp.removeAttribute('max'); inp.min='1'; inp.step='0.01'; }
  }
  updatePayout();
  if(typeof window.syncInvestmentAmountStableV87==='function') requestAnimationFrame(window.syncInvestmentAmountStableV87);
}
document.addEventListener('input', e=>{
  if(e.target.id==='invest-inp'){
    if(investMode==='percent'){
      const pct=Math.min(100,Math.max(1,parseFloat(e.target.value)||1));
      e.target.value=pct;
      S.invest=Math.max(1,Math.round((S.bals[S.acc]*pct)/100));
    }else{
      // Dollar mode accepts the exact entered dollar value, including cents.
      // Keep the field editable without imposing a separate artificial cap.
      if(e.target.value==='') return;
      const raw=String(e.target.value).replace(/[^0-9.]/g,'');
      const parts=raw.split('.');
      const normalized=parts.length>1 ? parts[0]+'.'+parts.slice(1).join('') : raw;
      const n=normalized===''?0:parseFloat(normalized);
      if(Number.isFinite(n) && n>=1){
        S.invest=Math.round(n*100)/100;
        dollarInvestAmount=S.invest;
        _saveAccountInvestmentAmount(dollarInvestAmount);
        e.target.value=S.invest;
      }
      e.target.min='1';
      e.target.removeAttribute('max');
    }
    updatePayout();
  }
});
document.addEventListener('focusin', e=>{
  if(e.target.id==='invest-inp' && investMode==='amount'){
    // Select the existing amount so typing immediately replaces it.
    requestAnimationFrame(()=>{ try{ e.target.select(); }catch(_e){} });
  }
});
document.addEventListener('blur', e=>{
  if(e.target.id==='invest-inp' && investMode==='amount'){
    let n=parseFloat(String(e.target.value||'').replace(/[^0-9.]/g,''));
    if(!Number.isFinite(n)||n<1) n=1;
    n=Math.round(n*100)/100;
    e.target.value=n;
    e.target.min='1';
    e.target.removeAttribute('max');
    S.invest=n;
    dollarInvestAmount=n;
    _saveAccountInvestmentAmount(dollarInvestAmount);
    updatePayout();
  }
},true);
function updatePayout(){
  const v=S.invest*(1+S.asset.pay/100);
  const el=document.getElementById('pay-val');
  if(el) el.textContent=v.toFixed(2)+' $';
  const investSummary=document.getElementById('invest-summary-val');
  if(investSummary) investSummary.textContent=Number(S.invest||0).toFixed(2)+' $';
  const tradeBot=document.querySelector('.trade-bot');
  if(tradeBot) tradeBot.classList.toggle('percent-investment-open',investMode==='percent');
}
function _formatTradeRemaining(sec){
  sec=Math.max(0,Math.floor(Number(sec)||0));
  var h=Math.floor(sec/3600), m=Math.floor((sec%3600)/60), s=sec%60;
  if(h>0) return String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')+':'+String(s).padStart(2,'0');
  if(m>0) return String(m)+':'+String(s).padStart(2,'0');
  return '00:'+String(s).padStart(2,'0');
}
function _getActiveAccountTrades(){
  var acc=(S&&S.acc==='demo')?'demo':'live';
  return (S&&Array.isArray(S.openTrades)?S.openTrades:[]).filter(function(t){
    return t && t.status==='open' && (t.acc||'live')===acc;
  }).sort(function(a,b){return Number(a.endTime||0)-Number(b.endTime||0);});
}
function _tradeLiveState(t){
  var cur=Number(S.price||0), entry=Number(t.price||t.entryPrice||0);
  if(!entry || !cur) return 'neutral';
  if(t.dir==='up') return cur>entry?'profit':(cur<entry?'loss':'neutral');
  return cur<entry?'profit':(cur>entry?'loss':'neutral');
}
var tradeBoxDismissedResults={};
function _getLatestAccountResult(acc){
  acc=(acc==='demo')?'demo':'live';
  return (S&&Array.isArray(S.closedTrades)?S.closedTrades:[]).find(function(t){
    return t && (t.status==='win'||t.status==='loss'||t.status==='cancelled') && (t.acc||'live')===acc;
  })||null;
}
function dismissTradeBoxResult(id,acc){
  acc=(acc==='demo')?'demo':'live';
  tradeBoxDismissedResults[acc]=String(id);
  renderActiveTradesWidget();
}
function _renderTradeBoxResult(acc){
  var t=_getLatestAccountResult(acc);
  if(!t || tradeBoxDismissedResults[acc]===String(t.id)) return '';
  var win=t.status==='win';
  var amount=Number(t.amount||0);
  var pnl=win ? amount*(Number(t.pay||80)/100) : (t.status==='cancelled' ? Number(t.refundAmount||0)-amount : -amount);
  var market=String(t.asset||'').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  var stamp=String(t.closedAt||'');
  return '<div class="trade-box-result '+(win?'win':'loss')+'" data-result-id="'+String(t.id)+'">'+
    '<div class="trade-box-result-copy"><div class="trade-box-result-title">RESULT (P/L)</div>'+ 
    '<div class="trade-box-result-market">'+market+' · '+(win?'PROFIT':'LOSS')+' · Entry $'+amount.toFixed(2)+'</div>'+ 
    '<div class="trade-box-result-amount">'+(pnl>=0?'+':'−')+'$'+Math.abs(pnl).toFixed(2)+(t.status==='cancelled'?' · refund $'+Number(t.refundAmount||0).toFixed(2):'')+'</div>'+ 
    '<div class="trade-box-result-time">'+stamp+'</div></div>'+ 
    '<button class="trade-box-result-close" type="button" aria-label="Close result" onclick="dismissTradeBoxResult('+JSON.stringify(String(t.id))+','+JSON.stringify(acc)+')">×</button>'+
    '</div>';
}
function _cancelledTradeKey(){ try{return 'dolby_cancelled_trades_'+String(STORE.currentUserEmail||STORE.loggedIn||'guest').replace(/[^a-z0-9]/gi,'_').toLowerCase();}catch(e){return 'dolby_cancelled_trades_guest';} }
function _loadCancelledTradeIds(){ try{var a=JSON.parse(localStorage.getItem(_cancelledTradeKey())||'[]'); return Array.isArray(a)?a.map(String):[];}catch(e){return [];} }
function _rememberCancelledTrade(id){ try{var a=_loadCancelledTradeIds(); id=String(id); if(a.indexOf(id)<0)a.unshift(id); a=a.slice(0,100); localStorage.setItem(_cancelledTradeKey(),JSON.stringify(a));}catch(e){} }
function _isCancelledTrade(id){ return _loadCancelledTradeIds().indexOf(String(id))>=0; }
function _tradeOpenedMs(t){ var x=Number(t&&t.openedAtMs||0); if(x>0)return x; var sec=Number(t&&t.openTime||0); return sec>0 ? (sec<100000000000?sec*1000:sec) : 0; }
function _canCancelTrade(t){ var total=Number(t&&t.durationSec||0), opened=_tradeOpenedMs(t); return total>=60 && opened>0 && Date.now()-opened<20000 && !(t&&t.status!=='open'); }
function renderActiveTradesWidget(){
  var countEl=document.getElementById('active-trade-count');
  var headEl=document.getElementById('active-trade-head-count');
  var listEl=document.getElementById('active-trade-list');
  if(!countEl||!listEl)return;
  var trades=_getActiveAccountTrades();
  trades.forEach(function(t){ if(_canCancelTrade(t)) _scheduleCancelBarExpiry(t); });
  countEl.textContent=String(trades.length);
  if(headEl)headEl.textContent=String(trades.length);
  if(!trades.length){
    var emptyDate=new Date().toLocaleDateString(undefined,{day:'2-digit',month:'long',year:'numeric'}).toUpperCase();
    listEl.innerHTML='<div class="active-trade-date-head">'+emptyDate+' <span>0</span></div><div class="active-trade-empty">No active trades</div>';
    return;
  }
  var now=Math.floor(Date.now()/1000);
  var nowMs=Date.now();
  var activeDate=new Date();
  var activeDateLabel=activeDate.toLocaleDateString(undefined,{day:'2-digit',month:'long',year:'numeric'}).toUpperCase();
  var activeHead='<div class="active-trade-date-head">'+activeDateLabel+' <span>'+trades.length+'</span></div>';
  listEl.innerHTML=activeHead+trades.map(function(t){
    var _endMs=Number(t.endTimeMs)||((Number(t.endTime||0))*1000);
    var rem=Math.max(0,Math.ceil((_endMs-nowMs)/1000));
    var market=String(t.asset||'').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    var state=_tradeLiveState(t);
    var stateText=state==='profit'?'PROFIT':(state==='loss'?'LOSS':'—');
    return '<div class="active-trade-row">'+
      '<div class="active-trade-dir '+(t.dir==='up'?'up':'down')+'">'+(t.dir==='up'?'↑':'↓')+'</div>'+
      '<div class="active-trade-info"><div class="active-trade-market">'+market+'</div><div class="active-trade-sub">'+(t.dir==='up'?'UP':'DOWN')+' · $'+Number(t.amount||0).toFixed(2)+'</div></div>'+
      '<div class="active-trade-right"><div class="active-trade-rem">'+_formatTradeRemaining(rem)+'</div><div class="active-trade-state '+state+'">'+stateText+'</div></div>'+
      (_canCancelTrade(t) ? (function(){ var ct=_cancelTerms(t); return ct.refund>0 ? '<div class="active-trade-cancel-wrap cancel-action-row"><button type="button" class="active-trade-cancel cancel-btn" data-cancel-id="'+String(t.id)+'" onclick="return cancelTradeFromButton(event,this)">CANCEL</button><span class="cancel-refund" data-cancel-refund="'+String(t.id)+'">$'+ct.refund.toFixed(2)+' GET</span></div>' : ''; })() : '')+
      '</div>';
  }).join('');
}
var _cancelExpiryTimers=Object.create(null);
function _scheduleCancelBarExpiry(tr){
  if(!tr || !tr.id) return;
  var key=String(tr.id);
  // Never create a new timeout every 250ms. The old repeating scheduler
  // created dozens of timers for 10-12 simultaneous entries and caused the
  // Android/WebView main thread to stall. One timeout per trade is enough.
  if(_cancelExpiryTimers[key]) return;
  var opened=_tradeOpenedMs(tr); if(!opened)return;
  var delay=Math.max(0,20000-(Date.now()-opened));
  _cancelExpiryTimers[key]=setTimeout(function(){
    delete _cancelExpiryTimers[key];
    try{renderActiveTradesWidget();}catch(e){}
  },delay+25);
}

var _historyWindowTicker=setInterval(function(){try{ _pruneClosedTradeHistory(); renderClosedTradesWidget(); }catch(e){}},60000);
// Lightweight active-trade UI ticker. The chart clock remains the single
// authoritative 200ms timer; this ticker only updates the DOM when the panel
// is actually open. This prevents 10-12 entries from rebuilding the whole
// trade list while the user is watching the chart.
var _cancelWindowTicker=setInterval(function(){try{
  var p=document.getElementById('active-trade-panel');
  if(!p || !p.classList.contains('open')) return;
  var open=(S.openTrades||[]).filter(function(t){return t&&t.status==='open';});
  if(!open.length){ renderActiveTradesWidget(); return; }
  open.forEach(function(t){
    var b=document.querySelector('[data-cancel-refund="'+String(t.id)+'"]');
    if(b && _canCancelTrade(t)){
      var ct=_cancelTerms(t);
      if(ct.refund<=0){ renderActiveTradesWidget(); return; }
      b.textContent='$'+ct.refund.toFixed(2)+' GET';
    }
  });
  renderActiveTradesWidget();
}catch(e){}},500);
function _historyClosedMs(t){
  if(!t)return 0;
  var ms=Number(t.closedAtMs||t.closed_at_ms||0);
  if(ms>0)return ms;
  if(t.closedAt){
    var p=Date.parse(String(t.closedAt));
    if(Number.isFinite(p)&&p>0)return p;
  }
  if(t.closed_at){
    var q=Date.parse(String(t.closed_at));
    if(Number.isFinite(q)&&q>0)return q;
  }
  return 0;
}
function _tradeHistoryDayStart(){ var d=new Date(); d.setHours(0,0,0,0); return d.getTime(); }
function _mergeClosedTradeHistory(){
  // Refresh-safe history: never replace a newer local history with an older/partial
  // Firebase payload. Merge by trade id, prefer the record with the newest close
  // timestamp, and preserve useful fields that may be absent from older payloads.
  var sources=[].slice.call(arguments), byId={};
  sources.forEach(function(list){
    if(!Array.isArray(list)) return;
    list.forEach(function(t){
      if(!t || !t.id || t.isDemo===true || String(t.acc||'live')==='demo') return;
      var id=String(t.id), old=byId[id];
      if(!old){ byId[id]=Object.assign({},t); return; }
      var oldMs=_historyClosedMs(old), newMs=_historyClosedMs(t);
      // Newer timestamp wins; if timestamps match, merge so fields are not lost.
      if(newMs>oldMs) byId[id]=Object.assign({},old,t);
      else byId[id]=Object.assign({},t,old);
    });
  });
  return Object.keys(byId).map(function(k){return byId[k];})
    .filter(function(t){return _historyClosedMs(t)>0;})
    .sort(function(a,b){return _historyClosedMs(b)-_historyClosedMs(a);});
}

function _pruneClosedTradeHistory(){
  if(!S || !Array.isArray(S.closedTrades)) return;
  var cutoff=_tradeHistoryDayStart();
  S.closedTrades=S.closedTrades.filter(function(t){
    var ms=_historyClosedMs(t);
    return ms>0 && ms>=cutoff;
  }).sort(function(a,b){return _historyClosedMs(b)-_historyClosedMs(a);}).slice(0,50);
}
function renderClosedTradesWidget(){
  var el=document.getElementById('closed-trade-list');
  if(!el)return;
  var acc=(S&&S.acc==='demo')?'demo':'live';
  // Close/History: always show the latest 4 entries that were closed within the last 12 hours.
  // Older entries are removed from the visible history automatically.
  var historyCutoff=_tradeHistoryDayStart();
  var arr=(S&&Array.isArray(S.closedTrades)?S.closedTrades:[]).filter(function(t){
    if(!t || (t.acc||'live')!==acc) return false;
    var closedMs=_historyClosedMs(t);
    return closedMs>0 && closedMs>=historyCutoff;
  }).sort(function(a,b){return _historyClosedMs(b)-_historyClosedMs(a);}).slice(0,4);
  var head=document.getElementById('closed-trade-head-count'); if(head) head.textContent=String(arr.length);
  if(!arr.length){ el.innerHTML='<div class="active-trade-empty">No closed trades</div>'; return; }
  var first=arr[0], firstWin=first.status==='win', firstAmt=Number(first.amount||0);
  var firstProfit=first.status==='win' ? firstAmt*(Number(first.pay||80)/100) : (first.status==='loss' ? -firstAmt : Number(first.refundAmount||0)-firstAmt);
  var firstLabel=first.status==='cancelled'?'CANCELLED':(firstWin?'PROFIT':'LOSS');
  var latest='<div class="active-trade-last"><div><div class="active-trade-last-label">LAST HISTORY · '+firstLabel+'</div><div class="active-trade-last-market">'+String(first.asset||'').replace(/</g,'&lt;').replace(/>/g,'&gt;')+' · Entry $'+firstAmt.toFixed(2)+'</div></div><div class="active-trade-last-result '+(firstWin?'win':'loss')+'">'+((firstProfit>=0?'+':'−')+'$'+Math.abs(firstProfit).toFixed(2)+(first.status==='cancelled'?' · refund $'+Number(first.refundAmount||0).toFixed(2):''))+'</div></div>';
  var firstDate=new Date(_historyClosedMs(first)||Date.now());
  var dateLabel=firstDate.toLocaleDateString(undefined,{day:'2-digit',month:'long',year:'numeric'}).toUpperCase();
  el.innerHTML=latest+'<div class="closed-trade-date-head">'+dateLabel+' <span>'+arr.length+'</span></div>'+arr.map(function(t){
    var market=String(t.asset||'').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    var win=t.status==='win';
    var amount=Number(t.amount||0);
    var result=win ? (amount*((t.pay||80)/100)) : (t.status==='cancelled' ? Number(t.refundAmount||0)-amount : -amount);
    var stamp=t.closedAt||t.openedAt||'';
    var date=t.closedDate||t.closedAtDate||'';
    if(!date && _historyClosedMs(t)) date=new Date(_historyClosedMs(t)).toLocaleDateString();
    if(!date) date=new Date().toLocaleDateString();
    var label=t.status==='cancelled'?'CANCELLED':(win?'PROFIT':'LOSS');
    return '<div class="closed-trade-row">'+
      '<div class="active-trade-dir '+(t.dir==='up'?'up':'down')+'">'+(t.dir==='up'?'↑':'↓')+'</div>'+
      '<div class="closed-trade-main"><div class="closed-trade-market">'+market+' · <b>Entry $'+amount.toFixed(2)+'</b></div><div class="closed-trade-date">'+label+' · '+(t.dir==='up'?'UP':'DOWN')+' · '+date+' · '+stamp+'</div></div>'+
      '<div class="closed-trade-result '+(win?'win':'loss')+'">'+((result>=0?'+':'−')+'$'+Math.abs(result).toFixed(2)+(t.status==='cancelled'?' · refund $'+Number(t.refundAmount||0).toFixed(2):''))+'</div></div>';
  }).join('');
}
var _cancelTradeId=null;
function _cancelTerms(tr){
  var state=_tradeLiveState(tr);
  var baseRate=state==='profit'?0.70:(state==='neutral'?0.60:0.40);
  var opened=_tradeOpenedMs(tr);
  var elapsed=Math.max(0,Math.min(20,(Date.now()-opened)/1000));
  var remaining=Math.max(0,1-(elapsed/20));
  // Refund drops sharply as the 20-second cancellation window closes.
  var rate=baseRate*Math.pow(remaining,2.6);
  return {state:state,rate:rate,refund:Math.round(Number(tr.amount||0)*rate*100)/100,elapsed:elapsed,remaining:remaining};
}
function openCancelTradeModal(tradeId){
  var idx=(S.openTrades||[]).findIndex(function(t){return String(t.id)===String(tradeId);});
  if(idx<0)return;
  var tr=S.openTrades[idx], total=Number(tr.durationSec||0), opened=_tradeOpenedMs(tr);
  if(!_canCancelTrade(tr)){ toast('Cancel window closed','down'); return; }
  _cancelTradeId=String(tr.id);
  var terms=_cancelTerms(tr), modal=document.getElementById('trade-cancel-modal');
  if(!modal)return;
  var market=document.getElementById('cancel-market'), entry=document.getElementById('cancel-entry'), state=document.getElementById('cancel-state'), rate=document.getElementById('cancel-rate'), refund=document.getElementById('cancel-refund');
  if(market)market.textContent=String(tr.asset||'Market');
  if(entry)entry.textContent='$'+Number(tr.amount||0).toFixed(2);
  if(state)state.textContent=terms.state==='profit'?'PROFIT':(terms.state==='loss'?'LOSS':'NEUTRAL');
  if(rate)rate.textContent=Math.round(terms.rate*100)+'%';
  if(refund)refund.textContent='$'+terms.refund.toFixed(2);
  modal.classList.add('open'); modal.setAttribute('aria-hidden','false');
}
function closeCancelTradeModal(){
  var modal=document.getElementById('trade-cancel-modal');
  _cancelTradeId=null;
  if(modal){modal.classList.remove('open');modal.setAttribute('aria-hidden','true');}
}
function confirmCancelTrade(){
  var id=_cancelTradeId;
  if(!id){closeCancelTradeModal();return;}
  var ok=cancelTrade(id);
  if(ok) closeCancelTradeModal();
}
var _cancelBusy=false;
function cancelTradeFromButton(event,btn){
  if(event){event.preventDefault();event.stopPropagation();}
  if(!btn || _cancelBusy)return false;
  var id=btn.getAttribute('data-cancel-id');
  if(!id)return false;
  // Cancel immediately when the button is tapped; no second confirmation box.
  cancelTrade(id);
  return false;
}
function handleCancelButtonClick(event,btn){
  if(event){event.preventDefault();event.stopPropagation();}
  if(!btn)return false;
  var id=btn.getAttribute('data-cancel-id');
  if(!id || _cancelBusy)return false;
  openCancelTradeModal(id);
  return false;
}
function _persistClosedTradeDurable(tr, email){
  if(!tr || tr.isDemo===true || String(tr.acc||'live')==='demo') return Promise.resolve(false);
  if(!fbDb || !tr.id || !email) return Promise.resolve(false);
  var closedMs=Number(tr.closedAtMs||tr.closed_at_ms||0)||Date.now();
  var openedMs=Number(tr.openedAtMs||tr.opened_at_ms||0)||0;
  var amount=Number(tr.amount||0)||0;
  var refund=Number(tr.refundAmount||tr.refund_amount||0)||0;
  var status=String(tr.status||'closed');
  var direction=String(tr.dir||tr.direction||'');
  var entryPrice=Number(tr.entryPrice||tr.price||tr.entry_price||0)||0;
  var closePrice=Number(tr.closePrice||tr.close_price||0)||0;
  var profit=Number(tr.profit);
  if(!Number.isFinite(profit)) profit=status==='cancelled' ? refund-amount : (status==='win' ? amount*(Number(tr.pay||80)/100) : -amount);
  var payload={
    id:String(tr.id), user_email:email, asset:tr.asset||'', direction:direction,
    amount:amount, entry_price:entryPrice, close_price:closePrice, status:status,
    acc:tr.acc||'live', isDemo:(tr.acc||'live')==='demo', payout:Number(tr.pay||0)||0,
    profit_loss:profit, refund_amount:refund, cancel_refund_rate:Number(tr.cancelRefundRate||0)||0,
    opened_at:openedMs?new Date(openedMs).toISOString():(tr.openedAt||new Date().toISOString()),
    opened_at_ms:openedMs, closed_at:tr.closedAt||new Date(closedMs).toISOString(),
    closed_at_ms:closedMs, closed_date:tr.closedDate||new Date(closedMs).toLocaleDateString(),
    updated_at_ms:Date.now()
  };
  // Keep a per-user history record as the authoritative refresh-safe source.
  // The legacy qx_trades record is retained for compatibility with existing data.
  var userKey=uKey(email);
  var writes=[];
  writes.push(fbDb.ref('qx_trades/'+String(tr.id)).set(payload));
  writes.push(fbDb.ref('qx_trade_history/'+userKey+'/'+String(tr.id)).set(payload));
  // Also keep a small local durable copy so an immediate hard refresh can render
  // the just-closed trade before Firebase finishes its network write.
  try{
    var lk='dolby_closed_history_'+String(email).toLowerCase().replace(/[^a-z0-9]/gi,'_');
    var raw=localStorage.getItem(lk), rows=[];
    try{ rows=JSON.parse(raw||'[]'); if(!Array.isArray(rows)) rows=[]; }catch(_e){ rows=[]; }
    var idx=rows.findIndex(function(x){return x && String(x.id)===String(tr.id);});
    if(idx>=0) rows[idx]=Object.assign({},rows[idx],payload); else rows.unshift(payload);
    rows=rows.filter(function(x){return Number(x.closed_at_ms||0)>=Date.now()-12*60*60*1000;}).slice(0,50);
    localStorage.setItem(lk,JSON.stringify(rows));
  }catch(_e){}
  return Promise.all(writes).then(function(){ return true; }).catch(function(e){ console.warn('[Trade] durable history save error:',e.message); return false; });
}

function cancelTrade(tradeId){
  if(_cancelBusy)return false;
  var idx=(S.openTrades||[]).findIndex(function(t){return String(t.id)===String(tradeId);});
  if(idx<0){ toast('Trade is no longer active','down'); return false; }
  var tr=S.openTrades[idx], total=Number(tr.durationSec||0), opened=_tradeOpenedMs(tr);
  if(!_canCancelTrade(tr)){ toast('Cancel window closed — only the first 20 seconds are cancellable','down'); renderActiveTradesWidget(); return false; }
  _cancelBusy=true;
  var terms=_cancelTerms(tr), refund=terms.refund, tradeAcc=tr.acc||'live', amount=Number(tr.amount||0);
  // Mark the trade cancelled before changing the balance so a Firebase listener
  // cannot resurrect the same open trade while the cancellation is being saved.
  tr.status='cancelled'; tr.cancelled=true; tr.cancelRefundRate=terms.rate; tr.refundAmount=refund;
  tr.closePrice=S.price; tr.closedAt=new Date().toLocaleTimeString(); tr.closedAtMs=Date.now(); tr.closedDate=new Date().toLocaleDateString();
  tr.profit=refund-amount;
  _rememberCancelledTrade(tr.id);
  S.openTrades.splice(idx,1);
  try{localStorage.removeItem(_openTradeStorageKey()); localStorage.removeItem(_openTradeStorageKey()+'_resume');}catch(e){}
  if(fbDb && typeof _removeOpenTradeRemote==='function') _removeOpenTradeRemote(tr.id,STORE.currentUserEmail||STORE.loggedIn);
  if(!Number.isFinite(Number(S.bals[tradeAcc])))S.bals[tradeAcc]=0;
  S.bals[tradeAcc]=Math.round((Number(S.bals[tradeAcc])+refund)*100)/100;
  if(tradeAcc==='demo') _markDemoBalanceChanged(STORE.currentUserEmail||STORE.loggedIn,S.bals.demo);
  S.closedTrades.unshift(tr);
  // Remove any marker for this trade immediately.
  if(typeof openTradeMarkers!=='undefined' && Array.isArray(openTradeMarkers)) openTradeMarkers=openTradeMarkers.filter(function(m){return !m || !m.tradeRef || String(m.tradeRef.id)!==String(tr.id);});
  STORE.pendingTradeBalance=(S.openTrades||[]).length>0;
  saveTradeBalanceSnapshot(); try{ _saveBalanceGuard(STORE.currentUserEmail||STORE.loggedIn); }catch(_eGuardCancel){} updateBal(); updateActiveTradesWidget(); renderTrades('all'); renderClosedTradesWidget(); saveS();
  if(fbDb){
    var _cancelEmail=STORE.currentUserEmail||STORE.loggedIn;
    if(_cancelEmail && typeof _applyAuthoritativeBalanceDelta==='function'){
      // Entry stake was already deducted when the trade was opened.
      // Cancellation therefore credits ONLY the allowed refund, once.
      var _cancelOp='cancel:'+String(tr.id);
      _savePendingBalanceOp(_cancelEmail,tradeAcc,refund,_cancelOp);
      _applyAuthoritativeBalanceDelta(_cancelEmail,tradeAcc,refund,_cancelOp)
        .then(function(v){
          if(v){
            if(Number.isFinite(Number(v.liveBal))) S.bals.live=Number(v.liveBal);
            if(Number.isFinite(Number(v.demoBal))) S.bals.demo=Number(v.demoBal);
            STORE.liveBalUpdatedAt=Number(v.liveBalUpdatedAt)||Number(v.balanceUpdatedAt)||STORE.liveBalUpdatedAt||0;
            STORE.demoBalUpdatedAt=Number(v.demoBalUpdatedAt)||STORE.demoBalUpdatedAt||0;
            STORE.balanceUpdatedAt=Math.max(Number(STORE.balanceUpdatedAt)||0,Number(v.balanceUpdatedAt)||0);
            updateBal(); saveStore(STORE);
          }
        }).catch(function(e){console.warn('[TRADE] authoritative cancel refund:',e&&e.message||e);});
    }
    // Persist the closed/cancelled trade in its own durable collection immediately.
    // This prevents a fast refresh from showing an older Last History payload.
    _persistClosedTradeDurable(tr,_cancelEmail);
  }
  if(fbDb && typeof sbSaveUserData==='function') sbSaveUserData(STORE.currentUserEmail||STORE.loggedIn);
  drawChart();
  _cancelBusy=false;
  toast('Trade cancelled · $'+refund.toFixed(2)+' returned','info');
  return true;
}
function showActiveTradeTab(tab){
  var a=document.getElementById('active-trade-section'), c=document.getElementById('closed-trade-section');
  var ab=document.getElementById('active-tab-btn'), cb=document.getElementById('closed-tab-btn');
  if(!a||!c)return;
  var isClosed=tab==='closed';
  a.classList.toggle('hidden',isClosed); c.classList.toggle('hidden',!isClosed);
  if(ab)ab.classList.toggle('on',!isClosed); if(cb)cb.classList.toggle('on',isClosed);
  if(isClosed)renderClosedTradesWidget(); else renderActiveTradesWidget();
}
function toggleActiveTradesPanel(){
  var p=document.getElementById('active-trade-panel');
  var box=document.getElementById('active-trade-box');
  var bot=document.querySelector('.trade-bot');
  var nav=document.querySelector('.bnav');
  if(!p)return;
  var isOpen=!p.classList.contains('open');
  if(isOpen){ showActiveTradeTab('active'); renderClosedTradesWidget(); }
  p.classList.toggle('open',isOpen);
  if(box) box.classList.toggle('open',isOpen);
  if(bot) bot.classList.toggle('active-trades-open',isOpen);
  if(nav) nav.classList.toggle('active-trades-open',isOpen);
  var main=document.getElementById('main'); if(main) main.classList.toggle('active-trades-open',isOpen);
}
function _settleExpiredOpenTradesNow(){
  try{
    if(!S || !Array.isArray(S.openTrades) || !S.openTrades.length) return 0;
    var now=Date.now(), due=[];
    S.openTrades.slice().forEach(function(tr){
      if(!tr || tr.status!=='open') return;
      var deadline=Number(tr.endTimeMs||0) || (Number(tr.endTime||0)*1000);
      if(deadline>0 && now>=deadline) due.push(tr);
    });
    if(!due.length) return 0;
    due.forEach(function(tr){
      try{ settleTrade(tr); }catch(e){ console.warn('[TRADE] expiry sweep:',e&&e.message||e); }
    });
    return due.length;
  }catch(e){ return 0; }
}
function updateActiveTradesWidget(){
  // Expiry must be driven by the trade's own deadline, not by whether its
  // chart marker happens to be present. This also covers a refresh/bootstrap
  // where the marker list can temporarily be empty.
  _settleExpiredOpenTradesNow();
  renderActiveTradesWidget();
  if(document.getElementById('closed-trade-section') && !document.getElementById('closed-trade-section').classList.contains('hidden')) renderClosedTradesWidget();
}
// Live countdown + profit/loss indicator while the Active Trades panel is open.
setInterval(function(){
  // Always settle expired trades, even when the Active Trades panel is closed.
  // Previously expiry depended on the chart marker/clock path, so a restored
  // entry could remain visible at 00:00 instead of moving to Closed.
  _settleExpiredOpenTradesNow();
  var p=document.getElementById('active-trade-panel');
  if(p && p.classList.contains('open')) updateActiveTradesWidget();
  // If an active trade exists in the refresh-safe snapshot but a remote bootstrap
  // briefly dropped it, restore it without changing settled/history trades.
  try{
    var durable=_loadOpenTradesDurable();
    if(durable.length){
      var ids={}; (S.openTrades||[]).forEach(function(t){if(t&&t.status==='open')ids[String(t.id)]=1;});
      var added=false;
      durable.forEach(function(t){if(!ids[String(t.id)]){S.openTrades.push(t);added=true;}});
      if(added){STORE.pendingTradeBalance=true;restoreTradeBalanceSnapshot();_restoreOpenTradeMarkers();updateBal();updateActiveTradesWidget();}
    }
  }catch(e){}
},1000);
// Keep the Active Trades panel closed on initial page load; it opens only when the box is tapped.
document.addEventListener('DOMContentLoaded',function(){
  var p=document.getElementById('active-trade-panel');
  var box=document.getElementById('active-trade-box');
  var bot=document.querySelector('.trade-bot');
  var nav=document.querySelector('.bnav');
  if(p) p.classList.remove('open');
  if(box) box.classList.remove('open');
  if(bot) bot.classList.remove('active-trades-open');
  if(nav) nav.classList.remove('active-trades-open');
  var main=document.getElementById('main'); if(main) main.classList.remove('active-trades-open');
  showActiveTradeTab('active');
});

function _restoreOpenTradeMarkers(){
  /*
   * IMPORTANT: this function can run while a brand-new entry is being created.
   * The old version rebuilt S.openTrades from a temporary array and could erase
   * a just-created entry when Firebase/local sync fired between two taps.
   * Rebuild ONLY the marker list and merge/retain every currently-open trade.
   */
  openTradeMarkers=[];
  const now=Math.floor(Date.now()/1000);
  const current=Array.isArray(S.openTrades)?S.openTrades.slice():[];
  const kept=[];
  const seen={};
  current.forEach(tr=>{
    if(!tr || tr.status!=='open' || !tr.id) return;
    var key=String(tr.id);
    if(seen[key]) return;
    seen[key]=true;
    const endTime=Number(tr.endTime||0);
    const endTimeMs=Number(tr.endTimeMs||0) || (endTime*1000);
    const nowMs=Date.now();
    if(!endTime || nowMs>=endTimeMs){
      // A trade already expired before restoration should settle silently.
      settleTrade(tr, true);
      return;
    }
    const marker={
      dir:tr.dir, acc:(tr.acc || 'live'), asset:String(tr.asset||''), marketKey:_marketKey(tr.asset||''), entryPrice:Number(tr.entryPrice||tr.price||S.price), amount:Number(tr.amount||0),
      openTime:Number(tr.openedAtMs ? Math.floor(tr.openedAtMs/1000) : now),
      entryCandleTime:Number(tr.entryCandleTime||0), endTime:endTime, endTimeMs:Number(tr.endTimeMs||endTime*1000), tradeRef:tr
    };
    openTradeMarkers.push(marker);
    kept.push(tr);
  });
  // Never replace the live open-trade list with a stale/partial sync result.
  S.openTrades=kept;
  STORE.pendingTradeBalance=kept.length>0;
  // Durable local state is updated after the merge, so a second tap is safe even
  // if Firebase sends an older snapshot immediately afterward.
  _saveOpenTradesDurable();
  saveTradeBalanceSnapshot();
  updateBal();
  updateActiveTradesWidget();
  requestAnimationFrame(function(){try{drawChart();}catch(e){}});
}

let balanceNoticeTimer=0;
let outFundsAutoHideTimer=0;
let outFundsLockedUntil=0;
let outFundsIgnoreNextClick=false;
let outFundsIgnoreTimer=0;
// The trade starts on pointerdown. The browser's follow-up click can then land
// on the newly opened modal and close it on pointerup. Consume that one click.
document.addEventListener('click',function(e){
  if(!outFundsIgnoreNextClick)return;
  outFundsIgnoreNextClick=false;
  if(outFundsIgnoreTimer){clearTimeout(outFundsIgnoreTimer);outFundsIgnoreTimer=0;}
  try{e.preventDefault();e.stopImmediatePropagation();}catch(_e){}
},true);
function hideBalanceNotice(){
  const n=document.getElementById('balance-notice');
  if(n) n.classList.remove('show');
  if(balanceNoticeTimer){clearTimeout(balanceNoticeTimer);balanceNoticeTimer=0;}
}
function showBalanceNotice(persist=false){
  const n=document.getElementById('balance-notice');
  if(!n)return;
  n.classList.remove('show');
  requestAnimationFrame(()=>n.classList.add('show'));
  if(balanceNoticeTimer)clearTimeout(balanceNoticeTimer);
  balanceNoticeTimer=0;
  if(!persist) balanceNoticeTimer=setTimeout(hideBalanceNotice,2000);
}
function hideOutFundsModal(force){
  // Explicit user actions (X / Deposit / backdrop / anywhere on the modal)
  // must close immediately. The automatic timeout is handled separately.
  const m=document.getElementById('out-funds-modal');
  if(m){
    m.classList.remove('show');
    m.style.display='none';
  }
  if(outFundsAutoHideTimer){clearTimeout(outFundsAutoHideTimer);outFundsAutoHideTimer=0;}
  if(outFundsIgnoreTimer){clearTimeout(outFundsIgnoreTimer);outFundsIgnoreTimer=0;}
  outFundsIgnoreNextClick=false;
  outFundsLockedUntil=0;
  document.body.classList.remove('out-funds-open');
  hideBalanceNotice();
}
function showOutFundsModal(){
  const m=document.getElementById('out-funds-modal');
  const a=document.getElementById('of-last-amount');
  if(a) a.textContent='$'+Number(S.bals[S.acc]||0).toFixed(2);

  // Hide the chart tools/three-dot panel while the insufficient-balance
  // dialog is open, so no three-dot box can remain visible behind it.
  try{ closeAllPop(); }catch(e){}
  document.body.classList.add('out-funds-open');

  // Keep the dialog open normally, but allow explicit user clicks to cancel
  // immediately. If the user does nothing, it closes automatically after 2s.
  const startedAt=Date.now();
  const duration=2000;
  outFundsLockedUntil=startedAt+duration;
  if(outFundsAutoHideTimer){clearTimeout(outFundsAutoHideTimer);outFundsAutoHideTimer=0;}
  if(m){
    m.classList.remove('show');
    m.style.display='none';
    void m.offsetWidth;
    m.style.display='flex';
    m.classList.add('show');
  }
  // Ignore ONLY the click generated by the same physical tap that opened the
  // modal. A later tap is a real user action and closes the modal immediately.
  outFundsIgnoreNextClick=true;
  if(outFundsIgnoreTimer)clearTimeout(outFundsIgnoreTimer);
  outFundsIgnoreTimer=setTimeout(function(){
    outFundsIgnoreNextClick=false;
    outFundsIgnoreTimer=0;
  },500);
  showBalanceNotice(true);

  outFundsAutoHideTimer=setTimeout(function(){
    outFundsAutoHideTimer=0;
    // Ensure the full 2-second window has elapsed even if the timer fires
    // slightly early on a busy/mobile browser.
    const remaining=Math.max(0,Number(outFundsLockedUntil||0)-Date.now());
    if(remaining>0){
      outFundsAutoHideTimer=setTimeout(function(){
        outFundsAutoHideTimer=0;
        hideOutFundsModal(true);
      },remaining);
      return;
    }
    hideOutFundsModal(true);
  },duration);
}
let tradeNoticeTimer=0;
function hideTradeNotice(){
  const n=document.getElementById('trade-open-notice');
  if(n) n.classList.remove('show');
  if(tradeNoticeTimer){clearTimeout(tradeNoticeTimer);tradeNoticeTimer=0;}
}
function showTradeOpenedNotice(tr){
  // Disabled: entry feedback is rendered only at the exact entry candle.
  return;
  const n=document.getElementById('trade-open-notice');
  const t=document.getElementById('trade-open-notice-text');
  if(!n||!t)return;
  const price=Number(tr.price||S.price||0).toFixed(3);
  const dir=String(tr.dir||'up').toLowerCase();
  const asset=String(tr.asset||S.asset.name||'');
  t.textContent='Trade opened with price: '+price+' '+asset+'  •  '+dir.toUpperCase()+'  •  $'+Number(tr.amount||S.invest||0).toFixed(2);
  n.classList.remove('down','up');
  n.classList.add(dir==='down'?'down':'up');
  n.classList.add('show');
  if(tradeNoticeTimer)clearTimeout(tradeNoticeTimer);
  tradeNoticeTimer=setTimeout(hideTradeNotice,1800);
}

let premiumResultTimer=0;
let activePremiumResultTradeId=null;
const premiumResultCards=new Map();
function positionPremiumResultAtChartPoint(x,y,el){
  el=el||document.getElementById('premium-trade-result');
  const chart=document.getElementById('chart-cont');
  if(!el||!chart||!Number.isFinite(x)||!Number.isFinite(y)) return;
  const r=chart.getBoundingClientRect(), w=el.offsetWidth||138, h=el.offsetHeight||58;
  // Keep the result directly to the LEFT of the exact entry point, never far away.
  let left=r.left+x-w+2, top=r.top+y-h/2;
  left=Math.max(r.left+4,Math.min(r.right-w-4,left));
  top=Math.max(r.top+52,Math.min(r.bottom-h-8,top));
  el.style.position='fixed'; el.style.left=left+'px'; el.style.top=top+'px';
}
function removePremiumResultCard(id){
  const item=premiumResultCards.get(id);
  if(item){
    if(item.timer) clearTimeout(item.timer);
    if(item.el && item.el.parentNode) item.el.parentNode.removeChild(item.el);
    premiumResultCards.delete(id);
  }
  if(activePremiumResultTradeId===id){
    const last=Array.from(premiumResultCards.keys()).pop();
    activePremiumResultTradeId=last==null?null:last;
  }
}
function hidePremiumTradeResult(id){
  if(id!=null){ removePremiumResultCard(id); return; }
  Array.from(premiumResultCards.keys()).forEach(removePremiumResultCard);
  activePremiumResultTradeId=null;
  const base=document.getElementById('premium-trade-result');
  if(base){base.classList.remove('show','win','loss'); base.style.pointerEvents='none'; base.style.visibility='hidden';}
  if(premiumResultTimer){clearTimeout(premiumResultTimer); premiumResultTimer=0;}
}
function showPremiumTradeResult(tr, won, profitLoss, totalReturn){
  // Exactly ONE result card is allowed for each unique trade id.
  // If a settlement callback fires twice for the same trade, never create
  // another card; the first card remains the only visible result for it.
  if(!tr || !tr.id) return;
  if(premiumResultCards.has(tr.id)) return;
  // Settlement result is shown on the main trading screen, not inside Trades.
  // Keep Demo results Demo-only and Live results Live-only.
  if(!tr || (tr.status!=='win' && tr.status!=='loss')) return;
  var resultAcc=(tr.acc==='demo')?'demo':'live';
  var currentAcc=(S&&S.acc==='demo')?'demo':'live';
  if(resultAcc!==currentAcc) return;
  // Never create a chart result while any full-screen app page is open.
  // This prevents a settlement callback from putting P/L on top of Deposit,
  // Settings, Account, Tournament, etc.
  if(document.querySelector('.ov.open')) return;

  const base=document.getElementById('premium-trade-result');
  if(!base) return;

  // Each settled trade gets its own small card. Older cards leave shortly
  // after a newer result so multiple settlements never permanently stack.
  const el=base.cloneNode(true);
  el.removeAttribute('id');
  el.classList.add('premium-result-clone');
  el.style.display='block';
  el.style.visibility='hidden';
  el.style.opacity='0';
  el.style.pointerEvents='none';
  el.style.zIndex='999999';
  document.body.appendChild(el);

  const icon=el.querySelector('.pr-icon');
  const title=el.querySelector('.pr-title');
  const amount=el.querySelector('.pr-amount');
  const close=el.querySelector('.pr-close');
  if(icon) icon.textContent=won?'✓':'×';
  if(title) title.textContent='RESULT (P/L)';
  const corner=el.querySelector('.pr-corner-label');
  if(corner) corner.textContent=won?'PROFIT':'LOSS';
  // On a win, show the full amount returned: original entry + profit.
  // The balance is credited with this same total payout.
  const returned = won ? Number(totalReturn) : Math.abs(Number(profitLoss)||0);
  const resultText=(won?'+':'−')+Math.abs(Number(returned)||0).toFixed(2)+'$';
  if(title) title.textContent=won ? ('PROFIT  +$'+Math.abs(Number(profitLoss)||0).toFixed(2)) : 'RESULT (P/L)';
  if(amount) amount.textContent=resultText;
  const amountLen=resultText.length;
  const resultW=Math.max(122, Math.min(190, 78 + amountLen*8.5));
  el.style.setProperty('width',resultW+'px','important');
  el.style.setProperty('min-width',resultW+'px','important');
  el.style.setProperty('max-width',resultW+'px','important');
  el.classList.add(won?'win':'loss');

  if(close) close.addEventListener('click',function(){
    hidePremiumTradeResult(tr.id);
  });

  // Every result card has the same short lifetime: 2 seconds.
  // Do not shorten/extend other cards here; each unique trade owns its own
  // timer, so N entries produce at most N result cards and never duplicates.
  const item={id:tr.id,trade:tr,el:el,timer:0};
  premiumResultCards.set(tr.id,item);
  activePremiumResultTradeId=tr.id;

  if(Number.isFinite(tr._resultAnchorX)&&Number.isFinite(tr._resultAnchorY)){
    positionPremiumResultAtChartPoint(tr._resultAnchorX,tr._resultAnchorY,el);
    // If several entries settle at the same candle, offset each card a little
    // so one result cannot visually hide another.
    var resultIndex=Math.max(0,premiumResultCards.size);
    if(resultIndex>0){
      var rr=el.getBoundingClientRect();
      var chart=document.getElementById('chart-cont');
      if(chart){
        var cr=chart.getBoundingClientRect();
        var shiftedTop=rr.top + Math.min(resultIndex*30, Math.max(0,cr.bottom-rr.height-rr.top-8));
        shiftedTop=Math.min(shiftedTop,cr.bottom-rr.height-8);
        shiftedTop=Math.max(shiftedTop,cr.top+52);
        el.style.top=shiftedTop+'px';
      }
    }
  }

  // Paint the result on the same call stack as settlement. CSS will animate
  // it on the next browser paint, but there is no extra RAF hop, so the result
  // appears on the expiry frame instead of one/two frames later.
  el.style.visibility='visible';
  el.style.opacity='1';
  el.style.pointerEvents='auto';
  el.classList.add('show');

  // Keep the Profit/Loss result visible for 3 seconds after settlement.
  item.timer=setTimeout(function(){
    removePremiumResultCard(tr.id);
  },3000);
}

function showInvestmentLimitNotice(){
  const n=document.getElementById('balance-notice');
  if(!n) return;
  const title=n.querySelector('.bn-title');
  const text=n.querySelector('.bn-text');
  if(!title||!text) return;
  const oldTitle=title.textContent, oldText=text.textContent;
  title.textContent='Maximum Entry $3,000';
  text.textContent='One entry cannot be more than $3,000.';
  n.classList.remove('show');
  requestAnimationFrame(()=>n.classList.add('show'));
  if(balanceNoticeTimer) clearTimeout(balanceNoticeTimer);
  balanceNoticeTimer=setTimeout(()=>{
    n.classList.remove('show');
    title.textContent=oldTitle;
    text.textContent=oldText;
    balanceNoticeTimer=0;
  },1800);
}
// Publish an already-computed balance snapshot to the authoritative Firebase
// balance. Used when the local UI has already applied the mutation, so the same
// stake must never be deducted twice.
async function _setAuthoritativeBalanceSnapshot(email, acc, balance){
  if(!fbDb || !email || (acc!=='live' && acc!=='demo')) return null;
  var ref=fbDb.ref('qx_user_balances/'+uKey(email));
  try{
    var result=await ref.transaction(function(cur){
      cur=cur||{};
      var next=Math.max(0,Math.round(Number(balance||0)*100)/100);
      if(!Number.isFinite(next)) return;
      var live=Number(cur.liveBal); if(!Number.isFinite(live)) live=Number(S.bals.live)||0;
      var demo=Number(cur.demoBal); if(!Number.isFinite(demo)) demo=Number(S.bals.demo)||10000;
      var ts=Date.now();
      return {
        liveBal:acc==='live'?next:Math.round(live*100)/100,
        demoBal:acc==='demo'?next:Math.round(demo*100)/100,
        liveBalUpdatedAt:acc==='live'?ts:(Number(cur.liveBalUpdatedAt)||0),
        demoBalUpdatedAt:acc==='demo'?ts:(Number(cur.demoBalUpdatedAt)||0),
        balanceUpdatedAt:Math.max(Number(cur.balanceUpdatedAt)||0,ts),
        source:'user', updatedAt:ts
      };
    });
    if(!result || !result.committed || !result.snapshot || !result.snapshot.exists()) return null;
    var v=result.snapshot.val()||{};
    if(Number.isFinite(Number(v.liveBal))){ S.bals.live=Number(v.liveBal); STORE.liveBal=Number(v.liveBal); }
    if(Number.isFinite(Number(v.demoBal))){ S.bals.demo=Number(v.demoBal); STORE.demoBal=Number(v.demoBal); }
    STORE._authoritativeBalancesLoaded=true;
    updateBal(); updateWithdrawalSection();
    return v;
  }catch(e){ console.warn('[FB] authoritative balance snapshot:',e.message); return null; }
}

// Pending balance-operation journal. The operation key is idempotent in Firebase,
// so a refresh that happens before the network request finishes can safely replay
// the same entry/settlement/cancel/withdrawal mutation without double charging.
function _pendingBalanceOpsKey(email){
  return 'qx_pending_balance_ops_'+String(email||'').toLowerCase().replace(/[^a-z0-9]/gi,'_');
}
// Reconcile from the latest committed Firebase record, not from an older
// transaction callback. Multiple trades can settle within milliseconds and
// their async callbacks may complete out of order; blindly painting each
// callback made the balance jump backwards until the next realtime event.
async function _syncLatestAuthoritativeBalance(email, ref){
  if(!fbDb || !email) return null;
  ref=ref||fbDb.ref('qx_user_balances/'+uKey(email));
  try{
    var snap=await ref.get();
    if(!snap || !snap.exists()) return null;
    var v=snap.val()||{};
    // If another balance operation started while this read was in flight,
    // let the last operation perform the final reconciliation instead.
    if(Number(window.__qxBalanceMutationsInFlight)||0) return v;
    var live=Number(v.liveBal), demo=Number(v.demoBal);
    if(Number.isFinite(live)){
      S.bals.live=Math.round(live*100)/100; STORE.liveBal=S.bals.live;
      STORE.liveBalUpdatedAt=Number(v.liveBalUpdatedAt)||Number(v.balanceUpdatedAt)||STORE.liveBalUpdatedAt||0;
      _persistLiveBalance(email,S.bals.live,STORE.liveBalUpdatedAt);
    }
    if(Number.isFinite(demo)){
      S.bals.demo=Math.round(demo*100)/100; STORE.demoBal=S.bals.demo;
      STORE.demoBalUpdatedAt=Number(v.demoBalUpdatedAt)||Number(v.balanceUpdatedAt)||STORE.demoBalUpdatedAt||0;
      _persistDemoBalance(email,S.bals.demo,STORE.demoBalUpdatedAt);
    }
    STORE.balanceUpdatedAt=Math.max(Number(STORE.balanceUpdatedAt)||0,Number(v.balanceUpdatedAt)||0);
    STORE._authoritativeBalancesLoaded=true;
    saveStore(STORE); updateBal(); updateWithdrawalSection();
    return v;
  }catch(e){ console.warn('[BAL] latest authoritative reconciliation:',e&&e.message||e); return null; }
}
function _savePendingBalanceOp(email, acc, delta, opKey){
  try{
    if(!email || !opKey || (acc!=='live' && acc!=='demo')) return;
    var key=_pendingBalanceOpsKey(email), rows=[];
    try{ rows=JSON.parse(localStorage.getItem(key)||'[]'); if(!Array.isArray(rows)) rows=[]; }catch(e){ rows=[]; }
    var k=String(opKey);
    var found=false;
    rows=rows.map(function(r){
      if(r&&String(r.opKey)===k){ found=true; return {email:String(email).toLowerCase(),acc:acc,delta:Number(delta)||0,opKey:k,at:Number(r.at)||Date.now()}; }
      return r;
    });
    if(!found) rows.push({email:String(email).toLowerCase(),acc:acc,delta:Number(delta)||0,opKey:k,at:Date.now()});
    if(rows.length>100) rows=rows.slice(-100);
    localStorage.setItem(key,JSON.stringify(rows));
  }catch(e){}
}

function _savePendingBalanceSet(email, acc, value, opKey){
  try{
    if(!email || !opKey || (acc!=='live' && acc!=='demo')) return;
    var key=_pendingBalanceOpsKey(email), rows=[];
    try{ rows=JSON.parse(localStorage.getItem(key)||'[]'); if(!Array.isArray(rows)) rows=[]; }catch(e){ rows=[]; }
    var k=String(opKey), found=false;
    rows=rows.map(function(r){
      if(r&&String(r.opKey)===k){ found=true; return {email:String(email).toLowerCase(),acc:acc,mode:'set',value:Math.round(Number(value||0)*100)/100,opKey:k,at:Number(r.at)||Date.now()}; }
      return r;
    });
    if(!found) rows.push({email:String(email).toLowerCase(),acc:acc,mode:'set',value:Math.round(Number(value||0)*100)/100,opKey:k,at:Date.now()});
    if(rows.length>100) rows=rows.slice(-100);
    localStorage.setItem(key,JSON.stringify(rows));
  }catch(e){}
}
function _removePendingBalanceOp(email, opKey){
  try{
    if(!email||!opKey)return;
    var key=_pendingBalanceOpsKey(email), rows=JSON.parse(localStorage.getItem(key)||'[]');
    if(!Array.isArray(rows)) return;
    rows=rows.filter(function(r){return !r || String(r.opKey)!==String(opKey);});
    if(rows.length) localStorage.setItem(key,JSON.stringify(rows)); else localStorage.removeItem(key);
  }catch(e){}
}
async function _replayPendingBalanceOps(email){
  try{
    var key=_pendingBalanceOpsKey(email), rows=[];
    try{ rows=JSON.parse(localStorage.getItem(key)||'[]'); if(!Array.isArray(rows)) rows=[]; }catch(e){ rows=[]; }
    if(!rows.length || !fbDb) return null;
    var latest=null;
    // Replay sequentially so the authoritative transaction sees the exact
    // order of the user's entry -> settlement/cancel operations.
    for(var i=0;i<rows.length;i++){
      var r=rows[i];
      if(!r || !r.opKey) continue;

      // REFRESH SAFETY: never replay a stale settlement payout merely because
      // its operation was left in localStorage. A settlement may be replayed
      // only when its trade is already durably CLOSED with a real WIN. If the
      // trade is still open (or cannot be found), the settlement op is stale
      // and must not add money to the account during refresh.
      var _replayKey=String(r.opKey);
      if(_replayKey.indexOf('settle:')===0){
        var _settleId=_replayKey.slice(7);
        var _closed=null;
        try{
          _closed=(S.closedTrades||[]).find(function(t){return t&&String(t.id)===_settleId;})||null;
          if(!_closed && typeof _loadClosedTradesDurable==='function'){
            var _hist=_loadClosedTradesDurable(email)||[];
            _closed=_hist.find(function(t){return t&&String(t.id)===_settleId;})||null;
          }
        }catch(_eFindSettlement){ _closed=null; }
        var _validSettlement=!!(_closed && (_closed.status==='win') && _closed.settlementApplied===true);
        if(!_validSettlement){
          _removePendingBalanceOp(email,r.opKey);
          continue;
        }
      }

      var v=(r&&r.mode==='set')
        ? await _setAuthoritativeBalanceExact(email,r.acc,Number(r.value)||0,r.opKey)
        : await _applyAuthoritativeBalanceDelta(email,r.acc,Number(r.delta)||0,r.opKey);
      if(v){
        latest=v;
        _removePendingBalanceOp(email,r.opKey);
      }
    }
    return latest;
  }catch(e){ console.warn('[BAL] pending-op replay:',e&&e.message||e); return null; }
}

// Apply only explicit user balance mutations to the authoritative Firebase
// balance. Refreshes and generic saves never write this node.

async function _setAuthoritativeBalanceExact(email, acc, value, opKey){
  if(!fbDb || !email || (acc!=='live' && acc!=='demo')) return null;
  var ref=fbDb.ref('qx_user_balances/'+uKey(email));
  var op=opKey ? String(opKey).replace(/[^a-zA-Z0-9_:\-]/g,'_').slice(0,120) : '';
  var target=Math.max(0,Math.round(Number(value||0)*100)/100);
  if(!Number.isFinite(target)) return null;
  try{
    var result=await ref.transaction(function(cur){
      cur=cur||{};
      var ops=(cur.tradeOps && typeof cur.tradeOps==='object') ? Object.assign({},cur.tradeOps) : {};
      if(op && Object.prototype.hasOwnProperty.call(ops,op)) return cur;
      var live=Number(cur.liveBal); if(!Number.isFinite(live)) live=Number(S.bals.live)||0;
      var demo=Number(cur.demoBal); if(!Number.isFinite(demo)) demo=Number(S.bals.demo)||10000;
      var ts=Date.now();
      if(op){
        ops[op]={mode:'set',value:target,acc:acc,at:ts};
        var keys=Object.keys(ops);
        if(keys.length>800){
          keys.sort(function(a,b){return Number(ops[a]&&ops[a].at||0)-Number(ops[b]&&ops[b].at||0);});
          for(var oi=0;oi<keys.length-800;oi++) delete ops[keys[oi]];
        }
      }
      return {
        liveBal:acc==='live'?target:Math.round(live*100)/100,
        demoBal:acc==='demo'?target:Math.round(demo*100)/100,
        liveBalUpdatedAt:acc==='live'?ts:(Number(cur.liveBalUpdatedAt)||0),
        demoBalUpdatedAt:acc==='demo'?ts:(Number(cur.demoBalUpdatedAt)||0),
        balanceUpdatedAt:Math.max(Number(cur.balanceUpdatedAt)||0,ts),
        source:'user',updatedAt:ts,tradeOps:ops
      };
    });
    if(!result || !result.committed || !result.snapshot || !result.snapshot.exists()) return null;
    var v=result.snapshot.val()||{};
    var live2=Number(v.liveBal), demo2=Number(v.demoBal);
    if(Number.isFinite(live2)){
      if(!_isEntryBalanceOp){ S.bals.live=live2; STORE.liveBal=live2; }
      _persistLiveBalance(email,live2,Number(v.liveBalUpdatedAt)||Number(v.balanceUpdatedAt)||Date.now());
    }
    if(Number.isFinite(demo2)){
      if(!_isEntryBalanceOp){ S.bals.demo=demo2; STORE.demoBal=demo2; }
      _persistDemoBalance(email,demo2,Number(v.demoBalUpdatedAt)||Number(v.balanceUpdatedAt)||Date.now());
    }
    STORE.liveBalUpdatedAt=Number(v.liveBalUpdatedAt)||Number(v.balanceUpdatedAt)||Number(STORE.liveBalUpdatedAt)||0;
    STORE.demoBalUpdatedAt=Number(v.demoBalUpdatedAt)||Number(STORE.demoBalUpdatedAt)||0;
    STORE.balanceUpdatedAt=Math.max(Number(STORE.balanceUpdatedAt)||0,Number(v.balanceUpdatedAt)||0);
    STORE._authoritativeBalancesLoaded=true;
    _removePendingBalanceOp(email,op);
    updateBal(); updateWithdrawalSection();
    return v;
  }catch(e){ console.warn('[FB] authoritative exact balance set:',e&&e.message||e); return null; }
}

async function _applyAuthoritativeBalanceDelta(email, acc, delta, opKey){
  if(!fbDb || !email || (acc!=='live' && acc!=='demo')) return null;
  // All entry/settlement mutations update the UI optimistically. While their
  // Firebase transaction is pending, ignore realtime snapshots that may still
  // contain the previous balance; the transaction result will reconcile it.
  window.__qxBalanceMutationsInFlight=(Number(window.__qxBalanceMutationsInFlight)||0)+1;
  // Entry deductions are already applied optimistically to the on-screen
  // balance. Keep the UI at that local value while Firebase transactions for
  // rapid/multiple entries are in flight; otherwise the realtime listener can
  // briefly paint an older authoritative value and make the balance jump.
  var _isEntryBalanceOp = String(opKey||'').indexOf('entry:')===0;
  if(_isEntryBalanceOp){
    window.__qxEntryBalanceOpsInFlight=(Number(window.__qxEntryBalanceOpsInFlight)||0)+1;
  }
  var ref=fbDb.ref('qx_user_balances/'+uKey(email));
  var op=opKey ? String(opKey).replace(/[^a-zA-Z0-9_:\-]/g,'_').slice(0,120) : '';
  try{
    var result=await ref.transaction(function(cur){
      cur=cur||{};
      var ops=(cur.tradeOps && typeof cur.tradeOps==='object') ? Object.assign({},cur.tradeOps) : {};
      if(op && Object.prototype.hasOwnProperty.call(ops,op)) return cur;
      var live=Number(cur.liveBal);
      var demo=Number(cur.demoBal);
      if(!Number.isFinite(live)) live=Number(S.bals.live)||0;
      if(!Number.isFinite(demo)) demo=Number(S.bals.demo)||10000;
      var d=Number(delta||0);
      if(!Number.isFinite(d)) return;
      var next=(acc==='live'?live:demo)+d;
      if(!Number.isFinite(next) || next < -0.000001) return;
      next=Math.round(next*100)/100;
      var ts=Date.now();
      if(op){
        ops[op]={delta:Math.round(d*100)/100,acc:acc,at:ts};
        var keys=Object.keys(ops);
        if(keys.length>800){
          keys.sort(function(a,b){return Number(ops[a]&&ops[a].at||0)-Number(ops[b]&&ops[b].at||0);});
          for(var oi=0;oi<keys.length-800;oi++) delete ops[keys[oi]];
        }
      }
      return {
        liveBal:acc==='live'?next:Math.round(live*100)/100,
        demoBal:acc==='demo'?next:Math.round(demo*100)/100,
        liveBalUpdatedAt:acc==='live'?ts:(Number(cur.liveBalUpdatedAt)||0),
        demoBalUpdatedAt:acc==='demo'?ts:(Number(cur.demoBalUpdatedAt)||0),
        balanceUpdatedAt:Math.max(Number(cur.balanceUpdatedAt)||0,ts),
        source:'user', updatedAt:ts, tradeOps:ops
      };
    });
    if(!result || !result.committed || !result.snapshot || !result.snapshot.exists()){
      if(_isEntryBalanceOp) window.__qxEntryBalanceOpsInFlight=Math.max(0,(Number(window.__qxEntryBalanceOpsInFlight)||1)-1);
      return null;
    }
    var v=result.snapshot.val()||{};
    // Never apply this transaction's returned snapshot directly: a later trade
    // may already have committed and its callback can finish first. The final
    // outstanding mutation reads the latest committed Firebase record below.
    var live2=Number(v.liveBal), demo2=Number(v.demoBal);
    STORE.liveBalUpdatedAt=Number(v.liveBalUpdatedAt)||Number(v.balanceUpdatedAt)||Number(STORE.liveBalUpdatedAt)||0;
    STORE.demoBalUpdatedAt=Number(v.demoBalUpdatedAt)||Number(STORE.demoBalUpdatedAt)||0;
    STORE.balanceUpdatedAt=Math.max(Number(STORE.balanceUpdatedAt)||0,Number(v.balanceUpdatedAt)||0);
    STORE._authoritativeBalancesLoaded=true;
    _removePendingBalanceOp(email,op);
    if(_isEntryBalanceOp){
      window.__qxEntryBalanceOpsInFlight=Math.max(0,(Number(window.__qxEntryBalanceOpsInFlight)||1)-1);
    }
    // This runs while the current operation is still counted as in-flight.
    // Defer the final authoritative read until finally decrements the counter.
    setTimeout(function(){
      if((Number(window.__qxBalanceMutationsInFlight)||0)===0){
        _syncLatestAuthoritativeBalance(email,ref).catch(function(){});
      }
    },0);
    updateBal(); updateWithdrawalSection();
    return v;
  }catch(e){
    if(_isEntryBalanceOp){ window.__qxEntryBalanceOpsInFlight=Math.max(0,(Number(window.__qxEntryBalanceOpsInFlight)||1)-1); }
    console.warn('[FB] authoritative balance mutation:',e&&e.message||e); return null;
  }finally{
    window.__qxBalanceMutationsInFlight=Math.max(0,(Number(window.__qxBalanceMutationsInFlight)||1)-1);
  }
}

// ── MULTI-ENTRY TRADE ID / CLICK FIX ──
// Every click gets its own monotonic id, even when two clicks happen in the
// same millisecond. This prevents one trade from overwriting another trade.
var _lastTradeId = 0;
function _nextTradeId(){
  var now = Date.now();
  _lastTradeId = Math.max(now, Number(_lastTradeId)||0) + 1;
  return _lastTradeId;
}

var _tradePersistTimer=0;
var _tradeRemoteQueue=[];
function _queueTradePersistence(){
  if(_tradePersistTimer) return;
  _tradePersistTimer=setTimeout(function(){
    _tradePersistTimer=0;
    try{ _saveOpenTradesDurable(); saveTradeBalanceSnapshot(); saveS(); }catch(e){}
    // Network work is also deferred until after the rapid-click window.
    try{
      var em=STORE.currentUserEmail||STORE.loggedIn;
      if(fbDb && typeof sbSaveUserData==='function') sbSaveUserData(em);
      if(fbDb && em && typeof _persistOpenTradeRemote==='function'){
        (S.openTrades||[]).filter(function(t){return t&&t.status==='open';}).forEach(function(t){
          try{ _persistOpenTradeRemote(t,em); }catch(e){}
        });
      }
    }catch(e){}
  },120);
}

// v25: instant trade-button path. pointerdown fires immediately on touch/mouse,
// before the browser waits for the normal click event. The click is then suppressed
// so one physical tap creates exactly one trade. No chart/Firebase work is allowed here.
(function(){
  function bindInstantTradeButtons(){
    document.querySelectorAll('.trade-btns [data-trade-direction]').forEach(function(btn){
      if(btn.__instantTradeBound) return;
      btn.__instantTradeBound=true;
      btn.addEventListener('pointerdown',function(e){
        if(e.button!==undefined && e.button!==0) return;
        if(btn.__tradePointerHandled) return;
        btn.__tradePointerHandled=true;
        try{ e.preventDefault(); e.stopImmediatePropagation(); }catch(_e){}
        try{ placeTrade(btn.getAttribute('data-trade-direction')); }catch(err){ console.warn('[TRADE] instant tap:',err); }
        setTimeout(function(){btn.__tradePointerHandled=false;},40);
      },{capture:true,passive:false});
      btn.addEventListener('click',function(e){
        try{ e.preventDefault(); e.stopImmediatePropagation(); }catch(_e){}
        // Pointer-capable devices already placed the trade on pointerdown.
        // Keyboard activation still gets a normal click entry.
        if(e.detail===0 && !btn.__keyboardTradeHandled){
          btn.__keyboardTradeHandled=true;
          try{ placeTrade(btn.getAttribute('data-trade-direction')); }catch(err){ console.warn('[TRADE] keyboard:',err); }
          setTimeout(function(){btn.__keyboardTradeHandled=false;},100);
        }
      },{capture:true});
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',bindInstantTradeButtons);
  else bindInstantTradeButtons();
  setTimeout(bindInstantTradeButtons,0);
})();

var _lastPlaceTradeCallAt=0;
var _lastPlaceTradeCallDir='';
function placeTrade(dir){
  // Guard against duplicate touch/pointer/click delivery for one physical tap.
  // This does not change trade accounting; it prevents the same button press
  // from creating two separate entries within the browser event burst.
  var _placeNow=Date.now();
  if(_lastPlaceTradeCallDir===dir && (_placeNow-_lastPlaceTradeCallAt)<350) return false;
  _lastPlaceTradeCallAt=_placeNow;
  _lastPlaceTradeCallDir=dir;
  // V30: exact balance accounting — local UI changes immediately, while the
  // authoritative Firebase balance is changed exactly once by the delta call.
  // V27: accept every tap as a separate entry. All values that can throw are
  // resolved BEFORE touching the balance, so a failed render/persistence step
  // can never leave the user charged for an entry that was not created.
  if(dir!=='up' && dir!=='down') return false;
  try{
    const investInput=document.getElementById('invest-inp');
    const tradeAcc=(S.acc==='demo'?'demo':'live');
    const availableBalance=Number(S.bals[tradeAcc])||0;

    // Resolve the entry amount from the CURRENT selected mode at the exact
    // moment the trade is placed. Percentage mode always uses the current
    // account balance; dollar mode uses exactly the dollar value entered.
    let amount=0;
    if(investMode==='percent'){
      const pct=Math.min(100,Math.max(1,parseFloat(investInput&&investInput.value)||1));
      amount=Math.round((availableBalance*pct/100)*100)/100;
      S.invest=amount;
      if(investInput){ investInput.value=pct; investInput.dataset.mode='percent'; }
    }else{
      amount=Math.round((Number(S.invest)||parseFloat(investInput&&investInput.value)||0)*100)/100;
      if(amount>0) S.invest=amount;
      if(investInput){ investInput.value=amount; investInput.dataset.mode='amount'; }
    }

    if(amount<=0 || amount>S.bals[tradeAcc]){ showOutFundsModal(); return false; }

    // Resolve the selected TIMER/TIME value BEFORE the balance deduction.
    // TIMER = duration from the moment the trade is placed.
    // TIME  = exact Bangladesh (UTC+6) clock minute selected by the user.
    const timerEl=document.getElementById('timer-inp');
    const timerStr=(timerEl && timerEl.value) ? String(timerEl.value) : '00:01:00';
    const nowMs=Date.now();
    const now=Math.floor(nowMs/1000);
    let durSec=60;
    let endTimeMs=0;
    if(timerTabMode==='time' && /^\d{1,2}:\d{2}$/.test(timerStr)){
      const hm=timerStr.split(':').map(Number);
      let targetMin=(hm[0]*60)+hm[1];
      const bdNow=new Date(nowMs+6*60*60*1000);
      const currentMin=bdNow.getUTCHours()*60+bdNow.getUTCMinutes();
      const currentSec=bdNow.getUTCSeconds();

      /* TIME mode: selected HH:MM is the expiry cutoff (HH:MM:00).
         If 30 seconds or more remain, expire at that cutoff. If less than
         30 seconds remain, keep the remaining seconds and add one full minute.
         Example: 02:25:20 -> 02:26 = 00:40;
                  02:25:49 -> 02:26 = 01:11 (expires at 02:27:00). */
      let targetDayOffset=0;
      if(targetMin<=currentMin) targetDayOffset=1;

      const dayStartUtcMs=Date.UTC(
        bdNow.getUTCFullYear(),bdNow.getUTCMonth(),bdNow.getUTCDate(),0,0,0,0
      );
      let targetStartBdMs=dayStartUtcMs+(targetMin*60*1000)+(targetDayOffset*24*60*60*1000);
      let targetStartUtcMs=targetStartBdMs-(6*60*60*1000);
      while(targetStartUtcMs<=nowMs) targetStartUtcMs+=24*60*60*1000;

      let remainingMs=targetStartUtcMs-nowMs;
      // Never let a TIME entry expire inside the final 30 seconds.
      if(remainingMs<30000){
        targetStartUtcMs+=60*1000;
        remainingMs=targetStartUtcMs-nowMs;
      }
      endTimeMs=targetStartUtcMs;
      durSec=Math.max(1,Math.ceil(remainingMs/1000));
    }else{
      const parts=timerStr.split(':').map(Number);
      if(/^\d+(?:\.\d+)?s$/i.test(timerStr)) durSec=parseFloat(timerStr);
      else if(parts.length===3) durSec=parts[0]*3600+parts[1]*60+parts[2];
      else if(parts.length===2) durSec=parts[0]*60+parts[1];
      else durSec=60;
      durSec=Math.max(5,Number(durSec)||60);
      endTimeMs=nowMs+(durSec*1000);
    }
    const tradeId=_nextTradeId();
    const price=Number(S.price)||0;
    const assetName=String((S.asset&&S.asset.name)||'');
    let marketKey='';
    try{ marketKey=_marketKey(S.asset); }catch(_eMK){ marketKey=_marketKey(assetName); }

    // Build the complete entry first. Nothing after the balance deduction is
    // allowed to determine whether an entry exists.
    const tr={id:tradeId,dir:dir,acc:tradeAcc,isDemo:(tradeAcc==='demo'),amount:amount,
      price:price,entryPrice:price,asset:assetName,status:'open',pay:Number((S.asset&&S.asset.pay)||0),
      userEmail:STORE.currentUserEmail||STORE.loggedIn||'',openedAt:new Date(tradeId).toLocaleTimeString(),openedAtMs:tradeId};
    tr.entryCandleTime=(live&&live.t)||now;
    tr.timeframe=String(S.tf||'1m');
    tr.endTime=Math.ceil(endTimeMs/1000);
    tr.endTimeMs=endTimeMs;
    tr.durationSec=durSec;
    tr.openTime=now;

    const marker={dir:dir,acc:tradeAcc,asset:assetName,marketKey:marketKey,entryPrice:price,amount:amount,
      openTime:now,openTimeMs:nowMs,entryCandleTime:tr.entryCandleTime,endTime:tr.endTime,endTimeMs:endTimeMs,tradeRef:tr};

    // === COMMIT THE ENTRY ===
    // Deduct once, then immediately append BOTH the trade and its marker.
    // Multiple rapid clicks therefore become [entry1, entry2, entry3...].
    S.bals[tradeAcc]=Math.round((Number(S.bals[tradeAcc])-amount)*100)/100;
    var _entryBalanceTs=Date.now();
    STORE.balanceUpdatedAt=_entryBalanceTs;
    if(tradeAcc==='demo'){
      STORE.demoBal=S.bals.demo; STORE.demoBalUpdatedAt=_entryBalanceTs;
      try{ _markDemoBalanceChanged(STORE.currentUserEmail||STORE.loggedIn,S.bals.demo); }catch(_eDemoMark){}
    }else{
      STORE.liveBal=S.bals.live; STORE.liveBalUpdatedAt=_entryBalanceTs;
      try{ _persistLiveBalance(STORE.currentUserEmail||STORE.loggedIn,S.bals.live,_entryBalanceTs); }catch(_eLiveMark){}
    }
    S.openTrades.push(tr);
    try{ recordDailyLiveEntry(tr); }catch(_eDailyEntry){}
    openTradeMarkers.push(marker);
    STORE.pendingTradeBalance=true;

    // Persist the exact local state immediately. These are local writes only;
    // Firebase/network work remains asynchronous and can never block another tap.
    try{ saveTradeBalanceSnapshot(); }catch(_eSnap){}
    try{ _saveBalanceGuard(STORE.currentUserEmail||STORE.loggedIn); }catch(_eGuard){}
    try{ _saveOpenTradesDurable(); }catch(_eOpen){}
    try{ updateBal(); }catch(_eBal){}
    try{ updateActiveTradesWidget(); }catch(_eWidget){}

    // Paint THIS marker immediately rather than waiting for the market clock.
    // requestAnimationFrame coalesces rapid taps without dropping any marker.
    try{ requestAnimationFrame(function(){try{drawChart();}catch(e){}}); }catch(_eRAF){ try{drawChart();}catch(e){} }

    // Remote balance/trade persistence is intentionally fire-and-forget.
    if(fbDb && typeof _applyAuthoritativeBalanceDelta==='function'){
      const em=STORE.currentUserEmail||STORE.loggedIn||'';
      const _entryOp='entry:'+String(tradeId);
      _savePendingBalanceOp(em,tradeAcc,-amount,_entryOp);
      Promise.resolve().then(function(){
        return _applyAuthoritativeBalanceDelta(em,tradeAcc,-amount,_entryOp);
      }).catch(function(e){ console.warn('[TRADE] authoritative stake deduction:',e&&e.message||e); });
    }
    if(typeof _queueTradePersistence==='function') _queueTradePersistence();
    return true;
  }catch(err){
    console.warn('[TRADE] entry error:',err&&err.message||err);
    // IMPORTANT: if an unexpected exception occurs before S.openTrades.push(),
    // do not silently leave the user charged. The commit point above is atomic
    // from the UI's perspective; all risky work is before it or guarded after it.
    return false;
  }
}

/* v31 settlement fix: resolve the expiry price from the trade's own market.
   A trade must never settle against whatever asset the user happens to have
   selected at expiry. Also avoid the old 0.01% tie band, which could turn a
   genuine small win into a LOSS. */
function _tradeSettlementPrice(tr, fallbackPrice){
  try{
    var assetName=String(tr&&tr.asset||'').trim();
    var ms=Number(tr&&tr.endTimeMs||0)||((Number(tr&&tr.endTime||0))*1000);
    var tf=String(tr&&tr.timeframe||S.tf||'1m');
    if(assetName && ms && typeof window._qxSettlementMarketPriceAt==='function'){
      var price=Number(window._qxSettlementMarketPriceAt(assetName,ms,tf));
      if(Number.isFinite(price)&&price>0) return price;
    }
    // Never settle a trade using another market's currently displayed price.
    // The fallback is valid only while the same market is still selected.
    var selected=String(S&&S.asset&&S.asset.name||'').trim();
    if(!assetName || selected===assetName){
      var fallback=Number(fallbackPrice);
      if(Number.isFinite(fallback)&&fallback>0) return fallback;
    }
    return 0;
  }catch(e){return 0;}
}

function settleTrade(tr, suppressResult){
  if(!tr || !tr.id || tr.status!=='open') return false;
  // HARD EXPIRY GUARD: never credit a payout before the trade's exact
  // millisecond deadline. Any caller using the old second-rounded deadline
  // is rejected until the real countdown has finished.
  var _settleDeadlineMs=Number(tr.endTimeMs||0) || (Number(tr.endTime||0)*1000);
  if(_settleDeadlineMs>0 && Date.now() < _settleDeadlineMs) return false;
  // Validate the actual expiry quote before removing the trade from the open
  // ledger. A missing/zero quote must never be interpreted as a DOWN-trade win.
  var closePrice = _tradeSettlementPrice(tr, S.price);
  var entryPrice = Number(tr.entryPrice||tr.price)||0;
  if(!Number.isFinite(closePrice) || closePrice<=0 || !Number.isFinite(entryPrice) || entryPrice<=0){
    console.warn('[TRADE] settlement deferred: valid expiry quote unavailable',tr.id);
    return false;
  }
  tr.status='settling';
  // Preserve the exact on-screen entry point before the marker is removed.
  var settleMarker = (typeof openTradeMarkers!=='undefined')
    ? openTradeMarkers.find(function(m){ return m.tradeRef && m.tradeRef.id===tr.id; })
    : null;
  if(settleMarker){
    tr._resultAnchorX = Number(settleMarker._screenEntryX);
    tr._resultAnchorY = Number(settleMarker._screenEntryY);
    tr._resultEntryCandleTime = Number(settleMarker.entryCandleTime || settleMarker.openTime || 0);
    tr._resultEntryPrice = Number(settleMarker.entryPrice || tr.price || 0);
  }
  S.openTrades = S.openTrades.filter(t => t.id !== tr.id);
  // Do not perform synchronous localStorage/Firebase writes on the timer's hot
  // path. The result and local balance are updated first; persistence follows
  // asynchronously so the countdown never freezes at expiry.
  setTimeout(function(){ try{ _saveOpenTradesDurable(); }catch(_eOpenSave){} },0);
  if(fbDb && typeof _removeOpenTradeRemote==='function') setTimeout(function(){ try{ _removeOpenTradeRemote(tr.id,STORE.currentUserEmail||STORE.loggedIn); }catch(_eRemove){} },0);
  // IMPORTANT: settle against the exact market/asset that was entered, at the
  // exact expiry timestamp. Never use the currently selected S.price when the
  // user switched assets while the trade was running.
  var dir = tr.dir;
  var tradeAcc = tr.acc || 'live';
  // No arbitrary 0.01% loss band: any genuine price move in the trade
  // direction is a win. Only an effectively exact tie is treated as a tie/loss.
  var tieEpsilon=Math.max(Math.abs(entryPrice)*1e-12,1e-12);
  var priceWon;
  if(Math.abs(closePrice-entryPrice)<=tieEpsilon){ priceWon = false; }
  else if(dir === 'up'){ priceWon = closePrice > entryPrice; }
  else { priceWon = closePrice < entryPrice; }
  // FINAL RESULT RULE: the actual expiry price is authoritative.
  // An adverse price move MUST remain a LOSS and can never be converted to a
  // WIN by an admin streak/override. This prevents a genuine losing trade
  // from receiving profit/payout.
  var won = priceWon;
  console.log('[TRADE] dir='+tr.dir+' entry='+entryPrice.toFixed(5)+' close='+closePrice.toFixed(5)+
    ' priceWon='+priceWon+' → '+(won?'WIN':'LOSS'));
  tr.status = won ? 'win' : 'loss';
  tr.closePrice = closePrice;
  tr.entryPrice = entryPrice;
  tr.closedAt = new Date().toLocaleTimeString();
  tr.closedAtMs = Date.now();
  tr.closedDate = new Date().toLocaleDateString();
  var _stakeCents=Math.round((Number(tr.amount)||0)*100);
  var _payRate=Math.max(0,Number(tr.pay)||0);
  tr.payoutReturn = won ? Math.round((_stakeCents/100) * (1 + (_payRate/100)) * 100)/100 : 0;
  tr.profit = won ? Math.round((_stakeCents/100) * (_payRate/100) * 100)/100 : -(_stakeCents/100);
  tr.settlementApplied = true;
  tr.settlementKey = 'settle:'+String(tr.id);
  tr.balanceDelta = won ? Math.max(0, Number(tr.payoutReturn)||0) : 0;
  S.closedTrades.unshift(tr);
  try{ recordDailyLiveResult(tr); }catch(_eDailyResult){}
  // Paint the settled balance and the user's signed daily P/L immediately.
  // Do this before any Firebase/network work so a WIN or LOSS is visible in
  // the same UI frame and the leaderboard does not wait for the remote write.
  if(won){
    var payout = Number(tr.payoutReturn)|| (tr.amount * (1 + (tr.pay||80) / 100));
    var profit = Number(tr.profit)|| (payout - tr.amount);
    // The stake was deducted at ENTRY. On WIN the account must receive the
    // complete return: original entry + net profit. Example: $10 entry at 80%
    // profit => +$18 at settlement, so $90 becomes $108.
    S.bals[tradeAcc] = Math.round((Number(S.bals[tradeAcc]) + payout) * 100) / 100;
    if(tradeAcc==='demo') _markDemoBalanceChanged(STORE.currentUserEmail||STORE.loggedIn, S.bals.demo);
    S.wins++;
    if(!suppressResult) showPremiumTradeResult(tr, true, profit, payout);
  } else {
    // LOSS: the stake was already deducted at ENTRY. Settlement credit is
    // exactly $0 — never add stake, payout, or profit to the account.
    tr.payoutReturn = 0;
    tr.profit = -Math.abs(Number(tr.amount)||0);
    tr.balanceDelta = 0;
    if(tradeAcc==='demo') _markDemoBalanceChanged(STORE.currentUserEmail||STORE.loggedIn, S.bals.demo);
    S.losses++;
    if(!suppressResult) showPremiumTradeResult(tr, false, -Math.abs(Number(tr.amount)||0), 0);
  }
  var _settleBalanceTs=Date.now();
  STORE.balanceUpdatedAt=_settleBalanceTs;
  if(tradeAcc==='demo'){
    STORE.demoBal=S.bals.demo; STORE.demoBalUpdatedAt=_settleBalanceTs;
    try{ _persistDemoBalance(STORE.currentUserEmail||STORE.loggedIn,S.bals.demo,_settleBalanceTs); }catch(_eDemoPersistSettle){}
  }else{
    STORE.liveBal=S.bals.live; STORE.liveBalUpdatedAt=_settleBalanceTs;
    try{ _persistLiveBalance(STORE.currentUserEmail||STORE.loggedIn,S.bals.live,_settleBalanceTs); }catch(_eLivePersistSettle){}
  }
  updateBal();
  try{ _saveBalanceGuard(STORE.currentUserEmail||STORE.loggedIn); }catch(_eGuardSettle){}
  try{ saveTradeBalanceSnapshot(); }catch(_eSettleSnap){}
  try{ if(typeof window._qxRefreshLeaderboardFromLocalTrade==='function') window._qxRefreshLeaderboardFromLocalTrade(tr); }catch(_eLocalLB){}
  // Balance accounting is delta-based and atomic: the stake was deducted at
  // entry; LOSS adds $0; WIN adds the complete payout (entry + net profit).
  // Example: $10 entry at 80% => +$18 at settlement.
  var _settleDelta = won ? Math.max(0, Number(tr.payoutReturn||0)) : 0;
  var _settleEmail = STORE.currentUserEmail||STORE.loggedIn||'';
  if(fbDb && _settleEmail && typeof _applyAuthoritativeBalanceDelta==='function'){
    // IMPORTANT: the stake was already deducted remotely at ENTRY.
    // Settlement therefore credits the complete WIN return: entry stake + net profit.
    // LOSS => +$0. The unique settlement key makes the credit idempotent.
    var _settleOp='settle:'+String(tr.id);
    _savePendingBalanceOp(_settleEmail,tradeAcc,_settleDelta,_settleOp);
    _applyAuthoritativeBalanceDelta(_settleEmail,tradeAcc,_settleDelta,_settleOp)
      .then(function(){
        // Do not repaint from this operation's callback snapshot: another trade
        // may have settled after it. The delta helper reconciles against the
        // newest Firebase record after all in-flight balance mutations finish.
        setTimeout(function(){ try{ sbSaveUserData(_settleEmail); }catch(_eSyncAfterSettle){} },0);
      }).catch(function(e){ console.warn('[TRADE] authoritative settlement:',e&&e.message||e); setTimeout(function(){try{sbSaveUserData(_settleEmail);}catch(_eFallbackSync){}},0); });
  } else {
    setTimeout(function(){ try{ saveS(); }catch(_eSaveFallback){} },0);
  }
  setTimeout(function(){
    try{ updateActiveTradesWidget(); }catch(_eWidget){}
    try{ renderTrades('all'); }catch(_eTrades){}
    try{ saveS(); saveStore(STORE); }catch(_eLocalPersist){}
    STORE.pendingTradeBalance=(S.openTrades||[]).some(function(t){return t&&t.status==='open';});
  },0);
  // Persist Force Win/Loss counters after each real trade so admin and user stay in sync.
  if(fbDb && tradeAcc !== 'demo' && typeof sbSaveAdminSettings==='function'){ sbSaveAdminSettings(); }
  if(fbDb){
    var _trEmail = STORE.currentUserEmail || STORE.loggedIn;
    if(_trEmail){ _persistClosedTradeDurable(tr,_trEmail); }
  }
}

// ── DEPOSIT ──
function depTab(tab,el){ initDepContent(tab||'popular'); }
function openDepositLive(){
  // If Deposit is tapped while Payments is open, close Payments first so the
  // Deposit page becomes the only visible page immediately.
  try{ if(document.getElementById('payments-page')?.classList.contains('open')) closeOv('payments-page'); }catch(e){}
  // Deposit is ALWAYS a Live-account action. Force the account state first,
  // then persist it in every refresh-safe local key before opening the page.
  // The short lock also prevents a late bootstrap/save callback from putting
  // the user back on Demo while the Deposit flow is being opened.
  var now=Date.now();
  STORE._depositForceLiveUntil=now+5000;
  S.acc='live'; S.isDemo=false; STORE.selectedAcc='live';
  try{
    var email=STORE.currentUserEmail||STORE.loggedIn||'';
    var base=JSON.parse(localStorage.getItem('qx_store')||'{}');
    base.selectedAcc='live';
    if(email){
      var key=String(email).toLowerCase().replace(/[^a-z0-9]/gi,'_');
      localStorage.setItem('qx_selected_account_'+key,'live');
      base.loggedIn=base.loggedIn||email; base.currentUserEmail=base.currentUserEmail||email;
      localStorage.setItem('qx_store_'+key,JSON.stringify(Object.assign({},STORE,{selectedAcc:'live',_depositForceLiveUntil:now+5000})));
    }
    localStorage.setItem('qx_store',JSON.stringify(base));
  }catch(e){}
  try{ saveS(); }catch(e){}
  try{ ['live','demo'].forEach(function(x){ var r=document.getElementById(x+'-radio'),i=document.getElementById(x+'-item'); if(r)r.className='acc-radio'+(x==='live'?' on':''); if(i)i.className='acc-item'+(x==='live'?' sel':''); }); }catch(e){}
  try{ updateBal(); }catch(e){}
  try{ closeAllPop(); }catch(e){}
  openOv('dep-page');
}

function getDepositMethods(){
  const custom=Array.isArray(S.adm.payments?.customMethods)?S.adm.payments.customMethods:[];
  const custom2=Array.isArray(S.adm.customMethods)?S.adm.customMethods:custom;
  const base=[]; const seen={};
  Object.keys(ALL_METHODS).forEach(g=>(ALL_METHODS[g]||[]).forEach(m=>{if(!seen[m.id]){seen[m.id]=1;base.push(Object.assign({},m,{category:g==='epay'?'epay':g==='crypto'?'crypto':'popular'}));}}));
  custom2.forEach(m=>{if(!seen[m.id]){seen[m.id]=1;base.push(Object.assign({bg:'#1769ff',txt:'PAY',clr:'#fff',min:'$10.00',rate:1,cur:'USD',category:'crypto'},m));}});
  base.forEach(m=>{
    const p=S.adm.payments||{};
    if(p['name_'+m.id])m.name=p['name_'+m.id];
    if(Object.prototype.hasOwnProperty.call(p,'min_'+m.id) && String(p['min_'+m.id]).trim()!=='')m.min=String(p['min_'+m.id]).trim().startsWith('$')?String(p['min_'+m.id]).trim():'$'+String(p['min_'+m.id]).trim();
    if(p['cur_'+m.id])m.cur=p['cur_'+m.id];
    if(p['rate_'+m.id])m.rate=parseFloat(p['rate_'+m.id])||m.rate;
    if(p['logo_'+m.id]||p['defaultLogo_'+m.id])m.logo=p['logo_'+m.id]||p['defaultLogo_'+m.id];
    if(Object.prototype.hasOwnProperty.call(p,'qr_'+m.id)) m.qr=String(p['qr_'+m.id]||'').trim();
    const resolvedAddr=Object.prototype.hasOwnProperty.call(p,'num_'+m.id)
      ? p['num_'+m.id]
      : (Object.prototype.hasOwnProperty.call(p,'addr_'+m.id) ? p['addr_'+m.id] : (m.address||''));
    m.address=String(resolvedAddr||'').trim();
  });
  const order=Array.isArray(S.adm.payments?.paymentOrder)?S.adm.payments.paymentOrder:[]; const rank={}; order.forEach((id,i)=>rank[id]=i);
  const removed=Array.isArray(S.adm.payments?.removedMethods)?S.adm.payments.removedMethods:[]; return base.filter(m=>!removed.includes(m.id) && S.adm.payments[m.id]!==false).sort((a,b)=>(rank[a.id]??9999)-(rank[b.id]??9999));
}
function _showcaseSvgUri(svg){
  return 'data:image/svg+xml;charset=UTF-8,'+encodeURIComponent(svg);
}
function _showcaseDualIcon(leftSvg, rightSvg){
  return _showcaseSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${leftSvg}${rightSvg}</svg>`);
}
const SHOWCASE_LOGOS = {
  visa_mastercard: _showcaseSvgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="24" cy="32" r="15" fill="#EB001B"/><circle cx="40" cy="32" r="15" fill="#F79E1B"/><path d="M32 19.8a15 15 0 0 0 0 24.4 15 15 0 0 0 0-24.4z" fill="#FF5F00"/></svg>'),
  bybit_pay: _showcaseSvgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="4" y="4" width="56" height="56" rx="12" fill="#121417"/><text x="11" y="38" font-family="Arial,Helvetica,sans-serif" font-size="14" font-weight="800" fill="#fff">BYB</text><rect x="41.5" y="23.5" width="3" height="3" rx="0.8" fill="#F7A600"/><rect x="41.5" y="28" width="3" height="10" rx="0.8" fill="#F7A600"/><text x="46" y="38" font-family="Arial,Helvetica,sans-serif" font-size="14" font-weight="800" fill="#fff">T</text></svg>'),
  kucoin_pay: _showcaseSvgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="4" y="4" width="56" height="56" rx="12" fill="#00B87A"/><path d="M22 18v28M23 32l14-14 7 7-7 7 7 7-7 7-14-14" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="38" cy="32" r="3.2" fill="#fff"/></svg>'),
  usdt_erc: _showcaseDualIcon(
    '<circle cx="23" cy="32" r="16" fill="#26A17B"/><path d="M16 24h14v3.2h-5.3v2.5c3.8.2 6.6.9 6.6 1.8s-2.8 1.6-6.6 1.8v7.7h-3.4v-7.7c-3.8-.2-6.6-.9-6.6-1.8s2.8-1.6 6.6-1.8v-2.5H16V24z" fill="#fff"/>',
    '<circle cx="45" cy="32" r="12" fill="#EDF0F4" stroke="#fff" stroke-width="2"/><polygon points="45,23 39.5,32 45,35.2 50.5,32" fill="#3C3C3B"/><polygon points="45,36.4 39.5,33.2 45,41 50.5,33.2" fill="#62688F"/>'
  ),
  usdt_poly: _showcaseDualIcon(
    '<circle cx="23" cy="32" r="16" fill="#26A17B"/><path d="M16 24h14v3.2h-5.3v2.5c3.8.2 6.6.9 6.6 1.8s-2.8 1.6-6.6 1.8v7.7h-3.4v-7.7c-3.8-.2-6.6-.9-6.6-1.8s2.8-1.6 6.6-1.8v-2.5H16V24z" fill="#fff"/>',
    '<circle cx="45" cy="32" r="12" fill="#8247E5" stroke="#fff" stroke-width="2"/><circle cx="41" cy="32" r="3.2" fill="none" stroke="#fff" stroke-width="2.1"/><circle cx="49" cy="32" r="3.2" fill="none" stroke="#fff" stroke-width="2.1"/>'
  ),
  usdc_erc: _showcaseDualIcon(
    '<circle cx="23" cy="32" r="16" fill="#2775CA"/><circle cx="23" cy="32" r="10.5" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="12 5"/><text x="23" y="36.5" text-anchor="middle" font-family="Arial,sans-serif" font-size="14" font-weight="700" fill="#fff">$</text>',
    '<circle cx="45" cy="32" r="12" fill="#EDF0F4" stroke="#fff" stroke-width="2"/><polygon points="45,23 39.5,32 45,35.2 50.5,32" fill="#3C3C3B"/><polygon points="45,36.4 39.5,33.2 45,41 50.5,33.2" fill="#62688F"/>'
  ),
  usdc_poly: _showcaseDualIcon(
    '<circle cx="23" cy="32" r="16" fill="#2775CA"/><circle cx="23" cy="32" r="10.5" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="12 5"/><text x="23" y="36.5" text-anchor="middle" font-family="Arial,sans-serif" font-size="14" font-weight="700" fill="#fff">$</text>',
    '<circle cx="45" cy="32" r="12" fill="#8247E5" stroke="#fff" stroke-width="2"/><circle cx="41" cy="32" r="3.2" fill="none" stroke="#fff" stroke-width="2.1"/><circle cx="49" cy="32" r="3.2" fill="none" stroke="#fff" stroke-width="2.1"/>'
  ),
  usdc_bep: _showcaseSvgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="24" fill="#2775CA"/><circle cx="32" cy="32" r="16" fill="none" stroke="#fff" stroke-width="2.8" stroke-dasharray="18 7"/><text x="32" y="39" text-anchor="middle" font-family="Arial,sans-serif" font-size="22" font-weight="800" fill="#fff">$</text></svg>'),
  btc: _showcaseSvgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="24" fill="#F7931A"/><text x="32" y="41" text-anchor="middle" font-family="Arial,sans-serif" font-size="28" font-weight="800" fill="#fff" transform="rotate(12 32 32)">₿</text></svg>'),
  eth: _showcaseSvgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="24" fill="#ECEFF4"/><polygon points="32,12 20,32.5 32,39.5 44,32.5" fill="#343434"/><polygon points="32,12 32,39.5 44,32.5" fill="#181818"/><polygon points="32,42 20,35 32,52 44,35" fill="#4E535C"/><polygon points="32,42 32,52 44,35" fill="#2B2E33"/></svg>'),
  ltc: _showcaseSvgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="24" fill="#345D9D"/><path d="M27 18h7l-3.5 14 5.5-2-1 4-5.5 2-1.5 6h14l-1.5 6H20l3-12-3.5 1.3 1-4 3.5-1.3z" fill="#fff"/></svg>'),
  bch: _showcaseSvgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="24" fill="#8DC351"/><text x="32" y="41" text-anchor="middle" font-family="Arial,sans-serif" font-size="27" font-weight="800" fill="#fff" transform="rotate(-14 32 32)">₿</text></svg>'),
  trx: _showcaseSvgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><polygon points="12,16 52,24 30,52" fill="none" stroke="#EF0027" stroke-width="3.2" stroke-linejoin="round"/><polyline points="12,16 32,29 52,24" fill="none" stroke="#EF0027" stroke-width="2.6"/><line x1="32" y1="29" x2="30" y2="52" stroke="#EF0027" stroke-width="2.6"/><line x1="42" y1="22" x2="32" y2="29" stroke="#EF0027" stroke-width="2.6"/></svg>'),
  dash: _showcaseSvgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="24" fill="#008CE7"/><path d="M21 22h18c6 0 9 3.6 7.5 10l-1.3 5c-1.5 5.6-5.5 9-12 9H16l2.2-6.5h14.3c3 0 4.6-1.4 5.3-4l.9-3.4c.6-2.4-.5-3.6-3.4-3.6H19L21 22z" fill="#fff"/><path d="M15 31h11l-1.6 5H13.4z" fill="#fff"/></svg>'),
  matic: _showcaseSvgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M42.5 23.5l-5.5 3.2v6.4l-5 2.9-5-2.9v-6.4l5-2.9 3.5 2 4.5-2.6-8-4.6-12.5 7.2v14.4l12.5 7.2 9.5-5.5v-6.4l5-2.9 5 2.9v6.4l-5 2.9-3.5-2-4.5 2.6 8 4.6 12.5-7.2V27.6l-12.5-7.2z" fill="#8247E5"/></svg>'),
  dai: _showcaseSvgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="24" fill="#F5AC37"/><path d="M22 20h10.5c7.5 0 13 4.8 13 12s-5.5 12-13 12H22V20zm5 4.2v15.6h5.3c5 0 8.2-3 8.2-7.8s-3.2-7.8-8.2-7.8H27z" fill="#fff"/><rect x="17" y="27" width="29" height="3.2" fill="#fff"/><rect x="17" y="33.8" width="29" height="3.2" fill="#fff"/></svg>'),
  sol: _showcaseSvgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="sg" x1="0%" y1="100%" x2="100%" y2="0%"><stop offset="0%" stop-color="#00FFA3"/><stop offset="50%" stop-color="#03E1FF"/><stop offset="100%" stop-color="#DC1FFF"/></linearGradient></defs><path d="M16 22l5-5h28l-5 5H16zm0 12.5l5-5h28l-5 5H16zM44 47l5-5H21l-5 5h28z" fill="url(#sg)"/></svg>'),
  dot: _showcaseSvgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><ellipse cx="32" cy="14" rx="8" ry="5.5" fill="#E6007A"/><ellipse cx="32" cy="50" rx="8" ry="5.5" fill="#E6007A"/><ellipse cx="16.5" cy="23" rx="5.5" ry="7.8" transform="rotate(-30 16.5 23)" fill="#E6007A"/><ellipse cx="47.5" cy="41" rx="5.5" ry="7.8" transform="rotate(-30 47.5 41)" fill="#E6007A"/><ellipse cx="16.5" cy="41" rx="5.5" ry="7.8" transform="rotate(30 16.5 41)" fill="#E6007A"/><ellipse cx="47.5" cy="23" rx="5.5" ry="7.8" transform="rotate(30 47.5 23)" fill="#E6007A"/></svg>'),
  shib: _showcaseDualIcon(
    '<circle cx="23" cy="32" r="16" fill="#FFA409"/><circle cx="23" cy="33" r="11.5" fill="#FFE7C2"/><polygon points="14,22 20,25 16,30" fill="#D9531E"/><polygon points="32,22 26,25 30,30" fill="#D9531E"/><circle cx="19.5" cy="31" r="1.6" fill="#1F2937"/><circle cx="26.5" cy="31" r="1.6" fill="#1F2937"/><polygon points="23,33.5 21,36 25,36" fill="#1F2937"/>',
    '<circle cx="45" cy="32" r="12" fill="#EDF0F4" stroke="#fff" stroke-width="2"/><polygon points="45,23 39.5,32 45,35.2 50.5,32" fill="#3C3C3B"/><polygon points="45,36.4 39.5,33.2 45,41 50.5,33.2" fill="#62688F"/>'
  ),
  zec: _showcaseSvgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="24" fill="#111"/><circle cx="32" cy="32" r="19" fill="#F4B728"/><path d="M29.5 17h5v4h5.5v4.2L29.5 38.8H40V43h-5.5v4h-5v-4H24v-4.2L34.5 25.2H24V21h5.5v-4z" fill="#111"/></svg>'),
  doge: _showcaseSvgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="24" fill="#C2A633"/><text x="32" y="41" text-anchor="middle" font-family="Arial,sans-serif" font-size="28" font-weight="800" fill="#fff">Ð</text></svg>'),
  xrp: _showcaseSvgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M14 16h7.5l10.5 10.6L42.5 16H50L35.6 30.4c-2 2-5.2 2-7.2 0L14 16zm36 32h-7.5L32 37.4 21.5 48H14l14.4-14.4c2-2 5.2-2 7.2 0L50 48z" fill="#181A20"/></svg>'),
  ton: _showcaseSvgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="24" fill="#0098EA"/><path d="M20 22h24c2.4 0 3.9 2.6 2.7 4.7L34 48.2c-.9 1.5-3.1 1.5-4 0L17.3 26.7C16.1 24.6 17.6 22 20 22z" fill="none" stroke="#fff" stroke-width="3.4"/><line x1="32" y1="22" x2="32" y2="48" stroke="#fff" stroke-width="3.2"/></svg>'),
  ape: _showcaseSvgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="24" fill="#0054FA"/><circle cx="32" cy="32" r="19" fill="none" stroke="#fff" stroke-width="1.6" stroke-dasharray="3 2"/><path d="M23 30c0-6 4-10 9-10s9 4 9 10v6c0 5-4 8-9 8s-9-3-9-8v-6z" fill="none" stroke="#fff" stroke-width="2.4"/><circle cx="28" cy="30" r="2" fill="#fff"/><circle cx="36" cy="30" r="2" fill="#fff"/><path d="M27 37h10" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>'),
  uni: _showcaseSvgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M46 14l-9 10c4 2.5 7 6.5 7.5 11.5L48 39l-6 1c-1.5 3.5-5 6-9.5 6-5.5 0-9.5-3-11-7-2.5-.5-4.5-2.5-4.5-5 0-2.5 1.8-4.5 4.2-4.8C22.5 23 27 19 33 19c1.5 0 2.8.2 4 .6L46 14z" fill="#FF007A"/></svg>'),
  avax: _showcaseSvgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="24" fill="#E84142"/><path d="M32 17l-13 24h8.5l4.5-8.5 4.5 8.5H45L32 17zm10.5 15l-4.5 9h9l-4.5-9z" fill="#fff"/></svg>')
};

const SHOWCASE_BANKS_METHODS = [
  {id:'visa_mastercard', name:'VISA/Mastercard', min:'$11.00', logo:SHOWCASE_LOGOS.visa_mastercard, showcaseOnly:true}
];

const SHOWCASE_POPULAR_ORDER = [
  {refId:'binance', fallbackName:'Binance Pay', min:'$10.00'},
  {refId:'bkash', fallbackName:'Bkash (P2C)', min:'$10.00'},
  {refId:'nagad', fallbackName:'Nagad (P2C)', min:'$10.00'},
  {refId:'usdt_bep', fallbackName:'USDT (BEP-20)', min:'$10.00'},
  {id:'bybit_pay', name:'Bybit Pay', min:'$10.00', logo:SHOWCASE_LOGOS.bybit_pay, showcaseOnly:true},
  {refId:'usdt_trc', fallbackName:'USDT (TRC-20)', min:'$10.00'},
  {id:'kucoin_pay', name:'Kucoin Pay', min:'$10.00', logo:SHOWCASE_LOGOS.kucoin_pay, showcaseOnly:true}
];

const SHOWCASE_CRYPTO_CATALOG = [
  {id:'bybit_pay', name:'Bybit Pay', min:'$10.00', logo:SHOWCASE_LOGOS.bybit_pay, showcaseOnly:true},
  {refId:'binance', fallbackName:'Binance Pay', min:'$10.00'},
  {refId:'usdt_trc', fallbackName:'USDT (TRC-20)', min:'$10.00'},
  {id:'usdt_erc', name:'USDT (ERC-20)', min:'$10.00', logo:SHOWCASE_LOGOS.usdt_erc, showcaseOnly:true},
  {id:'usdt_poly', name:'USDT (Polygon)', min:'$10.00', logo:SHOWCASE_LOGOS.usdt_poly, showcaseOnly:true},
  {id:'usdc_erc', name:'USDC (ERC-20)', min:'$10.00', logo:SHOWCASE_LOGOS.usdc_erc, showcaseOnly:true},
  {id:'usdc_poly', name:'USDC (Polygon)', min:'$10.00', logo:SHOWCASE_LOGOS.usdc_poly, showcaseOnly:true},
  {id:'usdc_bep', name:'USDC (BEP-20)', min:'$10.00', logo:SHOWCASE_LOGOS.usdc_bep, showcaseOnly:true},
  {refId:'usdt_bep', fallbackName:'USDT (BEP-20)', min:'$10.00'},
  {id:'kucoin_pay', name:'Kucoin Pay', min:'$10.00', logo:SHOWCASE_LOGOS.kucoin_pay, showcaseOnly:true},
  {id:'btc_show', name:'Bitcoin (BTC)', min:'$50.00', logo:SHOWCASE_LOGOS.btc, showcaseOnly:true},
  {id:'eth_show', name:'Ethereum (ETH)', min:'$50.00', logo:SHOWCASE_LOGOS.eth, showcaseOnly:true},
  {id:'ltc_show', name:'Litecoin (LTC)', min:'$15.00', logo:SHOWCASE_LOGOS.ltc, showcaseOnly:true},
  {id:'bch_show', name:'Bitcoin Cash', min:'$15.00', logo:SHOWCASE_LOGOS.bch, showcaseOnly:true},
  {id:'trx_show', name:'Tron (TRX)', min:'$15.00', logo:SHOWCASE_LOGOS.trx, showcaseOnly:true},
  {id:'dash_show', name:'Dash', min:'$15.00', logo:SHOWCASE_LOGOS.dash, showcaseOnly:true},
  {id:'matic_show', name:'Polygon (MATIC)', min:'$15.00', logo:SHOWCASE_LOGOS.matic, showcaseOnly:true},
  {id:'dai_show', name:'Dai', min:'$15.00', logo:SHOWCASE_LOGOS.dai, showcaseOnly:true},
  {id:'sol_show', name:'Solana', min:'$15.00', logo:SHOWCASE_LOGOS.sol, showcaseOnly:true},
  {id:'dot_show', name:'Polkadot', min:'$15.00', logo:SHOWCASE_LOGOS.dot, showcaseOnly:true},
  {id:'shib_show', name:'Shiba Inu (ERC-20)', min:'$100.00', logo:SHOWCASE_LOGOS.shib, showcaseOnly:true},
  {id:'zec_show', name:'Zcash (ZEC)', min:'$15.00', logo:SHOWCASE_LOGOS.zec, showcaseOnly:true},
  {id:'doge_show', name:'Dogecoin', min:'$15.00', logo:SHOWCASE_LOGOS.doge, showcaseOnly:true},
  {id:'xrp_show', name:'Ripple', min:'$15.00', logo:SHOWCASE_LOGOS.xrp, showcaseOnly:true},
  {id:'ton_show', name:'The Open Network (TON)', min:'$15.00', logo:SHOWCASE_LOGOS.ton, showcaseOnly:true},
  {id:'ape_show', name:'ApeCoin (APE)', min:'$15.00', logo:SHOWCASE_LOGOS.ape, showcaseOnly:true},
  {id:'uni_show', name:'Uniswap (UNI)', min:'$15.00', logo:SHOWCASE_LOGOS.uni, showcaseOnly:true},
  {id:'avax_show', name:'Avalanche (AVAX)', min:'$15.00', logo:SHOWCASE_LOGOS.avax, showcaseOnly:true}
];

function openUnavailableDepMethod(name){
  toast((name ? name + ' is ' : 'This payment method is ') + 'currently unavailable due to an issue. Please use Binance Pay.', 'error');
}

function depLogo(m){
  const src=(m.logo && String(m.logo).trim()) || defaultPaymentLogo(m.id);
  return src ? `<img src="${src}" alt="${m.name||'Payment'}" style="width:100%;height:100%;object-fit:contain;border-radius:0;background:transparent">` : `<span style="color:${m.clr||'#fff'}">${m.txt||'PAY'}</span>`;
}
function initDepContent(tab){
  const el=document.getElementById('dep-content'); if(!el)return;
  const activeTab=(tab==='epay'||tab==='banks'||tab==='crypto')?tab:'popular';
  const enabled=getDepositMethods();
  const byId={};
  enabled.forEach(m=>{ byId[String(m.id)]=m; });
  // Only Binance Pay ('binance') is active for deposits; every other gateway
  // stays visible in the list and reports an unavailable/issue notice on tap.
  const isBinanceActive=(id)=>String(id)==='binance';
  const resolveEntry=(entry)=>{
    if(entry.refId){
      const live=byId[entry.refId];
      if(live) return Object.assign({}, live, {showcaseOnly:!isBinanceActive(live.id)});
      return {id:entry.refId, name:entry.fallbackName, min:entry.min||'$10.00', logo:defaultPaymentLogo(entry.refId), bg:'#fff', showcaseOnly:true};
    }
    return Object.assign({}, entry, {showcaseOnly:!isBinanceActive(entry.id)});
  };
  const epay=enabled.filter(m=>m.category==='epay').map(m=>Object.assign({}, m, {showcaseOnly:!isBinanceActive(m.id)}));
  const banks=SHOWCASE_BANKS_METHODS.map(m=>Object.assign({}, m, {showcaseOnly:true}));
  const resolvedPopular=SHOWCASE_POPULAR_ORDER.map(resolveEntry);
  const popUsed={};
  resolvedPopular.forEach(m=>{ popUsed[String(m.id)]=1; });
  const extraPopular=enabled.filter(m=>m.category==='popular' && !popUsed[String(m.id)]).map(m=>Object.assign({}, m, {showcaseOnly:!isBinanceActive(m.id)}));
  const popularList=resolvedPopular.concat(extraPopular);

  const resolvedCrypto=SHOWCASE_CRYPTO_CATALOG.map(resolveEntry);
  const cryptoUsed={};
  resolvedCrypto.forEach(m=>{ cryptoUsed[String(m.id)]=1; });
  const extraCrypto=enabled.filter(m=>m.category==='crypto' && !cryptoUsed[String(m.id)]).map(m=>Object.assign({}, m, {showcaseOnly:!isBinanceActive(m.id)}));
  const cryptoList=resolvedCrypto.concat(extraCrypto);

  const esc=x=>String(x||'').replace(/'/g,"&#39;");
  const card=(m)=>{
    const canOpen=!m.showcaseOnly && isBinanceActive(m.id);
    const clickAttr=canOpen
      ? `openDepForm('${esc(m.id)}','${esc(m.name)}')`
      : `openUnavailableDepMethod('${esc(m.name)}')`;
    const minTxt=String(m.min||'$10.00').trim();
    const displayMin=minTxt.startsWith('$')?minTxt:('$'+minTxt);
    return `<div class="dep-method-card${canOpen?'':' is-showcase'}" onclick="${clickAttr}"><div class="dep-method-logo" style="background:${m.bg||'#fff'};overflow:hidden">${depLogo(m)}</div><div class="dep-method-info"><div class="dep-method-name">${m.name}</div><div class="dep-method-sub"><span class="dep-min-label">Min.</span> <span class="dep-min-value">${displayMin}</span></div></div><div class="dep-method-arr">›</div></div>`;
  };
  const tabs=`<div class="dep-category-tabs">
    <div class="dep-category-tab ${activeTab==='popular'?'on':''}" data-tab="popular" onclick="depTab('popular',this)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 2.5c.4 2.7-.8 4.9-2.4 6.7-1.4 1.5-2.1 2.9-2.1 4.6 0 2 1.4 3.6 3.2 3.9-.6-1-.5-2.2.3-3.2.6-.7 1.3-1.4 1.7-2.4 1.3 1.4 2.3 3.2 2.3 5.2 0 3.7-2.9 6.7-6.8 6.7C5.8 24 3 20.9 3 16.9c0-3.4 2-6.1 4.4-8.3 2.5-2.3 4.8-4.1 6.1-6.1zm3.8 5.2c1.8 1.9 3.2 4.4 3.2 7.5 0 4.8-3.8 8.8-8.8 8.8h-.5c3.4-.5 6.1-3.3 6.1-7 0-2.9-1.4-5.2-3-7 .8-.7 2-1.5 3-2.3z" fill="currentColor"/></svg>POPULAR</div>
    <div class="dep-category-tab ${activeTab==='epay'?'on':''}" data-tab="epay" onclick="depTab('epay',this)"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="2.5" fill="currentColor"/><rect x="14" y="9.5" width="8.5" height="5" rx="1.4" fill="#343a49"/><circle cx="17" cy="12" r="1.2" fill="#fff"/></svg>E-PAY</div>
    <div class="dep-category-tab ${activeTab==='banks'?'on':''}" data-tab="banks" onclick="depTab('banks',this)"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="15" height="10" rx="2" fill="currentColor" opacity=".65"/><rect x="3" y="8" width="16" height="11" rx="2" fill="currentColor"/><rect x="5.5" y="12" width="11" height="2" fill="#343a49"/></svg>BANKS</div>
    <div class="dep-category-tab ${activeTab==='crypto'?'on':''}" data-tab="crypto" onclick="depTab('crypto',this)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l8.2 4.75v9.5L12 21.5l-8.2-4.75v-9.5L12 2.5z" fill="currentColor"/></svg>CRYPTO</div>
  </div>`;
  let content='';
  if(activeTab==='epay'){
    content=`<div class="dep-choose" style="margin-top:16px">E-Pay (${epay.length})</div><div class="dep-method-list">${epay.map(card).join('')}</div>`;
  } else if(activeTab==='banks'){
    content=`<div class="dep-choose" style="margin-top:16px">Banks (${banks.length})</div><div class="dep-method-list">${banks.map(card).join('')}</div>`;
  } else if(activeTab==='crypto'){
    content=`<div class="dep-choose" style="margin-top:16px">Crypto (${cryptoList.length})</div><div class="dep-method-list">${cryptoList.map(card).join('')}</div>`;
  } else {
    content=`<div class="dep-choose" style="margin-top:2px">Popular in your region (${popularList.length})</div><div class="dep-method-list">${popularList.map(card).join('')}</div>${epay.length?`<div class="dep-choose" style="margin-top:20px">E-Pay (${epay.length})</div><div class="dep-method-list">${epay.map(card).join('')}</div>`:''}<div class="dep-choose" style="margin-top:20px">Banks (${banks.length})</div><div class="dep-method-list">${banks.map(card).join('')}</div><div class="dep-choose" style="margin-top:20px">Crypto (${cryptoList.length})</div><div class="dep-method-list">${cryptoList.map(card).join('')}</div>`;
  }
  el.innerHTML=`<div class="dep-shell">${tabs}${content}</div>`;
}

function getDepositBonusOptions(){
  const pct=Number(S.adm.depositBonusPct)||0;
  if(S.adm.depositBonusOn===true && pct>0){
    return [{code:'BONUS_'+pct,name:pct+'% Deposit Bonus',value:pct,mode:'percent',enabled:true}];
  }
  return [];
}
function getDepositSuggestions(id,min){
  const p=S.adm.payments||{};
  const raw=p['suggestions_'+id]||p.depositSuggestions||[150,200,300,500];
  const arr=Array.isArray(raw)?raw:[];
  return arr.map(Number).filter(x=>isFinite(x)&&x>0&&x>=min).slice(0,6);
}
function toggleBonusDropdown(){
  const d=document.getElementById('bonus-dropdown');
  if(d)d.classList.toggle('open');
}
function chooseBonusOption(btn,label){
  const d=document.getElementById('bonus-dropdown');
  const sel=document.getElementById('dep-bonus-code');
  if(!d||!sel)return;
  const value=btn.getAttribute('data-value')||'';
  sel.value=value;
  d.querySelectorAll('.bonus-option').forEach(x=>x.classList.remove('selected'));
  btn.classList.add('selected');
  const trigger=d.querySelector('.bonus-dropdown-btn');
  if(trigger)trigger.textContent=label;
  d.classList.remove('open');
  updateDepositSummary();
}
document.addEventListener('click',function(e){
  const d=document.getElementById('bonus-dropdown');
  if(d && !d.contains(e.target))d.classList.remove('open');
});
function isBanglaMobileDeposit(methodId){
  return ['bkash','nagad','rocket'].includes(String(methodId||'').toLowerCase());
}
function formatBanglaTaka(usdAmount){
  const taka=Math.max(0,Number(usdAmount)||0)*130;
  return taka.toLocaleString('en-US',{maximumFractionDigits:2})+' টাকা';
}
function updateDepositSummary(){
  const amt=Math.max(0,parseFloat(document.getElementById('dep-amount-inp')?.value)||0);
  const sel=document.getElementById('dep-bonus-code');
  const opts=getDepositBonusOptions(); const code=opts.find(x=>String(x.code)===String(sel?.value));
  let bonus=0;
  if(code){ bonus=String(code.mode||'percent')==='fixed'?Number(code.value)||0:amt*(Number(code.value)||0)/100; }
  const b=document.getElementById('dep-bonus-preview'),t=document.getElementById('dep-total-preview'),d=document.getElementById('dep-deposit-preview');
  if(d)d.textContent='$'+amt.toFixed(2); if(b)b.textContent='$'+bonus.toFixed(2); if(t)t.textContent='$'+(amt+bonus).toFixed(2);
}
async function openDepForm(id,name){
  if(String(id)!=='binance'){
    openUnavailableDepMethod(name);
    return;
  }
  // The payment-method form opens immediately. Admin settings refresh in the
  // background so a slow Firebase connection cannot make method selection feel broken.
  var paymentPageEl=document.getElementById('dep-form-page');
  if(paymentPageEl) paymentPageEl.classList.remove('payment-qr-stage');
  var stuckOverlay=document.getElementById('payment-connecting-overlay');
  if(stuckOverlay) stuckOverlay.classList.remove('show');
  window._paymentConnecting=false;
  if((!window._adminSettingsReady || (Date.now()-(_lastAdminSync||0)>10000)) && !window._paymentSettingsRefresh){
    window._paymentSettingsRefresh=true;
    Promise.resolve().then(async function(){
      try{
        if(typeof _probeFirebaseRtdb==='function' && await _probeFirebaseRtdb(2000)) await sbLoadAdminSettings();
      }catch(e){ console.warn('[PAYMENT] Admin payment settings load:',e&&e.message||e); }
      finally{ window._paymentSettingsRefresh=false; }
    });
  }
  let method=getDepositMethods().find(m=>String(m.id)===String(id)); if(!method){openUnavailableDepMethod(name);return;}
  document.getElementById('dep-form-title').textContent='Deposit';
  const p=S.adm.payments||{}; const min=parseFloat(String(method.min||'$10').replace(/[^0-9.]/g,''))||10;
  const suggestions=getDepositSuggestions(id,min); const bonuses=getDepositBonusOptions();
  const body=document.getElementById('dep-form-body');
  const isBinance=String(id)==='binance';
  const bAddr=String((Object.prototype.hasOwnProperty.call(p,'num_binance')?p['num_binance']:(p['addr_binance']||method.address||ADDRESSES.binance||''))||'').trim();
  const bQrRemoved=p['qr_binance_removed']===true;
  const bQr=isBinance?(String(p['qr_binance']||method.qr||'').trim()||(!bQrRemoved?_buildBinanceQrDataUri(bAddr||'BINANCE_PAY'):'')):'';
  body.innerHTML=`<div class="dep-form premium-dep-form" data-dep-method="${_admEsc(id)}">
    <div class="premium-method-head"><div class="dep-method-logo" style="background:${method.bg||'#10243b'};overflow:hidden">${depLogo(method)}</div><div><div class="dep-method-name">${name}</div><div class="dep-method-sub">Minimum deposit $${min.toFixed(2)}</div></div><button class="premium-change-btn" onclick="closeOv('dep-form-page');openOv('dep-page');initDepContent('popular')">CHANGE</button></div>
    ${isBinance?`<div class="binance-qr-preview" id="qx-dep-binance-preview">
      ${bQr?`<img id="qx-dep-preview-qr-img" src="${bQr}" alt="Binance Pay QR"><div class="bqr-cap">Scan Binance Pay QR Code</div>`:`<div class="bqr-cap" style="margin-top:4px">Binance Pay</div>`}
      <div class="bqr-id" id="qx-dep-preview-id">${bAddr?('Pay ID: '+_admEsc(bAddr)):'Binance Pay Instant QR'}</div>
    </div>`:''}
    <div class="premium-alert">ⓘ <b>Minimum amount — $${min.toFixed(2)}</b> <span>Smaller payments won't be credited.</span></div>
    <label class="premium-label">Deposit amount</label>
    <div class="premium-amount-wrap"><input id="dep-amount-inp" type="number" min="${min}" step="0.01" value="${min.toFixed(2)}" oninput="updateDepositSummary()"><span>$</span></div>
    <div class="premium-suggestions">${suggestions.map(x=>`<button onclick="document.getElementById('dep-amount-inp').value='${x}';updateDepositSummary()">$${x}</button>`).join('')}</div>
    ${bonuses.length?`<div class="bonus-select-box">
      <div><span class="bonus-icon bonus-gift-image" aria-hidden="true">🎁</span><b>Deposit Bonus</b></div>
      <div class="bonus-dropdown" id="bonus-dropdown">
        <select id="dep-bonus-code" class="bonus-native-select" onchange="updateDepositSummary()">
          <option value="">No Bonus · 0%</option>
          ${bonuses.map(x=>`<option value="${String(x.code||x.name||'BONUS').replace(/"/g,'&quot;')}">${x.name||x.code||'Deposit Bonus'} · ${x.value||0}${String(x.mode||'percent')==='fixed'?'$':'%'}</option>`).join('')}
        </select>
        <button type="button" class="bonus-dropdown-btn" onclick="toggleBonusDropdown()">Select Bonus</button>
        <div class="bonus-dropdown-menu">
          <button type="button" class="bonus-option selected" data-value="" onclick="chooseBonusOption(this,'Select Bonus')"><span class="bonus-option-text"><strong>Select Bonus</strong></span></button>
          ${bonuses.map(x=>{const v=String(x.code||x.name||'BONUS').replace(/'/g,"&#39;"); const pct=`${x.value||0}${String(x.mode||'percent')==='fixed'?'$':'%'}`; const display=`Deposit Bonus ${pct}`; return `<button type="button" class="bonus-option" data-value="${v}" onclick="chooseBonusOption(this,'${display}')"><span class="bonus-option-text"><strong>${display}</strong></span></button>`}).join('')}
        </div>
      </div>
    </div>`:''}
    <div class="premium-summary"><div><span>Deposit amount</span><b id="dep-deposit-preview">$${min.toFixed(2)}</b></div><div><span>Bonus</span><b id="dep-bonus-preview">$0.00</b></div><div class="total"><span>Total received</span><b id="dep-total-preview">$${min.toFixed(2)}</b></div></div>
    <button class="btn-full btn-green premium-pay-btn" onclick="proceedToPayment('${String(id).replace(/'/g,"\\'")}','${String(name).replace(/'/g,"\\'")}')">Proceed to Pay</button>
    <div class="account-badge ${S.acc==='demo'?'demo':'live'}">${S.acc==='demo'?'DEMO ACCOUNT':'LIVE ACCOUNT'} · Deposit will be credited to this balance after processing</div>
  </div>`;
  openOv('dep-form-page'); updateDepositSummary();
}

async function proceedToPayment(id,name){
  if(String(id)!=='binance'){
    openUnavailableDepMethod(name);
    return;
  }
  const method=getDepositMethods().find(m=>String(m.id)===String(id));
  if(!method){openUnavailableDepMethod(name);return;}
  const amountInput=document.getElementById('dep-amount-inp');
  const amt=Math.max(0,parseFloat(amountInput&&amountInput.value)||0);
  const min=parseFloat(String(method.min||'$0').replace(/[^0-9.]/g,''))||0;
  if(amt<min){toast('Minimum deposit is $'+min.toFixed(2),'down');return;}
  if(window._paymentConnecting) return;

  window._paymentConnecting=true;
  const bonusSelect=document.getElementById('dep-bonus-code');
  window._paymentReturnState={
    id:String(id),name:String(name),amount:String(amt),
    bonus:bonusSelect?String(bonusSelect.value):''
  };

  let layer=document.getElementById('payment-connecting-overlay');
  if(!layer){
    layer=document.createElement('div');
    layer.id='payment-connecting-overlay';
    layer.innerHTML='<div class="payment-connecting-card"><div class="payment-connecting-spinner"></div><div class="payment-connecting-title">Connecting to payment server</div><div class="payment-connecting-sub">Waiting for payment details...</div></div>';
    document.body.appendChild(layer);
  }
  layer.classList.add('show');
  const paymentLoadingStartedAt=Date.now();
  const title=layer.querySelector('.payment-connecting-title');
  const sub=layer.querySelector('.payment-connecting-sub');
  if(title) title.textContent='Loading payment details';
  if(sub) sub.textContent='Please wait. Do not close this page.';
  const btn=document.querySelector('#dep-form-body .premium-pay-btn');
  if(btn){btn.disabled=true;btn.dataset.originalText=btn.textContent;btn.textContent='Connecting...';}

  // Kick off optional remote settings refresh strictly in the background so it
  // can never delay or hang the 2-second transition to the QR scanner & UID page.
  try{
    if(_fbRtdbAlive !== false && typeof _probeFirebaseRtdb==='function'){
      _probeFirebaseRtdb(1200).then(function(alive){
        if(alive && typeof sbLoadAdminSettings==='function') return sbLoadAdminSettings();
      }).catch(function(syncErr){
        console.warn('[PAYMENT] Using cached Binance Pay settings:',syncErr&&syncErr.message||syncErr);
      });
    }
  }catch(_bgSyncErr){}

  try{
    const remainingLoadingMs=Math.max(0,2000-(Date.now()-paymentLoadingStartedAt));
    if(remainingLoadingMs>0) await new Promise(resolve=>setTimeout(resolve,remainingLoadingMs));
    _proceedToPaymentCore(id,name);
  }catch(err){
    console.error('[PAYMENT] Payment details loading failed:',err);
    toast((err&&err.message)||'Payment details could not be loaded. Please try again.','error');
  }finally{
    const overlay=document.getElementById('payment-connecting-overlay');
    if(overlay) overlay.classList.remove('show');
    if(btn && btn.isConnected){btn.disabled=false;btn.textContent=btn.dataset.originalText||'Proceed to Pay';}
    window._paymentConnecting=false;
  }
}

function _proceedToPaymentCore(id,name){
  if(String(id)!=='binance'){
    openUnavailableDepMethod(name);
    return;
  }
  const method=getDepositMethods().find(m=>String(m.id)===String(id)); if(!method)return;
  const amt=Math.max(0,parseFloat(document.getElementById('dep-amount-inp')?.value)||0);
  const min=parseFloat(String(method.min||'$0').replace(/[^0-9.]/g,''))||0;
  if(amt<min){toast('Minimum deposit is $'+min.toFixed(2),'down');return;}
  const sel=document.getElementById('dep-bonus-code'); const opts=getDepositBonusOptions(); const code=opts.find(x=>String(x.code)===String(sel?.value));
  window._pendingDepositBonus = code || null;
  const bonus=code?(String(code.mode||'percent')==='fixed'?Number(code.value)||0:amt*(Number(code.value)||0)/100):0;
  const p=S.adm.payments||{};
  const rawAddr=Object.prototype.hasOwnProperty.call(p,'num_'+id)
    ? p['num_'+id]
    : (Object.prototype.hasOwnProperty.call(p,'addr_'+id) ? p['addr_'+id] : (method.address||ADDRESSES[id]||''));
  const addr=String(rawAddr||'').trim();
  const rawQr=Object.prototype.hasOwnProperty.call(p,'qr_'+id) ? p['qr_'+id] : (method.qr||'');
  const qr=String(rawQr||'').trim();
  const qrRemoved=p['qr_binance_removed']===true;
  const effectiveQr=qr || (String(id)==='binance' && !qrRemoved ? _buildBinanceQrDataUri(addr||'BINANCE_PAY') : '');
  const body=document.getElementById('dep-form-body'); document.getElementById('dep-form-title').textContent='Complete Payment';
  var paymentStage=document.getElementById('dep-form-page');
  if(paymentStage) paymentStage.classList.add('payment-qr-stage');
  body.innerHTML=`<div class="dep-form premium-payment-page" data-dep-method="${_admEsc(id)}">
    <div class="payment-countdown">Complete payment <small class="payment-expiry-label">Payment expires in <span id="payment-expiry-timer" class="payment-expiry-timer">15:00</span></small></div>
    ${effectiveQr?`<div class="qr-card"><img id="qx-dep-qr-img" src="${effectiveQr}" alt="Payment QR"><div class="payment-send-caption"><span>Scan QR to pay</span>${isBanglaMobileDeposit(id)?`<b>${formatBanglaTaka(amt)}</b>`:''}</div></div>`:(()=>{const brandLogo=method.logo||defaultPaymentLogo(id);const paySettings=S.adm.payments||{};const transferType=String(paySettings['transferType_'+id]||'').trim();const instruction=String(paySettings['instruction_'+id]||'').trim();const safeText=v=>v.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');return brandLogo?`<div class="qr-placeholder brand-logo-placeholder"><img src="${brandLogo}" alt="${name} logo">${`<div class="payment-send-caption"><span>${safeText(transferType||'Send Money')}</span>${isBanglaMobileDeposit(id)?`<b>${formatBanglaTaka(amt)}</b>`:''} </div>`}${transferType&&instruction?`<small class="brand-payment-instruction">${safeText(instruction)}</small>`:''}</div>`:`<div class="qr-placeholder">QR code will be provided by Admin Panel</div>`;})()}
    <div class="pay-detail-card"><div><span>Payment method</span><b>${name}</b></div><div><span>Amount to send</span><b>${isBanglaMobileDeposit(id)?formatBanglaTaka(amt):'$'+amt.toFixed(2)}</b></div>${bonus>0?`<div><span>Bonus balance</span><b>+$${bonus.toFixed(2)}</b></div>`:''}<div class="total"><span>Total you will receive</span><b>$${(amt+bonus).toFixed(2)}</b></div></div>
    <div class="address-card"><label>${id==='binance'?'Binance Pay ID / UID':'Wallet / Payment Address'}</label><div class="address-line"><b id="qx-dep-addr-val">${addr?_admEsc(addr):'Not set'}</b>${addr?`<button onclick="copyAddr(this.parentElement,'${String(addr).replace(/'/g,"\\'")}')">COPY</button>`:''}</div></div>
    <div class="premium-upload"><label>Payment Screenshot</label><input id="dep-proof" type="file" accept="image/*" onchange="var s=this.parentElement&&this.parentElement.querySelector('small');if(s)s.textContent=(this.files&&this.files[0])?('Selected: '+this.files[0].name):'';"><small></small></div>
    <input id="txid-inp" class="premium-input" placeholder="Transaction ID" oninput="this.placeholder='Transaction ID';this.classList.remove('txid-error')">
    <button class="btn-full btn-green premium-pay-btn" onclick="submitDeposit('${String(id).replace(/'/g,"\\'")}','${String(name).replace(/'/g,"\\'")}')">Submit Payment</button>
    <div class="account-badge ${S.acc==='demo'?'demo':'live'}">${S.acc==='demo'?'DEMO ACCOUNT':''}</div>
  </div>`;
  if(window._paymentExpiryInterval) clearInterval(window._paymentExpiryInterval);
  // Persist the payment QR session and its absolute expiry timestamp. A browser
  // refresh rebuilds this same payment screen without resetting the 15-minute timer.
  const paymentResumeKey='qx_payment_qr_resume_v1';
  let paymentResumeData=null;
  try{ paymentResumeData=JSON.parse(sessionStorage.getItem(paymentResumeKey)||'null'); }catch(_resumeParseErr){}
  const isMatchingResume=paymentResumeData && String(paymentResumeData.id)===String(id) &&
    String(paymentResumeData.name)===String(name) && Number(paymentResumeData.amount)===Number(amt) &&
    Number(paymentResumeData.expiresAt)>0;
  const paymentExpiresAt=isMatchingResume?Number(paymentResumeData.expiresAt):(Date.now()+15*60*1000);
  // Keep the exact Admin Panel payment details with this active session so a
  // page refresh can restore the same payment address/QR even before admin
  // settings finish reconnecting. These cached values are session-only.
  const paymentSession={
    id:String(id),name:String(name),amount:String(amt),bonus:String(sel?.value||''),expiresAt:paymentExpiresAt,
    paymentAddress:String(addr||''),paymentQr:String(effectiveQr||''),paymentLogo:String(method.logo||defaultPaymentLogo(id)||''),
    transferType:String((p['transferType_'+id]||'')||''),paymentInstruction:String((p['instruction_'+id]||'')||'')
  };
  try{ sessionStorage.setItem(paymentResumeKey,JSON.stringify(paymentSession)); }catch(_resumeSaveErr){}
  const paymentExpiryTimer=document.getElementById('payment-expiry-timer');
  const updatePaymentExpiryTimer=()=>{
    if(!paymentExpiryTimer) return;
    const remainingMs=Math.max(0,paymentExpiresAt-Date.now());
    const paymentExpirySeconds=Math.ceil(remainingMs/1000);
    const minutes=Math.floor(paymentExpirySeconds/60);
    const seconds=paymentExpirySeconds%60;
    paymentExpiryTimer.textContent=String(minutes).padStart(2,'0')+':'+String(seconds).padStart(2,'0');
    if(remainingMs<=0){clearInterval(window._paymentExpiryInterval);window._paymentExpiryInterval=null;return;}
  };
  updatePaymentExpiryTimer();
  window._paymentExpiryInterval=setInterval(updatePaymentExpiryTimer,250);
  if(typeof window._preparePaymentPageNavigation==='function') window._preparePaymentPageNavigation();
}
function calcConv(rate,cur){
  const fromEl=document.getElementById('conv-from');
  const toEl=document.getElementById('conv-to');
  const noteEl=document.getElementById('conv-note');
  if(!fromEl||!toEl) return;
  const v=parseFloat(fromEl.value)||0;
  const usd=cur==='USDT'||cur==='USD'?v:(v/rate);
  toEl.textContent=usd.toFixed(2)+' USD';
  if(noteEl && v>0) noteEl.textContent=`${v} ${cur} ≈ $${usd.toFixed(2)} USD`;
}
async function copyAddr(el,addr){
  // Copy on explicit button click, keep the payment address and UI text unchanged.
  const addressText=String(addr==null?'':addr);
  const copyButton=el&&el.querySelector('button');
  if(copyButton){
    copyButton.classList.remove('copy-click-feedback','copy-click-ripple');
    void copyButton.offsetWidth;
    copyButton.classList.add('copy-click-feedback','copy-click-ripple');
    if(copyButton._copyAnimTimer) clearTimeout(copyButton._copyAnimTimer);
    copyButton._copyAnimTimer=setTimeout(()=>{
      copyButton.classList.remove('copy-click-feedback','copy-click-ripple');
      copyButton._copyAnimTimer=null;
    },520);
  }
  let copied=false;
  try{
    if(navigator.clipboard && typeof navigator.clipboard.writeText==='function'){
      await navigator.clipboard.writeText(addressText);
      copied=true;
    }
  }catch(_clipboardApiError){}
  if(!copied){
    let copyArea=null;
    try{
      copyArea=document.createElement('textarea');
      copyArea.value=addressText;
      copyArea.setAttribute('readonly','');
      copyArea.style.position='fixed';
      copyArea.style.left='-9999px';
      copyArea.style.top='0';
      copyArea.style.opacity='0';
      document.body.appendChild(copyArea);
      copyArea.focus();
      copyArea.select();
      copyArea.setSelectionRange(0,copyArea.value.length);
      copied=!!(document.execCommand && document.execCommand('copy'));
    }catch(_copyFallbackError){
      copied=false;
    }finally{
      try{if(copyArea&&copyArea.parentNode)copyArea.parentNode.removeChild(copyArea);}catch(_removeCopyAreaError){}
    }
  }
}
function _makePaymentHistoryId(seed){
  var n=String(seed||'');
  var num=0;
  try{ if(window.crypto&&crypto.getRandomValues){var a=new Uint32Array(1);crypto.getRandomValues(a);num=100000000+(a[0]%900000000);} }catch(e){}
  if(!num) num=100000000+Math.floor(Math.random()*900000000);
  return String(num);
}
function _paymentHistoryId(tx){
  if(!tx) return '—';
  if(!tx.historyId && !tx.history_id) tx.historyId=_makePaymentHistoryId(tx.id||tx.created_at||Date.now());
  return String(tx.historyId||tx.history_id||'—');
}
function _paymentHistoryCacheKey(email){ return 'qx_payment_history_'+String(email||'').trim().toLowerCase().replace(/[^a-z0-9]/gi,'_'); }
function _savePaymentHistoryCache(email,arr){ try{ if(email&&Array.isArray(arr)) localStorage.setItem(_paymentHistoryCacheKey(email),JSON.stringify(arr.slice(0,300))); }catch(e){} }
function _loadPaymentHistoryCache(email){ try{var a=JSON.parse(localStorage.getItem(_paymentHistoryCacheKey(email))||'[]');return Array.isArray(a)?a:[];}catch(e){return [];} }
function _mergePaymentTransactions(base,incoming){
  var map={}; (Array.isArray(base)?base:[]).concat(Array.isArray(incoming)?incoming:[]).forEach(function(t){if(t&&t.id)map[String(t.id)]=Object.assign({},map[String(t.id)]||{},t);});
  return Object.keys(map).map(function(k){return map[k];}).sort(function(a,b){return (Number(b.createdAt)||((b.created_at)?new Date(b.created_at).getTime():0)||0)-(Number(a.createdAt)||((a.created_at)?new Date(a.created_at).getTime():0)||0);}).slice(0,300);
}
function _pendingWithdrawalBanner(){
  /* The separate WITHDRAWAL PENDING summary box is intentionally removed.
     Pending withdrawals remain visible in the normal transaction history. */
  return '';
}
async function submitDeposit(methodId,methodName){
  if(String(methodId)!=='binance'){ openUnavailableDepMethod(methodName); return; }
  if(window._depSubmitting) return;
  const txid=document.getElementById('txid-inp')?.value.trim()||'';
  const cardAmt=parseFloat(document.querySelector('.premium-payment-page .pay-detail-card div:nth-child(2) b')?.textContent?.replace(/[^0-9.]/g,'')||0);
  const amt=Math.max(0,(Number.isFinite(cardAmt)&&cardAmt>0)?cardAmt:(parseFloat(window._paymentReturnState?.amount)||0));
  const method=getDepositMethods().find(m=>m.id===methodId); const min=parseFloat(String(method?.min||'$0').replace(/[^0-9.]/g,''))||0;
  if(!txid){const txInput=document.getElementById('txid-inp');if(txInput){txInput.placeholder='Enter transaction ID';txInput.classList.add('txid-error');txInput.classList.remove('txid-shake');void txInput.offsetWidth;txInput.classList.add('txid-shake');}return;}
  if(amt<min){toast('Minimum deposit is $'+min.toFixed(2),'down');return;}
  window._depSubmitting=true;
  const submitBtn=document.querySelector('#dep-form-body .premium-pay-btn');
  if(submitBtn){ submitBtn.disabled=true; submitBtn.dataset.originalText=submitBtn.textContent; submitBtn.textContent='Submitting...'; }
  const proofEl=document.getElementById('dep-proof'); const file=proofEl&&proofEl.files&&proofEl.files[0];
  const finish=async (proof)=>{
    try{
      const bonusLine=[...document.querySelectorAll('.pay-detail-card div')].find(x=>x.textContent.includes('Bonus balance'));
      const bonus=bonusLine?parseFloat(bonusLine.querySelector('b')?.textContent.replace(/[^0-9.]/g,''))||0:0;
      const depInternalId='DEP_'+Date.now();
      const userEmail=normalizeLoginEmail(STORE.currentUserEmail||STORE.loggedIn||S.adm.email||'')||(STORE.currentUserEmail||STORE.loggedIn||S.adm.email||'');
      const userId=STORE.userId||S.adm.userId||'';
      const tx={id:depInternalId,type:'deposit',method:methodName,methodId,amount:amt,txid,historyId:_makePaymentHistoryId(depInternalId+Math.random()),status:'pending',remark:'',account:'live',accountLabel:'Live Account',bonus_amount:bonus,credited_total:amt+bonus,bonus_code:window._pendingDepositBonus?.code||'',bonus_name:window._pendingDepositBonus?.name||'',bonus_mode:window._pendingDepositBonus?.mode||'',bonus_value:parseFloat(window._pendingDepositBonus?.value)||0,user_email:userEmail,userEmail:userEmail,userId:userId,proofImage:proof||'',time:new Date().toLocaleString(),created_at:new Date().toISOString(),createdAt:Date.now()};
      S.transactions.unshift(tx);
      _savePaymentHistoryCache(userEmail,S.transactions);
      saveS();
      await Promise.race([
        sbSaveTxGlobal(tx),
        new Promise(function(resolve){ setTimeout(resolve, 1800); })
      ]);
      sbPush();
      if(window._paymentExpiryInterval){ clearInterval(window._paymentExpiryInterval); window._paymentExpiryInterval=null; }
      try{ sessionStorage.removeItem('qx_payment_qr_resume_v1'); }catch(_e){}
      window._pendingDepositBonus=null;
      window._paymentReturnState=null;
      try{ if(typeof renderPaymentsPage==='function') renderPaymentsPage(); }catch(_e){}
      try{ if(typeof renderWithdrawalRecent==='function') renderWithdrawalRecent(); }catch(_e){}
      closeOv('dep-form-page');
      closeOv('dep-page');
      toast('✅ Deposit submitted! Pending admin approval.','up');
    }finally{
      window._depSubmitting=false;
      if(submitBtn){ submitBtn.disabled=false; submitBtn.textContent=submitBtn.dataset.originalText||'Submit Payment'; }
    }
  };
  if(file){
    try{
      const compressed=await _admCompressQrFile(file,960,0.8);
      finish(compressed);
    }catch(_compressErr){
      try{
        const r=new FileReader();
        r.onload=()=>finish(String(r.result||''));
        r.onerror=()=>finish('');
        r.readAsDataURL(file);
      }catch(_frErr){ finish(''); }
    }
  }else{
    finish('');
  }
}

// ── WITHDRAWAL ──
function updateWithdrawalSection(){
  var root=document.getElementById('withdrawal-page');
  var methods=document.getElementById('with-methods-section');
  if(!root||!methods) return;
  var live=Number(S.bals.live||0);
  var inAcc=document.getElementById('w-in-acc'), avail=document.getElementById('w-avail');
  if(inAcc) inAcc.textContent=live.toFixed(2)+' $';
  if(avail) avail.textContent=live.toFixed(2)+' $';
  renderWithVideoForm();
  renderWithdrawalRecent();
  initWithFAQ();
}
function getWithdrawalMethods(){
  var all=[].concat(ALL_METHODS.popular||[],ALL_METHODS.epay||[],ALL_METHODS.crypto||[]);
  var custom=Array.isArray(S.adm.payments?.customMethods)?S.adm.payments.customMethods:[];
  all=all.concat(custom);
  var seen={}, out=[];
  all.forEach(function(m){
    if(!m||seen[m.id]) return;
    seen[m.id]=1;
    var p=S.adm.payments||{};
    if(p.removedMethods&&p.removedMethods.indexOf(m.id)>=0) return;
    if(p[m.id]===false) return;
    var x=Object.assign({},m);
    if(p['name_'+m.id]) x.name=p['name_'+m.id];
    if(p['cur_'+m.id]) x.cur=p['cur_'+m.id];
    if(p['rate_'+m.id]) x.rate=parseFloat(p['rate_'+m.id])||x.rate||1;
    if(Object.prototype.hasOwnProperty.call(p,'min_'+m.id) && String(p['min_'+m.id]).trim()!=='') x.min=String(p['min_'+m.id]).trim().startsWith('$')?String(p['min_'+m.id]).trim():'$'+String(p['min_'+m.id]).trim();
    out.push(x);
  });
  return out.length?out:[{id:'binance',name:'Binance Pay',bg:'#F3BA2F',txt:'BNB',clr:'#000',min:'$10.00',rate:110,cur:'BDT'}];
}
function renderWithVideoForm(selectedId){
  var el=document.getElementById('with-methods-section'); if(!el)return;
  var list=getWithdrawalMethods();
  var current=list.find(function(m){return m.id===selectedId;}) || list.find(function(m){return m.id==='binance';}) || list[0];
  if(!current)return;
  _wdRate=current.rate||1; _wdCur=current.cur||'USD'; _wdId=current.id; _wdName=current.name;
  var bal=Number(S.bals.live||0).toFixed(2);
  var fname=String(STORE.profileFname||'').replace(/"/g,'&quot;'), lname=String(STORE.profileLname||'').replace(/"/g,'&quot;');
  var opts=list.map(function(m){return '<option value="'+String(m.id).replace(/"/g,'&quot;')+'" '+(m.id===current.id?'selected':'')+'>'+String(m.name).replace(/</g,'&lt;')+'</option>';}).join('');
  var methodLower=String(current.name||'').toLowerCase();
  var isBinance=methodLower.indexOf('binance')>=0;
  var isWallet=current.cur==='USDT' || methodLower.indexOf('usdt')>=0;
  var receiveLabel=isBinance?'Binance account ID':(isWallet?'Wallet address':'Account / wallet number');
  var validationText=isBinance?'Enter a Binance account number consisting of 8 to 10 digits.':(isWallet?'Enter a valid wallet address':'Enter a valid account number 11 digits.');
  el.innerHTML='<div class="with-form-title">Withdrawal:</div>'+
    '<div class="with-field-label">Amount</div><div class="with-input-row" id="with-amount-row"><input class="with-input" type="number" id="with-usd" value="10" min="10" max="'+bal+'" step="0.01" oninput="calcWithConvW(this.value);validateWithdrawalAmount(false)"><span>USD</span></div><div class="with-amount-error" id="with-amount-error"></div>'+
    '<div class="with-field-label with-payment-label">Payment method</div><div class="with-select-wrap with-payment-select" role="button" tabindex="0" onclick="openPaymentMethodPicker(event)"><span class="with-method-mini">◆</span><span id="with-method-current">'+String(current.name).replace(/</g,'&lt;')+'</span><span>⌄</span></div><select id="with-method-select" aria-hidden="true" tabindex="-1" style="display:none" onchange="renderWithVideoForm(this.value)">'+opts+'</select>'+
    '<div class="with-field-label">First name</div><div class="with-input-row"><input class="with-input" id="with-fname" value="'+fname+'" placeholder="First name"><span class="with-user-dot">●</span></div>'+
    '<div class="with-field-label">Last name</div><div class="with-input-row"><input class="with-input" id="with-lname" value="'+lname+'" placeholder="Last name"></div>'+ 
    '<div class="with-field-label">Receive type</div><div class="with-select-wrap" aria-disabled="true"><div class="with-input with-receive-display">'+receiveLabel+'</div></div>'+ 
    '<div class="with-field-label">'+receiveLabel+'</div><input class="with-input with-account-input" id="with-account" placeholder="Enter '+receiveLabel.toLowerCase()+'">'+
    '<div class="with-validation" id="with-validation">'+validationText+'</div>'+
    '<button class="with-confirm-btn" onclick="doWithdrawSubmit()">Confirm <span>›</span></button>';
  validateWithdrawalAmount(false);
  var acc=document.getElementById('with-account'); if(acc) acc.addEventListener('input',function(){
    var v=this.value.trim(), msg=document.getElementById('with-validation');
    if(!msg)return; var valid=isBinance?( /^\d{8,10}$/.test(v) ): (isWallet ? v.length>0 : /^\d{11}$/.test(v)); msg.textContent=v&&!valid?validationText:(v?'':'');
  });
}
function renderWithMethods(){ renderWithVideoForm(); }
function renderWithdrawalRecent(){
  var el=document.getElementById('with-recent-list'); if(!el)return;
  var arr=(Array.isArray(S.transactions)?S.transactions:[]).filter(function(t){
    var type=String(t.type||'').toLowerCase();
    return type==='deposit' || type==='withdrawal';
  }).slice().sort(function(a,b){
    var ad=Number(a.createdAt)||((a.created_at)?new Date(a.created_at).getTime():0)||0;
    var bd=Number(b.createdAt)||((b.created_at)?new Date(b.created_at).getTime():0)||0;
    return bd-ad;
  }).slice(0,3);
  if(!arr.length){ el.innerHTML='<div class="with-recent-empty">No deposit or withdrawal history yet.</div>'; return; }
  el.innerHTML=arr.map(function(t){
    var type=String(t.type||'').toLowerCase();
    var id=String(t.historyId||t.history_id||t.id||'').replace(/^(WIT_|DEP_)/,'');
    var st=String(t.status||'pending').toLowerCase();
    var color=st==='approved'||st==='confirmed'||st==='success'?'#16c784':(st==='rejected'||st==='failed'?'#f05b5b':'#f0b90b');
    var isDeposit=type==='deposit';
    var amount=Math.abs(Number(t.amount||0)).toFixed(2);
    var isPending=st==='pending';
    var amountColor=isPending?'#16c784':(isDeposit?'#16c784':'#f05b5b');
    var amountPrefix=isPending?'+':(isDeposit?'+':'-');
    var method=String(t.method||t.methodName||'Payment').replace(/</g,'&lt;');
    var statusText=st==='rejected'||st==='failed'?'Failed':st==='approved'||st==='confirmed'||st==='success'?'Successed':'Pending';
    return '<div class="with-recent-row"><div><div class="with-request-id">'+id+'</div><div class="with-request-status" style="color:'+color+'">'+statusText+'</div></div><div class="with-request-right"><b style="color:'+amountColor+'">'+amountPrefix+'$'+amount+'</b><span>'+method+'</span></div></div>';
  }).join('');
}
var _wdRate=1, _wdCur='USD', _wdId='', _wdName='';
function openWithForm(id,name){
  renderWithVideoForm(id);
}
var _withdrawFundsErrorTimer=null;
function validateWithdrawalAmount(showError){
  var input=document.getElementById('with-usd');
  var row=document.getElementById('with-amount-row');
  var err=document.getElementById('with-amount-error');
  if(!input||!row||!err)return true;
  var amt=parseFloat(input.value)||0;
  var live=Number(S.bals.live||0);
  var withdrawalLimit=Number(S.withdrawLimit||STORE.withdrawLimit||0);
  var overLimit=withdrawalLimit>0 && amt>withdrawalLimit;
  var insufficient=amt>live;
  if(_withdrawFundsErrorTimer){ clearTimeout(_withdrawFundsErrorTimer); _withdrawFundsErrorTimer=null; }
  row.classList.toggle('with-amount-insufficient', insufficient && showError);
  if(showError){
    err.textContent=overLimit?'Maximum withdrawal is $'+withdrawalLimit.toFixed(2):(insufficient?'Not enough funds':'');
    err.classList.toggle('is-visible', insufficient || overLimit);
    if(insufficient || overLimit){
      _withdrawFundsErrorTimer=setTimeout(function(){
        var e=document.getElementById('with-amount-error');
        var r=document.getElementById('with-amount-row');
        if(e){e.textContent='';e.classList.remove('is-visible');}
        if(r){r.classList.remove('with-amount-insufficient');}
        _withdrawFundsErrorTimer=null;
      },1000);
    }
  }else{
    err.textContent='';
    err.classList.remove('is-visible');
  }
  return !insufficient && !overLimit;
}
function calcWithConvW(val){
  var usd=parseFloat(val)||0; var local=(_wdCur==='USDT'||_wdCur==='USD')?usd:(usd*(_wdRate||1));
  var el=document.getElementById('with-local'); if(el) el.textContent=local.toFixed(_wdCur==='BDT'||_wdCur==='PKR'||_wdCur==='INR'?0:4)+' '+_wdCur;
}
function doWithdrawSubmit(){ submitWithdrawal(_wdId,_wdName,_wdCur); }
function submitWithdrawal(methodId, methodName, cur){
  var acctEl=document.getElementById('with-account'), amtEl=document.getElementById('with-usd');
  if(!acctEl || !amtEl){ toast('Form error','down'); return; }
  var acct=acctEl.value.trim(), amt=parseFloat(amtEl.value)||0;
  var fnameEl=document.getElementById('with-fname'), lnameEl=document.getElementById('with-lname');
  var fname=fnameEl?fnameEl.value.trim():'', lname=lnameEl?lnameEl.value.trim():'';
  if(!fname){ toast('Enter your first name','down'); return; }
  if(!lname){ toast('Enter your last name','down'); return; }
  if(!acct){ toast('Enter your '+methodName+' account number','down'); return; }
  if(amt<=0){ toast('Enter withdrawal amount','down'); return; }
  if(amt<10){ toast('Minimum withdrawal $10','down'); return; }
  var submitName=String(methodName||'').toLowerCase();
  var submitBinance=submitName.indexOf('binance')>=0;
  var submitWallet=cur==='USDT' || submitName.indexOf('usdt')>=0;
  if(submitBinance && !/^\d{8,10}$/.test(acct)){ toast('Enter a valid Binance account number','down'); return; }
  if(!submitBinance && !submitWallet && !/^\d{11}$/.test(acct)){ toast('Enter a valid account number 11 digits.','down'); return; }
  var currentWithdrawLimit=Number(S.withdrawLimit||STORE.withdrawLimit||0);
  if(currentWithdrawLimit>0 && amt>currentWithdrawLimit){ validateWithdrawalAmount(true); return; }
  if(amt>Number(S.bals.live||0)){ validateWithdrawalAmount(true); return; }
  var withdrawalInternalId='WIT_'+Date.now();
  var tx={ id:withdrawalInternalId,type:'withdrawal',method:methodName,methodId:methodId,amount:amt,account:acct,accountType:'live',accountLabel:'Live Account',firstName:fname,lastName:lname,currency:cur,status:'pending',historyId:_makePaymentHistoryId(withdrawalInternalId+Math.random()),remark:'',userEmail:STORE.currentUserEmail||STORE.loggedIn||S.adm.email||'',userId:STORE.userId||S.adm.userId||'',time:new Date().toLocaleString(),createdAt:Date.now(),created_at:new Date().toISOString() };
  S.transactions.unshift(tx); _savePaymentHistoryCache(STORE.currentUserEmail||STORE.loggedIn,S.transactions); renderPaymentsPage();
  S.bals.live=Math.round((Number(S.bals.live)-amt)*100)/100;
  updateBal(); saveS();
  // Withdrawal is another explicit balance mutation: apply only its delta,
  // exactly once, instead of writing a whole local snapshot that can race a
  // trade settlement during refresh.
  var _wdEmail=STORE.currentUserEmail||STORE.loggedIn||'';
  _saveLocalUserBalance(_wdEmail, S.bals.live, S.bals.demo, Date.now());
  _updateLocalUserRecord(_wdEmail, function(u){ u.liveBal = S.bals.live; return u; });
  if(fbDb && _fbRtdbAlive === true && _wdEmail && typeof _applyAuthoritativeBalanceDelta==='function'){
    var _withdrawOp='withdraw:'+String(withdrawalInternalId);
    _savePendingBalanceOp(_wdEmail,'live',-amt,_withdrawOp);
    _applyAuthoritativeBalanceDelta(_wdEmail,'live',-amt,_withdrawOp)
      .then(function(v){
        if(v && Number.isFinite(Number(v.liveBal))){
          S.bals.live=Number(v.liveBal); STORE.liveBal=S.bals.live;
          STORE.liveBalUpdatedAt=Number(v.liveBalUpdatedAt)||Number(v.balanceUpdatedAt)||STORE.liveBalUpdatedAt||0;
          STORE.balanceUpdatedAt=Math.max(Number(STORE.balanceUpdatedAt)||0,Number(v.balanceUpdatedAt)||0);
          updateBal(); saveStore(STORE);
        }
      }).catch(function(e){console.warn('[WD] authoritative balance mutation:',e&&e.message||e);});
  }
  sbSaveTxGlobal(tx); sbPush(); closeOv('dep-form-page'); closeOv('withdrawal-page'); openPaymentsPage(); toast('✅ Withdrawal submitted! Pending approval.','info');
}

// ── NOTIFICATIONS ──
const DEFAULT_NOTIFS = [
  {id:'welcome_notice',icon:'👋',iconBg:'rgba(24,144,255,.15)',title:'Welcome to the platform!',body:'Thank you for joining us. Explore the platform and keep your account information up to date.',time:'2 minutes ago',unread:true},
  {id:'app_notice',icon:'📱',iconBg:'rgba(24,144,255,.15)',title:'Stay connected',body:'You can access your account from your supported device whenever you need it.',time:'1 hour ago',unread:true},
  {id:'security_notice',icon:'🔒',iconBg:'rgba(46,160,67,.15)',title:'Keep your account secure',body:'Never share your password or verification details with anyone.',time:'5 hours ago',unread:true},
  {id:'risk_notice',icon:'⚠️',iconBg:'rgba(210,153,34,.15)',title:'Trading risk reminder',body:'Trading involves risk. Review your decisions carefully and never invest money you cannot afford to lose.',time:'Yesterday',unread:true},
  {id:'support_notice',icon:'💬',iconBg:'rgba(109,40,217,.15)',title:'Need help?',body:'If you need assistance, contact the support team through the available support section.',time:'2 days ago',unread:true}
];
function getNotifs(){
  // Built-in notices belong to the user panel only. Admin starts with an empty
  // sent list; notifications created by an admin are appended after these.
  const adm=Array.isArray(S.adm.notifications)?S.adm.notifications:[];
  const defaultsRead = STORE.defaultNotifsRead === 'true';
  const defaults = DEFAULT_NOTIFS.map(n=>({...n, unread: defaultsRead ? false : true}));
  const adminOnly = adm.filter(n=>!['welcome_notice','app_notice','security_notice','risk_notice','support_notice'].includes(String((n||{}).id||'')));
  const seen = new Set(defaults.map(n=>String(n.id)));
  // Admin broadcasts are always shown first; newest admin broadcasts are already stored first.
  return adminOnly.filter(n=>!seen.has(String(n.id||''))).concat(defaults).map((n,i)=>({...n,id:n.id||('notif_'+i)}));
}
function initNotifList(){
  const el=document.getElementById('notif-list');
  if(!el) return;
  const notifs=getNotifs();
  const unread=notifs.filter(n=>n.unread).length;
  document.getElementById('notif-count').textContent=unread;
  el.innerHTML=notifs.map(n=>`
    <div class="notif-row">
      <div class="notif-ico" style="background:${n.iconBg||'rgba(24,144,255,.1)'}">${n.icon||'🔔'}</div>
      <div class="notif-body">
        <div class="notif-title">${n.title}</div>
        <div class="notif-txt">${(n.body||'').replace(/\n/g,'<br>')}</div>
        <div class="notif-time">${n.time||''}</div>
      </div>
      ${n.unread?'<div class="notif-dot"></div>':''}
    </div>`).join('');
}
function markAllRead(){
  STORE.defaultNotifsRead = 'true';
  S.adm.notifications=(Array.isArray(S.adm.notifications)?S.adm.notifications:[]).map(n=>({...n,unread:false}));
  document.getElementById('notif-count').textContent='0';
  initNotifList();
  saveStore(STORE);
  saveS();
}

// ── FAQ ──
function initWithFAQ(){
  const el=document.getElementById('with-faq');
  if(!el) return;
  el.innerHTML=FAQS.map(f=>`
    <div class="faq-item" onclick="this.classList.toggle('open')">
      <div class="faq-q"><span>${f.q}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg></div>
      <div class="faq-a">${f.a}</div>
    </div>`).join('');
}

// ── TOP TRADERS ──
function updateLeaderboardSelfName(){
  try{
    var el=document.getElementById('lb-self-name');
    if(el){ var name=String(STORE.nickname||S.adm.userId||STORE.userId||'QX12345678').trim(); el.textContent=name||String(S.adm.userId||STORE.userId||'QX12345678'); }
    updateLeaderboardSelfFlag();
  }catch(e){}
}
function updateLeaderboardSelfFlag(){
  var avatar=document.getElementById('lb-self-country-avatar');
  if(!avatar) return;
  var country=String(STORE.profileCountry||STORE.country||'Bangladesh').trim();
  var map={'BD':'bd','Bangladesh':'bd','US':'us','United States':'us','IN':'in','India':'in','PK':'pk','Pakistan':'pk','GB':'gb','UK':'gb','United Kingdom':'gb','NG':'ng','Nigeria':'ng','BR':'br','Brazil':'br','DE':'de','Germany':'de'};
  var code=map[country]||'bd';
  avatar.innerHTML='<img src="https://flagcdn.com/w40/'+code+'.png" alt="'+country.replace(/&/g,'&amp;').replace(/"/g,'&quot;')+'" loading="lazy">';
}
function initTopTraders(){
  const el=document.getElementById('top-list');
  if(!el) return;
  updateLeaderboardSelfName();

  // Embedded flag artwork keeps the leaderboard flags visible in content:// views.
  function countryFlagData(code){
    const f={
      bd:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="40" fill="#006a4e"/><circle cx="27" cy="20" r="11" fill="#f42a41"/></svg>',
      in:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="13.33" fill="#ff9933"/><rect y="13.33" width="60" height="13.34" fill="#fff"/><rect y="26.67" width="60" height="13.33" fill="#138808"/><circle cx="30" cy="20" r="5" fill="none" stroke="#000080" stroke-width="1.5"/><circle cx="30" cy="20" r="1.2" fill="#000080"/></svg>',
      pk:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="40" fill="#01411c"/><rect width="14" height="40" fill="#fff"/><circle cx="35" cy="19" r="9" fill="#fff"/><circle cx="38" cy="17" r="8" fill="#01411c"/><path d="M42 8l2 5 5 .5-4 3.5 1 5-4-3-4 3 1-5-4-3.5 5-.5z" fill="#fff"/></svg>',
      gb:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="40" fill="#012169"/><path d="M0 0l60 40M60 0L0 40" stroke="#fff" stroke-width="10"/><path d="M0 0l60 40M60 0L0 40" stroke="#c8102e" stroke-width="5"/><path d="M30 0v40M0 20h60" stroke="#fff" stroke-width="14"/><path d="M30 0v40M0 20h60" stroke="#c8102e" stroke-width="8"/></svg>',
      us:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="40" fill="#fff"/><path d="M0 0h60v3H0zm0 6h60v3H0zm0 12h60v3H0zm0 6h60v3H0zm0 6h60v3H0z" fill="#b22234"/><rect width="25" height="22" fill="#3c3b6e"/></svg>',
      de:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="13.33" fill="#000"/><rect y="13.33" width="60" height="13.34" fill="#dd0000"/><rect y="26.67" width="60" height="13.33" fill="#ffce00"/></svg>',
      ca:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="40" fill="#fff"/><rect width="15" height="40" fill="#d52b1e"/><rect x="45" width="15" height="40" fill="#d52b1e"/><path d="M30 8l2 7 7-2-4 6 6 4-7-1 1 7-5-6-5 6 1-7-7 1 6-4-4-6 7 2z" fill="#d52b1e"/></svg>',
      ae:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="13.33" fill="#009e49"/><rect y="13.33" width="60" height="13.34" fill="#fff"/><rect y="26.67" width="60" height="13.33" fill="#000"/><rect width="15" height="40" fill="#ce1126"/></svg>',
      jp:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="40" fill="#fff"/><circle cx="30" cy="20" r="9" fill="#bc002d"/></svg>',
      sg:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="20" fill="#ed2939"/><rect y="20" width="60" height="20" fill="#fff"/><circle cx="16" cy="10" r="6" fill="#fff"/><circle cx="19" cy="10" r="5" fill="#ed2939"/></svg>',
      fr:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="20" height="40" fill="#0055a4"/><rect x="20" width="20" height="40" fill="#fff"/><rect x="40" width="20" height="40" fill="#ef4135"/></svg>',
      tr:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="40" fill="#e30a17"/><circle cx="26" cy="20" r="9" fill="#fff"/><circle cx="29" cy="20" r="7" fill="#e30a17"/><path d="M39 12l2 5 6 .5-4 3.5 1 5-5-3-5 3 1-5-4-3.5 6-.5z" fill="#fff"/></svg>',
      au:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="40" fill="#00008b"/><rect width="24" height="16" fill="#012169"/><path d="M0 0l24 16M24 0L0 16" stroke="#fff" stroke-width="4"/><path d="M12 0v16M0 8h24" stroke="#fff" stroke-width="5"/><circle cx="44" cy="27" r="3" fill="#fff"/><circle cx="51" cy="22" r="1.8" fill="#fff"/></svg>',
      ng:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="20" height="40" fill="#008751"/><rect x="20" width="20" height="40" fill="#fff"/><rect x="40" width="20" height="40" fill="#008751"/></svg>',
      br:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="40" fill="#009c3b"/><path d="M30 4L56 20 30 36 4 20z" fill="#ffdf00"/><circle cx="30" cy="20" r="9" fill="#002776"/></svg>',
      za:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="40" fill="#de3831"/><rect y="20" width="60" height="20" fill="#002395"/><path d="M0 0v40l30-20z" fill="#007a4d"/><path d="M0 0v40l30-20z" fill="#ffb81c" stroke="#fff" stroke-width="8"/></svg>',
      my:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="40" fill="#cc0001"/><path d="M0 4h60M0 12h60M0 20h60M0 28h60M0 36h60" stroke="#fff" stroke-width="4"/><rect width="30" height="20" fill="#010066"/><circle cx="13" cy="10" r="6" fill="#ffcc00"/></svg>',
      id:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="20" fill="#ce1126"/><rect y="20" width="60" height="20" fill="#fff"/></svg>',
      ph:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><path d="M0 0h60v20H0z" fill="#0038a8"/><path d="M0 20h60v20H0z" fill="#ce1126"/><path d="M0 0l30 20L0 40z" fill="#fff"/></svg>',
      np:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><path d="M5 2h24c0 9-1 17-5 24-4 7-10 10-19 12V2z" fill="#dc143c" stroke="#003893" stroke-width="3"/><circle cx="17" cy="12" r="5" fill="#fff"/><circle cx="17" cy="28" r="4" fill="#fff"/></svg>'
    };
    return f[code] ? 'data:image/svg+xml;charset=UTF-8,'+encodeURIComponent(f[code]) : '';
  }
  const countryCodes={Bangladesh:'bd','United States':'us',India:'in',UK:'gb',Pakistan:'pk',Germany:'de',Brazil:'br',Nigeria:'ng',Canada:'ca',Australia:'au',France:'fr',UAE:'ae',Japan:'jp',Singapore:'sg','South Africa':'za',Malaysia:'my',Turkey:'tr',Indonesia:'id',Philippines:'ph',Nepal:'np','United Kingdom':'gb'};

  // ── 24-hour leaderboard cycle ──
  // The daily seed is deterministic for the current 24-hour UTC bucket, so a
  // refresh or another phone sees the same generated names/countries/starting
  // values during that day. A new bucket automatically creates a new board.
  function daySeed(){
    var d=Math.floor((Date.now()+6*60*60*1000)/86400000);
    var x=(d^0x9e3779b9)>>>0;
    x=(x^((x<<13)>>>0))>>>0; x=(x^(x>>>17))>>>0; x=(x^((x<<5)>>>0))>>>0;
    return x>>>0;
  }
  function rnd(seed){
    seed.value=(Math.imul(seed.value^ (seed.value>>>15),1|seed.value) + 0x6D2B79F5)>>>0;
    var t=seed.value; t=Math.imul(t^(t>>>7),61|t); t=(t^(t>>>14))>>>0;
    return t/4294967296;
  }
  function hashText(v){var h=2166136261; for(var i=0;i<v.length;i++) h=Math.imul(h^v.charCodeAt(i),16777619); return h>>>0;}
  var seed={value:daySeed()};
  // Country placement is shuffled once per 24-hour leaderboard cycle, so the
  // same countries are not locked to a fixed serial/position.
  var countryPoolBase=['Bangladesh','Bangladesh','Bangladesh','Bangladesh','India','India','India','Pakistan','Pakistan','United Kingdom','United States','Germany','Canada','Australia','France','UAE','Japan','Singapore','Malaysia','Indonesia'];
  function shuffleCountries(arr){
    var out=arr.slice();
    for(var k=out.length-1;k>0;k--){
      var j=Math.floor(rnd(seed)*(k+1)),tmp=out[k]; out[k]=out[j]; out[j]=tmp;
    }
    return out;
  }
  var countryPool=shuffleCountries(countryPoolBase);
  // Large country-specific name pools. Names are built from separate first/last
  // name lists so each reset has a very large combination space instead of
  // repeatedly cycling through the old 3-10-name lists.
  var nameParts={
    Bangladesh:{f:['Arif','Sakib','Nayeem','Rafi','Tanvir','Hasan','Fahim','Shanto','Rahim','Siam','Imran','Adnan','Rakib','Jahid','Arafat','Mehedi','Nahid','Tareq','Mahir','Saif','Rifat','Ashik','Tamim','Munna','Fardin','Shafin','Abrar','Sabbir','Raihan','Nabil'],l:['Hasan','Ahmed','Rahman','Hossain','Khan','Islam','Chowdhury','Mahmud','Karim','Uddin','Miah','Sarker','Kabir','Molla','Talukder','Alam','Rony','Faruq','Jamil','Rashid']},
    India:{f:['Rahul','Aman','Vikram','Arjun','Rohan','Aditya','Karan','Neeraj','Sahil','Ravi','Aarav','Kabir','Ankit','Varun','Dev','Rishabh','Manish','Yash','Mohit','Akash','Nikhil','Siddharth','Harsh','Raj','Abhishek','Dhruv','Aryan','Ishaan','Vivek','Pranav'],l:['Sharma','Patel','Kumar','Singh','Verma','Gupta','Mehta','Jain','Rao','Malhotra','Mishra','Yadav','Shah','Chauhan','Kapoor','Joshi','Nair','Das','Iyer','Bose']},
    Pakistan:{f:['Ali','Usman','Hamza','Bilal','Saad','Hassan','Zain','Adeel','Fahad','Danish','Owais','Talha','Ahmed','Asad','Huzaifa','Shahzaib','Muneeb','Abdullah','Yasir','Rehan','Ahsan','Waleed','Sufyan','Ibrahim','Shayan','Arham','Sameer','Rayan','Haris','Salman'],l:['Khan','Ahmed','Ali','Malik','Sheikh','Butt','Raza','Qureshi','Shah','Iqbal','Hussain','Siddiqui','Javed','Aslam','Farooq','Mirza','Chaudhry','Akhtar','Nawaz','Baig']},
    'United Kingdom':{f:['Liam','Oliver','Noah','Harry','George','Jack','Charlie','Jacob','Thomas','Oscar','William','Henry','Leo','Arthur','Theo','James','Alfie','Joshua','Freddie','Archie','Ethan','Isaac','Edward','Lucas','Finley','Tommy','Adam','Daniel','Max','Alexander'],l:['Smith','Jones','Taylor','Brown','Williams','Wilson','Davies','Evans','Thomas','Roberts','Walker','White','Thompson','Harris','Martin','Cooper','King','Green','Baker','Hill']},
    'United States':{f:['Mike','Ethan','Daniel','Ryan','Alex','Noah','Liam','Mason','Logan','James','Benjamin','Lucas','Henry','Jackson','Aiden','Carter','Owen','Dylan','Luke','Wyatt','Caleb','Jack','Matthew','Grayson','Leo','Julian','Isaac','Levi','Nathan','Adam'],l:['Smith','Johnson','Williams','Brown','Jones','Miller','Davis','Wilson','Moore','Taylor','Anderson','Thomas','Jackson','White','Harris','Martin','Thompson','Garcia','Martinez','Robinson']},
    Germany:{f:['Lukas','Felix','Leon','Paul','Jonas','Finn','Noah','Ben','Elias','Emil','Max','Moritz','Julian','Louis','Tim','Jan','Niklas','David','Simon','Timo','Lennard','Oskar','Anton','Jakob','Mats'],l:['Muller','Schmidt','Schneider','Fischer','Weber','Meyer','Wagner','Becker','Schulz','Hoffmann','Schafer','Koch','Bauer','Richter','Klein','Wolf','Schroder','Neumann','Schwarz','Zimmermann']},
    Canada:{f:['Noah','Liam','Oliver','William','Benjamin','Lucas','Henry','Theodore','Jack','Owen','Leo','James','Ethan','Hudson','Logan','Mason','Thomas','Jacob','Nathan','Samuel'],l:['Smith','Brown','Tremblay','Martin','Roy','Gagne','Lee','Wilson','MacDonald','Taylor','Campbell','Anderson','Johnson','Williams','Jones','Miller','Moore','Thompson','White','Clark']},
    Australia:{f:['Jack','Noah','Oliver','William','Leo','Henry','Charlie','Luca','Theodore','Hudson','Oscar','Archie','Thomas','Arthur','Lachlan','Harrison','James','Cooper','Ethan','Lucas'],l:['Smith','Jones','Williams','Brown','Wilson','Taylor','Johnson','White','Martin','Anderson','Thompson','Nguyen','Thomas','Walker','Harris','Robinson','Kelly','King','Ryan','OBrien']},
    France:{f:['Lucas','Hugo','Louis','Gabriel','Arthur','Jules','Adam','Raphael','Leo','Mael','Nathan','Tom','Ethan','Noah','Mathis','Gabin','Paul','Antoine','Maxime','Alexandre'],l:['Martin','Bernard','Thomas','Petit','Robert','Richard','Durand','Dubois','Moreau','Laurent','Simon','Michel','Lefebvre','Leroy','Roux','David','Bertrand','Morel','Fournier','Girard']},
    UAE:{f:['Omar','Khalid','Ahmed','Mohammed','Youssef','Hamdan','Zayed','Saif','Rashid','Faisal','Nasser','Sultan','Majid','Hamad','Tariq','Adnan','Bilal','Ammar','Hassan','Fahad'],l:['Almansoori','Alnuaimi','Almazrouei','Alshamsi','Alfalasi','Almuhairi','Almarri','Alketbi','Alhashmi','Alhammadi','Alkaabi','Almheiri','Alsuwaidi','Almutairi','Alzaabi','Almazmi','Almehairi','Alnaqbi','Alhosani','Almarzouqi']},
    Japan:{f:['Ren','Yuki','Haruto','Sota','Riku','Yuto','Kaito','Haruki','Sora','Hinata','Ryota','Daiki','Takumi','Kenta','Shota','Naoki','Hiroto','Itsuki','Ryo','Hayato'],l:['Sato','Suzuki','Takahashi','Tanaka','Watanabe','Ito','Yamamoto','Nakamura','Kobayashi','Kato','Yoshida','Yamada','Sasaki','Yamaguchi','Matsumoto','Inoue','Kimura','Hayashi','Shimizu','Yamazaki']},
    Singapore:{f:['Ethan','Ryan','Aiden','Dylan','Lucas','Evan','Jayden','Nathan','Caleb','Adrian','Aaron','Kai','Sean','Darren','Bryan','Marcus','Isaac','Jordan','Brandon','Ryan'],l:['Tan','Lim','Lee','Ng','Wong','Goh','Chua','Ong','Koh','Teo','Low','Ho','Toh','Quek','Yeo','Chan','Chong','Sim','Seah','Ang']},
    Malaysia:{f:['Aiman','Hakim','Faris','Amir','Danish','Irfan','Haziq','Akmal','Syafiq','Zikri','Aqil','Rizwan','Fahmi','Adib','Imran','Arif','Azim','Harith','Rayyan','Adam'],l:['Rahman','Ismail','Abdullah','Ahmad','Yusof','Ibrahim','Othman','Hassan','Hamid','Zakaria','Zainal','Aziz','Yasin','Latif','Kamal','Mahmud','Salleh','Rosli','Razak','Rashid']},
    Indonesia:{f:['Rizky','Fajar','Bima','Dimas','Arif','Bagas','Reza','Ilham','Rafi','Fauzan','Andi','Bayu','Doni','Yoga','Adit','Galih','Rian','Aldi','Hendra','Iqbal'],l:['Pratama','Saputra','Wijaya','Santoso','Hidayat','Setiawan','Kurniawan','Nugraha','Permana','Siregar','Ramadhan','Putra','Maulana','Firmansyah','Wibowo','Susanto','Hakim','Akbar','Fauzi','Suryanto']}
  };
  function countryNamePool(country){
    var p=nameParts[country];
    if(!p)return ['TraderPro','MarketTrader'];
    var out=[]; for(var fi=0;fi<p.f.length;fi++) for(var li=0;li<p.l.length;li++) out.push(p.f[fi]+'_'+p.l[li]);
    return out;
  }
  var names={}; Object.keys(nameParts).forEach(function(c){names[c]=countryNamePool(c);});
  // Only 1 or 2 synthetic users on the whole 20-user board may use an
  // underscore in their name. Everyone else gets a different-looking style
  // (first+last with a space, a single first name, or a QX number).
  var underscoreNameSlots=[];
  function prepareNameStyleSlots(){
    underscoreNameSlots=[];
    var count=rnd(seed)<0.5?1:2;
    var seen={};
    while(underscoreNameSlots.length<count){
      var idx=Math.floor(rnd(seed)*20);
      if(!seen[idx]){seen[idx]=1;underscoreNameSlots.push(idx);}
    }
  }
  function isUnderscoreNameSlot(i){return underscoreNameSlots.indexOf(Number(i))!==-1;}
  function makeCountryDisplayName(country,index,rng,used){
    var p=nameParts[country];
    if(!p) return 'TraderPro';
    var fi=Math.floor(rnd(rng)*p.f.length), li=Math.floor(rnd(rng)*p.l.length);
    var n;
    if(isUnderscoreNameSlot(index)){
      n=p.f[fi]+'_'+p.l[li];
    }else{
      // Deliberately mix styles so all users do not look alike.
      var style=Math.floor(rnd(rng)*3);
      if(style===0) n=p.f[fi]+' '+p.l[li];
      else if(style===1) n=p.f[fi];
      else n=p.f[fi]+' '+p.l[li];
    }
    var guard=0;
    while(used[n] && guard++<20){
      fi=Math.floor(rnd(rng)*p.f.length); li=Math.floor(rnd(rng)*p.l.length);
      if(isUnderscoreNameSlot(index)) n=p.f[fi]+'_'+p.l[li];
      else n=(Math.floor(rnd(rng)*2)===0)?p.f[fi]+' '+p.l[li]:p.f[fi];
    }
    used[n]=1;
    return n;
  }
  var usedNames={};
  prepareNameStyleSlots();
  function makeSynthetic(i,country){
    var n;
    // Keep the existing QX/random-name behavior; only the underscore
    // frequency/style is changed here.
    var useName=rnd(seed)<0.72;
    if(useName){
      n=makeCountryDisplayName(country,i,seed,usedNames);
    }else{
      n='QX'+String(Math.floor(10000000+rnd(seed)*89999999));
    }
    var base=3000 + (19-i)*430 + Math.floor(rnd(seed)*1200);
    if(i<3) base=9000 + Math.floor(rnd(seed)*3500);
    // Give generated leaderboard amounts realistic random cents instead of
    // making every synthetic value end in .00.
    base += (Math.floor(rnd(seed)*99)+1)/100;
    base=Math.round(base*100)/100;
    return {n:n,c:country,p:'$'+base.toFixed(2),base:base,value:base,synthetic:true,id:'syn_'+i};
  }
  var generated=[];
  for(var i=0;i<20;i++) generated.push(makeSynthetic(i,countryPool[i]));
  // Keep the three top slots in the top-three pool; their order may change,
  // but they never fall below rank 3.
  var state={
    day:Math.floor((Date.now()+6*60*60*1000)/86400000),
    top:generated.slice(0,3),
    mid:generated.slice(3,10),
    bottom:generated.slice(10,20),
    real:[], timer:null, bottomTimer:null, realTimer:null, running:false
  };

  // Shared leaderboard controls: names can be reset from Admin on every device.
  var leaderboardControlOff=null, appliedResetAllAt=0, appliedCountryResets={}, leaderboardControlRetryTimer=0, leaderboardControlReady=false;
  function bdDayKey(ms){return Math.floor(((ms||Date.now())+6*60*60*1000)/86400000);}
  function setSyntheticSeed(seedValue){seed.value=(Number(seedValue)||1)>>>0; if(!seed.value)seed.value=1; usedNames={};}
  function resetSyntheticBoard(seedValue){
    setSyntheticSeed(seedValue);
    prepareNameStyleSlots();
    countryPool=shuffleCountries(countryPoolBase);
    generated=[]; for(var ri=0;ri<20;ri++) generated.push(makeSynthetic(ri,countryPool[ri]));
    state.top=generated.slice(0,3); state.mid=generated.slice(3,10); state.bottom=generated.slice(10,20);
    state.day=bdDayKey(); render();
  }
  function resetSyntheticCountry(country,seedValue){
    var rows=state.top.concat(state.mid,state.bottom).filter(function(x){return x.synthetic&&x.c===country;});
    if(!rows.length)return;
    var localSeed={value:(Number(seedValue)||1)>>>0}; if(!localSeed.value)localSeed.value=1;
    var pool=(names[country]||['TraderPro','MarketTrader']).slice();
    for(var i=pool.length-1;i>0;i--){var j=Math.floor(rnd(localSeed)*(i+1)),tmp=pool[i];pool[i]=pool[j];pool[j]=tmp;}
    // Every row gets a different full name. The large country-specific pool
    // makes consecutive Admin resets produce genuinely different names.
    var used={}; rows.forEach(function(row,i){
      var idx=Number(String(row.id||'').replace(/^syn_/,'')||i);
      var candidate=makeCountryDisplayName(country,idx,localSeed,used);
      row.n=candidate;
    });
    render();
  }
  function applyLeaderboardControl(data){
    // On refresh, do not render the locally generated/day-seed board first.
    // Firebase is authoritative for the latest Admin reset.  The previous
    // implementation rendered the old seed immediately and only replaced it
    // when the Firebase value event arrived, which caused the old names to
    // flash for a moment after refresh.
    leaderboardControlReady=true;
    if(!data){ render(); return; }
    var todayStart=bdDayKey()*86400000-6*60*60*1000;
    var allAt=Number(data.resetAllAt||0), allSeed=Number(data.resetAllSeed||allAt||0);
    if(allAt>appliedResetAllAt && allAt>=todayStart){resetSyntheticBoard(allSeed);appliedResetAllAt=allAt;}
    var resets=data.countryResets||{};
    Object.keys(resets).forEach(function(country){
      var item=resets[country]||{}, at=Number(item.at||0), seedValue=Number(item.seed||at||0);
      var baseline=Math.max(appliedResetAllAt,todayStart);
      if(at>Number(appliedCountryResets[country]||0) && at>=baseline){resetSyntheticCountry(country,seedValue);appliedCountryResets[country]=at;}
    });
  }
  function attachLeaderboardControlListener(){
    // Firebase can finish loading after the leaderboard UI is initialized.
    // Never permanently skip the listener just because fbDb was not ready once.
    if(leaderboardControlOff) return;
    if(!fbDb){
      if(!leaderboardControlRetryTimer){
        leaderboardControlRetryTimer=setInterval(function(){
          if(fbDb){
            clearInterval(leaderboardControlRetryTimer);
            leaderboardControlRetryTimer=0;
            attachLeaderboardControlListener();
          }
        },500);
      }
      return;
    }
    try{
      var ref=fbDb.ref('qx_state/leaderboardControl');
      leaderboardControlOff=ref.on('value',function(snap){
        // The initial value event is important: a refreshed User Panel must
        // immediately rebuild the names from the latest Admin reset seed.
        applyLeaderboardControl(snap.exists()?snap.val():null);
      },function(err){
        console.warn('[LB] control listener error:',err&&err.message||err);
        leaderboardControlReady=true;
        render();
      });
    }catch(e){
      leaderboardControlOff=null;
      leaderboardControlReady=true;
      render();
      console.warn('[LB] control listener:',e.message);
    }
  }
  window._qxAttachLeaderboardControlListener=attachLeaderboardControlListener;
  // Reset the board exactly at Bangladesh midnight, even if this page stays open.
  setInterval(function(){
    var current=bdDayKey();
    if(current!==state.day){resetSyntheticBoard(daySeed());appliedResetAllAt=0;appliedCountryResets={};loadRealUsers();}
  },15000);

  function realName(u,email){
    var n=String(u.nickname||'').trim();
    if(n) return n.slice(0,24);
    return String(u.userId||u.uid||u.id||'').trim() || ('QX'+String(hashText(email)).slice(0,8));
  }
  function normalizeCountry(c){
    c=String(c||'Bangladesh').trim();
    var map={'BD':'Bangladesh','IN':'India','PK':'Pakistan','US':'United States','GB':'United Kingdom','UK':'United Kingdom','DE':'Germany','CA':'Canada','AU':'Australia','FR':'France','AE':'UAE','JP':'Japan','SG':'Singapore','MY':'Malaysia','ID':'Indonesia','NG':'Nigeria','BR':'Brazil'};
    return map[c]||c;
  }
  function bdCycleStartMs(){
    var bdNow=new Date(Date.now()+6*60*60*1000);
    return Date.UTC(bdNow.getUTCFullYear(),bdNow.getUTCMonth(),bdNow.getUTCDate())-6*60*60*1000;
  }
  function parseTradeTimestamp(t){
    if(!t) return 0;
    var ts=Number(t.closedAtMs||t.closed_at_ms||0)||0;
    if(!ts && t.closed_at){ var parsed=Date.parse(t.closed_at); if(Number.isFinite(parsed)) ts=parsed; }
    if(!ts && t.closedAt){ var parsed2=Date.parse(t.closedAt); if(Number.isFinite(parsed2)) ts=parsed2; }
    if(!ts) ts=Number(t.openedAtMs||t.opened_at_ms||t.updated_at_ms||0)||0;
    return ts;
  }
  function computeTradePL(t){
    if(!t) return null;
    var st=String(t.status||'').toLowerCase();
    if(st==='open' || st==='settling') return null;
    var pl=Number(t.profit);
    if(!Number.isFinite(pl)) pl=Number(t.profit_loss);
    if(!Number.isFinite(pl)){
      var amount=Number(t.amount)||0;
      if(st==='loss') pl=-Math.abs(amount);
      else if(st==='win'){
        var ret=Number(t.payoutReturn||0);
        if(ret>0) pl=ret-amount;
        else pl=amount*(Number(t.pay||t.payout||80)/100);
      }else if(st==='cancelled'){
        pl=(Number(t.refundAmount||t.refund_amount||0)||0)-amount;
      }else return null;
    }
    return Number.isFinite(pl)?pl:null;
  }
  function computeLocalTodayStats(accMode, emailFilter){
    var targetAcc=(String(accMode||'live').toLowerCase()==='demo')?'demo':'live';
    var me=String(emailFilter||STORE.currentUserEmail||STORE.loggedIn||'').toLowerCase();
    var cycleStart=bdCycleStartMs();
    var list=(Array.isArray(S&&S.closedTrades)?S.closedTrades:[]).slice();
    if(targetAcc==='live' && me){
      try{
        var lk='dolby_closed_history_'+me.replace(/[^a-z0-9]/gi,'_');
        var lr=JSON.parse(localStorage.getItem(lk)||'[]');
        if(Array.isArray(lr)) list=list.concat(lr);
      }catch(_e){}
    }
    var seen={}, net=0, entries=0, wins=0, profitTotal=0, lossTotal=0, minAmt=0, maxAmt=0;
    list.forEach(function(t){
      if(!t) return;
      var tAcc=String(t.acc||(t.isDemo===true?'demo':'live')).toLowerCase();
      if(tAcc!==targetAcc) return;
      var em=String(t.userEmail||t.user_email||me).toLowerCase();
      if(me && em && em!==me) return;
      var idKey=t.id!=null?String(t.id):(String(t.openedAtMs||t.opened_at_ms||'')+'_'+String(t.asset||'')+'_'+String(t.amount||''));
      if(seen[idKey]) return;
      seen[idKey]=1;
      var ts=parseTradeTimestamp(t);
      if(!ts || ts<cycleStart) return;
      var pl=computeTradePL(t);
      if(pl===null) return;
      var amt=Number(t.amount)||0;
      net+=pl; entries++;
      if(pl>0){ profitTotal+=pl; wins++; }
      else if(pl<0){ lossTotal+=Math.abs(pl); }
      if(amt>0){ minAmt=minAmt?Math.min(minAmt,amt):amt; maxAmt=Math.max(maxAmt,amt); }
    });
    net=Math.round(net*100)/100;
    profitTotal=Math.round(profitTotal*100)/100;
    lossTotal=Math.round(lossTotal*100)/100;
    return {
      net:net, profitTotal:profitTotal, lossTotal:lossTotal, entryCount:entries,
      analysis:{trades:entries,wins:wins,profit:net,avg:wins?net/wins:0,min:minAmt,max:maxAmt}
    };
  }
  // Instant local leaderboard sync for the currently logged-in user.
  // Firebase remains authoritative for global live users, while local trades
  // repaint immediately without waiting for a network round-trip.
  function refreshLeaderboardFromLocalTrade(tr){
    try{
      var me=String(STORE.currentUserEmail||STORE.loggedIn||'').toLowerCase();
      if(me && (!tr || String(tr.acc||'live').toLowerCase()==='live')){
        var liveStats=computeLocalTodayStats('live',me);
        var row=state.real.find(function(x){return x.real&&x.email===me;});
        if(!row && liveStats.entryCount>0){
          row={id:'real_'+me,n:realName({},me),c:normalizeCountry(STORE.profileCountry||STORE.country||'Bangladesh'),avatar:STORE.profileAvatar||'',value:liveStats.net,base:liveStats.net,profitTotal:liveStats.profitTotal,lossTotal:liveStats.lossTotal,entryCount:liveStats.entryCount,analysis:liveStats.analysis,real:true,email:me};
          state.real.push(row);
        }else if(row && liveStats.entryCount>=Number(row.entryCount||0)){
          row.value=liveStats.net; row.base=liveStats.net; row.profitTotal=liveStats.profitTotal; row.lossTotal=liveStats.lossTotal; row.entryCount=liveStats.entryCount; row.analysis=liveStats.analysis;
        }
      }
      render();
    }catch(e){ console.warn('[LB] instant local trade sync:',e&&e.message||e); }
  }
  window._qxRefreshLeaderboardFromLocalTrade=refreshLeaderboardFromLocalTrade;

  var leaderboardTradeOff=null;
  var leaderboardTradeRefreshTimer=0;
  function scheduleLeaderboardTradeRefresh(){
    if(leaderboardTradeRefreshTimer) clearTimeout(leaderboardTradeRefreshTimer);
    leaderboardTradeRefreshTimer=setTimeout(function(){leaderboardTradeRefreshTimer=0;loadRealUsers();},80);
  }
  function attachLeaderboardTradeListener(){
    if(!fbDb || leaderboardTradeOff) return;
    try{
      leaderboardTradeOff=fbDb.ref('qx_trades').on('value',function(){
        // Firebase fires this immediately when a trade is settled/updated.
        scheduleLeaderboardTradeRefresh();
      });
    }catch(e){ console.warn('[LB] trade realtime listener:',e.message); }
  }
  async function loadRealUsers(){
    if(!fbDb){ refreshLeaderboardFromLocalTrade(); return; }
    try{
      var users={};
      try{
        var usersSnap=await fbDb.ref('qx_users').get();
        if(usersSnap.exists()) usersSnap.forEach(function(ch){
          var u=ch.val()||{}, em=String(u.email||'').toLowerCase();
          if(em) users[em]=u;
        });
      }catch(eUsers){ console.warn('[LB] users read:',eUsers.message); }
      // Signed LIVE-account P/L for the rolling 24-hour leaderboard cycle.
      // Deduplicated by trade id across qx_trades and qx_trade_history for current user.
      var plBy={}, analysisByEmail={}, seenTrades={}, cycleStart=bdCycleStartMs();
      function absorbTrade(t, fallbackEmail){
        if(!t) return;
        var em=String(t.user_email||t.userEmail||fallbackEmail||'').toLowerCase();
        if(!em || t.isDemo===true || String(t.acc||'live').toLowerCase()!=='live') return;
        var tid=t.id!=null?String(t.id):'';
        var dedupKey=tid?(em+'::'+tid):(em+'::'+String(t.closed_at_ms||t.closedAtMs||t.opened_at_ms||'')+'::'+String(t.asset||''));
        if(seenTrades[dedupKey]) return;
        seenTrades[dedupKey]=1;
        var allTs=parseTradeTimestamp(t);
        var allPl=computeTradePL(t);
        if(allPl===null) return;
        var aa2=Number(t.amount)||0;
        if(!analysisByEmail[em]) analysisByEmail[em]={trades:0,wins:0,profit:0,min:0,max:0};
        var ast=analysisByEmail[em];
        ast.trades++; if(allPl>0) ast.wins++; ast.profit+=allPl;
        if(aa2>0){ ast.min=ast.min?Math.min(ast.min,aa2):aa2; ast.max=Math.max(ast.max,aa2); }
        if(!allTs || allTs<cycleStart) return;
        if(!plBy[em]) plBy[em]={net:0,profit:0,loss:0,entries:0};
        plBy[em].net+=allPl;
        plBy[em].entries=(Number(plBy[em].entries)||0)+1;
        if(allPl>0) plBy[em].profit+=allPl; else if(allPl<0) plBy[em].loss+=Math.abs(allPl);
      }
      try{
        var trSnap=await fbDb.ref('qx_trades').limitToLast(1200).get();
        if(trSnap.exists()) trSnap.forEach(function(ch){ absorbTrade(ch.val()); });
      }catch(e){ console.warn('[LB] global real trade read:',e.message); }

      var me=String(STORE.currentUserEmail||STORE.loggedIn||'').toLowerCase();
      if(me && typeof uKey==='function'){
        try{
          var mySnap=await fbDb.ref('qx_trade_history/'+uKey(me)).get();
          if(mySnap.exists()) mySnap.forEach(function(ch){ absorbTrade(ch.val(), me); });
        }catch(eMyHist){}
      }

      var real=[];
      Object.keys(plBy).forEach(function(em){
        var u=users[em]||{}, stats=plBy[em]||{net:0,profit:0,loss:0,entries:0}, pl=Math.round(Number(stats.net||0)*100)/100;
        var an=analysisByEmail[em]||{trades:0,wins:0,profit:0,min:0,max:0}; an.avg=an.wins?an.profit/an.wins:0;
        real.push({id:'real_'+em,n:realName(u,em),c:normalizeCountry(u.profileCountry||u.country||u.countryCode||'Bangladesh'),avatar:u.profileAvatar||'',value:pl,base:pl,profitTotal:Math.round(Number(stats.profit||0)*100)/100,lossTotal:Math.round(Number(stats.loss||0)*100)/100,entryCount:Number(stats.entries||0),analysis:an,real:true,email:em});
      });

      // Merge local Live closed trades for the signed-in user so local settled
      // trades are never erased while Firebase sync catches up.
      if(me){
        var localLive=computeLocalTodayStats('live',me);
        var existingMe=real.find(function(x){return x.email===me;});
        if(localLive.entryCount>0 && (!existingMe || localLive.entryCount>Number(existingMe.entryCount||0))){
          var uMe=users[me]||{};
          if(!existingMe){
            real.push({id:'real_'+me,n:realName(uMe,me),c:normalizeCountry(STORE.profileCountry||uMe.profileCountry||STORE.country||'Bangladesh'),avatar:STORE.profileAvatar||uMe.profileAvatar||'',value:localLive.net,base:localLive.net,profitTotal:localLive.profitTotal,lossTotal:localLive.lossTotal,entryCount:localLive.entryCount,analysis:localLive.analysis,real:true,email:me});
          }else{
            existingMe.value=localLive.net; existingMe.base=localLive.net;
            existingMe.profitTotal=localLive.profitTotal; existingMe.lossTotal=localLive.lossTotal;
            existingMe.entryCount=localLive.entryCount; existingMe.analysis=localLive.analysis;
          }
        } else if(!existingMe){
          var hasLive=(S.openTrades||[]).some(function(t){return t&&String(t.acc||'live')==='live';});
          if(hasLive){
            var uOpen=users[me]||{};
            real.push({id:'real_'+me,n:realName(uOpen,me),c:normalizeCountry(uOpen.profileCountry||uOpen.country||uOpen.countryCode||'Bangladesh'),avatar:uOpen.profileAvatar||'',value:0,base:0,profitTotal:0,lossTotal:0,entryCount:1,real:true,email:me});
          }
        }
      }
      state.real=real;
      render();
    }catch(e){
      console.warn('[LB] real user sync:',e.message);
      refreshLeaderboardFromLocalTrade();
    }
  }
  
  function evolve(arr,spread,min){arr.forEach(function(t){t.value=Math.max(min,t.value+(Math.random()*spread*2-spread)); var cents=Math.round(t.value*100)%100; if(cents===0){t.value=Math.round((t.value+(Math.floor(Math.random()*99)+1)/100)*100)/100;}});}
  function money(v,plus){var n=Math.max(0.01,Math.round(v*100)/100); if(Math.round(n*100)%100===0){n=Math.round((n+(Math.floor(Math.random()*99)+1)/100)*100)/100;} var a=n.toFixed(2).split('.');a[0]=a[0].replace(/\B(?=(\d{3})+(?!\d))/g,',');return '$'+a[0]+'.'+a[1]+(plus?'+':'');}
  function leaderboardPoints(row,ordered){
    var positives=ordered.filter(function(x){return x.real&&Number(x.value)>0;}).map(function(x){return Number(x.value);});
    var maxPositive=positives.length?Math.max.apply(null,positives):0;
    var v=Number(row.value)||0;
    if(v<=0) return 100;
    // Low profit starts at 100+ points; stronger results approach the top score.
    return Math.max(101,Math.min(999,100+Math.round((v/Math.max(maxPositive,0.01))*899)));
  }
  function lbMoney(v){var n=Number(v)||0;return (n<0?'-$':'$')+Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});}
  function lbSyntheticStats(row){var h=hashText(String(row.id||row.n||'demo'));var trades=18+(h%76), wins=Math.max(1,Math.round(trades*(.58+((h%19)/100)))), amountBase=40+(h%460);var profit=Number(row.value)||0;var avg=Math.abs(profit)/(Math.max(1,wins));return {trades:trades,wins:wins,profit:profit,avg:avg,min:amountBase,max:amountBase+(h%1800),demo:true};}
  function showLeaderboardAnalysis(row,avatarHtml){
    if(!row)return;var st=row.real?(row.analysis||{trades:Number(row.entryCount||0),wins:0,profit:Number(row.value||0),avg:0,min:0,max:0,demo:false}):lbSyntheticStats(row);
    var label='';
    var winCount=Number(st.wins||0),tradeCount=Number(st.trades||0),profit=Number(st.profit||0);
    var profitTotalVal=row.real?Number(row.profitTotal||0):Math.max(0,profit);
    var lossTotalVal=row.real?Number(row.lossTotal||0):0;
    var extraLossCard=row.real?`<div class="lb-analysis-stat"><div class="lb-analysis-value" style="color:#16c784">+${lbMoney(profitTotalVal)}</div><div class="lb-analysis-label">Total profit</div></div><div class="lb-analysis-stat"><div class="lb-analysis-value" style="color:#f6465d">-${lbMoney(lossTotalVal)}</div><div class="lb-analysis-label">Total loss</div></div>`:`<div class="lb-analysis-stat"><div class="lb-analysis-value">${lbMoney(st.avg||0)}</div><div class="lb-analysis-label">Average profit</div></div>`;
    var html=`<div class="lb-analysis-backdrop" onclick="if(event.target===this)closeLeaderboardAnalysis()"><div class="lb-analysis-card"><div class="lb-analysis-head"><div class="lb-analysis-avatar">${avatarHtml||'👤'}</div><div class="lb-analysis-title"><div class="lb-analysis-country">${String(row.c||'Bangladesh').replace(/[<>]/g,'')}</div>${String(row.n||'Trader').replace(/[<>]/g,'')}<div class="lb-analysis-sub">${row.real?label:''}</div></div><button class="lb-analysis-close" onclick="closeLeaderboardAnalysis()">×</button></div><div class="lb-analysis-grid"><div class="lb-analysis-stat"><div class="lb-analysis-value">${tradeCount}</div><div class="lb-analysis-label">Trades count</div></div><div class="lb-analysis-stat"><div class="lb-analysis-value">${winCount}</div><div class="lb-analysis-label">Profitable trades</div></div><div class="lb-analysis-stat"><div class="lb-analysis-value" style="color:${profit<0?'#f6465d':'#16c784'}">${lbMoney(profit)}</div><div class="lb-analysis-label">Net profit / loss</div></div>${extraLossCard}<div class="lb-analysis-stat"><div class="lb-analysis-value">${lbMoney(st.min||0)}</div><div class="lb-analysis-label">Min trade amount</div></div><div class="lb-analysis-stat"><div class="lb-analysis-value">${lbMoney(st.max||0)}</div><div class="lb-analysis-label">Max trade amount</div></div></div></div></div>`;
    var host=document.getElementById('leaderboard-user-analysis-modal');if(host){host.innerHTML=html;host.style.display='block';}
  }
  function closeLeaderboardAnalysis(){var host=document.getElementById('leaderboard-user-analysis-modal');if(host){host.style.display='none';host.innerHTML='';}}
  window.closeLeaderboardAnalysis=closeLeaderboardAnalysis;
  document.addEventListener('click',function(ev){var row=ev.target&&ev.target.closest?ev.target.closest('#top-list .trader-row'):null;if(!row)return;var id=row.getAttribute('data-lb-id');document.querySelectorAll('#top-list .trader-row.lb-selected-user').forEach(function(x){x.classList.remove('lb-selected-user');});row.classList.add('lb-selected-user');var list=state.top.concat(state.mid,state.bottom,state.real);var trader=list.find(function(x){return String(x.id)===String(id);});if(trader){var host=document.getElementById('leaderboard-user-analysis-modal');if(host){host.innerHTML='<div class="lb-analysis-backdrop"><div class="lb-analysis-card lb-analysis-loading-card">Loading analysis…</div></div>';host.style.display='block';}var avatar=row.querySelector('.t-ava');var avatarHtml=avatar?avatar.innerHTML:'👤';setTimeout(function(){showLeaderboardAnalysis(trader,avatarHtml);},1000);}});
  function render(){
    if(!leaderboardControlReady) return;
    var top=state.top.slice(), mid=state.mid.slice(), bottom=state.bottom.slice();
    var real=state.real.slice(), all=top.concat(mid,bottom);
    real.forEach(function(r){
      var existing=all.find(function(x){return x.real&&x.email===r.email;});
      if(existing) existing.value=r.value; else all.push(r);
    });
    // Rank every visible trader by the same signed 24-hour P/L value.
    // No position is protected: if a lower-listed trader's value becomes
    // higher than another trader's value, that trader moves above them.
    var allCandidates=state.top.concat(state.mid,state.bottom,real);
    var seen={};
    allCandidates=allCandidates.filter(function(x){var k=x.real?x.email:x.id;if(seen[k])return false;seen[k]=1;return true;});
    allCandidates.sort(function(a,b){
      var d=(Number(b.value)||0)-(Number(a.value)||0);
      if(d!==0) return d;
      return String(a.n||'').localeCompare(String(b.n||''));
    });
    var ordered=allCandidates.slice(0,20);
    var defaultUserAvatarSvg='<svg viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg"><circle cx="18" cy="18" r="18" fill="#2b8ae2"/><circle cx="18" cy="13.5" r="5.5" fill="#ffffff"/><path d="M8.5 29.5c1.6-5.2 5.4-7.8 9.5-7.8s7.9 2.6 9.5 7.8c-2.5 2.4-5.8 3.8-9.5 3.8s-7-1.4-9.5-3.8z" fill="#ffffff"/></svg>';
    var nextHtml=ordered.map(function(t,i){
      var code=countryCodes[t.c]||'bd',src=countryFlagData(code),flag=src?`<img class="t-country-flag" src="${src}" alt="${t.c}" draggable="false">`:'',isReal=!!t.real;
      var userAvatarMarkup=isReal&&t.avatar?`<img class="lb-profile-photo" src="${t.avatar}" alt="Profile photo" draggable="false">`:defaultUserAvatarSvg;
      var v=Number(t.value)||0;
      var amountText='';
      var amountClass='';
      if(isReal){
        if(v>30000){ amountText='$30,000.00+'; amountClass='real-profit'; }
        else if(v<0){ amountText='-$'+Math.abs(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}); amountClass='real-loss'; }
        else if(v===0){ amountText='$0.00'; amountClass='real-neutral'; }
        else { amountText='+$'+v.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}); amountClass='real-profit'; }
      }else{
        amountText=v>30000 ? '$30,000.00+' : money(v,false);
      }
      var breakdownHtml=(isReal && (Number(t.profitTotal||0)>0 || Number(t.lossTotal||0)>0))
        ? `<div class="lb-pl-breakdown"><span class="lb-row-win">+${lbMoney(t.profitTotal||0)}</span> / <span class="lb-row-loss">-${lbMoney(t.lossTotal||0)}</span></div>`
        : '';
      return `<div class="trader-row ${isReal?'real-trader-row':''}" data-lb-id="${String(t.id||'').replace(/&/g,'&amp;').replace(/"/g,'&quot;')}" data-lb-value="${Number(t.value)||0}"><div class="t-rank ${i===0?'top-rank-gold':i===1?'top-rank-silver':i===2?'top-rank-bronze':''}">${i+1}</div><div class="t-ava-pair"><span class="t-flag-circle">${flag}</span><div class="t-ava t-user-ava">${userAvatarMarkup}</div></div><div class="t-info"><div class="t-name">${t.n}</div>${breakdownHtml}<div class="t-loc">${t.c}</div></div><div class="t-profit ${amountClass}">${amountText}</div></div>`;
    }).join('');
    // Avoid tearing down/recreating every leaderboard row on each Firebase poll.
    // Replacing identical markup caused visible flicker and horizontal amount jitter.
    if(el.innerHTML!==nextHtml) el.innerHTML=nextHtml;
    var me=String(STORE.currentUserEmail||STORE.loggedIn||'').toLowerCase();
    var activeAcc=(typeof S!=='undefined' && S && String(S.acc||'live').toLowerCase()==='demo')?'demo':'live';
    var meRow=ordered.findIndex(function(x){return x.real&&x.email===me;});
    var meReal=state.real.find(function(x){return x.email===me;});
    var selfStats;
    if(activeAcc==='demo'){
      selfStats=computeLocalTodayStats('demo',me);
    }else{
      var localLive=computeLocalTodayStats('live',me);
      if(meReal && Number(meReal.entryCount||0)>=localLive.entryCount){
        selfStats={net:Number(meReal.value)||0, profitTotal:Number(meReal.profitTotal)||0, lossTotal:Number(meReal.lossTotal)||0, entryCount:Number(meReal.entryCount)||0};
      }else{
        selfStats=localLive;
      }
    }
    var pos=document.querySelector('#top-page .lb-position span');
    if(pos) pos.textContent=(activeAcc==='live' && meRow>=0) ? String(meRow+1) : '-';
    var selfProfit=document.querySelector('#top-page .lb-self-profit');
    if(selfProfit){
      var mv=Number(selfStats.net)||0;
      selfProfit.textContent=(mv>0?'+$':(mv<0?'-$':'$'))+Math.abs(mv).toFixed(2);
      selfProfit.classList.toggle('is-loss', mv<0);
      selfProfit.classList.toggle('is-neutral', mv===0);
      selfProfit.style.color=mv<0?'#f6465d':(mv>0?'#16c784':'#e2e8f0');
    }
    var bdEl=document.getElementById('lb-self-pl-breakdown');
    if(bdEl){
      var pVal=Math.max(0,Number(selfStats.profitTotal)||0).toFixed(2);
      var lVal=Math.max(0,Number(selfStats.lossTotal)||0).toFixed(2);
      bdEl.innerHTML='<span class="lb-pl-win">Profit +$'+pVal+'</span><span class="lb-pl-sep">·</span><span class="lb-pl-loss">Loss -$'+lVal+'</span>';
    }
    var selfPoint=document.querySelector('#top-page .lb-position-points');
    if(selfPoint){
      var hasEntry=Number(selfStats.entryCount||0)>0;
      if(activeAcc==='demo') selfPoint.textContent='(DEMO)';
      else if(!hasEntry) selfPoint.textContent='';
      else if(meRow<0) selfPoint.textContent='100+';
      else selfPoint.textContent='';
    }
  }
  window._qxOpenLeaderboard=function(){
    leaderboardControlReady=true;
    updateLeaderboardSelfName();
    refreshLeaderboardFromLocalTrade();
    loadRealUsers();
  };
  // Never stay stuck blank if Firebase is offline or slow to emit leaderboardControl.
  if(!fbDb){
    leaderboardControlReady=true;
  }else{
    setTimeout(function(){
      if(!leaderboardControlReady){
        leaderboardControlReady=true;
        render();
      }
    },350);
  }
  render();
  if(!state.running){
    state.running=true;
    attachLeaderboardTradeListener();
    attachLeaderboardControlListener();
    state.realTimer=setInterval(loadRealUsers,3000);
  }
  loadRealUsers();
}

// ── SIGNALS ──
function initSignals(){
  const el=document.getElementById('signals-list');
  if(!el) return;
  el.innerHTML=S.adm.signals.map(s=>`
    <div class="sig-row">
      <div class="sig-ico" style="background:${s.dir==='up'?'rgba(14,203,129,.1)':'rgba(246,70,93,.1)'}">${s.dir==='up'?'📈':'📉'}</div>
      <div style="flex:1">
        <div class="sig-nm">${s.asset}</div>
        <div class="sig-time">Expires in ${s.time}</div>
        <div class="sig-conf-bar"><div class="sig-conf-fill" style="width:${s.conf}%;background:${s.conf>=80?'var(--up)':s.conf>=65?'var(--gold)':'var(--down)'}"></div></div>
      </div>
      <div><div class="sig-dir ${s.dir}">${s.dir==='up'?'▲ UP':'▼ DOWN'}</div><div style="font-size:10px;color:var(--text2);margin-top:3px">${s.conf}% conf.</div></div>
    </div>`).join('');
}

// ── DAILY LIVE-BALANCE ANALYTICS ──
/*
 * Daily Analytics is account-scoped and uses Bangladesh time (UTC+6) so
 * every device resets at the same 12:00 AM. Firebase is the cross-device
 * source; localStorage remains a fast offline/refresh fallback.
 */
function _dailyAnalyticsDate(ms){
  var t=Number(ms)||Date.now();
  var d=new Date(t+6*60*60*1000);
  return d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')+'-'+String(d.getUTCDate()).padStart(2,'0');
}
function _newDailyAnalytics(){
  return {date:_dailyAnalyticsDate(),wins:0,losses:0,entries:0,markets:{},ops:{}};
}
function _dailyAnalyticsKey(){
  var em=String((STORE&&((STORE.currentUserEmail||STORE.loggedIn)||''))||'').toLowerCase();
  return 'qx_daily_analytics_'+em.replace(/[^a-z0-9]/gi,'_');
}
function _dailyAnalyticsRemoteRef(date){
  try{
    var em=String((STORE&&((STORE.currentUserEmail||STORE.loggedIn)||''))||'').toLowerCase();
    if(!fbDb || !em || typeof uKey!=='function') return null;
    return fbDb.ref('qx_daily_analytics/'+uKey(em)+'/'+String(date||_dailyAnalyticsDate()));
  }catch(e){ return null; }
}
function _normalizeDailyAnalytics(v,date){
  v=v&&typeof v==='object'?v:{};
  var out={
    date:String(v.date||date||_dailyAnalyticsDate()),
    wins:Math.max(0,parseInt(v.wins,10)||0),
    losses:Math.max(0,parseInt(v.losses,10)||0),
    entries:Math.max(0,parseInt(v.entries,10)||0),
    markets:{},
    ops:(v.ops&&typeof v.ops==='object')?Object.assign({},v.ops):{}
  };
  if(v.markets&&typeof v.markets==='object'){
    Object.keys(v.markets).forEach(function(k){
      var n=Math.max(0,parseInt(v.markets[k],10)||0);
      if(n) out.markets[k]=n;
    });
  }
  return out;
}
function _persistDailyAnalytics(){
  try{ localStorage.setItem(_dailyAnalyticsKey(),JSON.stringify(S.dailyAnalytics)); }catch(e){}
  try{ STORE.dailyAnalytics=JSON.stringify(S.dailyAnalytics); saveStore(STORE); }catch(e){}
}
function _dailyAnalyticsHasData(d){
  return !!(d && (Number(d.entries)>0 || Number(d.wins)>0 || Number(d.losses)>0 || Object.keys(d.markets||{}).length));
}
function _dailyAnalyticsIsInvalid(d){
  if(!d) return true;
  if(Number(d.entries)<0 || Number(d.wins)<0 || Number(d.losses)<0) return true;
  return (Number(d.wins)+Number(d.losses))>Number(d.entries);
}
function ensureDailyAnalytics(){
  var today=_dailyAnalyticsDate();
  if(!S.dailyAnalytics || S.dailyAnalytics.date!==today){
    S.dailyAnalytics=_newDailyAnalytics();
  }else{
    S.dailyAnalytics=_normalizeDailyAnalytics(S.dailyAnalytics,today);
  }
  try{
    var saved=JSON.parse(localStorage.getItem(_dailyAnalyticsKey())||'null');
    if(saved && saved.date===today && !_dailyAnalyticsIsInvalid(saved)){
      S.dailyAnalytics=_normalizeDailyAnalytics(saved,today);
    }
  }catch(e){}
  _persistDailyAnalytics();
  return S.dailyAnalytics;
}
function _dailyAnalyticsRebuildFromRemoteHistory(){
  return (async function(){
    try{
      var em=String((STORE&&((STORE.currentUserEmail||STORE.loggedIn)||''))||'').toLowerCase();
      if(!fbDb || !em || typeof uKey!=='function') return null;
      var today=_dailyAnalyticsDate();
      var out=_newDailyAnalytics();
      var snap=await fbDb.ref('qx_trade_history/'+uKey(em)).get();
      if(snap.exists()){
        snap.forEach(function(ch){
          var t=ch.val()||{};
          if(String(t.acc||'live').toLowerCase()!=='live') return;
          var opened=Number(t.opened_at_ms||0)||0;
          if(!opened && t.opened_at) opened=new Date(t.opened_at).getTime()||0;
          if(!opened || _dailyAnalyticsDate(opened)!==today) return;
          var amount=Number(t.amount)||0;
          out.entries++;
          var market=String(t.asset||'Unknown Market');
          out.markets[market]=(Number(out.markets[market])||0)+1;
          var st=String(t.status||'').toLowerCase();
          if(st==='win') out.wins++;
          else if(st==='loss') out.losses++;
          out.ops['entry:'+String(t.id||ch.key)]=1;
          if(st==='win'||st==='loss') out.ops['result:'+String(t.id||ch.key)]=1;
        });
      }
      // qx_trade_history stores settled trades. Add today's still-open trades
      // from the local refresh-safe journal so the entry count/money is exact.
      (S.openTrades||[]).forEach(function(t){
        if(!t || String(t.acc||'live').toLowerCase()!=='live') return;
        var opened=Number(t.openedAtMs||t.opened_at_ms||0)||0;
        if(!opened && t.openedAt) opened=new Date(t.openedAt).getTime()||0;
        if(!opened || _dailyAnalyticsDate(opened)!==today) return;
        var id=String(t.id||'');
        if(id && out.ops['entry:'+id]) return;
        var amount=Number(t.amount)||0;
        out.entries++;
        var market=String(t.asset||'Unknown Market');
        out.markets[market]=(Number(out.markets[market])||0)+1;
        if(id) out.ops['entry:'+id]=1;
      });
      return out;
    }catch(e){
      console.warn('[Analytics] rebuild:',e&&e.message||e);
      return null;
    }
  })();
}
async function _loadDailyAnalyticsRemote(){
  try{
    var ref=_dailyAnalyticsRemoteRef(_dailyAnalyticsDate());
    if(!ref) return;
    var today=_dailyAnalyticsDate();
    var snap=await ref.get();
    var remote=snap.exists()?_normalizeDailyAnalytics(snap.val(),today):null;
    // The Firebase daily record is account-scoped, not device-scoped. Rebuild
    // today's counters from the same account's durable trade history as well,
    // so a stale/partial daily record from one phone can never become the
    // smaller source of truth on another phone.
    if(remote && _dailyAnalyticsIsInvalid(remote)) remote=null;
    var rebuilt=await _dailyAnalyticsRebuildFromRemoteHistory();
    if(rebuilt && _dailyAnalyticsHasData(rebuilt)){
      if(!remote){
        remote=rebuilt;
      }else{
        remote.entries=Math.max(Number(remote.entries)||0,Number(rebuilt.entries)||0);
        remote.wins=Math.max(Number(remote.wins)||0,Number(rebuilt.wins)||0);
        remote.losses=Math.max(Number(remote.losses)||0,Number(rebuilt.losses)||0);
        remote.markets=remote.markets||{};
        Object.keys(rebuilt.markets||{}).forEach(function(k){
          remote.markets[k]=Math.max(Number(remote.markets[k])||0,Number(rebuilt.markets[k])||0);
        });
        if((Number(remote.wins)||0)+(Number(remote.losses)||0)>Number(remote.entries)||0){
          remote.wins=Math.min(Number(remote.wins)||0,Number(remote.entries)||0);
          remote.losses=Math.min(Number(remote.losses)||0,Math.max(0,(Number(remote.entries)||0)-remote.wins));
        }
      }
      S.dailyAnalytics=remote;
      await ref.set(Object.assign({},remote,{updatedAt:Date.now()}));
    }else if(remote){
      S.dailyAnalytics=remote;
    }else{
      S.dailyAnalytics=ensureDailyAnalytics();
      if(_dailyAnalyticsHasData(S.dailyAnalytics)){
        await ref.set(Object.assign({},S.dailyAnalytics,{updatedAt:Date.now()}));
      }
    }
    _persistDailyAnalytics();
    updateAnalytics();
    _attachDailyAnalyticsListener();
  }catch(e){ console.warn('[Analytics] remote load:',e&&e.message||e); }
}
var _dailyAnalyticsRemoteOff=null;
var _dailyAnalyticsRemoteDate='';
function _attachDailyAnalyticsListener(){
  try{
    if(_dailyAnalyticsRemoteOff){ _dailyAnalyticsRemoteOff(); _dailyAnalyticsRemoteOff=null; }
    var date=_dailyAnalyticsDate(), ref=_dailyAnalyticsRemoteRef(date);
    if(!ref) return;
    _dailyAnalyticsRemoteDate=date;
    _dailyAnalyticsRemoteOff=ref.on('value',function(snap){
      var v=snap.exists()?_normalizeDailyAnalytics(snap.val(),date):null;
      if(!v || _dailyAnalyticsIsInvalid(v)) return;
      S.dailyAnalytics=v;
      _persistDailyAnalytics();
      updateAnalytics();
    });
  }catch(e){ console.warn('[Analytics] realtime listener:',e&&e.message||e); }
}
async function _remoteDailyAnalyticsEntry(tr){
  try{
    var ref=_dailyAnalyticsRemoteRef(_dailyAnalyticsDate());
    if(!ref || !tr || !tr.id) return;
    var op='entry:'+String(tr.id).replace(/[^a-zA-Z0-9_:\-]/g,'_').slice(0,120);
    var amount=Math.max(0,Number(tr.amount)||0);
    var market=String(tr.asset||'Unknown Market').slice(0,120);
    await ref.transaction(function(cur){
      cur=_normalizeDailyAnalytics(cur,_dailyAnalyticsDate());
      if(cur.ops&&cur.ops[op]) return cur;
      cur.entries++;
      cur.markets[market]=(Number(cur.markets[market])||0)+1;
      cur.ops[op]={type:'entry',at:Date.now()};
      cur.updatedAt=Date.now();
      return cur;
    });
  }catch(e){ console.warn('[Analytics] remote entry:',e&&e.message||e); }
}
async function _remoteDailyAnalyticsResult(tr){
  try{
    var ref=_dailyAnalyticsRemoteRef(_dailyAnalyticsDate());
    if(!ref || !tr || !tr.id) return;
    var st=String(tr.status||'').toLowerCase();
    if(st!=='win' && st!=='loss') return;
    var op='result:'+String(tr.id).replace(/[^a-zA-Z0-9_:\-]/g,'_').slice(0,120);
    await ref.transaction(function(cur){
      cur=_normalizeDailyAnalytics(cur,_dailyAnalyticsDate());
      if(cur.ops&&cur.ops[op]) return cur;
      if(st==='win') cur.wins++; else cur.losses++;
      cur.ops[op]={type:'result',at:Date.now()};
      cur.updatedAt=Date.now();
      return cur;
    });
  }catch(e){ console.warn('[Analytics] remote result:',e&&e.message||e); }
}
function recordDailyLiveEntry(tr){
  if(!tr || String(tr.acc||'live').toLowerCase()!=='live') return;
  var d=ensureDailyAnalytics();
  var id=String(tr.id||'');
  var localOp='entry:'+id;
  if(!id || !d.ops || !d.ops[localOp]){
    d.entries++;
    var name=String(tr.asset||'Unknown Market');
    d.markets[name]=(Number(d.markets[name])||0)+1;
    d.ops=d.ops||{};
    if(id) d.ops[localOp]={type:'entry',at:Date.now()};
    _persistDailyAnalytics();
    updateAnalytics();
  }
  _remoteDailyAnalyticsEntry(tr);
}
function recordDailyLiveResult(tr){
  if(!tr || String(tr.acc||'live').toLowerCase()!=='live') return;
  var st=String(tr.status||'').toLowerCase();
  if(st!=='win' && st!=='loss') return;
  var d=ensureDailyAnalytics();
  var id=String(tr.id||'');
  var localOp='result:'+id;
  if(!id || !d.ops || !d.ops[localOp]){
    if(st==='win') d.wins++; else d.losses++;
    d.ops=d.ops||{};
    if(id) d.ops[localOp]={type:'result',at:Date.now()};
    _persistDailyAnalytics();
    updateAnalytics();
  }
  _remoteDailyAnalyticsResult(tr);
}
var _dailyAnalyticsMidnightTimer=null;
function scheduleDailyAnalyticsReset(){
  if(_dailyAnalyticsMidnightTimer) clearTimeout(_dailyAnalyticsMidnightTimer);
  var bd=new Date(Date.now()+6*60*60*1000);
  var next=Date.UTC(bd.getUTCFullYear(),bd.getUTCMonth(),bd.getUTCDate()+1,0,0,1)-6*60*60*1000;
  _dailyAnalyticsMidnightTimer=setTimeout(function(){
    S.dailyAnalytics=_newDailyAnalytics();
    _persistDailyAnalytics();
    _loadDailyAnalyticsRemote();
    updateAnalytics();
    scheduleDailyAnalyticsReset();
  },Math.max(1000,next-Date.now()));
}
function initAnalytics(){
  ensureDailyAnalytics();
  updateAnalytics();
  scheduleDailyAnalyticsReset();
  _loadDailyAnalyticsRemote();
}
function updateAnalytics(){
  var d=ensureDailyAnalytics();
  var set=function(id,v){var el=document.getElementById(id);if(el)el.textContent=v;};
  set('a-entries',d.entries);
  set('a-wins',d.wins);
  set('a-losses',d.losses);
  var pl=document.getElementById('perf-list');
  if(pl){
    var rows=Object.keys(d.markets||{}).map(function(name){return {name:name,count:Number(d.markets[name])||0};}).sort(function(a,b){return b.count-a.count||a.name.localeCompare(b.name);}).slice(0,5);
    var max=rows.length?Math.max.apply(null,rows.map(function(r){return r.count;})):1;
    pl.innerHTML=rows.length?rows.map(function(r){
      var pct=Math.max(8,Math.round((r.count/max)*100));
      return '<div class="perf-row"><span style="font-size:12px;color:var(--text2);width:90px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+r.name+'</span><div class="perf-bar-wrap"><div class="perf-bar" style="width:'+pct+'%"></div></div><span class="perf-pct">'+r.count+' entr'+(r.count===1?'y':'ies')+'</span></div>';
    }).join(''):'<div style="text-align:center;padding:14px 0;color:var(--text2);font-size:12px">No live entries today</div>';
  }
}

// ── DRAWINGS/INDICATORS ──
function initDrawingsList(){
  const el=document.getElementById('drawings-list');
  if(!el) return;
  el.innerHTML=DRAWINGS_LIST.map(d=>`<div class="di-row"><span class="di-lbl">${d}</span><span class="di-arr">›</span></div>`).join('');
}
function initIndicatorsList(){ renderIndicatorsList(); }
function renderIndicatorsList(){
  const el=document.getElementById('indicators-list');
  if(!el) return;
  function makeRow(d){
    var on=activeIndicators.has(d);
    return `<div class="di-row ind-row ${on?'ind-on':''}" onclick="toggleIndicator('${d}',this)">
      <span class="di-lbl">${d}</span>
      <span class="ind-status">${on?'<span style="color:#0ecb81;font-size:11px">● ON</span>':'<span style="color:#4a5568;font-size:11px">○</span>'}</span>
    </div>`;
  }
  el.innerHTML=`<div class="di-cat">TREND</div>`+IND_TREND.map(makeRow).join('')+
    `<div class="di-cat" style="border-top:1px solid var(--border);padding-top:9px;margin-top:3px">OSCILLATORS</div>`+IND_OSC.map(makeRow).join('');
}
function toggleIndicator(name,el){
  if(activeIndicators.has(name)){ activeIndicators.delete(name); toast('Indicator off: '+name,'info'); }
  else { if(activeIndicators.size>=3){ toast('Max 3 indicators at once','down'); return; } activeIndicators.add(name); toast('Indicator on: '+name,'up'); }
  renderIndicatorsList(); drawChart();
}

// ── TRADE LIST ──
let _currentFilter='tx';
function initTradesList(){
  document.querySelectorAll('.tr-pill').forEach(function(p){p.classList.remove('on');});
  var all=document.querySelector('.tr-pill[onclick*="filterTrades(\'all\'"]');
  if(all) all.classList.add('on');
  _currentFilter='all';
  renderTrades('all');
}
function filterTrades(f,el){
  document.querySelectorAll('.tr-pill').forEach(p=>p.classList.remove('on'));
  el.classList.add('on');
  _currentFilter=f;
  window._txPage=0;
  renderTrades(f);
}
var _tradesLazyLoaded=false; var _tradesLazyLoading=false;
function ensureTradesLoaded(){ if(_tradesLazyLoaded || _tradesLazyLoading || !fbDb) return; var email=STORE.currentUserEmail||STORE.loggedIn; if(!email) return; _tradesLazyLoading=true; sbLoadTradesLazy(email).then(function(){ _tradesLazyLoaded=true; }).catch(function(){}).finally(function(){ _tradesLazyLoading=false; }); }
function renderTrades(f){
  const el=document.getElementById('trades-list');
  if(!el) return;
  const filter=f||_currentFilter;
  if(filter==='tx'){ el.innerHTML=renderTransactionHistory(); return; }
  // Trades page is strictly for REAL-balance trades. Do not treat records with
  // a missing account marker as live: older/demo records may lack that field.
  // Closed history is retained only for the current local calendar day and is
  // therefore cleared from this view at midnight.
  try{ if(typeof _pruneClosedTradeHistory==='function') _pruneClosedTradeHistory(); }catch(_ePrune){}
  var historyCutoff=0;
  try{ historyCutoff=typeof _tradeHistoryDayStart==='function'?_tradeHistoryDayStart():(new Date()).setHours(0,0,0,0); }catch(_eCut){ historyCutoff=(new Date()).setHours(0,0,0,0); }
  let trades=[...(S.openTrades||[]),...(S.closedTrades||[])].filter(function(t){
    if(!t || t.isDemo===true || String(t.acc||'').toLowerCase()!=='live') return false;
    if(t.status==='open') return true;
    var closedMs=0;
    try{ closedMs=typeof _historyClosedMs==='function'?_historyClosedMs(t):0; }catch(_eMs){}
    return closedMs>0 && closedMs>=historyCutoff;
  });
  if(filter==='win') trades=trades.filter(t=>t.status==='win');
  else if(filter==='loss') trades=trades.filter(t=>t.status==='loss');
  else if(filter==='open') trades=trades.filter(t=>t.status==='open');
  if(!trades.length){ el.innerHTML=`<div style="text-align:center;padding:40px;color:var(--text2)">📊 No trades yet</div>`; return; }
  el.innerHTML=trades.map(t=>`
    <div class="tr-row">
      <div class="tr-dir ${t.dir}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="${t.dir==='up'?'18 15 12 9 6 15':'6 9 12 15 18 9'}"/></svg></div>
      <div class="tr-info"><div class="tr-nm">${t.asset}</div><div class="tr-time">${t.closedAt||'open'} · ${t.status.toUpperCase()}</div></div>
      <div style="text-align:right"><div class="tr-pnl ${t.status}">${t.status==='win'?'+$'+(t.amount*t.pay/100).toFixed(2):t.status==='loss'?'-$'+t.amount:'~'}</div><div style="font-size:10px;color:var(--text2)">$${t.amount} invested</div></div>
    </div>`).join('');
}
function _formatPaymentTime(tx){
  var raw=tx&&tx.created_at||tx&&tx.createdAt||'';
  var d=raw?new Date(raw):null;
  if(d && !isNaN(d.getTime())){
    var dd=String(d.getDate()).padStart(2,'0'), mm=String(d.getMonth()+1).padStart(2,'0'), yy=d.getFullYear();
    var hh=String(d.getHours()).padStart(2,'0'), mi=String(d.getMinutes()).padStart(2,'0'), ss=String(d.getSeconds()).padStart(2,'0');
    return dd+'/'+mm+'/'+yy+', '+hh+':'+mi+':'+ss;
  }
  return tx&&tx.time ? String(tx.time) : '';
}
var _paymentsFilter='all';
var _paymentsPage=0;
var _paymentsPageSize=7;
function updatePaymentsTopbar(){
  try{
    var bonus=document.getElementById('bonus-bar');
    var bonusVisible=!!(bonus && !bonus.classList.contains('bonus-dismissed') && !bonus.classList.contains('bonus-awaiting-admin-state') && getComputedStyle(bonus).display!=='none' && getComputedStyle(bonus).visibility!=='hidden');
    document.body.classList.toggle('payments-bonus-visible',bonusVisible);
    var acc=S.acc||'live', bal=Number(S.bals&&S.bals[acc]||0);
    var type=document.getElementById('payments-acc-type'), tb=document.getElementById('payments-top-bal'), lb=document.getElementById('payments-live-bal'), db=document.getElementById('payments-demo-bal'), em=document.getElementById('payments-balance-email');
    if(type) type.textContent=acc==='demo'?'DEMO':'LIVE'; if(tb) tb.textContent='$'+bal.toFixed(2); if(lb) lb.textContent='$'+Number(S.bals?.live||0).toFixed(2); if(db) db.textContent='$'+Number(S.bals?.demo||0).toFixed(2); if(em) em.textContent=STORE.currentUserEmail||STORE.loggedIn||'user@example.com';
    var pct=Number(S.adm?.depositBonusPct)||Number(S.adm?.bonusValue)||0; if(!pct) pct=95; var bt=document.getElementById('payments-bonus-text'), bp=document.getElementById('payments-bonus-pct'); if(bt) bt.innerHTML='Get a <b>'+pct+'% bonus</b> on your deposit!'; if(bp) bp.textContent=pct+'%';
    var ns=getNotifs(); var unread=ns.filter(function(n){return n.unread}).length; var nc=document.getElementById('payments-notif-count'); if(nc) nc.textContent=unread>99?'99+':String(unread);
  }catch(e){}
}
function togglePaymentsBalance(e){ if(e)e.stopPropagation(); var p=document.getElementById('payments-balance-panel'),n=document.getElementById('payments-notif-panel'); if(n)n.classList.remove('open'); if(p){p.classList.toggle('open');updatePaymentsTopbar();} }
function togglePaymentsNotif(e){ if(e)e.stopPropagation(); var p=document.getElementById('payments-notif-panel'),b=document.getElementById('payments-balance-panel'); if(b)b.classList.remove('open'); if(p){p.classList.toggle('open');renderPaymentsNotifPanel();} }
function renderPaymentsNotifPanel(){ var el=document.getElementById('payments-notif-list'); if(!el)return; var ns=getNotifs(); el.innerHTML=ns.slice(0,12).map(function(n){return '<div class="payments-mini-notif"><div class="payments-mini-ico" style="background:'+(n.iconBg||'rgba(24,144,255,.1)')+'">'+(n.icon||'🔔')+'</div><div style="min-width:0"><div class="payments-mini-title">'+(n.title||'Notification')+'</div><div class="payments-mini-body">'+String(n.body||'').replace(/\n/g,'<br>')+'</div><div class="payments-mini-time">'+(n.time||'')+'</div></div></div>';}).join('')||'<div style="padding:25px;text-align:center;color:var(--text2);font-size:11px">No notifications</div>'; }
function openDepositFromPayments(){ closeOv('payments-page'); document.getElementById('payments-balance-panel')?.classList.remove('open'); document.getElementById('payments-notif-panel')?.classList.remove('open'); openDepositLive(); }
document.addEventListener('click',function(e){ if(!e.target.closest('.payments-float-panel') && !e.target.closest('.payments-acc') && !e.target.closest('.payments-notif')){document.getElementById('payments-balance-panel')?.classList.remove('open');document.getElementById('payments-notif-panel')?.classList.remove('open');} });
function filterPaymentsPage(filter,el){
  _paymentsFilter='all';
  _paymentsPage=0;
  document.querySelectorAll('.payments-tab').forEach(function(b){b.classList.remove('on')});
  if(el) el.classList.add('on');
  renderPaymentsPage();
}
function changePaymentsPage(delta){
  var el=document.getElementById('payments-list');
  if(!el) return;
  var arr=Array.isArray(S.transactions)?S.transactions.slice():[];
  arr.sort(function(a,b){
    var ad=Number(a.createdAt)||((a.created_at)?new Date(a.created_at).getTime():0)||0;
    var bd=Number(b.createdAt)||((b.created_at)?new Date(b.created_at).getTime():0)||0;
    return bd-ad;
  });
  var totalPages=Math.max(1,Math.ceil(arr.length/_paymentsPageSize));
  var next=Math.max(0,Math.min(_paymentsPage+delta,totalPages-1));
  if(next===_paymentsPage){ updatePaymentsPager(totalPages); return; }
  _paymentsPage=next;
  renderPaymentsPage();
}
function updatePaymentsPager(totalPages){
  var pager=document.getElementById('payments-pager');
  var prev=document.getElementById('payments-prev');
  var next=document.getElementById('payments-next');
  var ind=document.getElementById('payments-page-indicator');
  if(!pager) return;
  var pages=Math.max(1,totalPages||1);
  _paymentsPage=Math.max(0,Math.min(_paymentsPage,pages-1));
  pager.style.display='grid';
  if(prev) prev.disabled=_paymentsPage<=0;
  if(next) next.disabled=_paymentsPage>=pages-1;
  if(ind) ind.textContent=String(_paymentsPage+1)+'/'+String(pages);
}
function renderPaymentsPage(){
  updatePaymentsTopbar();
  var el=document.getElementById('payments-list');
  if(!el) return;
  var arr=Array.isArray(S.transactions)?S.transactions.slice():[];
  arr.sort(function(a,b){
    var ad=Number(a.createdAt)||((a.created_at)?new Date(a.created_at).getTime():0)||0;
    var bd=Number(b.createdAt)||((b.created_at)?new Date(b.created_at).getTime():0)||0;
    return bd-ad;
  });
  /* Payments always shows the complete Deposit + Withdrawal ledger together, seven history rows per page. */
  _paymentsFilter='all';
  var totalPages=Math.max(1,Math.ceil(arr.length/_paymentsPageSize));
  _paymentsPage=Math.max(0,Math.min(_paymentsPage,totalPages-1));
  if(!arr.length){
    el.innerHTML='<div class="payments-empty">No transaction history yet.</div>';
    updatePaymentsPager(1);
    return;
  }
  var start=_paymentsPage*_paymentsPageSize;
  var pageArr=arr.slice(start,start+_paymentsPageSize);
  el.innerHTML=_pendingWithdrawalBanner()+pageArr.map(function(tx){
    var type=String(tx.type||'').toLowerCase();
    var isD=type==='deposit';
    var isBonus=type==='bonus'||type.indexOf('bonus')!==-1||String(tx.reason||'').indexOf('referral_')===0;
    var st=String(tx.status||'pending').toLowerCase();
    var statusClass=st==='approved'||st==='confirmed'||st==='success'?'success':st==='rejected'||st==='failed'?'failed':'pending';
    var statusText=statusClass==='success'?(isBonus?'Credited':'Succeeded'):statusClass==='failed'?'Failed':'Pending';
    var amt=Math.abs(parseFloat(tx.amount)||0).toFixed(2);
    var method=tx.method||tx.methodName||(isBonus?(String(tx.reason||'').indexOf('signup')!==-1?'Registration Bonus':'Referral Bonus'):'Payment');
    var title=isBonus?(String(tx.reason||'').indexOf('signup')!==-1?'Registration Bonus':'Referral Bonus'):(isD?'Deposit':'Withdrawal');
    var positive=isD||isBonus;
    return '<div class="payment-row"><div class="payment-left"><div class="payment-id">'+_paymentHistoryId(tx)+'</div><div class="payment-time">'+_formatPaymentTime(tx)+'</div><div class="payment-status '+statusClass+'">'+statusText+'</div></div><div class="payment-right"><div class="payment-amount '+(positive?'deposit':'withdrawal')+'">'+(positive?'+':'-')+'$'+amt+'</div><div class="payment-method">'+String(method)+'</div><div class="payment-type">'+title+'</div></div></div>';
  }).join('');
  updatePaymentsPager(totalPages);
  var sc=document.querySelector('body.payments-open .payments-page>.ov-body');
  if(sc) sc.scrollTop=0;
}
async function sbLoadUserTransactions(email){
  if(!email) return;
  var normEmail=normalizeLoginEmail(email);
  var cached=_loadPaymentHistoryCache(email);
  var globalLocal=_loadGlobalLocalTx().filter(function(t){
    return normalizeLoginEmail(t.user_email||t.userEmail||t.email||'')===normEmail;
  });
  var localMerged=cached.concat(globalLocal);
  if(localMerged.length){
    S.transactions=_mergePaymentTransactions(S.transactions,localMerged);
    renderPaymentsPage();
    renderWithdrawalRecent();
  }
  try{
    if(typeof _syncUserFromServer==='function') await _syncUserFromServer(email);
  }catch(_eSrvTx){}
  if(!fbDb || _fbRtdbAlive === false) return;
  try{
    var map={};
    // Primary durable ledger: records are stored under the user's own account.
    var us=await _fbWithTimeout(fbDb.ref('qx_user_transactions/'+uKey(email)).get(), 3000);
    if(us.exists()) us.forEach(function(ch){
      var t=ch.val()||{}; if(!t.id)return;
      map[String(t.id)]=t;
    });
    // Backfill older records that were created before the per-user ledger existed.
    try{
      var gs=await _fbWithTimeout(fbDb.ref('qx_all_transactions').orderByChild('user_email').equalTo(email).limitToLast(300).get(), 3000);
      if(gs.exists()) gs.forEach(function(ch){
        var t=ch.val()||{}; if(!t.id)return;
        var k=String(t.id);
        map[k]=Object.assign({},map[k]||{},t);
      });
    }catch(_eGlobalHistory){}
    var arr=Object.keys(map).map(function(k){
      var t=map[k]||{};
      return Object.assign({},t,{
        id:t.id||k,
        userEmail:t.userEmail||t.user_email||email,
        historyId:t.historyId||t.history_id||_makePaymentHistoryId(t.id||k),
        approvedAmount:parseFloat(t.approvedAmount??t.approved_amount)||0,
        bonusAmount:parseFloat(t.bonusAmount??t.bonus_amount)||0,
        creditedTotal:parseFloat(t.creditedTotal??t.credited_total)||0,
        createdAt:Number(t.createdAt)||((t.created_at)?new Date(t.created_at).getTime():0)||Date.now()
      });
    }).sort(function(a,b){return (Number(b.createdAt)||0)-(Number(a.createdAt)||0);});
    if(arr.length){ S.transactions=_mergePaymentTransactions(S.transactions,arr); _savePaymentHistoryCache(email,S.transactions); saveS(); }
    renderPaymentsPage();
    renderWithdrawalRecent();
    if(typeof renderTrades==='function' && document.getElementById('trades-page')?.classList.contains('open')) renderTrades('tx');
  }catch(e){
    if(_fbIsTransportError(e)){ _fbRtdbAlive=false; fbEnabled=false; }
    console.warn('[TX] durable history load error:',e&&e.message||e);
  }
}
function openPaymentsPage(){
  _paymentsPage=0;
  closeOv('more-page');
  openOv('payments-page');
  var email=STORE.currentUserEmail||STORE.loggedIn;
  if(email){var cached=_loadPaymentHistoryCache(email);if(cached.length)S.transactions=_mergePaymentTransactions(S.transactions,cached);}
  renderPaymentsPage();
  renderPaymentsNotifPanel();
  if(email) sbLoadUserTransactions(email);
}

function renderTransactionHistory(){
  if(!S.transactions.length){
    return `<div style="text-align:center;padding:50px 20px;color:var(--text2)"><div style="font-size:36px;margin-bottom:12px">📋</div><div style="font-size:14px;font-weight:600;color:var(--text)">No transactions yet</div><div style="font-size:12px;margin-top:6px">Deposit & withdrawal history will appear here</div></div>`;
  }
  const pageSize=10, page=window._txPage||0;
  const pageTxs=S.transactions.slice(page*pageSize, (page+1)*pageSize);
  const totalPages=Math.ceil(S.transactions.length/pageSize);
  let html=`<div style="padding:12px 14px 14px"><div style="background:var(--card);border-radius:12px;overflow:hidden;border:1px solid var(--border)"><div style="display:flex;align-items:center;padding:14px 16px;border-bottom:1px solid var(--border)"><span style="font-size:16px;font-weight:700;color:var(--text);flex:1">Transactions</span><span style="font-size:13px;color:var(--text2)">▾</span></div>`;
  pageTxs.forEach(tx=>{
    const type=String(tx.type||'').toLowerCase();
    const isD=type==='deposit';
    const isBonus=type==='bonus'||type.indexOf('bonus')!==-1||String(tx.reason||'').indexOf('referral_')===0;
    const st=String(tx.status||'pending').toLowerCase();
    const sCol=(st==='approved'||st==='confirmed'||st==='success')?'#0ecb81':(st==='rejected'||st==='failed')?'#f6465d':'#f0b90b';
    const sIcon=(st==='approved'||st==='confirmed'||st==='success')?'✅':(st==='rejected'||st==='failed')?'❌':'⏳';
    const sLbl=isBonus?(st==='approved'||st==='confirmed'||st==='success'?'Bonus Credited':st==='rejected'?'Bonus Rejected':'Bonus Pending'):(st==='approved'?(isD?'Deposit Completed':'Withdrawal Successful'):st==='rejected'?(isD?'Deposit Rejected':'Withdrawal Rejected'):(isD?'Deposit Pending':'Withdrawal Pending'));
    const approvedAmt=parseFloat(tx.approvedAmount||0)||0; const bonusAmt=parseFloat(tx.bonusAmount??tx.bonus_amount)||0; const creditTotal=parseFloat(tx.creditedTotal??tx.credited_total)||0;
    const title=isBonus?(String(tx.reason||'').indexOf('signup')!==-1?'Registration Bonus':'Referral Bonus'):(isD?'Deposit':'Withdrawal');
    const signed=(isD||isBonus)?'+':'-';
    html+=`<div style="padding:12px 16px;border-bottom:1px solid rgba(255,255,255,.04)"><div style="display:flex;align-items:flex-start"><div style="flex:1;min-width:0"><div style="font-size:13px;font-weight:600;color:var(--text);font-family:monospace;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${tx.id}</div><div style="font-size:11px;color:var(--text2);margin-top:3px">${tx.time||''} · ${tx.method||title}</div><div style="display:inline-flex;align-items:center;gap:5px;margin-top:6px;padding:4px 10px;border-radius:20px;background:${sCol}15;border:1px solid ${sCol}30"><span style="font-size:12px">${sIcon}</span><span style="font-size:12px;font-weight:700;color:${sCol}">${sLbl}</span></div>${isD&&st==='approved'?`<div style="font-size:10px;color:var(--text2);margin-top:6px">Credited $${approvedAmt.toFixed(2)}${bonusAmt>0?` + Bonus $${bonusAmt.toFixed(2)} = <b style="color:var(--up)">$${creditTotal.toFixed(2)}</b>`:''}</div>`:''}</div><div style="text-align:right;flex-shrink:0;margin-left:12px"><div style="font-size:16px;font-weight:800;color:${(isD||isBonus)?'var(--up)':sCol};font-family:monospace">${signed}$${Math.abs(parseFloat(tx.amount)||0).toFixed(2)}</div><div style="font-size:11px;color:var(--text2);margin-top:3px">${title}</div></div></div></div>`;
  });
  if(totalPages>1){
    html+=`<div style="display:flex;align-items:center;justify-content:center;gap:16px;padding:16px 14px"><button onclick="txPageNav(-1)" style="padding:11px 22px;background:rgba(255,255,255,.07);border:1px solid var(--border);border-radius:8px;color:var(--text);font-size:13px;font-weight:600;cursor:pointer;font-family:var(--font)">‹ Prev</button><span style="font-size:13px;font-weight:700;color:var(--text2)">${page+1}/${totalPages}</span><button onclick="txPageNav(1)" style="padding:11px 22px;background:rgba(255,255,255,.07);border:1px solid var(--border);border-radius:8px;color:var(--text);font-size:13px;font-weight:600;cursor:pointer;font-family:var(--font)">Next ›</button></div>`;
  }
  html+=`</div></div>`;
  return html;
}
function txPageNav(dir){
  const total=Math.ceil(S.transactions.length/10);
  window._txPage=Math.max(0, Math.min(total-1, (window._txPage||0)+dir));
  renderTrades('tx');
}

// ── PERSISTENT BACKGROUND IMAGE ──
function _qxUserPrefKey(base){ var em=String((typeof STORE!=='undefined'&&(STORE.currentUserEmail||STORE.loggedIn))||'guest').toLowerCase().replace(/[^a-z0-9]/g,'_'); return base+'_'+em; }
(function(){
  const STORE_NAME='background';
  let bgDb=null, bgDbOwner='';
  function currentEmail(){return String((typeof STORE!=='undefined'&&(STORE.currentUserEmail||STORE.loggedIn))||'guest').toLowerCase().replace(/[^a-z0-9]/g,'_');}
  function dbName(){return 'qx_user_background_db_v1_'+currentEmail();}
  function opacityKey(){return _qxUserPrefKey('qx_background_opacity_v1');}
  function fallbackKey(){return _qxUserPrefKey('qx_background_image_fallback_v1');}
  let bgImage=null;
  let bgOpacity=100;

  function clampOpacity(v){ return Math.max(1, Math.min(100, parseInt(v,10)||100)); }
  function setOpacity(v, persist){
    bgOpacity=clampOpacity(v);
    try{ localStorage.setItem(opacityKey(),String(bgOpacity)); }catch(e){}
    const range=document.getElementById('qx-bg-opacity-range');
    const val=document.getElementById('qx-bg-opacity-value');
    const box=document.getElementById('qx-bg-opacity-box');
    if(range){ range.value=String(bgOpacity); range.style.setProperty('--qx-opacity-progress',bgOpacity+'%'); }
    if(val) val.textContent=bgOpacity+'%';
    if(box) box.classList.toggle('has-image',!!bgImage);
    if(typeof drawChart==='function') drawChart();
  }
  function openDb(){
    return new Promise(function(resolve,reject){
      if(!('indexedDB' in window)){ reject(new Error('IndexedDB unavailable')); return; }
      var owner=currentEmail(); if(bgDb && bgDbOwner===owner){resolve(bgDb);return;}
      if(bgDb){try{bgDb.close();}catch(e){} bgDb=null;}
      const req=indexedDB.open(dbName(),1);
      req.onupgradeneeded=function(){ try{ req.result.createObjectStore(STORE_NAME); }catch(e){} };
      req.onsuccess=function(){ bgDb=req.result; bgDbOwner=owner; resolve(bgDb); };
      req.onerror=function(){ reject(req.error||new Error('IndexedDB open failed')); };
    });
  }
  function dbPut(value){
    if(!bgDb) return Promise.reject(new Error('DB unavailable'));
    return new Promise(function(resolve,reject){
      const tx=bgDb.transaction(STORE_NAME,'readwrite');
      tx.objectStore(STORE_NAME).put(value,'image');
      tx.oncomplete=resolve; tx.onerror=function(){ reject(tx.error||new Error('DB write failed')); };
    });
  }
  function dbGet(){
    if(!bgDb) return Promise.reject(new Error('DB unavailable'));
    return new Promise(function(resolve,reject){
      const tx=bgDb.transaction(STORE_NAME,'readonly');
      const req=tx.objectStore(STORE_NAME).get('image');
      req.onsuccess=function(){ resolve(req.result||''); };
      req.onerror=function(){ reject(req.error||new Error('DB read failed')); };
    });
  }
  function readAsDataUrl(file){
    return new Promise(function(resolve,reject){
      const r=new FileReader();
      r.onload=function(){ resolve(r.result); };
      r.onerror=function(){ reject(r.error||new Error('File read failed')); };
      r.readAsDataURL(file);
    });
  }
  function applyBackgroundImage(dataUrl){
    if(!dataUrl) return;
    const img=new Image();
    img.onload=function(){
      bgImage=img;
      const opacityBox=document.getElementById('qx-bg-opacity-box');
      if(opacityBox) opacityBox.classList.add('has-image');
      if(typeof drawChart==='function') drawChart();
    };
    img.onerror=function(){ bgImage=null; };
    img.src=dataUrl;
  }
  function setUploadLabel(hasImage, fileName){
    const el=document.getElementById('qx-bg-upload-main');
    const box=document.getElementById('qx-bg-upload-box');
    const opacityBox=document.getElementById('qx-bg-opacity-box');
    if(el) el.textContent=hasImage?(fileName||'Replace image'):'Choose file';
    if(box) box.classList.toggle('has-image',!!hasImage);
    if(opacityBox) opacityBox.classList.toggle('has-image',!!hasImage);
  }
  async function saveImage(dataUrl){
    try{
      if(!bgDb) await openDb();
      await dbPut(dataUrl);
      return true;
    }catch(e){
      try{ localStorage.setItem(fallbackKey(),dataUrl); return true; }catch(_e){ return false; }
    }
  }
  async function loadBackground(){
    bgImage=null; bgOpacity=100; setUploadLabel(false);
    try{
      const saved=localStorage.getItem(opacityKey());
      if(saved!==null) setOpacity(saved,false);
    }catch(e){}
    try{
      await openDb();
      const data=await dbGet();
      if(data){ applyBackgroundImage(data); setUploadLabel(true, 'Replace image'); return; }
    }catch(e){}
    try{
      const fallback=localStorage.getItem(fallbackKey());
      if(fallback){ applyBackgroundImage(fallback); setUploadLabel(true, 'Replace image'); }
    }catch(e){}
  }
  function bindBackgroundControls(){
    const file=document.getElementById('qx-background-file');
    const range=document.getElementById('qx-bg-opacity-range');
    const del=document.getElementById('qx-bg-delete');
    if(!file || file.dataset.bound==='1') return;
    file.dataset.bound='1';
    file.addEventListener('change',async function(){
      const f=file.files&&file.files[0];
      if(!f) return;
      if(!f.type || f.type.indexOf('image/')!==0){ toast('Please select an image file','info'); file.value=''; return; }
      if(f.size>2*1024*1024){ toast('Image must be 2 MB or smaller','info'); file.value=''; return; }
      try{
        const data=await readAsDataUrl(f);
        const ok=await saveImage(data);
        if(!ok){ toast('Could not save the image on this device','info'); file.value=''; return; }
        applyBackgroundImage(data);
        setUploadLabel(true, f.name);
        toast('Background image saved','up');
      }catch(e){ toast('Could not upload the image','info'); }
      file.value='';
    });
    if(range) range.addEventListener('input',function(){ setOpacity(this.value,true); });
    window._qxDeleteBackground=function(){
      bgImage=null;
      try{ localStorage.removeItem(fallbackKey()); }catch(e){}
      if(bgDb){ try{
        const tx=bgDb.transaction(STORE_NAME,'readwrite');
        tx.objectStore(STORE_NAME).delete('image');
      }catch(e){} }
      setUploadLabel(false);
      const f=document.getElementById('qx-background-file'); if(f) f.value='';
      if(typeof drawChart==='function') drawChart();
      toast('Background image deleted','info');
    };
    loadBackground();
  }
  window._qxBackgroundState=function(){ return {image:bgImage,opacity:bgOpacity}; };
  window._qxReloadBackgroundForUser=function(){ loadBackground(); };
  window._qxBindBackgroundControls=bindBackgroundControls;
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',bindBackgroundControls,{once:true}); else bindBackgroundControls();
})();

// ── SETTINGS ──
// Short order label controls what is shown inside an open-entry marker.
// OFF (default): show the entry amount. ON: show the remaining countdown.
let shortOrderLabelEnabled=false;
const SHORT_ORDER_LABEL_KEY='qx_short_order_label_v1';

function restoreShortOrderLabel(){
  try{ shortOrderLabelEnabled=localStorage.getItem(_qxUserPrefKey(SHORT_ORDER_LABEL_KEY))==='1'; }catch(_e){ shortOrderLabelEnabled=false; }
  const el=document.getElementById('short-order-label-check');
  if(el){
    el.classList.toggle('on',shortOrderLabelEnabled);
    el.textContent=shortOrderLabelEnabled?'✓':'';
  }
}
function toggleShortOrderLabel(){
  shortOrderLabelEnabled=!shortOrderLabelEnabled;
  try{ localStorage.setItem(_qxUserPrefKey(SHORT_ORDER_LABEL_KEY),shortOrderLabelEnabled?'1':'0'); }catch(_e){}
  const el=document.getElementById('short-order-label-check');
  if(el){
    el.classList.toggle('on',shortOrderLabelEnabled);
    el.textContent=shortOrderLabelEnabled?'✓':'';
  }
  try{ if(typeof drawChart==='function') drawChart(); }catch(_e){}
}
function _qxReloadShortOrderLabelForUser(){
  restoreShortOrderLabel();
  try{ if(typeof drawChart==='function') drawChart(); }catch(_e){}
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',restoreShortOrderLabel,{once:true});
else setTimeout(restoreShortOrderLabel,0);

// Grid opacity is a chart-grid-only control, persisted locally like the other
// user display settings. The video uses a 0–10 scale.
let gridOpacity=8;
function gridOpacityKey(){return _qxUserPrefKey('qx_grid_opacity_v1');}
function clampGridOpacity(v){ return Math.max(0,Math.min(10,parseInt(v,10)||0)); }
function setGridOpacity(v,persist){
  gridOpacity=clampGridOpacity(v);
  if(persist!==false){ try{ localStorage.setItem(gridOpacityKey(),String(gridOpacity)); }catch(e){} }
  const el=document.getElementById('qx-grid-opacity-value');
  if(el) el.textContent=String(gridOpacity);
  if(typeof drawChart==='function') drawChart();
}
function changeGridOpacity(delta){ setGridOpacity(gridOpacity+delta,true); }
(function initGridOpacity(){
  try{
    const saved=localStorage.getItem(gridOpacityKey());
    if(saved!==null) gridOpacity=clampGridOpacity(saved);
  }catch(e){}
  window._qxReloadGridOpacityForUser=function(){try{var v=localStorage.getItem(gridOpacityKey());gridOpacity=v===null?8:clampGridOpacity(v);}catch(e){gridOpacity=8;}setGridOpacity(gridOpacity,false);};
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',function(){setGridOpacity(gridOpacity,false)},{once:true});
  else setTimeout(function(){setGridOpacity(gridOpacity,false)},0);
})();

function selectTheme(t,el){
  document.querySelectorAll('.theme-row').forEach(r=>r.classList.remove('on'));
  el.classList.add('on');
  ['light','twilight','night'].forEach(x=>{ const tog=document.getElementById('t-'+x); if(tog) tog.className='theme-tog '+(x===t?'on':'off'); });
  toast('Theme: '+t,'info');
}

// ── PAGE REFRESH PERSISTENCE ──
// Keep the exact User Panel page/overlay open after a hard browser refresh.
function _restoreUserOpenPage(){
  try{
    var id=sessionStorage.getItem('qx_user_open_page');
    if(!id) return;
    var el=document.getElementById(id);
    if(el && el.classList.contains('ov')){
      /* Always restore through the same navigation path used for a normal tap.
         This prevents a refresh from reopening an older/alternate Payments
         layout without the correct body state and header classes. */
      try{
        if(typeof openOv==='function'){
          openOv(id);
        }else{
          el.classList.add('open');
        }
      }catch(_restoreOpenErr){
        el.classList.add('open');
      }
      if(id==='dep-page') { try{ initDepContent('popular'); }catch(e){} }
      if(id==='dep-form-page'){
        try{
          var paymentResume=null;
          try{ paymentResume=JSON.parse(sessionStorage.getItem('qx_payment_qr_resume_v1')||'null'); }catch(_paymentResumeReadErr){}
          if(paymentResume && String(paymentResume.id)==='binance' && paymentResume.name && Number(paymentResume.expiresAt)>Date.now()){
            setTimeout(function(){
              try{
                // Reapply the Admin Panel payment address and QR captured when
                // this session began, before rebuilding the payment form.
                var resumeId=String(paymentResume.id);
                if(S && S.adm){
                  if(!S.adm.payments) S.adm.payments={};
                  var resumePayments=S.adm.payments;
                  if(Object.prototype.hasOwnProperty.call(paymentResume,'paymentAddress')){
                    resumePayments['num_'+resumeId]=String(paymentResume.paymentAddress||'');
                    resumePayments['addr_'+resumeId]=String(paymentResume.paymentAddress||'');
                  }
                  if(Object.prototype.hasOwnProperty.call(paymentResume,'paymentQr')) resumePayments['qr_'+resumeId]=String(paymentResume.paymentQr||'');
                  if(Object.prototype.hasOwnProperty.call(paymentResume,'paymentLogo')) resumePayments['logo_'+resumeId]=String(paymentResume.paymentLogo||'');
                  if(Object.prototype.hasOwnProperty.call(paymentResume,'transferType')) resumePayments['transferType_'+resumeId]=String(paymentResume.transferType||'');
                  if(Object.prototype.hasOwnProperty.call(paymentResume,'paymentInstruction')) resumePayments['instruction_'+resumeId]=String(paymentResume.paymentInstruction||'');
                }
                openDepForm(String(paymentResume.id),String(paymentResume.name));
                setTimeout(function(){
                  var paymentAmount=document.getElementById('dep-amount-inp');
                  var paymentBonus=document.getElementById('dep-bonus-code');
                  if(paymentAmount) paymentAmount.value=String(paymentResume.amount||'0');
                  if(paymentBonus) paymentBonus.value=String(paymentResume.bonus||'');
                  if(typeof updateDepositSummary==='function') updateDepositSummary();
                  _proceedToPaymentCore(String(paymentResume.id),String(paymentResume.name));
                },100);
              }catch(_paymentResumeBuildErr){ console.warn('[PAYMENT] QR screen restore failed:',_paymentResumeBuildErr); }
            },100);
          }else{
            try{ sessionStorage.removeItem('qx_payment_qr_resume_v1'); }catch(_eClearResume){}
            try{ openOv('dep-page'); initDepContent('popular'); }catch(_eFallbackDep){}
          }
        }catch(_paymentResumeRestoreErr){}
      }
      if(id==='account-page'){
        var n=document.getElementById('fi-nickname'); if(n) n.value=STORE.nickname||S.adm.userId||STORE.userId||'QX12345678';
        var f=document.getElementById('fi-fname'); if(f) f.value=STORE.profileFname||'';
        var l=document.getElementById('fi-lname'); if(l) l.value=STORE.profileLname||'';
        var c=document.getElementById('fi-country'); if(c) c.value=STORE.profileCountry||'Bangladesh';
        var d=document.getElementById('fi-dob'); if(d) d.value=STORE.profileDob||'';
        var a=document.getElementById('fi-address'); if(a) a.value=STORE.profileAddress||'';
        try{
          if(STORE.verified) applyVerifiedUI(); else applyProfileFieldLocks();
          var docSection=document.getElementById('documents-verification-section');
          var docLoading=document.getElementById('documents-verification-loading');
          if(docLoading) docLoading.style.display='none';
          if(docSection) docSection.style.display=(!STORE.verified && STORE.documentVerificationStarted===true)?'block':'none';
        }catch(e){}
      }
      if(id==='payments-page'){
        try{ renderPaymentsPage(); renderPaymentsNotifPanel(); }catch(e){}
      }
      if(id==='trades-page'){
        window._txPage=window._txPage||0;
        if(typeof renderTrades==='function') renderTrades(_currentFilter);
      }
      if(id==='tournament-page' && typeof renderTournaments==='function') renderTournaments('active');
    }
  }catch(e){ console.warn('[PAGE] restore error:',e.message); }
}

function _saveUserOpenPage(){
  try{
    var open=document.querySelector('.ov.open');
    if(open && open.id) sessionStorage.setItem('qx_user_open_page',open.id);
  }catch(e){}
}
window.addEventListener('pagehide',_saveUserOpenPage);
window.addEventListener('beforeunload',_saveUserOpenPage);
// Capture the currently visible overlay immediately before a browser refresh.
window.addEventListener('visibilitychange',function(){ if(document.visibilityState==='hidden') _saveUserOpenPage(); });

// ── PAGE NAV ──
function openOv(id){
  // Password change panel must never stay open when navigating away from Account.
  if(id!=='account-page' && typeof closePasswordChangeBox==='function') closePasswordChangeBox();
  if(id==='asset-page'){
    try{
      _restoreSelectedMarket();
      var _cat=S.assetTab||'currencies';
      document.querySelectorAll('#asset-page .cat-tab').forEach(function(t){
        t.classList.toggle('on', (t.getAttribute('onclick')||'').indexOf("'"+_cat+"'")>=0);
      });
      initAssetList(_cat);
    }catch(_eAssetOpen){}
  }
  // Withdrawal opens with the balance selector closed. The account selected
  // inside the selector is still allowed to remain Demo, but while Withdrawal
  // is open the top navigation always displays the Live account.
  if(id==='withdrawal-page'){
    try{ document.body.classList.add('withdrawal-topbar-visible'); }catch(_eBody){}
    try{
      S.accSwOpen=false;
      document.body.classList.remove('account-switcher-open');
      var _swOpen=document.getElementById('acc-sw'); if(_swOpen) _swOpen.style.display='none';
      var _popBg=document.getElementById('pop-bg'); if(_popBg) _popBg.classList.remove('on');
      var _topArr=document.getElementById('top-arr');
      if(_topArr){ _topArr.classList.remove('is-open'); _topArr.setAttribute('aria-expanded','false'); _topArr.textContent=''; }
    }catch(_eCloseSwitch){}
    try{ updateBal(); }catch(_eUpdateWithdrawOpen){}
  }
  try{ sessionStorage.setItem('qx_user_open_page', String(id||'')); }catch(e){}
  document.body.classList.toggle('withdrawal-topbar-visible', id==='withdrawal-page');
  // When leaving Withdrawal, immediately restore the normal top-bar account
  // display to whichever account is actually selected in the balance box.
  if(id!=='withdrawal-page'){
    try{ updateBal(); }catch(_eRestoreAccountBar){}
  }
  // If a P/L notification is visible on the chart, opening ANY app page
  // must remove every result clone immediately so it can never appear over
  // Deposit/Settings/Account/Tournament pages.
  if(typeof hidePremiumTradeResult==='function') hidePremiumTradeResult();
  if(typeof premiumResultCards!=='undefined' && premiumResultCards && typeof premiumResultCards.clear==='function'){
    premiumResultCards.forEach(function(item){
      if(item && item.timer) clearTimeout(item.timer);
      if(item && item.el && item.el.parentNode) item.el.parentNode.removeChild(item.el);
    });
    premiumResultCards.clear();
  }
  document.querySelectorAll('.premium-result-clone').forEach(function(node){
    if(node && node.parentNode) node.parentNode.removeChild(node);
  });
  var targetPage=document.getElementById(id);
  if(!targetPage) return;
  // Open the requested page first, then automatically dismiss the page that
  // was underneath it. This keeps page-to-page transitions visually seamless.
  targetPage.classList.remove('more-closing');
  targetPage.classList.add('open');
  document.querySelectorAll('.ov.open').forEach(function(p){
    if(p!==targetPage) p.classList.remove('open','help-closing');
  });
  document.body.classList.remove('more-page-open','payments-open');
  if(id==='more-page') document.body.classList.add('more-page-open');
  if(id==='payments-page'){ document.body.classList.add('payments-open'); updatePaymentsTopbar(); }
  if(id==='dep-page'){
    // Always rebuild Deposit from the currently selected Live/Demo account.
    // This prevents a previous account's deposit screen from being shown.
    try{ initDepContent('popular'); }catch(e){}
  }
  if(id==='account-page'){
    var nEl=document.getElementById('fi-nickname'); if(nEl) nEl.value=STORE.nickname||S.adm.userId||STORE.userId||'QX12345678';
    var fEl=document.getElementById('fi-fname'); if(fEl) fEl.value=STORE.profileFname||'';
    var lEl=document.getElementById('fi-lname'); if(lEl) lEl.value=STORE.profileLname||'';
    var cEl=document.getElementById('fi-country'); if(cEl) cEl.value=STORE.profileCountry||'Bangladesh';
    var dEl=document.getElementById('fi-dob'); if(dEl) dEl.value=STORE.profileDob||'';
    var aEl=document.getElementById('fi-address'); if(aEl) aEl.value=STORE.profileAddress||'';
    try{
      if(STORE.verified) applyVerifiedUI(); else applyProfileFieldLocks();
      var docSection=document.getElementById('documents-verification-section');
      var docLoading=document.getElementById('documents-verification-loading');
      if(docLoading) docLoading.style.display='none';
      if(docSection) docSection.style.display=(!STORE.verified && STORE.documentVerificationStarted===true)?'block':'none';
    }catch(e){}
  }
  if(id==='trades-page'){
    window._txPage=0;
    if(typeof renderTrades==='function') renderTrades(_currentFilter);
  }
  if(id==='tournament-page') renderTournaments('active');
  if(id==='top-page'){
    try{
      if(typeof window._qxOpenLeaderboard==='function') window._qxOpenLeaderboard();
      else if(typeof initTopTraders==='function') initTopTraders();
    }catch(_eTopOpen){}
  }
}
function closeOv(id){
  if(id==='account-page' && typeof closePasswordChangeBox==='function') closePasswordChangeBox();
  var page=document.getElementById(id);
  if(!page) return;
  if(id==='more-page' && page.classList.contains('open')){
    page.classList.add('more-closing');
    try{ if(sessionStorage.getItem('qx_user_open_page')===String(id)) sessionStorage.removeItem('qx_user_open_page'); }catch(e){}
    setTimeout(function(){ page.classList.remove('open','more-closing'); document.body.classList.remove('more-page-open'); },260);
    return;
  }
  if(id==='help-page' && page.classList.contains('open')){
    page.classList.add('help-closing');
    try{ if(sessionStorage.getItem('qx_user_open_page')===String(id)) sessionStorage.removeItem('qx_user_open_page'); }catch(e){}
    setTimeout(function(){ page.classList.remove('open','help-closing'); setSupportNavActive(false); },260);
    return;
  }
  page.classList.remove('open');
  if(id==='dep-form-page'){
    if(window._paymentExpiryInterval){ clearInterval(window._paymentExpiryInterval); window._paymentExpiryInterval=null; }
    try{ sessionStorage.removeItem('qx_payment_qr_resume_v1'); }catch(_e){}
  }
  if(id==='withdrawal-page'){
    document.body.classList.remove('withdrawal-topbar-visible');
    // On leaving Withdrawal, show the account that is currently selected in
    // the balance box (Demo or Live) immediately in the normal top bar.
    try{ updateBal(); }catch(_eRestoreAccountBarClose){}
  }
  if(id==='more-page') document.body.classList.remove('more-page-open');
  if(id==='payments-page') document.body.classList.remove('payments-open');
  try{ if(sessionStorage.getItem('qx_user_open_page')===String(id)) sessionStorage.removeItem('qx_user_open_page'); }catch(e){}
}
function setSupportNavActive(active){
  try{
    var nav=document.querySelector('#main > .bnav');
    if(!nav) nav=document.querySelector('.bnav');
    if(!nav) return;
    var items=nav.querySelectorAll(':scope > .bnav-item');
    items.forEach(function(item){ item.classList.remove('on'); });
    if(active && items[1]) items[1].classList.add('on');
    if(!active && items[0]) items[0].classList.add('on');
  }catch(e){}
}
function toggleHelpOv(){
  var page=document.getElementById('help-page');
  if(!page) return;
  if(page.classList.contains('open') && !page.classList.contains('help-closing')){ closeOv('help-page'); return; }
  page.classList.remove('help-closing');
  document.querySelectorAll('.ov.open').forEach(function(p){ if(p!==page) p.classList.remove('open'); });
  openOv('help-page');
  setSupportNavActive(true);
}
function closeAllOv(){
  if(typeof closePasswordChangeBox==='function') closePasswordChangeBox();
  document.querySelectorAll('.ov').forEach(p=>p.classList.remove('open','help-closing'));
  var wasWithdrawal=document.body.classList.contains('withdrawal-topbar-visible');
  document.body.classList.remove('payments-open','more-page-open','withdrawal-topbar-visible');
  if(wasWithdrawal){ try{ updateBal(); }catch(_eRestoreAccountBarAll){} }
  try{ sessionStorage.removeItem('qx_user_open_page'); }catch(e){}
}
function toggleMenu(){
  var page=document.getElementById('more-page');
  if(!page) return;
  if(page.classList.contains('open')){ closeOv('more-page'); return; }
  openOv('more-page');
}
function closeAllPop(){
  var tf=document.getElementById('tf-pop');
  var ct=document.getElementById('ct-pop');
  var sub=document.getElementById('chart-sub-tools');
  var three=document.getElementById('lb-threedot');
  var timer=document.getElementById('timer-pop');
  if(tf) tf.style.display='none';
  if(ct) ct.style.display='none';
  if(timer) timer.style.display='none';
  if(sub) sub.classList.remove('open');
  if(three) three.classList.remove('active-tool');
  var tfBtn=document.getElementById('tf-lbl');
  if(tfBtn) tfBtn.classList.remove('active-tool');
  var bg=document.getElementById('pop-bg');
  if(bg){
    bg.classList.remove('on');
    bg.style.removeProperty('z-index');
  }
  if(typeof S!=='undefined' && S.accSwOpen) toggleAccSw();
}

// ── TOAST ──
let tT;
function toast(msg,type='info'){
  const el=document.getElementById('toast-el');
  if(!el) return;
  el.textContent=msg; el.className=`toast ${type} show`;
  clearTimeout(tT); tT=setTimeout(()=>el.classList.remove('show'),3200);
}

// ── LOGOUT ──
function doLogout(){
  try{ _qxReleaseDeviceSession(); }catch(_eSessionRelease){}
  if(_userSyncPollTimer){ clearInterval(_userSyncPollTimer); _userSyncPollTimer=null; }
  _setQxUserToken('');
  closeAllOv();
  var email=STORE.currentUserEmail||STORE.loggedIn;
  if(email){
    var users=getUsers();
    for(var i=0;i<users.length;i++){ if(users[i].email===email){ users[i].liveBal=S.bals.live; users[i].demoBal=S.bals.demo; users[i].userId=S.adm.userId||users[i].userId; break; } }
    saveUsers(users);
    STORE.liveBal=S.bals.live; STORE.demoBal=S.bals.demo;
    STORE.selectedAcc=(S.acc==='demo'?'demo':'live');
    try{ saveStore(STORE); }catch(e){}
    STORE.hadDeposit=S.hadDeposit;
  }
  var _logoutEmail=STORE.currentUserEmail||STORE.loggedIn;
  STORE.loggedIn=''; STORE.currentUserEmail='';
  try{ localStorage.removeItem('qx_logged_in'); localStorage.setItem('qx_auth_state_v1','logged_out'); sessionStorage.removeItem('qx_user_open_page'); }catch(e){}
  saveStore(STORE);
  // Preserve the account-scoped store so the same account can restore its own history on next login.
  try{ var base=JSON.parse(localStorage.getItem('qx_store')||'{}'); base.loggedIn=''; base.currentUserEmail=''; localStorage.setItem('qx_store', JSON.stringify(base)); }catch(e){}
  S.bals.live=0; S.bals.demo=10000;
  S.transactions=[]; S.closedTrades=[]; S.openTrades=[];
  S.wins=0; S.losses=0; S.dailyAnalytics=_newDailyAnalytics(); S.hadDeposit=false; S.withdrawLimit=0; STORE.withdrawLimit=0; STORE.dailyAnalytics=JSON.stringify(S.dailyAnalytics); S.adm.email='';
  document.getElementById('main').classList.remove('active');
  document.getElementById('auth-page').classList.add('active');
  document.getElementById('login-email').value='';
  document.getElementById('login-pass').value='';
  document.getElementById('login-email').value='';
  document.getElementById('login-pass').value='';
  var _loginErr=document.getElementById('login-err');
  if(_loginErr){ if(_loginErr.__authErrorTimer){ clearTimeout(_loginErr.__authErrorTimer); _loginErr.__authErrorTimer=null; } _loginErr.textContent=''; }
  var _loginEmailErr=document.getElementById('login-email-err');
  if(_loginEmailErr){ _loginEmailErr.textContent=''; _loginEmailErr.style.display='none'; }
  // Clear registration credentials too, so the next login/registration starts
  // with empty fields and never reuses the previous account's email/password.
  var _regEmail=document.getElementById('reg-email');
  var _regPass=document.getElementById('reg-pass');
  var _regPromo=document.getElementById('reg-promo');
  if(_regEmail) _regEmail.value='';
  if(_regPass) _regPass.value='';
  if(_regPromo) _regPromo.value='';
  _referralAppliedCode='';
  var _regRefFb=document.getElementById('reg-referral-feedback');
  if(_regRefFb){ _regRefFb.textContent=''; _regRefFb.style.display='none'; }
  var _regErr=document.getElementById('reg-err');
  if(_regErr){ if(_regErr.__authErrorTimer){ clearTimeout(_regErr.__authErrorTimer); _regErr.__authErrorTimer=null; } _regErr.textContent=''; }
  var _regEmailErr=document.getElementById('reg-email-err');
  if(_regEmailErr) _regEmailErr.textContent='';
  switchAuthTab('login');
}

// ── AUTH ──
let authAgreed=false;
let _loginBusy=false;
let _registerBusy=false;

// QUOTEX footer is allowed ONLY on the Login screen. Force-hide it from the
// main app and Registration so no older footer CSS can cover the trade buttons.
function setLoginFooterVisible(show){
  var footer=document.querySelector('body > footer.footer');
  if(!footer) return;
  var auth=document.getElementById('auth-page');
  var loginForm=document.getElementById('login-form');
  var shouldShow=!!(show && auth && auth.classList.contains('active') && loginForm && loginForm.classList.contains('active'));
  footer.style.setProperty('display', shouldShow ? 'block' : 'none', 'important');
  footer.style.setProperty('visibility', shouldShow ? 'visible' : 'hidden', 'important');
  footer.style.setProperty('pointer-events', shouldShow ? 'auto' : 'none', 'important');
}

function switchAuthTab(tab){
  var isLogin = (tab === 'login');
  var lt=document.getElementById('login-tab');
  var rt=document.getElementById('reg-tab');
  var lf=document.getElementById('login-form');
  var rf=document.getElementById('reg-form');
  var title=document.querySelector('#auth-page .sign__title');
  if(lt) lt.classList.toggle('active', isLogin);
  if(rt) rt.classList.toggle('active', !isLogin);
  if(lt) lt.classList.toggle('on', isLogin);
  if(rt) rt.classList.toggle('on', !isLogin);
  if(lf){ lf.classList.toggle('active', isLogin); lf.style.display=isLogin?'block':'none'; }
  if(rf){ rf.classList.toggle('active', !isLogin); rf.style.display=isLogin?'none':'block'; }
  if(title) title.textContent=isLogin?'Sign In To Your Account':'Sign Up';
  var le=document.getElementById('login-err'); if(le) le.textContent='';
  var re=document.getElementById('reg-err'); if(re) re.textContent='';
  if(isLogin){
    document.documentElement.classList.remove('registration-scroll');
    document.body.classList.remove('registration-scroll');
    document.body.classList.add('auth-login-visible');
    var auth=document.getElementById('auth-page');
    if(auth) auth.scrollTop=0;
    window.scrollTo(0,0);
  }else{
    document.documentElement.classList.add('registration-scroll');
    document.body.classList.add('registration-scroll');
    document.body.classList.remove('auth-login-visible');
  }
  setLoginFooterVisible(isLogin);
}
function updateRegistrationButtonState(){
  var btn=document.getElementById('reg-submit-btn');
  if(!btn) return false;
  var first=document.querySelector('#auth-agree-cb input[type=checkbox]');
  var checks=document.querySelectorAll('#reg-form .video-check-row input[type=checkbox]');
  var second=checks.length>1 ? checks[1] : null;
  var ready=!!(first && first.checked && second && second.checked);
  // Keep the original button click logic active; doRegister() itself validates the checkboxes.
  btn.disabled=false;
  btn.style.opacity='1';
  btn.style.setProperty('background', '#3da1f5', 'important');
  btn.style.cursor='pointer';
  btn.style.pointerEvents='auto';
  return ready;
}
function toggleAuthAgree(e){
  if(e){ e.preventDefault(); e.stopPropagation(); }
  var cb=document.getElementById('auth-agree-cb');
  if(!cb) return;
  var input=cb.querySelector('input[type=checkbox]');
  if(!input) return;
  authAgreed=!input.checked;
  input.checked=authAgreed;
  cb.classList.toggle('checked',authAgreed);
  cb.style.background='';
  cb.style.borderColor='';
  cb.style.color='';
  updateRegistrationButtonState();
}
function toggleRegCheck(row,e){
  if(e){ e.preventDefault(); e.stopPropagation(); }
  if(!row) return;
  var input=row.querySelector('input[type=checkbox]');
  if(!input) return;
  input.checked=!input.checked;
  var label=input.parentElement;
  if(label) label.classList.toggle('checked',input.checked);
  updateRegistrationButtonState();
}
function authForgot(){
  var emailEl=document.getElementById('login-email');
  var email=normalizeLoginEmail(emailEl?emailEl.value:'');
  var errEl=document.getElementById('login-err');
  if(email && isValidAuthEmail(email)){
    if(errEl) errEl.textContent='';
    if(typeof toast==='function') toast('Password reset instructions sent to: '+email,'info');
    else if(window.__qxAlert) window.__qxAlert('Password reset instructions sent to: '+email);
  } else {
    showAuthErrorTemporarily(errEl, email ? 'Enter a valid email address first.' : 'Enter your email first.');
    if(emailEl){ try{ emailEl.focus(); }catch(_e){} }
  }
}
let _passwordChangeBusy=false;
function closePasswordChangeBox(){
  var box=document.getElementById('password-change-box');
  if(!box) return;
  box.style.display='none';
}

function togglePasswordChange(){
  var box=document.getElementById('password-change-box');
  var toggle=document.getElementById('password-change-toggle');
  if(!box) return;
  var open=box.style.display!=='none';
  if(open){
    closePasswordChangeBox();
    return;
  }
  box.style.display='block';
  if(toggle) toggle.textContent='Change';
  // Open the password fields without focusing any input, so the mobile
  // keyboard does not appear automatically.
  var oldWrap=document.getElementById('qx-old-password');
  if(oldWrap && oldWrap.parentElement) oldWrap.parentElement.classList.remove('qx-password-invalid');
}

(function(){
  function bindPasswordChangeOutsideClose(){
    document.addEventListener('click',function(e){
      var box=document.getElementById('password-change-box');
      var sec=document.getElementById('password-sec-item');
      var account=document.getElementById('account-page');
      if(!box || !sec || !account || box.style.display==='none') return;
      if(account.contains(e.target) && !sec.contains(e.target)) closePasswordChangeBox();
    },true);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',bindPasswordChangeOutsideClose,{once:true});
  else bindPasswordChangeOutsideClose();
})();

function _setPasswordChangeButtonBusy(busy){
  var btn=document.getElementById('qx-change-password-btn');
  if(!btn) return;
  btn.disabled=!!busy;
  btn.textContent=busy?'Changing...':'Change Password';
}

function _updateLocalAccountPassword(email,newHash){
  var users=getUsers();
  var found=false;
  for(var i=0;i<users.length;i++){
    if(String(users[i].email||'').toLowerCase()===String(email||'').toLowerCase()){
      users[i].passHash=newHash;
      found=true;
      break;
    }
  }
  if(found) saveUsers(users);
  return found;
}

async function changeAccountPassword(){
  if(_passwordChangeBusy) return;
  var email=normalizeLoginEmail((typeof STORE!=='undefined' && (STORE.currentUserEmail||STORE.loggedIn)) || (typeof S!=='undefined' && S.adm && S.adm.email) || '');
  var oldEl=document.getElementById('qx-old-password');
  var newEl=document.getElementById('qx-new-password');
  var confirmEl=document.getElementById('qx-confirm-password');
  var oldPass=oldEl?oldEl.value:'';
  var newPass=newEl?newEl.value:'';
  var confirmPass=confirmEl?confirmEl.value:'';
  if(oldEl && oldEl.parentElement) oldEl.parentElement.classList.remove('qx-password-invalid');
  if(!email){ toast('No logged-in account found','error'); return; }
  if(!oldPass){ toast('Enter your old password','error'); if(oldEl) oldEl.parentElement.classList.add('qx-password-invalid'); return; }
  if(!newPass || newPass.length<6){ toast('New password must be at least 6 characters','error'); return; }
  if(newPass!==confirmPass){ toast('New passwords do not match','password-error'); return; }
  if(oldPass===newPass){ toast('New password must be different from the old password','error'); return; }

  var oldHash=hashPass(oldPass), newHash=hashPass(newPass);
  _passwordChangeBusy=true; _setPasswordChangeButtonBusy(true);
  try{
    var firebaseReady=false;
    try{ firebaseReady=!!(await _probeFirebaseRtdb(3500)); }catch(_eReady){}

    if(firebaseReady && fbDb){
      var key=uKey(email);
      var snap=await _fbWithTimeout(fbDb.ref('qx_users/'+key).get(), 4000);
      if(!snap.exists()) throw new Error('Account not found.');
      var account=snap.val()||{};
      var storedHash=String(account.pass_hash||account.password_hash||account.passHash||'');
      if(!storedHash || storedHash!==oldHash){
        toast('Old password is incorrect','error');
        if(oldEl && oldEl.parentElement) oldEl.parentElement.classList.add('qx-password-invalid');
        return;
      }
      // Change the authoritative password in both account records atomically.
      // The raw password is never written to Firebase.
      var updates={};
      updates['qx_users/'+key+'/pass_hash']=newHash;
      updates['qx_users/'+key+'/password_hash']=newHash;
      updates['qx_users_data/'+key+'/pass_hash']=newHash;
      updates['qx_users_data/'+key+'/password_hash']=newHash;
      await _fbWithTimeout(fbDb.ref().update(updates), 4000);
      _updateLocalAccountPassword(email,newHash);
    }else{
      // Offline/legacy local accounts: update only the matching local account.
      var users=getUsers(), localUser=null;
      for(var i=0;i<users.length;i++){
        if(String(users[i].email||'').toLowerCase()===String(email).toLowerCase()){ localUser=users[i]; break; }
      }
      if(!localUser){ toast('Account not found','error'); return; }
      if(String(localUser.passHash||'')!==oldHash){
        toast('Old password is incorrect','error');
        if(oldEl && oldEl.parentElement) oldEl.parentElement.classList.add('qx-password-invalid');
        return;
      }
      localUser.passHash=newHash;
      saveUsers(users);
    }

    if(oldEl) oldEl.value='';
    if(newEl) newEl.value='';
    if(confirmEl) confirmEl.value='';
    toast('Password changed successfully','success');
    closePasswordChangeBox();
  }catch(e){
    console.warn('[Password] change failed:',e&&e.message||e);
    toast((e&&e.message)||'Password change failed. Please try again.','error');
  }finally{
    _passwordChangeBusy=false; _setPasswordChangeButtonBusy(false);
  }
}

(function(){
  var oldEl=document.getElementById('qx-old-password');
  if(oldEl){
    oldEl.addEventListener('input',function(){
      if(oldEl.parentElement) oldEl.parentElement.classList.remove('qx-password-invalid');
    });
  }
})();

function hashPass(pass){
  var h=0;
  for(var i=0;i<pass.length;i++){ h=((h<<5)-h)+pass.charCodeAt(i); h=h|0; }
  return 'h'+Math.abs(h).toString(36)+'x'+pass.length;
}
function getUsers(){ try{ return JSON.parse(localStorage.getItem('qx_users_local')||'[]'); }catch(e){ return []; } }
function generateUserId(){
  var digits='';
  for(var i=0;i<8;i++) digits+=Math.floor(Math.random()*10).toString();
  return 'QX'+digits;
}
function uniqueUserId(){
  var users=getUsers();
  var existingIds=new Set(users.map(u=>u.userId||''));
  var id;
  do { id=generateUserId(); } while(existingIds.has(id));
  return id;
}
function saveUsers(users){ try{ localStorage.setItem('qx_users_local', JSON.stringify(users)); }catch(e){} }

// Durable account metadata cache. Firebase remains the cross-device source of
// truth; this local cache only prevents a refresh/bootstrap race from showing
// the default UID or an old verification state before Firebase finishes loading.
function _accountMetaKey(email){ return 'qx_account_meta_'+String(email||'').toLowerCase().replace(/[^a-z0-9]/gi,'_'); }
function _loadAccountMeta(email){
  try{ var raw=localStorage.getItem(_accountMetaKey(email)); var d=raw?JSON.parse(raw):null; return (d&&typeof d==='object')?d:{}; }catch(e){ return {}; }
}
function _saveAccountMeta(email){
  try{
    var em=String(email||'').toLowerCase(); if(!em) return;
    var meta={nickname:String(STORE.nickname||'').trim().slice(0,24),verified:STORE.verified===true,selfieVerified:STORE.selfieVerified===true,profileUpdatedAt:Number(STORE.profileUpdatedAt)||0};
    localStorage.setItem(_accountMetaKey(em),JSON.stringify(meta));
  }catch(e){}
}

// Legacy session-helper variables retained for compatibility; multi-device login is allowed.
var _qxDeviceSessionId = '';
var _qxDeviceSessionEmail = '';
var _qxDeviceSessionRef = null;
var _qxDeviceSessionListener = null;
var _qxDeviceSessionSigningOut = false;
function _qxMakeSessionId(){
  try{ if(window.crypto && typeof window.crypto.randomUUID==='function') return window.crypto.randomUUID(); }catch(_e){}
  return 'sess_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2)+'_'+Math.random().toString(36).slice(2);
}
function _qxDetachDeviceSessionListener(){
  try{ if(_qxDeviceSessionRef && _qxDeviceSessionListener) _qxDeviceSessionRef.off('value',_qxDeviceSessionListener); }catch(_e){}
  _qxDeviceSessionRef=null; _qxDeviceSessionListener=null;
}
// Multi-device login is allowed. Do not create or monitor a single-active-device
// Firebase session token, because that would sign out other browsers/phones.
async function _qxReleaseDeviceSession(){
  _qxDetachDeviceSessionListener();
  _qxDeviceSessionId=''; _qxDeviceSessionEmail='';
  return true;
}
async function _qxActivateDeviceSession(email){
  // Intentionally disabled: the same account may stay logged in on many devices.
  return true;
}

function afterLogin(email){
  // Multiple browsers and phones may remain logged in to the same account.
  // Clear the previous in-memory account before loading the destination user's
  // own data, preventing a newly-created/other account from inheriting values.
  var _previousEmail=String(STORE.currentUserEmail||STORE.loggedIn||'').toLowerCase();
  var _destinationEmail=String(email||'').toLowerCase();
  // Start every login with clean in-memory account data. The destination
  // account's own local/Firebase records are applied immediately afterward.
  S.bals.live=0; S.bals.demo=10000;
  S.transactions=[]; S.closedTrades=[]; S.openTrades=[];
  S.wins=0; S.losses=0; S.hadDeposit=false; S.withdrawLimit=0;
  S.dailyAnalytics=_newDailyAnalytics();
  STORE.liveBal=0; STORE.demoBal=10000; STORE.hadDeposit=false;
  STORE.withdrawLimit=0; STORE.pendingTradeBalance=false;
  if(S&&S.adm) S.adm.email=email;
  STORE.loggedIn=email; STORE.currentUserEmail=email;
  // Every login starts in Dollar mode with this account's own saved amount.
  investMode='amount';
  _loadAccountInvestmentAmount(email);
  try{localStorage.setItem('qx_auth_state_v1','logged_in');}catch(_eAuthState){}
  // Reset account-scoped identity state first. Never carry verification/profile
  // data from the previously logged-in account into a newly logged-in account.
  STORE.verified=false;
  STORE.selfieVerified=false;
  STORE.selfieAvatar='';
  STORE.profileAvatar='';
  STORE.profileFname='';
  STORE.profileLname='';
  STORE.profileCountry='Bangladesh';
  STORE.profileDob='';
  STORE.profileAddress='';
  STORE.nickname='';
  // Restore the last known account metadata immediately. Firebase below will
  // replace it with the authoritative cross-device value when available.
  try{
    var _meta=_loadAccountMeta(email);
    if(_meta.nickname!==undefined && String(_meta.nickname||'').trim()) STORE.nickname=String(_meta.nickname||'').trim().slice(0,24);
    if(_meta.verified===true) STORE.verified=true;
    if(_meta.selfieVerified===true) STORE.selfieVerified=true;
    if(_meta.profileUpdatedAt!==undefined) STORE.profileUpdatedAt=Number(_meta.profileUpdatedAt)||0;
  }catch(_metaErr){}
  try{
    var _localUsers=getUsers();
    var _localMe=_localUsers.find(function(u){return String(u.email||'').toLowerCase()===String(email||'').toLowerCase();});
    if(_localMe && _localMe.nickname!==undefined) STORE.nickname=String(_localMe.nickname||'').trim().slice(0,24);
  }catch(e){}
  // Restore the exact account selected before refresh, before any login/bootstrap work.
  try{
    var _savedAcc=localStorage.getItem('qx_selected_account_'+String(email).toLowerCase().replace(/[^a-z0-9]/gi,'_'));
    if(_savedAcc==='demo'||_savedAcc==='live'){ S.acc=_savedAcc; S.isDemo=(_savedAcc==='demo'); STORE.selectedAcc=_savedAcc; }
    else if(STORE.selectedAcc==='demo'||STORE.selectedAcc==='live'){
      S.acc=STORE.selectedAcc; S.isDemo=(S.acc==='demo');
      localStorage.setItem('qx_selected_account_'+String(email).toLowerCase().replace(/[^a-z0-9]/gi,'_'),S.acc);
    }
  }catch(e){}
  try{ localStorage.setItem('qx_logged_in', JSON.stringify({email:email,ts:Date.now()})); localStorage.setItem('qx_auth_state_v1','logged_in'); }catch(e){}
  try{ if(window._qxReloadBackgroundForUser) window._qxReloadBackgroundForUser(); if(window._qxReloadGridOpacityForUser) window._qxReloadGridOpacityForUser(); if(window._qxReloadGraphColorsForUser) window._qxReloadGraphColorsForUser(); if(window._qxReloadThemeForUser) window._qxReloadThemeForUser(); }catch(_eUserPrefs){}
  saveStore(STORE);
  document.getElementById('auth-page').classList.remove('active');
  document.body.classList.remove('auth-login-visible');
  setLoginFooterVisible(false);
  var splashEl=document.getElementById('splash');
  splashEl.classList.add('active');
  var _loginFinished=false;
  function finishLogin(){
    if(_loginFinished) return;
    _loginFinished=true;
    ['sw-email','acct-email-disp','acct-email-fi'].forEach(function(id){ var el=document.getElementById(id); if(el) el.textContent=email; });
    STORE.liveBal=S.bals.live; STORE.demoBal=S.bals.demo;
    STORE.hadDeposit=S.hadDeposit;
    try{ _ensureCurrenciesMarketForLogin(); }catch(e){}
    saveStore(STORE);

    // Registration/login must transition away from the auth screen immediately.
    // Do not leave the Registration UI sitting above the trading panel until the
    // user taps another control. Firebase synchronization continues in the
    // background and is not allowed to control this UI transition.
    try{
      document.documentElement.classList.remove('registration-scroll','login-fixed');
      document.body.classList.remove('registration-scroll','login-fixed');
      var authPage=document.getElementById('auth-page');
      var mainPage=document.getElementById('main');
      /* Keep the original .page flex layout intact. Only switch the active
         page class here; forcing display:block breaks the chart's layout. */
      if(authPage){ authPage.classList.remove('active'); }
      if(splashEl){ splashEl.classList.remove('active'); }
      if(mainPage){ mainPage.classList.add('active'); }
      window.scrollTo(0,0);
    }catch(_transitionErr){ console.warn('[afterLogin] immediate UI transition:',_transitionErr); }

    // A short watchdog makes the transition resilient if another startup
    // callback tries to repaint the auth page during Firebase initialization.
    [0,50,150,400].forEach(function(delay){
      setTimeout(function(){
        try{
          var a=document.getElementById('auth-page'), m=document.getElementById('main'), sp=document.getElementById('splash');
          if(a) { a.classList.remove('active'); }
          if(sp) { sp.classList.remove('active'); }
          if(m) { m.classList.add('active'); }
        }catch(_watchdogErr){}
      },delay);
    });

    setTimeout(function(){ try{ initApp(); }catch(e){ console.error('[afterLogin] initApp error:', e); } try{ _restoreUserOpenPage(); }catch(e){} try{ refreshMyReferralCode(); }catch(_eRefCode){} try{ _startUserSyncPolling(email); }catch(_ePoll){} }, 30);
  }
  function applyLocalUser(){
    var users=getUsers();
    var targetEmail=normalizeLoginEmail(email);
    for(var i=0;i<users.length;i++){
      if(normalizeLoginEmail(users[i].email)===targetEmail){
        S.bals.live=_getSavedLiveBalance(email, (users[i].liveBal !== undefined && users[i].liveBal !== null)?parseFloat(users[i].liveBal):0);
        var _localDemo=_getSavedDemoBalance(email, NaN);
        if(Number.isFinite(_localDemo)) S.bals.demo=_localDemo;
        else if(users[i].demoBal !== undefined && users[i].demoBal !== null && Number.isFinite(parseFloat(users[i].demoBal))) S.bals.demo=parseFloat(users[i].demoBal);
        else S.bals.demo=10000;
        if(users[i].userId && users[i].userId.startsWith('QX')){ S.adm.userId=users[i].userId; STORE.userId=users[i].userId; }
        if(users[i].nickname!==undefined) STORE.nickname=String(users[i].nickname||'').trim().slice(0,24);
        if(users[i].profileFname!==undefined) STORE.profileFname=String(users[i].profileFname||'');
        if(users[i].profileLname!==undefined) STORE.profileLname=String(users[i].profileLname||'');
        if(users[i].profileCountry!==undefined) STORE.profileCountry=String(users[i].profileCountry||'Bangladesh');
        if(users[i].profileDob!==undefined) STORE.profileDob=String(users[i].profileDob||'');
        if(users[i].profileAddress!==undefined) STORE.profileAddress=String(users[i].profileAddress||'');
        if(users[i].profileUpdatedAt!==undefined) STORE.profileUpdatedAt=Number(users[i].profileUpdatedAt)||0;
        STORE.verified = users[i].verified===true || users[i].verified==='true';
        STORE.selfieVerified = users[i].selfieVerified===true || users[i].selfieVerified==='true';
        if(users[i].selfieVerified===true || users[i].selfieVerified==='true') STORE.selfieVerified=true;
        break;
      }
    }
    try{
      var _norm=normalizeLoginEmail(email);
      var _gTxs=_loadGlobalLocalTx().filter(function(t){ return normalizeLoginEmail(t.user_email||t.userEmail||t.email||'')===_norm; });
      var _pCache=_loadPaymentHistoryCache(email);
      var _mergedLocal=_mergePaymentTransactions(_pCache,_gTxs);
      if(_mergedLocal.length){
        S.transactions=_mergedLocal;
        if(_mergedLocal.some(function(t){ return String(t.type||'').toLowerCase()==='deposit' && ['approved','confirmed','success'].indexOf(String(t.status||'').toLowerCase())>=0; })) S.hadDeposit=true;
      }
    }catch(_eLocalTx){}
  }
  // Start local account login immediately; backend & Firebase sync continue smoothly.
  (async function(){
    applyLocalUser();
    try{ updateBal(); }catch(e){}
    try{
      var _instantOpen=_loadOpenTradesDurable();
      if(_instantOpen && _instantOpen.length){
        var _instantById={};
        (S.openTrades||[]).forEach(function(t){ if(t&&t.status==='open'&&t.id) _instantById[String(t.id)]=t; });
        _instantOpen.forEach(function(t){ if(t&&t.status==='open'&&t.id&&!_isCancelledTrade(t.id)&&!_isClosedTradeId(t.id)) _instantById[String(t.id)]=t; });
        S.openTrades=Object.keys(_instantById).map(function(k){return _instantById[k];});
        STORE.pendingTradeBalance=S.openTrades.length>0;
        restoreTradeBalanceSnapshot();
        _restoreOpenTradeMarkers();
        updateBal();
        updateActiveTradesWidget();
      }
    }catch(_eInstantOpen){ console.warn('[Login] instant open-trade restore:',_eInstantOpen); }
    try{
      await Promise.race([
        _syncUserFromServer(email),
        new Promise(function(resolve){ setTimeout(function(){ resolve(false); }, 1800); })
      ]);
      if(STORE._authoritativeBalancesLoaded!==true){
        var _balanceStartupTask=(async function(){
          var _ready=await _probeFirebaseRtdb(1500);
          if(!_ready || !fbDb) return false;
          try{ await _replayPendingBalanceOps(email); }catch(_eReplayQuick){}
          var _quickSnap=await _fbWithTimeout(fbDb.ref('qx_user_balances/'+uKey(email)).get(), 1800);
          if(_quickSnap && _quickSnap.exists()){
            var _quickBal=_quickSnap.val()||{};
            var _quickLive=Number(_quickBal.liveBal), _quickDemo=Number(_quickBal.demoBal);
            if(Number.isFinite(_quickLive)){ S.bals.live=_quickLive; STORE.liveBal=_quickLive; STORE.liveBalUpdatedAt=Number(_quickBal.liveBalUpdatedAt)||Number(_quickBal.balanceUpdatedAt)||0; _persistLiveBalance(email,_quickLive,STORE.liveBalUpdatedAt); }
            if(Number.isFinite(_quickDemo)){ S.bals.demo=_quickDemo; STORE.demoBal=_quickDemo; STORE.demoBalUpdatedAt=Number(_quickBal.demoBalUpdatedAt)||Number(_quickBal.balanceUpdatedAt)||0; _persistDemoBalance(email,_quickDemo,STORE.demoBalUpdatedAt); }
            STORE.balanceUpdatedAt=Math.max(Number(STORE.balanceUpdatedAt)||0,Number(_quickBal.balanceUpdatedAt)||0,Number(_quickBal.liveBalUpdatedAt)||0,Number(_quickBal.demoBalUpdatedAt)||0);
            STORE._authoritativeBalancesLoaded=true;
            updateBal(); updateWithdrawalSection(); saveStore(STORE);
            return true;
          }
          return false;
        })();
        await Promise.race([_balanceStartupTask,new Promise(function(resolve){setTimeout(function(){resolve(false);},1800);})]);
      }
      if(STORE._authoritativeBalancesLoaded!==true){
        var _localGuard=_getBalanceGuard(email);
        if(_localGuard){ S.bals.live=Number(_localGuard.live); S.bals.demo=Number(_localGuard.demo); STORE.liveBal=S.bals.live; STORE.demoBal=S.bals.demo; }
        STORE._authoritativeBalancesLoaded=true;
        updateBal();
      }
    }catch(_eAuthoritativeLoginBalance){
      STORE._authoritativeBalancesLoaded=true;
      try{updateBal();}catch(_eBalFallback){}
    }
    finishLogin();
    if(fbDb && _fbRtdbAlive === true){
      sbLoadUser(email).then(async function(remote){
    if(remote){
      // Complete any balance operation interrupted by a refresh before rendering
      // the account. Firebase operation keys make this replay idempotent.
      try{ await _replayPendingBalanceOps(email); }catch(_eReplayLogin2){}
      try{
        var _freshBalSnap=await _fbWithTimeout(fbDb.ref('qx_user_balances/'+uKey(email)).get(), 3500);
        if(_freshBalSnap.exists()){
          var _freshBal=_freshBalSnap.val()||{};
          remote.liveBal=Number(_freshBal.liveBal);
          remote.demoBal=Number(_freshBal.demoBal);
          remote.liveBalUpdatedAt=Number(_freshBal.liveBalUpdatedAt)||Number(_freshBal.balanceUpdatedAt)||0;
          remote.demoBalUpdatedAt=Number(_freshBal.demoBalUpdatedAt)||0;
          remote.balanceUpdatedAt=Number(_freshBal.balanceUpdatedAt)||0;
          remote._authoritativeBalanceTs=Math.max(Number(remote.liveBalUpdatedAt)||0,Number(remote.demoBalUpdatedAt)||0,Number(remote.balanceUpdatedAt)||0);
        }
      }catch(_eFreshBal){}
      // The dedicated open-trade ledger is the refresh-safe source for trades
      // that are still running; the compact account payload may lag a refresh.
      var _remoteOpenTrades=[];
      try{ _remoteOpenTrades=await _loadRemoteOpenTrades(email); }catch(_eOpenLedger){ _remoteOpenTrades=[]; }
      var _hasPendingLocalTrades = (S.openTrades||[]).some(function(t){ return t && t.status==='open'; }) || STORE.pendingTradeBalance===true;
      try{ var _snapPending=JSON.parse(localStorage.getItem('qx_trade_balance_'+String(email).toLowerCase().replace(/[^a-z0-9]/gi,'_'))||'null'); if(_snapPending && Array.isArray(_snapPending.trades) && _snapPending.trades.some(function(t){return t&&t.status==='open'&&Number(t.endTime||0)>Math.floor(Date.now()/1000)&&!_isCancelledTrade(t.id);})) _hasPendingLocalTrades=true; }catch(_eSnapPending){}
      var _localBalSnap=null;
      try{
        var _bsKey='qx_trade_balance_'+String(email).toLowerCase().replace(/[^a-z0-9]/gi,'_');
        _localBalSnap=JSON.parse(localStorage.getItem(_bsKey)||'null');
      }catch(_eBalSnap){}
      // Replay any balance mutation that was interrupted by a refresh. Each
      // operation key is idempotent, so this can never double-apply a trade.
      try{
        var _replayedBalance=await _replayPendingBalanceOps(email);
        if(_replayedBalance){
          remote.liveBal=Number(_replayedBalance.liveBal);
          remote.demoBal=Number(_replayedBalance.demoBal);
          remote.liveBalUpdatedAt=Number(_replayedBalance.liveBalUpdatedAt)||Number(_replayedBalance.balanceUpdatedAt)||0;
          remote.demoBalUpdatedAt=Number(_replayedBalance.demoBalUpdatedAt)||0;
          remote.balanceUpdatedAt=Number(_replayedBalance.balanceUpdatedAt)||0;
          remote._authoritativeBalanceTs=Math.max(Number(remote.liveBalUpdatedAt)||0,Number(remote.balanceUpdatedAt)||0);
        }
      }catch(_eReplayLogin){ console.warn('[Login] pending balance replay:',_eReplayLogin&&_eReplayLogin.message||_eReplayLogin); }

      var _remoteBalUpdatedAt=Math.max(Number(remote.liveBalUpdatedAt)||0,Number(remote.demoBalUpdatedAt)||0,Number(remote.balanceUpdatedAt)||0);
      STORE._authoritativeBalanceTs=Math.max(Number(remote._authoritativeBalanceTs)||0,_remoteBalUpdatedAt);
      if(remote._hasAuthoritativeBalances===true || STORE._authoritativeBalanceTs>0) STORE._authoritativeBalancesLoaded=true;

      // If an Entry is still running, prefer the newest local balance snapshot
      // when Firebase is one write behind. This prevents the just-deducted stake
      // from briefly reappearing after refresh; settlement/Firebase remains the
      // source of the final balance once the trade closes.
      var _entryOpsBusyLogin=(Number(window.__qxEntryBalanceOpsInFlight)||0)>0 || (Number(window.__qxBalanceMutationsInFlight)||0)>0;
      var _preferLocalPendingBalance=!!(_hasPendingLocalTrades && _localBalSnap &&
        Number.isFinite(Number(_localBalSnap.live)) && Number.isFinite(Number(_localBalSnap.demo)) &&
        Number(_localBalSnap.ts||0)>=_remoteBalUpdatedAt);
      if(_preferLocalPendingBalance){
        S.bals.live=Number(_localBalSnap.live); S.bals.demo=Number(_localBalSnap.demo);
        STORE.liveBal=S.bals.live; STORE.demoBal=S.bals.demo;
        _persistLiveBalance(email,S.bals.live,Number(_localBalSnap.ts)||Date.now());
        _persistDemoBalance(email,S.bals.demo,Number(_localBalSnap.ts)||Date.now());
      }else if(!_entryOpsBusyLogin && remote.liveBal !== undefined && Number.isFinite(Number(remote.liveBal))){
        S.bals.live=Number(remote.liveBal);
        STORE.liveBal=S.bals.live;
        STORE.liveBalUpdatedAt=Number(remote.liveBalUpdatedAt)||_remoteBalUpdatedAt||0;
        _persistLiveBalance(email,S.bals.live,STORE.liveBalUpdatedAt);
      }
      if(!_preferLocalPendingBalance && !_entryOpsBusyLogin && remote.demoBal !== undefined && Number.isFinite(Number(remote.demoBal))){
        S.bals.demo=Number(remote.demoBal);
        STORE.demoBal=S.bals.demo;
        STORE.demoBalUpdatedAt=Number(remote.demoBalUpdatedAt)||_remoteBalUpdatedAt||0;
        _persistDemoBalance(email,S.bals.demo,STORE.demoBalUpdatedAt||Date.now());
      }
      STORE.balanceUpdatedAt=Math.max(Number(STORE.balanceUpdatedAt)||0,_remoteBalUpdatedAt);
      STORE.pendingTradeBalance=false;

      // Always merge the synchronous local open-trade snapshot. The Firebase
      // payload can legitimately be one write behind during a hard refresh.
      var durableOpen = _loadOpenTradesDurable();
      var mergedOpen = (Array.isArray(remote.openTrades)?remote.openTrades:[]).concat(_remoteOpenTrades||[],durableOpen||[]);
      var seenOpen = {};
      S.openTrades = mergedOpen.filter(function(t){
        if(!t || t.status!=='open' || !t.id || _isCancelledTrade(t.id) || seenOpen[t.id]) return false;
        seenOpen[t.id]=true; return true;
      });
      if(S.openTrades.length) STORE.pendingTradeBalance=true;
      try{ restoreTradeBalanceSnapshot(); }catch(_eRestoreOpen){}
      if(remote.userId) { S.adm.userId = remote.userId; STORE.userId = remote.userId; }
      // Account-level verification is permanent once Firebase says it is true.
      // Never let an older compact payload or local refresh state downgrade it.
      if(remote.verified === true || remote.verified === 'true'){
        STORE.verified = true;
        STORE.selfieVerified = STORE.selfieVerified || remote.selfieVerified === true || remote.selfieVerified === 'true';
        try{ setTimeout(applyVerifiedUI, 80); }catch(_eVerifyUI){}
      }
      // Nickname is account-level data: restore the Firebase value BEFORE the
      // local store is saved, so refresh/new-device login can never overwrite
      // a saved nickname with an empty/default value.
      if(remote.nickname !== undefined){
        STORE.nickname = String(remote.nickname||'').trim().slice(0,24);
        try{
          var _nickUsers=getUsers();
          for(var _ni=0;_ni<_nickUsers.length;_ni++){
            if(String(_nickUsers[_ni].email||'').toLowerCase()===String(email).toLowerCase()){
              _nickUsers[_ni].nickname=STORE.nickname;
              break;
            }
          }
          saveUsers(_nickUsers);
        }catch(_nickLocalErr){}
      }
      if(remote.hadDeposit) S.hadDeposit = true;
      if(remote.transactions) S.transactions = remote.transactions;
      try{
        var _he2=STORE.currentUserEmail||STORE.loggedIn||email;
        var _hk2='dolby_closed_history_'+String(_he2).toLowerCase().replace(/[^a-z0-9]/gi,'_');
        var _hr2=JSON.parse(localStorage.getItem(_hk2)||'[]');
        if(Array.isArray(_hr2) && _hr2.length) S.closedTrades=_mergeClosedTradeHistory(S.closedTrades,_hr2);
      }catch(_e2){}
      if(Array.isArray(remote.closedTrades)) {
        S.closedTrades = _mergeClosedTradeHistory(S.closedTrades, remote.closedTrades);
        _pruneClosedTradeHistory();
        try{ saveS(); }catch(e){}
        try{ renderClosedTradesWidget(); }catch(e){}
      }
      if(remote.wins) S.wins = parseInt(remote.wins)||0;
      if(remote.losses) S.losses = parseInt(remote.losses)||0;
      if(remote.verified===true || remote.verified==='true'){ STORE.verified=true; if(remote.selfieVerified===true || remote.selfieVerified==='true') STORE.selfieVerified=true; }
      _saveAccountMeta(email);
      if(remote.profileFname) STORE.profileFname = remote.profileFname;
      if(remote.profileLname) STORE.profileLname = remote.profileLname;
      if(remote.profileCountry) STORE.profileCountry = remote.profileCountry;
      if(remote.profileDob) STORE.profileDob = remote.profileDob;
      if(remote.profileAddress) STORE.profileAddress = remote.profileAddress;
      try{ if(STORE.verified) applyVerifiedUI(); else applyProfileFieldLocks(); }catch(_eProfileLock){}
      attachUserListener(email);
      // Load the durable last-12-hour trade history without replacing local history.
      try{ ensureTradesLoaded(); }catch(e){ console.warn('[Login] trade history load:', e.message); }
      console.log('[Login] Firebase data loaded');
        }
        // The Firebase snapshot (or a demonstrably newer local snapshot) is
        // already applied above. Do not blindly restore an older local balance here.
        try{
          STORE.liveBal=S.bals.live; STORE.demoBal=S.bals.demo;
          saveStore(STORE); updateBal();
          try{ _pruneClosedTradeHistory(); renderClosedTradesWidget(); }catch(e){}
        }catch(e){}
        finishLogin();
      }).catch(function(e){
        console.warn('[Login] Firebase error:', e.message);
        // If Firebase cannot return account data, finish with the locally
        // restored snapshot instead of leaving the app on the loading screen.
        try{
          if(_hasPendingLocalTrades){ restoreTradeBalanceSnapshot(); }
          STORE._authoritativeBalancesLoaded=true;
          STORE.liveBal=S.bals.live; STORE.demoBal=S.bals.demo;
          saveStore(STORE); updateBal();
        }catch(_e){}
        finishLogin();
      });
      // Wait for the account snapshot before revealing the panel. This prevents
      // a second device from briefly booting with its local $10,000/default state.
      // The open-trade ledger is loaded as part of sbLoadUser().
      return;
    } else {
      try{ STORE._authoritativeBalancesLoaded=true; STORE.liveBal=S.bals.live; STORE.demoBal=S.bals.demo; saveStore(STORE); updateBal(); }catch(e){}
      finishLogin();
    }
  })();
}

function setAuthStatus(errEl, message, color){
  if(!errEl) return;
  if(errEl.__authErrorTimer){ clearTimeout(errEl.__authErrorTimer); errEl.__authErrorTimer=null; }
  errEl.style.color=color || '#64748b';
  errEl.textContent=message || '';
}

function showAuthErrorTemporarily(errEl, message){
  if(!errEl) return;
  if(errEl.__authErrorTimer){ clearTimeout(errEl.__authErrorTimer); errEl.__authErrorTimer=null; }
  errEl.style.color='#f6465d';
  errEl.textContent=message;
  errEl.__authErrorTimer=setTimeout(function(){
    if(errEl.textContent===message) errEl.textContent='';
    errEl.__authErrorTimer=null;
  },3500);
}

function isValidAuthEmail(email){
  var v=String(email||'').trim();
  return /^[a-z0-9.!#$%&'*+\/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i.test(v) && v.indexOf('..')<0;
}

function tryLocalLogin(){
  var email=normalizeLoginEmail(document.getElementById('login-email').value||'');
  var pass=document.getElementById('login-pass').value||'';
  var errEl=document.getElementById('login-err');
  var users=getUsers(), user=null;
  for(var i=0;i<users.length;i++){
    if(normalizeLoginEmail(users[i].email)===email){ user=users[i]; break; }
  }
  if(!user){ showAuthErrorTemporarily(errEl,'Account not registered. Please sign up first.'); return false; }
  if(user.removed===true || user.status==='removed'){
    _activateDeviceRemovalLock(email, user);
    return false;
  }
  if(user.passHash!==hashPass(pass)){ showAuthErrorTemporarily(errEl,'Incorrect password.'); return false; }
  if(errEl.__authErrorTimer){ clearTimeout(errEl.__authErrorTimer); errEl.__authErrorTimer=null; }
  errEl.textContent='';
  STORE.currentUserEmail=email;
  if(user.blocked===true || user.banned===true || user.status==='blocked' || user.status==='banned') STORE.blocked=true;
  else STORE.blocked=false;
  afterLogin(email);
  return true;
}

function showLoginEmailError(message){
  var emailEl=document.getElementById('login-email');
  var emailErrEl=document.getElementById('login-email-err');
  var group=emailEl && emailEl.parentElement;
  if(!emailErrEl || !emailEl) return;
  emailErrEl.style.display='block';
  emailErrEl.style.color='#f6465d';
  emailErrEl.textContent=message;
  emailEl.style.setProperty('border-color','#f6465d','important');
  emailEl.style.setProperty('box-shadow','0 0 0 1px #f6465d','important');
  var label=group && group.querySelector('label');
  if(label) label.style.setProperty('color','#f6465d','important');
  setTimeout(function(){
    if(emailErrEl.textContent===message) emailErrEl.textContent='';
    emailErrEl.style.display='none';
    emailEl.style.removeProperty('border-color');
    emailEl.style.removeProperty('box-shadow');
    if(label) label.style.removeProperty('color');
  },3500);
}

async function doLogin(){
  if(_loginBusy) return;
  if(_isDeviceLockedLocally()){
    _showDeviceLockScreen(_getDeviceLockInfo());
    return;
  }
  var rawEmailInput=String((document.getElementById('login-email')||{}).value||'').trim();
  var pass=document.getElementById('login-pass').value||'';
  var errEl=document.getElementById('login-err');
  var loginEmailErr=document.getElementById('login-email-err');
  if(loginEmailErr){loginEmailErr.textContent='';loginEmailErr.style.display='none';}
  setAuthStatus(errEl, '');

  // Support Admin login both by recognized identifier or non-email username via server
  if(_isAdminLoginIdentifier(rawEmailInput) || (_isLocalAdminCredentials(rawEmailInput, pass, false))){
    var admRes=await _qxApi('/api/admin/login','POST',{username:rawEmailInput,password:pass},false);
    var admUnreachable=!admRes.isJson || admRes.status===0 || admRes.status===404 || admRes.status===405 || admRes.status>=500;
    if((admRes.ok && admRes.data && admRes.data.ok) || (admUnreachable && _isLocalAdminCredentials(rawEmailInput, pass, false))){
      if(admRes.data && admRes.data.token) _setQxAdminToken(admRes.data.token);
      document.getElementById('login-email').value='';
      document.getElementById('login-pass').value='';
      openAdm();
      return;
    }
    showAuthErrorTemporarily(errEl,(admRes.data&&admRes.data.error)||'Incorrect admin password.');
    return;
  }

  var email=normalizeLoginEmail(rawEmailInput);
  if(!email){ showAuthErrorTemporarily(errEl,'Enter your email.'); return; }
  if(!isValidAuthEmail(email)){
    showAuthErrorTemporarily(errEl,'Invalid email address.');
    return;
  }
  if(!pass||pass.length<6){ showAuthErrorTemporarily(errEl,'Password must be at least 6 characters.'); return; }

  var loginBtn=document.querySelector('#login-form .video-primary');
  _loginBusy=true;
  if(loginBtn) loginBtn.disabled=true;
  try{
    setAuthStatus(errEl, 'Checking account...', '#94a3b8');
    var srvRes=await _qxApi('/api/auth/login','POST',{
      email:email,
      password:pass,
      passHash:hashPass(pass),
      deviceId:_getDeviceId()
    },false);
    if(srvRes.ok && srvRes.data && srvRes.data.ok){
      setAuthStatus(errEl, '');
      _setQxUserToken(srvRes.data.token||'');
      var loginLive=Number(srvRes.data.liveBal)||0;
      var loginDemo=Number.isFinite(Number(srvRes.data.demoBal))?Number(srvRes.data.demoBal):10000;
      var loginLiveTs=Math.max(Number(srvRes.data.liveBalUpdatedAt)||0, Number(srvRes.data.balanceUpdatedAt)||0) || Date.now();
      var loginAdminTs=Number(srvRes.data.adminCreditedAt)||0;
      try{
        var users=getUsers().filter(function(u){ return normalizeLoginEmail(u.email)!==email; });
        users.push({
          email:email,
          passHash:hashPass(pass),
          userId:srvRes.data.userId||uniqueUserId(),
          liveBal:loginLive,
          demoBal:loginDemo,
          referralCode:srvRes.data.referralCode||'',
          status:srvRes.data.blocked?'banned':'active',
          active:!srvRes.data.blocked,
          banned:!!srvRes.data.blocked,
          blocked:!!srvRes.data.blocked,
          createdAt:Date.now()
        });
        saveUsers(users);
        _saveLocalUserBalance(email, loginLive, loginDemo, loginLiveTs);
        _persistLiveBalance(email, loginLive, loginLiveTs);
        _persistDemoBalance(email, loginDemo, Number(srvRes.data.demoBalUpdatedAt)||loginLiveTs);
        if(loginAdminTs>0) _markAdminLocalLiveBalance(email, loginLive, loginAdminTs, loginLive>0);
      }catch(_eMirrorSrv){}
      STORE.liveBal=loginLive; STORE.demoBal=loginDemo;
      STORE.liveBalUpdatedAt=loginLiveTs;
      if(loginAdminTs>0) STORE.adminBalUpdatedAt=loginAdminTs;
      STORE.currentUserEmail=email;
      STORE.blocked=(srvRes.data.blocked===true);
      afterLogin(email);
      return;
    }
    if(srvRes.status===403 && srvRes.data && srvRes.data.removed===true){
      _activateDeviceRemovalLock(email, srvRes.data);
      return;
    }
    if(srvRes.status===404){
      // Migrate pre-existing local account seamlessly onto the server DB if password matches
      var localMatch=(getUsers()||[]).find(function(u){ return normalizeLoginEmail(u.email)===email; });
      if(localMatch){
        if(localMatch.removed===true || localMatch.status==='removed'){
          _activateDeviceRemovalLock(email, localMatch);
          return;
        }
        if(localMatch.passHash===hashPass(pass)){
          var migRes=await _qxApi('/api/auth/register','POST',{
            email:email,
            password:pass,
            passHash:hashPass(pass),
            country:localMatch.country||localMatch.countryCode||'BD',
            deviceId:_getDeviceId(),
            localSeed:{
              userId:localMatch.userId||'',
              liveBal:_getSavedLiveBalance(email, Number(localMatch.liveBal)||0),
              demoBal:_getSavedDemoBalance(email, Number.isFinite(Number(localMatch.demoBal))?Number(localMatch.demoBal):10000)
            }
          },false);
          if(migRes.ok && migRes.data && migRes.data.ok){
            _setQxUserToken(migRes.data.token||'');
            setAuthStatus(errEl, '');
            STORE.currentUserEmail=email;
            STORE.blocked=!!(localMatch.blocked||localMatch.banned);
            afterLogin(email);
            return;
          }
          tryLocalLogin();
          return;
        }
        showAuthErrorTemporarily(errEl,'Incorrect password.');
        return;
      }
      // Otherwise check Firebase if reachable, or report not registered
      var ready=await _probeFirebaseRtdb(2500);
      if(ready && fbDb){
        var res=await fbLoginUser(email, hashPass(pass));
        if(res.ok){
          setAuthStatus(errEl, '');
          STORE.currentUserEmail=email;
          STORE.blocked=(res.blocked===true);
          afterLogin(email);
          return;
        }
        if(!res.local){
          showAuthErrorTemporarily(errEl,res.error||'Account not registered.');
          return;
        }
      }
      showAuthErrorTemporarily(errEl,'Account not registered. Please sign up first.');
      return;
    }
    if(srvRes.isJson && srvRes.status>=400 && srvRes.status<500 && srvRes.data && typeof srvRes.data.error==='string' && srvRes.data.error.trim()){
      var errTxt=String(srvRes.data.error||'');
      if(errTxt.toLowerCase().indexOf('currently in deleted')>=0){
        setAuthStatus(errEl, '');
        showLoginEmailError(errTxt);
      }else{
        showAuthErrorTemporarily(errEl,errTxt||'Incorrect password.');
      }
      return;
    }

    var readyFallback=await _probeFirebaseRtdb(2500);
    if(readyFallback && fbDb){
      var fbRes=await fbLoginUser(email, hashPass(pass));
      if(fbRes.ok){
        setAuthStatus(errEl, '');
        try{
          var u2=getUsers().filter(function(u){ return normalizeLoginEmail(u.email)!==email; });
          u2.push({email:email, passHash:hashPass(pass), liveBal:0, demoBal:10000, status:fbRes.blocked?'blocked':'active', active:!fbRes.blocked, blocked:!!fbRes.blocked, createdAt:Date.now()});
          saveUsers(u2);
        }catch(_eMirror2){}
        STORE.currentUserEmail=email;
        STORE.blocked=(fbRes.blocked===true);
        afterLogin(email);
        return;
      }
      if(!fbRes.local){
        showAuthErrorTemporarily(errEl,fbRes.error||'Login verification failed. Please try again.');
        return;
      }
    }
    tryLocalLogin();
  }catch(e){
    console.warn('[Login] error:',e);
    tryLocalLogin();
  }finally{
    _loginBusy=false;
    if(loginBtn) loginBtn.disabled=false;
  }
}

function showDuplicateRegistrationError(emailErrEl, regEmailGroup, regEmailEl, customMessage){
  var message=customMessage || 'Email already registered. Please log in.';
  if(emailErrEl){
    emailErrEl.style.color='#f6465d';
    emailErrEl.textContent=message;
  }
  if(regEmailGroup) regEmailGroup.classList.add('has-email-error');
  if(regEmailEl){
    regEmailEl.style.setProperty('border-color','#f6465d','important');
    regEmailEl.style.setProperty('box-shadow','0 0 0 1px #f6465d','important');
    var label=regEmailEl.parentElement && regEmailEl.parentElement.querySelector('label');
    if(label) label.style.setProperty('color','#f6465d','important');
  }
  // Automatically clear the duplicate-email message and its temporary styling after 3 seconds.
  setTimeout(function(){
    if(emailErrEl && emailErrEl.textContent===message) emailErrEl.textContent='';
    if(regEmailGroup) regEmailGroup.classList.remove('has-email-error');
    if(regEmailEl){
      regEmailEl.style.removeProperty('border-color');
      regEmailEl.style.removeProperty('box-shadow');
      var label=regEmailEl.parentElement && regEmailEl.parentElement.querySelector('label');
      if(label) label.style.removeProperty('color');
    }
  },3500);
}

// ── FIREBASE REFERRAL SYSTEM ──
var _referralAppliedCode='';
function _referralFeedback(message,ok){
  var el=document.getElementById('reg-referral-feedback');
  if(!el) return;
  el.style.display=message?'block':'none';
  el.style.color=ok?'#0ecb81':'#f6465d';
  el.textContent=message||'';
}
function _cleanReferralCode(v){return String(v||'').trim().toUpperCase().replace(/[^A-Z0-9-]/g,'').slice(0,24);}
async function applyReferralCode(ev){
  if(ev&&ev.preventDefault) ev.preventDefault();
  var input=document.getElementById('reg-promo');
  var code=_cleanReferralCode(input&&input.value);
  _referralAppliedCode='';
  if(!code){_referralFeedback('Enter a referral code first.',false);return;}
  try{
    var curEmail=normalizeLoginEmail((document.getElementById('reg-email')||{}).value||'');
    var srvRef=await _qxApi('/api/referral/apply','POST',{code:code,email:curEmail},false);
    if(srvRef.ok && srvRef.data && srvRef.data.ok){
      _referralAppliedCode=code;
      _referralFeedback('Referral code applied. $8 bonus',true);
      return;
    }
    if(srvRef.isJson && srvRef.status>=400 && srvRef.status<500 && srvRef.data && typeof srvRef.data.error==='string' && srvRef.data.error.trim()){
      _referralFeedback(srvRef.data.error||'Referral code not found.',false);
      return;
    }
    var ready=await _probeFirebaseRtdb(2500);
    if(!ready || !fbDb){
      var localOwner=(getUsers()||[]).find(function(u){ return _cleanReferralCode(u.referralCode||'')===code; });
      if(!localOwner){ _referralFeedback('Referral code not found.',false); return; }
      var curLocal=normalizeLoginEmail((document.getElementById('reg-email')||{}).value||'');
      if(localOwner.email && curLocal && normalizeLoginEmail(localOwner.email)===curLocal){
        _referralFeedback('You cannot use your own referral code.',false);
        return;
      }
      _referralAppliedCode=code;
      _referralFeedback('Referral code applied. $8 bonus',true);
      return;
    }
    var snap=await _fbWithTimeout(fbDb.ref('qx_referral_codes/'+code).get(), 3500);
    if(!snap.exists()) {
      var legacy=await _fbWithTimeout(fbDb.ref('qx_users').orderByChild('referralCode').equalTo(code).limitToFirst(1).get(), 3500);
      if(legacy.exists()){
        var legacyUsers=legacy.val()||{}, legacyKey=Object.keys(legacyUsers)[0], legacyOwner=legacyUsers[legacyKey]||{};
        if(legacyOwner.email){
          var repaired=await _fbWithTimeout(fbDb.ref('qx_referral_codes/'+code).transaction(function(cur){
            if(cur) return cur;
            return {email:normalizeLoginEmail(legacyOwner.email),userKey:legacyKey,createdAt:Date.now()};
          }), 3500);
          snap=repaired&&repaired.snapshot?repaired.snapshot:snap;
        }
      }
    }
    if(!snap.exists()) {_referralFeedback('Referral code not found.',false);return;}
    var owner=snap.val()||{};
    var current=normalizeLoginEmail((document.getElementById('reg-email')||{}).value||'');
    if(owner.email && current && normalizeLoginEmail(owner.email)===current){_referralFeedback('You cannot use your own referral code.',false);return;}
    _referralAppliedCode=code;
    _referralFeedback('Referral code applied. $8 bonus',true);
  }catch(e){
    console.warn('[Referral] apply failed:',e&&e.message||e);
    var msg=String(e&&e.message||'');
    _referralFeedback(/permission_denied|permission denied|insufficient permissions/i.test(msg)?'Firebase database rules blocked this request.':'Referral code not found.',false);
  }
}
function _randomReferralCode(){
  var chars='ABCDEFGHJKLMNPQRSTUVWXYZ23456789', out='QX-';
  for(var i=0;i<8;i++) out+=chars.charAt(Math.floor(Math.random()*chars.length));
  return out;
}
async function _reserveReferralCode(email){
  var key=uKey(email);
  for(var i=0;i<12;i++){
    var code=_randomReferralCode();
    var result=await _fbWithTimeout(fbDb.ref('qx_referral_codes/'+code).transaction(function(cur){
      if(cur) return;
      return {email:normalizeLoginEmail(email),userKey:key,createdAt:Date.now()};
    }), 3500);
    if(result&&result.committed) return code;
  }
  throw new Error('Could not create a unique referral code. Please try again.');
}
async function _ensureMyReferralCode(email){
  email=normalizeLoginEmail(email||'');
  if(!email) return '';
  var localUser=null;
  try{ localUser=(getUsers()||[]).find(function(u){return normalizeLoginEmail(u.email||'')===email;})||null; }catch(_eLocalRef){}
  var alive=false;
  try{ alive=await _probeFirebaseRtdb(3000); }catch(_eReadyReferral){}
  if(!alive || !fbDb){
    var localCode=_cleanReferralCode((localUser&&localUser.referralCode)||STORE.referralCode||'') || _randomReferralCode();
    STORE.referralCode=localCode;
    try{
      if(localUser && !localUser.referralCode){
        var all=getUsers()||[];
        all=all.map(function(u){return normalizeLoginEmail(u.email||'')===email?Object.assign({},u,{referralCode:localCode}):u;});
        saveUsers(all);
      }
    }catch(_eSaveLocalOnlyRef){}
    var disp=document.getElementById('my-referral-code'); if(disp) disp.textContent=localCode;
    return localCode;
  }
  var key=uKey(email), userRef=fbDb.ref('qx_users/'+key), dataRef=fbDb.ref('qx_users_data/'+key);
  var pair=await _fbWithTimeout(Promise.all([userRef.get(),dataRef.get()]), 4000);
  var user=pair[0].val()||{}, payload=((pair[1].val()||{}).payload)||{};
  var code=_cleanReferralCode(user.referralCode||payload.referralCode||(localUser&&localUser.referralCode)||'');
  if(code){
    var mapRef=fbDb.ref('qx_referral_codes/'+code);
    var mapResult=await _fbWithTimeout(mapRef.transaction(function(cur){
      if(cur) return cur;
      return {email:email,userKey:key,createdAt:Date.now()};
    }), 3500);
    var mapVal=mapResult&&mapResult.snapshot&&mapResult.snapshot.val?mapResult.snapshot.val():null;
    if(mapVal&&normalizeLoginEmail(mapVal.email||'')!==email){ code=''; }
  }
  if(!code) code=await _reserveReferralCode(email);
  var updates={};
  updates['qx_users/'+key+'/referralCode']=code;
  updates['qx_users_data/'+key+'/payload/referralCode']=code;
  updates['qx_users_data/'+key+'/referralCode']=code;
  await _fbWithTimeout(fbDb.ref().update(updates), 4000);
  STORE.referralCode=code;
  try{
    if(localUser){ localUser.referralCode=code; var all2=getUsers()||[]; all2=all2.map(function(u){return normalizeLoginEmail(u.email||'')===email?Object.assign({},u,{referralCode:code}):u;}); saveUsers(all2); }
  }catch(_eSaveLocalReferral){}
  var display=document.getElementById('my-referral-code'); if(display) display.textContent=code;
  return code;
}
function refreshMyReferralCode(){
  var email=normalizeLoginEmail(STORE.currentUserEmail||STORE.loggedIn||'');
  if(!email) return;
  var display=document.getElementById('my-referral-code');
  var localUser=null;
  try{ localUser=(getUsers()||[]).find(function(u){return normalizeLoginEmail(u.email||'')===email;})||null; }catch(_eLocalRefDisplay){}
  var knownCode=_cleanReferralCode((localUser&&localUser.referralCode)||STORE.referralCode||'');
  if(knownCode && display) display.textContent=knownCode;
  else if(display) display.textContent='Generating code…';
  _ensureMyReferralCode(email).then(function(code){
    if(code && display) display.textContent=code;
  }).catch(function(e){
    console.warn('[Referral] code load failed:',e&&e.message||e);
    var fallbackCode=knownCode||_randomReferralCode();
    if(display) display.textContent=fallbackCode;
  });
}
async function _qxCopyTextOneClick(text){
  text=String(text||'').trim(); if(!text) return false;
  try{
    if(navigator.clipboard && typeof navigator.clipboard.writeText==='function'){
      try{ await navigator.clipboard.writeText(text); return true; }catch(_clipboardError){}
    }
  }catch(_clipboardAccessError){}
  // Fallback for Android WebViews and browsers where Clipboard API is blocked.
  var area=null;
  try{
    area=document.createElement('textarea'); area.value=text; area.setAttribute('readonly','');
    area.style.position='fixed'; area.style.left='-9999px'; area.style.top='0'; area.style.opacity='0';
    document.body.appendChild(area); area.focus(); area.select(); area.setSelectionRange(0,area.value.length);
    var ok=!!(document.execCommand && document.execCommand('copy'));
    if(ok) return true;
  }catch(_copyFallbackError){}
  finally{ try{ if(area&&area.parentNode) area.parentNode.removeChild(area); }catch(_removeCopyAreaError){} }
  return false;
}
async function copyMyReferralCode(){
  var el=document.getElementById('my-referral-code');
  var code=el?String(el.textContent||'').trim():'';
  if(!/^QX-[A-Z0-9]{8}$/.test(code)){
    var email=normalizeLoginEmail(STORE.currentUserEmail||STORE.loggedIn||'');
    if(email){
      try{ code=await _ensureMyReferralCode(email); if(el&&code) el.textContent=code; }
      catch(e){ console.warn('[Referral] one-click copy could not load code:',e&&e.message||e); }
    }
  }
  if(!/^QX-[A-Z0-9]{8}$/.test(String(code||''))){
    toast('Referral code is still loading. Please tap Copy again.','info');
    refreshMyReferralCode(); return;
  }
  var copied=await _qxCopyTextOneClick(code);
  if(copied) toast('Referral code copied!','up');
  else toast('Copy failed. Please select the code and copy it.','info');
}
async function _creditReferralRewardForFirstDeposit(email,tx){
  if(!fbDb||!email||!tx||String(tx.type||'').toLowerCase()!=='deposit'||!['approved','confirmed','success'].includes(String(tx.status||'').toLowerCase())) return;
  var childKey=uKey(email), userSnap=await fbDb.ref('qx_users/'+childKey).get(), user=userSnap.val()||{};
  var referrer=normalizeLoginEmail(user.referredByEmail||'');
  if(!referrer||referrer===normalizeLoginEmail(email)) return;
  var configuredBonus=5;
  try{
    var settingsSnap=await fbDb.ref('qx_state/main/payload/referralDepositBonus').get();
    if(settingsSnap.exists()) configuredBonus=Math.max(0,Math.min(100000,Number(settingsSnap.val())||0));
  }catch(_refBonusSettingErr){ console.warn('[Referral] could not read Admin referral bonus setting; using existing default.'); }
  var claimRef=fbDb.ref('qx_referral_reward_claims/'+childKey);
  var claim=await claimRef.transaction(function(cur){if(cur) return cur; return {referrerEmail:referrer,depositId:String(tx.id||''),amount:Math.round(configuredBonus*100)/100,status:'claimed',createdAt:Date.now()};});
  if(!claim||!claim.snapshot||!claim.snapshot.exists()) return;
  var claimData=claim.snapshot.val()||{};
  if(claimData.status==='credited'||normalizeLoginEmail(claimData.referrerEmail||'')!==referrer) return;
  var rewardAmount=Math.max(0,Math.min(100000,Number(claimData.amount ?? configuredBonus)||0));
  if(rewardAmount<=0){ await claimRef.update({status:'disabled',disabledAt:Date.now()}); return; }
  var op='referral_'+childKey, referrerKey=uKey(referrer), balanceRef=fbDb.ref('qx_user_balances/'+referrerKey);
  // Older accounts may not have a dedicated balance node yet. Seed the
  // atomic credit from their saved profile balance instead of treating it as $0.
  var seedLive=0, seedDemo=10000;
  try{
    var seedSnap=await fbDb.ref('qx_users_data/'+referrerKey+'/payload').get();
    var seedPayload=seedSnap.exists()?(seedSnap.val()||{}):{};
    var parsedLive=Number(seedPayload.liveBal), parsedDemo=Number(seedPayload.demoBal);
    if(Number.isFinite(parsedLive)) seedLive=Math.max(0,parsedLive);
    if(Number.isFinite(parsedDemo)) seedDemo=Math.max(0,parsedDemo);
  }catch(_seedBalanceErr){}
  var credited=await balanceRef.transaction(function(cur){
    cur=cur||{}; var ops=cur.ops&&typeof cur.ops==='object'?Object.assign({},cur.ops):{};
    if(ops[op]) return cur;
    var live=Number(cur.liveBal); if(!Number.isFinite(live)) live=seedLive;
    var demo=Number(cur.demoBal); if(!Number.isFinite(demo)) demo=seedDemo;
    var now=Date.now();
    ops[op]={delta:rewardAmount,acc:'live',at:now,reason:'referral_first_deposit',referredUser:childKey};
    return Object.assign({},cur,{liveBal:Math.round((live+rewardAmount)*100)/100,demoBal:Math.round(demo*100)/100,liveBalUpdatedAt:now,demoBalUpdatedAt:Number(cur.demoBalUpdatedAt)||now,balanceUpdatedAt:now,source:'referral',updatedAt:now,ops:ops});
  });
  if(credited&&credited.committed){
    var b=credited.snapshot.val()||{};
    var rk=uKey(referrer);
    var updates={};
    updates['qx_users_data/'+rk+'/payload/liveBal']=Number(b.liveBal)||0;
    updates['qx_users_data/'+rk+'/payload/liveBalUpdatedAt']=Number(b.liveBalUpdatedAt)||Date.now();
    updates['qx_users_data/'+rk+'/payload/balanceUpdatedAt']=Number(b.balanceUpdatedAt)||Date.now();
    updates['qx_referral_reward_claims/'+childKey+'/status']='credited';
    updates['qx_referral_reward_claims/'+childKey+'/creditedAt']=Date.now();
    var rewardTxId='REFDEPOSIT_'+childKey;
    var rewardTx={id:rewardTxId,historyId:_makePaymentHistoryId(rewardTxId),user_email:referrer,user_id:(await fbDb.ref('qx_users/'+rk+'/userId').get()).val()||'',type:'bonus',method:'Referral Bonus',amount:rewardAmount,status:'approved',remark:'$'+rewardAmount.toFixed(2)+' referral bonus after first successful deposit',reason:'referral_first_deposit',referred_user_email:normalizeLoginEmail(email),account:'live',accountLabel:'Live Account',time:new Date().toLocaleString(),created_at:new Date().toISOString(),createdAt:Date.now()};
    updates['qx_user_transactions/'+rk+'/'+rewardTxId]=rewardTx;
    updates['qx_all_transactions/'+rewardTxId]=rewardTx;
    await fbDb.ref().update(updates);
  }
}

async function doRegister(){
  if(_registerBusy) return;
  if(_isDeviceLockedLocally()){
    _showDeviceLockScreen(_getDeviceLockInfo());
    return;
  }
  var errEl=document.getElementById('reg-err');
  var emailErrEl=document.getElementById('reg-email-err');
  var regEmailEl=document.getElementById('reg-email');
  if(emailErrEl) emailErrEl.textContent='';
  var regEmailGroup=regEmailEl && regEmailEl.parentElement && regEmailEl.parentElement.parentElement;
  if(regEmailGroup) regEmailGroup.classList.remove('has-email-error');
  if(regEmailEl){
    regEmailEl.style.removeProperty('border-color');
    regEmailEl.style.removeProperty('box-shadow');
    var regEmailLabel=regEmailEl.parentElement && regEmailEl.parentElement.querySelector('label');
    if(regEmailLabel) regEmailLabel.style.removeProperty('color');
  }
  setAuthStatus(errEl, '');
  var regChecks=document.querySelectorAll('#reg-form .video-check-row input[type=checkbox]');
  var firstAgreed=regChecks.length>0 && regChecks[0].checked;
  var secondAgreed=regChecks.length>1 && regChecks[1].checked;
  if(!firstAgreed || !secondAgreed){
    showAuthErrorTemporarily(errEl,!firstAgreed ? 'Please accept the Service Agreement.' : 'Please confirm the second declaration.');
    updateRegistrationButtonState();
    return;
  }
  var email=normalizeLoginEmail(document.getElementById('reg-email').value||'');
  var pass=document.getElementById('reg-pass').value;
  var regCountry=(document.getElementById('reg-country')||{}).value||'BD';
  var regCountryNames={BD:'Bangladesh',US:'United States',IN:'India',PK:'Pakistan',GB:'United Kingdom',NG:'Nigeria',BR:'Brazil',DE:'Germany'};
  var regCountryName=regCountryNames[regCountry]||'Bangladesh';
  if(!email){ showAuthErrorTemporarily(errEl,'Enter your email.'); return; }
  if(!isValidAuthEmail(email)){
    setAuthStatus(errEl, '');
    showDuplicateRegistrationError(emailErrEl, regEmailGroup, regEmailEl, 'Invalid email address.');
    return;
  }
  if(!pass||pass.length<6){ showAuthErrorTemporarily(errEl,'Password must be at least 6 characters.'); return; }

  try{
    var existingUsers=getUsers()||[];
    var alreadyRegistered=existingUsers.some(function(u){
      return normalizeLoginEmail(String(u.email||''))===email;
    });
    if(alreadyRegistered){
      setAuthStatus(errEl, '');
      showDuplicateRegistrationError(emailErrEl, regEmailGroup, regEmailEl);
      return;
    }
  }catch(_localRegCheckErr){}

  var regBtn=document.getElementById('reg-submit-btn');
  var promoCode=_cleanReferralCode((document.getElementById('reg-promo')||{}).value||'');
  _registerBusy=true;
  if(regBtn) regBtn.disabled=true;
  try{
    setAuthStatus(errEl, 'Creating account...', '#94a3b8');
    var srvReg=await _qxApi('/api/auth/register','POST',{
      email:email,
      password:pass,
      passHash:hashPass(pass),
      country:regCountry,
      referralCode:promoCode,
      deviceId:_getDeviceId()
    },false);
    if(srvReg.ok && srvReg.data && srvReg.data.ok){
      _setQxUserToken(srvReg.data.token||'');
      var srvUid=srvReg.data.userId||uniqueUserId();
      var srvLive=Number(srvReg.data.liveBal)||0;
      var srvDemo=Number.isFinite(Number(srvReg.data.demoBal))?Number(srvReg.data.demoBal):10000;
      var usersSrv=getUsers().filter(function(u){ return normalizeLoginEmail(u.email)!==email; });
      usersSrv.push({email:email, passHash:hashPass(pass), liveBal:srvLive, demoBal:srvDemo, userId:srvUid, country:regCountry, countryCode:regCountry, status:'active', active:true, banned:false, blocked:false, removed:false, deviceId:_getDeviceId(), nickname:'', profileFname:'', profileLname:'', profileCountry:regCountryName, profileDob:'', profileAddress:'', profileUpdatedAt:0, verified:false, selfieVerified:false, referralCode:srvReg.data.referralCode||'', referredByEmail:srvReg.data.referredByEmail||'', createdAt:Date.now()});
      saveUsers(usersSrv);
      _saveLocalUserBalance(email, srvLive, srvDemo, Date.now());
      STORE.userId=srvUid; S.adm.userId=srvUid;
      STORE.selfieAvatar=''; STORE.profileAvatar=''; STORE.selfieVerified=false; STORE.verified=false; STORE.blocked=false;
      S.bals.live=srvLive; S.bals.demo=srvDemo;
      try{ applyProfileAvatar(); }catch(_eAv){}
      STORE.liveBal=srvLive; STORE.demoBal=srvDemo;
      STORE.currentUserEmail=email;
      if(srvReg.data.referralCode) STORE.referralCode=srvReg.data.referralCode;
      var _srvRefDisp=document.getElementById('my-referral-code'); if(_srvRefDisp && srvReg.data.referralCode) _srvRefDisp.textContent=srvReg.data.referralCode;
      setAuthStatus(errEl, '');
      afterLogin(email);
      return;
    }
    if(srvReg.isJson && srvReg.status===403 && srvReg.data && srvReg.data.removed){
      _activateDeviceRemovalLock(email, srvReg.data);
      return;
    }
    if(srvReg.isJson && srvReg.status>=400 && srvReg.status<500 && srvReg.data && typeof srvReg.data.error==='string' && srvReg.data.error.trim()){
      var srvErrTxt=String(srvReg.data.error||'');
      if(/already registered|cannot be reused|email exists|email.*in use/i.test(srvErrTxt)){
        setAuthStatus(errEl, '');
        showDuplicateRegistrationError(emailErrEl, regEmailGroup, regEmailEl);
      }else{
        showAuthErrorTemporarily(errEl, srvErrTxt);
      }
      return;
    }

    var firebaseAlive=await _probeFirebaseRtdb(2500);
    if(firebaseAlive && fbDb){
      var res=await fbRegisterUser(email, hashPass(pass), regCountry, promoCode);
      if(res && res.ok){
        var newUid = res.userId || uniqueUserId();
        var users = getUsers().filter(function(u){ return normalizeLoginEmail(u.email) !== email; });
        users.push({email:email, passHash:hashPass(pass), liveBal:Number(res.liveBal)||0, demoBal:10000, userId:newUid, country:regCountry, countryCode:regCountry, status:'active', active:true, banned:false, blocked:false, removed:false, deviceId:_getDeviceId(), nickname:'', profileFname:'', profileLname:'', profileCountry:regCountryName, profileDob:'', profileAddress:'', profileUpdatedAt:0, verified:false, selfieVerified:false, referralCode:res.referralCode||'', referredByEmail:res.referredByEmail||'', createdAt:Date.now()});
        saveUsers(users);
        STORE.userId = newUid;
        S.adm.userId = newUid;
        STORE.selfieAvatar = ''; STORE.profileAvatar = ''; STORE.selfieVerified = false; STORE.verified = false; STORE.blocked = false;
        S.bals.live = Number(res.liveBal)||0; S.bals.demo = 10000;
        applyProfileAvatar();
        STORE.liveBal = Number(res.liveBal)||0; STORE.demoBal = 10000;
        STORE.currentUserEmail = email;
        if(res.referralCode) STORE.referralCode=res.referralCode;
        var _newReferralDisplay=document.getElementById('my-referral-code'); if(_newReferralDisplay && res.referralCode) _newReferralDisplay.textContent=res.referralCode;
        setAuthStatus(errEl, '');
        afterLogin(email);
        return;
      }
      if(res && !res.local){
        var _regErrText = String(res.error || '');
        var _isDuplicateReg = /already registered|cannot be reused|email exists|email.*in use/i.test(_regErrText);
        var _isDeletedReg = /currently in deleted|deleted.*before it can be registered again/i.test(_regErrText);
        if(_isDeletedReg){
          setAuthStatus(errEl, '');
          showDuplicateRegistrationError(emailErrEl, regEmailGroup, regEmailEl, _regErrText);
        }else if(_isDuplicateReg){
          setAuthStatus(errEl, '');
          showDuplicateRegistrationError(emailErrEl, regEmailGroup, regEmailEl);
        }else{
          showAuthErrorTemporarily(errEl, _regErrText || 'Registration failed. Please try again.');
        }
        return;
      }
    }

    // Local persistent registration fallback when server & Firebase are unreachable
    var localUsers=getUsers();
    for(var i=0;i<localUsers.length;i++){
      if(normalizeLoginEmail(localUsers[i].email)===email){
        setAuthStatus(errEl, '');
        showDuplicateRegistrationError(emailErrEl, regEmailGroup, regEmailEl);
        return;
      }
    }
    var localRefBonus=0, localReferrerEmail='';
    if(promoCode){
      var localOwner=localUsers.find(function(u){ return _cleanReferralCode(u.referralCode||'')===promoCode; });
      if(localOwner && normalizeLoginEmail(localOwner.email)!==email){
        localRefBonus=8;
        localReferrerEmail=normalizeLoginEmail(localOwner.email);
      }
    }
    var localUid=uniqueUserId();
    var ownLocalRefCode=_randomReferralCode();
    localUsers.push({email:email, passHash:hashPass(pass), liveBal:localRefBonus, demoBal:10000, userId:localUid, country:regCountry, countryCode:regCountry, profileCountry:regCountryName, status:'active', active:true, banned:false, blocked:false, removed:false, deviceId:_getDeviceId(), nickname:'', profileFname:'', profileLname:'', profileDob:'', profileAddress:'', profileUpdatedAt:0, verified:false, selfieVerified:false, referralCode:ownLocalRefCode, referredByEmail:localReferrerEmail, createdAt:Date.now()});
    saveUsers(localUsers);
    _saveLocalUserBalance(email, localRefBonus, 10000, Date.now());
    STORE.userId=localUid; S.adm.userId=localUid;
    STORE.selfieAvatar=''; STORE.profileAvatar=''; STORE.selfieVerified=false; STORE.verified=false; STORE.blocked=false;
    S.bals.live=localRefBonus; S.bals.demo=10000;
    applyProfileAvatar();
    STORE.liveBal=localRefBonus; STORE.demoBal=10000;
    STORE.currentUserEmail=email;
    STORE.referralCode=ownLocalRefCode;
    var _localRefDisp=document.getElementById('my-referral-code'); if(_localRefDisp) _localRefDisp.textContent=ownLocalRefCode;
    setAuthStatus(errEl, '');
    afterLogin(email);
  }catch(e){
    console.warn('[Register] error:', e);
    showAuthErrorTemporarily(errEl, (e && e.message) ? e.message : 'Registration failed. Please try again.');
  }finally{
    _registerBusy=false;
    if(regBtn) regBtn.disabled=false;
  }
}

// ── ADMIN ──
let admHoldT=null;
function startAdmHold(e){ const ava=document.getElementById('profile-avatar'); if(ava) ava.style.boxShadow='0 0 0 3px var(--blue)'; admHoldT=setTimeout(()=>{ stopAdmHold(); openAdmPass(); }, 15000); }
function stopAdmHold(){ if(admHoldT){ clearTimeout(admHoldT); admHoldT=null; } const ava=document.getElementById('profile-avatar'); if(ava) ava.style.boxShadow='none'; }

// Hidden 5-tap trigger on Settings version text for convenient Admin access
(function(){
  var _verTapCount=0, _verTapTimer=null;
  function _bindVerTrigger(){
    var el=document.getElementById('settings-ver');
    if(!el || el.__qxAdmVerBound) return;
    el.__qxAdmVerBound=true;
    el.addEventListener('click',function(){
      if(_isDeviceLockedLocally()){ _showDeviceLockScreen(_getDeviceLockInfo()); return; }
      _verTapCount++;
      clearTimeout(_verTapTimer);
      _verTapTimer=setTimeout(function(){ _verTapCount=0; },1800);
      if(_verTapCount>=5){ _verTapCount=0; openAdmPass(); }
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',_bindVerTrigger);
  else _bindVerTrigger();
})();

function openAdmPass(){
  if(_isDeviceLockedLocally()){ _showDeviceLockScreen(_getDeviceLockInfo()); return; }
  var modal=document.getElementById('adm-pass');
  if(!modal) return;
  modal.classList.add('open');
  var uInp=document.getElementById('adm-user-inp');
  var pInp=document.getElementById('adm-pass-inp');
  var err=document.getElementById('adm-pass-err');
  if(uInp){ uInp.value=''; uInp.style.borderColor=''; }
  if(pInp){ pInp.value=''; pInp.style.borderColor=''; }
  if(err) err.textContent='';
  setTimeout(function(){ if(uInp) uInp.focus(); else if(pInp) pInp.focus(); },100);
}
function closeAdmPass(){
  var modal=document.getElementById('adm-pass');
  if(modal) modal.classList.remove('open');
}
async function tryAdmLogin(){
  var uInp=document.getElementById('adm-user-inp');
  var pInp=document.getElementById('adm-pass-inp');
  var err=document.getElementById('adm-pass-err');
  var u=uInp?String(uInp.value||'').trim():'';
  var p=pInp?String(pInp.value||''):'';
  if(err) err.textContent='';
  if(!p){
    if(err) err.textContent='Enter password!';
    if(pInp){ pInp.style.borderColor='#f6465d'; setTimeout(function(){ pInp.style.borderColor=''; },1500); }
    return;
  }
  var admRes=await _qxApi('/api/admin/login','POST',{username:u,password:p},false);
  var admUnreachable=!admRes.isJson || admRes.status===0 || admRes.status===404 || admRes.status===405 || admRes.status>=500;
  if((admRes.ok && admRes.data && admRes.data.ok) || (admUnreachable && _isLocalAdminCredentials(u, p, true))){
    if(admRes.data && admRes.data.token) _setQxAdminToken(admRes.data.token);
    closeAdmPass();
    openAdm();
  }else{
    if(err) err.textContent=(admRes.data&&admRes.data.error)||'Incorrect username or password!';
    if(uInp && !_isAdminLoginIdentifier(u) && u!==''){ uInp.style.borderColor='#f6465d'; setTimeout(function(){ uInp.style.borderColor=''; },1500); }
    if(pInp){ pInp.value=''; pInp.style.borderColor='#f6465d'; setTimeout(function(){ pInp.style.borderColor=''; },1500); }
  }
}
const _admUserInp=document.getElementById('adm-user-inp');
if(_admUserInp) _admUserInp.addEventListener('keydown', e=>{ if(e.key==='Enter'){ var p=document.getElementById('adm-pass-inp'); if(p && !p.value) p.focus(); else tryAdmLogin(); } });
const _admPassInp=document.getElementById('adm-pass-inp');
if(_admPassInp) _admPassInp.addEventListener('keydown', e=>{ if(e.key==='Enter') tryAdmLogin(); });

var _admActiveTab='dashboard';
var _admUserFilter='all';
var _admUserSearch='';
var _admTxFilter='all';
var _admUsersMap={};
var _admUsersDataMap={};
var _admBalancesMap={};
var _admAllTransactions=[];
var _admTxBusy={};
var _admUsersListener=null;
var _admBalancesListener=null;
var _admUsersDataListener=null;
var _admTxGlobalListener=null;

function _admEsc(s){
  return String(s===undefined||s===null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}
function _admFmtTime(v){
  if(!v) return '—';
  var n=Number(v);
  var d=Number.isFinite(n)&&n>0?new Date(n):new Date(v);
  if(!d || isNaN(d.getTime())) return String(v);
  return d.toLocaleString();
}
function _admGetUserStatus(u){
  if(!u) return 'active';
  if(u.removed===true || u.removed==='true' || u.status==='removed') return 'removed';
  if(u.banned===true || u.banned==='true' || u.blocked===true || u.blocked==='true' || u.status==='banned' || u.status==='blocked') return 'banned';
  return 'active';
}
function _admGetMergedUsers(){
  var map={};
  var localBals=_loadLocalBalancesMap();
  try{
    (getUsers()||[]).forEach(function(lu){
      if(!lu || !lu.email) return;
      var k=uKey(lu.email);
      var lb=localBals[k]||{};
      var balVal=Number.isFinite(Number(lb.liveBal))?Number(lb.liveBal):(Number(lu.liveBal)||0);
      map[k]=Object.assign({},lu,{
        _key:k,
        email:normalizeLoginEmail(lu.email),
        status:lu.status||(lu.removed?'removed':(lu.banned||lu.blocked?'banned':'active')),
        liveBal:balVal,
        _source:'local'
      });
    });
  }catch(_e){}
  Object.keys(_admUsersMap||{}).forEach(function(k){
    var u=_admUsersMap[k];
    if(!u || !u.email) return;
    var balNode=_admBalancesMap[k]||{};
    var dataNode=(_admUsersDataMap[k]&&_admUsersDataMap[k].payload)||{};
    var lbNode=localBals[k]||{};
    var liveVal=Number.isFinite(Number(balNode.liveBal))?Number(balNode.liveBal):(Number.isFinite(Number(dataNode.liveBal))?Number(dataNode.liveBal):(Number.isFinite(Number(lbNode.liveBal))?Number(lbNode.liveBal):Number(u.liveBal)||0));
    var merged=Object.assign({},map[k]||{},u,{
      _key:k,
      email:normalizeLoginEmail(u.email),
      liveBal:liveVal,
      _source:'server'
    });
    if(dataNode.blocked===true && !merged.removed && merged.status!=='active'){
      merged.blocked=true;
    }
    merged._computedStatus=_admGetUserStatus(merged);
    map[k]=merged;
  });
  return Object.keys(map).map(function(k){
    var item=map[k];
    item._computedStatus=_admGetUserStatus(item);
    return item;
  }).sort(function(a,b){
    var at=Number(a.createdAt)||(a.created_at?new Date(a.created_at).getTime():0)||0;
    var bt=Number(b.createdAt)||(b.created_at?new Date(b.created_at).getTime():0)||0;
    return bt-at;
  });
}
function _admGetMergedTransactions(){
  var map={};
  var decided={ approved:1, confirmed:1, success:1, rejected:1, failed:1 };
  function ingest(list){
    (Array.isArray(list)?list:[]).forEach(function(t){
      if(!t||!t.id) return;
      var id=String(t.id);
      var prev=map[id]||{};
      var prevSt=String(prev.status||'pending').toLowerCase();
      var nextSt=String(t.status||'pending').toLowerCase();
      var merged=Object.assign({},prev,t,{
        user_email:t.user_email||t.userEmail||t.email||prev.user_email||prev.userEmail||'',
        userEmail:t.userEmail||t.user_email||t.email||prev.userEmail||prev.user_email||'',
        createdAt:Number(t.createdAt)||Number(prev.createdAt)||(t.created_at?new Date(t.created_at).getTime():0)||0
      });
      if(decided[prevSt] && !decided[nextSt]) merged.status=prev.status;
      map[id]=merged;
    });
  }
  ingest(S.transactions);
  ingest(_loadGlobalLocalTx());
  ingest(_admAllTransactions);
  return Object.keys(map).map(function(k){ return map[k]; }).sort(function(a,b){
    return (Number(b.createdAt)||0)-(Number(a.createdAt)||0);
  });
}
function _updateAdminTabBadges(){
  var users=_admGetMergedUsers();
  var txs=_admGetMergedTransactions();
  var pending=txs.filter(function(t){ return String(t.status||'pending').toLowerCase()==='pending' && (t.type==='deposit'||t.type==='withdrawal'); }).length;
  var uEl=document.getElementById('adm-users-tab-cnt');
  var rEl=document.getElementById('adm-req-tab-cnt');
  if(uEl){ uEl.textContent=users.length>0?String(users.length):''; uEl.classList.toggle('show', users.length>0); }
  if(rEl){ rEl.textContent=pending>0?String(pending):''; rEl.classList.toggle('show', pending>0); rEl.classList.toggle('warn', pending>0); }
}
function _startAdminRealtimeListeners(){
  _stopAdminRealtimeListeners();
  _admPollTimer=setInterval(function(){
    if(document.getElementById('adm')?.classList.contains('open')){
      admRefreshAllData(false);
    }
  }, 3000);
  if(!fbDb || _fbRtdbAlive !== true) return;
  var uRef=fbDb.ref('qx_users');
  _admUsersListener=function(snap){
    _admUsersMap=(snap&&snap.exists())?(snap.val()||{}):{};
    _updateAdminTabBadges();
    if(document.getElementById('adm')?.classList.contains('open')){
      if(_admActiveTab==='users') _renderAdmUsersList();
      else if(_admActiveTab==='dashboard') renderAdm('dashboard');
    }
  };
  uRef.on('value',_admUsersListener);

  var bRef=fbDb.ref('qx_user_balances');
  _admBalancesListener=function(snap){
    _admBalancesMap=(snap&&snap.exists())?(snap.val()||{}):{};
    if(document.getElementById('adm')?.classList.contains('open') && _admActiveTab==='users'){
      _renderAdmUsersList();
    }
  };
  bRef.on('value',_admBalancesListener);

  var dRef=fbDb.ref('qx_users_data');
  _admUsersDataListener=function(snap){
    _admUsersDataMap=(snap&&snap.exists())?(snap.val()||{}):{};
    if(document.getElementById('adm')?.classList.contains('open') && _admActiveTab==='users'){
      _renderAdmUsersList();
    }
  };
  dRef.on('value',_admUsersDataListener);

  var tRef=fbDb.ref('qx_all_transactions');
  _admTxGlobalListener=function(snap){
    var arr=[];
    if(snap && snap.exists()) snap.forEach(function(ch){ var v=ch.val(); if(v&&v.id) arr.push(v); });
    _admAllTransactions=arr;
    _updateAdminTabBadges();
    if(document.getElementById('adm')?.classList.contains('open')){
      if(_admActiveTab==='transactions' || _admActiveTab==='dashboard') renderAdm(_admActiveTab);
    }
  };
  tRef.on('value',_admTxGlobalListener);
}
function _stopAdminRealtimeListeners(){
  if(_admPollTimer){ clearInterval(_admPollTimer); _admPollTimer=null; }
  if(!fbDb) return;
  try{ if(_admUsersListener) fbDb.ref('qx_users').off('value',_admUsersListener); }catch(_e){}
  try{ if(_admBalancesListener) fbDb.ref('qx_user_balances').off('value',_admBalancesListener); }catch(_e){}
  try{ if(_admUsersDataListener) fbDb.ref('qx_users_data').off('value',_admUsersDataListener); }catch(_e){}
  try{ if(_admTxGlobalListener) fbDb.ref('qx_all_transactions').off('value',_admTxGlobalListener); }catch(_e){}
  _admUsersListener=null; _admBalancesListener=null; _admUsersDataListener=null; _admTxGlobalListener=null;
}
async function admRefreshAllData(showToast){
  var syncedServer=false;
  try{
    var snapRes=await _qxApi('/api/admin/snapshot','GET',null,true);
    if(snapRes.ok && snapRes.data && snapRes.data.ok){
      syncedServer=true;
      _admUsersMap=snapRes.data.users||{};
      _admBalancesMap=snapRes.data.balances||{};
      _admUsersDataMap=snapRes.data.usersData||{};
      _admAllTransactions=Array.isArray(snapRes.data.transactions)?snapRes.data.transactions:[];
      Object.keys(_admBalancesMap).forEach(function(k){
        var b=_admBalancesMap[k], u=_admUsersMap[k];
        if(b && u && u.email) _saveLocalUserBalance(u.email, b.liveBal, b.demoBal, b.balanceUpdatedAt||b.updatedAt);
      });
    }
  }catch(_eSrvSnap){}

  if(fbDb && _fbRtdbAlive === true){
    try{
      var res=await _fbWithTimeout(Promise.all([
        fbDb.ref('qx_users').get(),
        fbDb.ref('qx_user_balances').get(),
        fbDb.ref('qx_users_data').get(),
        fbDb.ref('qx_all_transactions').get()
      ]), 3000);
      var fbU=(res[0]&&res[0].exists())?(res[0].val()||{}):{};
      var fbB=(res[1]&&res[1].exists())?(res[1].val()||{}):{};
      var fbD=(res[2]&&res[2].exists())?(res[2].val()||{}):{};
      var tArr=[];
      if(res[3]&&res[3].exists()) res[3].forEach(function(ch){ var v=ch.val(); if(v&&v.id) tArr.push(v); });
      _admUsersMap=Object.assign({}, fbU, _admUsersMap);
      _admBalancesMap=Object.assign({}, fbB, _admBalancesMap);
      _admUsersDataMap=Object.assign({}, fbD, _admUsersDataMap);
      if(tArr.length) _admAllTransactions=_admAllTransactions.concat(tArr);
    }catch(e){
      if(_fbIsTransportError(e)){ _fbRtdbAlive=false; fbEnabled=false; }
      console.warn('[ADM] firebase sync error:',e&&e.message||e);
    }
  }

  _updateAdminTabBadges();
  var admOpen=document.getElementById('adm')?.classList.contains('open');
  if(admOpen){
    if(showToast || _admActiveTab==='dashboard' || _admActiveTab==='transactions'){
      renderAdm(_admActiveTab);
    }else if(_admActiveTab==='users'){
      _renderAdmUsersList();
    }
  }
  if(showToast) toast(syncedServer?'✓ Synced live data':'Refreshed local data', syncedServer?'up':'info');
}

function openAdm(){
  if(_isDeviceLockedLocally()){ _showDeviceLockScreen(_getDeviceLockInfo()); return; }
  var admEl=document.getElementById('adm');
  if(!admEl) return;
  admEl.classList.add('open');
  _admActiveTab='dashboard';
  document.querySelectorAll('.adm-tab').forEach(function(t){
    t.classList.toggle('on', t.getAttribute('data-adm-tab')==='dashboard');
  });
  _startAdminRealtimeListeners();
  admRefreshAllData(false);
  renderAdm('dashboard');
}
function closeAdm(){
  var admEl=document.getElementById('adm');
  if(admEl) admEl.classList.remove('open');
  _stopAdminRealtimeListeners();
  if(window._pendingSelfDeviceLock){
    var pending=window._pendingSelfDeviceLock;
    window._pendingSelfDeviceLock=null;
    _activateDeviceRemovalLock(pending.email, pending);
  }
}
function admTab(tab, el){
  _admActiveTab=tab;
  document.querySelectorAll('.adm-tab').forEach(t=>t.classList.remove('on'));
  if(el) el.classList.add('on');
  else{
    var target=document.querySelector('.adm-tab[data-adm-tab="'+tab+'"]');
    if(target) target.classList.add('on');
  }
  renderAdm(tab);
}
function admSetUserFilter(f){
  _admUserFilter=f||'all';
  renderAdm('users');
}
function admSetTxFilter(f){
  _admTxFilter=f||'all';
  renderAdm('transactions');
}
function _renderAdmUsersList(){
  var listEl=document.getElementById('adm-users-list');
  var sumEl=document.getElementById('adm-users-summary');
  var users=_admGetMergedUsers();
  var activeCnt=0, bannedCnt=0, removedCnt=0;
  users.forEach(function(u){
    if(u._computedStatus==='removed') removedCnt++;
    else if(u._computedStatus==='banned') bannedCnt++;
    else activeCnt++;
  });
  if(sumEl){
    sumEl.innerHTML=
      '<div class="a-stat"><div class="a-stat-val" style="color:var(--blue)">'+users.length+'</div><div class="a-stat-lbl">Total Users</div></div>'+
      '<div class="a-stat"><div class="a-stat-val" style="color:var(--up)">'+activeCnt+'</div><div class="a-stat-lbl">Active</div></div>'+
      '<div class="a-stat"><div class="a-stat-val" style="color:var(--gold)">'+bannedCnt+'</div><div class="a-stat-lbl">Banned</div></div>'+
      '<div class="a-stat"><div class="a-stat-val" style="color:var(--down)">'+removedCnt+'</div><div class="a-stat-lbl">Removed</div></div>';
  }
  if(!listEl) return;
  var q=String(_admUserSearch||'').trim().toLowerCase();
  var filtered=users.filter(function(u){
    if(_admUserFilter!=='all' && u._computedStatus!==_admUserFilter) return false;
    if(!q) return true;
    var hay=[u.email,u.userId,u.country,u.profileCountry,u.deviceId,u.lastDeviceId].join(' ').toLowerCase();
    return hay.indexOf(q)>=0;
  });
  if(!filtered.length){
    listEl.innerHTML='<div style="color:#64748b;text-align:center;padding:18px;font-size:12px">No matching accounts found</div>';
    return;
  }
  listEl.innerHTML=filtered.map(function(u){
    var st=u._computedStatus;
    var badgeTxt=st==='removed'?'REMOVED · LOCKED':(st==='banned'?'BANNED':'ACTIVE');
    var kEsc=_admEsc(u._key);
    var balStr='$'+(Number(u.liveBal)||0).toFixed(2);
    var devId=u.lastDeviceId||u.deviceId||'—';
    var createdStr=_admFmtTime(u.created_at||u.createdAt);
    var actionsHtml='';
    if(st==='removed'){
      actionsHtml='<button class="a-btn blue" style="padding:5px 10px;font-size:11px" onclick="admRestoreUser(\''+kEsc+'\')">↺ Restore &amp; Unlock</button>';
    }else if(st==='banned'){
      actionsHtml=
        '<button class="a-btn green" style="padding:5px 10px;font-size:11px" onclick="admBanUser(\''+kEsc+'\',false)">✓ Unban</button>'+
        '<button class="a-btn red" style="padding:5px 10px;font-size:11px" onclick="admRemoveUser(\''+kEsc+'\')">🗑️ Remove &amp; Lock</button>';
    }else{
      actionsHtml=
        '<button class="a-btn" style="padding:5px 10px;font-size:11px;background:#f59e0b;color:#111" onclick="admBanUser(\''+kEsc+'\',true)">⛔ Ban</button>'+
        '<button class="a-btn red" style="padding:5px 10px;font-size:11px" onclick="admRemoveUser(\''+kEsc+'\')">🗑️ Remove &amp; Lock</button>';
    }
    return '<div class="adm-user-row">'+
      '<div class="adm-user-top">'+
        '<div class="adm-user-email">'+_admEsc(u.email)+'</div>'+
        '<span class="a-badge '+st+'">'+badgeTxt+'</span>'+
      '</div>'+
      '<div class="adm-user-meta">'+
        '<span>ID: <b style="color:#cbd5e1">'+_admEsc(u.userId||'—')+'</b></span>'+
        '<span>Live: <b style="color:var(--up)">'+balStr+'</b></span>'+
        '<span>Country: '+_admEsc(u.countryCode||u.country||'—')+'</span>'+
      '</div>'+
      '<div class="adm-user-meta" style="margin-top:2px">'+
        '<span>Device: '+_admEsc(devId)+'</span>'+
        '<span>Joined: '+_admEsc(createdStr)+'</span>'+
      '</div>'+
      '<div class="adm-user-actions">'+actionsHtml+'</div>'+
    '</div>';
  }).join('');
}

async function admBanUser(key, ban){
  if(!key) return;
  var users=_admGetMergedUsers();
  var u=users.find(function(x){ return x._key===key; });
  var email=u?u.email:'';
  var now=Date.now();
  var nextStatus=ban?'banned':'active';
  try{
    await _qxApi('/api/admin/user-action','POST',{key:key,action:ban?'ban':'unban'},true);
    if(fbDb && _fbRtdbAlive === true){
      var updates={};
      updates['qx_users/'+key+'/banned']=!!ban;
      updates['qx_users/'+key+'/blocked']=!!ban;
      updates['qx_users/'+key+'/active']=!ban;
      updates['qx_users/'+key+'/status']=nextStatus;
      updates['qx_users/'+key+'/bannedAt']=ban?now:0;
      updates['qx_users_data/'+key+'/payload/blocked']=!!ban;
      updates['qx_users_data/'+key+'/payload/status']=nextStatus;
      await _fbWithTimeout(fbDb.ref().update(updates), 3000);
    }
    var localUsers=getUsers()||[];
    var changedLocal=false;
    localUsers.forEach(function(lu){
      if(lu && lu.email && uKey(lu.email)===key){
        lu.banned=!!ban; lu.blocked=!!ban; lu.active=!ban; lu.status=nextStatus;
        changedLocal=true;
      }
    });
    if(changedLocal) saveUsers(localUsers);
    var curEmail=normalizeLoginEmail(STORE.currentUserEmail||STORE.loggedIn||'');
    if(email && curEmail===normalizeLoginEmail(email)){
      STORE.blocked=!!ban; saveStore(STORE);
      if(!ban && typeof closeBlockedAccountModal==='function') closeBlockedAccountModal();
    }
    toast((ban?'⛔ Banned: ':'✓ Unbanned: ')+(email||key), ban?'down':'up');
    await admRefreshAllData(false);
  }catch(e){
    toast('Failed: '+(e&&e.message||'Error'),'down');
  }
}

async function admRemoveUser(key){
  if(!key) return;
  var users=_admGetMergedUsers();
  var u=users.find(function(x){ return x._key===key; });
  var email=u?u.email:'';
  var ok=await (window.__qxConfirm?window.__qxConfirm('Remove account '+(email||key)+'?\n\nThis will permanently block this user from entering the app link and lock their entire device.'):Promise.resolve(true));
  if(!ok) return;
  var now=Date.now();
  try{
    var devIds={};
    if(u){
      if(u.deviceId) devIds[String(u.deviceId)]=1;
      if(u.lastDeviceId) devIds[String(u.lastDeviceId)]=1;
      if(u.deviceIds && typeof u.deviceIds==='object'){
        Object.keys(u.deviceIds).forEach(function(d){ if(d) devIds[d]=1; });
      }
    }
    await _qxApi('/api/admin/user-action','POST',{key:key,action:'remove'},true);
    if(fbDb && _fbRtdbAlive === true){
      var updates={};
      updates['qx_users/'+key+'/removed']=true;
      updates['qx_users/'+key+'/banned']=true;
      updates['qx_users/'+key+'/blocked']=true;
      updates['qx_users/'+key+'/active']=false;
      updates['qx_users/'+key+'/status']='removed';
      updates['qx_users/'+key+'/removedAt']=now;
      updates['qx_users/'+key+'/removedBy']=ADM_USER;
      updates['qx_users_data/'+key+'/payload/removed']=true;
      updates['qx_users_data/'+key+'/payload/blocked']=true;
      updates['qx_users_data/'+key+'/payload/status']='removed';
      updates['qx_users_data/'+key+'/payload/removedAt']=now;
      Object.keys(devIds).forEach(function(did){
        updates['qx_removed_devices/'+did]={
          locked:true,
          reason:'account_removed',
          email:email,
          userKey:key,
          removedAt:now
        };
      });
      await _fbWithTimeout(fbDb.ref().update(updates), 3000);
    }
    var localUsers=getUsers()||[];
    var changedLocal=false;
    localUsers.forEach(function(lu){
      if(lu && lu.email && uKey(lu.email)===key){
        lu.removed=true; lu.banned=true; lu.blocked=true; lu.active=false; lu.status='removed'; lu.removedAt=now;
        changedLocal=true;
      }
    });
    if(changedLocal) saveUsers(localUsers);
    var curEmail=normalizeLoginEmail(STORE.currentUserEmail||STORE.loggedIn||'');
    if(email && curEmail===normalizeLoginEmail(email)){
      _activateDeviceRemovalLock(email, { email:email, removedAt:now });
    }
    toast('🔒 Removed & Device Locked: '+(email||key),'down');
    await admRefreshAllData(false);
  }catch(e){
    toast('Remove failed: '+(e&&e.message||'Error'),'down');
  }
}

async function admRestoreUser(key){
  if(!key) return;
  var users=_admGetMergedUsers();
  var u=users.find(function(x){ return x._key===key; });
  var email=u?u.email:'';
  try{
    var devIds={};
    if(u){
      if(u.deviceId) devIds[String(u.deviceId)]=1;
      if(u.lastDeviceId) devIds[String(u.lastDeviceId)]=1;
      if(u.deviceIds && typeof u.deviceIds==='object'){
        Object.keys(u.deviceIds).forEach(function(d){ if(d) devIds[d]=1; });
      }
    }
    await _qxApi('/api/admin/user-action','POST',{key:key,action:'restore'},true);
    if(fbDb && _fbRtdbAlive === true){
      var updates={};
      updates['qx_users/'+key+'/removed']=false;
      updates['qx_users/'+key+'/banned']=false;
      updates['qx_users/'+key+'/blocked']=false;
      updates['qx_users/'+key+'/active']=true;
      updates['qx_users/'+key+'/status']='active';
      updates['qx_users/'+key+'/removedAt']=0;
      updates['qx_users_data/'+key+'/payload/removed']=false;
      updates['qx_users_data/'+key+'/payload/blocked']=false;
      updates['qx_users_data/'+key+'/payload/status']='active';
      Object.keys(devIds).forEach(function(did){
        updates['qx_removed_devices/'+did]=null;
      });
      await _fbWithTimeout(fbDb.ref().update(updates), 3000);
    }
    var localUsers=getUsers()||[];
    var changedLocal=false;
    localUsers.forEach(function(lu){
      if(lu && lu.email && uKey(lu.email)===key){
        lu.removed=false; lu.banned=false; lu.blocked=false; lu.active=true; lu.status='active'; lu.removedAt=0;
        changedLocal=true;
      }
    });
    if(changedLocal) saveUsers(localUsers);
    if(window._pendingSelfDeviceLock && (!email || normalizeLoginEmail(window._pendingSelfDeviceLock.email)===normalizeLoginEmail(email))){
      window._pendingSelfDeviceLock=null;
    }
    var lockInfo=_getDeviceLockInfo();
    if(_isDeviceLockedLocally() && (!lockInfo.email || normalizeLoginEmail(lockInfo.email)===normalizeLoginEmail(email))){
      _deactivateDeviceRemovalLock();
    }
    toast('✓ Restored & Unlocked: '+(email||key),'up');
    await admRefreshAllData(false);
  }catch(e){
    toast('Restore failed: '+(e&&e.message||'Error'),'down');
  }
}

function admToggleProof(txId){
  var el=document.getElementById('adm-proof-'+txId);
  if(el) el.style.display=(el.style.display==='none'?'block':'none');
}

function renderAdm(tab){
  _admActiveTab=tab||'dashboard';
  _updateAdminTabBadges();
  const body=document.getElementById('adm-body');
  if(!body) return;
  const total=S.wins+S.losses;
  const wr=total>0?Math.round(S.wins/total*100):0;
  if(tab==='dashboard'){
    var allUsers=_admGetMergedUsers();
    var uActive=0, uBanned=0, uRemoved=0;
    allUsers.forEach(function(u){
      if(u._computedStatus==='removed') uRemoved++;
      else if(u._computedStatus==='banned') uBanned++;
      else uActive++;
    });
    var allTxs=_admGetMergedTransactions();
    var pendingReqs=allTxs.filter(function(t){ return String(t.status||'pending').toLowerCase()==='pending' && (t.type==='deposit'||t.type==='withdrawal'); }).length;
    body.innerHTML=`
      <div class="a-sec"><div class="a-sec-title">👥 USERS &amp; REQUESTS OVERVIEW</div>
        <div class="a-stat-grid">
          <div class="a-stat" style="cursor:pointer" onclick="admTab('users')"><div class="a-stat-val" style="color:var(--blue)">${allUsers.length}</div><div class="a-stat-lbl">Total Accounts</div></div>
          <div class="a-stat" style="cursor:pointer" onclick="admTab('users')"><div class="a-stat-val" style="color:var(--up)">${uActive}</div><div class="a-stat-lbl">Active Users</div></div>
          <div class="a-stat" style="cursor:pointer" onclick="admTab('users')"><div class="a-stat-val" style="color:var(--gold)">${uBanned}</div><div class="a-stat-lbl">Banned</div></div>
          <div class="a-stat" style="cursor:pointer" onclick="admTab('users')"><div class="a-stat-val" style="color:var(--down)">${uRemoved}</div><div class="a-stat-lbl">Removed / Locked</div></div>
          <div class="a-stat" style="cursor:pointer" onclick="admTab('transactions')"><div class="a-stat-val" style="color:var(--gold)">${pendingReqs}</div><div class="a-stat-lbl">Pending Requests</div></div>
          <div class="a-stat" style="cursor:pointer" onclick="admTab('transactions')"><div class="a-stat-val">${allTxs.length}</div><div class="a-stat-lbl">Total Requests</div></div>
        </div>
        <div class="a-row" style="gap:6px;margin-top:10px;margin-bottom:0">
          <button class="a-btn blue" style="flex:1" onclick="admTab('users')">👥 Manage Users</button>
          <button class="a-btn green" style="flex:1" onclick="admTab('transactions')">💳 Payment Requests (${pendingReqs})</button>
        </div>
      </div>
      <div class="a-sec"><div class="a-sec-title">📊 LIVE STATS</div>
        <div class="a-stat-grid">
          <div class="a-stat"><div class="a-stat-val" style="color:var(--up)">$${S.bals.live.toFixed(2)}</div><div class="a-stat-lbl">Live Balance</div></div>
          <div class="a-stat"><div class="a-stat-val" style="color:var(--blue)">$${S.bals.demo.toFixed(2)}</div><div class="a-stat-lbl">Demo Balance</div></div>
          <div class="a-stat"><div class="a-stat-val">${total}</div><div class="a-stat-lbl">Total Trades</div></div>
          <div class="a-stat"><div class="a-stat-val" style="color:var(--up)">${wr}%</div><div class="a-stat-lbl">Win Rate</div></div>
          <div class="a-stat"><div class="a-stat-val" style="color:var(--up)">${S.wins}</div><div class="a-stat-lbl">Wins</div></div>
          <div class="a-stat"><div class="a-stat-val" style="color:var(--down)">${S.losses}</div><div class="a-stat-lbl">Losses</div></div>
        </div>
      </div>
      <div class="a-sec"><div class="a-sec-title">⚡ QUICK ACTIONS</div>
        <div class="a-row" style="gap:6px;flex-wrap:wrap">
          <button class="a-btn green" onclick="admQuickAdd(10)">+$10</button>
          <button class="a-btn green" onclick="admQuickAdd(100)">+$100</button>
          <button class="a-btn green" onclick="admQuickAdd(1000)">+$1000</button>
          <button class="a-btn red" onclick="admQuickAdd(-10)">-$10</button>
          <button class="a-btn red" onclick="admQuickAdd(-100)">-$100</button>
        </div>
      </div>`;
  }
  else if(tab==='users'){
    body.innerHTML=`
      <div class="a-sec">
        <div class="a-sec-title" style="display:flex;justify-content:space-between;align-items:center">
          <span>👥 ALL REGISTERED ACCOUNTS</span>
          <button class="a-btn gray" style="padding:4px 9px;font-size:10px" onclick="admRefreshAllData(true)">↻ Refresh</button>
        </div>
        <div class="a-stat-grid" id="adm-users-summary" style="grid-template-columns:repeat(4,1fr);margin-bottom:10px"></div>
        <input class="a-inp" id="adm-user-search" placeholder="Search email, user ID, country, device..." value="${_admEsc(_admUserSearch)}" oninput="_admUserSearch=this.value;_renderAdmUsersList()" style="width:100%;max-width:none;margin-bottom:8px">
        <div class="adm-filter-bar">
          <button class="adm-filter-btn ${_admUserFilter==='all'?'on':''}" onclick="admSetUserFilter('all')">All</button>
          <button class="adm-filter-btn ${_admUserFilter==='active'?'on':''}" onclick="admSetUserFilter('active')">Active</button>
          <button class="adm-filter-btn ${_admUserFilter==='banned'?'on':''}" onclick="admSetUserFilter('banned')">Banned</button>
          <button class="adm-filter-btn ${_admUserFilter==='removed'?'on':''}" onclick="admSetUserFilter('removed')">Removed</button>
        </div>
        <div id="adm-users-list"></div>
      </div>`;
    _renderAdmUsersList();
  }
  else if(tab==='account'){
    body.innerHTML=`
      <div class="a-sec"><div class="a-sec-title">👤 ACCOUNT INFO</div>
        <div class="a-row"><span class="a-lbl">Email</span><input class="a-inp" id="a-email" value="${_admEsc(S.adm.email)}"></div>
        <div class="a-row"><span class="a-lbl">User ID</span><input class="a-inp" id="a-uid" value="${_admEsc(S.adm.userId)}"></div>
        <div class="a-row"><span class="a-lbl">Live Balance</span><input class="a-inp" id="a-lbal" type="number" value="${S.bals.live}"></div>
        <div class="a-row"><span class="a-lbl">Demo Balance</span><input class="a-inp" id="a-dbal" type="number" value="${S.bals.demo}"></div>
        <div class="a-row"><button class="a-btn blue" onclick="admSaveAcct()">Save</button></div>
      </div>
      <div class="a-sec"><div class="a-sec-title">📱 PAYMENT NUMBERS</div>
        <div class="a-row"><span class="a-lbl">Binance Pay</span><input class="a-inp" id="a-binance" placeholder="Binance Pay ID" value="${_admEsc(S.adm.payments['num_binance']||S.adm.payments['addr_binance']||'')}"></div>
        <div class="a-row"><span class="a-lbl">Bkash</span><input class="a-inp" id="a-bkash" placeholder="01XXXXXXXXX" value="${_admEsc(S.adm.payments['num_bkash']||'')}"></div>
        <div class="a-row"><span class="a-lbl">Nagad</span><input class="a-inp" id="a-nagad" placeholder="01XXXXXXXXX" value="${_admEsc(S.adm.payments['num_nagad']||'')}"></div>
        <div class="a-row"><span class="a-lbl">Rocket</span><input class="a-inp" id="a-rocket" placeholder="01XXXXXXXXX" value="${_admEsc(S.adm.payments['num_rocket']||'')}"></div>
        <div class="a-row" style="gap:6px"><button class="a-btn blue" onclick="admSaveNumbers()">Save Numbers</button><button class="a-btn gray" onclick="admTab('payments')">Manage Payments &amp; QR</button></div>
      </div>`;
  }
  else if(tab==='transactions'){
    var allTxs=_admGetMergedTransactions();
    var filteredTxs=allTxs.filter(function(tx){
      var st=String(tx.status||'pending').toLowerCase();
      var tp=String(tx.type||'').toLowerCase();
      if(_admTxFilter==='pending') return st==='pending';
      if(_admTxFilter==='deposit') return tp==='deposit';
      if(_admTxFilter==='withdrawal') return tp==='withdrawal';
      if(_admTxFilter==='approved') return st==='approved'||st==='confirmed'||st==='success';
      if(_admTxFilter==='rejected') return st==='rejected'||st==='failed';
      return true;
    });
    var pendingCount=allTxs.filter(function(t){ return String(t.status||'pending').toLowerCase()==='pending' && (t.type==='deposit'||t.type==='withdrawal'); }).length;
    body.innerHTML=`
      <div class="a-sec">
        <div class="a-sec-title" style="display:flex;justify-content:space-between;align-items:center">
          <span>💳 PAYMENT REQUESTS (${filteredTxs.length} / ${allTxs.length} · ${pendingCount} Pending)</span>
          <button class="a-btn gray" style="padding:4px 9px;font-size:10px" onclick="admRefreshAllData(true)">↻ Refresh</button>
        </div>
        <div class="adm-filter-bar">
          <button class="adm-filter-btn ${_admTxFilter==='all'?'on':''}" onclick="admSetTxFilter('all')">All (${allTxs.length})</button>
          <button class="adm-filter-btn ${_admTxFilter==='pending'?'on':''}" onclick="admSetTxFilter('pending')">Pending (${pendingCount})</button>
          <button class="adm-filter-btn ${_admTxFilter==='deposit'?'on':''}" onclick="admSetTxFilter('deposit')">Deposits</button>
          <button class="adm-filter-btn ${_admTxFilter==='withdrawal'?'on':''}" onclick="admSetTxFilter('withdrawal')">Withdrawals</button>
          <button class="adm-filter-btn ${_admTxFilter==='approved'?'on':''}" onclick="admSetTxFilter('approved')">Accepted</button>
          <button class="adm-filter-btn ${_admTxFilter==='rejected'?'on':''}" onclick="admSetTxFilter('rejected')">Rejected</button>
        </div>
        ${filteredTxs.length===0?'<div style="color:#4b5563;text-align:center;padding:14px;font-size:12px">No payment requests</div>':
        filteredTxs.map(function(tx){
          var txId=String(tx.id||'');
          var txIdEsc=_admEsc(txId);
          var tp=String(tx.type||'deposit').toLowerCase();
          var st=String(tx.status||'pending').toLowerCase();
          var email=tx.user_email||tx.userEmail||tx.email||'—';
          var bonusAmt=Number(tx.bonus_amount??tx.bonusAmount)||0;
          var creditedAmt=Number(tx.credited_total??tx.creditedTotal)||(Number(tx.amount||0)+bonusAmt);
          var detailLine=tp==='deposit'
            ?(tx.txid?'TxID: <b style="color:#cbd5e1">'+_admEsc(tx.txid)+'</b>':(tx.remark?_admEsc(tx.remark):''))
            :(tx.account?'Account: <b style="color:#cbd5e1">'+_admEsc(tx.account)+'</b>':'');
          var bonusInfo=(tp==='deposit' && bonusAmt>0)?(' <span style="color:#22c55e;font-size:10px">(+$'+bonusAmt.toFixed(2)+' bonus → $'+creditedAmt.toFixed(2)+')</span>'):'';
          var proofHtml=tx.proofImage
            ?('<button class="a-btn gray" style="padding:4px 8px;font-size:10px" onclick="admToggleProof(\''+txIdEsc+'\')">🖼️ Proof</button>')
            :'';
          var isDecided=(st==='approved'||st==='confirmed'||st==='success'||st==='rejected'||st==='failed');
          return `<div class="tx-row">
            <div class="tx-row-hdr">
              <div><span style="font-size:12px;font-weight:700;color:${tp==='deposit'?'var(--up)':(tp==='bonus'?'#60a5fa':'var(--gold)')}">[${_admEsc(tp.toUpperCase())}]</span><span style="color:#94a3b8;font-size:11px;margin-left:6px">${_admEsc(tx.method||'')}</span></div>
              <span style="font-size:14px;font-weight:700;color:#fff;font-family:monospace">$${Number(tx.amount||0).toFixed(2)}${bonusInfo}</span>
            </div>
            <div style="font-size:11px;color:#64748b;margin-bottom:3px">👤 ${_admEsc(email)} ${tx.user_id||tx.userId?('· ID: '+_admEsc(tx.user_id||tx.userId)):''} · ${_admEsc(tx.time||_admFmtTime(tx.createdAt))}</div>
            ${detailLine?('<div style="font-size:11px;color:#94a3b8;margin-bottom:6px">'+detailLine+'</div>'):''}
            <div class="tx-actions">
              <span class="a-badge ${_admEsc(st)}">${_admEsc(st.toUpperCase())}</span>
              ${proofHtml}
              ${!isDecided?`
                <button class="a-btn green" style="padding:5px 11px;font-size:11px" onclick="txActionById('${txIdEsc}','approved')">✓ Accept</button>
                <button class="a-btn red" style="padding:5px 11px;font-size:11px" onclick="txActionById('${txIdEsc}','rejected')">✗ Reject</button>
              `:`<span style="font-size:10px;color:#64748b">Processed</span>`}
            </div>
            ${tx.proofImage?`<div id="adm-proof-${txIdEsc}" style="display:none;margin-top:8px"><img src="${_admEsc(tx.proofImage)}" alt="Deposit proof" style="max-width:100%;max-height:220px;border-radius:8px;border:1px solid #2a3148"></div>`:''}
          </div>`;
        }).join('')}
      </div>`;
  }
  else if(tab==='payments'){
    const p=S.adm.payments||{};
    const removed=Array.isArray(p.removedMethods)?p.removedMethods:[];
    const customMethods=Array.isArray(p.customMethods)?p.customMethods:(Array.isArray(S.adm.customMethods)?S.adm.customMethods:[]);
    const allMethods=[...ALL_METHODS.popular,...ALL_METHODS.epay,...ALL_METHODS.crypto,...customMethods].filter((m,i,a)=>m&&a.findIndex(x=>x&&x.id===m.id)===i);
    const binanceRemoved=removed.includes('binance')||p.binance===false;
    const binanceNum=String((Object.prototype.hasOwnProperty.call(p,'num_binance')?p['num_binance']:(p['addr_binance']||''))||'');
    const savedBinanceQr=String(p['qr_binance']||'').trim();
    const binanceQrRemoved=p['qr_binance_removed']===true;
    const previewQr=window._admPendingBinanceQr||savedBinanceQr||(!binanceQrRemoved?_buildBinanceQrDataUri(binanceNum||'BINANCE_PAY'):'');
    const qrStatusText=window._admPendingBinanceQr
      ?'New screenshot selected — click Save Screenshot to publish'
      :(savedBinanceQr
        ?'Uploaded Binance screenshot active in main QR slot'
        :(binanceQrRemoved?'QR deleted — upload a new screenshot & Save to set QR':'Showing default QR (upload a screenshot & Save to override)'));
    window._admPendingMethodQr=window._admPendingMethodQr||{};
    body.innerHTML=`
      <div class="a-sec">
        <div class="a-sec-title" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px">
          <span>🟡 BINANCE PAY &amp; QR SCREENSHOT</span>
          <span class="a-badge ${binanceRemoved?'rejected':'approved'}">${binanceRemoved?'REMOVED':'ACTIVE'}</span>
        </div>
        <div class="adm-pay-card">
          <div class="adm-pay-card-hdr">
            <div style="font-size:12px;color:#cbd5e1;font-weight:700">Binance Pay Visibility</div>
            <div style="display:flex;gap:6px">
              ${binanceRemoved
                ?`<button type="button" class="a-btn green" style="padding:5px 11px;font-size:11px" onclick="admSetMethodRemoved('binance',false)">➕ Add Binance Pay</button>`
                :`<button type="button" class="a-btn red" style="padding:5px 11px;font-size:11px" onclick="admSetMethodRemoved('binance',true)">🗑️ Remove Binance Pay</button>`}
            </div>
          </div>
          <div style="font-size:11px;color:#94a3b8;margin-bottom:4px">Binance Pay ID / Number</div>
          <div class="adm-method-num-row" style="margin-bottom:10px">
            <input class="a-inp" id="adm-num-binance" style="flex:1;min-width:140px" placeholder="Enter Binance Pay ID or number" value="${_admEsc(binanceNum)}">
            <button type="button" class="a-btn blue" style="padding:6px 10px;font-size:11px" onclick="admUpdateMethodNumber('binance','adm-num-binance')">✓ Update</button>
            <button type="button" class="a-btn red" style="padding:6px 10px;font-size:11px" onclick="admRemoveMethodNumber('binance')">✕ Remove</button>
          </div>
          <div style="font-size:11px;color:#94a3b8;margin-bottom:6px">Binance QR Screenshot</div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
            <label for="adm-binance-qr-file" class="adm-upload-btn" style="flex:1;min-width:160px">📤 Upload Binance QR Image</label>
            <input type="file" id="adm-binance-qr-file" accept="image/*" class="adm-file-hidden" onchange="admPreviewBinanceScreenshot(this)">
          </div>
          <div class="adm-qr-box" style="position:relative">
            <button type="button" id="adm-binance-qr-del-inline" onclick="admRemoveBinanceScreenshot()" title="Delete QR" style="${previewQr?'':'display:none;'}position:absolute;top:8px;right:8px;z-index:2;border:0;border-radius:6px;background:rgba(246,70,93,.92);color:#fff;font-size:10px;font-weight:800;padding:5px 9px;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.35)">🗑️ Delete</button>
            <img id="adm-binance-qr-preview" src="${previewQr||''}" alt="Binance QR Preview" style="${previewQr?'':'display:none'}">
            <div id="adm-binance-qr-empty" style="${previewQr?'display:none':'padding:22px 10px;color:#94a3b8;font-size:12px;font-weight:600'}">🖼️ No QR Image Set</div>
            <div id="adm-binance-qr-status" style="font-size:10px;color:${window._admPendingBinanceQr?'#facc15':'#94a3b8'}">${qrStatusText}</div>
            ${!previewQr?`<button type="button" class="a-btn blue" style="margin-top:8px;padding:5px 11px;font-size:10px" onclick="admRestoreDefaultBinanceQr()">↺ Use Default QR</button>`:''}
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button type="button" class="a-btn green" style="flex:1" onclick="admSaveBinanceScreenshot()">💾 Save Screenshot</button>
            <button type="button" class="a-btn red" style="padding:7px 12px" onclick="admRemoveBinanceScreenshot()">🗑️ Delete QR</button>
          </div>
        </div>
      </div>
      <div class="a-sec"><div class="a-sec-title">➕ ADD NEW PAYMENT GATEWAY</div>
        <div class="adm-method-num-row" style="margin-bottom:6px">
          <input class="a-inp" id="adm-new-gw-name" style="flex:1;min-width:120px" placeholder="Gateway Name (e.g. Payeer, Rocket)">
          <select class="a-sel" id="adm-new-gw-cat" style="max-width:110px">
            <option value="popular">Popular</option>
            <option value="epay">E-Pay</option>
            <option value="crypto">Crypto</option>
          </select>
        </div>
        <div class="adm-method-num-row">
          <input class="a-inp" id="adm-new-gw-addr" style="flex:1;min-width:130px" placeholder="Number / Wallet Address">
          <input class="a-inp" id="adm-new-gw-min" style="max-width:84px" placeholder="$10.00" value="$10.00">
          <button type="button" class="a-btn green" style="padding:7px 12px;font-size:11px" onclick="admAddCustomGateway()">➕ Add Gateway</button>
        </div>
      </div>
      <div class="a-sec"><div class="a-sec-title">💰 PAYMENT NUMBERS &amp; METHODS (${allMethods.length})</div>
        ${allMethods.map(m=>{
          const isRemoved=removed.includes(m.id);
          const isOn=!isRemoved && p[m.id]!==false;
          const curNum=String((Object.prototype.hasOwnProperty.call(p,'num_'+m.id)?p['num_'+m.id]:(p['addr_'+m.id]||''))||'');
          const idEsc=_admEsc(m.id);
          const pendingMethodQr=String((window._admPendingMethodQr&&window._admPendingMethodQr[m.id])||'');
          const savedMethodQr=String(p['qr_'+m.id]||'').trim();
          const curMethodQr=pendingMethodQr||savedMethodQr;
          return `<div class="adm-method-item">
            <div class="adm-method-top">
              <div style="display:flex;align-items:center;gap:8px;flex:1;min-width:140px">
                <div style="width:36px;height:22px;border-radius:5px;background:${m.bg||'#1e293b'};display:flex;align-items:center;justify-content:center;flex-shrink:0"><span style="font-size:8px;font-weight:800;color:${m.clr||'#fff'}">${_admEsc(m.txt||'PAY')}</span></div>
                <span style="font-size:12px;font-weight:700;color:#e2e8f0">${_admEsc(m.name)}</span>
                <span class="a-badge ${isRemoved?'rejected':(isOn?'approved':'pending')}">${isRemoved?'REMOVED':(isOn?'ON':'OFF')}</span>
              </div>
              <div style="display:flex;align-items:center;gap:6px">
                <div class="a-sw ${isOn?'on':'off'}" onclick="toggleMethod('${idEsc}',this)"></div>
                ${isRemoved
                  ?`<button type="button" class="a-btn green" style="padding:4px 8px;font-size:10px" onclick="admSetMethodRemoved('${idEsc}',false)">➕ Add</button>`
                  :`<button type="button" class="a-btn red" style="padding:4px 8px;font-size:10px" onclick="admSetMethodRemoved('${idEsc}',true)">🗑️ Remove</button>`}
              </div>
            </div>
            <div class="adm-method-num-row">
              <input class="a-inp" id="adm-num-all-${idEsc}" style="flex:1;min-width:130px" placeholder="Number / Wallet Address" value="${_admEsc(curNum)}">
              <button type="button" class="a-btn blue" style="padding:5px 9px;font-size:10px" onclick="admUpdateMethodNumber('${idEsc}','adm-num-all-${idEsc}')">✓ Update</button>
              <button type="button" class="a-btn gray" style="padding:5px 9px;font-size:10px" onclick="admRemoveMethodNumber('${idEsc}')">✕ Remove</button>
            </div>
            <div class="adm-method-qr-row">
              <img id="adm-method-qr-img-${idEsc}" class="adm-method-qr-thumb" src="${curMethodQr||''}" alt="${_admEsc(m.name)} QR" style="${curMethodQr?'':'display:none'}">
              <span id="adm-method-qr-lbl-${idEsc}" style="font-size:10px;color:${pendingMethodQr?'#facc15':(savedMethodQr?'#34d399':'#64748b')};flex:1;min-width:90px">${pendingMethodQr?'Ready — click Save':(savedMethodQr?'QR/Image saved':'No QR image')}</span>
              <label for="adm-qr-file-${idEsc}" class="adm-upload-btn" style="padding:5px 9px;font-size:10px">📤 Upload</label>
              <input type="file" id="adm-qr-file-${idEsc}" accept="image/*" class="adm-file-hidden" onchange="admPreviewMethodQr('${idEsc}',this)">
              <button type="button" class="a-btn green" style="padding:5px 9px;font-size:10px" onclick="admSaveMethodQr('${idEsc}')">💾 Save</button>
              <button type="button" class="a-btn red" style="padding:5px 9px;font-size:10px" onclick="admRemoveMethodQr('${idEsc}')">🗑️ Delete</button>
            </div>
          </div>`;
        }).join('')}
      </div>`;
  }
  else if(tab==='trades'){
    body.innerHTML=`
      <div class="a-sec"><div class="a-sec-title">🎯 TRADE CONTROL</div>
        <div class="a-row"><span class="a-lbl">Win Rate % <span style="color:#848e9c;font-size:10px">(50=Fair)</span></span><input class="a-inp" id="a-wr" type="number" min="0" max="100" value="${S.adm.winRate||50}"></div>
        <div class="a-row"><span class="a-lbl">Force Win Streak</span><input class="a-inp" id="a-fw" type="number" min="0" value="${S.adm.forceWin}"></div>
        <div class="a-row"><span class="a-lbl">Force Loss Streak</span><input class="a-inp" id="a-fl" type="number" min="0" value="${S.adm.forceLoss}"></div>
        <div class="a-row"><button class="a-btn blue" onclick="admSaveTrades()">Apply</button></div>
      </div>
      <div class="a-sec"><div class="a-sec-title">📊 MANUAL STATS</div>
        <div class="a-row"><span class="a-lbl">Total Wins</span><input class="a-inp" id="a-wins" type="number" value="${S.wins}"></div>
        <div class="a-row"><span class="a-lbl">Total Losses</span><input class="a-inp" id="a-losses" type="number" value="${S.losses}"></div>
        <div class="a-row" style="gap:6px"><button class="a-btn blue" onclick="admSetStats()">Set</button><button class="a-btn red" onclick="admClearTrades()">Clear All</button></div>
      </div>`;
  }
  else if(tab==='signals'){
    body.innerHTML=`
      <div class="a-sec"><div class="a-sec-title">🎯 ADD SIGNAL</div>
        <div class="a-row"><span class="a-lbl">Asset</span><input class="a-inp" id="s-asset" placeholder="EUR/NZD (OTC)"></div>
        <div class="a-row"><span class="a-lbl">Direction</span><select class="a-sel" id="s-dir"><option value="up">UP ▲</option><option value="down">DOWN ▼</option></select></div>
        <div class="a-row"><span class="a-lbl">Confidence (%)</span><input class="a-inp" id="s-conf" type="number" value="85" min="1" max="100"></div>
        <div class="a-row"><span class="a-lbl">Expiry</span><input class="a-inp" id="s-time" value="2 min"></div>
        <div class="a-row"><button class="a-btn green" onclick="admAddSignal()">Add Signal</button></div>
      </div>
      <div class="a-sec"><div class="a-sec-title">📋 ACTIVE SIGNALS (${S.adm.signals.length})</div>
        ${S.adm.signals.map((s,i)=>`
          <div class="a-trade-row">
            <span style="color:${s.dir==='up'?'var(--up)':'var(--down)'}">${s.dir.toUpperCase()}</span>
            <span style="color:#94a3b8;flex:1;margin:0 8px;font-size:11px">${s.asset}</span>
            <span style="color:#888;font-size:11px">${s.conf}%</span>
            <button class="a-btn red" style="padding:2px 8px;font-size:10px;margin-left:6px" onclick="admRemoveSignal(${i})">✕</button>
          </div>`).join('')||'<div style="color:#4b5563;text-align:center;padding:8px;font-size:12px">No signals</div>'}
      </div>`;
  }
  else if(tab==='notifs'){
    body.innerHTML=`
      <div class="a-sec"><div class="a-sec-title">📢 SEND NOTIFICATION</div>
        <div class="a-row"><span class="a-lbl">Title</span><input class="a-inp" id="n-title" placeholder="Notification title"></div>
        <div class="a-row"><span class="a-lbl">Body</span><textarea class="a-inp" id="n-body" style="resize:vertical;min-height:60px" placeholder="Message..."></textarea></div>
        <div class="a-row"><span class="a-lbl">Icon</span><input class="a-inp" id="n-icon" value="📢" style="max-width:70px"></div>
        <div class="a-row" style="gap:6px"><button class="a-btn blue" onclick="admSendNotif()">Send</button><button class="a-btn red" onclick="admClearNotifs()">Clear All</button></div>
      </div>
      <div class="a-sec"><div class="a-sec-title">📋 SENT (${S.adm.notifications.length})</div>
        ${S.adm.notifications.map((n,i)=>`
          <div class="notif-adm-row">
            <div style="display:flex;justify-content:space-between;align-items:flex-start">
              <div style="flex:1"><span style="font-size:14px">${n.icon||'📢'}</span><span style="font-size:12px;font-weight:700;color:#fff;margin-left:4px">${n.title}</span></div>
              <button class="a-btn red" style="padding:2px 6px;font-size:10px;flex-shrink:0" onclick="admRemoveNotif(${i})">✕</button>
            </div>
            <div style="font-size:11px;color:#64748b;margin-top:4px">${(n.body||'').substring(0,80)}</div>
          </div>`).join('')||'<div style="color:#4b5563;text-align:center;padding:10px;font-size:12px">No notifications</div>'}
      </div>`;
  }
  else if(tab==='support'){
    const contacts=S.adm.supportContacts||[];
    body.innerHTML=`
      <div class="a-sec"><div class="a-sec-title">📞 ADD SUPPORT CONTACT</div>
        <div class="a-row"><span class="a-lbl">Type</span><select class="a-inp" id="sc-type" style="flex:1;cursor:pointer"><option value="email">📧 Email</option><option value="whatsapp">💬 WhatsApp</option><option value="telegram">✈️ Telegram</option><option value="live">🎧 Live Chat</option></select></div>
        <div class="a-row"><span class="a-lbl">Label</span><input class="a-inp" id="sc-label" placeholder="e.g. 24/7 Support" style="flex:1"></div>
        <div class="a-row"><span class="a-lbl">Value / Link</span><input class="a-inp" id="sc-value" placeholder="email@example.com or +8801XXXXXXXX" style="flex:1"></div>
        <div class="a-row"><button class="a-btn green" style="flex:1" onclick="admAddSupport()">➕ Add Contact</button></div>
      </div>
      <div class="a-sec"><div class="a-sec-title">📋 CONTACTS (${contacts.length})</div>
        ${contacts.map((c,i)=>`
          <div style="background:#0f172a;border:1px solid #1f2937;border-radius:8px;padding:10px 12px;margin-bottom:7px;display:flex;align-items:center;gap:10px">
            <div style="font-size:22px;flex-shrink:0">${c.type==='email'?'📧':c.type==='whatsapp'?'💬':c.type==='telegram'?'✈️':'🎧'}</div>
            <div style="flex:1"><div style="font-size:13px;font-weight:700;color:#fff">${c.label}</div><div style="font-size:11px;color:#60a5fa;margin-top:2px;font-family:monospace">${c.value}</div></div>
            <button class="a-btn red" style="padding:3px 8px;font-size:10px" onclick="admRemoveSupport(${i})">✕</button>
          </div>`).join('')||'<div style="color:#4b5563;text-align:center;padding:12px;font-size:12px">No contacts</div>'}
      </div>`;
  }
  else if(tab==='banners'){
    body.innerHTML=`
      <div class="a-sec"><div class="a-sec-title">🎨 ADD BANNER</div>
        <div class="a-row"><span class="a-lbl">Text (HTML ok)</span><input class="a-inp" id="b-text" placeholder='Get a <b>50% bonus</b>!'></div>
        <div class="a-row"><span class="a-lbl">Badge Text</span><input class="a-inp" id="b-pct" placeholder="50%" value="50%"></div>
        <div class="a-row"><span class="a-lbl">BG Colors</span><input class="a-inp" id="b-color" placeholder="#0d2e1a,#1a4a2a" value="#0d2e1a,#1a4a2a"></div>
        <div class="a-row"><button class="a-btn green" onclick="admAddBanner()">Add Banner</button></div>
      </div>
      <div class="a-sec"><div class="a-sec-title">📋 BANNERS</div>
        ${S.adm.banners.map((b,i)=>`
          <div class="banner-adm-row">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <div class="a-sw ${b.active?'on':'off'}" onclick="toggleBanner(${i},this)"></div>
              <button class="a-btn red" style="padding:3px 8px;font-size:11px" onclick="admRemoveBanner(${i})">✕</button>
            </div>
            <div class="banner-preview" style="background:linear-gradient(90deg,${b.color||'#0d2e1a,#1a4a2a'})">${b.text||''} <span style="background:rgba(0,0,0,.3);padding:2px 8px;border-radius:4px">${b.pct||''}</span></div>
          </div>`).join('')||'<div style="color:#4b5563;text-align:center;padding:10px;font-size:12px">No banners</div>'}
      </div>`;
  }
  else if(tab==='controls'){
    const p=S.adm.payments||{};
    let codes=[];
    const seen={}; codes=codes.filter(x=>{const v=Number(x.value);if(seen[v])return false;seen[v]=1;return true;});
    body.innerHTML=`
      <div class="a-sec"><div class="a-sec-title">⚙️ APP CONTROLS</div>
        <div class="a-tog-row"><div><div class="a-tog-lbl">Has Deposited (unlock withdrawal)</div></div><div class="a-sw ${S.hadDeposit?'on':'off'}" onclick="toggleHadDeposit(this)"></div></div>
      </div>
      <div class="a-sec">
        <div class="a-sec-title">💰 DEPOSIT BONUS %</div>
        <div style="font-size:11px;color:#64748b;margin-bottom:8px">Write the percentage and turn ON the switch. Nothing is active until ON.</div>
        <div style="display:flex;align-items:center;gap:8px;background:#0f172a;border:1px solid #1f2937;border-radius:8px;padding:7px 9px">
          <input class="a-inp" id="adm-new-bonus-pct" type="number" min="1" max="1000" step="1" value="${Number(S.adm.depositBonusPct)||''}" placeholder="%" style="width:68px;max-width:68px;height:30px;padding:4px 7px;text-align:center;font-weight:800">
          <span style="font-size:11px;color:#94a3b8;flex:1">Deposit bonus percentage</span>
          <div class="a-sw ${S.adm.depositBonusOn===true?'on':'off'}" onclick="toggleAdmDepositBonus(this)"></div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;margin-top:7px;background:#0f172a;border:1px solid #1f2937;border-radius:8px;padding:7px 9px">
          <b style="font-size:11px;color:#dbeafe;flex:1">USER DEPOSIT BONUS BANNER %</b>
          <span style="font-size:13px;color:#fff;font-weight:800">${Number(S.adm.depositBonusPct)||''}%</span>
          <div class="a-sw ${S.adm.depositBonusOn===true?'on':'off'}" onclick="toggleAdmDepositBonus(this)"></div>
        </div>
      </div>
      <div class="a-sec"><div class="a-sec-title">🗑️ DATA MANAGEMENT</div>
        <div class="a-row" style="gap:6px"><button class="a-btn red" onclick="admClearAll()">Clear All Data</button><button class="a-btn gray" onclick="saveS();toast('Saved!','up')">💾 Save</button></div>
      </div>`;
  }
  else if(tab==='payout'){
    body.innerHTML=`
      <div class="a-sec"><div class="a-sec-title">% GLOBAL PAYOUT RANGE</div>
        <div class="a-row"><span class="a-lbl">Min Payout (%)</span><input class="a-inp" id="p-min" type="number" value="${S.adm.minPay}"></div>
        <div class="a-row"><span class="a-lbl">Max Payout (%)</span><input class="a-inp" id="p-max" type="number" value="${S.adm.maxPay}"></div>
        <div class="a-row"><button class="a-btn blue" onclick="admSetPayout()">Apply to All Assets</button></div>
        <div style="font-size:11px;color:#64748b;margin-top:8px;line-height:1.6">✅ এই রেঞ্জ সব ক্যাটাগরিতে (currencies, crypto, commodities, stocks) প্রযোজ্য হবে।</div>
      </div>
      <div class="a-sec"><div class="a-sec-title">📋 ASSET PAYOUT OVERRIDE</div>
        ${ASSETS.currencies.slice(0,8).map((a,i)=>`
          <div class="a-row">
            <span class="a-lbl" style="font-size:11px;min-width:100px">${a.name.substring(0,12)}..</span>
            <input class="a-inp" id="ap-${i}" type="number" value="${a.pay}" style="max-width:65px">
            <button class="a-btn gray" style="padding:6px 10px;font-size:11px" onclick="admSetAssetPay(${i})">Set</button>
          </div>`).join('')}
      </div>`;
  }
}

function admSaveAcct(){
  const e=document.getElementById('a-email').value.trim();
  const u=document.getElementById('a-uid').value.trim();
  const l=parseFloat(document.getElementById('a-lbal').value)||0;
  const d=parseFloat(document.getElementById('a-dbal').value)||10000;
  if(e) S.adm.email=e;
  if(u) S.adm.userId=u;
  S.bals.live=l; S.bals.demo=d;
  STORE.liveBalUpdatedAt=Date.now(); STORE.balanceUpdatedAt=STORE.liveBalUpdatedAt;
  updateBal(); saveS();
  var targetEmail=normalizeLoginEmail(STORE.currentUserEmail||STORE.loggedIn||S.adm.email||'');
  if(targetEmail && targetEmail!=='user@example.com'){
    _saveLocalUserBalance(targetEmail, l, d, STORE.liveBalUpdatedAt);
    _updateLocalUserRecord(targetEmail, function(rec){ rec.liveBal=l; rec.demoBal=d; if(u) rec.userId=u; return rec; });
    _qxApi('/api/admin/user-action','POST',{key:uKey(targetEmail),action:'balance',liveBal:l,demoBal:d},true).catch(function(){});
  }
  toast('Account saved','up');
}
async function admSaveNumbers(){
  S.adm.payments=S.adm.payments||{};
  const pairs=[['binance','a-binance'],['bkash','a-bkash'],['nagad','a-nagad'],['rocket','a-rocket']];
  pairs.forEach(function(pair){
    const id=pair[0], inp=document.getElementById(pair[1]);
    if(!inp) return;
    const val=inp.value.trim();
    S.adm.payments['num_'+id]=val;
    S.adm.payments['addr_'+id]=val;
    if(Object.prototype.hasOwnProperty.call(ADDRESSES,id)) ADDRESSES[id]=val;
  });
  saveS();
  _refreshOpenPaymentViews();
  await sbSaveAdminSettings();
  toast('Payment numbers updated!','up');
}
async function admUpdateMethodNumber(id, inputId){
  id=String(id||'').trim(); if(!id) return;
  const inp=document.getElementById(inputId||('adm-num-all-'+id))||document.getElementById('adm-num-'+id);
  const val=inp?inp.value.trim():'';
  if(!val){ toast('Enter a payment number / address first','down'); return; }
  S.adm.payments=S.adm.payments||{};
  S.adm.payments['num_'+id]=val;
  S.adm.payments['addr_'+id]=val;
  if(Object.prototype.hasOwnProperty.call(ADDRESSES,id)) ADDRESSES[id]=val;
  saveS();
  _refreshOpenPaymentViews();
  if(document.getElementById('adm')?.classList.contains('open')) renderAdm('payments');
  toast(id+' number updated!','up');
  sbSaveAdminSettings().catch(function(){});
}
async function admRemoveMethodNumber(id){
  id=String(id||'').trim(); if(!id) return;
  S.adm.payments=S.adm.payments||{};
  S.adm.payments['num_'+id]='';
  S.adm.payments['addr_'+id]='';
  if(Object.prototype.hasOwnProperty.call(ADDRESSES,id)) ADDRESSES[id]='';
  saveS();
  _refreshOpenPaymentViews();
  if(document.getElementById('adm')?.classList.contains('open')) renderAdm('payments');
  toast(id+' number removed!','info');
  sbSaveAdminSettings().catch(function(){});
}
async function admSetMethodRemoved(id, removed){
  id=String(id||'').trim(); if(!id) return;
  S.adm.payments=S.adm.payments||{};
  let list=Array.isArray(S.adm.payments.removedMethods)?S.adm.payments.removedMethods.slice():[];
  if(removed){
    if(!list.includes(id)) list.push(id);
    S.adm.payments[id]=false;
  }else{
    list=list.filter(function(x){ return x!==id; });
    S.adm.payments[id]=true;
  }
  S.adm.payments.removedMethods=list;
  saveS();
  _refreshOpenPaymentViews();
  if(document.getElementById('adm')?.classList.contains('open')) renderAdm('payments');
  toast((removed?'Removed ':'Added ')+id, removed?'info':'up');
  sbSaveAdminSettings().catch(function(){});
}
async function admPreviewBinanceScreenshot(input){
  const file=input&&input.files&&input.files[0];
  if(!file) return;
  try{
    const dataUrl=await _admCompressQrFile(file,560,0.8);
    window._admPendingBinanceQr=dataUrl;
    window._admPendingMethodQr=window._admPendingMethodQr||{};
    window._admPendingMethodQr['binance']=dataUrl;
    const img=document.getElementById('adm-binance-qr-preview');
    if(img){ img.src=dataUrl; img.style.display=''; }
    const emptyEl=document.getElementById('adm-binance-qr-empty');
    if(emptyEl) emptyEl.style.display='none';
    const delInline=document.getElementById('adm-binance-qr-del-inline');
    if(delInline) delInline.style.display='';
    const st=document.getElementById('adm-binance-qr-status');
    if(st){ st.textContent='New screenshot ready — click Save Screenshot to publish'; st.style.color='#facc15'; }
    toast('Screenshot selected! Click Save Screenshot.','info');
  }catch(e){
    toast('Could not load screenshot image','down');
  }
}
async function admSaveBinanceScreenshot(){
  const pending=window._admPendingBinanceQr;
  if(!pending){
    const fileInp=document.getElementById('adm-binance-qr-file');
    if(fileInp&&fileInp.files&&fileInp.files[0]){
      await admPreviewBinanceScreenshot(fileInp);
    }
  }
  const finalQr=window._admPendingBinanceQr;
  if(!finalQr){
    toast('Please upload a Binance screenshot first','down');
    return;
  }
  S.adm.payments=S.adm.payments||{};
  S.adm.payments['qr_binance']=finalQr;
  S.adm.payments['qr_binance_removed']=false;
  window._admPendingBinanceQr='';
  const fileInp=document.getElementById('adm-binance-qr-file');
  if(fileInp) fileInp.value='';
  saveS();
  _refreshOpenPaymentViews();
  if(document.getElementById('adm')?.classList.contains('open')) renderAdm('payments');
  toast('Binance screenshot saved to main QR!','up');
  sbSaveAdminSettings().catch(function(){});
}
async function admRemoveBinanceScreenshot(){
  S.adm.payments=S.adm.payments||{};
  S.adm.payments['qr_binance']='';
  S.adm.payments['qr_binance_removed']=true;
  window._admPendingBinanceQr='';
  const fileInp=document.getElementById('adm-binance-qr-file');
  if(fileInp) fileInp.value='';
  saveS();
  _refreshOpenPaymentViews();
  if(document.getElementById('adm')?.classList.contains('open')) renderAdm('payments');
  toast('Binance QR deleted! Upload a new one anytime.','info');
  sbSaveAdminSettings().catch(function(){});
}
async function admRestoreDefaultBinanceQr(){
  S.adm.payments=S.adm.payments||{};
  S.adm.payments['qr_binance']='';
  S.adm.payments['qr_binance_removed']=false;
  window._admPendingBinanceQr='';
  saveS();
  _refreshOpenPaymentViews();
  if(document.getElementById('adm')?.classList.contains('open')) renderAdm('payments');
  toast('Default Binance QR restored!','up');
  sbSaveAdminSettings().catch(function(){});
}
async function admPreviewMethodQr(id, input){
  id=String(id||'').trim();
  const file=input&&input.files&&input.files[0];
  if(!id||!file) return;
  try{
    const dataUrl=await _admCompressQrFile(file,560,0.8);
    window._admPendingMethodQr=window._admPendingMethodQr||{};
    window._admPendingMethodQr[id]=dataUrl;
    if(id==='binance') window._admPendingBinanceQr=dataUrl;
    const img=document.getElementById('adm-method-qr-img-'+id);
    if(img){ img.src=dataUrl; img.style.display=''; }
    const lbl=document.getElementById('adm-method-qr-lbl-'+id);
    if(lbl){ lbl.textContent='Ready — click Save'; lbl.style.color='#facc15'; }
    toast(id+' image ready — click Save','info');
  }catch(e){
    toast('Could not load image','down');
  }
}
async function admSaveMethodQr(id){
  id=String(id||'').trim(); if(!id) return;
  window._admPendingMethodQr=window._admPendingMethodQr||{};
  if(!window._admPendingMethodQr[id]){
    const fileInp=document.getElementById('adm-qr-file-'+id);
    if(fileInp&&fileInp.files&&fileInp.files[0]){
      await admPreviewMethodQr(id,fileInp);
    }
  }
  const finalQr=window._admPendingMethodQr[id];
  if(!finalQr){
    toast('Please upload an image first','down');
    return;
  }
  S.adm.payments=S.adm.payments||{};
  S.adm.payments['qr_'+id]=finalQr;
  if(id==='binance'){ S.adm.payments['qr_binance_removed']=false; window._admPendingBinanceQr=''; }
  delete window._admPendingMethodQr[id];
  const fileInp=document.getElementById('adm-qr-file-'+id);
  if(fileInp) fileInp.value='';
  saveS();
  _refreshOpenPaymentViews();
  if(document.getElementById('adm')?.classList.contains('open')) renderAdm('payments');
  toast(id+' QR/Image saved!','up');
  sbSaveAdminSettings().catch(function(){});
}
async function admRemoveMethodQr(id){
  id=String(id||'').trim(); if(!id) return;
  S.adm.payments=S.adm.payments||{};
  S.adm.payments['qr_'+id]='';
  if(id==='binance'){ S.adm.payments['qr_binance_removed']=true; window._admPendingBinanceQr=''; }
  if(window._admPendingMethodQr) delete window._admPendingMethodQr[id];
  const fileInp=document.getElementById('adm-qr-file-'+id);
  if(fileInp) fileInp.value='';
  saveS();
  _refreshOpenPaymentViews();
  if(document.getElementById('adm')?.classList.contains('open')) renderAdm('payments');
  toast(id+' QR/Image deleted!','info');
  sbSaveAdminSettings().catch(function(){});
}
function admAddCustomGateway(){
  const nameEl=document.getElementById('adm-new-gw-name');
  const catEl=document.getElementById('adm-new-gw-cat');
  const addrEl=document.getElementById('adm-new-gw-addr');
  const minEl=document.getElementById('adm-new-gw-min');
  const name=nameEl?nameEl.value.trim():'';
  if(!name){ toast('Enter gateway name first','down'); return; }
  const category=catEl?String(catEl.value||'popular'):'popular';
  const addr=addrEl?addrEl.value.trim():'';
  const rawMin=minEl?minEl.value.trim():'$10.00';
  const min=rawMin?(rawMin.startsWith('$')?rawMin:'$'+rawMin):'$10.00';
  const slug=name.toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'')||('gw_'+Date.now());
  const id='custom_'+slug+'_'+String(Date.now()).slice(-4);
  const txt=name.replace(/[^a-zA-Z0-9]/g,'').slice(0,4).toUpperCase()||'PAY';
  const gw={id,name,category,min,address:addr,bg:'#1769ff',clr:'#fff',txt,rate:1,cur:'USD'};
  S.adm.payments=S.adm.payments||{};
  const list=Array.isArray(S.adm.payments.customMethods)?S.adm.payments.customMethods.slice():[];
  list.push(gw);
  S.adm.payments.customMethods=list;
  S.adm.customMethods=list;
  S.adm.payments[id]=true;
  if(addr){ S.adm.payments['num_'+id]=addr; S.adm.payments['addr_'+id]=addr; }
  S.adm.payments['min_'+id]=min;
  saveS();
  _refreshOpenPaymentViews();
  if(document.getElementById('adm')?.classList.contains('open')) renderAdm('payments');
  toast(name+' gateway added!','up');
  sbSaveAdminSettings().catch(function(){});
}
function admQuickAdd(amt){
  var now=Date.now();
  S.bals.live=Math.max(0, Math.round((S.bals.live+amt)*100)/100);
  STORE.liveBalUpdatedAt=now; STORE.balanceUpdatedAt=now; STORE.adminBalUpdatedAt=now;
  updateBal(); saveS();
  var targetEmail=normalizeLoginEmail(STORE.currentUserEmail||STORE.loggedIn||S.adm.email||'');
  if(targetEmail && targetEmail!=='user@example.com'){
    _saveLocalUserBalance(targetEmail, S.bals.live, S.bals.demo, now);
    _updateLocalUserRecord(targetEmail, function(rec){ rec.liveBal=S.bals.live; return rec; });
    _markAdminLocalLiveBalance(targetEmail, S.bals.live, now);
    _qxApi('/api/admin/user-action','POST',{key:uKey(targetEmail),action:'balance',liveBal:S.bals.live,demoBal:S.bals.demo},true).catch(function(){});
  }
  toast((amt>0?'+':'')+amt+' → $'+S.bals.live.toFixed(2),'up');
}
function admSaveTrades(){
  S.adm.winRate=parseInt(document.getElementById('a-wr').value)||50;
  S.adm.forceWin=parseInt(document.getElementById('a-fw').value)||0;
  S.adm.forceLoss=parseInt(document.getElementById('a-fl').value)||0;
  saveS(); toast('Trade settings applied','up');
}
function admSetStats(){
  S.wins=parseInt(document.getElementById('a-wins').value)||0;
  S.losses=parseInt(document.getElementById('a-losses').value)||0;
  updateAnalytics(); saveS(); toast('Stats updated','up');
}
function admClearTrades(){ S.openTrades=[]; S.closedTrades=[]; S.wins=0; S.losses=0; S.dailyAnalytics=_newDailyAnalytics(); STORE.dailyAnalytics=JSON.stringify(S.dailyAnalytics); updateBal(); renderTrades('all'); renderAdm('trades'); toast('Trades cleared','info'); }

async function txActionById(txId, status){
  txId=String(txId||'');
  if(!txId || _admTxBusy[txId]) return;
  var all=_admGetMergedTransactions();
  var tx=all.find(function(t){ return String(t.id)===txId; });
  if(!tx){ toast('Transaction not found','down'); return; }
  var curStatus=String(tx.status||'pending').toLowerCase();
  if(curStatus==='approved'||curStatus==='confirmed'||curStatus==='success'||curStatus==='rejected'||curStatus==='failed'){
    toast('Request already processed ('+curStatus+')','info');
    return;
  }
  _admTxBusy[txId]=true;
  var email=normalizeLoginEmail(tx.user_email||tx.userEmail||tx.email||'');
  var tp=String(tx.type||'deposit').toLowerCase();
  var amt=Math.max(0,Number(tx.amount)||0);
  var bonusAmt=Math.max(0,Number(tx.bonus_amount??tx.bonusAmount)||0);
  var creditAmt=tp==='deposit'?(Number(tx.credited_total??tx.creditedTotal)||(amt+bonusAmt)):amt;
  creditAmt=Math.round(creditAmt*100)/100;
  var now=Date.now();
  var srvUpdatedBal=null;
  var srvDone=false;
  try{
    var srvAct=await _qxApi('/api/admin/tx-action','POST',{txId:txId,status:status},true);
    if(srvAct.status===404){
      await _qxApi('/api/tx','POST',Object.assign({},tx,{user_email:email||tx.user_email||'',userEmail:email||tx.userEmail||''}),true);
      srvAct=await _qxApi('/api/admin/tx-action','POST',{txId:txId,status:status},true);
    }
    if(srvAct.ok && srvAct.data && srvAct.data.ok){
      srvDone=true;
      srvUpdatedBal=srvAct.data.balance||null;
    }else if(srvAct.isJson && srvAct.status===409){
      toast((srvAct.data&&srvAct.data.error)||'Request already processed','info');
      await admRefreshAllData(false);
      return;
    }

    if(fbDb && _fbRtdbAlive === true){
      try{
        var key=email?uKey(email):'';
        var nextTx=Object.assign({},tx,{status:status,reviewedAt:now,reviewedBy:ADM_USER});
        if(key && ((status==='approved' && tp==='deposit' && creditAmt>0) || (status==='rejected' && tp==='withdrawal' && amt>0))){
          var delta=(status==='approved' && tp==='deposit')?creditAmt:amt;
          var opKey=(tp==='deposit'?'adm_dep_':'adm_wit_refund_')+txId.replace(/[^a-zA-Z0-9_\-]/g,'_');
          var seedLive=0, seedDemo=10000;
          try{
            var seedSnap=await _fbWithTimeout(fbDb.ref('qx_users_data/'+key+'/payload').get(), 2500);
            if(seedSnap.exists()){
              var sp=seedSnap.val()||{};
              if(Number.isFinite(Number(sp.liveBal))) seedLive=Math.max(0,Number(sp.liveBal));
              if(Number.isFinite(Number(sp.demoBal))) seedDemo=Math.max(0,Number(sp.demoBal));
            }
          }catch(_eSeed){}
          var balRef=fbDb.ref('qx_user_balances/'+key);
          var txRes=await _fbWithTimeout(balRef.transaction(function(cur){
            cur=cur||{};
            var tradeOps=(cur.tradeOps && typeof cur.tradeOps==='object')?Object.assign({},cur.tradeOps):{};
            if(tradeOps[opKey]) return cur;
            var live=Number(cur.liveBal); if(!Number.isFinite(live)) live=seedLive;
            var demo=Number(cur.demoBal); if(!Number.isFinite(demo)) demo=seedDemo;
            tradeOps[opKey]={delta:delta,acc:'live',at:now,by:ADM_USER};
            return Object.assign({},cur,{
              liveBal:Math.round((live+delta)*100)/100,
              demoBal:Math.round(demo*100)/100,
              liveBalUpdatedAt:now,
              demoBalUpdatedAt:Number(cur.demoBalUpdatedAt)||now,
              balanceUpdatedAt:now,
              source:'admin',
              updatedAt:now,
              tradeOps:tradeOps
            });
          }), 3000);
          var finalLive=(txRes && txRes.snapshot && txRes.snapshot.exists())?Number(txRes.snapshot.val().liveBal):NaN;
          var payloadUpdates={};
          if(Number.isFinite(finalLive)){
            payloadUpdates['qx_users_data/'+key+'/payload/liveBal']=finalLive;
            payloadUpdates['qx_users_data/'+key+'/payload/liveBalUpdatedAt']=now;
            payloadUpdates['qx_users_data/'+key+'/payload/balanceUpdatedAt']=now;
            payloadUpdates['qx_users_data/'+key+'/payload/balanceSource']='admin';
          }
          if(status==='approved' && tp==='deposit'){
            payloadUpdates['qx_users_data/'+key+'/payload/hadDeposit']=true;
          }
          payloadUpdates['qx_all_transactions/'+txId+'/status']=status;
          payloadUpdates['qx_all_transactions/'+txId+'/reviewedAt']=now;
          payloadUpdates['qx_all_transactions/'+txId+'/reviewedBy']=ADM_USER;
          payloadUpdates['qx_user_transactions/'+key+'/'+txId]=Object.assign({},nextTx,{user_email:email});
          await _fbWithTimeout(fbDb.ref().update(payloadUpdates), 3000);
          if(status==='approved' && tp==='deposit' && typeof _creditReferralRewardForFirstDeposit==='function'){
            _creditReferralRewardForFirstDeposit(email, nextTx).catch(function(){});
          }
        }else{
          var up={};
          up['qx_all_transactions/'+txId+'/status']=status;
          up['qx_all_transactions/'+txId+'/reviewedAt']=now;
          up['qx_all_transactions/'+txId+'/reviewedBy']=ADM_USER;
          if(key) up['qx_user_transactions/'+key+'/'+txId]=Object.assign({},nextTx,{user_email:email});
          await _fbWithTimeout(fbDb.ref().update(up), 3000);
        }
      }catch(_eFbTxAct){
        if(_fbIsTransportError(_eFbTxAct)){ _fbRtdbAlive=false; fbEnabled=false; }
      }
    }

    // Always update durable local ledger, per-user local balance, and user cache
    _updateGlobalLocalTxStatus(txId, status, { reviewedAt: now, reviewedBy: ADM_USER });
    var curEmail=normalizeLoginEmail(STORE.currentUserEmail||STORE.loggedIn||'');
    var targetLiveBal=NaN;
    if(email){
      var uHistory=_loadPaymentHistoryCache(email);
      var foundInHistory=false;
      uHistory=uHistory.map(function(item){
        if(item && String(item.id)===txId){
          foundInHistory=true;
          return Object.assign({}, item, { status: status, reviewedAt: now, reviewedBy: ADM_USER });
        }
        return item;
      });
      if(!foundInHistory) uHistory.unshift(Object.assign({}, tx, { status: status, reviewedAt: now, reviewedBy: ADM_USER }));
      _savePaymentHistoryCache(email, uHistory);

      targetLiveBal = (srvUpdatedBal && Number.isFinite(Number(srvUpdatedBal.liveBal)))
        ? Number(srvUpdatedBal.liveBal)
        : NaN;
      var appliedKey='qx_applied_dep_ops_'+uKey(email);
      var appliedOps={};
      try{ appliedOps=JSON.parse(localStorage.getItem(appliedKey)||'{}')||{}; }catch(_eOps){ appliedOps={}; }
      if(!Number.isFinite(targetLiveBal)){
        var lBals=_loadLocalBalancesMap(), uK=uKey(email);
        var localUsersList=getUsers()||[];
        var luMatch=localUsersList.find(function(u){ return normalizeLoginEmail(u.email)===email; });
        var savedLiveDirect=_getSavedLiveBalance(email, NaN);
        var baseLive=Number.isFinite(savedLiveDirect)
          ? savedLiveDirect
          : (Number.isFinite(Number(lBals[uK]&&lBals[uK].liveBal))
            ? Number(lBals[uK].liveBal)
            : (luMatch ? Number(luMatch.liveBal)||0 : 0));
        if(curEmail && curEmail===email && Number.isFinite(Number(S.bals&&S.bals.live))){
          baseLive=Math.max(baseLive, Number(S.bals.live)||0);
        }
        if(status==='approved' && tp==='deposit' && !appliedOps[txId]){
          targetLiveBal=Math.round((baseLive+creditAmt)*100)/100;
        }else if(status==='rejected' && tp==='withdrawal' && !appliedOps[txId]){
          targetLiveBal=Math.round((baseLive+amt)*100)/100;
        }else{
          targetLiveBal=baseLive;
        }
      }
      if((status==='approved' && tp==='deposit') || (status==='rejected' && tp==='withdrawal')){
        appliedOps[txId]=now;
        try{ localStorage.setItem(appliedKey, JSON.stringify(appliedOps)); }catch(_eSaveOps){}
      }
      var effectiveAdminTs=(srvUpdatedBal && Number(srvUpdatedBal.adminCreditedAt)) || (srvUpdatedBal && Number(srvUpdatedBal.liveBalUpdatedAt)) || now;
      _saveLocalUserBalance(email, targetLiveBal, (srvUpdatedBal&&Number.isFinite(Number(srvUpdatedBal.demoBal)))?Number(srvUpdatedBal.demoBal):undefined, effectiveAdminTs);
      _updateLocalUserRecord(email, function(rec){
        rec.liveBal=targetLiveBal;
        if(status==='approved' && tp==='deposit') rec.hadDeposit=true;
        return rec;
      });
      _markAdminLocalLiveBalance(email, targetLiveBal, effectiveAdminTs, status==='approved' && tp==='deposit');
    }

    var localIdx=(S.transactions||[]).findIndex(function(t){ return String(t.id)===txId; });
    if(localIdx>=0) S.transactions[localIdx].status=status;
    if(curEmail && email && curEmail===email){
      if(Number.isFinite(targetLiveBal)){
        S.bals.live=targetLiveBal;
      }else if(srvUpdatedBal && Number.isFinite(Number(srvUpdatedBal.liveBal))){
        S.bals.live=Number(srvUpdatedBal.liveBal);
      }
      if(status==='approved' && tp==='deposit') S.hadDeposit=true;
      var curStamp=(srvUpdatedBal && (Number(srvUpdatedBal.adminCreditedAt)||Number(srvUpdatedBal.liveBalUpdatedAt))) || now;
      STORE.liveBal=S.bals.live;
      STORE.liveBalUpdatedAt=Math.max(Number(STORE.liveBalUpdatedAt)||0, curStamp);
      STORE.balanceUpdatedAt=Math.max(Number(STORE.balanceUpdatedAt)||0, curStamp);
      STORE.adminBalUpdatedAt=Math.max(Number(STORE.adminBalUpdatedAt)||0, curStamp);
      STORE.hadDeposit=S.hadDeposit;
      _savePaymentHistoryCache(curEmail, S.transactions);
      saveS();
      updateBal();
      updateWithdrawalSection();
      renderPaymentsPage();
      renderWithdrawalRecent();
    }
    (_admAllTransactions||[]).forEach(function(t){ if(t && String(t.id)===txId) t.status=status; });
    if(status==='approved' && tp==='deposit') toast('✓ Deposit accepted: +$'+creditAmt.toFixed(2),'up');
    else if(status==='rejected' && tp==='withdrawal') toast('✗ Withdrawal rejected: refunded $'+amt.toFixed(2),'info');
    else if(status==='approved') toast('✓ Withdrawal accepted ($'+amt.toFixed(2)+')','up');
    else toast('✗ Request rejected','info');
    await admRefreshAllData(false);
    if(document.getElementById('adm')?.classList.contains('open')) renderAdm(_admActiveTab);
  }catch(e){
    console.warn('[ADM] txActionById error:',e&&e.message||e);
    toast('Action failed: '+(e&&e.message||'Error'),'down');
  }finally{
    delete _admTxBusy[txId];
  }
}

function txAction(i, status){
  if(!S.transactions[i]) return;
  txActionById(S.transactions[i].id, status);
}
async function toggleMethod(id, el){
  S.adm.payments=S.adm.payments||{};
  const nextOn=!(S.adm.payments[id]!==false);
  S.adm.payments[id]=nextOn;
  if(nextOn && Array.isArray(S.adm.payments.removedMethods)){
    S.adm.payments.removedMethods=S.adm.payments.removedMethods.filter(function(x){ return x!==id; });
  }
  if(el) el.className='a-sw '+(nextOn?'on':'off');
  saveS();
  _refreshOpenPaymentViews();
  if(document.getElementById('adm')?.classList.contains('open')) renderAdm('payments');
  toast(id+': '+(nextOn?'ON':'OFF'),'info');
  sbSaveAdminSettings().catch(function(){});
}
function admAddSignal(){
  const asset=document.getElementById('s-asset').value.trim();
  if(!asset){ toast('Enter asset name','down'); return; }
  S.adm.signals.unshift({ asset, dir:document.getElementById('s-dir').value, time:document.getElementById('s-time').value, conf:parseInt(document.getElementById('s-conf').value)||85 });
  initSignals(); saveS(); renderAdm('signals'); toast('Signal added','up');
}
function admRemoveSignal(i){ S.adm.signals.splice(i,1); initSignals(); saveS(); renderAdm('signals'); }
function admSendNotif(){
  const title=document.getElementById('n-title').value.trim();
  const body=document.getElementById('n-body').value.trim();
  const icon=document.getElementById('n-icon').value||'📢';
  if(!title){ toast('Enter notification title','down'); return; }
  S.adm.notifications.unshift({ title, body, icon, iconBg:'rgba(24,144,255,.15)', time:'Just now', unread:true });
  initNotifList(); saveS(); renderAdm('notifs'); toast('Notification sent!','up');
}
function admRemoveNotif(i){ S.adm.notifications.splice(i,1); initNotifList(); saveS(); renderAdm('notifs'); }
function admClearNotifs(){ S.adm.notifications=[]; initNotifList(); saveS(); renderAdm('notifs'); }
function admAddBanner(){
  const text=document.getElementById('b-text').value.trim();
  if(!text){ toast('Enter banner text','down'); return; }
  S.adm.banners.push({ id:Date.now(), text, pct:document.getElementById('b-pct').value, color:document.getElementById('b-color').value, active:true });
  saveS(); updateBonusBanner(); renderAdm('banners'); toast('Banner added','up');
}
function admRemoveBanner(i){ S.adm.banners.splice(i,1); saveS(); updateBonusBanner(); renderAdm('banners'); }
function toggleBanner(i, el){ S.adm.banners[i].active=!S.adm.banners[i].active; el.className='a-sw '+(S.adm.banners[i].active?'on':'off'); saveS(); updateBonusBanner(); }
function getAdmDepositBonusCodes(){
  S.adm.payments=S.adm.payments||{};
  return Array.isArray(S.adm.payments.bonusCodes)?S.adm.payments.bonusCodes:[];
}
async function persistAdmDepositBonuses(){
  var inp=document.getElementById('adm-new-bonus-pct');
  var v=Math.max(0,Math.min(1000,parseFloat(inp?.value)||0));
  S.adm.depositBonusPct=v; S.adm.depositBonusOn=!!S.adm.depositBonusOn;
  S.adm.bonusOn=S.adm.depositBonusOn; S.adm.bonusMode='percent'; S.adm.bonusValue=S.adm.depositBonusOn?v:0;
  S.adm.payments=S.adm.payments||{};
  S.adm.payments.bonusCodes=S.adm.depositBonusOn&&v>0?[{code:'BONUS_'+v,name:v+'% Deposit Bonus',value:v,mode:'percent',enabled:true}]:[];
  saveS(); updateBonusBanner();
  try{await sbSaveAdminSettings();toast('✓ Bonus updated','up');}catch(e){toast('Bonus saved locally','info');}
}
async function toggleAdmDepositBonus(el){
  var inp=document.getElementById('adm-new-bonus-pct');
  var v=Math.max(0,Math.min(1000,parseFloat(inp?.value)||0));
  var on=!el.classList.contains('on');
  if(on&&v<=0)return toast('Write the bonus percentage first','down');
  S.adm.depositBonusPct=v; S.adm.depositBonusOn=on;
  await persistAdmDepositBonuses(); renderAdm('controls');
}
async function setAdmBannerBonusPct(){return toggleAdmDepositBonus(document.querySelector('#adm-banner-bonus-pct')||document.querySelector('.a-sw.on,.a-sw.off'));}
async function addAdmDepositBonus(){return toggleAdmDepositBonus(document.querySelector('.a-sw.off'));}
function admAddSupport(){

  const type=document.getElementById('sc-type').value;
  const label=document.getElementById('sc-label').value.trim();
  const value=document.getElementById('sc-value').value.trim();
  if(!label){ toast('Enter contact label','down'); return; }
  if(!value){ toast('Enter contact value','down'); return; }
  if(!S.adm.supportContacts) S.adm.supportContacts=[];
  S.adm.supportContacts.push({ type, label, value, active:true });
  saveS(); renderSupportContacts(); renderAdm('support'); toast('Support contact added!','up');
}
function admRemoveSupport(i){ if(!S.adm.supportContacts) return; S.adm.supportContacts.splice(i,1); saveS(); renderSupportContacts(); renderAdm('support'); }
function getSupportURL(c){
  if(c.type==='email') return 'mailto:'+c.value;
  if(c.type==='whatsapp'){ const num=c.value.replace(/[^0-9]/g,''); return 'https://wa.me/'+num; }
  if(c.type==='telegram'){ const u=c.value.startsWith('@')?c.value.slice(1):c.value; return 'https://t.me/'+u; }
  return '#';
}
function renderSupportContacts(){
  const el=document.getElementById('support-contacts-list');
  if(!el) return;
  const contacts=(S.adm.supportContacts||[]).filter(c=>c.active!==false);
  if(!contacts.length){ el.innerHTML=''; return; }
  const icons={email:'📧',whatsapp:'💬',telegram:'✈️',live:'🎧'};
  el.innerHTML=contacts.map(c=>`
    <div class="help-item" onclick="(window.__qxOpen && window.__qxOpen('${getSupportURL(c)}'))" style="border-bottom:1px solid var(--border)">
      <div class="help-ico"><span style="font-size:22px">${icons[c.type]||'📞'}</span></div>
      <div class="help-nm">${c.label}</div>
      <div class="help-sub" style="font-family:monospace;font-size:10px;color:var(--blue)">${c.value}</div>
    </div>`).join('');
}
function openSupportContact(){
  const contacts=(S.adm.supportContacts||[]).filter(c=>c.active!==false);
  if(!contacts.length){ toast('No support contact available','info'); return; }
  (window.__qxOpen && window.__qxOpen(getSupportURL(contacts[0])));
}
function toggleAdm(key, el){
  S.adm[key]=!S.adm[key];
  el.className='a-sw '+(S.adm[key]?'on':'off');
  if(key==='bonusOn') updateBonusBanner();
  saveS(); toast(key+': '+(S.adm[key]?'ON':'OFF'),'info');
}
function toggleHadDeposit(el){
  S.hadDeposit=!S.hadDeposit;
  el.className='a-sw '+(S.hadDeposit?'on':'off');
  updateWithdrawalSection(); saveS();
  toast('Deposit status: '+(S.hadDeposit?'YES':'NO'),'info');
}
async function admClearAll(){
  if(!(await (window.__qxConfirm ? window.__qxConfirm('⚠️ সত্যিই সব data মুছতে চান?') : Promise.resolve(true)))) return;
  S.openTrades=[]; S.closedTrades=[]; S.wins=0; S.losses=0; S.dailyAnalytics=_newDailyAnalytics(); STORE.dailyAnalytics=JSON.stringify(S.dailyAnalytics);
  S.transactions=[]; S.bals={live:0, demo:10000}; S.hadDeposit=false;
  updateBal(); saveS(); renderAdm('dashboard'); toast('All local data cleared','info');
}
// FIXED: Apply payout to ALL categories
function admSetPayout(){
  const min=parseInt(document.getElementById('p-min').value)||85;
  const max=parseInt(document.getElementById('p-max').value)||93;
  S.adm.minPay=min; S.adm.maxPay=max;
  // Apply to ALL categories
  Object.keys(ASSETS).forEach(cat=>{
    ASSETS[cat].forEach(a=>{
      a.pay=Math.min(Math.max(a.pay, min), max);
    });
  });
  // Update selected asset
  if(S.asset){ S.asset.pay=Math.min(Math.max(S.asset.pay, min), max); document.getElementById('sel-pay').textContent=S.asset.pay+'%'; }
  initAssetList(S.assetTab);
  updatePayout();
  saveS();
  toast('✅ Payout applied to ALL assets ('+min+'%-'+max+'%)','up');
}
function admSetAssetPay(i){
  const v=parseInt(document.getElementById('ap-'+i).value)||85;
  ASSETS.currencies[i].pay=Math.min(Math.max(v, 1), 100);
  initAssetList('currencies'); saveS(); toast(ASSETS.currencies[i].name.substring(0,12)+'.. → '+v+'%','info');
}

// ── TOURNAMENT ──
var TOURNAMENTS_ACTIVE=[
  {id:1, name:'Weekend Battle', status:'active', theme:'green', prize:5000, fee:1, duration:'2 days', participants:412, daysLeft:0},
  {id:2, name:'Crazy Wednesday', status:'upcoming', theme:'orange', prize:10000, fee:10, duration:'1 day', participants:184, daysLeft:3},
  {id:3, name:'Free Friday', status:'upcoming', theme:'blue', prize:1000, fee:0, duration:'1 day', participants:529, daysLeft:5},
  {id:4, name:'Weekend Battle', status:'upcoming', theme:'green', prize:5000, fee:1, duration:'2 days', participants:96, daysLeft:6}
];
var TOURNAMENTS_PREVIOUS=[
  {position:29751, name:'Free Friday', started:'21/08/2026', ended:'22/08/2026', balance:'$0.02', prize:'$0.00'},
  {position:44184, name:'Free Friday', started:'14/08/2026', ended:'15/08/2026', balance:'$0', prize:'$0.00'}
];
var _tournCompletedPage=1;
var TOURNAMENTS_COMPLETED=[
  {id:101, name:'Free Friday', theme:'blue', prize:1000, fee:0, duration:'1 day'},
  {id:102, name:'Free Thursday', theme:'purple', prize:1000, fee:0, duration:'1 day'},
  {id:103, name:'Free Wednesday', theme:'purple', prize:1000, fee:0, duration:'1 day'},
  {id:104, name:'Crazy Wednesday', theme:'orange', prize:10000, fee:10, duration:'1 day'},
  {id:105, name:'Free Tuesday', theme:'purple', prize:1000, fee:0, duration:'1 day'},
  {id:106, name:'Free Monday', theme:'purple', prize:1000, fee:0, duration:'1 day'},
  {id:107, name:'Weekend Battle', theme:'green', prize:5000, fee:1, duration:'2 days'},
  {id:108, name:'Free Friday', theme:'blue', prize:1000, fee:0, duration:'1 day'},
  {id:109, name:'Crazy Wednesday', theme:'orange', prize:10000, fee:10, duration:'1 day'},
  {id:110, name:'Weekend Battle', theme:'green', prize:5000, fee:1, duration:'2 days'},
  {id:111, name:'Free Thursday', theme:'purple', prize:1000, fee:0, duration:'1 day'},
  {id:112, name:'Free Wednesday', theme:'purple', prize:1000, fee:0, duration:'1 day'},
  {id:113, name:'Crazy Wednesday', theme:'orange', prize:10000, fee:10, duration:'1 day'},
  {id:114, name:'Free Tuesday', theme:'purple', prize:1000, fee:0, duration:'1 day'},
  {id:115, name:'Weekend Battle', theme:'green', prize:5000, fee:1, duration:'2 days'}
];
function setTournCompletedPage(p){
  var totalPages=Math.max(1,Math.ceil(TOURNAMENTS_COMPLETED.length/10));
  _tournCompletedPage=Math.min(totalPages,Math.max(1,Number(p)||1));
  renderTournaments('completed');
  var body=document.getElementById('tournament-body');
  if(body) body.scrollTop=0;
}
function _tournBannerSvg(theme){
  var uid='tr_'+theme+'_'+Math.random().toString(36).slice(2,7);
  if(theme==='purple'){
    return `<svg class="tourn-art" viewBox="0 0 400 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="${uid}_bg" cx="52%" cy="46%" r="70%"><stop offset="0%" stop-color="#8b3dff"/><stop offset="48%" stop-color="#4c138e"/><stop offset="100%" stop-color="#19083a"/></radialGradient>
        <radialGradient id="${uid}_glow" cx="50%" cy="54%" r="34%"><stop offset="0%" stop-color="#6ee7ff" stop-opacity=".9"/><stop offset="42%" stop-color="#f472b6" stop-opacity=".55"/><stop offset="100%" stop-color="#6d28d9" stop-opacity="0"/></radialGradient>
        <linearGradient id="${uid}_cup" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#f3e8ff" stop-opacity=".55"/><stop offset="48%" stop-color="#a855f7" stop-opacity=".28"/><stop offset="100%" stop-color="#3b0764" stop-opacity=".75"/></linearGradient>
        <linearGradient id="${uid}_rim" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#c4b5fd"/><stop offset="50%" stop-color="#ffffff"/><stop offset="100%" stop-color="#d8b4fe"/></linearGradient>
      </defs>
      <rect width="400" height="180" fill="url(#${uid}_bg)"/>
      <circle cx="212" cy="96" r="88" fill="url(#${uid}_glow)"/>
      <g transform="translate(212,92)">
        <path d="M-74,-52 C-112,-50 -114,20 -60,30" fill="none" stroke="url(#${uid}_rim)" stroke-width="11" stroke-linecap="round" opacity=".82"/>
        <path d="M-74,-52 C-112,-50 -114,20 -60,30" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity=".7"/>
        <path d="M74,-52 C112,-50 114,20 60,30" fill="none" stroke="url(#${uid}_rim)" stroke-width="11" stroke-linecap="round" opacity=".82"/>
        <path d="M74,-52 C112,-50 114,20 60,30" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity=".7"/>
        <rect x="-16" y="46" width="32" height="32" rx="4" fill="url(#${uid}_cup)" stroke="url(#${uid}_rim)" stroke-width="2"/>
        <ellipse cx="0" cy="82" rx="44" ry="12" fill="#2e1065" stroke="url(#${uid}_rim)" stroke-width="2"/>
        <path d="M-72,-68 L72,-68 C72,18 42,56 0,58 C-42,56 -72,18 -72,-68 Z" fill="url(#${uid}_cup)" stroke="url(#${uid}_rim)" stroke-width="3"/>
        <ellipse cx="0" cy="-68" rx="72" ry="15" fill="#4c1d95" fill-opacity=".42" stroke="url(#${uid}_rim)" stroke-width="2.8"/>
        <path d="M-54,-44 C-52,6 -30,40 -12,48" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity=".48"/>
        <polygon points="0,-36 10,-15 33,-12 16,4 20,27 0,16 -20,27 -16,4 -33,-12 -10,-15" fill="rgba(216,180,254,.24)" stroke="#f5d0fe" stroke-width="2.2" stroke-linejoin="round"/>
      </g>
    </svg>`;
  }
  if(theme==='orange'){
    return `<svg class="tourn-art" viewBox="0 0 400 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="${uid}_bg" cx="56%" cy="48%" r="65%"><stop offset="0%" stop-color="#ff6d1f"/><stop offset="42%" stop-color="#9e2a0c"/><stop offset="100%" stop-color="#220b08"/></radialGradient>
        <radialGradient id="${uid}_glow" cx="56%" cy="46%" r="36%"><stop offset="0%" stop-color="#ffdf8e" stop-opacity=".95"/><stop offset="45%" stop-color="#ff5e1a" stop-opacity=".48"/><stop offset="100%" stop-color="#ff5e1a" stop-opacity="0"/></radialGradient>
        <linearGradient id="${uid}_cup" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#ffd5bd" stop-opacity=".55"/><stop offset="45%" stop-color="#ff7e47" stop-opacity=".28"/><stop offset="100%" stop-color="#561108" stop-opacity=".82"/></linearGradient>
        <linearGradient id="${uid}_rim" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#ffb185"/><stop offset="50%" stop-color="#fff0dc"/><stop offset="100%" stop-color="#ff7a3c"/></linearGradient>
        <linearGradient id="${uid}_star" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#fff4da"/><stop offset="55%" stop-color="#ff9952"/><stop offset="100%" stop-color="#c93910"/></linearGradient>
      </defs>
      <rect width="400" height="180" fill="url(#${uid}_bg)"/>
      <circle cx="222" cy="82" r="95" fill="url(#${uid}_glow)"/>
      <g fill="#ffba7a" opacity=".55">
        <circle cx="32" cy="112" r="1.6"/><circle cx="48" cy="134" r="1.2"/><circle cx="66" cy="96" r="1.8"/><circle cx="78" cy="126" r="1.4"/>
        <circle cx="94" cy="144" r="1.5"/><circle cx="52" cy="72" r="1.1"/><circle cx="105" cy="88" r="1.3"/><circle cx="28" cy="142" r="1.2"/>
        <circle cx="315" cy="46" r="1.3"/><circle cx="348" cy="68" r="1.6"/><circle cx="122" cy="122" r="1.1"/>
      </g>
      <g transform="translate(208,82) rotate(-14)">
        <path d="M-64,-44 C-94,-42 -96,12 -52,22" fill="none" stroke="url(#${uid}_rim)" stroke-width="11" stroke-linecap="round" opacity=".68"/>
        <path d="M-64,-44 C-94,-42 -96,12 -52,22" fill="none" stroke="#ffe5cc" stroke-width="2.5" stroke-linecap="round" opacity=".75"/>
        <path d="M64,-44 C94,-42 96,12 52,22" fill="none" stroke="url(#${uid}_rim)" stroke-width="11" stroke-linecap="round" opacity=".68"/>
        <path d="M64,-44 C94,-42 96,12 52,22" fill="none" stroke="#ffd5b8" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>
        <rect x="-15" y="42" width="30" height="34" rx="4" fill="url(#${uid}_cup)" stroke="url(#${uid}_rim)" stroke-width="2"/>
        <ellipse cx="0" cy="80" rx="42" ry="12" fill="#6d1c0c" stroke="url(#${uid}_rim)" stroke-width="2.2"/>
        <path d="M-62,-56 L62,-56 C62,16 36,52 0,54 C-36,52 -62,16 -62,-56 Z" fill="url(#${uid}_cup)" stroke="url(#${uid}_rim)" stroke-width="3"/>
        <ellipse cx="0" cy="-56" rx="62" ry="15" fill="#7c2210" fill-opacity=".5" stroke="url(#${uid}_rim)" stroke-width="3"/>
        <path d="M-46,-36 C-44,6 -24,36 -10,44" fill="none" stroke="#fff0df" stroke-width="3.2" stroke-linecap="round" opacity=".45"/>
        <polygon points="0,-32 10,-12 32,-9 16,6 20,28 0,17 -20,28 -16,6 -32,-9 -10,-12" fill="url(#${uid}_star)" stroke="#fff4dc" stroke-width="2.2" stroke-linejoin="round"/>
      </g>
    </svg>`;
  }
  if(theme==='blue'){
    return `<svg class="tourn-art" viewBox="0 0 400 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="${uid}_bg" cx="55%" cy="46%" r="68%"><stop offset="0%" stop-color="#1966ff"/><stop offset="48%" stop-color="#051c82"/><stop offset="100%" stop-color="#060c2e"/></radialGradient>
        <radialGradient id="${uid}_glow" cx="55%" cy="46%" r="36%"><stop offset="0%" stop-color="#5cd1ff" stop-opacity=".75"/><stop offset="55%" stop-color="#1e4bff" stop-opacity=".3"/><stop offset="100%" stop-color="#051c82" stop-opacity="0"/></radialGradient>
        <linearGradient id="${uid}_cup" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#87ceff" stop-opacity=".42"/><stop offset="50%" stop-color="#1b54f5" stop-opacity=".35"/><stop offset="100%" stop-color="#07124a" stop-opacity=".85"/></linearGradient>
        <linearGradient id="${uid}_rim" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#ff4b6e"/><stop offset="35%" stop-color="#6ee2ff"/><stop offset="72%" stop-color="#53a4ff"/><stop offset="100%" stop-color="#ff4968"/></linearGradient>
        <linearGradient id="${uid}_star" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#5eb4ff"/><stop offset="55%" stop-color="#1e4de0"/><stop offset="100%" stop-color="#0b1f7a"/></linearGradient>
      </defs>
      <rect width="400" height="180" fill="url(#${uid}_bg)"/>
      <circle cx="222" cy="82" r="95" fill="url(#${uid}_glow)"/>
      <g transform="translate(212,86) rotate(-14)">
        <path d="M-66,-44 C-100,-42 -102,16 -54,26" fill="none" stroke="url(#${uid}_rim)" stroke-width="11" stroke-linecap="round" opacity=".82"/>
        <path d="M66,-44 C100,-42 102,16 54,26" fill="none" stroke="url(#${uid}_rim)" stroke-width="11" stroke-linecap="round" opacity=".82"/>
        <rect x="-15" y="42" width="30" height="34" rx="4" fill="url(#${uid}_cup)" stroke="url(#${uid}_rim)" stroke-width="2"/>
        <ellipse cx="0" cy="80" rx="42" ry="12" fill="#0c207a" stroke="url(#${uid}_rim)" stroke-width="2.2"/>
        <path d="M-64,-58 L64,-58 C64,16 38,52 0,54 C-38,52 -64,16 -64,-58 Z" fill="url(#${uid}_cup)" stroke="url(#${uid}_rim)" stroke-width="3.2"/>
        <ellipse cx="0" cy="-58" rx="64" ry="15" fill="#1031a8" fill-opacity=".55" stroke="url(#${uid}_rim)" stroke-width="3"/>
        <path d="M-46,-34 C-44,8 -24,38 -8,46" fill="none" stroke="#9ce7ff" stroke-width="3" stroke-linecap="round" opacity=".5"/>
        <polygon points="0,-32 10,-12 32,-9 16,6 20,28 0,17 -20,28 -16,6 -32,-9 -10,-12" fill="url(#${uid}_star)" stroke="#7dd4ff" stroke-width="2.2" stroke-linejoin="round"/>
      </g>
    </svg>`;
  }
  return `<svg class="tourn-art" viewBox="0 0 400 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <radialGradient id="${uid}_bg" cx="56%" cy="48%" r="68%"><stop offset="0%" stop-color="#19d466"/><stop offset="42%" stop-color="#096934"/><stop offset="100%" stop-color="#082416"/></radialGradient>
      <radialGradient id="${uid}_glow" cx="56%" cy="46%" r="36%"><stop offset="0%" stop-color="#a7ff9e" stop-opacity=".8"/><stop offset="55%" stop-color="#10c960" stop-opacity=".35"/><stop offset="100%" stop-color="#096934" stop-opacity="0"/></radialGradient>
      <linearGradient id="${uid}_cup" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#d2ff9e" stop-opacity=".46"/><stop offset="48%" stop-color="#1bd971" stop-opacity=".32"/><stop offset="100%" stop-color="#05361d" stop-opacity=".86"/></linearGradient>
      <linearGradient id="${uid}_rim" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#ffd559"/><stop offset="48%" stop-color="#e4ffbc"/><stop offset="100%" stop-color="#ffbe3b"/></linearGradient>
      <linearGradient id="${uid}_star" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#ffffff"/><stop offset="52%" stop-color="#a7f3d0"/><stop offset="100%" stop-color="#10b981"/></linearGradient>
    </defs>
    <rect width="400" height="180" fill="url(#${uid}_bg)"/>
    <circle cx="222" cy="84" r="98" fill="url(#${uid}_glow)"/>
    <g transform="translate(56,52) rotate(-18)" opacity=".55">
      <polygon points="0,-24 7,-7 25,-5 12,7 15,25 0,16 -15,25 -12,7 -25,-5 -7,-7" fill="#1b5e39" stroke="#d9f99d" stroke-width="1.6" stroke-linejoin="round"/>
    </g>
    <g transform="translate(36,108) rotate(12)" opacity=".45">
      <polygon points="0,-13 4,-4 13,-3 6,4 8,13 0,8 -8,13 -6,4 -13,-3 -4,-4" fill="#175232" stroke="#bef264" stroke-width="1.4" stroke-linejoin="round"/>
    </g>
    <g transform="translate(216,86) rotate(-14)">
      <path d="M-66,-44 C-100,-42 -102,16 -54,26" fill="none" stroke="url(#${uid}_rim)" stroke-width="11" stroke-linecap="round" opacity=".78"/>
      <path d="M66,-44 C100,-42 102,16 54,26" fill="none" stroke="url(#${uid}_rim)" stroke-width="11" stroke-linecap="round" opacity=".78"/>
      <rect x="-15" y="42" width="30" height="34" rx="4" fill="url(#${uid}_cup)" stroke="url(#${uid}_rim)" stroke-width="2"/>
      <ellipse cx="0" cy="80" rx="42" ry="12" fill="#0c4d29" stroke="url(#${uid}_rim)" stroke-width="2.2"/>
      <path d="M-64,-58 L64,-58 C64,16 38,52 0,54 C-38,52 -64,16 -64,-58 Z" fill="url(#${uid}_cup)" stroke="url(#${uid}_rim)" stroke-width="3.2"/>
      <ellipse cx="0" cy="-58" rx="64" ry="15" fill="#136e3b" fill-opacity=".5" stroke="url(#${uid}_rim)" stroke-width="3"/>
      <path d="M-46,-34 C-44,8 -24,38 -8,46" fill="none" stroke="#f0ffd6" stroke-width="3" stroke-linecap="round" opacity=".5"/>
      <polygon points="0,-32 10,-12 32,-9 16,6 20,28 0,17 -20,28 -16,6 -32,-9 -10,-12" fill="url(#${uid}_star)" stroke="#ecfccb" stroke-width="2.2" stroke-linejoin="round"/>
    </g>
  </svg>`;
}
function openTournDetails(id){
  var t=TOURNAMENTS_ACTIVE.concat(TOURNAMENTS_COMPLETED).find(function(x){ return Number(x.id)===Number(id); });
  if(!t) return;
  toast(t.name+' — Prize Pool: '+t.prize+' $ ('+t.fee+' $ entry)','info');
}
function _renderTournCardMarkup(t,badgeHtml){
  return `
      <div class="tourn-card">
        <div class="tourn-banner">
          ${_tournBannerSvg(t.theme)}
          <div class="tourn-banner-shade"></div>
          ${badgeHtml}
          <div class="tourn-banner-bottom">
            <div class="tourn-title">${t.name}</div>
            <div class="tourn-prize-box">
              <div class="tourn-prize-lbl">PRIZE POOL</div>
              <div class="tourn-prize-val">${t.prize} $</div>
            </div>
          </div>
        </div>
        <div class="tourn-body-card">
          <div class="tourn-stats">
            <div class="tourn-stat">
              <div class="tourn-stat-val">${t.fee} $</div>
              <div class="tourn-stat-lbl">Entry fee</div>
            </div>
            <div class="tourn-stat-div"></div>
            <div class="tourn-stat">
              <div class="tourn-stat-val">${t.duration}</div>
              <div class="tourn-stat-lbl">Duration</div>
            </div>
          </div>
          <button type="button" class="tourn-details-btn" onclick="openTournDetails(${t.id})">
            <span>Details</span>
            <span class="tourn-details-ico">i</span>
          </button>
        </div>
      </div>`;
}
function _renderPreviousTournamentBlock(){
  var clockSvg='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="M12 6.8v5.5l3.6 2.1" fill="none" stroke="#1c1f2e" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"></path></svg>';
  return `
    <div class="tourn-prev-wrap">
      <div class="tourn-prev-hdr">Previous Tournament</div>
      ${TOURNAMENTS_PREVIOUS.map(function(item,idx){
        return `<div class="tourn-prev-item${idx>0?' has-sep':''}">
          <div class="tourn-prev-row"><span>Position</span><strong>${item.position}</strong></div>
          <div class="tourn-prev-row"><span>Name</span><strong>${item.name}</strong></div>
          <div class="tourn-prev-row"><span>Started</span><strong class="tourn-prev-date start"><span class="tourn-clock-ico">${clockSvg}</span><span>${item.started}</span></strong></div>
          <div class="tourn-prev-row"><span>Ended</span><strong class="tourn-prev-date end"><span class="tourn-clock-ico">${clockSvg}</span><span>${item.ended}</span></strong></div>
          <div class="tourn-prev-row"><span>Balance</span><strong>${item.balance}</strong></div>
          <div class="tourn-prev-row"><span>Prize</span><strong class="tourn-prev-prize">${item.prize}</strong></div>
        </div>`;
      }).join('')}
      <div class="tourn-pager">
        <button type="button" class="tourn-page-btn" disabled><span class="tourn-page-arrow">&#8249;</span><span>Prev</span></button>
        <span class="tourn-page-count">1/1</span>
        <button type="button" class="tourn-page-btn" disabled><span>Next</span><span class="tourn-page-arrow">&#8250;</span></button>
      </div>
    </div>`;
}
function switchTournTab(tab){
  var aEl=document.getElementById('tt-active');
  var cEl=document.getElementById('tt-completed');
  if(tab==='active'){ aEl.style.color='#168fe8'; aEl.style.borderBottomColor='#168fe8'; cEl.style.color='#8c96ab'; cEl.style.borderBottomColor='transparent'; }
  else { cEl.style.color='#168fe8'; cEl.style.borderBottomColor='#168fe8'; aEl.style.color='#8c96ab'; aEl.style.borderBottomColor='transparent'; }
  renderTournaments(tab);
}
function renderTournaments(tab){
  var body=document.getElementById('tournament-body');
  if(!body) return;
  var clockBadgeSvg='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"></circle><polyline points="12 7 12 12 15.5 14"></polyline></svg>';
  if(tab==='active'){
    var html='<div class="tourn-avail-hdr"><span>Available for participation ('+TOURNAMENTS_ACTIVE.length+')</span></div>';
    html+=TOURNAMENTS_ACTIVE.map(function(t){
      var badge=t.status==='active'
        ? '<div class="tourn-badge active">ACTIVE NOW</div>'
        : '<div class="tourn-badge upcoming">'+clockBadgeSvg+'<span>UNTIL START: '+t.daysLeft+' DAY(S)</span></div>';
      return _renderTournCardMarkup(t,badge);
    }).join('');
    html+=_renderPreviousTournamentBlock();
    body.innerHTML=html;
  } else {
    var perPage=10;
    var totalPages=Math.max(1,Math.ceil(TOURNAMENTS_COMPLETED.length/perPage));
    var page=Math.min(totalPages,Math.max(1,_tournCompletedPage||1));
    var slice=TOURNAMENTS_COMPLETED.slice((page-1)*perPage, page*perPage);
    var hasPrev=page>1;
    var hasNext=page<totalPages;
    var completedHtml='<div class="tourn-completed-list">';
    completedHtml+=slice.map(function(t){
      return _renderTournCardMarkup(t,'<div class="tourn-badge active">FINISHED</div>');
    }).join('');
    completedHtml+=`</div>
      <div class="tourn-pager tourn-completed-pager">
        <button type="button" class="tourn-page-btn${hasPrev?' is-enabled':''}" ${hasPrev?`onclick="setTournCompletedPage(${page-1})"`:'disabled'}><span class="tourn-page-arrow">&#8249;</span><span>Prev</span></button>
        <span class="tourn-page-count">${page}/${totalPages}</span>
        <button type="button" class="tourn-page-btn${hasNext?' is-enabled':''}" ${hasNext?`onclick="setTournCompletedPage(${page+1})"`:'disabled'}><span>Next</span><span class="tourn-page-arrow">&#8250;</span></button>
      </div>`;
    completedHtml+=_renderPreviousTournamentBlock();
    body.innerHTML=completedHtml;
  }
}

// ── LANGUAGE / TIMEZONE ──
var LANGUAGES=[
  {code:'en',flag:'🇺🇸',name:'English'},{code:'bn',flag:'🇧🇩',name:'বাংলা'},
  {code:'ar',flag:'🇸🇦',name:'العربية'},{code:'hi',flag:'🇮🇳',name:'हिन्दी'},
  {code:'ur',flag:'🇵🇰',name:'اردو'},{code:'fr',flag:'🇫🇷',name:'Français'},
  {code:'de',flag:'🇩🇪',name:'Deutsch'},{code:'es',flag:'🇪🇸',name:'Español'},
  {code:'pt',flag:'🇧🇷',name:'Português'},{code:'ru',flag:'🇷🇺',name:'Русский'},
  {code:'tr',flag:'🇹🇷',name:'Türkçe'},{code:'id',flag:'🇮🇩',name:'Bahasa Indonesia'},
  {code:'zh',flag:'🇨🇳',name:'中文'},{code:'ja',flag:'🇯🇵',name:'日本語'},
  {code:'ko',flag:'🇰🇷',name:'한국어'},{code:'vi',flag:'🇻🇳',name:'Tiếng Việt'}
];
var TIMEZONES=[
  {label:'(UTC+00:00) London, Dublin',offset:0},{label:'(UTC+01:00) Berlin, Paris',offset:1},
  {label:'(UTC+02:00) Cairo, Istanbul',offset:2},{label:'(UTC+03:00) Moscow, Riyadh',offset:3},
  {label:'(UTC+04:00) Dubai, Baku',offset:4},{label:'(UTC+05:00) Karachi, Tashkent',offset:5},
  {label:'(UTC+05:30) Mumbai, Kolkata',offset:5.5},{label:'(UTC+06:00) Dhaka, Almaty',offset:6},
  {label:'(UTC+07:00) Bangkok, Hanoi',offset:7},{label:'(UTC+08:00) Beijing, Singapore',offset:8},
  {label:'(UTC+09:00) Tokyo, Seoul',offset:9},{label:'(UTC+10:00) Sydney, Melbourne',offset:10}
];
var _curLang=(typeof STORE!=='undefined' && STORE.appLang)?STORE.appLang:'en';
var _curTzOffset=(typeof STORE!=='undefined' && STORE.appTzOffset!==undefined && STORE.appTzOffset!=='')?parseFloat(STORE.appTzOffset):6;
var _clockIv=null;
setTimeout(function(){
  var savedLang=LANGUAGES.filter(l=>l.code===_curLang)[0]||LANGUAGES[0];
  _applyLang(savedLang, false);
  _applyTz(_curTzOffset, false);
  _startTzClock();
}, 500);
function openLangPop(){
  var list=document.getElementById('lang-list');
  if(!list) return;
  list.innerHTML=LANGUAGES.map(l=>{
    var sel=_curLang===l.code;
    return `<div onclick="selectLang('${l.code}')" style="display:flex;align-items:center;gap:12px;padding:13px 10px;border-radius:9px;cursor:pointer;background:${sel?'rgba(24,144,255,.12)':'transparent'};border:1px solid ${sel?'rgba(24,144,255,.3)':'transparent'};margin-bottom:4px"><span style="font-size:22px">${l.flag}</span><span style="font-size:14px;font-weight:${sel?700:500};color:${sel?'var(--blue)':'var(--text)'};flex:1">${l.name}</span>${sel?'<span style="color:var(--blue);font-size:18px">✓</span>':''}</div>`;
  }).join('');
  document.getElementById('lang-pop').style.display='block';
}
function closeLangPop(){ document.getElementById('lang-pop').style.display='none'; }
function selectLang(code){
  var lang=LANGUAGES.filter(l=>l.code===code)[0];
  if(!lang) return;
  _curLang=code;
  if(typeof STORE!=='undefined'){ STORE.appLang=code; saveStore(STORE); }
  _applyLang(lang, true);
  closeLangPop();
}
function _applyLang(lang, showToast){
  ['lang-sel-txt','acc-lang-name'].forEach(id=>{ var e=document.getElementById(id); if(e) e.textContent=lang.name; });
  ['lang-flag','acc-lang-flag'].forEach(id=>{ var e=document.getElementById(id); if(e) e.textContent=lang.flag; });
  if(showToast) toast('Language: '+lang.name, 'info');
}
function openTzPop(){
  var list=document.getElementById('tz-list');
  if(!list) return;
  list.innerHTML=TIMEZONES.map(tz=>{
    var sel=_curTzOffset===tz.offset;
    return `<div onclick="selectTz(${tz.offset})" style="display:flex;align-items:center;gap:10px;padding:12px 10px;border-radius:9px;cursor:pointer;background:${sel?'rgba(24,144,255,.12)':'transparent'};border:1px solid ${sel?'rgba(24,144,255,.3)':'transparent'};margin-bottom:3px"><span style="font-size:13px;font-weight:${sel?700:400};color:${sel?'var(--blue)':'var(--text)'};font-family:monospace;flex:1">${tz.label}</span>${sel?'<span style="color:var(--blue);font-size:18px">✓</span>':''}</div>`;
  }).join('');
  document.getElementById('tz-pop').style.display='block';
}
function closeTzPop(){ document.getElementById('tz-pop').style.display='none'; }
function selectTz(offset){
  var tz=TIMEZONES.filter(t=>t.offset===offset)[0];
  if(!tz) return;
  _curTzOffset=offset;
  if(typeof STORE!=='undefined'){ STORE.appTzOffset=offset; saveStore(STORE); }
  _applyTz(offset, true);
  closeTzPop();
}
function _applyTz(offset, showToast){
  var tz=TIMEZONES.filter(t=>t.offset===offset)[0];
  var label=tz?tz.label:'(UTC+00:00)';
  var short=(label.match(/\(UTC[^)]+\)/)||['(UTC+00:00)'])[0];
  ['tz-sel-txt','acc-tz-txt'].forEach(id=>{ var e=document.getElementById(id); if(e) e.textContent=short; });
  _startTzClock();
  if(showToast) toast('Timezone: '+short,'info');
}
function _startTzClock(){
  if(_clockIv) clearInterval(_clockIv);
  var tick=function(){
    var el=document.getElementById('utc-clock');
    if(!el) return;
    var n=new Date();
    var ms=_curTzOffset*3600000;
    var d=new Date(n.getTime()+n.getTimezoneOffset()*60000+ms);
    el.textContent=[d.getHours(),d.getMinutes(),d.getSeconds()].map(v=>String(v).padStart(2,'0')).join(':');
  };
  tick();
  _clockIv=setInterval(tick, 1000);
}

// ── REAL DATA TOGGLE (stub) ──
function toggleRealData(){ toast('Real market data toggle (coming soon)','info'); }

// ── KEYBOARD ──
document.addEventListener('keydown', e=>{ if(e.key==='Escape'){ closeAllPop(); closeVerifyModal(); } });

// ── INIT ──
if(!STORE.loggedIn || !STORE.loggedIn.length){
  // stay on auth page
}
console.log('✅ Quotex loaded — all fixes applied');

// ═══════════════════════════════════════════════════════════════
// FIREBASE REALTIME DATABASE SYNC
// ═══════════════════════════════════════════════════════════════

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const FB_CONFIG_HC = {
  apiKey: "AIzaSyB39eRDw7aFmtyr3ptVd7j66MpZdq7CEG8",
  authDomain: "quotex-3e94d.firebaseapp.com",
  databaseURL: "https://quotex-3e94d-default-rtdb.firebaseio.com/",
  projectId: "quotex-3e94d",
  storageBucket: "quotex-3e94d.firebasestorage.app",
  messagingSenderId: "865350447003",
  appId: "1:865350447003:web:62c1271ae6bb3ae79bbb3e",
};

let fbDb = null;
let fbEnabled = false;
let _fbRtdbAlive = null;
let _fbRtdbProbePromise = null;
let fbAdminOff = null;
let fbUserOff = null;
let fbBlockOff = null;
let _lastFullSync = 0;
let _lastAdminSync = 0;
const _MIN_SYNC_GAP = 5 * 60 * 1000;

function _fbIsTransportError(err){
  var msg=String((err && (err.message || err.code)) || err || '').toLowerCase();
  return /firebase_timeout|timeout|timed out|offline|network|disconnected|firebase error|database.*url|not found|unavailable|client is offline|failed to fetch|aborted/i.test(msg);
}

function _fbWithTimeout(promise, ms){
  var timeoutMs=Number(ms)||4000;
  return Promise.race([
    Promise.resolve(promise),
    new Promise(function(_, reject){
      setTimeout(function(){ reject(new Error('FIREBASE_TIMEOUT')); }, timeoutMs);
    })
  ]);
}

async function _probeFirebaseRtdb(timeoutMs){
  if(_fbRtdbAlive === false) return false;
  if(_fbRtdbAlive === true && fbDb) return true;
  if(_fbRtdbProbePromise) return _fbRtdbProbePromise;
  _fbRtdbProbePromise = (async function(){
    var max=Math.min(Number(timeoutMs)||3500, 3500);
    try{
      var ready=await _ensureFirebaseReady(max);
      if(!ready || !fbDb){ _fbRtdbAlive=false; fbEnabled=false; return false; }
      var cfg=getFbCfg();
      var base=String((cfg && cfg.databaseURL) || '').replace(/\/+$/,'');
      if(base && typeof fetch==='function'){
        var ctrl=(typeof AbortController!=='undefined') ? new AbortController() : null;
        var tid=setTimeout(function(){ if(ctrl) ctrl.abort(); }, Math.min(max, 2500));
        try{
          var resp=await fetch(base + '/qx_state/main/updatedAt.json?shallow=true', { cache:'no-store', signal: ctrl ? ctrl.signal : undefined });
          clearTimeout(tid);
          if(resp.status===404 || (!resp.ok && resp.status!==401 && resp.status!==403)){
            _fbRtdbAlive=false; fbEnabled=false;
            return false;
          }
        }catch(_eFetch){
          clearTimeout(tid);
          await _fbWithTimeout(fbDb.ref('qx_state/main/updatedAt').get(), 2500);
        }
      } else {
        await _fbWithTimeout(fbDb.ref('qx_state/main/updatedAt').get(), 2500);
      }
      _fbRtdbAlive=true;
      fbEnabled=true;
      return true;
    }catch(e){
      console.warn('[FB] RTDB unreachable, using local fallback:', e && e.message || e);
      _fbRtdbAlive=false;
      fbEnabled=false;
      return false;
    }finally{
      _fbRtdbProbePromise=null;
    }
  })();
  return _fbRtdbProbePromise;
}

// Normalize email addresses consistently across registration, login and Firebase keys.
// This also removes invisible/accidental whitespace that some mobile keyboards
// can insert while typing, which previously made typed Gmail addresses look
// different from the same address pasted from the clipboard.
function normalizeLoginEmail(email){
  var v=String(email||'')
    .normalize('NFKC')
    .replace(/[\u0000-\u001F\u007F\u00A0\u200B-\u200D\u2060\uFEFF]/g,'')
    .replace(/\s+/g,'')
    .trim()
    .toLowerCase();
  var at=v.lastIndexOf('@');
  if(at>0){
    var local=v.slice(0,at), domain=v.slice(at+1);
    if(domain==='gmail.com' || domain==='googlemail.com'){
      // Gmail treats dots in the local part and +tags as aliases of the same
      // mailbox. Use the canonical mailbox so typed and pasted forms match.
      local=local.split('+')[0].replace(/\./g,'');
      domain='gmail.com';
      v=local+'@'+domain;
    }
  }
  return v;
}

function uKey(email){
  return 'u_'+normalizeLoginEmail(email).replace(/[^a-z0-9]/gi,'_').slice(0,50);
}

function getFbCfg(){
  // Always use the configured new Firebase project. Ignore any legacy
  // STORE.fbConfig value saved by an older version in this browser.
  return FB_CONFIG_HC;
}

let _fbReadyPromise = null;
let _fbReadyResolve = null;
let _fbSdkLoadPromise = null;
function _ensureFirebaseReady(timeoutMs){
  if(fbDb) return Promise.resolve(true);
  if(!_fbReadyPromise){
    _fbReadyPromise = new Promise(function(resolve){ _fbReadyResolve = resolve; });
  }
  // Initialize on demand too: referral Apply may be tapped before window-load.
  try{
    sbLoadSDK(function(){
      try{ if(!fbDb) sbConnect(getFbCfg()); }catch(e){ console.warn('[FB] connect failed:',e&&e.message||e); }
      if(fbDb && _fbReadyResolve){ try{_fbReadyResolve(true);}catch(e){} _fbReadyResolve=null; }
    });
  }catch(e){ console.warn('[FB] SDK initialization failed:',e&&e.message||e); }
  var max=Number(timeoutMs)||12000;
  return Promise.race([_fbReadyPromise, new Promise(function(resolve){ setTimeout(function(){ resolve(!!fbDb); }, max); })]).then(function(ready){return !!ready && !!fbDb;});
}

function sbLoadSDK(cb){
  cb = typeof cb==='function' ? cb : function(){};
  if(typeof firebase !== 'undefined' && firebase.database){ cb(); return; }
  if(!_fbSdkLoadPromise){
    _fbSdkLoadPromise = new Promise(function(resolve,reject){
      function loadOne(src,done){
        var existing=Array.prototype.slice.call(document.scripts||[]).find(function(x){return x.src===src;});
        if(existing){
          if(existing.dataset && existing.dataset.fbLoaded==='1'){done();return;}
          existing.addEventListener('load',function(){if(existing.dataset)existing.dataset.fbLoaded='1';done();},{once:true});
          existing.addEventListener('error',function(){reject(new Error('Firebase SDK failed to load'));},{once:true});
          return;
        }
        var s=document.createElement('script'); s.src=src; s.async=true;
        s.onload=function(){if(s.dataset)s.dataset.fbLoaded='1';done();};
        s.onerror=function(){reject(new Error('Firebase SDK failed to load'));};
        document.head.appendChild(s);
      }
      var appUrl='https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js';
      var dbUrl='https://www.gstatic.com/firebasejs/9.23.0/firebase-database-compat.js';
      function loadDatabase(){
        if(typeof firebase!=='undefined' && firebase.database){resolve(true);return;}
        loadOne(dbUrl,function(){
          if(typeof firebase!=='undefined' && firebase.database) resolve(true);
          else reject(new Error('Firebase Database SDK unavailable'));
        });
      }
      if(typeof firebase!=='undefined' && firebase.initializeApp) loadDatabase();
      else loadOne(appUrl,loadDatabase);
    });
    _fbSdkLoadPromise.catch(function(){_fbSdkLoadPromise=null;});
  }
  _fbSdkLoadPromise.then(function(){cb();}).catch(function(e){console.warn('[FB] SDK load failed:',e&&e.message||e);cb();});
}

function sbConnect(cfg){
  cfg = cfg || getFbCfg();
  if(!cfg || !cfg.databaseURL || !cfg.apiKey){ console.warn('[FB] Config missing'); return; }
  try{
    if(typeof firebase === 'undefined'){ console.warn('[FB] SDK not loaded'); return; }
    var app;
    var projectId = cfg.projectId || 'quotex-3e94d';
    app = firebase.apps && firebase.apps.find(function(existing){
      return existing && existing.options && existing.options.projectId === projectId;
    });
    if(!app){ app = firebase.initializeApp(cfg, 'quotex-vercel'); }
    fbDb = firebase.database(app);
    if(_fbReadyResolve){ try{ _fbReadyResolve(true); }catch(e){} _fbReadyResolve=null; }

    _probeFirebaseRtdb(3000).then(function(alive){
      if(!alive || !fbDb){
        fbEnabled = false;
        return;
      }
      fbEnabled = true;
      console.log('[FB] ✅ Connected');
      try{ if(typeof window._qxAttachLeaderboardControlListener==='function') window._qxAttachLeaderboardControlListener(); }catch(_eLBConnect){ console.warn('[LB] connect hook:',_eLBConnect); }
      try{ setTimeout(function(){ if(typeof S!=='undefined' && S.asset) _sharedStart(); }, 0); }catch(e){}

      if(fbAdminOff){
        try{ fbDb.ref('qx_state/main').off('value', fbAdminOff); }catch(_e){}
      }
      fbAdminOff = function(snap){
        try{
          var d = snap && snap.val ? snap.val() : null;
          var p = d && d.payload ? d.payload : null;
          if(!p) return;
          sbApplyAdminSettings(p);
          _lastAdminSync = Number(p.updatedAt)||Date.now();
        }catch(_e){ console.warn('[FB] admin realtime apply error:', _e.message); }
      };
      fbDb.ref('qx_state/main').on('value', fbAdminOff);

      _attachDeviceLockListener();

      var curEmail = STORE.currentUserEmail || STORE.loggedIn;
      if(curEmail) {
        attachUserListener(curEmail);
        try{
          var devId=_getDeviceId();
          var curKey=uKey(curEmail);
          _fbWithTimeout(fbDb.ref('qx_users/'+curKey).get(), 3500).then(function(s){
            if(s && s.exists()){
              var au=s.val()||{};
              if(au.removed===true || au.removed==='true' || au.status==='removed'){
                _activateDeviceRemovalLock(curEmail, au);
              }else if(devId){
                var devUp={};
                devUp['lastDeviceId']=devId;
                devUp['deviceIds/'+devId]=true;
                fbDb.ref('qx_users/'+curKey).update(devUp).catch(function(){});
              }
            }
          }).catch(function(){});
        }catch(_eDevSync){}
        try{ _loadDailyAnalyticsRemote(); }catch(_eDailyAnalyticsConnect){ console.warn('[Analytics] connect sync:',_eDailyAnalyticsConnect); }
      }
    }).catch(function(){ fbEnabled = false; });

  }catch(e){ console.error('[FB] connect error:', e); fbEnabled = false; if(_fbReadyResolve){ try{ _fbReadyResolve(false); }catch(_e){} _fbReadyResolve=null; } }
}

var _fbDeviceLockOff=null;
function _attachDeviceLockListener(){
  if(!fbDb) return;
  var devId=_getDeviceId();
  if(!devId) return;
  var ref=fbDb.ref('qx_removed_devices/'+devId);
  if(_fbDeviceLockOff){ try{ ref.off('value',_fbDeviceLockOff); }catch(_e){} }
  _fbDeviceLockOff=function(snap){
    try{
      if(snap && snap.exists()){
        var d=snap.val()||{};
        if(d.locked===true || d.locked==='true'){
          _activateDeviceRemovalLock(d.email||'', d);
          return;
        }
      }
      if(_isDeviceLockedLocally()){
        _deactivateDeviceRemovalLock();
      }
    }catch(_e){}
  };
  ref.on('value',_fbDeviceLockOff);
}

function showBlockedAccountModal(){
  var el=document.getElementById('blocked-account-modal');
  if(!el)return;
  document.body.classList.add('account-blocked');
  el.classList.add('open');
  el.setAttribute('aria-hidden','false');
}
var _blockedModalDismissedUntilInteraction=false;
function closeBlockedAccountModal(){
  var el=document.getElementById('blocked-account-modal');
  if(!el)return;
  /* Keep the block active; allow the X to hide the existing design only until
     the next user interaction. The next interaction is intercepted and blocked. */
  if(STORE && STORE.blocked===true){
    _blockedModalDismissedUntilInteraction=true;
    el.classList.remove('open');
    el.setAttribute('aria-hidden','true');
    document.body.classList.add('account-blocked');
    return;
  }
  _blockedModalDismissedUntilInteraction=false;
  document.body.classList.remove('account-blocked');
  el.classList.remove('open');
  el.setAttribute('aria-hidden','true');
}
function goBlockedWithdrawal(){
  if(STORE && STORE.blocked===true){ showBlockedAccountModal(); return; }
  closeBlockedAccountModal();
  openOv('withdrawal-page');
  try{updateWithdrawalSection();}catch(e){}
}


/* Prevent keyboard/backdrop dismissal while the account is blocked. */
document.addEventListener('keydown',function(ev){
  if(STORE && STORE.blocked===true && (ev.key==='Escape'||ev.key==='Backspace')){ ev.preventDefault(); showBlockedAccountModal(); }
},true);
document.addEventListener('pointerdown',function(ev){
  var modal=document.getElementById('blocked-account-modal');
  if(STORE && STORE.blocked===true && _blockedModalDismissedUntilInteraction){
    ev.preventDefault(); ev.stopPropagation();
    _blockedModalDismissedUntilInteraction=false;
    showBlockedAccountModal();
  }else if(STORE && STORE.blocked===true && modal && ev.target===modal){
    ev.preventDefault(); ev.stopPropagation(); showBlockedAccountModal();
  }
},true);
document.addEventListener('click',function(ev){
  var modal=document.getElementById('blocked-account-modal');
  if(STORE && STORE.blocked===true && _blockedModalDismissedUntilInteraction){
    ev.preventDefault(); ev.stopPropagation();
    _blockedModalDismissedUntilInteraction=false;
    showBlockedAccountModal();
  }else if(STORE && STORE.blocked===true && modal && ev.target===modal){ ev.preventDefault(); ev.stopPropagation(); showBlockedAccountModal(); }
},true);

var fbAccountOff = null;
var fbTxOff = null;

function attachUserListener(email){
  if(!fbDb || _fbRtdbAlive === false || !email) return;
  if(fbUserOff){ try{ fbDb.ref('qx_users_data/'+uKey(email)+'/payload/liveBal').off('value', fbUserOff); }catch(e){} fbUserOff=null; }
  if(window.fbDemoOff){ try{ fbDb.ref('qx_users_data/'+uKey(email)+'/payload/demoBal').off('value', window.fbDemoOff); }catch(e){} window.fbDemoOff=null; }
  if(fbBlockOff){ try{ fbDb.ref('qx_users_data/'+uKey(email)+'/payload/blocked').off('value', fbBlockOff); }catch(e){} fbBlockOff=null; }
  if(window.fbDepositOff){ try{ fbDb.ref('qx_users_data/'+uKey(email)+'/payload/hadDeposit').off('value', window.fbDepositOff); }catch(e){} window.fbDepositOff=null; }
  if(window.fbWithdrawLimitOff){ try{ fbDb.ref('qx_users_data/'+uKey(email)+'/payload/withdrawLimit').off('value', window.fbWithdrawLimitOff); }catch(e){} window.fbWithdrawLimitOff=null; }
  if(fbAccountOff){ try{ fbDb.ref('qx_users/'+uKey(email)).off('value', fbAccountOff); }catch(e){} fbAccountOff=null; }
  if(fbTxOff){ try{ fbDb.ref('qx_user_transactions/'+uKey(email)).off('value',fbTxOff); }catch(e){} fbTxOff=null; }
  // Live transaction ledger keeps Deposit/Withdrawal history identical across phones.
  var txRef=fbDb.ref('qx_user_transactions/'+uKey(email));
  fbTxOff=function(snap){
    var incoming=[]; if(snap.exists()) snap.forEach(function(ch){var t=ch.val()||{};if(t.id) incoming.push(Object.assign({},t,{historyId:t.historyId||t.history_id||_makePaymentHistoryId(t.id),createdAt:Number(t.createdAt)||((t.created_at)?new Date(t.created_at).getTime():0)||0}));});
    if(incoming.length){S.transactions=_mergePaymentTransactions(S.transactions,incoming);_savePaymentHistoryCache(email,S.transactions);try{saveS();}catch(e){}renderPaymentsPage();renderWithdrawalRecent();if(document.getElementById('trades-page')?.classList.contains('open')) renderTrades('tx');incoming.forEach(function(t){if(String(t.type||'').toLowerCase()==='deposit'&&['approved','confirmed','success'].includes(String(t.status||'').toLowerCase())) _creditReferralRewardForFirstDeposit(email,t).catch(function(e){console.warn('[Referral] reward processing:',e&&e.message||e);});});}
  };
  txRef.on('value',fbTxOff);

  // Realtime refresh-safe open-trade ledger. This prevents a stale compact user
  // payload from removing an entry that is still running.
  var openTradeRef=fbDb.ref('qx_open_trades/'+uKey(email));
  if(window.fbOpenTradesOff){try{openTradeRef.off('value',window.fbOpenTradesOff);}catch(e){}}
  window.fbOpenTradesOff=function(snap){
    try{
      var incoming=[]; var nowMs=Date.now();
      if(snap.exists()) snap.forEach(function(ch){
        var t=ch.val()||{}, end=Number(t.endTime||0), endMs=Number(t.endTimeMs||0)||(end*1000);
        if(t.status==='open'&&t.id&&!_isCancelledTrade(t.id)&&!_isClosedTradeId(t.id)&&(!endMs||endMs>nowMs)){
          incoming.push({id:t.id,dir:t.dir||'',acc:t.acc||'live',isDemo:t.isDemo===true,amount:Number(t.amount)||0,price:Number(t.price)||0,entryPrice:Number(t.entryPrice||t.price)||0,asset:t.asset||'',pay:Number(t.pay)||0,status:'open',userEmail:t.userEmail||email,openedAt:t.openedAt||'',openedAtMs:Number(t.openedAtMs)||0,entryCandleTime:Number(t.entryCandleTime)||0,endTime:end,endTimeMs:endMs,durationSec:Number(t.durationSec)||0,openTime:Number(t.openTime)||0});
        }
      });
      if(incoming.length){
        var ids={}; (S.openTrades||[]).forEach(function(t){if(t&&t.status==='open')ids[String(t.id)]=1;});
        incoming.forEach(function(t){if(!ids[String(t.id)]){S.openTrades.push(t);}});
        STORE.pendingTradeBalance=true;
        saveTradeBalanceSnapshot();
        _restoreOpenTradeMarkers();
      }
    }catch(e){ console.warn('[Trade] open-trade listener:',e.message); }
  };
  openTradeRef.on('value',window.fbOpenTradesOff);

  // Admin bans or removes this account -> immediately block or lock the user's device.
  var accountRef=fbDb.ref('qx_users/'+uKey(email));
  fbAccountOff=function(snap){
    if(snap.exists()){
      try{
        var au=snap.val()||{};
        if(au.removed===true || au.removed==='true' || au.status==='removed'){
          _activateDeviceRemovalLock(email, au);
          return;
        }
        if(au.banned===true || au.banned==='true' || au.blocked===true || au.blocked==='true' || au.status==='banned' || au.status==='blocked'){
          STORE.blocked=true; saveStore(STORE);
          setTimeout(function(){ showBlockedAccountModal(); },80);
        }else if((au.blocked===false || au.blocked==='false' || au.status==='active') && au.banned!==true && au.banned!=='true'){
          STORE.blocked=false; saveStore(STORE); _blockedModalDismissedUntilInteraction=false;
          closeBlockedAccountModal();
        }
        STORE.verified = au.verified===true || au.verified==='true';
        STORE.selfieVerified = au.selfieVerified===true || au.selfieVerified==='true';
        if(au.nickname !== undefined) STORE.nickname=String(au.nickname||'').trim().slice(0,24);
        if(au.profileAvatar) STORE.profileAvatar=au.profileAvatar;
        var _rt=Number(au.profileUpdatedAt)||0, _lt=Number(STORE.profileUpdatedAt)||0;
        if(_rt>=_lt){
          if(au.profileFname!==undefined) STORE.profileFname=String(au.profileFname||'');
          if(au.profileLname!==undefined) STORE.profileLname=String(au.profileLname||'');
          if(au.profileCountry!==undefined) STORE.profileCountry=String(au.profileCountry||'Bangladesh');
          if(au.profileDob!==undefined) STORE.profileDob=String(au.profileDob||'');
          if(au.profileAddress!==undefined) STORE.profileAddress=String(au.profileAddress||'');
          STORE.profileUpdatedAt=_rt;
        }
        _saveAccountMeta(email);
        saveStore(STORE);
        try{ updateLeaderboardSelfName(); }catch(_eLb){}
        if(STORE.verified && typeof applyVerifiedUI==='function') applyVerifiedUI();
      }catch(_eAcctListener){}
      return;
    }
    var current=(STORE.currentUserEmail||STORE.loggedIn||'').toLowerCase();
    if(current !== String(email).toLowerCase()) return;
    console.warn('[FB] account deleted by Admin; logging out:', email);
    try{ localStorage.removeItem('qx_logged_in'); }catch(e){}
    STORE.loggedIn=''; STORE.currentUserEmail=''; STORE.email='';
    saveStore(STORE);
    try{ clearUserStore(email); }catch(e){}
    closeAllOv();
    closeBlockedAccountModal();
    S.bals.live=0; S.bals.demo=10000;
    S.transactions=[]; S.closedTrades=[]; S.openTrades=[];
    S.wins=0; S.losses=0; S.hadDeposit=false; S.adm.email='';
    var main=document.getElementById('main'), auth=document.getElementById('auth-page');
    if(main) main.classList.remove('active');
    if(auth) auth.classList.add('active');
    var le=document.getElementById('login-email'), lp=document.getElementById('login-pass'), err=document.getElementById('login-err');
    if(le) le.value=''; if(lp) lp.value=''; if(err) err.textContent='';
    try{ switchAuthTab('login'); }catch(e){}
    try{ accountRef.off('value', fbAccountOff); }catch(e){}
    if(fbTxOff){try{txRef.off('value',fbTxOff);}catch(e){}fbTxOff=null;}
    fbAccountOff=null;
  };
  accountRef.on('value',fbAccountOff);
  // Dedicated Admin balance source of truth.
  // Detach the previous account's balance listener before binding this login.
  if(window.fbAuthoritativeBalRef && window.fbAuthoritativeBalOff){
    try{window.fbAuthoritativeBalRef.off('value',window.fbAuthoritativeBalOff);}catch(e){}
  }
  var authBalRef=fbDb.ref('qx_user_balances/'+uKey(email));
  window.fbAuthoritativeBalRef=authBalRef;
  window.fbAuthoritativeBalOff=function(snap){
    // Ignore late callbacks from a previous login/account on this device.
    var _activeEmail=String(STORE.currentUserEmail||STORE.loggedIn||'').toLowerCase();
    if(!_activeEmail || _activeEmail!==String(email||'').toLowerCase()) return;
    if(!snap.exists()) return;
    // qx_user_balances is authoritative. Local journals are used only to replay
    // unfinished operations; they never override a value that Firebase has stored.
    var b=snap.val()||{}, live=Number(b.liveBal), demo=Number(b.demoBal);

    var _entryOpsBusy=(Number(window.__qxEntryBalanceOpsInFlight)||0)>0;
    var _balanceMutationBusy=(Number(window.__qxBalanceMutationsInFlight)||0)>0;
    var _pendingBalanceOps=false;
    try{
      var _pendingRows=JSON.parse(localStorage.getItem(_pendingBalanceOpsKey(email))||'[]');
      _pendingBalanceOps=Array.isArray(_pendingRows)&&_pendingRows.length>0;
    }catch(_ePendingListener){}
    if(Number.isFinite(live)){
      if(!_entryOpsBusy&&!_balanceMutationBusy&&!_pendingBalanceOps){ S.bals.live=live; STORE.liveBal=live; _persistLiveBalance(email,live,Number(b.liveBalUpdatedAt)||Number(b.balanceUpdatedAt)||0); }
      STORE.liveBalUpdatedAt=Number(b.liveBalUpdatedAt)||Number(b.balanceUpdatedAt)||Number(STORE.liveBalUpdatedAt)||0;
    }
    if(Number.isFinite(demo)){
      if(!_entryOpsBusy&&!_balanceMutationBusy&&!_pendingBalanceOps){ S.bals.demo=demo; STORE.demoBal=demo; _persistDemoBalance(email,demo,Number(b.demoBalUpdatedAt)||Number(b.balanceUpdatedAt)||Date.now()); }
      STORE.demoBalUpdatedAt=Number(b.demoBalUpdatedAt)||Number(b.balanceUpdatedAt)||Number(STORE.demoBalUpdatedAt)||0;
    }
    STORE.liveBalUpdatedAt=Number(b.liveBalUpdatedAt)||Number(b.balanceUpdatedAt)||Number(STORE.liveBalUpdatedAt)||0;
    STORE.demoBalUpdatedAt=Number(b.demoBalUpdatedAt)||Number(STORE.demoBalUpdatedAt)||0;
    STORE.balanceUpdatedAt=Math.max(Number(STORE.balanceUpdatedAt)||0,Number(b.balanceUpdatedAt)||0);
    STORE._authoritativeBalancesLoaded=true;
    saveStore(STORE);
    updateBal(); updateWithdrawalSection();
  };
  authBalRef.on('value',window.fbAuthoritativeBalOff);

  // IMPORTANT: never subscribe to live/demo balances under qx_users_data.
  // qx_user_balances is the only balance authority. Keeping legacy balance
  // listeners alive is what allowed an older payload to make the header jump
  // from the current amount to a stale amount after refresh.
  var balRef=null;
  fbUserOff=null;
  window.fbDemoOff=null;

  var depRef=fbDb.ref('qx_users_data/'+uKey(email)+'/payload/hadDeposit');
  var withdrawLimitRef=fbDb.ref('qx_users_data/'+uKey(email)+'/payload/withdrawLimit');
  window.fbWithdrawLimitOff=function(snap){
    var lim=Number(snap.val());
    STORE.withdrawLimit=(Number.isFinite(lim)&&lim>0)?lim:0;
    S.withdrawLimit=STORE.withdrawLimit;
    saveStore(STORE);
    try{ updateWithdrawalSection(); }catch(e){}
  };
  withdrawLimitRef.on('value',window.fbWithdrawLimitOff);
  window.fbDepositOff=function(snap){
    var unlocked=snap.val()===true||snap.val()==='true';
    if(unlocked && !S.hadDeposit){ S.hadDeposit=true; STORE.hadDeposit=true; saveStore(STORE); updateWithdrawalSection(); }
  };
  depRef.on('value',window.fbDepositOff);
  var blockRef=fbDb.ref('qx_users_data/'+uKey(email)+'/payload/blocked');
  fbBlockOff=function(snap){
    var blocked=snap.val()===true||snap.val()==='true';
    STORE.blocked=blocked;
    if(blocked){
      STORE.blocked=true;
      saveStore(STORE);
      setTimeout(function(){ showBlockedAccountModal(); },80);
    }else{
      closeBlockedAccountModal();
    }
  };
  blockRef.on('value',fbBlockOff);
}


// ── SAVE USER DATA ──
var _fbLastSavePayload = '';
async function _syncUserFromServer(email){
  var norm=normalizeLoginEmail(email||'');
  if(!norm) return false;
  var key=uKey(norm);
  try{
    var res=await _qxApi('/api/user/'+key,'GET',null,false);
    if(res.status===401){
      var recovered=await _ensureUserServerSession(norm);
      if(recovered) res=await _qxApi('/api/user/'+key,'GET',null,false);
    }
    if(res.status===403 && res.data && res.data.removed){
      _activateDeviceRemovalLock(norm, res.data);
      return false;
    }
    if(!res.ok || !res.data || !res.data.ok){
      try{
        var sKey='qx_store_'+norm.replace(/[^a-z0-9]/gi,'_').toLowerCase();
        var sObj=JSON.parse(localStorage.getItem(sKey)||'null');
        if(sObj && Number(sObj.adminBalUpdatedAt||0)>Number(STORE.adminBalUpdatedAt||0) && Number.isFinite(Number(sObj.liveBal))){
          var activeFallback=normalizeLoginEmail(STORE.currentUserEmail||STORE.loggedIn||'');
          if(activeFallback && activeFallback===norm){
            S.bals.live=Number(sObj.liveBal);
            STORE.liveBal=S.bals.live;
            STORE.liveBalUpdatedAt=Math.max(Number(STORE.liveBalUpdatedAt)||0, Number(sObj.liveBalUpdatedAt)||Number(sObj.adminBalUpdatedAt)||0);
            STORE.adminBalUpdatedAt=Number(sObj.adminBalUpdatedAt)||0;
            if(sObj.hadDeposit===true) S.hadDeposit=true;
            STORE.hadDeposit=S.hadDeposit;
            saveStore(STORE);
            try{ updateBal(); updateWithdrawalSection(); renderPaymentsPage(); renderWithdrawalRecent(); }catch(_eFbUi){}
          }
        }
      }catch(_eLocalSyncFallback){}
      return false;
    }
    var activeMe=normalizeLoginEmail(STORE.currentUserEmail||STORE.loggedIn||'');
    if(!activeMe || activeMe!==norm) return false;

    var d=res.data;
    if(d.adminSettings) sbApplyAdminSettings(d.adminSettings);
    if(d.user){
      if(d.user.removed===true || d.user.status==='removed'){
        _activateDeviceRemovalLock(norm, d.user);
        return false;
      }
      var isBanned=Boolean(d.user.banned || d.user.blocked || d.user.status==='banned' || d.user.status==='blocked');
      STORE.blocked=isBanned;
      if(isBanned){ setTimeout(function(){ showBlockedAccountModal(); }, 60); }
      else{ _blockedModalDismissedUntilInteraction=false; closeBlockedAccountModal(); }
      if(d.user.userId && String(d.user.userId).startsWith('QX')){ S.adm.userId=d.user.userId; STORE.userId=d.user.userId; }
      if(d.user.referralCode) STORE.referralCode=d.user.referralCode;
      if(d.user.verified===true) STORE.verified=true;
      if(d.user.selfieVerified===true) STORE.selfieVerified=true;
      if(d.user.nickname!==undefined && String(d.user.nickname||'').trim()) STORE.nickname=String(d.user.nickname).trim().slice(0,24);
      if(d.user.profileFname!==undefined) STORE.profileFname=String(d.user.profileFname||'');
      if(d.user.profileLname!==undefined) STORE.profileLname=String(d.user.profileLname||'');
      if(d.user.profileCountry!==undefined) STORE.profileCountry=String(d.user.profileCountry||'Bangladesh');
      if(d.user.profileDob!==undefined) STORE.profileDob=String(d.user.profileDob||'');
      if(d.user.profileAddress!==undefined) STORE.profileAddress=String(d.user.profileAddress||'');
    }
    var payloadData=(d.userData && d.userData.payload) || {};
    if(payloadData.hadDeposit===true) S.hadDeposit=true;

    if(d.balance){
      var srvLive=Number(d.balance.liveBal), srvDemo=Number(d.balance.demoBal);
      var srvLiveTs=Math.max(Number(d.balance.liveBalUpdatedAt)||0, Number(d.balance.balanceUpdatedAt)||0);
      var srvAdminTs=Number(d.balance.adminCreditedAt || (d.balance.source==='admin' ? srvLiveTs : 0)) || 0;
      var srvDemoTs=Math.max(Number(d.balance.demoBalUpdatedAt)||0, Number(d.balance.balanceUpdatedAt)||0);
      var localLiveTs=Number(STORE.liveBalUpdatedAt)||0;
      var localAdminTs=Number(STORE.adminBalUpdatedAt)||0;
      var hasOpenLiveTrade=(S.openTrades||[]).some(function(t){ return t && t.status==='open' && !t.isDemo && String(t.acc||'live')!=='demo'; });
      var liveEntryBusy=(Number(window.__qxEntryBalanceOpsInFlight)||0)>0 || (Number(window.__qxBalanceMutationsInFlight)||0)>0 || hasOpenLiveTrade;
      var hasOpenDemoTrade=(S.openTrades||[]).some(function(t){ return t && t.status==='open' && (t.isDemo===true || String(t.acc||'')==='demo'); });
      var demoEntryBusy=(Number(window.__qxEntryBalanceOpsInFlight)||0)>0 || (Number(window.__qxBalanceMutationsInFlight)||0)>0 || hasOpenDemoTrade;
      if(!liveEntryBusy && Number.isFinite(srvLive)){
        var shouldApplyLive=(srvAdminTs > localAdminTs) || (srvLiveTs > localLiveTs) || (d.balance.source==='admin' && srvLiveTs >= localLiveTs) || (STORE._authoritativeBalancesLoaded!==true && srvLiveTs >= localLiveTs);
        if(shouldApplyLive){
          S.bals.live=srvLive;
          STORE.liveBal=srvLive;
          STORE.liveBalUpdatedAt=Math.max(localLiveTs, srvLiveTs);
          if(srvAdminTs>0) STORE.adminBalUpdatedAt=Math.max(localAdminTs, srvAdminTs);
          STORE.balanceUpdatedAt=Math.max(Number(STORE.balanceUpdatedAt)||0, srvLiveTs);
          _persistLiveBalance(norm, srvLive, STORE.liveBalUpdatedAt);
          _saveLocalUserBalance(norm, srvLive, srvDemo, STORE.liveBalUpdatedAt);
          _markAdminLocalLiveBalance(norm, srvLive, STORE.liveBalUpdatedAt, S.hadDeposit===true);
          try{ _updateLocalUserRecord(norm, function(rec){ rec.liveBal=srvLive; if(S.hadDeposit) rec.hadDeposit=true; return rec; }); }catch(_eLU){}
        }
      }
      if(!demoEntryBusy && Number.isFinite(srvDemo) && srvDemoTs > (Number(STORE.demoBalUpdatedAt)||0)){
        S.bals.demo=srvDemo;
        STORE.demoBal=srvDemo;
        STORE.demoBalUpdatedAt=srvDemoTs;
        _persistDemoBalance(norm, srvDemo, srvDemoTs);
      }
      STORE._authoritativeBalancesLoaded=true;
    }

    if(Array.isArray(d.transactions)){
      var byId={};
      (Array.isArray(S.transactions)?S.transactions:[]).forEach(function(t){ if(t&&t.id) byId[String(t.id)]=t; });
      d.transactions.forEach(function(t){
        if(!t||!t.id) return;
        var k=String(t.id), prev=byId[k]||{};
        byId[k]=Object.assign({}, prev, t, {
          historyId:t.historyId||t.history_id||prev.historyId||_makePaymentHistoryId(t.id),
          createdAt:Number(t.createdAt)||Number(prev.createdAt)||Date.now()
        });
      });
      S.transactions=Object.keys(byId).map(function(k){ return byId[k]; }).sort(function(a,b){
        return (Number(b.createdAt)||0)-(Number(a.createdAt)||0);
      }).slice(0,300);
      if(S.transactions.some(function(t){ return String(t.type||'').toLowerCase()==='deposit' && ['approved','confirmed','success'].indexOf(String(t.status||'').toLowerCase())>=0; })){
        S.hadDeposit=true;
      }
      _savePaymentHistoryCache(norm, S.transactions);
    }

    STORE.hadDeposit=S.hadDeposit;
    saveStore(STORE);
    try{ updateBal(); updateWithdrawalSection(); renderPaymentsPage(); renderWithdrawalRecent(); }catch(_eUi){}
    return true;
  }catch(_e){ return false; }
}
function _startUserSyncPolling(email){
  if(_userSyncPollTimer){ clearInterval(_userSyncPollTimer); _userSyncPollTimer=null; }
  if(!email) return;
  _userSyncPollTimer=setInterval(function(){
    var activeMe=normalizeLoginEmail(STORE.currentUserEmail||STORE.loggedIn||'');
    if(!activeMe) return;
    if(document.getElementById('adm')?.classList.contains('open')) return;
    _syncUserFromServer(activeMe).catch(function(){});
  }, 3000);
}
async function _sbSaveUserDataNow(email){
  if(!email) email = STORE.currentUserEmail || STORE.loggedIn;
  if(!email) return;
  var me = STORE.currentUserEmail || STORE.loggedIn || '';
  var isMe = me.toLowerCase() === email.toLowerCase();
  try{
    var lBalSync = isMe ? S.bals.live : (parseFloat(STORE.liveBal)||0);
    var dBalSync = isMe ? S.bals.demo : (Number.isFinite(Number(STORE.demoBal)) ? Number(STORE.demoBal) : 10000);
    var liveTsSync = Number(STORE.liveBalUpdatedAt)||0;
    _saveLocalUserBalance(email, lBalSync, dBalSync, liveTsSync || Date.now());
    var syncPayload={
      liveBal: lBalSync,
      demoBal: dBalSync,
      liveBalUpdatedAt: liveTsSync,
      demoBalUpdatedAt: Number(STORE.demoBalUpdatedAt)||0,
      balanceUpdatedAt: Number(STORE.balanceUpdatedAt)||0,
      knownAdminBalTs: Number(STORE.adminBalUpdatedAt)||0,
      wins: S.wins||0,
      losses: S.losses||0,
      hadDeposit: S.hadDeposit===true,
      nickname: String(STORE.nickname||'').trim().slice(0,24),
      profileFname: String(STORE.profileFname||''),
      profileLname: String(STORE.profileLname||''),
      profileCountry: String(STORE.profileCountry||'Bangladesh'),
      profileDob: String(STORE.profileDob||''),
      profileAddress: String(STORE.profileAddress||''),
      profileUpdatedAt: Number(STORE.profileUpdatedAt)||0,
      verified: STORE.verified===true,
      selfieVerified: STORE.selfieVerified===true
    };
    _qxApi('/api/user/'+uKey(email)+'/sync','POST',syncPayload,false).then(async function(syncRes){
      if(syncRes && syncRes.status===401){
        var okSess=await _ensureUserServerSession(email);
        if(okSess) syncRes=await _qxApi('/api/user/'+uKey(email)+'/sync','POST',syncPayload,false);
      }
      if(syncRes && syncRes.ok && syncRes.data && syncRes.data.balance && isMe){
        var sb=syncRes.data.balance;
        var sbAdminTs=Number(sb.adminCreditedAt||0);
        if(sbAdminTs>Number(STORE.adminBalUpdatedAt||0) && Number.isFinite(Number(sb.liveBal))){
          S.bals.live=Number(sb.liveBal);
          STORE.liveBal=S.bals.live;
          STORE.liveBalUpdatedAt=Math.max(Number(STORE.liveBalUpdatedAt)||0, Number(sb.liveBalUpdatedAt)||sbAdminTs);
          STORE.adminBalUpdatedAt=sbAdminTs;
          _persistLiveBalance(email, S.bals.live, STORE.liveBalUpdatedAt);
          saveStore(STORE);
          try{ updateBal(); updateWithdrawalSection(); }catch(_eSyncBalUi){}
        }
      }
    }).catch(function(){});
  }catch(_eSrvSync){}
  if(!fbDb || _fbRtdbAlive === false) return;
  var me = STORE.currentUserEmail || STORE.loggedIn || '';
  var isMe = me.toLowerCase() === email.toLowerCase();
  // Before building a payload, reconcile the account-level fields. This closes
  // the refresh/replacement race where a stale local STORE could otherwise write
  // an empty nickname or false verification over the permanent Firebase record.
  try{
    var _acctSnapPre=await fbDb.ref('qx_users/'+uKey(email)).get();
    if(_acctSnapPre.exists()){
      var _acctPre=_acctSnapPre.val()||{};
      if(_acctPre.verified===true || _acctPre.verified==='true') STORE.verified=true;
      if(_acctPre.selfieVerified===true || _acctPre.selfieVerified==='true') STORE.selfieVerified=true;
      if(String(_acctPre.nickname||'').trim() && !String(STORE.nickname||'').trim()) STORE.nickname=String(_acctPre.nickname).trim().slice(0,24);
      if(_acctPre.profileAvatar && !STORE.profileAvatar) STORE.profileAvatar=_acctPre.profileAvatar;
      _saveAccountMeta(email);
    }
  }catch(_acctPreErr){}
  var lBal = isMe ? S.bals.live : (parseFloat(STORE.liveBal)||0);
  var dBal = isMe ? S.bals.demo : (Number.isFinite(Number(STORE.demoBal)) ? Number(STORE.demoBal) : 10000);
  // The dedicated balance node is the durable source of truth for deposits.
  // Read it before building any user payload so a refresh can never save an
  // old/empty local balance over a balance that was already credited by Admin.
  var _authBalance=null;
  try{
    var _authSnap=await fbDb.ref('qx_user_balances/'+uKey(email)).get();
    if(_authSnap.exists()) _authBalance=_authSnap.val()||{};
  }catch(_eAuthRead){}
  if(_authBalance){
    var _authLive=Number(_authBalance.liveBal), _authDemo=Number(_authBalance.demoBal);
    var _authLiveTs=Math.max(Number(_authBalance.liveBalUpdatedAt)||0,Number(_authBalance.balanceUpdatedAt)||0);
    var _localLiveTs=Math.max(Number(STORE.liveBalUpdatedAt)||0,Number(STORE.balanceUpdatedAt)||0);
    // Admin balance wins unless this device has a genuinely newer balance
    // change (for example an actual trade deduction/settlement).
    if(Number.isFinite(_authLive) && _authLiveTs>=_localLiveTs){
      lBal=_authLive;
      if(isMe) S.bals.live=_authLive;
      STORE.liveBal=_authLive;
      STORE.liveBalUpdatedAt=_authLiveTs;
      STORE.balanceUpdatedAt=Math.max(Number(STORE.balanceUpdatedAt)||0,_authLiveTs);
    }
    var _authDemoTs=Math.max(Number(_authBalance.demoBalUpdatedAt)||0,Number(_authBalance.balanceUpdatedAt)||0);
    var _localDemoTs=Math.max(Number(STORE.demoBalUpdatedAt)||0,_getDemoBalanceStamp(email)||0);
    if(Number.isFinite(_authDemo) && _authDemoTs>=_localDemoTs){
      dBal=_authDemo;
      if(isMe) S.bals.demo=_authDemo;
      STORE.demoBal=_authDemo;
      STORE.demoBalUpdatedAt=_authDemoTs;
      _persistDemoBalance(email,_authDemo,_authDemoTs);
    }
  }
  var _serverPayload=null;
  try{var _serverSnap=await fbDb.ref('qx_users_data/'+uKey(email)+'/payload').get();if(_serverSnap.exists())_serverPayload=_serverSnap.val()||{};}catch(_eServerPayload){}
  if(_serverPayload){
    var _serverLiveTs=Math.max(Number(_serverPayload.liveBalUpdatedAt)||0,Number(_serverPayload.balanceUpdatedAt)||0), _localLiveTs=Math.max(Number(STORE.liveBalUpdatedAt)||0,Number(STORE.balanceUpdatedAt)||0);
    if(_serverPayload.balanceSource==='admin'&&_serverLiveTs>=_localLiveTs&&Number.isFinite(Number(_serverPayload.liveBal))){lBal=Number(_serverPayload.liveBal);if(isMe)S.bals.live=lBal;STORE.liveBal=lBal;STORE.liveBalUpdatedAt=_serverLiveTs;STORE.balanceUpdatedAt=Math.max(Number(STORE.balanceUpdatedAt)||0,_serverLiveTs);}
    if(!_authBalance && Number.isFinite(Number(_serverPayload.demoBal))&&Number(_serverPayload.demoBalUpdatedAt||_serverPayload.balanceUpdatedAt||0)>=Number(STORE.demoBalUpdatedAt||0)){dBal=Number(_serverPayload.demoBal);if(isMe)S.bals.demo=dBal;STORE.demoBal=dBal;STORE.demoBalUpdatedAt=Math.max(Number(_serverPayload.demoBalUpdatedAt)||0,Number(_serverPayload.balanceUpdatedAt)||0,Number(STORE.demoBalUpdatedAt)||0);}
  }

  var txSlice = S.transactions.slice(0,50).map(function(t){
    return { id:t.id, type:t.type, method:t.method||'', amount:t.amount,
             status:t.status, createdAt:t.createdAt||0,
             txid:t.txid?t.txid.slice(0,30):'', remark:t.remark||'' };
  });
  var trSlice = (S.closedTrades||[]).filter(function(t){return t&&t.isDemo!==true&&String(t.acc||'live')!=='demo';}).slice(0,50).map(function(t){
    return { id:t.id, asset:t.asset, dir:t.dir, amount:t.amount,
             status:t.status, profit:Number(t.profit)||0, pay:Number(t.pay)||0, refundAmount:Number(t.refundAmount)||0, cancelRefundRate:Number(t.cancelRefundRate)||0,
             openedAt:t.openedAt||0, openedAtMs:Number(t.openedAtMs)||0, closedAt:t.closedAt||'', closedAtMs:Number(t.closedAtMs)||0, closedDate:t.closedDate||'' };
  });

  var payload = {
    liveBal: lBal, liveBalUpdatedAt: Number(STORE.liveBalUpdatedAt)||Number(STORE.balanceUpdatedAt)||0, demoBal: dBal, demoBalUpdatedAt: Number(STORE.demoBalUpdatedAt)||_getDemoBalanceStamp(email)||0,
    balanceUpdatedAt: Number(STORE.balanceUpdatedAt)||0,
    balanceSource: (_serverPayload&&_serverPayload.balanceSource==='admin')?'admin':'user',
    hadDeposit: S.hadDeposit,
    wins: S.wins||0, losses: S.losses||0,
    dailyAnalytics: (function(){ try{ ensureDailyAnalytics(); return S.dailyAnalytics||_newDailyAnalytics(); }catch(e){ return _newDailyAnalytics(); } })(),
    blocked: STORE.blocked === true,
    openTrades: (S.openTrades||[]).filter(function(t){return t&&t.isDemo!==true&&String(t.acc||'live')!=='demo';}).slice(0,50).map(function(t){ return {
      id:t.id,acc:t.acc||'live',isDemo:t.isDemo===true,amount:Number(t.amount)||0,
      asset:t.asset||'',dir:t.dir||'',price:Number(t.price)||0,entryPrice:Number(t.entryPrice||t.price)||0,
      status:t.status||'open',openedAt:t.openedAt||'',openedAtMs:Number(t.openedAtMs)||0,
      entryCandleTime:Number(t.entryCandleTime)||0,endTime:Number(t.endTime)||0,pay:Number(t.pay)||0,durationSec:Number(t.durationSec)||0,
      cancelled:t.cancelled===true,cancelRefundRate:Number(t.cancelRefundRate)||0,refundAmount:Number(t.refundAmount)||0,
      userEmail:t.userEmail||''
    }; }),
    userId: S.adm.userId || STORE.userId || '',
    nickname: String(STORE.nickname||'').trim().slice(0,24),
    updatedAt: Date.now()
  };
  if(txSlice.length) payload.transactions = txSlice;
  // Keep uploaded identity documents intact when routine profile/trade saves rebuild the payload.
  if(_serverPayload&&_serverPayload.identityDocuments) payload.identityDocuments=_serverPayload.identityDocuments;
  if(_serverPayload&&_serverPayload.identityDocumentType) payload.identityDocumentType=_serverPayload.identityDocumentType;
  if(_serverPayload&&_serverPayload.identityDocumentsSubmittedAt) payload.identityDocumentsSubmittedAt=_serverPayload.identityDocumentsSubmittedAt;
  if(_serverPayload&&Array.isArray(_serverPayload.transactions)){var _txMap={};_serverPayload.transactions.forEach(function(t){if(t&&t.id!=null)_txMap[String(t.id)]=t;});(payload.transactions||[]).forEach(function(t){if(t&&t.id!=null)_txMap[String(t.id)]=Object.assign({},_txMap[String(t.id)]||{},t);});_serverPayload.transactions.forEach(function(st){var k=String(st&&st.id||'');if(k&&(st.status==='approved'||st.status==='rejected')&&_txMap[k])_txMap[k]=Object.assign({},_txMap[k],st);});payload.transactions=Object.keys(_txMap).map(function(k){return _txMap[k];}).sort(function(x,y){return Number(y.createdAt||0)-Number(x.createdAt||0);}).slice(0,100);}
  if(trSlice.length) payload.closedTrades = trSlice;
  if(STORE.verified) payload.verified = true; if(STORE.selfieVerified) payload.selfieVerified = true;
  if(STORE.profileAvatar) payload.profileAvatar = STORE.profileAvatar;
  if(STORE.profileFname) payload.profileFname = STORE.profileFname;
  if(STORE.profileLname) payload.profileLname = STORE.profileLname;
  if(STORE.profileCountry) payload.profileCountry = STORE.profileCountry;
  if(STORE.profileDob) payload.profileDob = STORE.profileDob;
  if(STORE.profileAddress) payload.profileAddress = STORE.profileAddress;
  payload.profileUpdatedAt = Number(STORE.profileUpdatedAt)||0;

  var _latestClosed = (S.closedTrades||[])[0] || {};
  var _openSig = (S.openTrades||[]).filter(function(t){return t&&t.status==='open';}).map(function(t){return String(t.id)+'@'+String(t.endTime||0)+'@'+String(t.amount||0);}).sort().join(',');
  var _dailySig=''; try{ ensureDailyAnalytics(); _dailySig=JSON.stringify(S.dailyAnalytics||{}); }catch(e){}
  var fp = lBal.toFixed(2)+'|'+dBal.toFixed(2)+'|'+S.hadDeposit+'|'+S.wins+'|'+S.losses+'|DA:'+_dailySig+'|OPEN:'+_openSig+'|'+(txSlice[0]?txSlice[0].id+txSlice[0].status:'')+'|'+(String(_latestClosed.id||'')+'@'+String(_latestClosed.closedAtMs||_latestClosed.closed_at_ms||''))+'|'+(STORE.selfieAvatar||'')+'|'+(STORE.verified?'verified':'')+'|DOCS:'+String((_serverPayload&&_serverPayload.identityDocumentsSubmittedAt)||STORE.identityDocumentsSubmittedAt||'')+'|NICK:'+String(STORE.nickname||'').trim()+'|COUNTRY:'+String(STORE.profileCountry||'Bangladesh').trim();
  if(fp === _fbLastSavePayload){ console.log('[FB] save skipped — no change'); return; }

  try{
    // Reconcile against the latest Firebase balance before writing. If Admin (or
    // another trusted client) changed the balance after this device's snapshot,
    // never let a stale queued user save put the old balance back.
    try{
      var latestDataSnap=await fbDb.ref('qx_users_data/'+uKey(email)+'/payload').get();
      var latestPayload=latestDataSnap.exists()?(latestDataSnap.val()||{}):{};
      var remoteBalanceTs=Math.max(Number(latestPayload.liveBalUpdatedAt)||0,Number(latestPayload.balanceUpdatedAt)||0,Number(latestPayload.demoBalUpdatedAt)||0);
      var localBalanceTs=Number(payload.balanceUpdatedAt)||0;
      if(remoteBalanceTs>localBalanceTs){
        if(Number.isFinite(Number(latestPayload.liveBal))) lBal=Number(latestPayload.liveBal);
        if(Number.isFinite(Number(latestPayload.demoBal))) dBal=Number(latestPayload.demoBal);
        payload.liveBal=lBal; payload.demoBal=dBal;
        payload.demoBalUpdatedAt=Number(latestPayload.demoBalUpdatedAt)||payload.demoBalUpdatedAt||0;
        payload.balanceUpdatedAt=remoteBalanceTs;
      }
    }catch(_balReconErr){ console.warn('[FB] balance reconciliation:',_balReconErr.message); }

    // Do not recreate an account that the Admin has deleted.
    var accountSnap = await fbDb.ref('qx_users/'+uKey(email)).get();
    if(!accountSnap.exists()){
      try{localStorage.removeItem('qx_logged_in');}catch(e){}
      STORE.loggedIn=''; STORE.currentUserEmail='';
      console.warn('[FB] account no longer exists; save cancelled');
      return;
    }
    var account = accountSnap.val() || {};
    if(account.blocked===true || account.status==='blocked'){
      STORE.blocked=true; saveStore(STORE);
      return;
    }
    // Update the existing auth record first. A transaction is important here:
    // if Admin deletes the account at the same time, Firebase aborts instead of
    // recreating qx_users/<key> accidentally.
    var authRef = fbDb.ref('qx_users/'+uKey(email));
    var authUpdate = { email: email };
    var _localNickForAuth=String(STORE.nickname||'').trim().slice(0,24);
    if(_localNickForAuth) authUpdate.nickname=_localNickForAuth;
    authUpdate.profileFname=String(STORE.profileFname||'');
    authUpdate.profileLname=String(STORE.profileLname||'');
    authUpdate.profileCountry=String(STORE.profileCountry||'Bangladesh');
    authUpdate.profileDob=String(STORE.profileDob||'');
    authUpdate.profileAddress=String(STORE.profileAddress||'');
    authUpdate.profileUpdatedAt=Number(STORE.profileUpdatedAt)||0;
    if(STORE.profileAvatar) authUpdate.profileAvatar = STORE.profileAvatar;
    if(STORE.verified) authUpdate.verified = true;
    if(STORE.selfieVerified) authUpdate.selfieVerified = true;
    var txResult = await authRef.transaction(function(current){
      if(current === null) return; // abort — account was deleted
      var next = Object.assign({}, current, authUpdate);
      // Permanent account flags must never be downgraded by a stale client.
      if(current.verified===true || current.verified==='true') next.verified=true;
      if(current.selfieVerified===true || current.selfieVerified==='true') next.selfieVerified=true;
      if(String(current.nickname||'').trim() && !_localNickForAuth) next.nickname=String(current.nickname).trim().slice(0,24);
      if(current.profileAvatar && !authUpdate.profileAvatar) next.profileAvatar=current.profileAvatar;
      if(next.blocked===true || next.status==='blocked') return next;
      return next;
    });
    if(!txResult || !txResult.committed || !txResult.snapshot || !txResult.snapshot.exists()){
      try{localStorage.removeItem('qx_logged_in');}catch(e){}
      STORE.loggedIn=''; STORE.currentUserEmail='';
      console.warn('[FB] account disappeared during save; write cancelled');
      return;
    }
    // Capture the exact authoritative account values returned by the transaction.
    try{
      var _savedAcct=txResult.snapshot.val()||{};
      if(_savedAcct.verified===true || _savedAcct.verified==='true') STORE.verified=true;
      if(_savedAcct.selfieVerified===true || _savedAcct.selfieVerified==='true') STORE.selfieVerified=true;
      if(String(_savedAcct.nickname||'').trim()) STORE.nickname=String(_savedAcct.nickname).trim().slice(0,24);
      _saveAccountMeta(email);
    }catch(_acctPostErr){}
    await fbDb.ref('qx_users_data/'+uKey(email)).update({
      payload: payload, email: email, updated_at: new Date().toISOString()
    });
    // IMPORTANT: sbSaveUserData() does not write the authoritative balance
    // node. Balance changes must go through _applyAuthoritativeBalanceDelta()
    // only, so each entry/settlement is accounted for exactly once. This
    // function still saves the user's normal payload and trade state.
    _fbLastSavePayload = fp;
    if(!STORE._fbUserIndexed){
      await fbDb.ref('qx_users/'+uKey(email)).update({ email: email });
      STORE._fbUserIndexed = true;
      saveStore(STORE);
    }
    console.log('[FB] user saved:', email, 'live=$'+lBal);
  }catch(e){ console.warn('[FB] save error:', e.message); }
}

// Serialize account writes so a fast Entry -> Settlement -> Refresh can never
// let an older async Firebase payload overwrite the newest balance/trade state.
var _fbUserSaveQueue = Promise.resolve();
function sbSaveUserData(email){
  var target = email || STORE.currentUserEmail || STORE.loggedIn;
  _fbUserSaveQueue = _fbUserSaveQueue.catch(function(){ return null; }).then(function(){
    return _sbSaveUserDataNow(target);
  });
  return _fbUserSaveQueue;
}

// ── LOAD USER ──
async function sbLoadUser(email, opts){
  if(!fbDb || _fbRtdbAlive === false || !email) return null;
  opts = opts || {};
  try{
    var snap = await fbDb.ref('qx_users_data/'+uKey(email)).get();
    var data = snap.exists() ? (snap.val()||{}) : {};
    var payload = (data && data.payload) ? Object.assign({}, data.payload) : {};
    var _authAccount=null;
    // qx_users is the permanent account-level source of truth for nickname and
    // verification. Read it even when the compact qx_users_data record is absent.
    try{
      var authSnap = await fbDb.ref('qx_users/'+uKey(email)).get();
      if(authSnap.exists()){
        var au = authSnap.val() || {}; _authAccount=au;
        if(!payload.selfieAvatar && au.selfieAvatar) payload.selfieAvatar = au.selfieAvatar;
        payload.verified = (au.verified === true || au.verified === 'true');
        payload.selfieVerified = (au.selfieVerified === true || au.selfieVerified === 'true');
        if(au.nickname !== undefined && au.nickname !== null) payload.nickname = String(au.nickname||'').trim().slice(0,24);
        if(au.profileFname !== undefined) payload.profileFname = String(au.profileFname||'');
        if(au.profileLname !== undefined) payload.profileLname = String(au.profileLname||'');
        if(au.profileCountry !== undefined) payload.profileCountry = String(au.profileCountry||'Bangladesh');
        if(au.profileDob !== undefined) payload.profileDob = String(au.profileDob||'');
        if(au.profileAddress !== undefined) payload.profileAddress = String(au.profileAddress||'');
        if(au.profileUpdatedAt !== undefined) payload.profileUpdatedAt = Number(au.profileUpdatedAt)||0;
        if(au.userId && String(au.userId).startsWith('QX')) payload.userId = au.userId;
        if(au.blocked===true || au.blocked==='true' || au.status==='blocked') payload.blocked=true;
        else if(au.blocked===false || au.blocked==='false' || au.status==='active') payload.blocked=false;
      }
    }catch(e){}
    // If neither Firebase record exists, there is no remote profile to apply.
    if(!snap.exists() && !_authAccount) return null;

    try{
      var _ab=await fbDb.ref('qx_user_balances/'+uKey(email)).get();
      if(_ab.exists()){
        var _av=_ab.val()||{};
        payload._hasAuthoritativeBalances=true;
        if(Number.isFinite(Number(_av.liveBal))){payload.liveBal=Number(_av.liveBal);payload.liveBalUpdatedAt=Number(_av.liveBalUpdatedAt)||Number(_av.balanceUpdatedAt)||0;}
        if(Number.isFinite(Number(_av.demoBal))){payload.demoBal=Number(_av.demoBal);payload.demoBalUpdatedAt=Number(_av.demoBalUpdatedAt)||Number(_av.balanceUpdatedAt)||0;}
        payload.balanceUpdatedAt=Number(_av.balanceUpdatedAt)||Number(payload.balanceUpdatedAt)||0;
        payload._authoritativeBalanceTs=Math.max(Number(_av.liveBalUpdatedAt)||0,Number(_av.balanceUpdatedAt)||0);
        if(_av.source)payload.balanceSource=_av.source;
      }else{
        var _seedLive=Number(payload.liveBal), _seedDemo=Number(payload.demoBal);
        if(!Number.isFinite(_seedLive)) _seedLive=0;
        if(!Number.isFinite(_seedDemo)) _seedDemo=10000;
        var _seedTs=Math.max(Number(payload.liveBalUpdatedAt)||0,Number(payload.balanceUpdatedAt)||0,Date.now());
        await fbDb.ref('qx_user_balances/'+uKey(email)).set({
          liveBal:_seedLive, demoBal:_seedDemo,
          liveBalUpdatedAt:_seedTs, demoBalUpdatedAt:Number(payload.demoBalUpdatedAt)||_seedTs,
          balanceUpdatedAt:_seedTs, source:'migration', updatedAt:Date.now()
        });
        payload._hasAuthoritativeBalances=true;
        payload.liveBal=_seedLive; payload.demoBal=_seedDemo;
        payload.liveBalUpdatedAt=_seedTs; payload.demoBalUpdatedAt=Number(payload.demoBalUpdatedAt)||_seedTs;
        payload.balanceUpdatedAt=_seedTs;
      }
    }catch(_eAuthBal){console.warn('[FB] authoritative balance read:',_eAuthBal.message);}

    if(!opts.skipTxSync){
      try{
        // Durable per-user transaction ledger. This is the primary history source
        // so Deposit/Withdrawal records stay attached to the account forever,
        // even if the compact user payload is refreshed or the global query is unavailable.
        var remoteMap = {};
        var userTxSnap = await fbDb.ref('qx_user_transactions/'+uKey(email)).get();
        if(userTxSnap.exists()) userTxSnap.forEach(function(ch){
          var t = ch.val() || {};
          if(t.id) remoteMap[String(t.id)] = {
            id:t.id, user_email:t.user_email||email, userEmail:t.userEmail||t.user_email||email,
            user_id:t.user_id||t.userId||'', userId:t.userId||t.user_id||'', type:t.type||'',
            method:t.method||'', methodId:t.methodId||'', amount:parseFloat(t.amount)||0, txid:t.txid||'',
            account:t.account||'', accountLabel:t.accountLabel||'', currency:t.currency||'USD',
            status:t.status||'pending', remark:t.remark||'', approvedAmount:parseFloat(t.approved_amount??t.approvedAmount)||0,
            bonusAmount:parseFloat(t.bonus_amount??t.bonusAmount)||0, creditedTotal:parseFloat(t.credited_total??t.creditedTotal)||0,
            bonus_code:t.bonus_code||'', bonus_name:t.bonus_name||'', bonus_mode:t.bonus_mode||'',
            bonus_value:parseFloat(t.bonus_value)||0, proofImage:t.proofImage||'',
            created_at:t.created_at||'', createdAt:Number(t.createdAt)||0, time:t.time||''
          };
        });
        // Also merge the global ledger so older transactions and Admin status changes
        // are picked up automatically. Global records never erase the per-user record.
        try{
          var txSnap = await fbDb.ref('qx_all_transactions').orderByChild('user_email').equalTo(email).limitToLast(300).get();
          if(txSnap.exists()) txSnap.forEach(function(ch){
            var t=ch.val()||{}; if(!t.id)return;
            var k=String(t.id), prev=remoteMap[k]||{};
            remoteMap[k]=Object.assign({},prev,{
              id:t.id,user_email:t.user_email||prev.user_email||email,userEmail:t.user_email||prev.userEmail||email,
              user_id:t.user_id||prev.user_id||'',userId:t.user_id||prev.userId||'',type:t.type||prev.type||'',
              method:t.method||prev.method||'',methodId:t.methodId||prev.methodId||'',amount:parseFloat(t.amount)||parseFloat(prev.amount)||0,
              txid:t.txid||prev.txid||'',account:t.account||prev.account||'',accountLabel:t.accountLabel||prev.accountLabel||'',currency:t.currency||prev.currency||'USD',
              status:t.status||prev.status||'pending',remark:t.remark!==undefined?t.remark:(prev.remark||''),
              approvedAmount:parseFloat(t.approved_amount??t.approvedAmount)||parseFloat(prev.approvedAmount)||0,
              bonusAmount:parseFloat(t.bonus_amount??t.bonusAmount)||parseFloat(prev.bonusAmount)||0,
              creditedTotal:parseFloat(t.credited_total??t.creditedTotal)||parseFloat(prev.creditedTotal)||0,
              bonus_code:t.bonus_code||prev.bonus_code||'',bonus_name:t.bonus_name||prev.bonus_name||'',bonus_mode:t.bonus_mode||prev.bonus_mode||'',
              bonus_value:parseFloat(t.bonus_value)||parseFloat(prev.bonus_value)||0,proofImage:t.proofImage||prev.proofImage||'',
              created_at:t.created_at||prev.created_at||'',createdAt:Number(t.createdAt)||Number(prev.createdAt)||0,time:t.time||prev.time||''
            });
          });
        }catch(eGlobal){ console.warn('[FB] global tx sync fallback:',eGlobal.message); }
        var existing = Array.isArray(payload.transactions) ? payload.transactions.slice() : [];
        var byId={};
        existing.forEach(function(t){ if(t&&t.id) byId[String(t.id)]=t; });
        Object.keys(remoteMap).forEach(function(id){
          var r=remoteMap[id], old=byId[id]||{};
          byId[id]=Object.assign({},old,r,{
            createdAt:Number(r.createdAt)||Number(old.createdAt)||((r.created_at)?new Date(r.created_at).getTime():0)||Date.now(),
            time:r.time||old.time||''
          });
        });
        payload.transactions=Object.keys(byId).map(function(k){return byId[k];}).sort(function(a,b){
          return (Number(b.createdAt)||((b.created_at)?new Date(b.created_at).getTime():0)||0)-(Number(a.createdAt)||((a.created_at)?new Date(a.created_at).getTime():0)||0);
        }).slice(0,100);
        if(payload.transactions.some(function(t){ return String(t.type||'').toLowerCase()==='deposit' && ['approved','confirmed','success'].indexOf(String(t.status||'').toLowerCase())>=0; })) payload.hadDeposit=true;
      }catch(e2){ console.warn('[FB] tx sync error:', e2.message); }
    }
    // Read the dedicated resume ledger too. It is intentionally merged into the
    // payload so a refresh cannot fall back to an older account snapshot.
    try{
      var remoteOpen=await _loadRemoteOpenTrades(email);
      if(remoteOpen.length){
        var po=Array.isArray(payload.openTrades)?payload.openTrades:[];
        var om={}; po.concat(remoteOpen).forEach(function(t){ if(t&&t.id&&!_isClosedTradeId(t.id)&&!_isCancelledTrade(t.id)) om[String(t.id)]=t; });
        payload.openTrades=Object.keys(om).map(function(k){return om[k];});
      }
    }catch(eOpen){ console.warn('[FB] open-trade resume load:',eOpen.message); }
    return payload;
  }catch(e){ console.warn('[FB] load error:', e.message); return null; }
}

// ── LAZY TRADES LOADER ──
async function sbLoadTradesLazy(email){
  if(!fbDb || !email) return;
  try{
    var localArr=Array.isArray(S.closedTrades)?S.closedTrades:[];
    var remoteArr=[];
    // Immediate-refresh source: a per-user local copy written at close time.
    try{
      var lk='dolby_closed_history_'+String(email).toLowerCase().replace(/[^a-z0-9]/gi,'_');
      var lr=JSON.parse(localStorage.getItem(lk)||'[]');
      if(Array.isArray(lr)) remoteArr=remoteArr.concat(lr.filter(function(t){return t && t.isDemo!==true && String(t.acc||'live')!=='demo';}));
    }catch(_e){}
    // Authoritative per-user Firebase collection. Unlike the old qx_trades query,
    // this cannot return another user's records or an older lexicographic slice.
    try{
      var userSnap=await fbDb.ref('qx_trade_history/'+uKey(email)).get();
      if(userSnap.exists()) userSnap.forEach(function(ch){
        var t=ch.val()||{}; if(t.isDemo===true || String(t.acc||'live')==='demo') return;
        var openedMs=t.opened_at ? new Date(t.opened_at).getTime() : (Number(t.opened_at_ms)||0);
        var closedMs=Number(t.closed_at_ms)||0;
        if(!closedMs && t.closed_at) closedMs=new Date(t.closed_at).getTime()||0;
        if(!closedMs)return;
        remoteArr.push({id:t.id,asset:t.asset||'',dir:t.direction||'',acc:t.acc||((t.isDemo===true)?'demo':'live'),isDemo:t.isDemo===true,
          amount:parseFloat(t.amount)||0,price:parseFloat(t.entry_price)||0,entryPrice:parseFloat(t.entry_price)||0,
          closePrice:parseFloat(t.close_price)||0,status:t.status||'closed',pay:parseFloat(t.payout)||0,profit:parseFloat(t.profit_loss)||0,
          refundAmount:parseFloat(t.refund_amount)||0,openedAt:t.opened_at||'',openedAtMs:openedMs,closedAt:t.closed_at||'',closedAtMs:closedMs,
          closedDate:closedMs?new Date(closedMs).toLocaleDateString():''});
      });
    }catch(eUser){ console.warn('[FB] per-user trade history read:',eUser.message); }
    // Legacy fallback for trades created before v23.
    try{
      var trSnap = await fbDb.ref('qx_trades').orderByChild('user_email').equalTo(email).limitToLast(100).get();
      if(trSnap.exists()) trSnap.forEach(function(ch){
        var t=ch.val()||{}; if(t.isDemo===true || String(t.acc||'live')==='demo')return; if(String(t.user_email||'').toLowerCase()!==String(email).toLowerCase())return;
        var openedMs=t.opened_at?new Date(t.opened_at).getTime():(Number(t.opened_at_ms)||0), closedMs=Number(t.closed_at_ms)||0;
        if(!closedMs&&t.closed_at)closedMs=new Date(t.closed_at).getTime()||0; if(!closedMs)return;
        remoteArr.push({id:t.id,asset:t.asset||'',dir:t.direction||'',acc:t.acc||((t.isDemo===true)?'demo':'live'),isDemo:t.isDemo===true,
          amount:parseFloat(t.amount)||0,price:parseFloat(t.entry_price)||0,entryPrice:parseFloat(t.entry_price)||0,closePrice:parseFloat(t.close_price)||0,
          status:t.status||'closed',pay:parseFloat(t.payout)||0,profit:parseFloat(t.profit_loss)||0,refundAmount:parseFloat(t.refund_amount)||0,
          openedAt:t.opened_at||'',openedAtMs:openedMs,closedAt:t.closed_at||'',closedAtMs:closedMs,closedDate:closedMs?new Date(closedMs).toLocaleDateString():''});
      });
    }catch(eLegacy){ console.warn('[FB] legacy trade history read:',eLegacy.message); }
    // Merge instead of replacing. This keeps locally saved history if the payload
    // is still syncing, while Firebase fills in history on a different phone.
    var cutoff=_tradeHistoryDayStart();
    var merged=_mergeClosedTradeHistory(localArr,remoteArr).filter(function(t){
      var ms=_historyClosedMs(t); return ms>0 && ms>=cutoff;
    }).slice(0,50);
    S.closedTrades=merged;
    try{ _pruneClosedTradeHistory(); saveS(); }catch(_eSaveHist){}
    S.wins=merged.filter(function(t){return t.status==='win';}).length;
    S.losses=merged.filter(function(t){return t.status==='loss';}).length;
    try{ saveS(); }catch(e){}
    if(typeof renderTrades==='function') renderTrades('all');
    if(typeof renderClosedTradesWidget==='function') renderClosedTradesWidget();
    console.log('[FB] trades merged:', merged.length);
  }catch(e){ console.warn('[FB] trades error:', e.message); }
}

// ── REFRESH CURRENT USER ──
async function sbRefreshCurrentUser(force){
  var email = STORE.currentUserEmail || STORE.loggedIn;
  if(!email || !fbDb) return;
  var now = Date.now();
  if(!force && (now - _lastFullSync < _MIN_SYNC_GAP)) return;
  _lastFullSync = now;
  try{ await _replayPendingBalanceOps(email); }catch(_eReplayRefresh){}
  var data = await sbLoadUser(email);
  if(data) sbApplyUserData(email, data);
}

function sbApplyUserData(email, data){
  // A Deposit click has priority over any late user-data/bootstrap callback.
  if(Number(STORE._depositForceLiveUntil||0)>Date.now()){ S.acc='live'; S.isDemo=false; STORE.selectedAcc='live'; }
  var me = STORE.currentUserEmail || STORE.loggedIn;
  if(!me || !email || email.toLowerCase() !== me.toLowerCase()) return;
  if(!data) return;
  var _hasPendingLocalTrades = (S.openTrades||[]).some(function(t){ return t && t.status==='open'; }) || STORE.pendingTradeBalance===true;
  try{ var _snapPending2=JSON.parse(localStorage.getItem('qx_trade_balance_'+String(email).toLowerCase().replace(/[^a-z0-9]/gi,'_'))||'null'); if(_snapPending2 && Array.isArray(_snapPending2.trades) && _snapPending2.trades.some(function(t){return t&&t.status==='open'&&Number(t.endTime||0)>Math.floor(Date.now()/1000)&&!_isCancelledTrade(t.id);})) _hasPendingLocalTrades=true; }catch(_eSnapPending2){}
  var _localBalSnap2=null;
  try{
    var _bsKey2='qx_trade_balance_'+String(email).toLowerCase().replace(/[^a-z0-9]/gi,'_');
    _localBalSnap2=JSON.parse(localStorage.getItem(_bsKey2)||'null');
  }catch(_eBalSnap2){}
  var _remoteBalUpdatedAt2=Math.max(Number(data.liveBalUpdatedAt)||0,Number(data.balanceUpdatedAt)||0,Number(data.demoBalUpdatedAt)||0);
  STORE._authoritativeBalanceTs=Math.max(Number(data._authoritativeBalanceTs)||0,_remoteBalUpdatedAt2);
  if(STORE._authoritativeBalanceTs>0) STORE._authoritativeBalancesLoaded=true;

  // sbLoadUser() already merged qx_user_balances into data. Never replace this
  // authoritative value with the legacy qx_users_data payload or local snapshots.
  var _entryOpsBusyRefresh=(Number(window.__qxEntryBalanceOpsInFlight)||0)>0 || (Number(window.__qxBalanceMutationsInFlight)||0)>0;
  if(!_entryOpsBusyRefresh && data.liveBal !== undefined && Number.isFinite(Number(data.liveBal))){
    S.bals.live=Number(data.liveBal);
    STORE.liveBal=S.bals.live;
    STORE.liveBalUpdatedAt=Number(data.liveBalUpdatedAt)||_remoteBalUpdatedAt2||0;
    _persistLiveBalance(email,S.bals.live,STORE.liveBalUpdatedAt);
  }
  if(!_entryOpsBusyRefresh && data.demoBal !== undefined && Number.isFinite(Number(data.demoBal))){
    S.bals.demo=Number(data.demoBal);
    STORE.demoBal=S.bals.demo;
    STORE.demoBalUpdatedAt=Number(data.demoBalUpdatedAt)||_remoteBalUpdatedAt2||0;
    _persistDemoBalance(email,S.bals.demo,STORE.demoBalUpdatedAt||Date.now());
  }
  if(!(Number(window.__qxBalanceMutationsInFlight)||0)) STORE.balanceUpdatedAt=Math.max(Number(STORE.balanceUpdatedAt)||0,_remoteBalUpdatedAt2);
  STORE.pendingTradeBalance=false;

  // Always merge the synchronous local open-trade snapshot so a stale/empty
  // Firebase payload can never erase an Entry during refresh.
  var durableOpen2 = _loadOpenTradesDurable();
  // The durable journal restores OPEN TRADES only. It must never replace the
  // authoritative Firebase balance with an older local dollar amount.
  if(durableOpen2 && durableOpen2.length) STORE.pendingTradeBalance=true;
  var mergedOpen2 = (Array.isArray(data.openTrades)?data.openTrades:[]).concat(durableOpen2||[]);
  var seenOpen2 = {};
  S.openTrades = mergedOpen2.filter(function(t){
    if(!t || t.status!=='open' || !t.id || _isCancelledTrade(t.id) || _isClosedTradeId(t.id) || seenOpen2[t.id]) return false;
    seenOpen2[t.id]=true; return true;
  });
  if(S.openTrades.length) STORE.pendingTradeBalance=true;
  try{ restoreTradeBalanceSnapshot(); }catch(_eRestoreOpen2){}
  try{ _restoreOpenTradeMarkers(); }catch(e){}
  if(data.userId && data.userId.startsWith('QX')){ S.adm.userId = data.userId; STORE.userId = data.userId; }
  if(data.hadDeposit !== undefined) S.hadDeposit = data.hadDeposit===true||data.hadDeposit==='true';
  if(data.wins !== undefined) S.wins = parseInt(data.wins)||0;
  if(data.losses !== undefined) S.losses = parseInt(data.losses)||0;
  if(data.dailyAnalytics && data.dailyAnalytics.date){ S.dailyAnalytics=data.dailyAnalytics; }
  ensureDailyAnalytics();
  updateAnalytics();
  if(data.blocked !== undefined){
    STORE.blocked = data.blocked===true || data.blocked==='true';
    if(STORE.blocked){
      saveStore(STORE);
      setTimeout(function(){ showBlockedAccountModal(); }, 120);
    }else{
      _blockedModalDismissedUntilInteraction=false;
      closeBlockedAccountModal();
    }
  }
  if(Array.isArray(data.transactions)) S.transactions = data.transactions;
  if(Array.isArray(data.transactions) && data.transactions.some(function(t){ return t.type==='deposit' && (t.status==='approved'||t.status==='confirmed'||t.status==='success'); })) S.hadDeposit=true;
  // Recover the newest local durable history before applying the compact payload.
  try{
    var _he=STORE.currentUserEmail||STORE.loggedIn||email;
    var _hk='dolby_closed_history_'+String(_he).toLowerCase().replace(/[^a-z0-9]/gi,'_');
    var _hr=JSON.parse(localStorage.getItem(_hk)||'[]');
    if(Array.isArray(_hr) && _hr.length) S.closedTrades=_mergeClosedTradeHistory(S.closedTrades,_hr);
  }catch(_e){}
  if(Array.isArray(data.closedTrades)) {
    S.closedTrades = _mergeClosedTradeHistory(S.closedTrades, data.closedTrades);
    _pruneClosedTradeHistory();
    try{ saveS(); }catch(e){}
    try{ renderClosedTradesWidget(); }catch(e){}
    // Also fetch the durable trade collection so refresh can recover history
    // that was not present in the compact user payload.
    try{ ensureTradesLoaded(); }catch(e){}
  }
  STORE.verified = data.verified===true || data.verified==='true';
  STORE.selfieVerified = data.selfieVerified===true || data.selfieVerified==='true';
  var _remoteProfileTs=Number(data.profileUpdatedAt)||0;
  var _localProfileTs=Number(STORE.profileUpdatedAt)||0;
  if(_remoteProfileTs>=_localProfileTs){
    if(data.nickname !== undefined) STORE.nickname=String(data.nickname||'').trim().slice(0,24);
    if(data.profileFname !== undefined) STORE.profileFname = String(data.profileFname||'');
    if(data.profileLname !== undefined) STORE.profileLname = String(data.profileLname||'');
    if(data.profileCountry !== undefined) STORE.profileCountry = String(data.profileCountry||'Bangladesh');
    if(data.profileDob !== undefined) STORE.profileDob = String(data.profileDob||'');
    if(data.profileAddress !== undefined) STORE.profileAddress = String(data.profileAddress||'');
    STORE.profileUpdatedAt=_remoteProfileTs;
  }
  _saveAccountMeta(email);
  if(STORE.verified && typeof applyVerifiedUI==='function') setTimeout(applyVerifiedUI, 150); else if(typeof applyProfileFieldLocks==='function') setTimeout(applyProfileFieldLocks, 150);
  if(data.profileAvatar) STORE.profileAvatar = data.profileAvatar;
  STORE.liveBal = S.bals.live;
  STORE.demoBal = S.bals.demo;
  _saveAccountMeta(email);
  saveStore(STORE);
  try{ updateLeaderboardSelfName(); }catch(e){}
  if(typeof updateBal==='function') updateBal();
  if(typeof updateWithdrawalSection==='function') updateWithdrawalSection();
  if(typeof renderTrades==='function') renderTrades('all');
  // Do not run a second balance restore after applying the authoritative snapshot.
  // Multiple asynchronous balance readers were causing refresh-time value flicker.
  console.log('[FB] user data applied:', email);
}

// ── ADMIN SETTINGS ──
async function sbSaveAdminSettings(){
  var payload = {
    winRate: S.adm.winRate,
    minPay: S.adm.minPay||85,
    maxPay: S.adm.maxPay||93,
    bonusOn: S.adm.bonusOn,
    bonusMode: S.adm.bonusMode || 'percent',
    bonusValue: parseFloat(S.adm.bonusValue)||0,
    depositBonusPct: Math.max(0, Math.min(1000, parseFloat(S.adm.depositBonusPct)||0)),
    depositBonusOn: S.adm.depositBonusOn === true,
    forceWin: S.adm.forceWin||0,
    forceLoss: S.adm.forceLoss||0,
    payments: S.adm.payments,
    notifications: S.adm.notifications,
    banners: S.adm.banners,
    signals: S.adm.signals,
    supportContacts: S.adm.supportContacts||[],
    appLogo: S.adm.appLogo || '',
    premiumAppLink: S.adm.premiumAppLink || '',
    updatedAt: Date.now()
  };
  try{ localStorage.setItem('qx_admin_settings_cache', JSON.stringify({payments:S.adm.payments||{}, customMethods:S.adm.customMethods||[], updatedAt:payload.updatedAt})); }catch(_e){}
  try{ await _qxApi('/api/admin/settings','POST',payload,true); }catch(_eSrvAdm){}
  if(!fbDb || _fbRtdbAlive !== true) return;
  try{
    await _fbWithTimeout(fbDb.ref('qx_state/main').transaction(function(current){
      current = current || {id:'main', payload:{}};
      const merged = Object.assign({}, current.payload || {}, payload);
      merged.updatedAt = Date.now();
      return {id:'main', payload:merged, updated_at:new Date().toISOString()};
    }), 3500);
    console.log('[FB] admin settings saved ✅ (merged, OFF states preserved)');
  }catch(e){
    if(_fbIsTransportError(e)){ _fbRtdbAlive=false; fbEnabled=false; }
    console.warn('[FB] admin save error:', e && e.message || e);
  }
}

async function sbLoadAdminSettings(){
  try{
    var srv=await _qxApi('/api/admin/settings','GET',null,false);
    if(srv.ok && srv.data && srv.data.settings){
      sbApplyAdminSettings(srv.data.settings);
      _lastAdminSync = Date.now();
    }
  }catch(_eSrvLoad){}
  if(!fbDb || _fbRtdbAlive !== true) return;
  try{
    var snap = await _fbWithTimeout(fbDb.ref('qx_state/main').get(), 1500);
    if(snap && snap.exists()){
      var d = snap.val();
      if(d && d.payload){
        sbApplyAdminSettings(d.payload);
        _lastAdminSync = Date.now();
      }
    }
  }catch(e){
    if(_fbIsTransportError(e)){ _fbRtdbAlive=false; fbEnabled=false; }
    console.warn('[FB] admin load error:', e && e.message || e);
  }
}

function applyGlobalAppLogo(src){
  // The Admin app logo must NEVER be used as a user's profile avatar.
  // A new account keeps the default profile placeholder until selfie verification.
  // After verification, applyProfileAvatar() uses only STORE.selfieAvatar.
  try{
    var authTxt=document.querySelector('.auth-logo-txt');
    if(authTxt) authTxt.textContent = '';
    var av=document.getElementById('profile-avatar');
    if(av && !STORE.selfieAvatar){
      av.style.backgroundImage='';
      av.classList.remove('custom-app-logo');
      var svg=av.querySelector('svg'); if(svg) svg.style.display='block';
    }
  }catch(e){}
}


function openPremiumAppLink(){
  try{
    var url=String((S&&S.adm&&S.adm.premiumAppLink)||'').trim();
    if(!url) return toast('Premium app link is not set yet','info');
    if(!/^https?:\/\//i.test(url)) return toast('Invalid premium app link','error');
    (window.__qxOpen && window.__qxOpen(url));
  }catch(e){ console.warn('[APP LINK] open error:',e); }
}

function sbApplyAdminSettings(p){
  if(!p) return;
  // Mark the authoritative admin snapshot as ready before rendering deposits.
  window._adminSettingsReady=true;
  // Persist the exact admin snapshot locally so refresh never falls back to
  // an old/default logo while Firebase is reconnecting.
  try{ localStorage.setItem('qx_admin_settings_cache', JSON.stringify({payments:p.payments||{}, customMethods:p.customMethods||[], updatedAt:p.updatedAt||Date.now()})); }catch(_e){}
  window._adminBonusStateLoaded=true;
  if(Array.isArray(p.notifications)) S.adm.notifications = p.notifications.filter(function(n){ return !['welcome_notice','app_notice','security_notice','risk_notice','support_notice'].includes(String((n||{}).id||'')); });
  else S.adm.notifications = [];
  window._adminNotificationsLoaded = true;
  try{ initNotifList(); }catch(_notifRenderError){}
  if(p.banners) S.adm.banners = p.banners;
  if(p.signals) S.adm.signals = p.signals;
  if(p.winRate !== undefined) S.adm.winRate = parseInt(p.winRate)||50;
  if(p.minPay !== undefined) S.adm.minPay = parseInt(p.minPay)||85;
  if(p.maxPay !== undefined) S.adm.maxPay = parseInt(p.maxPay)||93;
  if(p.forceWin !== undefined) S.adm.forceWin = parseInt(p.forceWin)||0;
  if(p.forceLoss !== undefined) S.adm.forceLoss = parseInt(p.forceLoss)||0;
  if(p.bonusOn !== undefined) S.adm.bonusOn = p.bonusOn!==false && p.bonusOn!=='false';
  if(p.bonusMode !== undefined) S.adm.bonusMode = p.bonusMode === 'fixed' ? 'fixed' : 'percent';
  if(p.bonusValue !== undefined) S.adm.bonusValue = Math.max(0, parseFloat(p.bonusValue)||0);
  if(p.depositBonusPct !== undefined) S.adm.depositBonusPct = Math.max(0, Math.min(1000, parseFloat(p.depositBonusPct)||0));
  if(p.depositBonusOn !== undefined) S.adm.depositBonusOn = p.depositBonusOn === true;
  if(p.premiumAppLink !== undefined) S.adm.premiumAppLink = String(p.premiumAppLink || '').trim();
  // Admin ON/OFF is authoritative for the banner. A remote OFF hides it immediately.
  if(p.depositBonusOn !== undefined){
    const _bonusBar=document.getElementById('bonus-bar');
    if(_bonusBar && p.depositBonusOn !== true){
      _bonusBar.style.setProperty('display','none','important');
      _bonusBar.style.setProperty('visibility','hidden','important');
      _bonusBar.style.setProperty('opacity','0','important');
      _bonusBar.style.setProperty('pointer-events','none','important');
    }
  }
  STORE.bonusMode = S.adm.bonusMode;
  STORE.bonusValue = S.adm.bonusValue;
  if(p.payments) S.adm.payments = p.payments;
  if(p.customMethods) S.adm.customMethods = p.customMethods;
  // Apply newly saved payment logos/details immediately without requiring a refresh.
  try{
    var _dep=document.getElementById('dep-page');
    if(_dep && _dep.classList.contains('open')){
      var _activeTab=document.querySelector('.dep-category-tab.on');
      initDepContent(_activeTab?.getAttribute('data-tab') || 'popular');
    }
  }catch(_e){}
  if(S.adm.payments && !Array.isArray(S.adm.payments.paymentOrder)) S.adm.payments.paymentOrder = ['binance','usdt_trc','usdt_bep','bkash','nagad','rocket'];
  if(p.supportContacts) S.adm.supportContacts = p.supportContacts;
  if(p.appLogo !== undefined) { S.adm.appLogo = p.appLogo || ''; STORE.appLogo = S.adm.appLogo; applyGlobalAppLogo(S.adm.appLogo); }
  if(p.marketConfig && Array.isArray(p.marketConfig.currencies)){
    var _remoteMarkets = p.marketConfig.currencies.filter(function(x){return x && x.name && x.enabled !== false && x.enabled !== 'false' && x.enabled !== 0 && x.enabled !== '0' && x.enabled !== null && x.enabled !== undefined;});
    // Never blank the selector while settings are incomplete/empty; keep the local catalogue.
    if(_remoteMarkets.length) ASSETS.currencies = applyAutomaticPayouts(_remoteMarkets);
    if(typeof initAssetList==='function'){
      initAssetList(S.assetTab||'currencies');
      requestAnimationFrame(function(){ initAssetList(S.assetTab||'currencies'); });
    }
  }
  try{ var _al=document.getElementById('asset-list'); if(_al) _al.style.visibility='visible'; }catch(_e){ }
  STORE.notifications = JSON.stringify(S.adm.notifications);
  STORE.banners = JSON.stringify(S.adm.banners);
  STORE.admSignals = JSON.stringify(S.adm.signals||[]);
  STORE.winRate = S.adm.winRate;
  STORE.bonusOn = S.adm.bonusOn;
  STORE.depositBonusPct=Number(S.adm.depositBonusPct)||Number(S.adm.bonusValue)||0; STORE.depositBonusOn=S.adm.depositBonusOn===true||(S.adm.depositBonusOn===undefined&&S.adm.bonusOn===true);
  STORE.payments = JSON.stringify(S.adm.payments);
  STORE.supportContacts = JSON.stringify(S.adm.supportContacts||[]);
  saveStore(STORE);
  if(typeof initNotifList==='function') initNotifList();
  if(typeof updateBonusBanner==='function') updateBonusBanner();
  if(typeof initSignals==='function') initSignals();
  if(typeof renderSupportContacts==='function') renderSupportContacts();
  if(p.payments){
    ['binance','usdt_trc','usdt_bep','bkash','nagad','rocket'].forEach(function(mid){
      const val=Object.prototype.hasOwnProperty.call(S.adm.payments,'num_'+mid)
        ? S.adm.payments['num_'+mid]
        : (Object.prototype.hasOwnProperty.call(S.adm.payments,'addr_'+mid) ? S.adm.payments['addr_'+mid] : undefined);
      if(val!==undefined) ADDRESSES[mid]=String(val||'').trim();
    });
  }
  _refreshOpenPaymentViews();
  console.log('[FB] admin settings applied');
}

// ── PUSH (debounced) ──
var _sbSaveDebounce = null;
function sbPush(){
  clearTimeout(_sbSaveDebounce);
  _sbSaveDebounce = setTimeout(function(){
    var email = STORE.currentUserEmail || STORE.loggedIn;
    if(email) sbSaveUserData(email);
    sbSaveAdminSettings();
  }, 600);
}

// ── GLOBAL TRANSACTIONS ──
async function sbSaveTxGlobal(tx){
  if(!tx || !tx.id) return;
  var email = normalizeLoginEmail(tx.userEmail || tx.user_email || tx.email || STORE.currentUserEmail || STORE.loggedIn || S.adm.email || '');
  var createdAt=Number(tx.createdAt)||Date.now();
  var createdIso=tx.created_at || new Date(createdAt).toISOString();
  var row = {
    id: tx.id, historyId: tx.historyId||tx.history_id||_makePaymentHistoryId(tx.id||Date.now()), user_email: email, userEmail: email, user_id: tx.userId || tx.user_id || STORE.userId || S.adm.userId || '', userId: tx.userId || tx.user_id || STORE.userId || S.adm.userId || '',
    type: tx.type, method: tx.method||'', methodId:tx.methodId||'', amount: parseFloat(tx.amount)||0,
    txid: (tx.txid||'').slice(0,80), account: tx.type==='deposit'?'live':(tx.account||'').slice(0,60),
    accountLabel: tx.type==='deposit'?'Live Account':(tx.accountLabel||''),
    firstName: tx.firstName||'', lastName: tx.lastName||'',
    currency: tx.currency||'USD', status: tx.status||'pending',
    bonus_amount: parseFloat(tx.bonus_amount??tx.bonusAmount)||0, bonusAmount: parseFloat(tx.bonus_amount??tx.bonusAmount)||0,
    bonus_code: tx.bonus_code||'', bonus_name: tx.bonus_name||'',
    bonus_mode: tx.bonus_mode||'', bonus_value: parseFloat(tx.bonus_value)||0,
    credited_total: parseFloat(tx.credited_total??tx.creditedTotal)||0, creditedTotal: parseFloat(tx.credited_total??tx.creditedTotal)||0,
    proofImage: tx.proofImage||'',
    remark: tx.remark||'', time:tx.time||'', created_at: createdIso, createdAt:createdAt
  };
  _saveGlobalLocalTx(row);
  try{
    var postRes=await _qxApi('/api/tx','POST',row,false);
    if(postRes.status===401 && email){
      var okSessTx=await _ensureUserServerSession(email);
      if(okSessTx) postRes=await _qxApi('/api/tx','POST',row,false);
    }
    if(postRes.ok && postRes.data && postRes.data.balance && email){
      _saveLocalUserBalance(email, postRes.data.balance.liveBal, postRes.data.balance.demoBal, postRes.data.balance.balanceUpdatedAt);
    }
  }catch(_eSrvTx){ console.warn('[TX] server save warning:', _eSrvTx&&_eSrvTx.message||_eSrvTx); }
  if(!fbDb || _fbRtdbAlive !== true) return;
  try{
    await _fbWithTimeout(Promise.all([
      fbDb.ref('qx_all_transactions/'+tx.id).set(row),
      email ? fbDb.ref('qx_user_transactions/'+uKey(email)+'/'+tx.id).set(row) : Promise.resolve()
    ]), 3500);
    console.log('[TX] ✅ Saved:', tx.id);
  }catch(e){
    if(_fbIsTransportError(e)){ _fbRtdbAlive=false; fbEnabled=false; }
    console.warn('[TX] save error:', e && e.message || e);
  }
}

// ── AUTH FIREBASE INTEGRATION ──
async function fbRegisterUser(email, passHash, regCountry, referralCode){
  if(_isDeviceLockedLocally()){
    _showDeviceLockScreen(_getDeviceLockInfo());
    return {ok:false, removed:true, error:'This device is permanently locked.'};
  }
  if(!fbDb || _fbRtdbAlive === false) return {ok:false, local:true};
  try{
    var alive=await _probeFirebaseRtdb(3500);
    if(!alive || !fbDb) return {ok:false, local:true};
    email=normalizeLoginEmail(email);
    if(!email || email.indexOf('@')<1) return {ok:false, error:'Enter a valid email address.'};
    var devId=_getDeviceId();
    try{
      var devLockSnap=await _fbWithTimeout(fbDb.ref('qx_removed_devices/'+devId).get(), 3500);
      if(devLockSnap.exists() && (devLockSnap.val()||{}).locked===true){
        _activateDeviceRemovalLock(email, devLockSnap.val()||{});
        return {ok:false, removed:true, error:'This device is permanently locked.'};
      }
    }catch(_eDevReg){
      if(_fbIsTransportError(_eDevReg)){ _fbRtdbAlive=false; fbEnabled=false; return {ok:false, local:true}; }
    }
    var key=uKey(email);
    var cleanCode=_cleanReferralCode(referralCode||'');
    var referrerEmail='';
    if(cleanCode){
      var refSnap=await _fbWithTimeout(fbDb.ref('qx_referral_codes/'+cleanCode).get(), 3500);
      if(!refSnap.exists()) return {ok:false,error:'Referral code not found. Please check the code.'};
      var refData=refSnap.val()||{};
      referrerEmail=normalizeLoginEmail(refData.email||'');
      if(!referrerEmail||referrerEmail===email) return {ok:false,error:'You cannot use your own referral code.'};
    }
    var deletedSnap = await _fbWithTimeout(fbDb.ref('qx_deleted_emails/'+key).get(), 3500);
    if(deletedSnap.exists()) return {ok:false, error:'Email already registered. Please log in.'};

    var userRef=fbDb.ref('qx_users/'+key);
    var snap = await _fbWithTimeout(userRef.get(), 3500);
    var suppliedHash=String(passHash||'');

    if(snap.exists()){
      var existingUser=snap.val()||{};
      if(existingUser.removed===true || existingUser.removed==='true' || existingUser.status==='removed'){
        _activateDeviceRemovalLock(email, existingUser);
        return {ok:false, removed:true, error:'This account was removed by Admin. Access permanently blocked.'};
      }
      return {ok:false, error:'Email already registered. Please log in.'};
    }

    var createdAt = new Date().toISOString();
    var userId = generateUserId();
    var savedPassHash=suppliedHash;
    var ownReferralCode=await _reserveReferralCode(email);
    var configuredSignupBonus=8;
    if(referrerEmail){
      try{
        var signupBonusSettingSnap=await _fbWithTimeout(fbDb.ref('qx_state/main/payload/referralSignupBonus').get(), 3000);
        if(signupBonusSettingSnap.exists()){
          var settingValue=Number(signupBonusSettingSnap.val());
          if(Number.isFinite(settingValue)&&settingValue>=0) configuredSignupBonus=Math.min(100000,Math.round(settingValue*100)/100);
        }
      }catch(_signupBonusSettingErr){console.warn('[Referral] Could not read Admin registration bonus setting; using default.');}
    }
    var signupReferralBonus=referrerEmail?configuredSignupBonus:0;
    var signupReferralBonusGranted=!!referrerEmail&&signupReferralBonus>0;
    var countryCode=String(regCountry||'BD').toUpperCase();
    var countryNames={BD:'Bangladesh',US:'United States',IN:'India',PK:'Pakistan',GB:'United Kingdom',NG:'Nigeria',BR:'Brazil',DE:'Germany'};
    var countryName=countryNames[countryCode]||'Bangladesh';
    var devMap={}; if(devId) devMap[devId]=true;
    var userRecord={id:key, email:email, pass_hash:savedPassHash, password_hash:savedPassHash, created_at:createdAt, createdAt:Date.now(), status:'active', active:true, banned:false, blocked:false, removed:false, deviceId:devId, lastDeviceId:devId, deviceIds:devMap, verified:false, selfieVerified:false, nickname:'', country:countryCode, countryCode:countryCode, profileFname:'', profileLname:'', profileCountry:countryName, profileDob:'', profileAddress:'', profileUpdatedAt:0, userId:userId, referralCode:ownReferralCode, referredByEmail:referrerEmail, referredByCode:cleanCode, referralSignupBonusGranted:signupReferralBonusGranted};
    var dataRecord={email:email, created_at:createdAt, updated_at:createdAt,
      pass_hash:savedPassHash, password_hash:savedPassHash,
      payload:{liveBal:signupReferralBonus, demoBal:10000, hadDeposit:false, wins:0, losses:0,
        userId:userId, country:countryCode, countryCode:countryCode, profileCountry:countryName, transactions:[], closedTrades:[], verified:false, status:'active', active:true, banned:false, blocked:false, removed:false, referralCode:ownReferralCode, referredByEmail:referrerEmail, referredByCode:cleanCode, referralSignupBonusGranted:signupReferralBonusGranted,
        pass_hash:savedPassHash, password_hash:savedPassHash, updatedAt:Date.now()}};

    var updates={};
    updates['qx_users/'+key]=userRecord;
    updates['qx_users_data/'+key]=dataRecord;
    var balanceTs=Date.now();
    updates['qx_user_balances/'+key]={liveBal:signupReferralBonus,demoBal:10000,liveBalUpdatedAt:balanceTs,demoBalUpdatedAt:balanceTs,balanceUpdatedAt:balanceTs,source:'registration',updatedAt:balanceTs};
    if(signupReferralBonusGranted){
      var signupTxId='REFSIGNUP_'+key+'_'+Date.now();
      var signupTx={id:signupTxId,historyId:_makePaymentHistoryId(signupTxId),user_email:email,user_id:userId,type:'bonus',method:'Registration Referral Bonus',amount:signupReferralBonus,status:'approved',remark:'$'+signupReferralBonus.toFixed(2)+' referral signup bonus',reason:'referral_signup_bonus',account:'live',accountLabel:'Live Account',time:new Date().toLocaleString(),created_at:new Date().toISOString(),createdAt:Date.now()};
      updates['qx_user_transactions/'+key+'/'+signupTxId]=signupTx;
      updates['qx_all_transactions/'+signupTxId]=signupTx;
    }
    await _fbWithTimeout(fbDb.ref().update(updates), 4500);
    return {ok:true, local:false, userId:userId, referralCode:ownReferralCode, referredByEmail:referrerEmail, liveBal:signupReferralBonus};
  }catch(e){
    console.warn('[FB] registration error:', e && e.message ? e.message : e);
    var errMsg = String((e && (e.message || e.code)) || '');
    if(_fbIsTransportError(e) || /permission|denied|unauthorized|unauthenticated|forbidden|firebase/i.test(errMsg) || !errMsg){
      _fbRtdbAlive=false; fbEnabled=false;
      return {ok:false, local:true};
    }
    return {ok:false, error:errMsg};
  }
}
async function fbLoginUser(email, passHash){
  if(_isDeviceLockedLocally()){
    _showDeviceLockScreen(_getDeviceLockInfo());
    return {ok:false, removed:true, error:'This device is permanently locked.'};
  }
  if(!fbDb || _fbRtdbAlive === false) return {ok:false, local:true};
  try{
    var alive=await _probeFirebaseRtdb(3500);
    if(!alive || !fbDb) return {ok:false, local:true};
    email=normalizeLoginEmail(email);
    var devId=_getDeviceId();
    try{
      var devLockSnap=await _fbWithTimeout(fbDb.ref('qx_removed_devices/'+devId).get(), 3500);
      if(devLockSnap.exists() && (devLockSnap.val()||{}).locked===true){
        _activateDeviceRemovalLock(email, devLockSnap.val()||{});
        return {ok:false, removed:true, error:'This device is permanently locked.'};
      }
    }catch(_eDevLogin){
      if(_fbIsTransportError(_eDevLogin)){ _fbRtdbAlive=false; fbEnabled=false; return {ok:false, local:true}; }
    }
    var key=uKey(email);
    var suppliedHash=String(passHash||'');
    var snap = await _fbWithTimeout(fbDb.ref('qx_users/'+key).get(), 3500);

    if(!snap.exists()){
      var deletedSnap = await _fbWithTimeout(fbDb.ref('qx_deleted_emails/'+key).get(), 3500);
      if(deletedSnap.exists()){
        var deleted = deletedSnap.val() || {};
        var archivedUser = deleted.user || {};
        var archivedData = deleted.sourceData || {};
        var archivedPayload = deleted.payload || {};
        var archivedHash = String(
          archivedUser.pass_hash || archivedUser.password_hash || archivedUser.passHash ||
          archivedData.pass_hash || archivedData.password_hash || archivedData.passHash ||
          archivedPayload.pass_hash || archivedPayload.password_hash || archivedPayload.passHash || ''
        );
        if(archivedHash && archivedHash === suppliedHash) return {ok:false, error:'This Accounts is currently in Deleted - before it can be registered again.'};
        return {ok:false, error:'Incorrect password.'};
      }
      // If user registered locally earlier on this device while offline, allow local verification fallback
      var localMatch=(getUsers()||[]).find(function(u){ return normalizeLoginEmail(u.email)===email; });
      if(localMatch) return {ok:false, local:true};
      return {ok:false, error:'Account not registered.'};
    }

    var ud = snap.val() || {};
    if(ud.removed===true || ud.removed==='true' || ud.status==='removed'){
      if(devId){
        try{
          await _fbWithTimeout(fbDb.ref('qx_removed_devices/'+devId).set({locked:true,reason:'account_removed',email:email,userKey:key,removedAt:Number(ud.removedAt)||Date.now()}), 3000);
        }catch(_e){}
      }
      _activateDeviceRemovalLock(email, ud);
      return {ok:false, removed:true, error:'Your account has been removed by Admin. This device is permanently locked.'};
    }
    var storedHash = String(ud.pass_hash || ud.password_hash || ud.passHash || '');
    if(!storedHash || storedHash !== suppliedHash) return {ok:false, error:'Incorrect password.'};
    if(devId){
      try{
        var devUp={};
        devUp['lastDeviceId']=devId;
        devUp['deviceIds/'+devId]=true;
        _fbWithTimeout(fbDb.ref('qx_users/'+key).update(devUp), 2500).catch(function(){});
      }catch(_e){}
    }
    return {ok:true, local:false, blocked:(ud.blocked===true || ud.blocked==='true' || ud.banned===true || ud.banned==='true' || ud.status==='banned' || ud.status==='blocked')};
  }catch(e){
    console.warn('[FB] login verification error:', e && e.message ? e.message : e);
    if(_fbIsTransportError(e)){
      _fbRtdbAlive=false; fbEnabled=false;
      return {ok:false, local:true};
    }
    return {ok:false, error:(e && e.message) ? e.message : 'Login verification failed. Please try again.'};
  }
}

// ── INIT FIREBASE ON LOAD ──
window.addEventListener('load', function(){
  try{ applyGlobalAppLogo((S&&S.adm&&S.adm.appLogo)||''); }catch(e){}
  sbLoadAdminSettings().catch(function(){});
  sbLoadSDK(function(){
    var cfg = getFbCfg();
    if(cfg.databaseURL && cfg.apiKey){
      sbConnect(cfg);
      setTimeout(function(){ if(_lastAdminSync===0) sbLoadAdminSettings(); }, 3000);
    }
  });
});

console.log('✅ Firebase module loaded');




/* === Script Block 6 === */

(function(){
  function applyHighQualityBottomIcons(){
    var icons=[
      '<svg class="hq-bnav-icon" viewBox="0 0 24 24" aria-hidden="true"><rect class="hq-stroke" x="3.1" y="3.1" width="17.8" height="17.8" rx="2.8" stroke-width="2.2"></rect><path class="hq-fill" d="M5.8 17.2 9.8 12.8a1 1 0 0 1 1.42-.06l2.1 2 3.95-6.1a1 1 0 0 1 1.83.55v8.01H5.8Z"></path></svg>',
      '<svg class="hq-bnav-icon" viewBox="0 0 24 24" aria-hidden="true"><path class="hq-fill" d="M12 2.7a9.25 9.25 0 0 0-9.25 9.25c0 3.05 1.48 5.88 3.96 7.61l-.76 2.46 3.06-1.4c.96.38 1.97.58 2.99.58a9.25 9.25 0 1 0 0-18.5Zm-.05 13.77a1.18 1.18 0 1 1 0 2.36 1.18 1.18 0 0 1 0-2.36Zm1.92-2.88c-.83.58-1.23 1.04-1.23 1.84h-1.57c0-1.4.63-2.15 1.72-2.92.91-.64 1.42-1.1 1.42-1.97 0-.93-.73-1.6-1.75-1.6-1.04 0-1.78.71-1.88 1.82H8.98c.12-2.05 1.55-3.42 3.62-3.42 2.09 0 3.45 1.29 3.45 3.16 0 1.45-.76 2.31-2.18 3.09Z"></path></svg>',
      '<svg class="hq-bnav-icon" viewBox="0 0 24 24" aria-hidden="true"><circle class="hq-fill" cx="12" cy="7.25" r="4.25"></circle><path class="hq-fill" d="M4.05 21.1c.22-4.1 3.25-6.55 7.95-6.55s7.73 2.45 7.95 6.55c.02.5-.37.9-.87.9H4.92c-.5 0-.89-.4-.87-.9Z"></path></svg>',
      '<svg class="hq-bnav-icon" viewBox="0 0 24 24" aria-hidden="true"><path class="hq-fill" d="M7 3.1h10v5.05c0 2.18-1.16 4.18-3.05 5.27v1.63c0 .55.34.91 1.08 1.25 1.38.64 2.2 1.78 2.38 3.6H6.59c.18-1.82 1-2.96 2.38-3.6.74-.34 1.08-.7 1.08-1.25v-1.63A6.06 6.06 0 0 1 7 8.15V3.1Z"></path><path class="hq-fill" d="M7.05 5.15H4.7a2.35 2.35 0 0 0 2.35 3.53V5.15Zm9.9 0v3.53A2.35 2.35 0 0 0 19.3 5.15h-2.35ZM5 20.1h14a.9.9 0 1 1 0 1.8H5a.9.9 0 1 1 0-1.8Z"></path></svg>',
      '<svg class="hq-bnav-icon" viewBox="0 0 24 24" aria-hidden="true"><rect class="hq-fill" x="3" y="4" width="18" height="16" rx="3.2"></rect><circle cx="8" cy="12" r="1.35" fill="#1c1f2e"></circle><circle cx="12" cy="12" r="1.35" fill="#1c1f2e"></circle><circle cx="16" cy="12" r="1.35" fill="#1c1f2e"></circle></svg>'
    ];
    document.querySelectorAll('.bnav').forEach(function(nav){
      nav.querySelectorAll(':scope > .bnav-item').forEach(function(item,i){
        var old=item.querySelector(':scope > svg');
        if(!old) return;
        var holder=document.createElement('span');
        holder.innerHTML=icons[i % icons.length];
        var fresh=holder.firstElementChild;
        old.replaceWith(fresh);
      });
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',applyHighQualityBottomIcons); else applyHighQualityBottomIcons();
})();



/* === Script Block 7 === */

(function(){
  function clearInitialResult(){
    document.querySelectorAll('.premium-result-clone').forEach(function(node){
      if(node && node.parentNode) node.parentNode.removeChild(node);
    });
    const el=document.getElementById('premium-trade-result');
    if(el){ el.classList.remove('show','win','loss'); el.style.opacity='0'; el.style.visibility='hidden'; el.style.pointerEvents='none'; el.style.display='none'; }
    if(typeof premiumResultTimer!=="undefined" && premiumResultTimer){ clearTimeout(premiumResultTimer); premiumResultTimer=0; }
    if(typeof premiumResultCards!=="undefined" && premiumResultCards && typeof premiumResultCards.clear==='function') premiumResultCards.clear();
    if(typeof activePremiumResultTradeId!=="undefined") activePremiumResultTradeId=null;
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',clearInitialResult,{once:true});
  else clearInitialResult();
})();



/* === Script Block 8 === */

/* ================================================================
   FINAL MARKET CLOCK: ABSOLUTE-TIME DETERMINISTIC CANDLE STREAM
   Refresh/reconnect cannot reset the market because candle state is derived
   from the absolute market clock, not from page-load time or local history.
   Firebase may still be used by the rest of the app, but it is NOT allowed
   to overwrite this chart clock.
   ================================================================ */
(function(){
  var _clockTimer=null, _clockGen=0, _clockKey='', _clockEpoch=Date.UTC(2025,0,1,0,0,0);
  function hash32(str){var h=2166136261>>>0;for(var i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
  function rnd01(n){var x=(Math.imul((n>>>0)^0x9e3779b9,2654435761)>>>0);x^=x>>>16;x=Math.imul(x,2246822519);x^=x>>>13;x=Math.imul(x,3266489917);x^=x>>>16;return (x>>>0)/4294967296;}
  function clockKey(){return String(S.asset&&S.asset.name||'DEFAULT')+'|'+String(S.tf||'1m');}
  // Price path is shared across timeframes for the same market. This keeps
  // 10-second candles on the exact same absolute timeline as the 1-minute bars.
  function marketPriceKey(){return String(S.asset&&S.asset.name||'DEFAULT');}
  function sec(){return Number(TF_SECS[S.tf]||60);}
  var _cachedBase=1, _cachedAmp=0.00072, _cachedPriceSeed=0;
  function base(){return _cachedBase;}
  function amp(){return _cachedAmp;}
  function refreshPriceCache(){
    _cachedBase=Number(getBasePrice&&getBasePrice()||1);
    _cachedAmp=_cachedBase>=10000?0.000176:_cachedBase>=1000?0.000224:_cachedBase>=100?0.000288:_cachedBase>=10?0.00040:0.000576;
    _cachedPriceSeed=hash32(marketPriceKey());
  }
  /* Seeded, interpolated noise creates a varied but reproducible market path.
     Each market has its own sequence; refreshes do not reset or randomize history. */
  function marketNoise(x,seed,period){
    var bucket=Math.floor(x/period), f=(x-bucket*period)/period;
    f=f*f*(3-2*f);
    var a=rnd01(hash32(String(seed)+'|'+String(bucket)));
    var b=rnd01(hash32(String(seed)+'|'+String(bucket+1)));
    return (a+(b-a)*f)*2-1;
  }
  function marketLogPrice(x,seed,a){
    return a*(marketNoise(x,seed,12000)*2.4+
      marketNoise(x,seed^0x13579bdf,2600)*1.55+
      marketNoise(x,seed^0x2468ace0,420)*0.85+
      marketNoise(x,seed^0x5bd1e995,70)*0.42+
      marketNoise(x,seed^0x27d4eb2d,12)*0.18);
  }
  function priceAt(ms){
    var seed=_cachedPriceSeed, x=(ms-_clockEpoch)/200;
    return Math.max(1e-12,base()*Math.exp(marketLogPrice(x,seed,amp())));
  }
  // Expose the exact same deterministic market path for trade expiry checks.
  // Resolve the requested market independently so switching charts cannot alter an open trade.
  window._qxSettlementMarketPriceAt=function(assetName, ms, timeframe){
    try{
      var name=String(assetName||'DEFAULT'), tf=String(timeframe||'1m');
      var marketBase=Number(BASE_PRICES[name]||BASE_PRICES.DEFAULT);
      if(!BASE_PRICES[name]){
        for(var k of Object.keys(BASE_PRICES)){
          if(name.includes(k.split(' ')[0])){marketBase=Number(BASE_PRICES[k]);break;}
        }
      }
      var chartKey=name+'|'+tf, chartHash=hash32(chartKey);
      marketBase*=1+(((chartHash%10001)/10000-0.5)*0.0008);
      var seed=hash32(name), x=(Number(ms)-_clockEpoch)/200;
      var a=marketBase>=10000?0.000176:marketBase>=1000?0.000224:marketBase>=100?0.000288:marketBase>=10?0.00040:0.000576;
      return Math.max(1e-12,marketBase*Math.exp(marketLogPrice(x,seed,a)));
    }catch(e){return 0;}
  };
  function buildCandle(startMs, endMs){
    // Use a timeframe-adaptive sampling interval. A fixed 500ms loop made
    // 1-day history rebuild millions of price samples on mobile and froze UI.
    // Keep fine sampling for short candles; cap longer candles at ~300 samples.
    var duration=Math.max(1,endMs-startMs);
    var step=Math.max(500,Math.ceil((duration/300)/500)*500);
    var o=priceAt(startMs), h=o, l=o, c=o;
    function include(px){if(px>h)h=px;if(px<l)l=px;c=px;}
    for(var t=startMs+step;t<endMs;t+=step)include(priceAt(t));
    // Preserve exact 10-second boundary samples for short bars so 1-minute
    // candles stay aligned with their six 10-second candles. Longer bars do
    // not need thousands of redundant boundary iterations.
    if(duration<=60000){
      for(var boundary=startMs+10000;boundary<endMs;boundary+=10000)include(priceAt(boundary-1));
    }
    c=priceAt(Math.max(startMs,endMs-1));
    h=Math.max(h,o,c);l=Math.min(l,o,c);
    var b=new MarketEngine(o,hash32(marketPriceKey()+'|precision'));
    var dp=b.dp||5;
    return {t:Math.floor(startMs/1000),o:+o.toFixed(dp),h:+h.toFixed(dp),l:+l.toFixed(dp),c:+c.toFixed(dp),vol:Math.floor(700+Math.abs(c-o)/Math.max(o,1e-12)*500000+100*rnd01(Math.floor(startMs/1000)))};
  }
  function rebuild(){
    var s=sec(), now=Date.now(), start=Math.floor(now/(s*1000))*(s*1000), key=clockKey();
    refreshPriceCache();
    _clockKey=key;
    candles=[];
    var visibleHistory=Math.min(1200,Math.max(850,Math.floor(1100*(1+(Number(zoomLevel||1.7)-1)*0.18))));
    for(var i=visibleHistory;i>=1;i--){var cs=start-i*s*1000;candles.push(buildCandle(cs,cs+s*1000));}
    var o=priceAt(start), c=priceAt(now), h=Math.max(o,c), l=Math.min(o,c);
    var step=Math.max(200,Math.floor(Math.max(200,now-start)/20/200)*200||200);
    for(var tt=start+step;tt<now;tt+=step){var px=priceAt(tt);if(px>h)h=px;if(px<l)l=px;}
    var engSeed=hash32(key+'|clock');
    eng=new MarketEngine(c,engSeed);eng.p=c;
    live={t:Math.floor(start/1000),o:+o.toFixed(eng.dp),h:+h.toFixed(eng.dp),l:+l.toFixed(eng.dp),c:+c.toFixed(eng.dp),vol:Math.floor(700+((now-start)/1000)*12)};
    S.price=c;
    _sharedMarket.enabled=false;_sharedMarket.ready=true;_sharedMarket.waiting=false;_sharedMarket.leader=false;
    /* IMPORTANT: rebuilding the absolute-time chart must never stop the live clock.
       A previous version called _sharedStop() here, which could cancel the only
       countdown/candle timer during initialization. */
    _sharedMarket.enabled=false;
    try{_saveChartState();}catch(e){}
  }
  var _lastClockPaint=0, _lastClockSave=0, _clockPaintPending=false;
  function tick(){
    var s=sec(), now=Date.now(), start=Math.floor(now/(s*1000))*(s*1000);
    if(!live||_clockKey!==clockKey()){rebuild();return;}
    var lt=Number(live.t)*1000;
    if(start!==lt){
      /* Add every fully elapsed candle. This runs only at a candle boundary. */
      while(lt<start){
        var closed=buildCandle(lt,lt+s*1000);candles.push(closed);if(candles.length>1200)candles.shift();lt+=s*1000;
      }
      live={t:Math.floor(start/1000),o:0,h:0,l:Infinity,c:0,vol:0};
      live.o=priceAt(start);live.c=priceAt(now);live.h=Math.max(live.o,live.c);live.l=Math.min(live.o,live.c);
    }
    // The market clock itself is extremely cheap and remains at 200ms. Heavy
    // canvas painting/storage are deliberately throttled so trade taps never
    // compete with the countdown for the main UI thread.
    var px=priceAt(now);live.c=px;live.h=Math.max(live.h,px);live.l=Math.min(live.l,px);live.vol=(live.vol||0)+1;S.price=px;
    // Expiry is checked on the same 200ms market clock, using millisecond
    // deadlines. This makes the RESULT appear on the expiry frame instead of
    // waiting for a separate 1-second UI timer. Legacy trades still work via
    // their second-based endTime fallback.
    if(typeof openTradeMarkers!=='undefined' && openTradeMarkers.length){
      var _expiredNow=[];
      openTradeMarkers.forEach(function(m){
        var deadline=Number(m.endTimeMs)||((Number(m.endTime)||0)*1000);
        if(deadline>0 && now>=deadline && m.tradeRef && m.tradeRef.status==='open') _expiredNow.push(m);
      });
      if(_expiredNow.length){
        _expiredNow.forEach(function(m){ try{ settleTrade(m.tradeRef); }catch(e){ console.warn('[TRADE] settle:',e); } });
        openTradeMarkers=openTradeMarkers.filter(function(m){ return _expiredNow.indexOf(m)<0; });
      }
    }
    if(now-_lastClockPaint>=200){
      _lastClockPaint=now;
      if(!_clockPaintPending){
        _clockPaintPending=true;
        requestAnimationFrame(function(){try{drawChart();}catch(e){}finally{_clockPaintPending=false;}});
      }
    }
    if(now-_lastClockSave>=1000){
      _lastClockSave=now;
      setTimeout(function(){try{_saveChartState();}catch(e){}},0);
    }
  }
  var oldInit=initChart;
  initChart=function(){
    oldInit();
    setTimeout(function(){
      rebuild();
      drawChart();
      startLiveTick();
    },0);
  };
  _sharedStart=function(){rebuild();drawChart();startLiveTick();return true;};
  _sharedStop=function(){if(_clockTimer){clearInterval(_clockTimer);_clockTimer=null;}_clockGen++;};
  _sharedTickAndMaybePublish=function(){};
  startLiveTick=function(){
    if(_clockTimer)return;
    _clockTimer=setInterval(tick,200);
    tick();
  };
  /* Start immediately after the rest of the page has initialized. */
  setTimeout(function(){try{if(typeof S!=='undefined'&&S.asset){rebuild();drawChart();startLiveTick();}}catch(e){}},50);
})();



/* === Script Block 9 === */
document.addEventListener('keydown',function(e){if(e.key==='Escape'){try{closeDemoBalanceEditor();}catch(_){ } try{closeCancelTradeModal();}catch(_){}}if(e.key==='Enter'&&document.getElementById('demo-balance-editor')){try{saveDemoBalanceFromEditor();}catch(_){}}});


/* === Script Block 10 === */

(function(){
  function premiumCancelLayout(){
    document.querySelectorAll('button').forEach(function(btn){
      var t=(btn.textContent||'').trim().toLowerCase();
      if(t==='cancel' || t==='cancel trade'){
        var parent=btn.parentElement; if(!parent) return;
        if(parent.classList.contains('cancel-action-row')) return;
        var row=document.createElement('div'); row.className='cancel-action-row';
        var refund=document.createElement('span'); refund.className='cancel-refund'; refund.textContent='';
        parent.insertBefore(row,btn); row.appendChild(btn); row.appendChild(refund);
        btn.classList.add('cancel-btn');
        var box=parent.closest('[class*="trade"],[class*="entry"],[class*="position"],[class*="order"]');
        if(box){ var amount=box.querySelector('[class*="refund"],[class*="payout"],[class*="amount"]'); if(amount && amount!==btn) refund.textContent=amount.textContent; }
      }
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',premiumCancelLayout); else premiumCancelLayout();
  new MutationObserver(premiumCancelLayout).observe(document.body,{childList:true,subtree:true});
})();



/* === Script Block 11 === */

(function(){
  /* Keep Payments layout synchronized immediately after the existing shared banner is closed. */
  function syncPaymentsLayout(){
    try{
      var b=document.getElementById('bonus-bar');
      var visible=!!(b && !b.classList.contains('bonus-dismissed') && getComputedStyle(b).display!=='none' && getComputedStyle(b).visibility!=='hidden');
      document.body.classList.toggle('payments-bonus-visible', visible);
      var page=document.getElementById('payments-page');
      if(page && page.classList.contains('open')){
        var body=page.querySelector('.ov-body');
        if(body) body.style.setProperty('top', visible?'80px':'44px','important');
      }
    }catch(e){}
  }
  window.addEventListener('resize',syncPaymentsLayout);
  window.syncPaymentsLayout=syncPaymentsLayout;
  var oldDismiss=window.dismissBonusBanner;
  if(typeof oldDismiss==='function' && !oldDismiss.__finalWrapped){
    function wrappedDismiss(e){
      var r=oldDismiss.apply(this,arguments);
      setTimeout(syncPaymentsLayout,0);
      return r;
    }
    wrappedDismiss.__finalWrapped=true;
    window.dismissBonusBanner=wrappedDismiss;
  }
})();



/* === Script Block 12 === */

(function(){
  // Safe resume: merge durable open entries back in, but never remove an
  // entry that is still open. This keeps entries visible after leaving a
  // market/screen and returning before their timers expire.
  function cleanResume(){
    try{
      if(typeof S==='undefined') return;
      var nowMs=Date.now(), rows=[], seen=Object.create(null);
      (S.openTrades||[]).forEach(function(t){
        var deadline=t&&(Number(t.endTimeMs||0)||(Number(t.endTime||0)*1000));
        if(t&&t.status==='open'&&t.id&&(!deadline||deadline>nowMs)&&(!window._isCancelledTrade||!_isCancelledTrade(t.id))&&!_isClosedTradeId(t.id)){
          seen[String(t.id)]=1; rows.push(t);
        }
      });
      if(typeof _loadOpenTradesDurable==='function'){
        (_loadOpenTradesDurable()||[]).forEach(function(t){
          var deadline=t&&(Number(t.endTimeMs||0)||(Number(t.endTime||0)*1000));
          if(t&&t.status==='open'&&t.id&&!seen[String(t.id)]&&(!deadline||deadline>nowMs)&&(!window._isCancelledTrade||!_isCancelledTrade(t.id))&&!_isClosedTradeId(t.id)){
            seen[String(t.id)]=1; rows.push(t);
          }
        });
      }
      if(rows.length){
        S.openTrades=rows;
        STORE.pendingTradeBalance=true;
        if(typeof saveTradeBalanceSnapshot==='function') saveTradeBalanceSnapshot();
        if(typeof _restoreOpenTradeMarkers==='function') _restoreOpenTradeMarkers();
      }
      if(typeof updateActiveTradesWidget==='function') updateActiveTradesWidget();
      if(typeof drawChart==='function') requestAnimationFrame(function(){try{drawChart();}catch(e){}});
    }catch(e){ console.warn('[TRADE] safe resume:',e&&e.message||e); }
  }
  window.addEventListener('pageshow',function(){cleanResume();});
  document.addEventListener('visibilitychange',function(){
    if(document.visibilityState==='visible') cleanResume();
  });
  // Paint durable running Entries immediately; do not wait for Firebase or the
  // 1-second fallback interval after a refresh.
  setTimeout(cleanResume,0);
  // Guarantee one immediate paint after a touch release. The entry itself is
  // already committed synchronously by placeTrade() on pointerdown.
  document.addEventListener('pointerup',function(e){
    var b=e.target&&e.target.closest?e.target.closest('.trade-btns [data-trade-direction]'):null;
    if(!b) return;
    if(typeof drawChart==='function') requestAnimationFrame(function(){try{drawChart();}catch(_){}});
  },{passive:true});
})();



/* === Script Block 13 === */

(function(){
  // Keep the Payments-only rule synchronized even if older code toggles inline styles.
  function syncPaymentsHeaderScope(){
    try{
      var isPayments=document.body.classList.contains('payments-open');
      var top=document.querySelector('#main > .topbar');
      var bonus=document.querySelector('#main > #bonus-bar');
      [top,bonus].forEach(function(el){
        if(!el)return;
        if(isPayments){
          el.style.setProperty('display','flex','important');
          el.style.setProperty('visibility','visible','important');
          el.style.setProperty('opacity','1','important');
          el.style.setProperty('pointer-events','auto','important');
        }else{
          /* Leaving Payments: restore the Main Chart's normal shared header/banner.
             Remove only the V35 inline overrides; do not delete or hide the elements. */
          el.style.removeProperty('display');
          el.style.removeProperty('visibility');
          el.style.removeProperty('opacity');
          el.style.removeProperty('pointer-events');
        }
      });
    }catch(e){}
  }
  window.syncPaymentsHeaderScope=syncPaymentsHeaderScope;
  document.addEventListener('DOMContentLoaded',syncPaymentsHeaderScope);
  window.addEventListener('pageshow',syncPaymentsHeaderScope);
  window.addEventListener('resize',syncPaymentsHeaderScope);
  var _oldOpen=window.openOv;
  if(typeof _oldOpen==='function' && !_oldOpen.__paymentsScopeV35){
    function wrappedOpen(){
      var r=_oldOpen.apply(this,arguments);
      setTimeout(syncPaymentsHeaderScope,0);
      setTimeout(syncPaymentsHeaderScope,50);
      return r;
    }
    wrappedOpen.__paymentsScopeV35=true;
    window.openOv=wrappedOpen;
  }
  var _oldClose=window.closeOv;
  if(typeof _oldClose==='function' && !_oldClose.__paymentsScopeV35){
    function wrappedClose(){
      var r=_oldClose.apply(this,arguments);
      setTimeout(syncPaymentsHeaderScope,0);
      return r;
    }
    wrappedClose.__paymentsScopeV35=true;
    window.closeOv=wrappedClose;
  }
  setTimeout(syncPaymentsHeaderScope,0);
  setTimeout(syncPaymentsHeaderScope,250);
})();



/* === Script Block 14 === */

(function(){
  function restoreMainChartHeader(){
    try{
      if(document.body.classList.contains('payments-open')) return;
      var top=document.querySelector('#main > .topbar');
      var bonus=document.querySelector('#main > #bonus-bar');
      var chart=document.querySelector('#main > .chart-wrap');
      [top,bonus].forEach(function(el){
        if(!el)return;
        el.style.setProperty('position','relative','important');
        el.style.setProperty('top','auto','important');
        el.style.setProperty('left','auto','important');
        el.style.setProperty('right','auto','important');
        el.style.setProperty('bottom','auto','important');
        el.style.setProperty('transform','none','important');
        el.style.setProperty('visibility','visible','important');
        el.style.setProperty('opacity','1','important');
        el.style.setProperty('display','flex','important');
      });
      if(chart){
        chart.style.setProperty('visibility','visible','important');
        chart.style.setProperty('opacity','1','important');
      }
      if(typeof measure==='function')try{measure();}catch(e){}
      if(typeof drawChart==='function')requestAnimationFrame(function(){try{drawChart();}catch(e){}});
    }catch(e){}
  }
  window._restoreMainChartHeader=restoreMainChartHeader;
  window.addEventListener('pageshow',function(){setTimeout(restoreMainChartHeader,0);setTimeout(restoreMainChartHeader,120);});
  window.addEventListener('resize',restoreMainChartHeader);
  var oldClose=window.closeOv;
  if(typeof oldClose==='function' && !oldClose.__v37MainHeader){
    function closeWrapped(){
      var r=oldClose.apply(this,arguments);
      setTimeout(restoreMainChartHeader,0);
      setTimeout(restoreMainChartHeader,80);
      return r;
    }
    closeWrapped.__v37MainHeader=true;
    window.closeOv=closeWrapped;
  }
  var oldOpen=window.openOv;
  if(typeof oldOpen==='function' && !oldOpen.__v37MainHeader){
    function openWrapped(){
      var r=oldOpen.apply(this,arguments);
      if(String(arguments[0])!=='payments-page'){
        setTimeout(restoreMainChartHeader,0);
        setTimeout(restoreMainChartHeader,80);
      }
      return r;
    }
    openWrapped.__v37MainHeader=true;
    window.openOv=openWrapped;
  }
  setTimeout(restoreMainChartHeader,0);
  setTimeout(restoreMainChartHeader,300);
})();



/* === Script Block 15 === */

(function(){
  const KEY='qx_user_scroll_positions_session_v1';
  function read(){try{return JSON.parse(sessionStorage.getItem(KEY)||'{}')}catch(e){return {}}}
  function write(obj){try{sessionStorage.setItem(KEY,JSON.stringify(obj))}catch(e){}}
  function current(){
    const p=document.querySelector('.ov.open');
    if(p && p.id){
      const sc=p.querySelector('.ov-body')||p;
      return {key:p.id,top:sc.scrollTop||0,left:sc.scrollLeft||0};
    }
    return {key:'__main__',top:window.scrollY||document.scrollingElement?.scrollTop||0,left:window.scrollX||0};
  }
  function save(){const c=current();const all=read();all[c.key]={top:c.top,left:c.left};write(all);}
  function restore(){
    const c=current(), all=read(), v=all[c.key]; if(!v)return;
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(c.key==='__main__') window.scrollTo(v.left||0,v.top||0);
      else {const p=document.getElementById(c.key);const sc=p&&(p.querySelector('.ov-body')||p);if(sc){sc.scrollLeft=v.left||0;sc.scrollTop=v.top||0;}}
    }));
  }
  window.addEventListener('scroll',save,{passive:true});
  document.addEventListener('scroll',save,{passive:true,capture:true});
  window.addEventListener('pagehide',save);
  window.addEventListener('beforeunload',save);
  const oldOpen=window.openOv;
  if(typeof oldOpen==='function') window.openOv=function(id){oldOpen.apply(this,arguments);try{sessionStorage.setItem('qx_user_open_page',String(id||''));}catch(e){}setTimeout(restore,80);};
  window.addEventListener('load',()=>setTimeout(restore,350));
})();



/* === Script Block 16 === */

(function(){
  function bindPaymentMethodPicker(){ return; }
  document.addEventListener('DOMContentLoaded',bindPaymentMethodPicker);
  setTimeout(bindPaymentMethodPicker,300);
  setTimeout(bindPaymentMethodPicker,1000);
  var oldRender=window.renderWithVideoForm;
  if(typeof oldRender==='function' && !oldRender.__paymentPickerWrapped){
    function wrappedRender(){oldRender.apply(this,arguments);setTimeout(bindPaymentMethodPicker,0);}
    wrappedRender.__paymentPickerWrapped=true;
    window.renderWithVideoForm=wrappedRender;
  }
})();



/* === Script Block 17 === */

(function(){
  function closePaymentPicker(){var x=document.getElementById('payment-method-picker-safe');if(x)x.remove();}
  window.openPaymentMethodPicker=function(e){
    if(e){e.preventDefault();e.stopPropagation();}
    var existing=document.getElementById('payment-method-picker-safe');
    if(existing){ if(existing._cleanup) existing._cleanup(); existing.remove(); return; }
    var sel=document.getElementById('with-method-select');
    var anchor=document.querySelector('#withdrawal-page .with-payment-select');
    if(!sel||!anchor)return;
    closePaymentPicker();
    var box=document.createElement('div');box.id='payment-method-picker-safe';box.className='open';
    var sheet=document.createElement('div');sheet.className='pm-sheet';
    Array.prototype.forEach.call(sel.options,function(o){
      var b=document.createElement('button');b.type='button';b.className='pm-option'+(o.value===sel.value?' selected':'');
      var label=document.createElement('span');label.textContent=o.text;
      var radio=document.createElement('span');radio.className='pm-radio';
      b.appendChild(label);b.appendChild(radio);
      b.onclick=function(){sel.value=o.value;closePaymentPicker();renderWithVideoForm(o.value);};
      sheet.appendChild(b);
    });
    box.appendChild(sheet);document.body.appendChild(box);
    /*
      Keep the menu attached to the payment field while ANY scroll container
      moves.  The previous version only repositioned on resize, so the menu
      could remain visually behind while the form moved.
    */
    box.style.position='fixed';
    function reposition(){
      if(!document.body.contains(box)) return;
      var a=anchor.getBoundingClientRect();
      box.style.left=a.left+'px';
      box.style.top=(a.bottom-1)+'px';
      box.style.width=a.width+'px';
    }
    reposition();
    window.addEventListener('resize',reposition,{passive:true});
    window.addEventListener('scroll',reposition,{passive:true,capture:true});
    document.addEventListener('scroll',reposition,{passive:true,capture:true});
    box._cleanup=function(){
      window.removeEventListener('resize',reposition);
      window.removeEventListener('scroll',reposition,true);
      document.removeEventListener('scroll',reposition,true);
    };
    setTimeout(function(){document.addEventListener('click',function outside(e){if(!box.contains(e.target)&&e.target!==anchor){if(box._cleanup)box._cleanup();closePaymentPicker();document.removeEventListener('click',outside);}});},0);
  };
})();



/* === Script Block 18 === */

(function(){
  var GAP=48, page=null, raf=0;
  function sync(){
    raf=0;
    page=page||document.getElementById('account-page');
    if(!page || !page.classList.contains('open') || window.innerWidth>700) return;
    var bonus=document.querySelector('#main > #bonus-bar');
    var hdr=page.querySelector(':scope > .ov-hdr');
    if(!bonus || !hdr) return;
    var br=bonus.getBoundingClientRect();
    var current=hdr.getBoundingClientRect().top;
    var desired=br.bottom+GAP;
    var pad=parseFloat(getComputedStyle(page).paddingTop)||0;
    page.style.setProperty('padding-top',Math.max(0,pad+(desired-current))+'px','important');
  }
  function schedule(){if(!raf) raf=requestAnimationFrame(sync);}
  function init(){
    page=document.getElementById('account-page'); if(!page) return;
    new MutationObserver(schedule).observe(page,{attributes:true,attributeFilter:['class']});
    window.addEventListener('resize',schedule,{passive:true});
    setTimeout(schedule,0); setTimeout(schedule,80); setTimeout(schedule,250);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true}); else init();
})();



/* === Script Block 19 === */

(function(){
  // Keep chart colors on this device, separately for each account.
  // A new account starts with defaults; logging back into an existing account restores its own colors.
  var DEFAULTS={up:'#16b353',down:'#e24832'};
  var COLORS=null;
  var loadedOwner='';
  function norm(v,f){
    v=String(v||'').trim().toLowerCase();
    return /^#[0-9a-f]{6}$/i.test(v)?v:f;
  }
  function parse(raw){
    var v={up:DEFAULTS.up,down:DEFAULTS.down};
    try{if(raw){var o=JSON.parse(raw)||{};v.up=norm(o.up,v.up);v.down=norm(o.down,v.down);}}catch(e){}
    return v;
  }
  function owner(){
    var email='';
    try{if(typeof STORE!=='undefined'&&STORE) email=String(STORE.currentUserEmail||STORE.loggedIn||'');}catch(e){}
    if(!email){try{var base=JSON.parse(localStorage.getItem('qx_store')||'{}');email=String(base.loggedIn||base.currentUserEmail||'');}catch(e){}}
    if(!email){try{var auth=JSON.parse(localStorage.getItem('qx_logged_in')||'null');email=String(auth&&auth.email||'');}catch(e){}}
    email=email.trim().toLowerCase();
    return email ? email.replace(/[^a-z0-9]/g,'_') : 'guest';
  }
  function key(){return 'qx_graph_candle_colors_v3_'+owner();}
  function load(force){
    var own=owner();
    if(!force && COLORS && loadedOwner===own) return COLORS;
    var v={up:DEFAULTS.up,down:DEFAULTS.down};
    try{var raw=localStorage.getItem('qx_graph_candle_colors_v3_'+own);if(raw) v=parse(raw);}catch(e){}
    // Migrate older account-specific colors only for the same signed-in account.
    // Never import the old shared/device-wide color into a different/new account.
    if(!raw && own!=='guest'){
      try{if(typeof _qxUserPrefKey==='function'){var old=localStorage.getItem(_qxUserPrefKey('qx_graph_colors_v1'));if(old){v=parse(old);localStorage.setItem('qx_graph_candle_colors_v3_'+own,JSON.stringify(v));}}}catch(e){}
    }
    COLORS=v;loadedOwner=own;return COLORS;
  }
  function save(){
    var own=owner();loadedOwner=own;
    try{localStorage.setItem('qx_graph_candle_colors_v3_'+own,JSON.stringify(COLORS));}catch(e){}
  }
  function refresh(kind){
    if(!COLORS) load();
    var color=COLORS[kind];
    var pal=document.getElementById('graph-'+kind+'-palette');
    if(pal) pal.querySelectorAll('.graph-color-swatch').forEach(function(b){b.classList.toggle('selected',String(b.dataset.color||'').toLowerCase()===color);});
    var dot=document.getElementById('graph-'+kind+'-preview');if(dot) dot.style.background=color;
  }
  function set(kind,color){
    if(kind!=='up'&&kind!=='down') return;
    load();COLORS[kind]=norm(color,DEFAULTS[kind]);save();refresh(kind);
    try{if(typeof drawChart==='function') drawChart();}catch(e){}
  }
  window.getGraphCandleColors=function(){return COLORS||load();};
  window.setGraphCandleColor=set;
  window._qxReloadGraphColorsForUser=function(){
    load(true);['up','down'].forEach(refresh);
    try{if(typeof drawChart==='function') drawChart();}catch(e){}
  };
  function init(){
    load(true);
    ['up','down'].forEach(function(kind){
      refresh(kind);var pal=document.getElementById('graph-'+kind+'-palette');
      if(pal&&!pal.dataset.qxColorListener){
        pal.dataset.qxColorListener='1';
        pal.addEventListener('click',function(e){var b=e.target.closest('.graph-color-swatch');if(!b)return;e.preventDefault();set(kind,b.dataset.color);});
      }
    });
    // Account identity can be populated after initial page load; reload only that account's local choice.
    setTimeout(function(){window._qxReloadGraphColorsForUser();},250);
    setTimeout(function(){window._qxReloadGraphColorsForUser();},900);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true}); else init();
})();



/* === Script Block 20 === */

(function(){
  function key(){return _qxUserPrefKey('qx_selected_theme_v1');}
  const VALID=['light','twilight','night'];
  function applyTheme(t){
    t=VALID.indexOf(t)>=0?t:'night';
    document.documentElement.setAttribute('data-qx-theme',t);
    document.querySelectorAll('.theme-row').forEach(function(r){r.classList.toggle('on',r.getAttribute('onclick')==="selectTheme('"+t+"',this)");});
    VALID.forEach(function(x){var tog=document.getElementById('t-'+x);if(tog)tog.className='theme-tog '+(x===t?'on':'off');});
    try{localStorage.setItem(key(),t);}catch(e){}
    return t;
  }
  window._qxReloadThemeForUser=function(){init();};
  window.selectTheme=function(t,el){
    // Light Mode is intentionally disabled; tapping it must do nothing.
    if(t==='light') return false;
    applyTheme(t);
    if(typeof toast==='function') toast('Theme: '+t,'info');
    return true;
  };
  function init(){
    var saved='night';
    try{saved=localStorage.getItem(key())||'night';}catch(e){}
    if(saved==='light') saved='night';
    applyTheme(saved);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true}); else init();
})();



/* === Script Block 21 === */

(function () {
  var authInputSelector = '#login-email, #login-pass, #reg-email, #reg-pass';
  function setKeyboardState(open) {
    document.body.classList.toggle('auth-keyboard-open', !!open);
    document.documentElement.classList.toggle('auth-keyboard-open', !!open);
  }
  document.addEventListener('focusin', function (event) {
    if (event.target && event.target.matches && event.target.matches(authInputSelector)) {
      setKeyboardState(true);
    }
  }, true);
  document.addEventListener('focusout', function (event) {
    if (event.target && event.target.matches && event.target.matches(authInputSelector)) {
      window.setTimeout(function () {
        var active = document.activeElement;
        if (!active || !active.matches || !active.matches(authInputSelector)) {
          setKeyboardState(false);
        }
      }, 350);
    }
  }, true);
})();



/* === Script Block 22 === */
(function(){
  var balanceNode=document.getElementById('top-bal');
  var iconNode=document.getElementById('balance-level-icon');
  if(!balanceNode||!iconNode)return;
  function updateBalanceLevel(){
    var raw=(balanceNode.textContent||'').replace(/[^0-9.\-]/g,'');
    var amount=Number(raw);
    if(!Number.isFinite(amount))amount=0;
    var icon=amount>=10000?'icon-profile-level-vip':(amount>=5000?'icon-profile-level-pro':'icon-profile-level-standart');
    iconNode.setAttribute('href','#'+icon);
    iconNode.setAttributeNS('http://www.w3.org/1999/xlink','xlink:href','#'+icon);
  }
  updateBalanceLevel();
  new MutationObserver(updateBalanceLevel).observe(balanceNode,{childList:true,subtree:true,characterData:true});
})();


/* === Script Block 23 === */

(function(){
  var overlay=document.getElementById('qx-refresh-skeleton');
  if(!overlay)return;
  var isLoggedIn=false;
  try{ isLoggedIn=!!(typeof STORE!=='undefined' && STORE && (STORE.loggedIn || STORE.currentUserEmail)); }catch(_e){}
  var hide=function(){
    var delay=isLoggedIn?600:0;
    window.setTimeout(function(){
      overlay.classList.add('qx-skeleton-hide');
      window.setTimeout(function(){if(overlay&&overlay.parentNode)overlay.parentNode.removeChild(overlay);},260);
    },delay);
  };
  if(document.readyState==='complete' || !isLoggedIn)hide();
  else window.addEventListener('load',hide,{once:true});
  window.setTimeout(function(){
    if(overlay&&overlay.parentNode){overlay.classList.add('qx-skeleton-hide');window.setTimeout(function(){if(overlay&&overlay.parentNode)overlay.parentNode.removeChild(overlay);},260);}
  },2500);
})();



/* === Script Block 24 === */

(function(){
 const overlay=document.getElementById('account-exchange-demo-overlay');if(!overlay)return;
 // Use exactly the same eight countries shown in the registration country selector.
 // Rates are demo estimates only; no real exchange is performed.
 const list=[
  {country:'Bangladesh',code:'BDT',flag:'🇧🇩',symbol:'৳',rate:124.16},
  {country:'India',code:'INR',flag:'🇮🇳',symbol:'₹',rate:83.5},
  {country:'Pakistan',code:'PKR',flag:'🇵🇰',symbol:'₨',rate:278.5},
  {country:'United States',code:'USD',flag:'🇺🇸',symbol:'$',rate:1},
  {country:'United Kingdom',code:'GBP',flag:'🇬🇧',symbol:'£',rate:.79},
  {country:'Nigeria',code:'NGN',flag:'🇳🇬',symbol:'₦',rate:1600},
  {country:'Brazil',code:'BRL',flag:'🇧🇷',symbol:'R$',rate:5.4},
  {country:'Germany',code:'EUR',flag:'🇩🇪',symbol:'€',rate:.92}
 ];let chosen=list[0];
 const $=id=>document.getElementById(id);const dropdown=$('ex-currency-dropdown');
 function balance(){let active=document.querySelector('#acc-sw .acc-item.sel .acc-val');let raw=active?active.textContent:'';let n=parseFloat(raw.replace(/[^0-9.\-]/g,''));return Number.isFinite(n)?n:0;}
 function fmt(n){return n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});}
 function update(){let amount=balance();$('ex-from-amount').textContent='$'+fmt(amount)+' USD';$('ex-to-amount').textContent=fmt(amount*chosen.rate*.97)+' '+chosen.code;$('ex-target-flag').textContent=chosen.flag;$('ex-target-code').textContent=chosen.code;$('ex-target-symbol').textContent=chosen.symbol;$('ex-rate-text').textContent='Exchange Fee: 3%. rate: 1 USD = '+chosen.rate+' '+chosen.code;$('ex-demo-notice').classList.remove('show');}
 list.forEach(c=>{let b=document.createElement('button');b.type='button';b.className='ex-option';b.innerHTML='<span>'+c.flag+'</span><span>'+c.code+'</span>';b.addEventListener('click',()=>{chosen=c;dropdown.classList.remove('open');$('ex-currency-toggle').setAttribute('aria-expanded','false');update();});dropdown.appendChild(b);});
 function open(){update();overlay.classList.add('open');overlay.setAttribute('aria-hidden','false');}
 function close(){overlay.classList.remove('open');overlay.setAttribute('aria-hidden','true');dropdown.classList.remove('open');$('ex-currency-toggle').setAttribute('aria-expanded','false');$('ex-demo-notice').classList.remove('show');}
 document.querySelectorAll('.chg-btn').forEach(b=>b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();open();}));
 $('ex-currency-toggle').addEventListener('click',function(){let on=dropdown.classList.toggle('open');this.setAttribute('aria-expanded',String(on));});
 $('ex-demo-close').addEventListener('click',close);$('ex-demo-back').addEventListener('click',close);$('ex-demo-proceed').addEventListener('click',()=>{$('ex-demo-notice').classList.add('show');$('ex-demo-notice').textContent='Exchange Not available';});
 overlay.addEventListener('click',e=>{if(e.target===overlay)close();});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&overlay.classList.contains('open'))close();});
})();



/* === Script Block 25 === */

(function () {
  var paymentHistoryState = false;
  function paymentPage(){ return document.getElementById('dep-form-page'); }

  window._preparePaymentPageNavigation = function () {
    var page=paymentPage();
    if(!page || !page.classList.contains('payment-qr-stage')) return;
    if(!paymentHistoryState){
      try{ history.pushState({qxPaymentQR:true},'',location.href); paymentHistoryState=true; }catch(e){}
    }
  };

  // Android/browser Back from the QR screen returns to the selected method form.
  window.addEventListener('popstate',function(){
    var page=paymentPage();
    if(!page || !page.classList.contains('open') || !page.classList.contains('payment-qr-stage')) return;
    paymentHistoryState=false;
    page.classList.remove('payment-qr-stage');
    var saved=window._paymentReturnState;
    if(saved && typeof openDepForm==='function'){
      openDepForm(saved.id,saved.name);
      setTimeout(function(){
        var amount=document.getElementById('dep-amount-inp');
        var bonus=document.getElementById('dep-bonus-code');
        if(amount){amount.value=saved.amount; if(typeof updateDepositSummary==='function') updateDepositSummary();}
        if(bonus && saved.bonus!==''){
          bonus.value=saved.bonus;
          if(typeof updateDepositSummary==='function') updateDepositSummary();
          var option=document.querySelector('#bonus-dropdown .bonus-option[data-value="'+CSS.escape(saved.bonus)+'"]');
          if(option && typeof chooseBonusOption==='function') chooseBonusOption(option,option.textContent.trim());
        }
      },80);
    }else{
      closeOv('dep-form-page');
    }
  });
})();



/* === Script Block 26 === */

document.addEventListener('click', function(event) {
  const button = event.target && event.target.closest
    ? event.target.closest('#dep-form-page .premium-pay-btn')
    : null;
  if (!button) return;
  button.classList.remove('payment-click-ripple', 'payment-click-feedback');
  void button.offsetWidth;
  button.classList.add('payment-click-ripple', 'payment-click-feedback');
  window.setTimeout(function() {
    button.classList.remove('payment-click-ripple', 'payment-click-feedback');
  }, 500);
}, true);



/* === Script Block 27 === */

(function(){
  const inp=document.getElementById('invest-inp');
  const unit=document.getElementById('invest-unit');
  if(!inp) return;
  inp.addEventListener('focus',()=>{ setTimeout(()=>inp.select(),0); });
  function fit(){
    inp.style.width=Math.max(1, String(inp.value||'').length + 0.15)+'ch';
  }
  inp.addEventListener('input',fit); fit();
})();



/* === Script Block 28 === */

(function(){
  if(typeof positionPremiumResultAtChartPoint==='function'){
    const _old=positionPremiumResultAtChartPoint;
    window.positionPremiumResultAtChartPoint=function(x,y,el){
      el=el||document.getElementById('premium-trade-result');
      const chart=document.getElementById('chart-cont');
      if(!el||!chart||!Number.isFinite(x)||!Number.isFinite(y)) return;
      const r=chart.getBoundingClientRect(), w=el.offsetWidth||122, h=el.offsetHeight||48;
      /* Keep the small result immediately to the left of the entry candle. */
      let left=r.left+x-w-6, top=r.top+y-h/2;
      left=Math.max(r.left+4,Math.min(r.right-w-4,left));
      top=Math.max(r.top+52,Math.min(r.bottom-h-8,top));
      el.style.position='fixed'; el.style.left=left+'px'; el.style.top=top+'px';
    };
  }
})();



/* === Script Block 29 === */

(function(){
  window.openNotificationFromAnyPage=function(e){
    if(e){e.preventDefault();e.stopPropagation();}
    try{ if(document.getElementById('payments-page')?.classList.contains('open')) closeOv('payments-page'); }catch(_e){}
    try{ openOv('notif-page'); }catch(_e2){}
    return false;
  };
  /* The shared top notification button must work even while Payments is open. */
  function patchNotifButton(){
    var b=document.querySelector('#main .topbar .notif-btn');
    if(b) b.setAttribute('onclick','return openNotificationFromAnyPage(event)');
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',patchNotifButton,{once:true}); else patchNotifButton();
  setTimeout(patchNotifButton,0); setTimeout(patchNotifButton,300);
})();



/* === Script Block 30 === */

(function(){
  var HEADER_SCROLL_DISTANCE=80;
  var raf=0;
  var bound=null;

  function els(){
    var p=document.getElementById('payments-page');
    var b=p&&p.querySelector('.ov-body');
    var main=document.getElementById('main');
    return {p:p,b:b,top:main&&main.querySelector(':scope > .topbar'),bonus:main&&main.querySelector(':scope > #bonus-bar')};
  }

  function paint(){
    var e=els();
    if(!e.p || !e.b || !e.p.classList.contains('open')) return;
    var y=Math.max(0,e.b.scrollTop||0);
    /* The scroll container owns the header space. The real topbar/bonus bar
       follows the exact same pixel offset, eliminating the dark empty block. */
    var shift=Math.min(HEADER_SCROLL_DISTANCE,y);
    document.body.classList.add('payments-v15-managed');
    document.body.classList.remove('payments-header-hidden');
    document.body.style.setProperty('--payments-v15-shift',(-shift)+'px');
  }

  function onScroll(){
    if(raf) return;
    raf=requestAnimationFrame(function(){raf=0;paint();});
  }

  function bind(){
    var e=els();
    if(!e.b) return;
    if(bound===e.b) return;
    bound=e.b;
    e.b.addEventListener('scroll',onScroll,{passive:true});
    paint();
  }

  function reset(){
    bound=null;
    document.body.classList.remove('payments-v15-managed','payments-header-hidden');
    document.body.style.removeProperty('--payments-v15-shift');
  }

  function later(){
    setTimeout(bind,0);setTimeout(bind,40);setTimeout(bind,120);setTimeout(bind,300);
  }

  var oldOpen=window.openOv;
  if(typeof oldOpen==='function' && !oldOpen.__paymentsV15){
    function open(){
      var r=oldOpen.apply(this,arguments);
      if(String(arguments[0])==='payments-page'){reset();later();}
      return r;
    }
    open.__paymentsV15=true;
    window.openOv=open;
  }

  var oldClose=window.closeOv;
  if(typeof oldClose==='function' && !oldClose.__paymentsV15){
    function close(){
      var args=arguments;
      var r=oldClose.apply(this,args);
      if(String(args[0])==='payments-page') reset();
      return r;
    }
    close.__paymentsV15=true;
    window.closeOv=close;
  }

  later();
})();



/* === Script Block 31 === */

(function(){
  /* Hard-lock the shared header/banner whenever Payments is open. */
  function lockPaymentsHeader(){
    try{
      var body=document.body;
      if(!body.classList.contains('payments-open')) return;
      var main=document.getElementById('main');
      if(!main) return;
      var top=main.querySelector(':scope > .topbar');
      var bonus=main.querySelector(':scope > #bonus-bar');
      if(top){
        top.style.setProperty('position','fixed','important');
        top.style.setProperty('top','0px','important');
        top.style.setProperty('transform','none','important');
      }
      if(bonus){
        bonus.style.setProperty('position','fixed','important');
        bonus.style.setProperty('top','48px','important');
        bonus.style.setProperty('transform','none','important');
      }
      var p=document.getElementById('payments-page');
      var b=p&&p.querySelector('.ov-body');
      if(b){
        b.style.setProperty('top','80px','important');
        b.style.setProperty('bottom','52px','important');
      }
      body.classList.remove('payments-header-hidden');
      body.style.setProperty('--payments-v13-shift','0px');
      body.style.setProperty('--payments-v15-shift','0px');
      body.style.setProperty('--payments-header-offset','0px');
      body.style.setProperty('--payments-ref-shift','0px');
      body.style.setProperty('--payments-v12-shift','0px');
    }catch(e){}
  }
  var oldOpen=window.openOv;
  if(typeof oldOpen==='function' && !oldOpen.__paymentsV33Lock){
    function openWrapped(){
      var r=oldOpen.apply(this,arguments);
      if(String(arguments[0])==='payments-page'){
        lockPaymentsHeader();
        setTimeout(lockPaymentsHeader,0);
        setTimeout(lockPaymentsHeader,50);
        setTimeout(lockPaymentsHeader,150);
      }
      return r;
    }
    openWrapped.__paymentsV33Lock=true;
    window.openOv=openWrapped;
  }
  var oldClose=window.closeOv;
  if(typeof oldClose==='function' && !oldClose.__paymentsV33Lock){
    function closeWrapped(){
      var r=oldClose.apply(this,arguments);
      if(String(arguments[0])==='payments-page'){
        try{ document.body.classList.remove('payments-header-hidden'); }catch(e){}
      }
      return r;
    }
    closeWrapped.__paymentsV33Lock=true;
    window.closeOv=closeWrapped;
  }
  document.addEventListener('scroll',function(){
    if(document.body.classList.contains('payments-open')) lockPaymentsHeader();
  },true);
  window.addEventListener('resize',lockPaymentsHeader);
  setInterval(lockPaymentsHeader,500);
})();



/* === Script Block 32 === */

(function(){
  function normalizePaymentsView(){
    try{
      if(!document.body.classList.contains('payments-open')) return;
      var pages=document.querySelectorAll('.ov.open');
      var pay=document.getElementById('payments-page');
      if(!pay || !pay.classList.contains('open')) return;
      /* If any stale overlay survives a refresh, Payments is the sole open page. */
      pages.forEach(function(p){ if(p!==pay) p.classList.remove('open','help-closing'); });
      document.body.classList.remove('payments-header-hidden');
      var top=document.querySelector('#main > .topbar');
      var bonus=document.querySelector('#main > #bonus-bar');
      if(top){top.style.setProperty('position','fixed','important');top.style.setProperty('transform','none','important');top.style.setProperty('top','0px','important');}
      if(bonus){bonus.style.setProperty('position','fixed','important');bonus.style.setProperty('transform','none','important');bonus.style.setProperty('top','48px','important');}
    }catch(e){}
  }
  window.addEventListener('pageshow',function(){setTimeout(normalizePaymentsView,0);setTimeout(normalizePaymentsView,80);});
  window.addEventListener('resize',normalizePaymentsView);
  setInterval(normalizePaymentsView,700);
})();



/* === Script Block 33 === */

(function(){
  function init(){
    const inp=document.getElementById('invest-inp');
    const wrap=inp&&inp.closest('.invest-amount-inline');
    const unit=document.getElementById('invest-unit');
    if(!inp||!wrap||!unit) return;
    function sync(){
      const value=String(inp.value==null?'':inp.value).replace(/[^0-9]/g,'')||'1';
      /* amt-inp is intentionally left to the file's original/default font. */
      const digits=Math.max(1,value.length);
      inp.style.setProperty('width',(digits+0.08)+'ch','important');
      inp.style.setProperty('min-width',(digits+0.08)+'ch','important');
      unit.style.setProperty('margin-left','3px','important');
      wrap.style.setProperty('left','42px','important');
      wrap.style.setProperty('top','50%','important');
      wrap.style.setProperty('transform','translateY(-50%)','important');
    }
    window.syncInvestmentAmountStableV87=sync;
    window.syncInvestmentAmountNoJumpV88=sync;
    ['input','change','keyup','blur'].forEach(function(ev){inp.addEventListener(ev,sync);});
    window.addEventListener('resize',sync);
    sync();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();



/* === Script Block 34 === */

(function(){
  function syncBalanceChevron(){
    var arr=document.getElementById('top-arr');
    if(!arr) return;
    arr.textContent='';
    arr.classList.toggle('is-open', !!(window.S && S.accSwOpen));
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',syncBalanceChevron);
  else syncBalanceChevron();
})();



/* === Script Block 35 === */

(function(){
  function closeBalanceSwitcherOutside(e){
    try{
      var panel=document.getElementById('acc-sw');
      var badge=document.querySelector('#main > .topbar .acc-badge');
      if(!panel || !S || !S.accSwOpen) return;
      if(panel.contains(e.target) || (badge && badge.contains(e.target))) return;
      S.accSwOpen=false;
      panel.style.display='none';
      document.body.classList.remove('account-switcher-open');
      var bg=document.getElementById('pop-bg');
      if(bg) bg.classList.remove('on');
      var arr=document.getElementById('top-arr');
      if(arr){arr.classList.remove('is-open');arr.setAttribute('aria-expanded','false');arr.textContent='';}
    }catch(err){}
  }
  // Use one pointer event for outside-close. Having both touchstart and click
  // can make mobile browsers close on touch and immediately reopen on click.
  document.addEventListener('pointerdown',closeBalanceSwitcherOutside,true);
})();



/* === Script Block 36 === */

(function(){
  function syncLeaderboardListViewport(){
    var page=document.getElementById('top-page');
    if(!page) return;
    var body=page.querySelector('.lb-body');
    var how=page.querySelector('.lb-how');
    var list=page.querySelector('#top-list');
    if(!body||!how||!list) return;

    /* Measure the original-flow position of the list. This keeps the main
       account box and the help text exactly where the existing layout puts
       them, regardless of device/font scaling. */
    var bodyRect=body.getBoundingClientRect();
    /* Use normal-flow offsets, not getBoundingClientRect(), because the two
       marked boxes are intentionally shifted visually with top:-14px. */
    if(window.getComputedStyle && getComputedStyle(body).display==='flex'){
      list.style.top='';
      list.style.height='';
      return;
    }
    var listTop=Math.max(0, (how.offsetTop + how.offsetHeight + 8));
    var listBottom=0;
    list.style.top=listTop+'px';
    list.style.height=Math.max(80, body.clientHeight-listTop)+'px';
  }
  function init(){
    syncLeaderboardListViewport();
    window.addEventListener('resize',syncLeaderboardListViewport,{passive:true});
    if(window.ResizeObserver){
      var page=document.getElementById('top-page');
      var body=page&&page.querySelector('.lb-body');
      var how=page&&page.querySelector('.lb-how');
      if(body){ new ResizeObserver(syncLeaderboardListViewport).observe(body); }
      if(how){ new ResizeObserver(syncLeaderboardListViewport).observe(how); }
    }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init);
  else init();
})();



/* === Script Block 37 === */

(function(){
  var page=null;
  var observer=null;
  var lastOpen=false;
  var originalParent=null;
  var originalNext=null;

  function getPage(){
    return page || (page=document.getElementById('account-page'));
  }

  function getBonus(){
    return document.getElementById('bonus-bar');
  }

  function attachBonusToAccount(){
    var p=getPage(), b=getBonus();
    if(!p || !b) return;
    if(!originalParent){
      originalParent=b.parentNode;
      originalNext=b.nextSibling;
    }
    if(b.parentNode!==p){
      p.insertBefore(b,p.firstChild);
    }
  }

  function restoreBonus(){
    var b=getBonus();
    if(!b || !originalParent) return;
    if(b.parentNode!==originalParent){
      if(originalNext && originalNext.parentNode===originalParent) originalParent.insertBefore(b,originalNext);
      else originalParent.appendChild(b);
    }
  }

  function paint(){
    var p=getPage();
    if(!p || !p.classList.contains('open')) return;
    document.body.classList.add('account-scroll-reference');
    attachBonusToAccount();
    /* No transform is applied to the banner. It is now a real child of the
       same scrolling surface, so the browser moves it with the background. */
  }

  function reset(){
    var body=document.body;
    body.classList.remove('account-scroll-reference');
    body.style.removeProperty('--account-header-shift');
    body.style.removeProperty('--account-shared-header-shift');
    body.style.removeProperty('--account-bonus-shift');
    restoreBonus();
  }

  function sync(){
    var p=getPage();
    if(!p) return;
    var open=p.classList.contains('open');
    if(open!==lastOpen){
      lastOpen=open;
      if(open){
        document.body.classList.add('account-scroll-reference');
        attachBonusToAccount();
        setTimeout(paint,0);
        setTimeout(paint,60);
      }else{
        reset();
      }
    }else if(open){
      paint();
    }
  }

  function init(){
    page=getPage();
    if(!page) return;
    page.addEventListener('scroll',paint,{passive:true});
    observer=new MutationObserver(sync);
    observer.observe(page,{attributes:true,attributeFilter:['class']});
    sync();
    window.addEventListener('resize',function(){
      if(page && page.classList.contains('open')) paint();
    },{passive:true});
    window.addEventListener('pageshow',function(){
      if(page && page.classList.contains('open')){lastOpen=false;sync();}
    });
  }

  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',init,{once:true});
  }else{
    init();
  }
})();



/* === Script Block 38 === */

(function(){
  'use strict';
  var gate=document.getElementById('online-connection-gate');
  var title=document.getElementById('ocg-title');
  var sub=document.getElementById('ocg-sub');
  var retry=document.getElementById('ocg-retry');
  if(!gate||!title||!sub)return;

  var timer=null, checkTimer=null, checking=false, failures=0, requestId=0;
  var checkTimeout=4500;
  function showGate(){
    gate.classList.add('is-visible');
    gate.setAttribute('aria-hidden','false');
  }
  function hideGate(){
    gate.classList.remove('is-visible','ocg-no-connection');
    gate.setAttribute('aria-hidden','true');
    if(timer){clearTimeout(timer);timer=null;}
  }
  function setTrying(){
    gate.classList.remove('ocg-no-connection');
    title.textContent='Trying to reconnect...';
    sub.textContent='Checking your connection...';
  }
  function setOffline(){
    showGate();
    gate.classList.add('ocg-no-connection');
    title.textContent='Trying to reconnect...';
    sub.textContent='Checking your connection...';
  }
  function probe(showImmediately){
    if(checking)return;
    checking=true;
    var thisRequest=++requestId;
    var controller=('AbortController' in window)?new AbortController():null;
    var timeout=setTimeout(function(){if(controller)controller.abort();},checkTimeout);
    var url=(window.location.origin && window.location.origin !== 'null') ? (window.location.origin+'/manifest.json?cb='+Date.now()) : 'https://www.gstatic.com/generate_204?cb='+Date.now();
    fetch(url,{method:'GET',mode:'no-cors',cache:'no-store',signal:controller?controller.signal:undefined})
      .then(function(){
        clearTimeout(timeout);
        if(thisRequest!==requestId)return;
        checking=false;failures=0;hideGate();
      })
      .catch(function(){
        clearTimeout(timeout);
        if(thisRequest!==requestId)return;
        checking=false;failures++;
        /* Only display the full-screen page when the browser reports offline,
           or repeated real connectivity checks fail. Never show it briefly
           just because an online startup check is running. */
        if(navigator.onLine===false || showImmediately || failures>=2){
          setOffline();
        } else {
          hideGate();
        }
        if(timer)clearTimeout(timer);
        timer=setTimeout(function(){probe(true);},2500);
      });
  }
  window.addEventListener('offline',function(){
    failures=0;
    if(timer){clearTimeout(timer);timer=null;}
    setOffline();
    if(!checking)probe(true);
  },{passive:true});
  window.addEventListener('online',function(){
    failures=0;
    if(timer){clearTimeout(timer);timer=null;}
    probe(false);
  },{passive:true});
  if(retry)retry.addEventListener('click',function(){
    failures=0;
    if(timer){clearTimeout(timer);timer=null;}
    setOffline();
    probe(true);
  });
  /* Initial check is silent while online; only confirmed loss of connection
     can reveal the reconnect page. */
  if(navigator.onLine===false){setOffline();probe(true);}
  else probe(false);
})();



/* === Script Block 39 === */

(function(){
  var selectedId=null;
  function modalOpen(){var h=document.getElementById('leaderboard-user-analysis-modal');return !!(h&&h.style.display!=='none'&&h.innerHTML);}
  function apply(){if(!modalOpen()||selectedId===null)return;var rows=document.querySelectorAll('#top-list .trader-row');rows.forEach(function(r){if(String(r.getAttribute('data-lb-id'))===String(selectedId))r.classList.add('lb-selected-user');else r.classList.remove('lb-selected-user');});}
  document.addEventListener('click',function(e){var r=e.target&&e.target.closest?e.target.closest('#top-list .trader-row'):null;if(r){selectedId=r.getAttribute('data-lb-id');setTimeout(apply,0);setTimeout(apply,1100);}});
  var mo=new MutationObserver(function(){if(modalOpen())apply();});
  function start(){var list=document.getElementById('top-list');if(list)mo.observe(list,{childList:true,subtree:true});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
  var oldClose=window.closeLeaderboardAnalysis;window.closeLeaderboardAnalysis=function(){if(typeof oldClose==='function')oldClose();selectedId=null;document.querySelectorAll('#top-list .trader-row.lb-selected-user').forEach(function(r){r.classList.remove('lb-selected-user');});};
})();

