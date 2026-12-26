const loginView=document.getElementById('loginView');
const homeView=document.getElementById('homeView');
const sectionView=document.getElementById('sectionView');
const requestPanel=document.getElementById('requestPanel');
document.getElementById('showRequest').addEventListener('click',()=>requestPanel.classList.toggle('hidden'));

document.getElementById('requestForm').addEventListener('submit',e=>{
  e.preventDefault();
  document.getElementById('requestMessage').textContent='تم تسجيل الطلب في هذا النموذج التجريبي فقط. عند ربط قاعدة البيانات سيصل الطلب إلى الإدارة للمراجعة.';
  e.target.reset();
});

// تسجيل الدخول هنا تجريبي فقط، ولا توجد مصادقة حقيقية بعد.
document.getElementById('loginForm').addEventListener('submit',e=>{
  e.preventDefault();
  alert('هذه نسخة تصميم تجريبية. لم يتم تفعيل الحسابات أو تسجيل الدخول الحقيقي بعد.');
});

const sections={
 news:['أخبار وإعلانات','آخر أخبار القرية والإعلانات الرسمية والتنبيهات.'],
 fund:['صندوق الغُرم','معلومات الصندوق والتقارير العامة بعد اعتماد صلاحيات الإدارة.'],
 projects:['مشاريع القرية','متابعة مشاريع المدرسة والملعب والطرق والمياه وغيرها.'],
 aid:['المساعدات الإنسانية','قناة خاصة لاستقبال الحالات والطلبات بسرية.'],
 events:['المناسبات','إعلانات المناسبات الاجتماعية والاجتماعات.'],
 directory:['دليل الأهالي','دليل اختياري للأهالي والمهن ووسائل التواصل بموافقة أصحابها.'],
 map:['خريطة القرية','مواقع الخدمات والمرافق والمشاريع في القرية.'],
 ideas:['المقترحات والشكاوى','إرسال المقترحات والبلاغات ومتابعة حالتها.']
};
document.querySelectorAll('[data-section]').forEach(btn=>btn.addEventListener('click',()=>{
 const item=sections[btn.dataset.section];
 document.getElementById('sectionTitle').textContent=item[0];
 document.getElementById('sectionDescription').textContent=item[1];
 homeView.classList.add('hidden');loginView.classList.add('hidden');sectionView.classList.remove('hidden');
}));
document.getElementById('backButton').addEventListener('click',()=>{sectionView.classList.add('hidden');homeView.classList.remove('hidden')});
document.getElementById('logoutButton').addEventListener('click',()=>{homeView.classList.add('hidden');loginView.classList.remove('hidden')});
if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));}
