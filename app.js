// Minimal client-side prototype logic
(function(){
  // Simple app state persisted in localStorage
  const STORE_KEY = 'cbz_round_proto_v1';
  let state = {
    groups: [],
    activeGroupId: null,
    currentUser: {name:null, phone:null}
  };
  function load(){
    try{const s = localStorage.getItem(STORE_KEY); if(s) state = JSON.parse(s);}catch(e){}
  }
  function save(){ localStorage.setItem(STORE_KEY, JSON.stringify(state)); }
  // utils
  function qs(id){return document.getElementById(id)}

  // routing
  const sections = ['landing','createJoin','kyc','dashboard','history','maturity'];
  function show(section){ sections.forEach(s=>qs(s).classList.toggle('hidden', s!==section)); }

  // init
  load();

  // nav
  qs('btn-landing').addEventListener('click', ()=>show('landing'));
  qs('btn-create-group').addEventListener('click', ()=>show('createJoin'));
  qs('startGroup').addEventListener('click', ()=>show('createJoin'));
  qs('joinGroup').addEventListener('click', ()=>show('createJoin'));

  // create group
  qs('btn-create').addEventListener('click', ()=>{
    const name = qs('creatorName').value || 'Group by '+(new Date()).toLocaleTimeString();
    const id = 'g_'+Date.now();
    const group = {
      id, name, purpose:'General', cycleMonths:6, contribution:50, members:[], balance:0, interest:0, history:[], createdAt:Date.now(), maturityAt: Date.now() + (1000*60*60*24*30*6)
    };
    // add creator as member (simulated)
    const creator = {id:'m_'+Date.now(), name:qs('creatorName').value||'Creator', phone:qs('creatorPhone').value||'unknown', status:'Paid'};
    group.members.push(creator);
    state.groups.push(group);
    state.activeGroupId = id;
    state.currentUser.name = creator.name; state.currentUser.phone = creator.phone;
    save();
    renderDashboard();
    show('kyc');
  });

  // join
  qs('btn-join').addEventListener('click', ()=>{
    alert('Join requests are simulated. The group creator would approve your request.');
  });

  // KYC submit (simulated)
  qs('btn-submit-kyc').addEventListener('click', ()=>{
    qs('kyc-status').innerHTML = 'Status: <span class="badge">Verification Pending</span>';
    setTimeout(()=>{
      qs('kyc-status').innerHTML = 'Status: <span class="badge" style="background:#d1fae5">Verified</span>';
    },1400);
  });

  // render dashboard
  function getActiveGroup(){ return state.groups.find(g=>g.id===state.activeGroupId); }
  function renderDashboard(){
    const g = getActiveGroup();
    if(!g){ qs('group-name').innerText = 'No Active Group'; qs('group-details').innerText = 'Create a group to see details here.'; qs('stat-balance').innerText='US$0'; qs('stat-interest').innerText='US$0'; qs('stat-days').innerText='—'; qs('stat-next').innerText='—'; show('dashboard'); return; }
    qs('group-name').innerText = g.name;
    qs('group-details').innerText = `${g.members.length} members • Contribution: US$${g.contribution}/month • Matures: ${new Date(g.maturityAt).toLocaleDateString()}`;
    qs('stat-balance').innerText = `US$${g.balance.toFixed(2)}`;
    qs('stat-interest').innerText = `US$${g.interest.toFixed(2)}`;
    const days = Math.max(0, Math.ceil((g.maturityAt - Date.now())/(1000*60*60*24)));
    qs('stat-days').innerText = days;
    qs('stat-next').innerText = new Date(Date.now() + (1000*60*60*24*7)).toLocaleDateString();

    // members
    const ml = qs('member-list'); ml.innerHTML=''; g.members.forEach(m=>{
      const li = document.createElement('li'); li.innerText = `${m.name} — ${m.status||'Pending'}`; ml.appendChild(li);
    });

    // activity
    const al = qs('activity-list'); al.innerHTML=''; (g.history||[]).slice().reverse().slice(0,6).forEach(ev=>{
      const li = document.createElement('li'); li.innerText = `${ev.date} — ${ev.member}: US$${ev.amount}`; al.appendChild(li);
    });

    // progress
    const goal = g.contribution * (g.cycleMonths||6) * (g.members.length||1);
    const fill = Math.min(100, goal?Math.round((g.balance/goal)*100):0);
    qs('progress-fill').style.width = fill+'%'; qs('progress-text').innerText = fill+'%';

    show('dashboard');
  }

  // initial render
  if(state.activeGroupId) renderDashboard(); else show('landing');

  // invite
  qs('btn-invite').addEventListener('click', ()=>{
    const v = qs('invite-new').value.trim(); if(!v) return alert('Enter phone or email to invite');
    const g = getActiveGroup(); if(!g) return alert('No active group');
    const newMember = {id:'m_'+Date.now(), name:v, phone:v, status:'Pending'}; g.members.push(newMember); save(); renderDashboard();
    alert('Invite saved (simulated). Share the invite code: '+(g.id.slice(2,8)).toUpperCase());
  });

  // make contribution
  qs('btn-make-contrib').addEventListener('click', ()=>{
    const g = getActiveGroup(); if(!g) return alert('No active group');
    const amount = Number(prompt('Enter contribution amount', g.contribution)) || g.contribution;
    const memberName = state.currentUser.name || prompt('Your name') || 'Member';
    // update
    g.balance += amount; // interest accrues simply as 5% p.a. pro rata for demo
    const months = (Date.now()-g.createdAt)/(1000*60*60*24*30);
    g.interest = g.balance * 0.05 * Math.max(0, months/12);
    const ev = {date:new Date().toLocaleString(), member:memberName, amount};
    g.history.push(ev);
    // mark member as paid
    const member = g.members.find(m=>m.name===memberName) || g.members[0]; if(member) member.status='Paid';
    save(); renderDashboard();
    // confetti
    confetti({particleCount:120, spread:70, origin:{y:0.4}});
    alert('✓ Contribution successful — Receipt will download');
    // download simple receipt
    const receipt = `CBZ ROUND SAVINGS RECEIPT\nGroup: ${g.name}\nMember: ${memberName}\nAmount: US$${amount}\nDate: ${new Date().toLocaleString()}\n`;
    const blob = new Blob([receipt], {type:'text/plain'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href=url; a.download='receipt.txt'; a.click(); URL.revokeObjectURL(url);
  });

  // view history
  qs('btn-view-history').addEventListener('click', ()=>{
    const g = getActiveGroup(); if(!g) return alert('No active group');
    const tbody = qs('history-body'); tbody.innerHTML=''; g.history.forEach(h=>{
      const tr = document.createElement('tr'); tr.innerHTML = `<td>${h.date}</td><td>${h.member}</td><td>US$${h.amount}</td><td>—</td><td><button class="btn" onclick=downloadDummy()>Download</button></td>`; tbody.appendChild(tr);
    });
    show('history');
  });

  window.downloadDummy = function(){ alert('Receipt download simulated (use Make Contribution to generate real receipts).'); }

  qs('btn-back-dashboard').addEventListener('click', ()=>renderDashboard());

  qs('btn-collect').addEventListener('click', ()=>{
    const g = getActiveGroup(); if(!g) return alert('No active group');
    const principal = g.balance; const interest = g.interest; const total = principal + interest;
    qs('maturity-principal').innerText = `US$${principal.toFixed(2)}`;
    qs('maturity-interest').innerText = `US$${interest.toFixed(2)}`;
    qs('maturity-total').innerText = `US$${total.toFixed(2)}`;
    // simulate transfer
    alert('Funds transferred (simulated)');
    // reset group for new cycle for demo
    g.balance = 0; g.interest = 0; g.history = []; g.createdAt = Date.now(); g.maturityAt = Date.now() + (1000*60*60*24*30*6);
    save(); renderDashboard(); show('dashboard');
  });

  qs('btn-start-new').addEventListener('click', ()=>{
    const g = getActiveGroup(); if(!g) return alert('No group');
    g.createdAt = Date.now(); g.maturityAt = Date.now() + (1000*60*60*24*30*6); save(); alert('New cycle started (simulated)'); renderDashboard();
  });

  // nav to dashboard quick
  qs('btn-dashboard').addEventListener('click', ()=>{ if(!state.activeGroupId) return alert('No active group — create one first'); renderDashboard(); });

})();
