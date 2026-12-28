
const SUPABASE_URL = 'https://zvjwzyyjlyoxppxiqrzg.supabase.co';
const SUPABASE_KEY = 'sb_publishable_ligWdxdAM1LHrZcer2rywg_y923x25o';

let accessToken = null;
let currentUser = null;
let isAdmin = false;

const loginView = document.getElementById('loginView');
const homeView = document.getElementById('homeView');
const sectionView = document.getElementById('sectionView');
const requestPanel = document.getElementById('requestPanel');

const apiHeaders = () => ({
  'Content-Type': 'application/json',
  'apikey': SUPABASE_KEY,
  'Authorization': `Bearer ${accessToken}`
});

// إرسال طلب إنشاء حساب
document.getElementById('showRequest').addEventListener('click', () => {
  requestPanel.classList.toggle('hidden');
});

document.getElementById('requestForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const form = e.target;
  const message = document.getElementById('requestMessage');
  const button = form.querySelector('button[type="submit"]');

  const full_name = document.getElementById('fullName').value.trim();
  const username = document.getElementById('newUsername').value.trim();
  const contact_method = document.getElementById('contact').value.trim();
  const note = document.getElementById('note').value.trim();

  if (!full_name || !username || !contact_method) {
    message.textContent = 'يرجى تعبئة الحقول المطلوبة.';
    return;
  }

  message.textContent = 'جارٍ إرسال طلبك...';
  button.disabled = true;

  try {
    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/registration_requests`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': SUPABASE_KEY,
          'Authorization': `Bearer ${SUPABASE_KEY}`,
          'Prefer': 'return=minimal'
        },
        body: JSON.stringify({
          full_name,
          username,
          contact_method,
          note,
          status: 'pending'
        })
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'تعذر إرسال الطلب');
    }

    message.textContent =
      'تم إرسال طلبك بنجاح. طلبك الآن قيد مراجعة الإدارة.';
    form.reset();

  } catch (error) {
    console.error(error);
    message.textContent =
      'تعذر إرسال الطلب حاليًا. يرجى المحاولة لاحقًا.';
  } finally {
    button.disabled = false;
  }
});

// تسجيل الدخول الحقيقي
document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const email = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;
  const button = e.target.querySelector('button[type="submit"]');

  button.disabled = true;
  button.textContent = 'جارٍ تسجيل الدخول...';

  try {
    const response = await fetch(
      `${SUPABASE_URL}/auth/v1/token?grant_type=password`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': SUPABASE_KEY
        },
        body: JSON.stringify({
          email,
          password
        })
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error('البريد الإلكتروني أو كلمة المرور غير صحيحة.');
    }

    accessToken = result.access_token;
    currentUser = result.user;

    // التحقق من صلاحية المسؤول
    const adminResponse = await fetch(
      `${SUPABASE_URL}/rest/v1/rpc/is_app_admin`,
      {
        method: 'POST',
        headers: apiHeaders(),
        body: '{}'
      }
    );

    if (!adminResponse.ok) {
      throw new Error('تعذر التحقق من صلاحيات الحساب.');
    }

    isAdmin = await adminResponse.json();

    loginView.classList.add('hidden');
    sectionView.classList.add('hidden');
    homeView.classList.remove('hidden');

    if (isAdmin === true) {
      showAdminPanel();
    } else {
      removeAdminPanel();
    }

  } catch (error) {
    alert(error.message || 'حدث خطأ أثناء تسجيل الدخول.');
    accessToken = null;
    currentUser = null;
    isAdmin = false;
  } finally {
    button.disabled = false;
    button.textContent = 'تسجيل الدخول';
  }
});

// إنشاء لوحة الإدارة
function removeAdminPanel() {
  document.getElementById('adminPanel')?.remove();
}

function showAdminPanel() {
  removeAdminPanel();

  const panel = document.createElement('section');
  panel.id = 'adminPanel';
  panel.className = 'updates';
  panel.innerHTML = `
    <div class="section-heading">
      <h2>إدارة طلبات التسجيل</h2>
      <span class="tag">الإدارة</span>
    </div>
    <button type="button" class="primary" id="refreshRequests">
      تحديث الطلبات
    </button>
    <div id="adminRequests" class="empty-state">
      جارٍ تحميل الطلبات...
    </div>
  `;

  homeView.appendChild(panel);

  document.getElementById('refreshRequests')
    .addEventListener('click', loadRequests);

  loadRequests();
}

// عرض طلبات التسجيل
async function loadRequests() {
  const container = document.getElementById('adminRequests');
  if (!container || !isAdmin) return;

  container.textContent = 'جارٍ تحميل الطلبات...';

  try {
    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/registration_requests?select=id,full_name,username,contact_method,note,status,created_at&order=created_at.desc`,
      { headers: apiHeaders() }
    );

    if (!response.ok) {
      throw new Error('تعذر تحميل الطلبات.');
    }

    const requests = await response.json();
    container.replaceChildren();

    if (!requests.length) {
      container.textContent = 'لا توجد طلبات تسجيل حتى الآن.';
      return;
    }

    requests.forEach((request) => {
      const card = document.createElement('article');
      card.className = 'empty-state';

      const name = document.createElement('h3');
      name.textContent = request.full_name;

      const details = document.createElement('p');
      details.textContent =
        `اسم المستخدم: ${request.username} | التواصل: ${request.contact_method}`;

      const note = document.createElement('p');
      note.textContent = `ملاحظة: ${request.note || 'لا توجد'}`;

      const status = document.createElement('p');
      status.textContent = `الحالة: ${request.status}`;

      card.append(name, details, note, status);

      if (request.status === 'pending') {
        const approve = document.createElement('button');
        approve.type = 'button';
        approve.className = 'primary';
        approve.textContent = 'قبول الطلب';
        approve.addEventListener('click', () =>
          updateRequest(request.id, 'approved')
        );

        const reject = document.createElement('button');
        reject.type = 'button';
        reject.className = 'text-button';
        reject.textContent = 'رفض الطلب';
        reject.addEventListener('click', () =>
          updateRequest(request.id, 'rejected')
        );

        card.append(approve, reject);
      }

      container.appendChild(card);
    });

  } catch (error) {
    container.textContent = error.message;
  }
}

// قبول أو رفض طلب
async function updateRequest(id, status) {
  if (!isAdmin) return;

  const action = status === 'approved' ? 'قبول' : 'رفض';
  if (!confirm(`هل تريد ${action} هذا الطلب؟`)) return;

  try {
    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/registration_requests?id=eq.${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        headers: {
          ...apiHeaders(),
          'Prefer': 'return=minimal'
        },
        body: JSON.stringify({ status })
      }
    );

    if (!response.ok) {
      throw new Error('تعذر تحديث حالة الطلب.');
    }

    alert('تم تحديث حالة الطلب بنجاح.');
    loadRequests();

  } catch (error) {
    alert(error.message);
  }
}

// أقسام التطبيق
const sections = {
  news: ['أخبار وإعلانات', 'آخر أخبار القرية والإعلانات الرسمية والتنبيهات.'],
  fund: ['صندوق الغُرم', 'معلومات الصندوق والتقارير العامة.'],
  projects: ['مشاريع القرية', 'متابعة مشاريع المدرسة والملعب والطرق والمياه.'],
  aid: ['المساعدات الإنسانية', 'قناة خاصة لاستقبال الحالات والطلبات بسرية.'],
  events: ['المناسبات', 'إعلانات المناسبات الاجتماعية والاجتماعات.'],
  directory: ['دليل الأهالي', 'دليل اختياري للأهالي والمهن.'],
  map: ['خريطة القرية', 'مواقع الخدمات والمرافق والمشاريع.'],
  ideas: ['المقترحات والشكاوى', 'إرسال المقترحات والبلاغات.']
};

document.querySelectorAll('[data-section]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const item = sections[btn.dataset.section];
    if (!item) return;

    document.getElementById('sectionTitle').textContent = item[0];
    document.getElementById('sectionDescription').textContent = item[1];

    homeView.classList.add('hidden');
    sectionView.classList.remove('hidden');
  });
});

// العودة للرئيسية
document.getElementById('backButton').addEventListener('click', () => {
  sectionView.classList.add('hidden');
  homeView.classList.remove('hidden');
});

// تسجيل الخروج
document.getElementById('logoutButton').addEventListener('click', async () => {
  try {
    if (accessToken) {
      await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
        method: 'POST',
        headers: apiHeaders()
      });
    }
  } catch (error) {
    console.error('Logout error:', error);
  }

  accessToken = null;
  currentUser = null;
  isAdmin = false;

  removeAdminPanel();
  homeView.classList.add('hidden');
  sectionView.classList.add('hidden');
  loginView.classList.remove('hidden');

  document.getElementById('loginForm').reset();
});

// تشغيل التطبيق
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
