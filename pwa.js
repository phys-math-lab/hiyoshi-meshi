let installPrompt = null;
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installPrompt = event;
});
async function installApp() {
  if (installPrompt) {
    const event=installPrompt;
    installPrompt=null;
    await event.prompt();
  } else {
    location.href='about.html#install';
  }
}
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(()=>{});
  });
}
