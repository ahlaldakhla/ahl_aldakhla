
const SUPABASE_URL = 'https://zvjwzyyjlyoxppxiqrzg.supabase.co';
const SUPABASE_KEY = 'sb_publishable_ligWdxdAM1LHrZcer2rywg_y923x25o';

const loginView = document.getElementById('loginView');
const homeView = document.getElementById('homeView');
const sectionView = document.getElementById('sectionView');
const requestPanel = document.getElementById('requestPanel');

document.getElementById('showRequest').addEventListener('click', () => {
  requestPanel.classList.toggle('hidden');
});

// إرسال طلب إنشاء حساب إلى Supabase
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
    message.textContent = 'يرجى تعبئة جميع الحقول المطلوبة.';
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
    console.error('Registration error:', error);
    message.textContent =
      'تعذر إرسال الطلب حاليًا. يرجى المحاولة لاحقًا.';
  } finally {
    button.disabled = false;
  }
});

// تسجيل الدخول لم يُفعّل بعد
document.getElementById('loginForm').addEventListener('submit', (e) => {
  e.preventDefault();

  alert('تسجيل الدخول غير مفعّل حاليًا. سيتم تفعيله بعد اعتماد العضوية وإعداد المصادقة الآمنة.');
});

// أقسام التطبيق
const sections = {
  news: ['أخبار وإعلانات', 'آخر أخبار القرية والإعلانات الرسمية والتنبيهات.'],
  fund: ['صندوق الغُرم', 'معلومات الصندوق والتقارير العامة بعد اعتماد صلاحيات الإدارة.'],
  projects: ['مشاريع القرية', 'متابعة مشاريع المدرسة والملعب والطرق والمياه وغيرها.'],
  aid: ['المساعدات الإنسانية', 'قناة خاصة لاستقبال الحالات والطلبات بسرية.'],
  events: ['المناسبات', 'إعلانات المناسبات الاجتماعية والاجتماعات.'],
  directory: ['دليل الأهالي', 'دليل اختياري للأهالي والمهن ووسائل التواصل بموافقة أصحابها.'],
  map: ['خريطة القرية', 'مواقع الخدمات والمرافق والمشاريع في القرية.'],
  ideas: ['المقترحات والشكاوى', 'إرسال المقترحات والبلاغات ومتابعة حالتها.']
};

document.querySelectorAll('[data-section]').forEach(btn => {
  btn.addEventListener('click', () => {
    const item = sections[btn.dataset.section];
    if (!item) return;

    document.getElementById('sectionTitle').textContent = item[0];
    document.getElementById('sectionDescription').textContent = item[1];

    homeView.classList.add('hidden');
    loginView.classList.add('hidden');
    sectionView.classList.remove('hidden');
  });
});

// العودة للرئيسية
document.getElementById('backButton').addEventListener('click', () => {
  sectionView.classList.add('hidden');
  homeView.classList.remove('hidden');
});

// تسجيل الخروج
document.getElementById('logoutButton').addEventListener('click', () => {
  homeView.classList.add('hidden');
  loginView.classList.remove('hidden');
});

// تشغيل التطبيق كتطبيق ويب قابل للتثبيت
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
