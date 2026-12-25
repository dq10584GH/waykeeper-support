'use strict';
(() => {
  // Use a constant public URL, never the current query, fragment or inventory.
  const url = 'https://dq10584gh.github.io/waykeeper-support/kit-check/';
  const button = document.getElementById('copy-link');
  const state = document.getElementById('link-state');
  const fallback = document.getElementById('link-fallback');
  button.hidden = false;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(url);
      fallback.hidden = true;
      state.textContent = 'Calculator link copied without your entries.';
    } catch {
      fallback.value = url;
      fallback.hidden = false;
      fallback.focus();
      fallback.select();
      state.textContent = 'Copy this link. Your entries stay here.';
    }
  });
})();
