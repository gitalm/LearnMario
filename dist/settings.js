(() => {
  const button=document.getElementById('settings-toggle');
  const panel=document.getElementById('settings-panel');
  if(!button||!panel)return;
  button.addEventListener('click',()=>{
    const open=panel.hidden;
    panel.hidden=!open;
    button.setAttribute('aria-expanded',String(open));
    button.setAttribute('aria-label',open?'Einstellungen schließen':'Einstellungen öffnen');
  });
})();