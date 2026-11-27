import cfg from './firebase-config.js';
const $=(s,c=document)=>c.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toast=m=>{if(window.cc_toast)window.cc_toast(m)};
const IC={
 up:'<path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/>',
 down:'<path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3zm7-13h2.67A2.31 2.31 0 0 1 22 4v7a2.31 2.31 0 0 1-2.33 2H17"/>',
 edit:'<path d="M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/>',
 trash:'<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6m5 0V4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v2"/>',
 star:'<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
 out:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>'};
const svg=(k,c='')=>`<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
const stars=n=>`<span class="stars" role="img" aria-label="${n} out of 5">${[1,2,3,4,5].map(i=>svg('star',i<=n?'on':'')).join('')}</span>`;
const starInput=(v,scope)=>`<div class="stars-in" role="radiogroup" aria-label="Rating" data-scope="${scope}">${[1,2,3,4,5].map(i=>`<button type="button" role="radio" aria-checked="${i===v}" aria-label="${i} star${i>1?'s':''}" data-act="star" data-v="${i}" class="${i<=v?'on':''}">${svg('star')}</button>`).join('')}</div>`;
const hue=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))%360;return h};
const avatar=u=>u.photo?`<span class="av"><img src="${esc(u.photo)}" alt="" referrerpolicy="no-referrer"></span>`:`<span class="av" style="background:hsl(${hue(u.uid||u.name)} 62% 42%)">${esc((u.name||'?').trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase())}</span>`;
const ago=t=>{const s=Math.max(1,Math.round((Date.now()-t)/1000)),m=[[60,'second'],[60,'minute'],[24,'hour'],[30,'day'],[12,'month'],[1e9,'year']];let v=s,i=0;for(;i<m.length-1&&v>=m[i][0];i++)v=Math.floor(v/m[i][0]);const u=m[i][1];return i===0&&v<30?'just now':`${v} ${u}${v>1?'s':''} ago`};
const ERR={'auth/invalid-credential':'Wrong email or password.','auth/wrong-password':'Wrong email or password.','auth/user-not-found':'Wrong email or password.','auth/email-already-in-use':'This email is already registered. Try signing in.','auth/weak-password':'Password must be at least 6 characters.','auth/invalid-email':'Please enter a valid email address.','auth/unauthorized-domain':'This website address is not yet authorized in Firebase.','auth/operation-not-allowed':'This sign-in method is not enabled in Firebase yet.','auth/too-many-requests':'Too many attempts. Please try again later.','permission-denied':'Not allowed. Please check the Firestore rules.'};
const msg=e=>ERR[e&&e.code]||(e&&e.message)||'Something went wrong. Please try again.';

/* ---------- backends ---------- */
async function makeCloud(c){
 const B='https://www.gstatic.com/firebasejs/10.12.2/';
 const [A,Au,Fs]=await Promise.all([import(B+'firebase-app.js'),import(B+'firebase-auth.js'),import(B+'firebase-firestore.js')]);
 const app=A.initializeApp(c),auth=Au.getAuth(app),db=Fs.getFirestore(app),col=Fs.collection(db,'reviews');
 const map=u=>u?{uid:u.uid,name:u.displayName||(u.email||'User').split('@')[0],photo:u.photoURL||'',email:u.email||''}:null;
 let ucb=()=>{};
 return{mode:'cloud',google:true,
  onUser(cb){ucb=cb;Au.onAuthStateChanged(auth,u=>cb(map(u)))},
  google(){return Au.signInWithPopup(auth,new Au.GoogleAuthProvider())},
  async signUp(name,email,pw){const r=await Au.createUserWithEmailAndPassword(auth,email,pw);await Au.updateProfile(r.user,{displayName:name});ucb(map(auth.currentUser))},
  signIn(email,pw){return Au.signInWithEmailAndPassword(auth,email,pw)},
  reset(email){return Au.sendPasswordResetEmail(auth,email)},
  out(){return Au.signOut(auth)},
  watch(cb,err){return Fs.onSnapshot(Fs.query(col,Fs.orderBy('createdAt','desc')),s=>cb(s.docs.map(d=>{const x=d.data();return{id:d.id,uid:x.uid,name:x.name,photo:x.photo||'',role:x.role||'',rating:x.rating||0,text:x.text||'',likes:x.likes||[],dislikes:x.dislikes||[],created:x.createdAt&&x.createdAt.toMillis?x.createdAt.toMillis():Date.now(),edited:!!x.editedAt}})),err)},
  add(u,r){return Fs.addDoc(col,{uid:u.uid,name:u.name,photo:u.photo||'',role:r.role,rating:r.rating,text:r.text,likes:[],dislikes:[],createdAt:Fs.serverTimestamp()})},
  edit(id,r){return Fs.updateDoc(Fs.doc(db,'reviews',id),{role:r.role,rating:r.rating,text:r.text,editedAt:Fs.serverTimestamp()})},
  del(id){return Fs.deleteDoc(Fs.doc(db,'reviews',id))},
  react(id,uid,type,it){const L=it.likes.includes(uid),D=it.dislikes.includes(uid),u={};
   if(type==='like'){u.likes=L?Fs.arrayRemove(uid):Fs.arrayUnion(uid);if(D)u.dislikes=Fs.arrayRemove(uid)}
   else{u.dislikes=D?Fs.arrayRemove(uid):Fs.arrayUnion(uid);if(L)u.likes=Fs.arrayRemove(uid)}
   return Fs.updateDoc(Fs.doc(db,'reviews',id),u)}}}
function makeLocal(){
 const rd=(k,f)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?f:v}catch(e){return f}};
 const wr=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
 let ucb=()=>{},wcb=()=>{};
 const hash=async s=>{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('cc:'+s));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')};
 const me=()=>{const id=rd('cc_session',null),u=rd('cc_users',[]).find(x=>x.uid===id);return u?{uid:u.uid,name:u.name,photo:'',email:u.email}:null};
 const items=()=>rd('cc_reviews',[]),push=()=>wcb(items()),rid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
 addEventListener('storage',()=>{ucb(me());push()});
 return{mode:'local',google:false,reset:null,
  onUser(cb){ucb=cb;cb(me())},
  async signUp(name,email,pw){email=email.toLowerCase();const us=rd('cc_users',[]);if(us.some(u=>u.email===email))throw{code:'auth/email-already-in-use'};const u={uid:rid('u'),name,email,h:await hash(pw)};us.push(u);wr('cc_users',us);wr('cc_session',u.uid);ucb(me())},
  async signIn(email,pw){email=email.toLowerCase();const u=rd('cc_users',[]).find(x=>x.email===email);if(!u||u.h!==await hash(pw))throw{code:'auth/invalid-credential'};wr('cc_session',u.uid);ucb(me())},
  async out(){wr('cc_session',null);ucb(null)},
  watch(cb){wcb=cb;cb(items());return()=>{}},
  async add(u,r){const a=items();a.push({id:rid('r'),uid:u.uid,name:u.name,photo:'',role:r.role,rating:r.rating,text:r.text,likes:[],dislikes:[],created:Date.now(),edited:false});wr('cc_reviews',a);push()},
  async edit(id,r){const a=items(),x=a.find(i=>i.id===id);if(x){Object.assign(x,r,{edited:true});wr('cc_reviews',a)}push()},
  async del(id){wr('cc_reviews',items().filter(i=>i.id!==id));push()},
  async react(id,uid,type){const a=items(),x=a.find(i=>i.id===id);if(!x)return;const L=x.likes.includes(uid),D=x.dislikes.includes(uid);x.likes=x.likes.filter(v=>v!==uid);x.dislikes=x.dislikes.filter(v=>v!==uid);if(type==='like'&&!L)x.likes.push(uid);if(type==='dislike'&&!D)x.dislikes.push(uid);wr('cc_reviews',a);push()}}}

/* ---------- UI ---------- */
async function init(){
 const root=$('#rv');if(!root)return;
 root.innerHTML='<div id="rv-sum"></div><div id="rv-me"></div><div class="rv-bar"><h4 id="rv-count">Reviews</h4><label>Sort by <select id="rv-sort"><option value="new">Newest</option><option value="top">Top rated</option><option value="liked">Most liked</option></select></label></div><div id="rv-list" aria-live="polite"><p class="rv-empty">Loading reviews...</p></div><div id="rv-modal" hidden></div>';
 let be=null,user=null,items=[],sort='new',editId=null,delId=null,draft=null,rating=0,mode='in';
 const sum=$('#rv-sum'),me=$('#rv-me'),list=$('#rv-list'),modal=$('#rv-modal');
 try{be=cfg?await makeCloud(cfg):makeLocal()}catch(e){console.error(e);list.innerHTML='<p class="rv-empty err">Reviews could not load right now. Please check your internet connection and refresh.</p>';return}
 const fail=e=>{console.error(e);toast(msg(e))};

 function renderSum(){const n=items.length,avg=n?items.reduce((a,r)=>a+r.rating,0)/n:0;
  const row=s=>{const c=items.filter(r=>r.rating===s).length;return`<div class="drow"><span>${s}</span>${svg('star','on')}<i><u style="width:${n?c/n*100:0}%"></u></i><em>${c}</em></div>`};
  sum.innerHTML=`<div class="rv-sum"><div class="avg"><b>${n?avg.toFixed(1):'0.0'}</b>${stars(Math.round(avg))}<small>${n} review${n===1?'':'s'}</small></div><div class="dist">${[5,4,3,2,1].map(row).join('')}</div></div>`;
  $('#rv-count').textContent=n?`${n} Review${n===1?'':'s'}`:'Reviews'}
 function renderMe(){
  const note=be.mode==='local'?'<p class="rv-note">Demo mode: reviews are saved only in this browser. Connect Firebase (see the setup guide) to share them with every visitor.</p>':'';
  if(!user){me.innerHTML=`<div class="rv-join"><div><h4>Share your review</h4><p>Sign in with your email${be.google?' or Google':''} to rate this portfolio and leave a comment. Your name and profile picture will be shown, but your email stays private.</p></div><div class="btns"><button class="btn" data-act="open" data-m="in">Sign in</button><button class="btn ghost" data-act="open" data-m="up">Create account</button>${be.google?'<button class="btn ghost g" data-act="google"><b>G</b> Continue with Google</button>':''}</div></div>${note}`;return}
  me.innerHTML=`<form id="rv-form" class="rv-form"><div class="who">${avatar(user)}<div><b>Posting as ${esc(user.name)}</b><small>${esc(user.email||'')}</small></div><button type="button" class="link" data-act="out">${svg('out')} Sign out</button></div>
  <div class="lbl">Your rating</div>${starInput(rating,'new')}
  <label>Profession / relevant technical writing experience <small>(optional)</small><input name="role" maxlength="80" autocomplete="organization-title"></label>
  <label>Your review<textarea name="text" rows="4" maxlength="600" required placeholder="What are the strengths of this portfolio? What can be improved? Any recommendations for the author?"></textarea></label>
  <div class="row"><small id="cnt">0 / 600</small><button class="btn" type="submit">Post review</button></div></form>${note}`}
 function sorted(){const a=items.slice();if(sort==='top')a.sort((x,y)=>y.rating-x.rating||y.created-x.created);else if(sort==='liked')a.sort((x,y)=>(y.likes.length-y.dislikes.length)-(x.likes.length-x.dislikes.length)||y.created-x.created);else a.sort((x,y)=>y.created-x.created);return a}
 function renderList(){
  if(!items.length){list.innerHTML='<p class="rv-empty">No reviews yet. Be the first to share feedback!</p>';return}
  list.innerHTML=sorted().map(r=>{const mine=user&&user.uid===r.uid,L=user&&r.likes.includes(user.uid),D=user&&r.dislikes.includes(user.uid);
   if(editId===r.id)return`<article class="rv-item editing" id="rv-${esc(r.id)}">${avatar(r)}<div class="rv-main"><div class="lbl">Edit your review</div>${starInput(draft.rating,'edit')}<label>Profession <input data-d="role" maxlength="80" value="${esc(draft.role)}"></label><label>Review<textarea data-d="text" rows="4" maxlength="600">${esc(draft.text)}</textarea></label><div class="acts"><button class="btn" data-act="save" data-id="${esc(r.id)}">Save changes</button><button class="btn ghost" data-act="cancel">Cancel</button></div></div></article>`;
   const acts=delId===r.id?`<span class="conf">Delete this review?</span><button class="btn danger" data-act="del-yes" data-id="${esc(r.id)}">Yes, delete</button><button class="btn ghost" data-act="cancel">Cancel</button>`:
    `<button class="react${L?' on':''}" data-act="like" data-id="${esc(r.id)}" aria-pressed="${!!L}" aria-label="Like">${svg('up')}<span>${r.likes.length}</span></button><button class="react${D?' on d':''}" data-act="dislike" data-id="${esc(r.id)}" aria-pressed="${!!D}" aria-label="Dislike">${svg('down')}<span>${r.dislikes.length}</span></button>${mine?`<button class="link" data-act="edit" data-id="${esc(r.id)}">${svg('edit')} Edit</button><button class="link del" data-act="del" data-id="${esc(r.id)}">${svg('trash')} Delete</button>`:''}`;
   return`<article class="rv-item" id="rv-${esc(r.id)}">${avatar(r)}<div class="rv-main"><div class="rv-head"><b>${esc(r.name)}</b>${r.role?`<span class="tag">${esc(r.role)}</span>`:''}${mine?'<span class="tag you">You</span>':''}</div><div class="rv-meta">${stars(r.rating)}<span>${ago(r.created)}${r.edited?' · edited':''}</span></div><p class="rv-text">${esc(r.text)}</p><div class="acts">${acts}</div></div></article>`}).join('')}

 /* modal */
 function openModal(m){mode=m;modal.hidden=false;modal.innerHTML=`<div class="rv-ov" data-act="close"></div><div class="rv-dlg" role="dialog" aria-modal="true" aria-label="Account"><button class="x" data-act="close" aria-label="Close">×</button>
  <div class="tabs" role="tablist"><button role="tab" aria-selected="${m==='in'}" data-act="open" data-m="in">Sign in</button><button role="tab" aria-selected="${m==='up'}" data-act="open" data-m="up">Create account</button></div>
  ${be.google?'<button class="btn ghost g wide" data-act="google"><b>G</b> Continue with Google</button><div class="or"><span>or use your email</span></div>':''}
  <form id="rv-auth">${m==='up'?'<label>Full name<input name="name" required minlength="2" maxlength="60" autocomplete="name"></label>':''}<label>Email<input type="email" name="email" required autocomplete="email"></label><label>Password<input type="password" name="pw" required minlength="6" autocomplete="${m==='up'?'new-password':'current-password'}"></label>
  <p class="err" id="rv-err" role="alert"></p><button class="btn wide" type="submit">${m==='up'?'Create account':'Sign in'}</button>${m==='in'&&be.reset?'<button type="button" class="link" data-act="reset">Forgot password?</button>':''}</form></div>`;
  const f=$('input',modal);if(f)f.focus()}
 const closeModal=()=>{modal.hidden=true;modal.innerHTML=''};
 const setErr=t=>{const e=$('#rv-err');if(e)e.textContent=t};

 root.addEventListener('click',async e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act,id=b.dataset.id;
  if(a==='open'){openModal(b.dataset.m)}else if(a==='close'){closeModal()}
  else if(a==='google'){try{await be.google();closeModal()}catch(x){if(x.code!=='auth/popup-closed-by-user'&&x.code!=='auth/cancelled-popup-request')setErr(msg(x))||fail(x)}}
  else if(a==='out'){await be.out();toast('Signed out.')}
  else if(a==='reset'){const em=$('#rv-auth input[name=email]').value.trim();if(!em)return setErr('Type your email above first.');try{await be.reset(em);setErr('');toast('Password reset email sent.')}catch(x){setErr(msg(x))}}
  else if(a==='star'){const sc=b.parentElement.dataset.scope,v=+b.dataset.v;if(sc==='new'){rating=v;$('.stars-in',me).outerHTML=starInput(v,'new')}else{draft.rating=v;$('.stars-in',list).outerHTML=starInput(v,'edit')}}
  else if(a==='like'||a==='dislike'){if(!user){openModal('in');toast('Please sign in to react.');return}const it=items.find(x=>x.id===id);try{await be.react(id,user.uid,a,it)}catch(x){fail(x)}}
  else if(a==='edit'){const it=items.find(x=>x.id===id);editId=id;delId=null;draft={rating:it.rating,role:it.role,text:it.text};renderList()}
  else if(a==='cancel'){editId=null;delId=null;draft=null;renderList()}
  else if(a==='save'){if(draft.rating<1)return toast('Please choose a star rating.');if(draft.text.trim().length<5)return toast('Please write a few more words.');try{await be.edit(id,{rating:draft.rating,role:draft.role.trim(),text:draft.text.trim()});editId=null;draft=null;renderList();toast('Review updated.')}catch(x){fail(x)}}
  else if(a==='del'){delId=id;editId=null;renderList()}
  else if(a==='del-yes'){try{await be.del(id);delId=null;toast('Review deleted.')}catch(x){fail(x)}}});
 root.addEventListener('input',e=>{const t=e.target;if(t.dataset.d&&draft)draft[t.dataset.d]=t.value;if(t.name==='text'&&$('#cnt'))$('#cnt').textContent=t.value.length+' / 600'});
 root.addEventListener('submit',async e=>{e.preventDefault();const f=e.target;
  if(f.id==='rv-form'){const text=f.text.value.trim();if(rating<1)return toast('Please choose a star rating.');if(text.length<5)return toast('Please write a few more words.');
   try{await be.add(user,{rating,role:f.role.value.trim(),text});rating=0;f.reset();$('.stars-in',me).outerHTML=starInput(0,'new');$('#cnt').textContent='0 / 600';toast('Thank you! Your review was posted.')}catch(x){fail(x)}}
  else if(f.id==='rv-auth'){const email=f.email.value.trim(),pw=f.pw.value;setErr('');const btn=$('button[type=submit]',f);btn.disabled=true;
   try{if(mode==='up')await be.signUp(f.name.value.trim(),email,pw);else await be.signIn(email,pw);closeModal();toast('Welcome!')}catch(x){setErr(msg(x))}btn.disabled=false}});
 $('#rv-sort').addEventListener('change',e=>{sort=e.target.value;renderList()});
 addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.hidden)closeModal()});
 be.onUser(u=>{const was=user&&user.uid;user=u;if(was!==(u&&u.uid)){editId=null;delId=null;draft=null;rating=0}renderMe();renderList();if(u&&!modal.hidden)closeModal()});
 be.watch(a=>{items=a;renderSum();if(editId===null)renderList();else{const t=$('textarea[data-d]');if(!t)renderList()}},e=>{console.error(e);list.innerHTML=`<p class="rv-empty err">${esc(msg(e))}</p>`});
}
init();
