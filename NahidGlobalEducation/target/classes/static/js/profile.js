document.addEventListener('DOMContentLoaded', async () => {
  try {
    await VPA.protect();
    let profile = await VPA.api('/api/profile');
    const photoImg = document.getElementById('profile-photo');
    const fallback = document.getElementById('profile-initial');
    const photoInput = document.getElementById('profile-photo-input');
    const photoForm = document.getElementById('profile-photo-form');
    const photoStatus = document.getElementById('profile-photo-status');
    const removePhoto = document.getElementById('remove-profile-photo');
    const uploadPhoto = document.getElementById('upload-profile-photo');
    let previewUrl = null;

    function releasePreview() {
      if (previewUrl) { URL.revokeObjectURL(previewUrl); previewUrl = null; }
    }
    function showSavedPhoto(data) {
      releasePreview();
      const initials = (data.fullName || data.username || 'N').trim().charAt(0).toUpperCase();
      fallback.textContent = initials;
      if (data.hasProfilePhoto) {
        photoImg.src = '/api/profile/photo?v=' + Date.now();
        photoImg.hidden = false;
        fallback.hidden = true;
        removePhoto.disabled = false;
        photoStatus.textContent = 'Your profile photo is saved.';
      } else {
        photoImg.removeAttribute('src');
        photoImg.hidden = true;
        fallback.hidden = false;
        removePhoto.disabled = true;
        photoStatus.textContent = 'No profile photo uploaded.';
      }
    }
    photoImg.addEventListener('error', () => {
      if (!previewUrl) {
        photoImg.hidden = true;
        fallback.hidden = false;
        photoStatus.textContent = 'Could not display the saved photo. Check the server photo-storage directory.';
      }
    });
    showSavedPhoto(profile);
    photoInput.addEventListener('change', () => {
      releasePreview();
      const file = photoInput.files?.[0];
      if (!file) { showSavedPhoto(profile); return; }
      if (!['image/png','image/jpeg'].includes(file.type) || file.size > 5 * 1024 * 1024) {
        photoInput.value = '';
        showSavedPhoto(profile);
        photoStatus.textContent = 'Choose a PNG or JPEG image of 5 MB or less.';
        return;
      }
      previewUrl = URL.createObjectURL(file);
      photoImg.src = previewUrl;
      photoImg.hidden = false;
      fallback.hidden = true;
      photoStatus.textContent = 'Preview only. Click Upload photo to save it.';
    });
    photoForm.addEventListener('submit', async e => {
      e.preventDefault();
      const file = photoInput.files?.[0];
      if (!file) { VPA.toast('Choose an image first.', 'error'); return; }
      uploadPhoto.disabled = true;
      try {
        const data = new FormData(); data.append('file', file);
        profile = await VPA.api('/api/profile/photo', { method:'POST', body:data });
        photoInput.value = '';
        showSavedPhoto(profile);
        VPA.toast('Profile photo updated.', 'success');
      } catch (error) { VPA.toast(error.message, 'error'); photoStatus.textContent = error.message; }
      finally { uploadPhoto.disabled = false; }
    });
    removePhoto.addEventListener('click', async () => {
      removePhoto.disabled = true;
      try {
        await VPA.api('/api/profile/photo', { method:'DELETE' });
        profile = await VPA.api('/api/profile');
        photoInput.value = '';
        showSavedPhoto(profile);
        VPA.toast('Profile photo removed.', 'success');
      } catch (error) { removePhoto.disabled = !profile.hasProfilePhoto; VPA.toast(error.message, 'error'); }
    });
    for (const [id,key] of [['fullName','fullName'],['email','email'],['phone','phone']]) document.getElementById(id).value = profile[key] || '';
    const countries = await VPA.api('/api/countries');
    const select = document.getElementById('nationalityCountryId');
    VPA.fillSelect(select, countries, 'countryId', 'countryName', 'Choose nationality');
    if (profile.nationalityCountryId) select.value = profile.nationalityCountryId;
    document.getElementById('username-display').textContent = profile.username;
    document.getElementById('roles-display').textContent = (profile.roles || []).join(', ');
    if (!profile.applicantId) select.closest('.field').hidden = true;
    document.getElementById('profile-form').addEventListener('submit', async e => {
      e.preventDefault();
      try {
        profile = await VPA.api('/api/profile',{method:'PUT',body:{fullName:document.getElementById('fullName').value.trim(),email:document.getElementById('email').value.trim(),phone:document.getElementById('phone').value.trim(),nationalityCountryId:select.value?Number(select.value):null}});
        showSavedPhoto(profile);
        VPA.toast('Profile updated.','success');
      } catch(error){VPA.toast(error.message,'error');}
    });
    const passwordForm = document.getElementById('password-form');
    passwordForm.addEventListener('submit', async e => {
      e.preventDefault();
      const currentPassword = document.getElementById('currentPassword').value;
      const newPassword = document.getElementById('newPassword').value;
      const confirmPassword = document.getElementById('confirmPassword').value;
      if (newPassword !== confirmPassword) { VPA.toast('New password and confirmation do not match.', 'error'); return; }
      try {
        await VPA.api('/api/auth/change-password', { method: 'PUT', body: { currentPassword, newPassword, confirmPassword } });
        passwordForm.reset();
        VPA.toast('Password changed successfully.', 'success');
      } catch (error) { VPA.toast(error.message, 'error'); }
    });
  } catch (error) { VPA.toast(error.message, 'error'); }
});
