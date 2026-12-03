/* Free GA4 integration. The real measurement ID is added after account creation. */
(() => {
  const script = document.currentScript;
  const id = script?.dataset.measurementId;
  const ownerKey = 'tw-analytics-owner';
  const consentKey = 'tw-analytics-consent';
  const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const write = (key,value) => { try { localStorage.setItem(key,value); } catch {} };
  const params = new URLSearchParams(location.search);
  if (params.get('analytics') === 'exclude') write(ownerKey,'true');
  const owner = read(ownerKey) === 'true';
  const excluded = owner || navigator.globalPrivacyControl === true;
  window.portfolioAnalytics = {
    excluded,
    excludeThisBrowser() { write(ownerKey,'true'); location.reload(); },
    allowAnalytics() { write(consentKey,'granted'); location.reload(); },
    declineAnalytics() { write(consentKey,'denied'); location.reload(); }
  };
  if (!id || !/^G-[A-Z0-9]+$/.test(id)) return;
  window['ga-disable-' + id] = excluded || read(consentKey) !== 'granted';
  if (excluded || !['tommyweng7.github.io'].includes(location.hostname)) return;
  const start = () => {
    window.dataLayer = window.dataLayer || [];
    const gtag = window.gtag = function() { window.dataLayer.push(arguments); };
    window['ga-disable-' + id] = false;
    gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});
    gtag('js',new Date());
    // Only public page paths: never send query strings, hashes, or form contents.
    let referrer='';
    try { referrer = document.referrer ? new URL(document.referrer).origin : ''; } catch {}
    gtag('config',id,{allow_google_signals:false,allow_ad_personalization_signals:false,page_location:location.origin+location.pathname,page_referrer:referrer});
    const tag=document.createElement('script');tag.async=true;tag.src='https://www.googletagmanager.com/gtag/js?id='+id;document.head.append(tag);
  };
  if (read(consentKey) === 'granted') { start(); return; }
  if (read(consentKey) === 'denied') return;
  const notice=document.createElement('aside');notice.className='analytics-notice';notice.setAttribute('aria-label','Optional visitor analytics');
  const copy=document.createElement('p');copy.textContent='Allow usage analytics to help improve this portfolio? ';
  const details=document.createElement('a');details.href='/privacy/';details.textContent='Privacy & settings';copy.append(details);
  const accept=document.createElement('button');accept.type='button';accept.textContent='Allow';
  const decline=document.createElement('button');decline.type='button';decline.textContent='No thanks';
  accept.onclick=()=>{write(consentKey,'granted');notice.remove();start();};
  decline.onclick=()=>{write(consentKey,'denied');notice.remove();};
  notice.append(copy,accept,decline);document.body.append(notice);
})();
