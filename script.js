// Common functions for overlay and admin
async function fetchJson(path){
  const res = await fetch(path + '?_=' + Date.now(), {cache: 'no-store'});
  if(!res.ok) throw new Error('Fetch failed: '+res.status);
  return res.json();
}

// Overlay code
function startOverlay(opts){
  const wrap = document.getElementById('wrap');
  async function render(){
    try{
      const data = await fetchJson(opts.dataPath);
      // data is object with keys->state objects
      const keys = Object.keys(data);
      wrap.innerHTML = '';
      const container = document.createElement('div');
      container.className = 'overlay-wrap';
      keys.forEach(k=>{
        const s = data[k];
        const card = document.createElement('div');
        card.className = 'state-card glass-shine';
        card.style.background = s.color || '#fff';
        card.innerHTML = `<div style="display:flex;gap:12px;align-items:center"><img src="${s.icon||''}" class="state-icon" onerror="this.style.display='none'"><div><div class="state-name">${s.name}</div><div class="state-count">${s.count}</div></div></div>`;
        container.appendChild(card);
      });
      wrap.appendChild(container);
    }catch(err){
      wrap.innerHTML = '<div style="padding:14px;background:#222;border-radius:8px">Unable to load data.json</div>';
    }
  }

  // animate flash every interval
  async function animateCycle(){
    const cards = document.querySelectorAll('.state-card');
    if(!cards.length) return;
    // add slide transform then flash class sequentially
    cards.forEach((c,i)=>{
      setTimeout(()=>{
        c.style.transform = 'translateX(20px) rotateX(0.5deg)';
        c.classList.add('flash');
        setTimeout(()=>{ c.style.transform=''; c.classList.remove('flash'); }, 1400);
      }, i*150);
    });
  }

  // initial render + loops
  render();
  setInterval(render, opts.pollInterval || 5000);
  setInterval(animateCycle, opts.animateInterval || 10000);
}

// Admin/editor helper functions
function addStateRow(state){
  const container = document.getElementById('states');
  const id = 'row_'+Math.random().toString(36).slice(2,9);
  const div = document.createElement('div');
  div.className = 'editor-row';
  div.id = id;
  div.innerHTML = `<input class="ename" value="${state.name||''}" style="width:200px"><input class="ecount" type="number" value="${state.count||0}" style="width:90px"><input class="ecolor" type="color" value="${state.color||'#ffffff'}"><input class="eicon" placeholder="icon URL" style="width:320px" value="${state.icon||''}"><button class="del">X</button>`;
  container.appendChild(div);
  div.querySelector('.del').addEventListener('click', ()=>div.remove());
}

function loadToEditor(obj){
  // clear
  document.getElementById('states').innerHTML='';
  const keys = Object.keys(obj);
  keys.forEach(k=> addStateRow(obj[k]));
}

function gatherEditorData(){
  const rows = document.querySelectorAll('.editor-row');
  const out = {};
  rows.forEach(r=>{
    const name = r.querySelector('.ename').value.trim() || 'State';
    const key = name.replace(/[^a-z0-9]/gi,'_').toLowerCase();
    const count = parseInt(r.querySelector('.ecount').value)||0;
    const color = r.querySelector('.ecolor').value || '#ffffff';
    const icon = r.querySelector('.eicon').value.trim() || '';
    out[key] = {name, count, color, icon};
  });
  return out;
}

// GitHub API helpers (GET & PUT file contents)
// Uses REST API: GET /repos/{owner}/{repo}/contents/{path}
// PUT requires base64 content and sha if updating existing file
async function githubGetFile(owner, repo, path, branch){
  const url = `https://api.github.com/repos/${owner}/${repo}/contents/${path}?ref=${branch}`;
  const res = await fetch(url);
  if(!res.ok) throw new Error('GitHub GET failed: '+res.status);
  const json = await res.json();
  const content = JSON.parse(atob(json.content.replace(/\\n/g,'')));
  return {content, sha: json.sha};
}

async function githubPutFile(owner, repo, path, newContent, branch, token){
  // get existing sha (if exists)
  const getUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${path}?ref=${branch}`;
  let sha = null;
  const getRes = await fetch(getUrl);
  if(getRes.ok){
    const j = await getRes.json();
    sha = j.sha;
  }
  const putUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${path}`;
  const body = {
    message: 'Update data.json via admin panel',
    branch: branch,
    content: btoa(unescape(encodeURIComponent(newContent)))
  };
  if(sha) body.sha = sha;
  const res = await fetch(putUrl, {method:'PUT', headers:{'Authorization':'token '+token, 'Content-Type':'application/json'}, body: JSON.stringify(body)});
  if(!res.ok){ const txt = await res.text(); throw new Error('GitHub PUT failed: '+res.status+' '+txt); }
  return await res.json();
}
