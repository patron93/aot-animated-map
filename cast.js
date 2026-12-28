// Участники. Сторона задаёт цвет маркера: scouts, marley, titans, walls, yeager, world.
window.SIDES = {
  scouts: ['Разведкорпус и друзья', '#1c6b4a'], marley: ['Воины и Марлия', '#b3322b'], titans: ['Титаны', '#6d4a9c'],
  walls: ['Люди стен и власти', '#1f5fa8'], yeager: ['Йегеристы', '#33312e'], world: ['Союзы и другие страны', '#a85a00'],
};
window.CAST = Object.fromEntries(`
scouts: eren Эрен Йегер, mikasa Микаса Аккерман, armin Армин Арлерт, levi Леви Аккерман, erwin Эрвин Смит, hange Ханджи Зоэ, jean Жан Кирштейн, connie Конни Спрингер, sasha Саша Браус, historia Хистория Рейсс, floch Флок Форстер, moblit Моблит Бернер, mike Мик Закариас, nanaba Нанаба, gelgar Гелгар, marco Марко Ботт, squad-34 34-й отряд, survey-corps Разведкорпус, squad-levi Отряд Леви, squad-levi-old Первый отряд Леви, squad-hange Отряд Ханджи, squads-dmk Отряды Дирка Марлен и Клауса, recruits Новобранцы, trainees-104 104-й кадетский
marley: reiner Райнер Браун, bertolt Бертольд Гувер, annie Энни Леонхарт, marcel Марсель Галлиард, zeke Зик Йегер, pieck Пик Фингер, porco Порко Галлиард, gabi Габи Браун, falco Фалько Грайс, colt Кольт Грайс, magath Тео Магат, willy Вилли Тайбер, lara Лара Тайбер, marley-army Армия Марлии, liberio-eldians Элдийцы Либерио
titans: ymir Имир, dina Дина Фриц, pure-titans Чистые титаны, beast-army Титаны Зика, wall-titans Титаны стен, ymir-founder Имир Прародительница
walls: grisha Гриша Йегер, kruger Эрен Крюгер, carla Карла Йегер, hannes Ханнес, shadis Кис Шадис, refugees Беженцы, frieda Фрида Рейсс, rod Род Рейсс, garrison Гарнизон, dimo Димо Ривз, townsfolk Жители, weilman Китц Вельман, ian Ян Дитрих, rico Рико Бржеская, mitabi Митаби Ярнах, pixis Дот Пиксис, zackly Дариус Закклай, nick Пастор Ник, kaya Кая, military-police Военная полиция, sannes Джел Саннес, kenny Кенни Аккерман, kenny-squad Отряд Кенни, hitch Хитч Дрейс, marlowe Марло Фройденберг, nile Найл Док
yeager: yeagerists Йегеристы, yelena Елена
world: onyankopon Оньянкопон, niccolo Николо, kiyomi Киёми Азумабито, azumabito Клан Азумабито, mid-east Ближневосточный союз, global-fleet Мировой флот, alliance Союз против Гула
`.trim().split('\n').flatMap(l => { const [side, rest] = l.split(': '); return rest.split(', ').map(s => { const i = s.indexOf(' '); return [s.slice(0, i), { name: s.slice(i + 1), side }]; }); }));
