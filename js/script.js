/* Vanilla JS for resume generator - dynamic fields, preview, and print
   No external libs. Works with window.print() for PDF download.
*/
(function(){
  const state = {skills:[], exps:[], edus:[], compact:false};

  // Elements
  const skillInput = document.getElementById('skillInput');
  const addSkillBtn = document.getElementById('addSkillBtn');
  const skillsList = document.getElementById('skillsList');
  const addExpBtn = document.getElementById('addExpBtn');
  const experienceList = document.getElementById('experienceList');
  const addEduBtn = document.getElementById('addEduBtn');
  const educationList = document.getElementById('educationList');
  const previewBtn = document.getElementById('previewBtn');
  const downloadBtn = document.getElementById('downloadBtn');
  const resetBtn = document.getElementById('resetBtn');
  const resumePreview = document.getElementById('resumePreview');
  const compactToggle = document.getElementById('compactToggle');

  // Basic inputs
  const fullName = document.getElementById('fullName');
  const title = document.getElementById('title');
  const email = document.getElementById('email');
  const phone = document.getElementById('phone');
  const website = document.getElementById('website');
  const locationInput = document.getElementById('location');
  const summary = document.getElementById('summary');

  function renderSkills(){
    skillsList.innerHTML = '';
    state.skills.forEach((s, i)=>{
      const li = document.createElement('li');
      li.textContent = s;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.title = 'Remove skill';
      btn.innerHTML = '✕';
      btn.addEventListener('click', ()=>{ state.skills.splice(i,1); renderSkills(); });
      li.appendChild(btn);
      skillsList.appendChild(li);
    });
  }

  function addSkill(){
    const v = skillInput.value.trim();
    if(!v) return;
    if(state.skills.includes(v)){
      skillInput.value = '';
      return;
    }
    state.skills.push(v);
    skillInput.value = '';
    renderSkills();
  }

  function createExpItem(data){
    const container = document.createElement('div');
    container.className = 'experience-item';

    const content = document.createElement('div');
    content.className = 'experience-content';

    const company = document.createElement('input'); company.placeholder = 'Company'; company.value = data?.company || '';
    const role = document.createElement('input'); role.placeholder = 'Role'; role.value = data?.role || '';
    const period = document.createElement('input'); period.placeholder = 'Start - End'; period.value = data?.period || '';
    const desc = document.createElement('textarea'); desc.placeholder = 'Short description / achievements'; desc.value = data?.desc || '';

    content.appendChild(company); content.appendChild(role); content.appendChild(period); content.appendChild(desc);

    const remove = document.createElement('div');
    const btn = document.createElement('button'); btn.className = 'removeBtn'; btn.type='button'; btn.textContent = 'Remove';
    remove.appendChild(btn);
    btn.addEventListener('click', ()=>{ container.remove(); updateStateExps(); });

    container.appendChild(content);
    container.appendChild(remove);

    experienceList.appendChild(container);
    // slight animation
    container.scrollIntoView({behavior:'smooth',block:'center'});
  }

  function updateStateExps(){
    const items = [...experienceList.querySelectorAll('.experience-item')];
    state.exps = items.map(item=>{
      const [company, role, period, desc] = item.querySelectorAll('input, textarea');
      return {company:company.value, role:role.value, period:period.value, desc:desc.value};
    });
  }

  function createEduItem(data){
    const container = document.createElement('div');
    container.className = 'edu-item';
    const left = document.createElement('div');
    left.className = 'education-content';
    const school = document.createElement('input'); school.placeholder='School / University'; school.value = data?.school || '';
    const degree = document.createElement('input'); degree.placeholder='Degree / Course'; degree.value = data?.degree || '';
    const year = document.createElement('input'); year.placeholder='Year'; year.value = data?.year || '';
    left.appendChild(school); left.appendChild(degree); left.appendChild(year);
    const rem = document.createElement('div'); const btn = document.createElement('button'); btn.type='button'; btn.className='removeBtn'; btn.textContent='Remove'; btn.addEventListener('click', ()=>{ container.remove(); updateStateEdus(); });
    rem.appendChild(btn);
    container.appendChild(left); container.appendChild(rem);
    educationList.appendChild(container);
    container.scrollIntoView({behavior:'smooth',block:'center'});
  }

  function updateStateEdus(){
    const items = [...educationList.querySelectorAll('.edu-item')];
    state.edus = items.map(item=>{
      const [school, degree, year] = item.querySelectorAll('input');
      return {school:school.value, degree:degree.value, year:year.value};
    });
  }

  function buildResume(){
    // Ensure latest dynamic lists are synced
    updateStateExps(); updateStateEdus();
    const compact = compactToggle?.checked || state.compact;

    if(!fullName.value.trim()){
      alert('Please enter your full name before previewing.');
      fullName.focus();
      return;
    }

    const left = `
      <div class="resume-left">
        <div class="res-name">${escapeHtml(fullName.value)}</div>
        <div class="res-title">${escapeHtml(title.value || '')}</div>
        <div style="margin-top:8px;font-size:.88rem;color:var(--muted)">${escapeHtml(locationInput.value || '')}</div>
        <div style="margin-top:10px;font-size:.9rem;color:var(--muted)">${escapeHtml(email.value || '')}<br/>${escapeHtml(phone.value || '')}<br/>${escapeHtml(website.value || '')}</div>
      </div>
    `;

    const skillsHtml = state.skills.map(s => `<span class="skill-pill">${escapeHtml(s)}</span>`).join(' ');

    const expsToShow = compact ? state.exps.slice(0,3) : state.exps;
    const expsHtml = expsToShow.map(e => `
      <div class="exp-block section">
        <h4 style="margin:0">${escapeHtml(e.role)} — <small style="color:var(--muted)">${escapeHtml(e.company)} • ${escapeHtml(e.period)}</small></h4>
        <p>${escapeHtml(compact ? truncate(e.desc,120) : (e.desc || ''))}</p>
      </div>
    `).join('\n');

    const edusToShow = compact ? state.edus.slice(0,2) : state.edus;
    const edusHtml = edusToShow.map(ed => `
      <div class="edu-block">
        <strong>${escapeHtml(ed.degree)}</strong> — ${escapeHtml(ed.school)} <small style="color:var(--muted)">${escapeHtml(ed.year)}</small>
      </div>
    `).join('\n');

    const right = `
      <div class="resume-right">
        <div class="section">
          <h3>Profile</h3>
          <p>${escapeHtml(compact ? truncate(summary.value,140) : (summary.value || ''))}</p>
        </div>
        <div class="section">
          <h3>Experience</h3>
          ${expsHtml || '<p style="color:var(--muted)">No experience added</p>'}
        </div>
        <div class="section">
          <h3>Education</h3>
          ${edusHtml || '<p style="color:var(--muted)">No education items</p>'}
        </div>
        <div class="section">
          <h3>Skills</h3>
          <div class="skills-row">${skillsHtml || '<span style="color:var(--muted)">No skills added</span>'}</div>
        </div>
      </div>
    `;

    resumePreview.innerHTML = `<div class="resume-content">${left}${right}</div>`;
    resumePreview.classList.add('preview-show');
    resumePreview.classList.toggle('compact', compact);
    // small visual cue
    resumePreview.classList.add('pulse');
    setTimeout(()=>resumePreview.classList.remove('pulse'), 600);
    setTimeout(()=>resumePreview.classList.remove('preview-show'), 800);
  }

  function escapeHtml(s){
    if(!s) return '';
    return String(s).replace(/[&<>"']/g, (m)=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' })[m]);
  }

  function truncate(str, n){
    if(!str) return '';
    return String(str).length > n ? String(str).slice(0, n-1).trim() + '…' : String(str);
  }

  // events
  addSkillBtn.addEventListener('click', addSkill);
  skillInput.addEventListener('keydown', (e)=>{ if(e.key === 'Enter'){ e.preventDefault(); addSkill(); } });

  addExpBtn.addEventListener('click', ()=>createExpItem());
  addEduBtn.addEventListener('click', ()=>createEduItem());

  previewBtn.addEventListener('click', (e)=>{ e.preventDefault(); buildResume(); });

  downloadBtn.addEventListener('click', (e)=>{ e.preventDefault(); buildResume(); // ensure preview
    // Give small delay to ensure preview render
    setTimeout(()=>{ window.print(); }, 200);
  });

  resetBtn.addEventListener('click', (e)=>{
    if(!confirm('Clear all inputs and preview?')) return;
    document.getElementById('resumeForm').reset();
    state.skills = []; state.exps = []; state.edus = [];
    skillsList.innerHTML = '';
    experienceList.innerHTML = '';
    educationList.innerHTML = '';
    resumePreview.innerHTML = '<div class="placeholder">Your formatted resume preview will appear here</div>';
  });

  // Keep state in sync on changes
  experienceList.addEventListener('input', updateStateExps);
  educationList.addEventListener('input', updateStateEdus);

  // sample/demo data
  function loadDemo(){
    fullName.value = 'Jane Developer';
    title.value = 'Frontend Engineer';
    email.value = 'jane@example.com';
    phone.value = '+1 555 321 987';
    website.value = 'janedev.io';
    locationInput.value = 'San Francisco, CA';
    summary.value = 'Motivated frontend engineer specializing in accessible, responsive web apps. Passion for clean code and delightful UX.';

    ['JavaScript','HTML','CSS','Git','Accessibility'].forEach(s=>state.skills.push(s));
    renderSkills();

    createExpItem({company:'Acme Corp',role:'Senior Frontend Engineer',period:'2019 - Present',desc:'Built and maintained company product UI; improved performance by 28% and improved accessibility compliance.'});
    createExpItem({company:'StartUp',role:'Frontend Developer',period:'2016 - 2019',desc:'Implemented features and collaborated with designers to ship user-centric interfaces.'});

    createEduItem({school:'State University',degree:'B.S. Computer Science',year:'2015'});
    state.exps = []; updateStateExps(); state.edus = []; updateStateEdus();
    // After items created, ensure values are preserved
    // (createExpItem & createEduItem append DOM elements, updateState... will export them into state)
  }

  // Initialize
  function init(){
    // If element exists (in case of edited index), otherwise skip gracefully
    if(!resumePreview) return;
    addSkillBtn && (addSkillBtn.disabled = false);
    addExpBtn && (addExpBtn.disabled = false);
    addEduBtn && (addEduBtn.disabled = false);

    if(compactToggle){
      // keep in sync with state (default off)
      compactToggle.checked = state.compact;
      compactToggle.addEventListener('change', ()=>{ buildResume(); });
    }

    loadDemo();
  }

  init();
})();