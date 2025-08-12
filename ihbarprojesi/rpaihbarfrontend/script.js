const navList = document.getElementById('navList');
const cardContent = document.getElementById('cardContent');
const pageTitle = document.getElementById('pageTitle');
const pageInner = document.getElementById('pageInner');

const openLoginBtn = document.getElementById('openLoginBtn');
const techLoginBtn = document.getElementById('techLoginBtn');
const techUserInput = document.getElementById('techUserInput');
const techPassInput = document.getElementById('techPassInput');
const techLoginWrap = document.getElementById('techLoginWrap');
const techLoggedWrap = document.getElementById('techLoggedWrap');
const techLogoutBtn = document.getElementById('techLogoutBtn');
const techNameBadge = document.getElementById('techNameBadge');

const menuBtn = document.getElementById('menuBtn');
const sidebar = document.getElementById('sidebar');

const detailOverlay = document.getElementById('detailOverlay');
const detailContent = document.getElementById('detailContent');
const closeDetailBtn = document.getElementById('closeDetailBtn');

const locationOverlay = document.getElementById('locationOverlay');
const closeMapDetailBtn = document.getElementById('closeMapDetailBtn');
const mapDetailDiv = document.getElementById('mapDetail');
let mapDetailInstance = null;

let ihbarlar = [];
let isTechnician = JSON.parse(localStorage.getItem('isTechnician') || 'false');

const mahalleler = [
    "AŞAĞI MAHALLESİ", "AŞAĞI KARAKOÇ MAHALLESİ", "AŞAĞIHASİNLİ MAHALLESİ", "AŞAĞISARIKAYA MAHALLESİ",
    "BAĞLARBAŞI MAHALLESİ", "BAHÇELER MAHALLESİ", "BAHÇELİEVLER MAHALLESİ", "CAMİİ KEBİR MAHALLESİ",
    "ÇARŞI MAHALLESİ", "EĞLENCE MAHALLESİ", "ESENTEPE MAHALLESİ", "FATİH MAHALLESİ", "KARŞIYAKA MAHALLESİ",
    "KAYMAKAM KEMAL BEY MAHALLESİ", "KEMALİYE MAHALLESİ", "KOÇ MAHALLESİ", "MEVLANA MAHALLESİ", "NAMIK KEMAL MAHALLESİ",
    "ÖMERLİ MAHALLESİ", "SELANİK MAHALLESİ", "YARAŞ MAHALLESİ", "YENİ MAHALLESİ", "YENİDOĞAN MAHALLESİ", "YEŞİL MAHALLESİ",
    "YUKARI MAHALLESİ", "YUKARI KARAKOÇ MAHALLESİ", "ZAFER MAHALLESİ", "ABDİLLİ KÖYÜ", "BAHARİYE KÖYÜ", "BAŞHOROZ KÖYÜ",
    "BELÖREN KÖYÜ", "ÇAKMAK KÖYÜ", "ÇALAPVERDİ KÖYÜ", "DEREÇEPNİ KÖYÜ", "DEVECİPINAR KÖYÜ", "ESENTEPE KÖYÜ",
    "GÖVDECİLİ KÖYÜ", "GÜVEÇLİ KÖYÜ", "KARAKUYU KÖYÜ", "MÜFTÜKIŞLA KÖYÜ", "OĞULCUK KÖYÜ", "ÖZLER KÖYÜ", "POYRAZLI KÖYÜ",
    "YAPALAK KÖYÜ", "YAZIÇEPNİ KÖYÜ", "YAZIKIŞLA KÖYÜ", "YENİKIŞLA KÖYÜ", "YEŞİLHİSAR KÖYÜ", "YOĞUNHİSAR KÖYÜ"
];

function saveTechnicianFlag() {
    localStorage.setItem('isTechnician', JSON.stringify(isTechnician));
}

function getIhbarlarFromBackend() {
    return fetch('http://localhost:5001/api/ihbarlar')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                ihbarlar = data.ihbarlar;
            } else {
                console.error('İhbarlar listelenirken bir hata oluştu:', data.message);
                ihbarlar = [];
            }
            return ihbarlar;
        })
        .catch(error => {
            console.error('Sunucuya bağlanılamadı:', error);
            ihbarlar = [];
            return ihbarlar;
        });
}

function maskName(fullName) {
    if (!fullName) return '';
    return fullName.split(/\s+/).map(part => {
        if (part.length <= 1) return part;
        return part[0] + '*'.repeat(part.length - 1);
    }).join(' ');
}

function maskTC(tc) {
    if (!tc) return '';
    const s = String(tc);
    if (s.length <= 3) return s.replace(/./g, '*');
    return s.slice(0, 3) + '*'.repeat(Math.max(0, s.length - 3));
}

function maskPhone(phone) {
    if (!phone) return '';
    const s = String(phone);
    if (s.length <= 4) return s.replace(/./g, '*');
    return s.slice(0, 4) + '*'.repeat(Math.max(0, s.length - 4));
}

function displayKisiAd(h) {
    return h.gizli ? maskName(h.kisiAd || '') : (h.kisiAd || '');
}

function displayTC(h) {
    return h.gizli ? maskTC(h.kisiTC || '') : (h.kisiTC || '');
}

function displayTel(h) {
    return h.gizli ? maskPhone(h.kisiTel || '') : (h.kisiTel || '');
}

let map = null;

function getLocation() {
    if (!navigator.geolocation) {
        alert('Tarayıcınız konum servisini desteklemiyor.');
        return;
    }
    const mapContainer = document.getElementById('map-container');
    mapContainer.style.display = 'none';

    navigator.geolocation.getCurrentPosition(showPosition, showError, {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
    });
}

function showPosition(position) {
    const lat = position.coords.latitude;
    const lng = position.coords.longitude;
    const disp = document.getElementById('konumDisplay');
    const latEl = document.getElementById('konum_lat');
    const lngEl = document.getElementById('konum_lng');
    const mapContainer = document.getElementById('map-container');

    if (disp) disp.textContent = `Konum: Enlem ${lat.toFixed(6)}, Boylam ${lng.toFixed(6)}`;
    if (latEl) latEl.value = lat;
    if (lngEl) lngEl.value = lng;

    mapContainer.style.display = 'block';

    if (map) {
        map.remove();
    }
    map = L.map('map').setView([lat, lng], 16);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);
    L.marker([lat, lng]).addTo(map).bindPopup('İhbar konumu').openPopup();
}

function showError(error) {
    switch (error.code) {
        case error.PERMISSION_DENIED:
            alert("Konum izni reddedildi.");
            break;
        case error.POSITION_UNAVAILABLE:
            alert("Konum bilgisi alınamıyor.");
            break;
        case error.TIMEOUT:
            alert("Konum isteği zaman aşımına uğradı.");
            break;
        default:
            alert("Konum alınırken bilinmeyen bir hata oluştu.");
    }
}

function renderNav() {
    document.querySelectorAll('.tech-only').forEach(li => {
        li.style.display = isTechnician ? 'block' : 'none';
    });
    document.querySelectorAll('.user-only').forEach(li => {
        li.style.display = isTechnician ? 'none' : 'block';
    });
}

function renderTopbar() {
    if (isTechnician) {
        openLoginBtn.style.display = 'none';
        techLoginWrap.style.display = 'none';
        techLoggedWrap.style.display = 'flex';
        techNameBadge.textContent = 'Teknisyen';
    } else {
        openLoginBtn.style.display = '';
        techLoginWrap.style.display = 'none';
        techLoggedWrap.style.display = 'none';
    }
}

function navigate(key) {
    document.querySelectorAll('#navList li').forEach(li => li.classList.remove('active'));
    const activeLi = Array.from(document.querySelectorAll('#navList li')).find(li => li.dataset.key === key);
    if (activeLi) activeLi.classList.add('active');

    if (key === 'ihbar-bildir') {
        pageTitle.textContent = 'İhbar Bildir';
        pageInner.innerHTML = buildIhbarBildirHtml();
        attachIhbarBildirHandlers();
    } else if (key === 'ihbarlar') {
        pageTitle.textContent = 'İhbarlar (Teknisyen)';
        getIhbarlarFromBackend().then(() => {
            pageInner.innerHTML = buildIhbarlarHtml();
            attachIhbarlarHandlers();
        });
    } else if (key === 'ihbar-durum') {
        pageTitle.textContent = 'İhbar Durum';
        getIhbarlarFromBackend().then(() => {
            pageInner.innerHTML = buildIhbarDurumHtml();
            attachIhbarDurumHandlers();
        });
    } else if (key === 'su-fatura') {
        pageTitle.textContent = 'Su Fatura';
        pageInner.innerHTML = '<p>Su faturası detayları </p>';
    }
}

function buildIhbarBildirHtml() {
    return `
      <div class="form-section">
        <div class="report-card">
          <h3>Kişi Bilgileri</h3>
          <div class="form-row">
            <label>Ad Soyad</label>
            <input id="kb_fullName" type="text" />
          </div>
          <div class="form-row inline">
            <div class="col">
              <label>TC Kimlik Numarası</label>
              <input id="kb_tc" type="text" pattern="[0-9]{11}" />
            </div>
            <div class="col">
              <label>Telefon</label>
              <input id="kb_phone" type="tel" />
            </div>
          </div>
          <div class="form-row" style="margin-top:8px;">
            <label>
              <input id="kb_hideInfo" type="checkbox" /> Kişi bilgilerini gizle
            </label>
          </div>
          <div style="margin-top:8px;">
            <button id="kb_next" class="btn-primary">İleri</button>
          </div>
        </div>

        <div id="reportDetail" style="display:none;margin-top:12px;">
          <div class="report-card">
            <h3>İhbar Detayı</h3>

            <div class="form-row">
              <label>Fotoğraf (isim olarak saklanır)</label>
              <input id="photoInput" type="file" accept="image/*" />
            </div>

            <div class="form-row">
              <label>Video (isim olarak saklanır)</label>
              <input id="videoInput" type="file" accept="video/*" />
            </div>

            <div class="form-row">
              <label>İhbar Türü</label>
              <select id="ihbarTuru">
                <option value="">Seçiniz</option>
                <option value="Kaçak">Kaçak</option>
                <option value="Düşük Basınç">Düşük Basınç</option>
                <option value="Su Arızası">Su Arızası</option>
              </select>
            </div>

            <div class="form-row">
              <label>Başlık</label>
              <input id="ihbarBaslik" type="text" />
            </div>

            <div class="form-row">
              <label>Açıklama</label>
              <textarea id="ihbarAciklama"></textarea>
            </div>

            <div class="form-row">
              <label>İlçe</label>
              <select id="ilceSelect"><option>Boğazlıyan</option></select>
            </div>

            <div class="form-row">
              <label>Mahalle</label>
              <select id="mahalleSelect">${mahalleler.map(m => `<option>${m}</option>`).join('')}</select>
            </div>

            <div class="form-row">
              <label>Açık Adres</label>
              <textarea id="acikAdres"></textarea>
            </div>

            <div class="form-row">
              <label>Konum</label>
              <div style="display:flex;align-items:center;gap:8px;">
                <button id="addLocationBtn" type="button" class="btn">Konumumu Ekle</button>
                <span id="konumDisplay" class="small-muted">Konum: Yok</span>
              </div>
              <div id="map-container" style="display:none; margin-top: 10px;">
                <div id="map"></div>
              </div>
              <input type="hidden" id="konum_lat" />
              <input type="hidden" id="konum_lng" />
            </div>

            <div style="margin-top:10px;display:flex;gap:8px;">
              <button id="ihbarSaveBtn" class="btn-primary">Kaydet</button>
              <button id="ihbarCancelBtn" class="btn">İptal</button>
            </div>
          </div>
        </div>
      </div>
    `;
}

function buildIhbarlarHtml() {
    if (ihbarlar.length === 0) return `<p>Henüz kayıtlı ihbar yok.</p>`;
    return `
      <div class="ihbar-list">
        ${ihbarlar.map((h, idx) => `
          <div class="ihbar-item">
            <div class="ihbar-left">
              <strong>${h.ihbarBaslik || h.ihbarTuru || 'İhbar'}</strong>
              <span class="small-muted">${h.ihbarTuru} • ${h.ilce || '-'} / ${h.mahalle || '-'}</span>
              <span class="small-muted">Durum: ${h.durum}</span>
              <span class="small-muted">Gönderen: ${displayKisiAd(h)} — ${displayTel(h)} — ${displayTC(h)}</span>
            </div>
            <div class="ihbar-actions">
              <select class="select-status" data-id="${h.id}">
                <option ${h.durum==='Görüldü'?'selected':''}>Görüldü</option>
                <option ${h.durum==='Müdahale Edildi'?'selected':''}>Müdahale Edildi</option>
                <option ${h.durum==='Müdahale Ediliyor'?'selected':''}>Müdahale Ediliyor</option>
                <option ${h.durum==='Müdahale Edilmedi'?'selected':''}>Müdahale Edilmedi</option>
              </select>
              <button class="btn" data-id="${h.id}" onclick="showDetailById(${h.id})">Detay</button>
              ${h.lat && h.lng ? `<button class="btn location-detail-btn" data-id="${h.id}" onclick="showLocationOnMapById(${h.id})">Konum Detayı</button>` : ''}
              <button class="btn-primary" data-id="${h.id}" onclick="saveStatusById(${h.id})">Kaydet</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
}

function buildIhbarDurumHtml() {
    if (ihbarlar.length === 0) return `<p>Henüz kayıtlı ihbar yok.</p>`;
    return `
      <div class="ihbar-list">
        ${ihbarlar.map((h, idx) => `
          <div class="ihbar-item">
            <div class="ihbar-left">
              <strong>${h.ihbarBaslik || h.ihbarTuru || 'İhbar'}</strong>
              <span class="small-muted">${h.ihbarTuru} • ${h.ilce || '-'} / ${h.mahalle || '-'}</span>
              <span class="small-muted">Durum: ${h.durum}</span>
              <span class="small-muted">Gönderen: ${displayKisiAd(h)} — ${displayTel(h)} — ${displayTC(h)}</span>
            </div>
            <div class="ihbar-actions">
              <button class="btn" data-id="${h.id}" onclick="showDetailById(${h.id})">Detay</button>
              <button class="btn" data-id="${h.id}" onclick="deleteIhbarById(${h.id})">Sil</button>
              ${h.lat && h.lng ? `<button class="btn location-detail-btn" data-id="${h.id}" onclick="showLocationOnMapById(${h.id})">Konum Detayı</button>` : ''}
            </div>
          </div>
        `).join('')}
      </div>
    `;
}

function attachIhbarBildirHandlers() {
    const kb_next = document.getElementById('kb_next');
    const reportDetail = document.getElementById('reportDetail');
    const photoInput = document.getElementById('photoInput');
    const videoInput = document.getElementById('videoInput');
    const addLocationBtn = document.getElementById('addLocationBtn');
    const konumDisplay = document.getElementById('konumDisplay');
    const konumLat = document.getElementById('konum_lat');
    const konumLng = document.getElementById('konum_lng');
    const mapContainer = document.getElementById('map-container');

    if (addLocationBtn) {
        addLocationBtn.addEventListener('click', (e) => {
            e.preventDefault();
            getLocation();
        });
    }

    document.getElementById('kb_next').addEventListener('click', (e) => {
        const fn = document.getElementById('kb_fullName').value.trim();
        const tc = document.getElementById('kb_tc').value.trim();
        const phone = document.getElementById('kb_phone').value.trim();
        if (!fn || tc.length !== 11 || phone.length < 10) {
            alert('Lütfen kişi bilgilerini doğru giriniz (Ad Soyad, 11 haneli TC, telefon).');
            return;
        }
        reportDetail.style.display = 'block';
    });

    if (photoInput) photoInput.addEventListener('change', () => {
        if (photoInput.files.length > 1) {
            alert('Sadece 1 fotoğraf yükleyebilirsiniz');
            photoInput.value = '';
        }
    });
    if (videoInput) videoInput.addEventListener('change', () => {
        if (videoInput.files.length > 1) {
            alert('Sadece 1 video yükleyebilirsiniz');
            videoInput.value = '';
        }
    });

    document.getElementById('ihbarSaveBtn').addEventListener('click', (e) => {
        const hideInfo = document.getElementById('kb_hideInfo') ? document.getElementById('kb_hideInfo').checked : false;

        const yeni = {
            kisiAd: document.getElementById('kb_fullName').value.trim(),
            kisiTC: document.getElementById('kb_tc').value.trim(),
            kisiTel: document.getElementById('kb_phone').value.trim(),
            ihbarTuru: document.getElementById('ihbarTuru').value,
            ihbarBaslik: document.getElementById('ihbarBaslik').value.trim(),
            ihbarAciklama: document.getElementById('ihbarAciklama').value.trim(),
            ilce: document.getElementById('ilceSelect').value,
            mahalle: document.getElementById('mahalleSelect').value,
            adres: document.getElementById('acikAdres').value.trim(),
            photo: document.getElementById('photoInput') && document.getElementById('photoInput').files[0] ? document.getElementById('photoInput').files[0].name : null,
            video: document.getElementById('videoInput') && document.getElementById('videoInput').files[0] ? document.getElementById('videoInput').files[0].name : null,
            lat: konumLat.value || null,
            lng: konumLng.value || null,
            gizli: !!hideInfo
        };

        if (!yeni.ihbarTuru || !yeni.ihbarAciklama || !yeni.adres) {
            alert('Lütfen ihbar türü, açıklama ve açık adres alanlarını doldurun.');
            return;
        }

        fetch('http://localhost:5001/api/ihbarlar', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(yeni)
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                alert('İhbar kaydedildi.');
                
                document.getElementById('kb_fullName').value = '';
                document.getElementById('kb_tc').value = '';
                document.getElementById('kb_phone').value = '';
                document.getElementById('ihbarTuru').value = '';
                document.getElementById('ihbarBaslik').value = '';
                document.getElementById('ihbarAciklama').value = '';
                document.getElementById('acikAdres').value = '';
                if (photoInput) photoInput.value = '';
                if (videoInput) videoInput.value = '';
                if (konumLat) konumLat.value = '';
                if (konumLng) konumLng.value = '';
                if (konumDisplay) konumDisplay.textContent = 'Konum: Yok';
                if (mapContainer) mapContainer.style.display = 'none';
                if (map) map.remove();
                map = null;

                const kbHide = document.getElementById('kb_hideInfo');
                if (kbHide) kbHide.checked = false;

                reportDetail.style.display = 'none';
                navigate('ihbar-durum');
            } else {
                alert('İhbar kaydedilirken bir hata oluştu.');
            }
        })
        .catch(error => {
            console.error('Hata:', error);
            alert('Sunucuya bağlanılamadı.');
        });
    });

    document.getElementById('ihbarCancelBtn').addEventListener('click', () => {
        document.getElementById('reportDetail').style.display = 'none';
    });
}

function attachIhbarlarHandlers() { }

function attachIhbarDurumHandlers() { }

window.showDetailById = function(id) {
    const h = ihbarlar.find(i => i.id == id);
    if (!h) return;

    detailContent.innerHTML = `
      <p><strong>Gönderen:</strong> ${h.gizli ? maskName(h.kisiAd) : (h.kisiAd || '-') } — ${h.gizli ? maskPhone(h.kisiTel) : (h.kisiTel || '-') } — ${h.gizli ? maskTC(h.kisiTC) : (h.kisiTC || '-') }</p>
      <p><strong>Tarih:</strong> ${new Date(h.tarih).toLocaleString()}</p>
      <p><strong>Tür:</strong> ${h.ihbarTuru}</p>
      <p><strong>Başlık:</strong> ${h.ihbarBaslik||'-'}</p>
      <p><strong>Açıklama:</strong> ${h.ihbarAciklama}</p>
      <p><strong>İlçe / Mahalle:</strong> ${h.ilce || '-'} / ${h.mahalle || '-'}</p>
      <p><strong>Açık Adres:</strong> ${h.adres}</p>
      <p><strong>Fotoğraf:</strong> ${h.photo||'Yok'}</p>
      <p><strong>Video:</strong> ${h.video||'Yok'}</p>
      <p><strong>Durum:</strong> ${h.durum}</p>
      <p><strong>Konum:</strong> ${h.lat && h.lng ? `Var` : 'Yok'}</p>
    `;
    detailOverlay.style.display = 'flex';
};

window.showLocationOnMapById = function(id) {
    const ihbar = ihbarlar.find(i => i.id == id);
    if (!ihbar || !ihbar.lat || !ihbar.lng) {
        alert('Bu ihbar için konum bilgisi bulunmamaktadır.');
        return;
    }

    locationOverlay.style.display = 'flex';

    setTimeout(() => {
        if (mapDetailInstance) {
            mapDetailInstance.remove();
        }

        mapDetailInstance = L.map(mapDetailDiv).setView([ihbar.lat, ihbar.lng], 15);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors'
        }).addTo(mapDetailInstance);
        L.marker([ihbar.lat, ihbar.lng]).addTo(mapDetailInstance)
            .bindPopup('İhbar Konumu').openPopup();

        mapDetailInstance.invalidateSize();
    }, 100);
};

closeDetailBtn.addEventListener('click', () => detailOverlay.style.display = 'none');
closeMapDetailBtn.addEventListener('click', () => {
    locationOverlay.style.display = 'none';
    if (mapDetailInstance) {
        mapDetailInstance.remove();
        mapDetailInstance = null;
    }
});

window.saveStatusById = function(id) {
    const select = document.querySelector(`.select-status[data-id="${id}"]`);
    if (!select) return;
    const val = select.value;
    
    fetch(`http://localhost:5001/api/ihbarlar/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ durum: val })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('Durum güncellendi.');
            navigate('ihbarlar');
        } else {
            alert('Durum güncellenirken bir hata oluştu.');
        }
    })
    .catch(error => {
        console.error('Hata:', error);
        alert('Sunucuya bağlanılamadı.');
    });
};

window.deleteIhbarById = function(id) {
    if (!confirm('Bu ihbarı silmek istediğinize emin misiniz?')) return;

    fetch(`http://localhost:5001/api/ihbarlar/${id}`, {
        method: 'DELETE'
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('İhbar başarıyla silindi.');
            navigate(isTechnician ? 'ihbarlar' : 'ihbar-durum');
        } else {
            alert('İhbar silinirken bir hata oluştu.');
        }
    })
    .catch(error => {
        console.error('Hata:', error);
        alert('Sunucuya bağlanılamadı.');
    });
};

openLoginBtn.addEventListener('click', () => {
    techLoginWrap.style.display = 'flex';
    openLoginBtn.style.display = 'none';
});

techLoginBtn.addEventListener('click', () => {
    const u = techUserInput.value.trim();
    const p = techPassInput.value.trim();
    if (u === 'admin' && p === '1234') {
        isTechnician = true;
        saveTechnicianFlag();
        renderTopbar();
        renderNav();
        alert('Teknisyen giriş başarılı.');
        techUserInput.value = '';
        techPassInput.value = '';
        navigate('ihbarlar');
    } else {
        alert('Kullanıcı adı veya şifre hatalı.');
    }
});

techLogoutBtn.addEventListener('click', () => {
    isTechnician = false;
    saveTechnicianFlag();
    renderTopbar();
    renderNav();
    alert('Teknisyen çıkış yaptı.');
    navigate('ihbar-bildir');
});

menuBtn.addEventListener('click', (e) => {
    sidebar.classList.toggle('closed');
});

navList.addEventListener('click', (e) => {
    const li = e.target.closest('li');
    if (!li || !li.dataset.key) return;
    const key = li.dataset.key;
    if (isTechnician && key !== 'ihbarlar' && key !== 'su-fatura') {
        alert('Teknisyen yalnızca İhbarlar bölümünü görebilir.');
        return;
    }
    navigate(key);
    if (window.innerWidth <= 900) {
        sidebar.classList.add('closed');
    }
});

document.addEventListener('DOMContentLoaded', () => {
    renderTopbar();
    renderNav();
    navigate(isTechnician ? 'ihbarlar' : 'ihbar-bildir');
});