document.addEventListener('DOMContentLoaded', async () => {
  try {
    const user = await VPA.protect();
    const applicant = user.roles?.includes('USER');
    const staff = user.roles?.some(r => ['CONSULTANT','ADMIN'].includes(r));
    document.getElementById('academic-panel').hidden = !applicant;
    document.getElementById('recommend-panel').hidden = !staff;
    const applicantSelect = document.getElementById('recommendApplicantId');
    const academicSelect = document.getElementById('recommendAcademicId');
    const universitySelect = document.getElementById('universityIds');

    async function loadAcademicOptions() {
      const applicantId = applicantSelect.value;
      academicSelect.disabled = true;
      VPA.fillSelect(academicSelect, [], 'academicRecordId', 'qualification', applicantId ? 'Loading academic records…' : 'Select an applicant first');
      if (!applicantId) return;
      try {
        const records = await VPA.api(`/api/staff/applicants/${encodeURIComponent(applicantId)}/academic-records`);
        VPA.fillSelect(academicSelect,
          records.map(r => ({ academicRecordId:r.academicRecordId, label:`${r.qualification} (${r.academicRecordId})${r.graduationYear ? ' · '+r.graduationYear : ''}` })),
          'academicRecordId', 'label', records.length ? 'Choose an academic record' : 'No academic records for this applicant');
        academicSelect.disabled = records.length === 0;
      } catch (error) {
        VPA.fillSelect(academicSelect, [], 'academicRecordId', 'qualification', 'Could not load academic records');
        VPA.toast(error.message, 'error');
      }
    }

    async function load() {
      if (applicant) {
        const records = await VPA.api('/api/academic-records');
        VPA.renderTable('#academic-table', ['Qualification','Result','Graduation year','Edit'], records,
          r => `<tr><td>${VPA.escapeHtml(r.qualification)}</td><td>${VPA.escapeHtml(r.result || '—')}</td><td>${VPA.escapeHtml(r.graduationYear || '—')}</td><td><button class="button button-ghost button-small" data-edit-record="${r.academicRecordId}" data-qualification="${VPA.escapeHtml(r.qualification)}" data-result="${VPA.escapeHtml(r.result || '')}" data-year="${VPA.escapeHtml(r.graduationYear || '')}">Edit</button></td></tr>`);
        document.querySelectorAll('[data-edit-record]').forEach(btn => btn.addEventListener('click', () => {
          document.getElementById('academicRecordId').value = btn.dataset.editRecord;
          document.getElementById('qualification').value = btn.dataset.qualification;
          document.getElementById('result').value = btn.dataset.result;
          document.getElementById('graduationYear').value = btn.dataset.year;
          document.getElementById('save-academic').textContent = 'Update record';
        }));
        const recs = await VPA.api('/api/university-recommendations');
        document.getElementById('recommendations').innerHTML = recs.length ? recs.map(r => `<article class="recommendation-card"><div class="card-top"><b>${VPA.escapeHtml(r.universityName || 'Recommendation')}</b>${r.rankNo ? `<span class="rank">Rank ${VPA.escapeHtml(r.rankNo)}</span>` : ''}</div><p>${VPA.escapeHtml(r.country || '')} · ${VPA.escapeHtml(r.qualification || '')}</p><p>${VPA.escapeHtml(r.matchNote || r.recommendationNote || '')}</p>${r.website ? `<a class="table-link" href="${VPA.escapeHtml(r.website)}" target="_blank" rel="noopener">University website</a>` : ''}<small>Suggestions are not admissions decisions.</small></article>`).join('') : '<p class="muted">No recommendations have been added yet.</p>';
      }
      const universities = await VPA.api('/api/universities');
      VPA.renderTable('#university-table', ['University','Country','Website','Entry criteria'], universities,
        u => `<tr><td>${VPA.escapeHtml(u.universityName)}</td><td>${VPA.escapeHtml(u.country)}</td><td>${u.website ? `<a class="table-link" target="_blank" rel="noopener" href="${VPA.escapeHtml(u.website)}">Visit</a>` : '—'}</td><td>${VPA.escapeHtml(u.entryCriteria || 'Not specified')}</td></tr>`);
      if (staff) {
        universitySelect.innerHTML = universities.length ? universities.map(u =>
          `<option value="${VPA.escapeHtml(u.universityId)}">${VPA.escapeHtml(u.universityName)} (${VPA.escapeHtml(u.universityId)}) · ${VPA.escapeHtml(u.country)}</option>`).join('') : '<option value="" disabled>No universities in the database</option>';
      }
    }
    document.getElementById('academic-form').addEventListener('submit', async e => {
      e.preventDefault();
      const id = document.getElementById('academicRecordId').value;
      const body = { qualification:document.getElementById('qualification').value.trim(), result:document.getElementById('result').value.trim() || null, graduationYear:document.getElementById('graduationYear').value ? Number(document.getElementById('graduationYear').value) : null };
      try {
        if (id) await VPA.api(`/api/academic-records/${id}`, { method:'PUT', body });
        else await VPA.api('/api/academic-records', { method:'POST', body });
        e.target.reset(); document.getElementById('academicRecordId').value = ''; document.getElementById('save-academic').textContent = 'Save record';
        VPA.toast('Academic record saved.', 'success'); await load();
      } catch (error) { VPA.toast(error.message, 'error'); }
    });

    if (staff) {
      const applicants = await VPA.api('/api/staff/applicants/options');
      VPA.fillSelect(applicantSelect, applicants.map(a => ({ applicantId:a.applicantId, label:`${a.fullName} (${a.applicantId})` })),
        'applicantId', 'label', applicants.length ? 'Choose an applicant' : 'No applicants in the database');
      applicantSelect.addEventListener('change', loadAcademicOptions);
    }
    document.getElementById('recommend-form').addEventListener('submit', async e => {
      e.preventDefault();
      const universityIds = Array.from(universitySelect.selectedOptions).map(o => Number(o.value)).filter(Boolean);
      if (!applicantSelect.value || !academicSelect.value || !universityIds.length) {
        VPA.toast('Choose an applicant, an academic record, and at least one university.', 'error'); return;
      }
      const ids = universityIds.map((universityId, i) => ({ universityId, rankNo:i+1, matchNote:'Staff-reviewed suggestion; review the institution criteria directly.' }));
      try {
        await VPA.api('/api/university-recommendations', { method:'POST', body:{ applicantId:Number(applicantSelect.value), academicRecordId:Number(academicSelect.value), recommendationNote:document.getElementById('recommendationNote').value.trim(), universities:ids } });
        VPA.toast('Recommendation created.', 'success'); e.target.reset(); await loadAcademicOptions();
      } catch (error) { VPA.toast(error.message, 'error'); }
    });
    await load();
  } catch (error) { VPA.toast(error.message, 'error'); }
});
