const paths={
heart:'M12 21S2 15 2 8.6C2 2.9 9 1.4 12 6c3-4.6 10-3.1 10 2.6C22 15 12 21 12 21Z',
mail:'M4 4.5h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2ZM3 6l8 6a1.8 1.8 0 0 0 2 0l8-6',
muted:'M3 9h4l5-4v14l-5-4H3zM17 10l5 5m0-5-5 5',
on:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q7 7 0 14',
x:'M6 6l12 12M18 6 6 18',
star:'M12 1Q13 11 23 12Q13 13 12 23Q11 13 1 12Q11 11 12 1Z',
shuffle:'M20 10a8 8 0 0 0-14-3l-2 3M4 5v5h5M4 14a8 8 0 0 0 14 3l2-3m0 5v-5h-5'
};
const shine='<path d="M0 -8 Q1 -1 6 0Q1 1 0 8Q-1 1 -6 0Q-1 -1 0 -8Z" fill="#ffe4a0"/>';
let num=0;
function icon(type){
if(paths[type])return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="'+(type=='star'?'currentColor':'none')+'" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75"><path d="'+paths[type]+'"/></svg>';
let id='a'+num++,body="";
if(type=='love')body=`<defs><linearGradient id="${id}" x2=".4" y2="1"><stop stop-color="#ffd8bd"/><stop offset=".45" stop-color="#ff8989"/><stop offset="1" stop-color="#dc505c"/></linearGradient></defs>
<g transform="rotate(-11 46 48)"><path d="M47 80C38 73 9 54 10 33C10 11 35 7 47 26C58 8 84 13 83 35Q82 56 47 80Z" fill="url(#${id})" stroke="#ffc2ae" stroke-width="2"/>
<path d="M19 32Q21 23 29 23" fill="none" stroke="#fff5d7" stroke-width="5" stroke-linecap="round"/>
<g transform="rotate(-24 49 48)"><rect x="27" y="40" width="44" height="16" rx="7" fill="#ffda97" stroke="#fff2cc" stroke-width="1.6"/><rect x="42" y="42" width="14" height="12" rx="2" fill="#f6ad68"/><path d="M32 46h2m1 4h2m23-4h2m1 4h2" stroke="#d88551" stroke-width="2"/></g></g>
<g transform="translate(75 14)">${shine}</g><g transform="translate(15 70)scale(.7)">${shine}</g>`;
if(type=='bottle')body=`<defs><linearGradient id="${id}" x2=".8" y2="1"><stop stop-color="#efffff"/><stop offset=".4" stop-color="#a0dbff"/><stop offset="1" stop-color="#488cc4"/></linearGradient></defs>
<g transform="rotate(23 48 48)"><path d="M39 7h19l-2 15H41Z" fill="#d98c55" stroke="#ffc984" stroke-width="2"/><path d="M39 20v14Q22 38 22 56v17q0 10 12 10h29q11 0 11-11V54Q74 39 57 34V20Z" fill="url(#${id})" stroke="#e5f7ff" stroke-width="2.2"/><rect x="35" y="17" height="7" width="26" rx="3" fill="#94d7ee" stroke="#f0fbff" stroke-width="2"/><path d="M25 61q12-9 26-2t20-4v18q0 7-9 7H34q-9 0-9-7Z" fill="#5793d8"/><g transform="rotate(-45 48 60)"><rect x="39" y="41" width="18" height="37" rx="4" fill="#fff0c5" stroke="#f8c795" stroke-width="2"/><path d="M39 57h18v5H39Z" fill="#ee826b"/></g><path d="M27 55Q28 45 36 42" fill="none" stroke="white" stroke-width="4" stroke-linecap="round"/><path d="m37 28 21 2" stroke="#ffc66e" stroke-width="4"/></g>
<g transform="translate(20 24)">${shine}</g><g transform="translate(77 67)scale(.7)">${shine}</g>`;
if(type=='bubbles')body=`<defs><radialGradient id="${id}" cx=".4" cy=".35" r=".7"><stop stop-color="#8eafff" stop-opacity=".25"/><stop offset=".62" stop-color="#a192fa" stop-opacity=".68"/><stop offset=".85" stop-color="#e0aeff"/><stop offset="1" stop-color="#84dfff"/></radialGradient></defs>`+[[39,53,30],[70,23,15],[75,72,10]].map(([x,y,r])=>`<g transform="translate(${x} ${y})scale(${r/30})"><circle r="29" fill="url(#${id})" stroke="#c0e6ff" stroke-width="2"/><path d="M-21-8q3-10 13-13" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="-21" cy="1" r="2.4" fill="white"/><path d="M3 23q10-1 15-8" stroke="#fff4cd" fill="none" stroke-width="3" stroke-linecap="round"/></g>`).join('')+`<g transform="translate(25 14)">${shine}</g><g transform="translate(80 49)scale(.8)">${shine}</g><g transform="translate(50 44)scale(.65)">${shine}</g>`;
return '<svg viewBox="0 0 94 94" aria-hidden="true">'+body+'</svg>'
}
document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i));
