// Which language the site opens in, shared by the map page and the legal page:
// 1. ?lang=xx in the link (the French browse pages open a French map), for this visit only
// 2. the language the visitor picked in the selector, kept until they pick another
// 3. the main language of their browser or phone
// 4. English, when the site doesn't have that language
window.LWKLANG=(()=>{
 const ALL=['en','fr','de','lb','pt','es','it','ru','zh'],ok=l=>ALL.includes(l)?l:'';
 const get=(s,k)=>{try{return window[s].getItem(k)||''}catch(e){return''}},set=(s,k,v)=>{try{window[s].setItem(k,v)}catch(e){}};
 // Until 30 Dec 2026 the language sat in 'lwk4' even when nobody had picked it. English was the default there, so only another language counts as a pick.
 if(!get('localStorage','lwkLang')){let o='';try{o=ok(JSON.parse(get('localStorage','lwk4')||'{}').lang)}catch(e){}if(o&&o!=='en')set('localStorage','lwkLang',o)}
 const link=ok(new URLSearchParams(location.search).get('lang'));
 if(link)set('sessionStorage','lwkLang',link);
 const own=ok(String((navigator.languages&&navigator.languages[0])||navigator.language||'').toLowerCase().split(/[-_]/)[0]);
 return{now:link||ok(get('sessionStorage','lwkLang'))||ok(get('localStorage','lwkLang'))||own||'en',
  pick(l){set('localStorage','lwkLang',l);set('sessionStorage','lwkLang',l)}};
})();
