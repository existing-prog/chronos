/** Share a link: the system sheet on a phone, the clipboard elsewhere. The button says what happened. */
export async function shareLink(button, url, title, say) {
  const label = button.dataset.label || (button.dataset.label = button.textContent);
  if (matchMedia('(pointer: coarse)').matches && navigator.share) {
    try { await navigator.share({ title, url }); } catch (err) {}
    return;
  }
  let msg = 'Lien copié';
  try { await navigator.clipboard.writeText(url); } catch (err) { msg = 'Copie impossible ici'; }
  button.textContent = msg; if (say) say.textContent = msg;
  clearTimeout(button._t); button._t = setTimeout(() => { button.textContent = label; if (say) say.textContent = ''; }, 2000);
}
