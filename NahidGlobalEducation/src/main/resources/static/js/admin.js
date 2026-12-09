document.addEventListener('DOMContentLoaded', async () => {
  try {
    await VPA.protect(['ADMIN']);
    const $ = id => document.getElementById(id);
    const safeImage = path => typeof path === 'string' && /^\/media\/images\/[0-9a-f-]{36}\.(jpg|png)$/.test(path) ? path : '';
    const imageThumb = path => safeImage(path)
      ? `<img class="admin-image-thumb" src="${VPA.escapeHtml(path)}" loading="lazy" alt="Uploaded card image">`
      : '<span class="muted">No image</span>';
    const imagePreview = (prefix, path) => {
      const preview = $(`${prefix}ImagePreview`);
      if (preview.dataset.objectUrl) URL.revokeObjectURL(preview.dataset.objectUrl);
      delete preview.dataset.objectUrl;
      const file = $(`${prefix}ImageFile`).files[0];
      if ($(`${prefix}ImageRemove`).checked) path = '';
      if (file && !$(`${prefix}ImageRemove`).checked) {
        const url = URL.createObjectURL(file);
        preview.dataset.objectUrl = url;
        preview.src = url;
        preview.hidden = false;
      } else if (safeImage(path)) {
        preview.src = path;
        preview.hidden = false;
      } else {
        preview.removeAttribute('src');
        preview.hidden = true;
      }
    };
    const editImage = (prefix, path) => {
      $(`${prefix}ImageFile`).value = '';
      $(`${prefix}ImageRemove`).checked = false;
      $(`${prefix}ImagePath`).value = safeImage(path);
      imagePreview(prefix, $(`${prefix}ImagePath`).value);
    };
    const resetImage = prefix => editImage(prefix, '');
    const uploadedImagePath = async prefix => {
      if ($(`${prefix}ImageRemove`).checked) return null;
      const file = $(`${prefix}ImageFile`).files[0];
      if (!file) return $(`${prefix}ImagePath`).value || null;
      if (!['image/png', 'image/jpeg'].includes(file.type)) throw new Error('Select a PNG or JPEG image.');
      if (file.size > 5 * 1024 * 1024) throw new Error('Image must be 5 MB or smaller.');
      const form = new FormData();
      form.append('file', file);
      const result = await VPA.api('/api/admin/card-images', { method: 'POST', body: form });
      return result.imagePath;
    };
    for (const prefix of ['country', 'type']) {
      $(`${prefix}ImageFile`).addEventListener('change', () => {
        $(`${prefix}ImageRemove`).checked = false;
        imagePreview(prefix, $(`${prefix}ImagePath`).value);
      });
      $(`${prefix}ImageRemove`).addEventListener('change', () => imagePreview(prefix, $(`${prefix}ImagePath`).value));
    }

    async function load() {
      const previousRule = $('checkRule').value;
      const previousFee = $('feeRuleId').value;
      const names = ['Countries', 'Visa types', 'Visa rules', 'Checklist', 'Staff', 'Universities', 'Reports'];
      const results = await Promise.allSettled([
        VPA.api('/api/admin/countries'), VPA.api('/api/admin/visa-types'), VPA.api('/api/admin/visa-rules'),
        VPA.api('/api/admin/checklist-items'), VPA.api('/api/admin/staff'), VPA.api('/api/admin/universities'), VPA.api('/api/admin/reports/dashboard')
      ]);
      const [countries, types, rules, items, staff, universities, report] = results.map((r, i) =>
        r.status === 'fulfilled' ? r.value : i === 6 ? {} : []);
      const errors = results.map((r,i) => r.status === 'rejected' ? `${names[i]}: ${r.reason.message || 'Service unavailable'}` : null).filter(Boolean);
      const health = $('admin-service-status');
      health.hidden = !errors.length;
      health.textContent = errors.length ? `Some administration data could not be loaded. ${errors.join(' | ')}. Check your Oracle connection and schema.` : '';
      const countryRows = new Map(countries.map(c => [String(c.countryId), c]));
      const typeRows = new Map(types.map(t => [String(t.visaTypeId), t]));
      VPA.renderTable('#countries-table', ['ID','Country','Code','Image','Active','Action'], countries, r => `<tr><td>${r.countryId}</td><td>${VPA.escapeHtml(r.countryName)}</td><td>${VPA.escapeHtml(r.destinationCode)}</td><td>${imageThumb(r.imagePath)}</td><td>${VPA.escapeHtml(r.isActive)}</td><td><button class="button button-ghost button-small" data-edit-country="${r.countryId}" data-name="${VPA.escapeHtml(r.countryName)}" data-code="${VPA.escapeHtml(r.destinationCode)}" data-active="${VPA.escapeHtml(r.isActive)}">Edit</button></td></tr>`);
      VPA.renderTable('#types-table', ['ID','Visa type','Description','Image','Active','Action'], types, r => `<tr><td>${r.visaTypeId}</td><td>${VPA.escapeHtml(r.typeName)}</td><td>${VPA.escapeHtml(r.description || '—')}</td><td>${imageThumb(r.imagePath)}</td><td>${VPA.escapeHtml(r.isActive)}</td><td><button class="button button-ghost button-small" data-edit-type="${r.visaTypeId}" data-name="${VPA.escapeHtml(r.typeName)}" data-description="${VPA.escapeHtml(r.description || '')}" data-active="${VPA.escapeHtml(r.isActive)}">Edit</button></td></tr>`);
      VPA.renderTable('#rules-table', ['ID','Visa type','Destination','Nationality','Fee','Processing','Active','Action'], rules, r => `<tr><td>${r.visaRuleId}</td><td>${VPA.escapeHtml(r.visaTypeName)}</td><td>${VPA.escapeHtml(r.destinationCountry)}</td><td>${VPA.escapeHtml(r.applicantNationality)}</td><td>${VPA.money(r.serviceFee,r.currencyCode)}</td><td>${VPA.escapeHtml(r.processingTime || '—')}</td><td>${VPA.escapeHtml(r.isActive)}</td><td><button class="button button-ghost button-small" data-edit-rule="${r.visaRuleId}" data-type="${r.visaTypeId}" data-destination="${r.destinationCountryId}" data-nationality="${r.nationalityCountryId}" data-fee="${VPA.escapeHtml(r.serviceFee)}" data-currency="${VPA.escapeHtml(r.currencyCode)}" data-processing="${VPA.escapeHtml(r.processingTime || '')}" data-active="${VPA.escapeHtml(r.isActive)}" data-note="${VPA.escapeHtml(r.updateNote || '')}">Edit</button></td></tr>`);
      VPA.renderTable('#checklist-table', ['ID','Item','Description','Active','Action'], items, r => `<tr><td>${r.checklistItemId}</td><td>${VPA.escapeHtml(r.itemName)}</td><td>${VPA.escapeHtml(r.itemDescription || '—')}</td><td>${VPA.escapeHtml(r.isActive)}</td><td><button class="button button-ghost button-small" data-edit-item="${r.checklistItemId}" data-name="${VPA.escapeHtml(r.itemName)}" data-description="${VPA.escapeHtml(r.itemDescription || '')}" data-active="${VPA.escapeHtml(r.isActive)}">Edit</button></td></tr>`);
      VPA.renderTable('#staff-table', ['User ID','Name','Username','Email','Roles','Status','Staff active','Action'], staff, r => `<tr><td>${r.userId}</td><td>${VPA.escapeHtml(r.fullName)}</td><td>${VPA.escapeHtml(r.username)}</td><td>${VPA.escapeHtml(r.email)}</td><td>${VPA.escapeHtml(r.roles || '—')}</td><td>${VPA.escapeHtml(r.accountStatus)}</td><td>${VPA.escapeHtml(r.isActive)}</td><td><button class="button button-ghost button-small" data-edit-staff="${r.userId}" data-name="${VPA.escapeHtml(r.fullName)}" data-email="${VPA.escapeHtml(r.email)}" data-title="${VPA.escapeHtml(r.staffTitle || '')}" data-status="${VPA.escapeHtml(r.accountStatus)}" data-active="${VPA.escapeHtml(r.isActive)}" data-roles="${VPA.escapeHtml(r.roles || '')}">Edit</button></td></tr>`);
      VPA.renderTable('#universities-table', ['ID','University','Country','Website','Action'], universities, r => `<tr><td>${r.universityId}</td><td>${VPA.escapeHtml(r.universityName)}</td><td>${VPA.escapeHtml(r.country)}</td><td>${VPA.escapeHtml(r.website || '—')}</td><td><button class="button button-ghost button-small" data-edit-university="${r.universityId}" data-country="${r.countryId}" data-name="${VPA.escapeHtml(r.universityName)}" data-website="${VPA.escapeHtml(r.website || '')}" data-criteria="${VPA.escapeHtml(r.entryCriteria || '')}">Edit</button></td></tr>`);
      const numeric = Object.entries(report).filter(([,v]) => typeof v === 'number');
      $('admin-stats').innerHTML = numeric.map(([k,v]) => `<article class="stat-card"><span>${VPA.escapeHtml(k.replace(/([A-Z])/g,' $1'))}</span><strong>${v}</strong></article>`).join('');
      VPA.renderTable('#report-destination-table', ['Destination','Applications'], report.applicationsByDestination || [], r => `<tr><td>${VPA.escapeHtml(r.label)}</td><td>${VPA.escapeHtml(r.total)}</td></tr>`);
      VPA.renderTable('#report-type-table', ['Visa category','Applications'], report.applicationsByVisaType || [], r => `<tr><td>${VPA.escapeHtml(r.label)}</td><td>${VPA.escapeHtml(r.total)}</td></tr>`);
      VPA.renderTable('#recent-applications-table', ['Application','Applicant','Visa','Destination','Status','Date'], report.recentApplications || [], r => `<tr><td><a class="table-link" href="/application.html?id=${encodeURIComponent(r.applicationId)}">#${VPA.escapeHtml(r.applicationId)}</a></td><td>${VPA.escapeHtml(r.applicantName)}</td><td>${VPA.escapeHtml(r.visaTypeName)}</td><td>${VPA.escapeHtml(r.destinationCountry)}</td><td>${VPA.statusPill(r.currentStatus)}</td><td>${VPA.formatDate(r.applicationDate)}</td></tr>`);
      VPA.fillSelect($('ruleType'), types, 'visaTypeId', 'typeName', 'Choose visa type');
      VPA.fillSelect($('ruleDestination'), countries, 'countryId', 'countryName', 'Destination');
      VPA.fillSelect($('ruleNationality'), countries, 'countryId', 'countryName', 'Nationality');
      const ruleOptions = '<option value="">Choose visa rule</option>' + rules.map(r => `<option value="${r.visaRuleId}">${VPA.escapeHtml(r.visaTypeName)} · ${VPA.escapeHtml(r.destinationCountry)} / ${VPA.escapeHtml(r.applicantNationality)}</option>`).join('');
      $('checkRule').innerHTML = ruleOptions;
      $('feeRuleId').innerHTML = ruleOptions;
      if (previousRule) $('checkRule').value = previousRule;
      if (previousFee) $('feeRuleId').value = previousFee;
      VPA.fillSelect($('checkItem'), items, 'checklistItemId', 'itemName', 'Choose checklist item');
      VPA.fillSelect($('universityCountry'), countries, 'countryId', 'countryName', 'Choose country');
      document.querySelectorAll('[data-edit-country]').forEach(btn => btn.addEventListener('click', () => {
        $('countryId').value=btn.dataset.editCountry; $('countryName').value=btn.dataset.name; $('destinationCode').value=btn.dataset.code; $('countryActive').checked=btn.dataset.active==='Y'; editImage('country', countryRows.get(btn.dataset.editCountry)?.imagePath); $('country-form').scrollIntoView({behavior:'smooth',block:'center'});
      }));
      document.querySelectorAll('[data-edit-type]').forEach(btn => btn.addEventListener('click', () => {
        $('typeId').value=btn.dataset.editType; $('typeName').value=btn.dataset.name; $('typeDescription').value=btn.dataset.description; $('typeActive').checked=btn.dataset.active==='Y'; editImage('type', typeRows.get(btn.dataset.editType)?.imagePath); $('type-form').scrollIntoView({behavior:'smooth',block:'center'});
      }));
      document.querySelectorAll('[data-edit-rule]').forEach(btn => btn.addEventListener('click', () => {
        $('ruleId').value=btn.dataset.editRule; $('ruleType').value=btn.dataset.type; $('ruleDestination').value=btn.dataset.destination; $('ruleNationality').value=btn.dataset.nationality; $('ruleFee').value=btn.dataset.fee; $('ruleCurrency').value=btn.dataset.currency; $('ruleProcessing').value=btn.dataset.processing; $('ruleActive').checked=btn.dataset.active==='Y'; $('ruleNote').value=btn.dataset.note; $('rule-form').scrollIntoView({behavior:'smooth',block:'center'});
      }));
      document.querySelectorAll('[data-edit-item]').forEach(btn => btn.addEventListener('click', () => {
        $('checkItemId').value=btn.dataset.editItem; $('checkItemName').value=btn.dataset.name; $('checkItemDescription').value=btn.dataset.description; $('checkItemActive').checked=btn.dataset.active==='Y'; $('checklist-item-form').scrollIntoView({behavior:'smooth',block:'center'});
      }));
      document.querySelectorAll('[data-edit-staff]').forEach(btn => btn.addEventListener('click', () => {
        $('staffUserId').value=btn.dataset.editStaff; $('staffUpdateName').value=btn.dataset.name; $('staffUpdateEmail').value=btn.dataset.email; $('staffUpdateTitle').value=btn.dataset.title; $('staffStatus').value=btn.dataset.status; $('staffIsActive').checked=btn.dataset.active==='Y'; $('staffRoles').value=(btn.dataset.roles || '').includes('ADMIN') ? 'ADMIN' : 'CONSULTANT'; $('staff-update-form').scrollIntoView({behavior:'smooth',block:'center'});
      }));
      document.querySelectorAll('[data-edit-university]').forEach(btn => btn.addEventListener('click', () => {
        $('universityId').value=btn.dataset.editUniversity; $('universityCountry').value=btn.dataset.country; $('universityName').value=btn.dataset.name; $('universityWebsite').value=btn.dataset.website; $('entryCriteria').value=btn.dataset.criteria; $('university-form').scrollIntoView({behavior:'smooth',block:'center'});
      }));
    }
    async function loadRuleAssociations() {
      const id = $('checkRule').value;
      if (!id) { $('rule-checklist-associations').innerHTML = '<tbody><tr><td>Choose a visa rule to inspect its checklist associations.</td></tr></tbody>'; return; }
      const rows = await VPA.api(`/api/visa-rules/${id}/checklist`);
      VPA.renderTable('#rule-checklist-associations', ['Checklist item','Required','Order','Instructions','Action'], rows,
        r => `<tr><td>${VPA.escapeHtml(r.itemName)}</td><td>${VPA.escapeHtml(r.isRequired)}</td><td>${VPA.escapeHtml(r.displayOrder)}</td><td>${VPA.escapeHtml(r.instructions || '—')}</td><td><button class="button button-ghost button-small" data-remove-checklist="${r.checklistItemId}">Remove</button></td></tr>`);
      document.querySelectorAll('[data-remove-checklist]').forEach(btn => btn.addEventListener('click', async () => {
        if (!confirm('Remove this checklist association from the selected visa rule?')) return;
        try { await VPA.api(`/api/admin/visa-rules/${id}/checklist/${btn.dataset.removeChecklist}`, {method:'DELETE'}); VPA.toast('Checklist association removed.','success'); await loadRuleAssociations(); }
        catch (error) { VPA.toast(error.message,'error'); }
      }));
    }
    $('checkRule').addEventListener('change', () => loadRuleAssociations().catch(e => VPA.toast(e.message,'error')));
    $('load-fee-history').addEventListener('click', async () => {
      const id=$('feeRuleId').value; if (!id) return VPA.toast('Choose a visa rule first.','error');
      try { const rows=await VPA.api(`/api/admin/visa-rules/${id}/fee-history`); VPA.renderTable('#fee-history-table',['Changed','Old fee','New fee','Note'],rows,r=>`<tr><td>${VPA.formatDate(r.changedAt)}</td><td>${VPA.money(r.oldServiceFee,r.oldCurrencyCode)}</td><td>${VPA.money(r.newServiceFee,r.newCurrencyCode)}</td><td>${VPA.escapeHtml(r.changeNote || '—')}</td></tr>`); }
      catch(error){VPA.toast(error.message,'error');}
    });
    $('country-form').addEventListener('submit', async e => {
      e.preventDefault(); const id = $('countryId').value;
      try {
        const imagePath = await uploadedImagePath('country');
        const body = { countryName:$('countryName').value.trim(), destinationCode:$('destinationCode').value.trim(), isActive:$('countryActive').checked, imagePath };
        await VPA.api(id ? `/api/admin/countries/${id}` : '/api/admin/countries', { method:id?'PUT':'POST', body });
        VPA.toast('Country and card image saved.', 'success'); e.target.reset(); $('countryId').value=''; resetImage('country'); await load();
      }
      catch (error) { VPA.toast(error.message, 'error'); }
    });
    $('type-form').addEventListener('submit', async e => {
      e.preventDefault(); const id=$('typeId').value;
      try {
        const imagePath = await uploadedImagePath('type');
        const body={typeName:$('typeName').value.trim(),description:$('typeDescription').value.trim(),isActive:$('typeActive').checked, imagePath};
        await VPA.api(id?`/api/admin/visa-types/${id}`:'/api/admin/visa-types',{method:id?'PUT':'POST',body});
        VPA.toast('Visa type and card image saved.','success'); e.target.reset(); $('typeId').value=''; resetImage('type'); await load();
      }
      catch(error){VPA.toast(error.message,'error');}
    });
    $('rule-form').addEventListener('submit', async e => {
      e.preventDefault(); const id=$('ruleId').value; const body={visaTypeId:Number($('ruleType').value),destinationCountryId:Number($('ruleDestination').value),nationalityCountryId:Number($('ruleNationality').value),serviceFee:Number($('ruleFee').value),currencyCode:$('ruleCurrency').value.trim(),processingTime:$('ruleProcessing').value.trim(),isActive:$('ruleActive').checked,updateNote:$('ruleNote').value.trim()};
      try { await VPA.api(id?`/api/admin/visa-rules/${id}`:'/api/admin/visa-rules',{method:id?'PUT':'POST',body}); VPA.toast('Visa rule saved.','success'); e.target.reset(); $('ruleId').value=''; await load(); }
      catch(error){VPA.toast(error.message,'error');}
    });
    $('fee-form').addEventListener('submit', async e => {
      e.preventDefault(); const id=$('feeRuleId').value;
      try { await VPA.api(`/api/admin/visa-rules/${id}/fee`,{method:'PUT',body:{serviceFee:Number($('newFee').value),currencyCode:$('newCurrency').value.trim(),changeNote:$('feeNote').value.trim()}}); VPA.toast('Fee updated and history recorded.','success'); e.target.reset(); await load(); }
      catch(error){VPA.toast(error.message,'error');}
    });
    $('checklist-item-form').addEventListener('submit', async e => {
      e.preventDefault(); const id=$('checkItemId').value; const body={itemName:$('checkItemName').value.trim(),itemDescription:$('checkItemDescription').value.trim(),isActive:$('checkItemActive').checked};
      try { await VPA.api(id?`/api/admin/checklist-items/${id}`:'/api/admin/checklist-items',{method:id?'PUT':'POST',body}); VPA.toast('Checklist item saved.','success'); e.target.reset(); $('checkItemId').value=''; await load(); }
      catch(error){VPA.toast(error.message,'error');}
    });
    $('attach-checklist-form').addEventListener('submit', async e => {
      e.preventDefault();
      try { await VPA.api(`/api/admin/visa-rules/${$('checkRule').value}/checklist`,{method:'POST',body:{checklistItemId:Number($('checkItem').value),required:$('checkRequired').checked,displayOrder:Number($('displayOrder').value),instructions:$('checkInstructions').value.trim()}}); VPA.toast('Checklist association saved.','success'); e.target.reset(); await load(); await loadRuleAssociations(); }
      catch(error){VPA.toast(error.message,'error');}
    });
    $('staff-form').addEventListener('submit', async e => {
      e.preventDefault(); const body={fullName:$('staffName').value.trim(),username:$('staffUsername').value.trim(),email:$('staffEmail').value.trim(),password:$('staffPassword').value,staffTitle:$('staffTitle').value.trim(),role:$('staffRole').value};
      try { await VPA.api('/api/admin/staff',{method:'POST',body}); VPA.toast('Staff account created.','success'); e.target.reset(); await load(); }
      catch(error){VPA.toast(error.message,'error');}
    });
    $('staff-update-form').addEventListener('submit', async e => {
      e.preventDefault(); const id=$('staffUserId').value;
      try { await VPA.api(`/api/admin/staff/${id}`,{method:'PUT',body:{fullName:$('staffUpdateName').value.trim(),email:$('staffUpdateEmail').value.trim(),accountStatus:$('staffStatus').value,isActive:$('staffIsActive').checked,staffTitle:$('staffUpdateTitle').value.trim(),role:$('staffRoles').value}}); VPA.toast('Staff profile and role updated.','success'); await load(); }
      catch(error){VPA.toast(error.message,'error');}
    });
    $('university-form').addEventListener('submit', async e => {
      e.preventDefault(); const id=$('universityId').value; const body={countryId:Number($('universityCountry').value),universityName:$('universityName').value.trim(),website:$('universityWebsite').value.trim(),entryCriteria:$('entryCriteria').value.trim()};
      try { await VPA.api(id?`/api/admin/universities/${id}`:'/api/admin/universities',{method:id?'PUT':'POST',body}); VPA.toast('University saved.','success'); e.target.reset(); $('universityId').value=''; await load(); }
      catch(error){VPA.toast(error.message,'error');}
    });
    await load();
  } catch (error) { VPA.toast(error.message, 'error'); }
});
