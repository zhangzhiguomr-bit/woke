'use strict';
(() => {
  const base = 'https://cxaigc.cn/business/assets/previews/';
  const worksURL = 'https://cxaigc.cn/company/works/';
  const catalogue = [
    {id:26, cat:'game', name:'魔礼青', type:'游戏 CG', director:'杨睿', pos:'50% 43%'},
    {id:10, cat:'film', name:'Lullaby of the Starborn', type:'海外短剧', metric:'播放超 2,000 万', proof:'该剧在集团官网收录的播放量超过 2,000 万。', pos:'50% 48%'},
    {id:244, cat:'promo', name:'青岛', type:'文旅宣传片',localOnly:true,pos:'50% 50%'},
    {id:80, cat:'promo', name:'泡芙广告片', type:'品牌广告',pos:'50% 55%'},
    {id:14, cat:'film', name:'The Duke’s Calamity Daughter', type:'海外短剧',metric:'播放超 1,400 万',proof:'该剧在集团官网收录的播放量超过 1,400 万。',pos:'50% 41%'},
    {id:76, cat:'game', name:'圣诞老人', type:'游戏 CG',pos:'50% 45%'},
    {id:77, cat:'promo', name:'口服液广告宣传片', type:'品牌广告',pos:'50% 50%'},
    {id:119, cat:'three', name:'古籍寻游记', type:'VR 互动纪录片', still:true,pos:'50% 39%'},
    {id:172, cat:'three', name:'王者荣耀', type:'游戏美术', still:true,pos:'50% 45%'},
    {id:138, cat:'three', name:'哪吒之魔童闹海', type:'动画电影', still:true,pos:'50% 52%'},
    {id:186, cat:'three', name:'凡人修仙传', type:'三维番剧', still:true,pos:'50% 48%'}
  ];
  const group = {id:'group',name:'畅想集团介绍片',type:'集团介绍',source:'https://cxaigc.cn/admin-center/wp-content/uploads/2026/11/25466620908dd2e556056e701d57f091.mp4'};
  const assets = window.INLINE_ASSETS || Object.create(null);
  const storedClips = new Set([244,"group"]);
  const resolve = path => assets[path] || path;
  const cover = id => resolve('assets/case-' + id + '.webp');
  const gallery = document.querySelector('#gallery'), viewer = document.querySelector('#viewer');
  const stage = document.querySelector('#mediaStage'), sourceLink = document.querySelector('#sourceLink');
  const tabs = Array.from(document.querySelectorAll('[data-filter]'));
  let returnTo, activeObjectURL;
  function playablePath(local){
    const path = resolve(local);
    if (!path.startsWith('data:video/')) return path;
    const bytes = atob(path.slice(path.indexOf(',')+1)), parts=[];
    for(let offset=0;offset<bytes.length;offset+=65536){
      const size=Math.min(bytes.length-offset,65536), part=new Uint8Array(size);
      for(let i=0;i<size;i++)part[i]=bytes.charCodeAt(offset+i);
      parts.push(part);
    }
    activeObjectURL=URL.createObjectURL(new Blob(parts,{type:'video/mp4'}));
    return activeObjectURL;
  }
  const mediaElement = tag => document.createElement(tag);
  function drawGallery(filter){
    const matches = filter === 'pick' ? catalogue.slice(0,3) : catalogue.filter(work => work.cat === filter);
    gallery.dataset.layout = filter;
    gallery.dataset.count = String(matches.length);
    const fragment = document.createDocumentFragment();
    for(const work of matches){
      const card = mediaElement('button');
      card.type = 'button'; card.className = 'workcard'; card.setAttribute('aria-haspopup','dialog');
      card.setAttribute('aria-label',(work.still ? '查看项目海报，' : '播放作品节选，') + work.name);
      const frame = mediaElement('div');frame.className='cover';
      const img=mediaElement('img');img.src=cover(work.id);img.alt='';img.loading='lazy';img.style.objectPosition=work.pos;frame.append(img);
      const icon=mediaElement('span');icon.className='mediaIcon';icon.setAttribute('aria-hidden','true');
      const mark=mediaElement('i');
      mark.className = work.still ? 'pictureicon' : 'playtriangle';if(work.still) mark.textContent='+';
      icon.append(mark);frame.append(icon);
      const meta=mediaElement('span');meta.className='cardmeta';meta.textContent=work.metric ? work.type+" · "+work.metric : work.type;
      const title=mediaElement('h3');title.textContent=work.name;
      card.append(frame,meta,title);card.addEventListener('click',()=>openMedia(work,card));fragment.append(card);
    }
    gallery.replaceChildren(fragment);
    tabs.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.filter === filter)));
    document.querySelector('#feedStatus').textContent='已显示 '+ matches.length +' 个项目';
  }
  function openMedia(work,trigger){
    returnTo=trigger;stage.replaceChildren();
    document.querySelector('#mediaMeta').textContent=work.still ? work.type+' · 三维事业部案例' : work.type;
    document.querySelector('#mediaTitle').textContent=work.name;
    const note = document.querySelector('#mediaNote');
    const remote=work.source || base+work.id+'.mp4';
    sourceLink.href=(work.still || work.localOnly) ? worksURL : remote;
    sourceLink.textContent=(work.still || work.localOnly) ? '查看官网作品库' : '打开官方片源';
    if(work.still){
      const still=mediaElement('img');still.src=cover(work.id);still.alt=work.name+'官方项目海报';
      stage.append(still);note.textContent='项目海报';
    }else{
      const v=mediaElement('video');v.controls=true;v.playsInline=true;v.preload='metadata';
      v.setAttribute('aria-label',work.name);if(work.id!=='group') v.poster=cover(work.id);
      const local='assets/clips/'+work.id+'.mp4';
      v.src=storedClips.has(work.id) ? playablePath(local) : remote;
      let usedFallback=work.localOnly || !storedClips.has(work.id);
      v.addEventListener('error',()=>{
        if(!v.isConnected)return;
        if(!usedFallback){usedFallback=true;v.src=remote;v.load();return;}
        const p=mediaElement('p');p.className='mediaFail';p.textContent=work.localOnly ? '影片暂时无法播放，可在官网作品库查看项目。' : '影片暂时无法播放，可打开下方官方片源。';stage.replaceChildren(p);
      });
      note.textContent=work.proof || (work.director ? '导演 · '+work.director : work.id==='group' ? '集团介绍片 · 完整版' : work.localOnly ? '文旅项目 · 完整版' : '官方作品节选');
      stage.append(v);
    }
    if(!viewer.open)viewer.showModal();
    document.body.classList.add('lock');document.querySelector('#dismiss').focus();
    const movie=stage.querySelector('video');if(movie){const promise=movie.play();if(promise)promise.catch(()=>{});}
  }
  viewer.addEventListener('click',event=>{if(event.target!==viewer)return;const r=viewer.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)viewer.close();});
  viewer.addEventListener('close',()=>{const v=stage.querySelector('video');if(v){v.pause();stage.replaceChildren();v.removeAttribute('src');v.load();}else{stage.replaceChildren();}if(activeObjectURL){URL.revokeObjectURL(activeObjectURL);activeObjectURL=null;}document.body.classList.remove('lock');if(returnTo?.isConnected)returnTo.focus({preventScroll:true});});
  document.querySelector('#dismiss').addEventListener('click',()=>viewer.close());
  const groupButton=document.querySelector('#groupFilm');groupButton.addEventListener('click',event=>{event.preventDefault();openMedia(group,groupButton);});
  tabs.forEach(button=>button.addEventListener('click',()=>drawGallery(button.dataset.filter)));
  drawGallery('pick');
  const details=Array.from(document.querySelectorAll('#accordion details'));
  details.forEach(item=>{
    item.addEventListener('toggle',()=>{
      if(!item.open)return;
      for(const other of details){if(other!==item)other.open=false;}
      const img=document.querySelector('#serviceImage');img.src=resolve(item.dataset.img);img.alt=item.dataset.alt;
      img.parentElement.classList.toggle('portrait',item.dataset.portrait==='1');
      document.querySelector('#serviceCaption').textContent=item.dataset.caption;
    });
  });
  const copy=document.querySelector('#copyWeChat');let resetTimer;
  copy.addEventListener('click',async()=>{
    const id=document.querySelector('#wechat');let copied=false;
    try{await navigator.clipboard.writeText(id.textContent);copied=true;}catch{
      const selection=window.getSelection(),range=document.createRange();range.selectNodeContents(id);selection.removeAllRanges();selection.addRange(range);
      try{copied=document.execCommand('copy');}catch{}
      if(copied)selection.removeAllRanges();
    }
    copy.textContent=copied ? '已复制' : '已选中';clearTimeout(resetTimer);resetTimer=setTimeout(()=>{copy.textContent='复制';},2200);
  });
})();
