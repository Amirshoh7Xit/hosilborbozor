export const REG = ['Toshkent','Samarqand','Andijon',"Farg'ona",'Namangan','Buxoro','Xorazm','Qashqadaryo','Surxondaryo','Jizzax','Sirdaryo','Navoiy',"Qoraqalpog'iston"];
export const CAT = ['Sabzavot','Meva','Poliz',"Ko'kat"];
export const STEPS = ['Qabul qilindi','Tayyorlanmoqda',"Yo'lda",'Yetkazildi'];
export const NAMES = { potato:'Kartoshka', tomato:'Pomidor', cucumber:'Bodring', carrot:'Sabzi', onion:'Piyoz', pepper:'Bolgar qalampiri', cabbage:'Karam', eggplant:'Baqlajon', garlic:'Sarimsoq', zucchini:'Qovoqcha', mushroom:"Qo'ziqorin", apple:'Olma', greenapple:'Yashil olma', redyellow:'Qizil-sariq olma', pear:'Nok', nectarine:'Nektarin', cherry:'Gilos', whitecherry:'Oq gilos', strawberry:'Qulupnay', raspberry:'Malina', plum:"Olxo'ri", grape:'Uzum', redgrape:'Qizil uzum', melon:'Qovun', orange:'Apelsin', kiwi:'Kivi', banana:'Banan', avocado:'Avokado', papaya:'Papayya' };

export const money = n => Number(n).toLocaleString('ru-RU') + " so'm";
export const phone = p => (p ? '+998 ' + p.replace(/(\d{2})(\d{3})(\d{2})(\d{2})/, '$1 $2 $3 $4') : '');
export const when = t => {
  const d = new Date(t), p = n => String(n).padStart(2, '0');
  return `${p(d.getDate())}.${p(d.getMonth() + 1)} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
};
export const imgSrc = i => i.img || `/images/${NAMES[i.key] ? i.key : 'apple'}.jpg`;
export const good = r => !['Rad etildi', 'Bekor qilindi'].includes(r.status);
export const sum = (list, f) => list.reduce((a, x) => a + f(x), 0);

// Rasmni 600px gacha kichraytirib, JPEG qiladi (serverga yengil ketadi)
export const shrink = file => new Promise((res, rej) => {
  const url = URL.createObjectURL(file), im = new Image();
  im.onload = () => {
    const k = Math.min(1, 600 / Math.max(im.width, im.height)), c = document.createElement('canvas');
    c.width = im.width * k; c.height = im.height * k;
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    URL.revokeObjectURL(url);
    res(c.toDataURL('image/jpeg', 0.75));
  };
  im.onerror = () => rej(new Error('Rasm ochilmadi'));
  im.src = url;
});
