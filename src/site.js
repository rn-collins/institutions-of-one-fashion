const navToggle=document.querySelector('.nav-toggle');
const primaryNav=document.querySelector('#primary-navigation');
const navHeader=navToggle?.closest('header');
const mobileNavigation=window.matchMedia('(max-width: 800px)');
const navigationOpen=()=>mobileNavigation.matches&&navToggle?.getAttribute('aria-expanded')==='true';
let mostRecentFocusWasInNavigation=false;
const closeNavigation=()=>{
  navToggle?.setAttribute('aria-expanded','false');
  primaryNav?.classList.remove('open');
};
navToggle?.addEventListener('click',()=>{
  if(!mobileNavigation.matches)return;
  const expanded=navigationOpen();
  navToggle.setAttribute('aria-expanded',String(!expanded));
  primaryNav?.classList.toggle('open',!expanded);
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&navigationOpen()){
    closeNavigation();
    navToggle?.focus({preventScroll:true});
  }
});
document.addEventListener('focusin',event=>{
  mostRecentFocusWasInNavigation=!!primaryNav?.contains(event.target);
  if(navigationOpen()&&!navHeader?.contains(event.target))closeNavigation();
});
document.addEventListener('pointerdown',event=>{
  if(!navigationOpen()||navHeader?.contains(event.target))return;
  const focusWouldBeHidden=primaryNav?.contains(document.activeElement);
  closeNavigation();
  if(focusWouldBeHidden)navToggle?.focus({preventScroll:true});
});
mobileNavigation.addEventListener('change',()=>{
  const active=document.activeElement;
  const focusWouldBeHidden=mobileNavigation.matches&&
    (primaryNav?.contains(active)||(active===document.body&&mostRecentFocusWasInNavigation));
  closeNavigation();
  if(focusWouldBeHidden)navToggle?.focus({preventScroll:true});
});
for(const link of document.querySelectorAll('#primary-navigation a')){
  const target=new URL(link.href,location.href).pathname.replace(/\/$/,'')||'/';
  const current=location.pathname.replace(/\/$/,'')||'/';
  if(target===current)link.setAttribute('aria-current','page');
}

const search=document.querySelector('[data-search]');
if(search){
  const rights=document.querySelector('[data-rights]');
  const run=()=>{
    const query=search.value.trim().toLowerCase();
    const facet=rights?.value||'all';
    let count=0;
    document.querySelectorAll('[data-text]').forEach(item=>{
      const show=item.dataset.text.includes(query)&&(facet==='all'||item.dataset.right===facet);
      item.hidden=!show;
      if(show)count++;
    });
    const unit=rights?'record':'dossier';
    const empty=rights?'No matches. Reset filters or broaden the search.':'No dossiers match. Clear or change your search.';
    document.querySelector('[data-count]').textContent=count?`${count} ${unit}${count===1?'':'s'}`:empty;
  };
  search.addEventListener('input',run);
  rights?.addEventListener('change',run);
  document.querySelector('[data-reset]')?.addEventListener('click',()=>{
    search.value='';
    if(rights)rights.value='all';
    run();
  });
}

// A catalog filter only changes what is visible. It never reads an answer,
// resets a worksheet, persists a query or updates the public release set.
const catalogText=value=>String(value??'').normalize('NFKD')
  .toLowerCase().replace(/\p{M}/gu,'').replace(/[’']/g,'')
  .replace(/[^\p{L}\p{N}]+/gu,' ').trim();
for(const catalog of document.querySelectorAll('[data-catalog]')){
  const controls=catalog.querySelector('[data-catalog-controls]');
  const query=controls?.querySelector('[data-catalog-query]');
  const room=controls?.querySelector('[data-catalog-room]');
  const status=controls?.querySelector('[data-catalog-count]');
  if(!query||!room||!status)continue;
  const entries=[...catalog.querySelectorAll('[data-catalog-entry]')]
    .map(entry=>({entry,text:catalogText(entry.dataset.text)}));
  const groups=[...catalog.querySelectorAll('[data-catalog-group]')];
  const noun=catalog.dataset.catalog;
  const update=()=>{
    const terms=catalogText(query.value).split(' ').filter(Boolean);
    let count=0;
    for(const {entry,text} of entries){
      const match=(room.value==='all'||room.value===entry.dataset.domain)&&
        terms.every(term=>text.includes(term));
      entry.hidden=!match;
      if(match)count++;
    }
    for(const group of groups)group.hidden=!group.querySelector('[data-catalog-entry]:not([hidden])');
    status.textContent=count?`${count} of ${entries.length} ${noun}s`:`No ${noun}s match. Try another search or clear filters.`;
  };
  const clear=()=>{
    query.value='';
    room.value='all';
    update();
  };
  const revealLinkedWorksheet=()=>{
    const entry=entries.find(({entry})=>entry.id&&location.hash===`#${entry.id}`)?.entry;
    if(entry?.hidden){
      clear();
      entry.scrollIntoView({block:'start'});
    }
  };
  query.addEventListener('input',update);
  room.addEventListener('change',update);
  controls.querySelector('[data-catalog-reset]')?.addEventListener('click',()=>{
    clear();
    query.focus();
  });
  window.addEventListener('hashchange',revealLinkedWorksheet);
  update();
  controls.hidden=false;
  revealLinkedWorksheet();
}

const {snapshot,toCSV,toMarkdown}=globalThis.I1ToolCore;
for(const form of document.querySelectorAll('[data-tool]')){
  const key=`i1:${form.dataset.tool}:v${form.dataset.storageVersion||form.dataset.version}`;
  const restore=()=>{
    try{
      const data=JSON.parse(localStorage.getItem(key)||'{}');
      for(const element of form.elements){
        if(!element.name||!Object.hasOwn(data,element.name))continue;
        if(element.type==='checkbox')element.checked=data[element.name]===true;
        else if(element.tagName!=='SELECT'||[...element.options].some(option=>option.value===data[element.name]))element.value=data[element.name]??'';
      }
    }catch{}
  };
  const state=()=>Object.fromEntries([...form.elements].filter(element=>element.name).map(element=>[element.name,element.type==='checkbox'?element.checked:element.value]));
  form.addEventListener('input',()=>{
    try{
      localStorage.setItem(key,JSON.stringify(state()));
    }catch{
      form.querySelector('[data-storage][role="status"]').textContent='Browser storage unavailable; downloads still work.';
    }
  });
  form.querySelector('[data-clear-tool]')?.addEventListener('click',()=>{
    if(!window.confirm('Clear saved entries for this worksheet in this browser? Downloaded files will not change.'))return;
    const status=form.querySelector('[data-storage][role="status"]');
    try{
      localStorage.removeItem(key);
      form.reset();
      status.textContent='Saved entries cleared for this worksheet. Downloads are unchanged.';
    }catch{
      status.textContent='Saved entries could not be cleared in this browser.';
    }
  });
  for(const button of form.querySelectorAll('[data-download]')){
    button.addEventListener('click',()=>{
      const now=new Date().toISOString();
      const labels=Object.fromEntries([...form.elements].filter(element=>element.name&&element.dataset.stateLabel).map(element=>[`${element.name}_label`,element.dataset.stateLabel]));
      const meta=snapshot(form.dataset.tool,form.dataset.version,{...state(),...labels},now);
      const csv=button.dataset.download==='csv';
      const body=csv?toCSV(meta):toMarkdown(form.querySelector('h2').textContent,meta);
      const type=csv?'text/csv':'text/markdown';
      const extension=csv?'.csv':'.md';
      const anchor=document.createElement('a');
      const url=URL.createObjectURL(new Blob([body],{type}));
      anchor.href=url;
      anchor.download=`${form.dataset.tool}-${now.slice(0,10)}${extension}`;
      anchor.click();
      const status=form.querySelector('[data-storage][role="status"]');
      if(status)status.textContent=`${csv?'CSV':'Markdown'} download requested.`;
      setTimeout(()=>URL.revokeObjectURL(url),0);
    });
  }
  restore();
}

for(const editor of document.querySelectorAll('[data-companion-post]')){
  const textarea=editor.querySelector('[data-companion-text]');
  const status=editor.querySelector('[role="status"]');
  const storageKey=`i1:companion:${editor.dataset.companionPost}`;
  try{
    const saved=localStorage.getItem(storageKey);
    if(saved!==null)textarea.value=saved;
  }catch{}
  textarea.addEventListener('input',()=>{
    try{
      localStorage.setItem(storageKey,textarea.value);
      status.textContent='Saved in this browser.';
    }catch{
      status.textContent='Browser saving is unavailable. Download your edit to keep it.';
    }
  });
  editor.querySelector('[data-copy-post]')?.addEventListener('click',async()=>{
    try{
      await navigator.clipboard.writeText(textarea.value);
      status.textContent='Copied.';
    }catch{
      textarea.select();
      status.textContent='Selected. Use your device copy command.';
    }
  });
  editor.querySelector('[data-download-post]')?.addEventListener('click',()=>{
    const url=URL.createObjectURL(new Blob([textarea.value],{type:'text/plain'}));
    const anchor=document.createElement('a');
    anchor.href=url;
    anchor.download=`${editor.dataset.companionPost.toLowerCase()}.txt`;
    anchor.click();
    setTimeout(()=>URL.revokeObjectURL(url),0);
    status.textContent='Downloaded.';
  });
}
