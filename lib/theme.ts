/** Which home's look to show. The homes set it; inner pages (/buy, /compare, /sell) keep the last home's look. */
export const HOME_KEY = "autobahn-home";

/** Inlined at the top of the site layout so the right look is applied before the first paint. */
export const THEME_JS = `(function(){try{var m=location.pathname.match(/^\\/home-([123])/);if(m)sessionStorage.setItem('${HOME_KEY}','/home-'+m[1]+'/');var s=sessionStorage.getItem('${HOME_KEY}')||'/home-1/';document.documentElement.setAttribute('data-home',s.charAt(6));}catch(e){document.documentElement.setAttribute('data-home','1');}})();`;
