// A normal same-tab document navigation boots the verified Olam Katan runtime itself.
export function olamKatanHref(language) {
  const lang = ['en', 'es', 'he'].includes(language) ? language : 'es';
  return '/olam-katan/index.html?' + new URLSearchParams({from:'parsha',lang});
}
