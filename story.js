// Хронология карты. Строка S: арка. E: событие. M: перемещение.
// S|id|название|главы|годы|ссылки
// E|порядок|id|название|текст|место|участники|главы|год|проверка|примечание|битва
// M|порядок|id|название|участники|откуда>куда|способ|главы|путь (approx или assumed)|проверка|примечание
window.STORY = `
S|prehistory|Предыстория|86-89|743-843|timeline,shig-arc
E|1|great-war-end|Конец Великой войны титанов|Король Карл Фриц переносит столицу Элдии на Парадиз и укрывается за тремя стенами. Большая часть континента остаётся Марлии.|world-paradis||86|743|c|
M|1|karl-exodus|Переселение на Парадиз|refugees|liberio>world-paradis|unknown|86|assumed|c|Откуда именно шли люди, не показано
E|2|grisha-faye|Гриша и Фэй выходят из гетто|Дети покидают зону без разрешения. Фэй находят мёртвой на следующий день.|liberio|grisha|86|817|c|
E|3|restorationists-betrayed|Арест реставраторов|Зик выдаёт родителей властям Марлии. Реставраторов отправляют на Парадиз.|liberio|grisha,dina,zeke|86|832|c|
M|3|grisha-exile|Высылка реставраторов|grisha,dina|liberio>borderline|ship|86,87|assumed|c|
E|4|kruger-owl|Крюгер раскрывает себя|На границе Парадиза Дину превращают в титана. Крюгер уничтожает корабль и отдаёт Грише силу Атакующего.|borderline|kruger,grisha,dina|87,88|832|c|
M|5|grisha-to-walls|Гриша доходит до стен|grisha|borderline>maria-south|foot|71,88|assumed|c|
M|6|shadis-brings-grisha|Шадис приводит Гришу в город|shadis,grisha|maria-south>shiganshina|horse|71|assumed|c|Способ передвижения предположительный
S|fall|Падение Стены Мария|1-2|845|fall
M|1|warriors-to-paradis|Воины отправляются на Парадиз|reiner,bertolt,annie,marcel|liberio>borderline|ship|95|assumed|c|
E|2|marcel-death|Гибель Марселя|Ночью титан Имир съедает Марселя, спасшего Райнера. Имир возвращает человеческий облик.|maria-south|marcel,ymir,reiner|95|845|c|Место на пути к стене не уточнено
M|3|warriors-to-shiganshina|Воины идут к Шиганшине|reiner,bertolt,annie|maria-south>shiganshina|foot|96|assumed|c|
M|3|annie-lures|Энни ведёт титанов к стене|annie,pure-titans|maria-south>shiganshina|titan|96|assumed|c|
E|3|scouts-return-845|Разведкорпус возвращается с потерями|Из более чем ста человек возвращаются меньше двадцати.|shiganshina|shadis,survey-corps|1|845, утро|c|
M|3|scouts-return-845-m|Возвращение разведки|shadis,survey-corps|maria-south>shiganshina|horse|1|assumed|c|
M|4|grisha-to-chapel|Гриша едет к Рейссам|grisha|shiganshina>reiss-chapel|unknown|1,63,121|assumed|c|
E|5|outer-gate-breach|Колосс пробивает внешние ворота|Титаны входят в Шиганшину.|outer-gate|bertolt|1,2|845, день|c||fall-of-maria
E|6|carla-death|Гибель Карлы|Ханнес уносит детей. Карлу съедает улыбающийся титан.|yeager-house|carla,eren,mikasa,hannes,dina|2|845, день|c||fall-of-maria
E|7|inner-gate-breach|Бронированный пробивает внутренние ворота|Стена Мария потеряна.|inner-gate|reiner|2,96|845, день|c||fall-of-maria
M|7-8|evacuation-845|Эвакуация в Стену Роза|refugees,eren,mikasa,armin|shiganshina>trost|boat|2|assumed|c|Лодка подтверждена, прибытие в Трост - предположение
E|8|chapel-massacre|Гриша отнимает Прародителя|Гриша съедает Фриду и убивает семью. Род спасается.|c-altar|grisha,frieda,rod|63,121|845, вечер|c|Время суток - предположение
M|9|grisha-returns|Гриша ищет Эрена|grisha|reiss-chapel>refugee-camp|unknown|71|assumed|c|
M|10|grisha-eren-forest|Гриша уводит Эрена в лес|grisha,eren|refugee-camp>forest-grisha|foot|71|assumed|c|
E|11|eren-inherits|Эрен получает силу титанов|Гриша вводит сыворотку, и Эрен съедает отца. Шадис находит мальчика без сознания.|forest-grisha|grisha,eren,shadis|62,71|845|c|
M|12|shadis-carries-eren|Шадис относит Эрена в лагерь|shadis,eren|forest-grisha>refugee-camp|foot|71|assumed|c|
M|12|warriors-refugees|Воины среди беженцев|reiner,bertolt,annie|shiganshina>refugee-camp|unknown|96|assumed|c|
S|years-between|Между битвами: 846-850|2-3|846-850|timeline,annie
E|1|maria-reclaim|Поход за Стену Мария|Власти отправляют беженцев отбивать землю. Погибает около пятой части населения.|trost|refugees|2|846|c|Маршрут похода не показан
E|2|enlist-104|Набор в 104-й кадетский корпус|Эрен, Микаса, Армин и воины начинают учёбу.|training-104|trainees-104,reiner,bertolt,annie|3,96|847|c|
M|2|eren-to-training|Друзья едут на учёбу|eren,mikasa,armin|refugee-camp>training-104|unknown|2,3|assumed|c|
M|2|warriors-to-training|Воины едут на учёбу|reiner,bertolt,annie|refugee-camp>training-104|unknown|96|assumed|c|
M|3|annie-capital-spy|Вылазки Энни в столицу|annie|training-104>mitras>training-104|unknown|96,97|assumed|c|Повторялось; одна из встреч с Кенни
E|4|graduation|Выпуск 104-го|Вечер перед нападением на Трост.|trost|trainees-104|3|850|c|
M|4|to-trost-850|Кадеты в Тросте к выпуску|trainees-104,eren,mikasa,armin,reiner,bertolt,annie|training-104>trost|unknown|3|assumed|i|
S|trost|Битва за Трост|3-18|850|trost
M|1|scouts-leave-trost|Разведкорпус уходит в вылазку|erwin,levi,hange,survey-corps|trost>maria-land|horse|extra:Captain Levi|assumed|c|Как далеко ушли, неизвестно
E|2|trost-breach|Колосс пробивает ворота Троста|Эрен атакует его на стене, но Бертольд исчезает.|t-south-gate|bertolt,eren|3,4|850|c||battle-trost
M|3|garrison-front|Гарнизон идёт на передовую|garrison|t-north-in>t-vanguard|odm|4|approx|c|
M|3|cadets-middle|Кадеты занимают среднюю линию|trainees-104,jean,connie,sasha|t-north-in>t-middle|odm|4|approx|c|
M|3|mikasa-rear|Микасу отправляют в тыл|mikasa|t-middle>t-north-in|odm|4|approx|c|Элита Гарнизона прикрывает эвакуацию
M|3-6|trost-evacuation|Жители уходят через северные ворота|townsfolk|t-middle>t-north-in>t-north-gate>t-camp|foot|4,5,6|approx|c|
E|3|trost-lines|Оборона и эвакуация|Гарнизон впереди, кадеты в середине, Микаса в тылу у северных ворот.|t-middle|garrison,trainees-104,mikasa|4|850|c||battle-trost
M|4|titans-in-trost|Титаны идут через пролом|pure-titans|t-south-gate>t-south-in>t-vanguard|titan|4|approx|c|
M|4|squad34-forward|34-й отряд выдвигается вперёд|eren,armin,squad-34|t-middle>t-roofs34|odm|4|approx|c|
E|4|eren-eaten|Гибель 34-го отряда|Эрен спасает Армина и сам попадает в пасть титана.|t-roofs34|eren,armin,squad-34,pure-titans|4|850|c||battle-trost
E|5|north-gate-jam|Затор у северных ворот|Микаса убивает титана и заставляет Димо Ривза освободить проход.|t-north-in|mikasa,dimo,townsfolk|5,6|850|c||battle-trost
M|6|mikasa-search|Микаса ищет Эрена|mikasa|t-north-in>t-fall|odm|6,7|approx|c|По дороге она узнаёт о его гибели, и у неё кончается газ
E|6|unknown-titan|Титан против титанов|Неизвестный титан спасает Микасу и бьёт других титанов.|t-fall|mikasa,armin,connie,eren|6,7|850|c||battle-trost
M|7|jean-to-depot|Жан ведёт кадетов к складу|jean,sasha,trainees-104|t-middle>t-depot|odm|7|approx|c|
M|7|trio-to-depot|Микаса, Армин и Конни идут к складу|mikasa,armin,connie|t-fall>t-depot|odm|7,8|approx|c|
M|7|titan-eren-depot|Титан Эрена пробивается к складу|eren|t-fall>t-depot|titan|7,8|approx|c|
E|7|depot-assault|Штурм склада с газом|Кадеты прорываются к штабу за титаном Эрена.|t-depot|trainees-104,eren,jean,armin,mikasa|7,8|850|c||battle-trost
E|8|depot-inside|Семь титанов внутри склада|Армин придумывает засаду с подъёмника. Кадеты очищают хранилище и заправляются.|t-depot|armin,mikasa,jean,connie,sasha,reiner,bertolt,annie|8,9|850|c||battle-trost
M|9|cadets-leave|Кадеты уходят за стену|trainees-104,jean,connie,sasha,reiner,bertolt,annie|t-depot>t-wall-n|odm|9,10|approx|c|
M|9|eren-to-garrison|Эрена выносят к Гарнизону|eren,mikasa,armin|t-depot>t-square|foot|9,10|assumed|c|Точное место не описано, известно только, что на севере района
E|9|eren-emerges|Эрен выходит из титана|Гарнизон стреляет по троим друзьям. Пиксис останавливает расправу.|t-square|eren,mikasa,armin,weilman,garrison,pixis|9,10,11,12|850|c||battle-trost
M|10|to-pixis|Пиксис забирает троих на стену|pixis,eren,mikasa,armin|t-square>t-wall-n|unknown|12|approx|c|
E|10|pixis-plan|План Армина|Эрен должен закрыть пролом валуном. Пиксис уговаривает солдат вернуться в район.|t-wall-n|armin,pixis,eren,garrison|12|850|c||battle-trost
M|11|lure-units|Отряды отвлекают титанов|garrison,trainees-104,jean,connie,annie|t-wall-n>t-lure|odm|12,13|approx|c|
M|11|titans-lured|Титаны собираются в дальнем углу|pure-titans|t-vanguard>t-roofs34>t-lure|titan|12,13|approx|c|
M|11|eren-to-boulder|Эрена ведут к валуну|eren,mikasa,ian,rico,mitabi|t-wall-n>t-boulder|odm|12|approx|c|
E|11|eren-loses-control|Эрен теряет контроль|Титан Эрена бьёт в сторону Микасы и замирает. Рико пускает красную ракету.|t-boulder|eren,mikasa,ian,rico,mitabi|12,13|850|c||battle-trost
E|12|marco-death|Гибель Марко|Марко слышит разговор воинов. Они отнимают у него УПМ и оставляют титану.|t-marco|marco,reiner,bertolt,annie|77|850|c|Во время операции с валуном; точное место не описано|battle-trost
M|13|armin-to-boulder|Армин спешит к Эрену|armin|t-lure>t-boulder|odm|13|approx|c|
E|13|armin-wakes-eren|Армин будит Эрена|Армин зовёт его, пока отряд сдерживает титанов вокруг.|t-boulder|armin,eren,mikasa,ian,rico,mitabi|13|850|c||battle-trost
M|14|boulder-carried|Эрен несёт валун к пролому|eren|t-boulder>t-south-in>t-south-gate|titan|14|approx|c|
M|14|boulder-guard|Группа прикрывает Эрена|mikasa,armin,ian,rico,mitabi|t-boulder>t-south-in|foot|14|approx|c|
E|14|boulder|Эрен закрывает пролом валуном|Группа сопровождения несёт тяжёлые потери, Ян и Митаби погибают. Рико пускает жёлтую ракету.|t-south-in|eren,armin,mikasa,rico|14|850|c||battle-trost
M|15|scouts-return-trost|Разведкорпус возвращается|erwin,hange,survey-corps|maria-land>trost|horse|14|assumed|c|
E|15|levi-arrives|Леви приходит на помощь|Леви убивает титанов рядом с Эреном, Микасой и Армином.|t-south-in|levi,eren,mikasa,armin|14|850|c||battle-trost
E|16|trost-cleared|Очистка Троста|Зачистка идёт остаток дня и следующий день. Двух титанов берут живыми.|t-lure|levi,survey-corps,garrison|14,18|850|c||battle-trost
S|trial|Суд над Эреном и новый отряд|18-21|850|trost,exp57
M|1|eren-to-court|Эрена держат под зданием суда|eren|trost>mitras|unknown|18,19|assumed|c|Источники помещают подземелье в столицу
E|2|trial-eren|Суд над Эреном|Эрена передают Разведкорпусу под надзор Леви.|mitras|eren,levi,erwin,zackly|19|850|c|Через несколько дней после Троста
M|3|eren-to-castle|Эрен едет в старый замок|eren,levi,squad-levi-old|mitras>sc-castle|horse|19,20|assumed|c|
E|4|sonny-bean|Убийство Сонни и Бина|Энни убивает двух пойманных титанов.|trost|annie,hange|20|850|p|Одни источники называют только Энни, другой пишет, что с ней был Райнер. Где держали титанов, не названо
E|5|recruits-join|104-й вступает в Разведкорпус|21 кадет, включая Райнера и Бертольда.|trost|jean,connie,sasha,reiner,bertolt,armin,mikasa,historia,ymir|21|850|c|
M|6|castle-to-karanes|Сбор к вылазке|levi,eren,squad-levi-old|sc-castle>karanes|horse|21,22|assumed|i|
S|exp57|57-я вылазка|22-30|850|exp57
M|1|exp57-out|Выход из Каранеса|survey-corps,erwin,levi,eren,mikasa,armin,jean,reiner|karanes>right-flank|horse|22|approx|c|Раннее утро
M|1|annie-approach|Женская особь ведёт титанов на правый фланг|annie,pure-titans|maria-land>right-flank|titan|22,23|assumed|c|Откуда она пришла, не показано
M|2|annie-strikes|Женская особь идёт к Армину|annie|e-right>e-armin|titan|22|approx|c|
E|2|right-flank-destroyed|Разгром правого фланга|Женская особь ищет Эрена и щадит Армина. Райнер вырывается из её руки.|e-armin|annie,armin,reiner,jean|22,23|850|c||exp57-battle
E|2.5|horses-57|Помощь на правом фланге|После встречи с Женской особью лошадей не хватает. Хистория, тогда ещё Криста, приводит их Армину, Жану и Райнеру.|e-armin|historia,armin,jean,reiner|23,24|850|p|Источники называют главу 23 или 24
M|3|exp57-turn|Поворот к лесу|survey-corps,erwin,levi,eren,mikasa,squad-levi-old|right-flank>forest-57|horse|24|approx|c|Примерно через час после выхода
M|3|annie-to-forest|Погоня за Эреном|annie|right-flank>forest-57|titan|24,25|approx|c|
M|3.3|column-to-forest|Центр колонны входит в лес|erwin,levi,eren,squad-levi-old,hange|e-center>e-edge>e-path|horse|24|approx|c|
M|3.3|annie-follows|Женская особь догоняет отряд Леви|annie|e-armin>e-edge>e-path|titan|24,25|approx|c|
E|3.3|forest-guard|Оцепление на опушке|Остальные ждут на деревьях и не пускают титанов в лес. Армин и Жан догадываются о плане Эрвина.|e-edge|armin,jean,mikasa,survey-corps|24,25|850|c|
M|4|lure-to-trap|Отряд Леви заманивает её в ловушку|levi,eren,squad-levi-old|e-path>e-trap|horse|25,26|approx|c|
M|4|annie-to-trap|Женская особь бежит за Эреном|annie|e-path>e-trap|titan|25,26|approx|c|
E|4|trap-forest|Ловушка в лесу|Эрен решает не превращаться и довериться отряду. Женскую особь удерживают тросами.|e-trap|erwin,levi,annie,hange|26|850|c||exp57-battle
M|4.5|titans-to-trap|На крик сбегаются титаны|pure-titans|e-south>e-trap|titan|27|assumed|c|С какой стороны они пришли, показано условно
E|4.5|annie-slips|Энни ускользает|Титаны съедают тело Женской особи. Энни уходит незамеченной.|e-trap|annie,erwin,levi|27|850|c||exp57-battle
M|5|levi-squad-back|Отряд Леви отходит|eren,squad-levi-old|e-trap>e-attack|odm|27,28|approx|c|
M|5|annie-disguised|Энни догоняет их в форме разведки|annie|e-trap>e-attack|odm|28|approx|c|
E|5|squad-levi-death|Гибель отряда Леви|Гюнтер, Эльд, Петра и Оруо погибают.|e-attack|squad-levi-old,annie,eren|28|850|c||exp57-battle
M|5.5|duel-moves|Бой уходит глубже в лес|eren,annie|e-attack>e-duel|titan|29|assumed|c|
E|5.5|eren-vs-annie-57|Эрен против Женской особи|Эрен проигрывает. Она вырывает его из тела титана и уносит.|e-duel|eren,annie|29|850|c||exp57-battle
M|6|annie-carries|Женская особь уносит Эрена|annie,eren|e-duel>e-rescue|titan|29,30|approx|c|
M|6|mikasa-chases|Микаса бросается в погоню|mikasa|e-edge>e-duel>e-rescue|odm|29,30|approx|c|
M|6|levi-chases-57|Леви догоняет их|levi|e-trap>e-rescue|odm|30|approx|c|
E|6|eren-rescued-57|Леви и Микаса отбивают Эрена|Леви получает травму ноги.|e-rescue|levi,mikasa,eren,annie|30|850|c||exp57-battle
M|6.5|back-to-column|Эрена несут к колонне|levi,mikasa,eren|e-rescue>e-camp|odm|30|assumed|c|
M|7|exp57-back|Отступление в Каранес|survey-corps,erwin,levi,eren,mikasa,armin,jean,reiner|forest-57>karanes|horse|30|approx|c|Возвращение около полудня
M|8|annie-back-stohess|Энни возвращается в Стохес|annie|forest-57>stohess|unknown|31|assumed|c|
S|stohess|Рейд в Стохесе|31-34|850|stohess
M|1|convoy-stohess|Конвой в столицу|survey-corps,erwin,levi,jean|karanes>stohess|horse|31,34|approx|m|Жан едет под видом Эрена
M|1|recruits-isolated|104-й увозят на изолированную базу|mike,reiner,bertolt,connie,sasha,historia,ymir|karanes>base-104|horse|34|assumed|c|
M|2|annie-led|Друзья ведут Энни к подземному ходу|annie,armin,eren,mikasa|s-street>s-passage|foot|31|approx|c|
E|2|annie-cornered|Энни у подземного хода|Армин выманивает её. Энни превращается.|s-passage|annie,armin,eren,mikasa|31,32|850|c||battle-stohess
M|3|into-tunnel|Отход под землю|eren,mikasa,armin|s-passage>s-tunnel|foot|32|approx|c|
E|3|tunnel-trap|Ловушка под землёй|Энни проламывает свод. Эрен не сразу может превратиться, потом вырывается наружу.|s-tunnel|eren,mikasa,armin,annie|32|850|c||battle-stohess
M|4|annie-runs|Энни бежит через город|annie|s-tunnel>s-church>s-field|titan|33|approx|c|
M|4|eren-chases|Эрен гонится за ней|eren|s-tunnel>s-church|titan|33|approx|c|
E|4|church-hit|Удар по церкви|Титан Энни проламывает крышу во время службы. Пастор Ник выживает.|s-church|nick,annie,eren|33|850|c||battle-stohess
M|5|scouts-stohess-chase|Разведчики преследуют Энни|hange,mikasa,survey-corps|s-church>s-field|odm|33|approx|c|
E|5|stohess-fight|Бой Эрена и Женской особи|Бой идёт по улицам города. Эрен теряет ногу, но удерживает Энни.|s-field|eren,annie,hange,armin|32,33|850|c||battle-stohess
M|6|annie-climbs|Энни лезет на Стену Сина|annie|s-field>s-wall|titan|33|approx|c|
M|6|mikasa-up|Эрен подбрасывает Микасу к Энни|mikasa|s-field>s-walltop|thrown|33|approx|c|
E|6|annie-crystal|Энни в кристалле|Микаса сбивает её со Стены Сина. Энни закрывается кристаллом.|s-wall|annie,mikasa,eren|33|850|c||battle-stohess
E|7|titan-in-wall|Титан внутри стены|Через пролом виден колоссальный титан. Ник требует закрыть его от солнца.|s-walltop|hange,nick,mikasa|33,34|850|c|
S|utgard|Титаны в Стене Роза и Утгард|34-41|850|clash,utgard,ragako
E|1|ragako-turned|Жители Рагако превращены|Зик превращает жителей деревни в титанов.|ragako|zeke,pure-titans|35,51,110|850|c|Показано не напрямую: объяснение даётся позже
M|2|ragako-titans-north|Титаны идут от Рагако|pure-titans,zeke|ragako>base-104|titan|35|assumed|i|Титаны шли со стороны деревни, путь самого Зика не показан
E|3|mike-death|Мик против Звероподобного|Мик прикрывает отход, Звероподобный останавливает его.|base-104|mike,zeke|35|850|c|
M|3|team-sasha|Северная группа|sasha|base-104>dauper|horse|36|approx|c|Около пяти часов до деревни
M|3|team-connie|Южная группа|connie,reiner,bertolt,gelgar|base-104>ragako|horse|37|approx|c|До деревни добрались через девять часов после тревоги
M|3|team-nanaba|Западная группа|nanaba,historia,ymir|base-104>rose-wall-utgard|horse|37,38|assumed|m|Сторона света указана по памяти
M|3|messenger-thomas|Гонец к Эрвину|survey-corps|base-104>ehrmich>stohess|horse|34,36|approx|c|
E|4|sasha-village|Саша спасает девочку|Саша отбивается от титана луком и встречает отца.|dauper|sasha,kaya|36|850|c|
E|5|ragako-empty|Пустая Рагако|В доме Конни лежит титан, который не может ходить.|ragako|connie,reiner,bertolt|37|850|c|
M|5|hange-ehrmich|Ханджи и Эрен едут в Эрмих|hange,levi,eren,mikasa,armin,nick|stohess>ehrmich|cart|37|approx|c|Шестнадцать часов после тревоги
M|6|connie-to-utgard|Поиск пролома вдоль стены|connie,reiner,bertolt,gelgar|ragako>rose-wall-utgard>utgard|horse|38|approx|c|
M|6|nanaba-to-utgard|Группы укрываются в замке|nanaba,historia,ymir|rose-wall-utgard>utgard|horse|38|approx|c|
M|7|connie-at-castle|Группа Конни входит в замок|connie,reiner,bertolt|u-west>u-yard|horse|38|assumed|c|С какой стороны они подъехали, не описано
M|7|titans-at-castle|Ночью к замку подходят титаны|pure-titans|u-field>u-gate|titan|38|approx|c|
E|7|castle-night|Титаны у стен замка|Нанаба, Гелгар, Хенинг и Лин выходят на бой. Новобранцы без снаряжения остаются в башне.|u-yard|nanaba,gelgar,pure-titans|38,39|850, ночь|c||battle-utgard
M|8|to-tower-door|Новобранцы спускаются к двери|reiner,bertolt,connie|u-yard>u-door|foot|39|approx|c|
E|8|tower-door|Бой у двери башни|Мелкие титаны прорываются внутрь. Райнер ранен.|u-door|reiner,bertolt,connie,historia,ymir|39|850, ночь|c||battle-utgard
M|9|beast-stones|Камни летят в башню|zeke|u-wall>u-tower|projectile|39|approx|c|Звероподобный бросает их со стороны Стены Роза
E|9|utgard-siege|Осада Утгарда|Обломки убивают Хенинга и Лин. У Нанабы и Гелгара кончаются газ и клинки, и они погибают.|u-tower|nanaba,gelgar|39,40|850, ночь|c||battle-utgard
M|9.5|zeke-over-rose|Зик уходит через Стену Роза|zeke|utgard>rose-wall-utgard>shiganshina|titan|38,40,70|assumed|c|Он перелез через стену, путь до Шиганшины не показан
M|10|ymir-jumps|Имир прыгает с башни|ymir|u-tower>u-yard|thrown|40|approx|c|
E|10|ymir-reveals|Имир превращается|Имир защищает товарищей. Криста называет настоящее имя.|u-yard|ymir,historia,pure-titans|40,41|850, рассвет|c||battle-utgard
M|11|hange-to-utgard|Отряд Ханджи приходит на помощь|hange,eren,mikasa,armin|ehrmich>utgard|horse|38,41|approx|c|
M|11.5|hange-at-castle|Разведчики врываются в замок|hange,mikasa,eren,armin,survey-corps|u-dawn>u-gate>u-yard|horse|41|approx|c|С какой стороны они пришли, не описано
E|11.5|castle-rescued|Спасение у руин|Имир обрушивает башню, чтобы остановить титанов. Отряд Ханджи добивает остальных.|u-yard|ymir,historia,hange,mikasa|41|850, рассвет|c||battle-utgard
S|clash|Похищение и спасение Эрена|42-50|850|clash
M|1|to-rose-top|Отряд поднимается на стену|hange,eren,mikasa,armin,reiner,bertolt,ymir,historia,connie,jean|utgard>rose-wall-utgard|horse|42|approx|p|Присутствие Жана в этот момент не проверено
E|2|reiner-confession|Признание Райнера|Райнер называет себя Бронированным, Бертольда Колоссом. Оба превращаются.|k-top|reiner,bertolt,eren,mikasa|42|850|c||battle-rose
M|3|armored-down|Бронированный спрыгивает со стены|reiner|k-top>k-foot|titan|42,43|approx|c|
M|3|eren-down|Эрен превращается и падает следом|eren|k-top>k-foot|titan|42,43|approx|c|
E|3|colossus-on-wall|Колосс держит стену|Он хватает Имир и ещё одного солдата. Ханджи останавливает отряд из-за пара.|k-top|bertolt,hange,armin,ymir|43|850|c||battle-rose
M|3.3|hange-down|Ханджи ведёт отряд вниз|hange,mikasa|k-top>k-foot|odm|44|approx|c|
E|3.3|eren-vs-armored|Эрен против Бронированного|Эрен побеждает в ближнем бою: Ханджи подсказывает бить по сочленениям брони.|k-foot|eren,reiner,hange,mikasa|43,44|850|c||battle-rose
E|3.6|colossus-drops|Колосс падает со стены|Райнер зовёт на помощь, и Бертольд обрушивается на всех сверху.|k-foot|bertolt,reiner,eren|44,45|850|c||battle-rose
M|4|eren-kidnapped|Эрена и Имир уносят|reiner,bertolt,eren,ymir|rose-wall-utgard>forest-clash|titan|45|assumed|c|
M|5|pursuit|Погоня Эрвина|erwin,hannes,mikasa,armin,jean,connie,historia,military-police|trost>rose-wall-utgard>forest-clash|horse|45,47|assumed|c|Основной отряд ждал на стене, Эрвин подошёл позже
E|6|forest-talk|Разговор в лесу|Эрен узнаёт, что похитители ждут ночи. Имир выбирает сторону.|k-forest|eren,ymir,reiner,bertolt|45,46|850|c|
M|6.5|scouts-to-forest|Разведка скачет к лесу|erwin,mikasa,armin,jean,connie,hannes,historia|k-start>k-edge|horse|47|approx|c|
E|6.5|ymir-takes-historia|Имир хватает Хисторию|Титан Имир проглатывает её и догоняет Бронированного.|k-edge|ymir,historia|47|850|c|
M|7|flight-from-forest|Бронированный бежит|reiner,bertolt,eren,ymir,historia|k-forest>k-edge>k-run|titan|47,48|assumed|c|
M|7|friends-chase|Друзья догоняют его верхом|mikasa,hannes,armin,jean,connie|k-edge>k-run|horse|48|approx|c|
E|7|on-armored-back|На спине Бронированного|Друзья просят Бертольда отпустить Эрена. Он отказывается.|k-run|reiner,bertolt,mikasa,armin,jean,connie|48|850|c|
M|7.5|armored-to-plain|Бронированный прорывается дальше|reiner,bertolt,eren|k-run>k-plain|titan|48|approx|c|
M|7.5|erwin-lures|Эрвин ведёт титанов навстречу|erwin,pure-titans|k-west>k-run>k-plain|horse|48,49|assumed|c|
E|8|charge-49|Атака Эрвина|Эрвин теряет руку, но освобождает Эрена.|k-plain|erwin,eren,mikasa,armin,bertolt,reiner,pure-titans|49|850|c||battle-plain
M|9|eren-mikasa-fall|Эрен и Микаса падают с лошади|eren,mikasa|k-plain>k-dina|horse|49|approx|c|
E|9|hannes-death|Гибель Ханнеса и крик Эрена|Улыбающийся титан съедает Ханнеса. Эрен впервые подчиняет титанов.|k-dina|hannes,eren,mikasa,dina|50|850|c||battle-plain
M|9.5|titans-turn|Титаны бросаются на Бронированного|pure-titans|k-dina>k-plain|titan|50|approx|c|Имир остаётся помочь Райнеру и Бертольду
M|10|scouts-retreat-50|Возвращение за Стену Роза|erwin,eren,mikasa,armin,jean,connie,historia|plain-clash>trost|horse|50,51|assumed|c|
M|10|warriors-to-shig-850|Воины уходят в Шиганшину|reiner,bertolt,ymir|plain-clash>shiganshina|titan|50|approx|c|
M|11|ymir-to-marley|Имир отправляется в Марлию|ymir|shiganshina>borderline|unknown|89,93|assumed|i|Её судьба известна из письма и поздних глав, путь не показан
S|coup|Переворот|51-61|850|royal
M|1|squad-hideout|Новый отряд Леви прячет Эрена и Хисторию|squad-levi,levi,eren,historia|trost>cabin|horse|51|assumed|c|
E|2|nick-murder|Убийство Ника|За убийством стоит Внутренняя полиция Саннеса.|trost|nick,sannes|52|850|c|Место в прочитанных источниках прямо не названо
M|3|squad-to-trost|Отряд едет в Трост|squad-levi,levi,eren,historia|cabin>trost|cart|53|assumed|c|
E|4|decoy-kidnap|Похищение двойников|Вместо Эрена и Хистории увозят Жана и Армина.|trost|jean,armin,dimo,levi|53,54|850|c|
E|5|reeves-deal|Сделка с Ривзом и захват Саннеса|Саннес выдаёт тайну: настоящая королевская семья - Рейссы.|trost|levi,hange,dimo,sannes|54,55|850|c|Место допроса не уточнено
M|6|hostages-to-stohess|Эрена и Хисторию увозят|eren,historia,kenny,rod|trost>stohess|cart|56,57,58|assumed|p|Их везли в гробах; точный маршрут не показан
E|6|dimo-death|Убийство Димо Ривза|Кенни убивает его. Разведкорпус обвиняют в убийстве.|trost|dimo,kenny|56|850|c|Убит в лесу, куда его отвёл Кенни. Точное место не названо
M|6|erwin-arrested|Эрвина везут в столицу|erwin|trost>mitras|unknown|57,60|assumed|p|Откуда именно его забрали, не проверено
M|7|squad-to-stohess|Отряд Леви следует в Стохес|levi,squad-levi|trost>stohess|unknown|57|assumed|c|
E|8|levi-vs-kenny|Леви против Кенни|Засада и бой на улицах Стохеса.|stohess|levi,kenny,kenny-squad|57,58|850|c|Глава 57 прямо называет Стохес, в пересказах аниме бой идёт в Тросте|battle-stohess-coup
M|9|squad-to-compound|Отряд ищет базу полиции|levi,squad-levi,hitch,marlowe|stohess>mp-compound|foot|59|assumed|c|Хитч и Марло попались в лесу у реки. Какой это район, источники пишут по-разному
E|9|compound-raid|Штурм базы Внутренней полиции|Эрена и Хистории там уже нет.|mp-compound|levi,squad-levi|59,60|850|p|По дороге отряду помогают Хитч и Марло|
M|9|hostages-to-chapel|Эрена и Хисторию везут в часовню|eren,historia,rod,kenny|stohess>reiss-chapel|cart|58,62|assumed|c|
E|10|coup-throne|Переворот в тронном зале|Ложная тревога о Стене Роза разоблачает дворян. Закклай арестовывает их.|mitras|erwin,pixis,zackly,nile|60,61|850|c|
S|reiss|Часовня Рейссов и Орвуд|62-70|850|royal,reiss,orvud
M|1|hange-to-chapel|Ханджи и отряд Леви едут к часовне|hange,levi,squad-levi|mp-compound>reiss-chapel|cart|62,63|assumed|p|Где именно встретились отряды, не проверено
E|1.5|rod-persuades|Род уговаривает Хисторию|Он предлагает ей съесть Эрена и вернуть семье силу Прародителя.|c-altar|rod,historia,eren,kenny|63,64,65|850|c|
M|2|scouts-into-cave|Разведка спускается под часовню|hange,levi,squad-levi|c-chapel>c-stairs>c-entry|foot|63,64|approx|c|
M|2|kenny-squad-meets|Отряд Кенни выходит навстречу|kenny-squad|c-kenny>c-fight|odm|64|approx|c|
E|2|chapel-battle|Бой в пещере|Разведчики пускают дым и прорываются через людей Кенни.|c-fight|levi,squad-levi,kenny-squad|64|850|c||battle-chapel
M|2.5|hange-advances|Ханджи ведёт бой на фланге|hange|c-entry>c-hange|odm|64|approx|c|
E|2.5|hange-wounded|Ранение Ханджи|Крюк попадает в плечо. Леви поручает Ханджи Армину.|c-hange|hange,armin,kenny-squad|64|850|c||battle-chapel
M|3|rod-crawls|Род тянется к разлитой сыворотке|rod|c-altar>c-rod|foot|66|assumed|c|Расстояние показано условно
E|3|historia-refuses|Хистория отказывается от силы|Она разбивает шприц и освобождает Эрена. Род превращается сам, пещера рушится.|c-rod|historia,rod|66|850|c||battle-chapel
M|3.5|levi-to-eren|Отряд Леви пробивается к Эрену|levi,squad-levi|c-fight>c-altar|odm|66|approx|c|
E|3.5|eren-hardens|Эрен удерживает своды|Он принимает сыворотку «Броня», и твёрдые столбы останавливают обвал.|c-altar|eren,historia,levi,squad-levi|66|850|c||battle-chapel
M|3.8|rod-out|Титан Рода выбирается наружу|rod|c-rod>c-exit|titan|66,67|approx|c|
M|4|rod-to-orvud|Титан Рода ползёт к Орвуду|rod|reiss-chapel>orvud|titan|67|approx|c|
M|4|squad-to-orvud|Отряд обгоняет титана|levi,squad-levi,eren,historia,hange|reiss-chapel>orvud|cart|67|approx|c|
M|4|erwin-to-orvud|Эрвин едет к Орвуду|erwin|mitras>orvud|horse|67|assumed|c|
M|5|rod-approach|Титан Рода ползёт к стене|rod|o-approach>o-outer|titan|68|approx|c|
M|5|garrison-orvud|Гарнизон занимает стену|garrison,erwin,levi,hange,historia|o-street>o-wall|odm|67,68|approx|c|Горожан не уводят, чтобы титан не свернул к столице
E|5|orvud-cannons|Пушки не останавливают титана|Залпы ранят Рода, но он поднимается над стеной.|o-wall|garrison,erwin,levi,hange,historia|68|850, рассвет|c||battle-orvud
M|5.3|eren-powder|Эрен бежит к Роду с порохом|eren|o-eren>o-outer|titan|68|approx|c|
E|5.3|orvud-battle|Бой за Орвуд|На рассвете Эрен взрывает голову титана порохом. Хистория добивает отца.|o-outer|rod,historia,eren,levi,erwin,hange|68|850, рассвет|c||battle-orvud
M|5.6|historia-lands|Хистория падает к горожанам|historia|o-wall>o-street|thrown|68|approx|c|
E|5.6|historia-queen|Хистория называет себя королевой|Горожане видят, кто нанёс последний удар.|o-street|historia,townsfolk|68|850, рассвет|c|
E|6|kenny-death|Смерть Кенни|Кенни отдаёт Леви сыворотку.|reiss-chapel|kenny,levi|69|850|c|Под деревом недалеко от часовни
E|7|coronation|Коронация Хистории||mitras|historia|69|850|c|
M|7|to-coronation|Возвращение в столицу|historia,eren,levi,erwin|orvud>mitras|unknown|68,69|assumed|i|
E|8|two-months|Два месяца подготовки|Эрен закрывает пролом Троста, у стены строят «Палача из ада», готовят громовые копья.|trost|eren,hange,levi|70|850|c|
E|8|zeke-beats-reiner|Спор Зика и Райнера|Зик побеждает Райнера: воины ждут Разведкорпус в Шиганшине, а не идут за Энни.|shiganshina|zeke,reiner,bertolt|70|850|c|
S|return|Возвращение в Шиганшину|71-84|850|shig-battle,shig-arc,shig-ch
E|1|shadis-story|Рассказ Шадиса|Шадис рассказывает Эрену об отце.|training-104|shadis,eren,hange,levi,mikasa,armin|71|850|c|
E|2|plan-meeting|Совет в Тросте|До выхода два дня. Эрвин отказывается остаться.|trost|erwin,hange,levi|72|850|c|
E|3|last-supper|Мясной ужин|Эрен дерётся с Жаном. Друзья говорят о море.|trost|eren,mikasa,armin,jean,sasha,connie,levi|72|850, вечер|c|
E|4|departure|Выход из Троста|208 разведчиков спускаются со стены на закате.|trost|survey-corps,erwin|72|850, закат|c|208 - из статьи о битве, сверяется с главой 89: 199 погибших и 9 выживших
M|4-5|night-march|Ночной марш|survey-corps,erwin,levi,hange,eren,mikasa,armin,jean,connie,sasha,floch,marlowe|trost>mountain-foot>north-yard|horse|73|approx|c|Новолуние, свет дают кристаллы; часть пути идут пешком с лошадьми
E|5|pieck-spots|Пик замечает разведчиков|Она предупреждает Зика. Воины гасят костёр и расходятся.|wall-camp|pieck,zeke,reiner,bertolt|73,77|850, перед рассветом|c|Где Пик их заметила, не показано
M|5|reiner-hides|Райнер прячется в стене|reiner|wall-camp>wall-hide|foot|77|assumed|c|
M|5|bertolt-barrel|Бертольд прячется в бочке|bertolt|wall-camp>beast-line|foot|77|assumed|c|Бочку везёт Грузовой титан
E|6|arrival|Рассвет у Шиганшины|Сто солдат в капюшонах летят к внешним воротам, скрывая Эрена.|wall-top-n|survey-corps,erwin,eren|73|850, рассвет|c||battle-return
M|6|eren-to-outer|Эрен летит к внешним воротам|eren,mikasa,levi,hange,survey-corps|north-yard>wall-top-n>outer-gate|odm|73,74|approx|c|
E|7|outer-sealed|Внешние ворота запечатаны|Эрен превращается и закрывает пролом твердением.|outer-gate|eren,mikasa|74|850, раннее утро|c||battle-return
E|7|camp-found|Армин находит стоянку|Три кружки и холодный котелок: врагов минимум трое и они предупреждены.|wall-camp|armin,erwin|74|850, раннее утро|c||battle-return
M|8|eren-to-inner|Группа возвращается к внутренним воротам|eren,mikasa,levi,hange|outer-gate>wall-top-n|odm|74|approx|c|
E|9|reiner-found|Райнер найден в стене|Армин велит простукивать стену. Леви пронзает Райнера, но тот выживает и превращается.|wall-hide|armin,reiner,levi|74|850, утро|c||battle-return
M|9|reiner-falls|Райнер падает и превращается|reiner|wall-hide>north-yard|titan|74|assumed|p|Что он оказался снаружи, видно из следующих сцен
E|10|beast-appears|Звероподобный замыкает кольцо|С севера появляются десятки титанов. Камень заваливает внутренние ворота, лошадей не вывести.|beast-line|zeke,pieck,beast-army|74|850, утро|c||battle-return
M|10|boulder-gate|Камень летит в ворота|zeke|beast-line>inner-gate|projectile|74|approx|c|
E|11|two-fronts|Бой на два фронта|Эрвин ставит отряды Дирка, Марлен и Клауса к лошадям, отряды Леви и Ханджи - против Бронированного.|wall-top-n|erwin,squads-dmk,squad-levi,squad-hange|75|850, утро|c||battle-return
M|11|small-titans-advance|Малые титаны идут к лошадям|beast-army|beast-line>north-yard|titan|75|approx|c|
M|11|dmk-to-horses|Отряды спускаются к лошадям|squads-dmk,recruits|wall-top-n>north-yard|odm|75|approx|c|
M|11|reiner-climbs|Бронированный лезет на стену|reiner|north-yard>wall-top-n|titan|75|approx|p|Сводка главы и статья о битве описывают момент по-разному
M|11|levi-north|Леви переходит на север|levi|wall-top-n>north-yard|odm|75,76|approx|c|
E|12|eren-bait|Эрен как приманка|Эрен превращается внутри района. Райнер отказывается от лошадей и идёт за ним.|district-centre|eren,erwin,reiner|75|850, утро|c||battle-return
M|12|reiner-to-centre|Бронированный спускается в город|reiner|wall-top-n>district-centre|titan|75|approx|c|
M|12|hange-to-centre|Отряды идут к центру|hange,squad-hange,mikasa,armin,jean,connie,sasha|wall-top-n>district-centre|odm|75,76|approx|c|
E|13|eren-vs-reiner|Эрен против Бронированного|Твёрдые кулаки Эрена пробивают броню.|district-centre|eren,reiner|75,76|850, утро|c||battle-return
E|14|thunder-spears|Громовые копья|Ханджи и Микаса ослепляют Райнера, отряд взрывает ему затылок.|reiner-down|hange,squad-hange,mikasa,jean,connie,sasha,reiner|76|850, утро|c||battle-return
E|15|reiner-roar|Рёв Бронированного|Райнер переносит сознание в тело титана и подаёт сигнал.|reiner-down|reiner|77,78|850, утро|c||battle-return
M|15|barrel-throw|Бочка летит через стену|bertolt|beast-line>reiner-down|projectile|77,78|approx|c|
E|16|bertolt-armin-talk|Разговор Армина и Бертольда|Бертольд не поддаётся на уловки. Микаса ранит его, и он уходит.|reiner-down|bertolt,armin,mikasa|78|850, утро|c||battle-return
M|16|bertolt-up|Бертольд взмывает над городом|bertolt|reiner-down>colossus-start|odm|78|approx|c|
E|17|colossus-blast|Взрыв Колосса|Отряд Ханджи уничтожен, Моблит погибает. Ханджи спасает колодец.|colossus-start|bertolt,hange,squad-hange,moblit|78,84|850, утро|c||battle-return
M|17|moblit-saves-hange|Моблит сбрасывает Ханджи в колодец|hange|reiner-down>well|thrown|78,84|assumed|c|Путь показан условно
E|18|beast-bombard|Каменный обстрел|Зик уничтожает отряды Дирка, Марлен и Клауса. У лошадей остаются новобранцы.|north-yard|zeke,squads-dmk,recruits,levi|79|850, утро|c||battle-return
M|18|erwin-to-yard|Эрвин спускается к новобранцам|erwin|wall-top-n>north-yard|odm|79|approx|c|
M|18-22|colossus-walk|Колосс идёт к стене|bertolt|colossus-start>colossus-end|titan|79,80|approx|c|По пути поджигает дома
E|19|eren-kicked|Колосс отбрасывает Эрена|Эрен хватает его за ногу, но от пинка летит на стену и теряет сознание.|wall-top-eren|eren,bertolt|79|850|c||battle-return
M|19|eren-flung|Эрена бросает на стену|eren|district-centre>colossus-start>wall-top-eren|thrown|79|approx|c|
E|20|steam|Пар Колосса|Копья Микасы не долетают. Позади встаёт Бронированный.|colossus-end|bertolt,mikasa,jean,connie,sasha,armin,reiner|80|850|c||battle-return
E|20|erwin-dream|Эрвин отказывается от мечты|Он мог бы дойти до подвала. Леви просит вести новобранцев в атаку.|north-yard|erwin,levi|80|850|c||battle-return
E|21|erwin-charge|Последняя атака Эрвина|Новобранцы скачут прямо на Зика, стреляя дымом. Из них выживает только Флок.|north-yard|erwin,recruits,marlowe,floch,zeke|80,81|850|c||battle-return
M|21|charge-ride|Кавалерийская атака|erwin,recruits,marlowe,floch|north-yard>beast-line|horse|80,81|approx|c|Эрвин ранен первым залпом и до линии не доходит
M|21|levi-flank|Леви обходит по титанам|levi|north-yard>beast-flank>beast-line|odm|80,81|approx|c|
E|22|levi-vs-beast|Леви побеждает Звероподобного|Леви разрубает титана и вытаскивает Зика.|beast-line|levi,zeke|81|850|c||battle-return
M|23|pieck-saves-zeke|Пик уносит Зика|pieck,zeke|beast-line>wall-top-n|titan|81,83|approx|c|
M|23|levi-chases|Леви преследует Зика|levi|beast-line>wall-top-n|odm|81,83|approx|c|
E|23|armin-plan|План Армина|Армин заметил, что Колосс худеет от пара. Он будит Эрена.|wall-top-eren|armin,eren|81|850|c||battle-return
E|24|armored-second|Второй бой с Бронированным|Микаса, Жан, Конни и Саша атакуют, Ханджи возвращается. Микаса выбивает Райнера из титана.|district-centre|mikasa,jean,connie,sasha,hange,reiner|82|850|c||battle-return
M|24|armin-to-colossus|Армин цепляется за Колосса|armin|wall-top-eren>colossus-end|odm|82|approx|c|
E|24|colossus-falls|Колосс повержен|Армин держится в паре и сгорает. Эрен оставляет пустую оболочку и вырезает Бертольда.|colossus-end|armin,eren,bertolt|82|850|c||battle-return
M|24|eren-shell|Эрен атакует с УПМ|eren|wall-top-eren>colossus-end|odm|82|approx|c|
M|25|eren-to-roof|Эрен опускается на крышу|eren,bertolt|colossus-end>rooftop|odm|82,83|approx|c|
E|26|zeke-meets-eren|Зик встречает Эрена|Зик обещает вернуться за Эреном и уходит, увидев Леви.|rooftop|zeke,pieck,eren,levi|83|850|c||battle-return
M|26|pieck-over-wall|Пик перелезает через стену|pieck,zeke|wall-top-n>rooftop|titan|83|approx|c|
M|26|levi-to-roof|Леви прибывает на крышу|levi|wall-top-n>rooftop|odm|83|approx|c|
M|27|floch-erwin|Флок несёт Эрвина|floch,erwin|beast-line>north-yard>rooftop|foot|83|approx|c|Как он перебрался через стену, источники не объясняют
E|27|reiner-rescued|Пик вырывает Райнера|Ханджи едва не гибнет.|reiner-down|pieck,zeke,reiner,hange,jean|83|850|c||battle-return
M|27|pieck-grabs-reiner|Воины забирают Райнера|pieck,zeke|rooftop>reiner-down|titan|83|approx|c|
M|28|warriors-withdraw|Воины отступают|pieck,zeke,reiner|reiner-down>wall-top-n|titan|83|approx|c|Последний раз показаны на стене
E|29|serum-choice|Выбор на крыше|Леви выбирает Армина. Титан Армина съедает Бертольда, Эрвин умирает.|rooftop|levi,erwin,armin,bertolt,eren,mikasa,floch,hange|84|850|c||battle-return
M|29|team-to-roof|Отряд собирается на крыше|hange,mikasa,jean,connie,sasha|reiner-down>rooftop|odm|83,84|approx|c|
S|basement|Подвал и море|85-90|850-851|shig-arc,shig-battle,shig-ch,ch90
E|1|erwin-laid|Прощание с Эрвином|Тело оставляют в пустом доме.|abandoned-home|erwin,levi,hange|85|850|c|
M|2|to-basement|Путь к дому Йегеров|eren,mikasa,levi,hange|wall-top-n>yeager-house|foot|85|assumed|c|
E|3|basement-found|Три книги Гриши|Фотография доказывает, что за стенами живут люди.|yeager-house|eren,mikasa,levi,hange|85|850|c|
M|5|to-council|Поездка на военный совет|hange,levi,eren,mikasa,armin|trost>mitras|unknown|89,90|assumed|p|Совет прошёл в столице, сама дорога не показана
M|4|return-to-trost|Девять выживших возвращаются|levi,hange,eren,mikasa,armin,jean,connie,sasha,floch|shiganshina>trost|horse|85|assumed|c|Имена выживших сведены из разных глав
E|4.5|roof-arrest|Эрен и Микаса под арестом|Они сидят в камере за неподчинение на крыше.|trost|eren,mikasa|89|850|p|Глава указана приблизительно
M|4|warriors-to-marley|Воины уходят в Марлию|zeke,pieck,reiner|shiganshina>borderline|titan|91,93|assumed|i|Путь домой не показан
E|5|truth-published|Правду публикуют|Хистория решает открыть народу содержание книг.|mitras|historia,hange,levi,pixis,zackly|89,90|850|c|
E|6|medal-ceremony|Эрен касается руки Хистории|Эрен целует руку Хистории и видит воспоминания отца.|mitras|eren,historia|90,121|850|c|Место в источниках расходится
E|7|maria-cleared|Стена Мария очищена|Зимой титанов добивают, весной люди возвращаются в Шиганшину.|shiganshina|survey-corps|90|851|c|
M|8|to-the-sea|Разведкорпус идёт к морю|levi,hange,eren,mikasa,armin,jean,connie,sasha,floch|shiganshina>maria-south>borderline|horse|90|approx|c|
E|9|the-sea|Море|Эрен спрашивает, станут ли они свободны, убив всех врагов за морем.|borderline|eren,mikasa,armin,levi,hange|90|851|c|
S|first-contact|Парадиз и внешний мир|106-108,123,130|851-854|marley-arc,war-arc,liberio-raid,timeline
E|1|volunteers-arrive|Елена и Оньянкопон переходят на сторону Парадиза|Разведчики захватывают марлийский корабль.|paradis-port|yelena,onyankopon,hange,eren,armin|106|851|c|
M|1|marley-ship|Корабль Марлии идёт к Парадизу|yelena,onyankopon,niccolo|marley-coast>world-paradis|ship|106|assumed|c|Порт отправления не назван; корабль Николо мог быть другим
E|2|kiyomi-visit|Визит Киёми|Хидзуру предлагает союз ради ресурсов и Микасы.|paradis-port|kiyomi,mikasa|107|852|c|Где прошла встреча, не проверено
M|2|kiyomi-travel|Киёми плывёт на Парадиз|kiyomi|marley-coast>world-paradis|ship|107|assumed|i|Откуда она плыла, не проверено
E|3|railway|Железная дорога на Парадизе|Друзья говорят о том, кто унаследует силу Эрена.|trost|eren,mikasa,armin,jean,connie,sasha|108|853|c|Глава показывает стройку путей и разговор на паровозе. Место на острове не названо
M|4|scouts-to-marley|Разведка едет в Марлию|eren,mikasa,armin,jean,connie,sasha,hange,levi,onyankopon|world-paradis>liberio|ship|123|assumed|c|Город высадки в прочитанных источниках не назван
E|5|eren-leaves|Эрен уходит один|После встреч в Марлии Эрен исчезает.|liberio|eren,mikasa|123,130|853|p|В каком городе, не проверено
S|slava|Форт Слава|91-92|854|marley-arc,marley-war
E|1|trenches|Окопы у форта|800 элдийцев готовятся наступать на форт. Бронепоезд не даёт выпустить титанов.|f-trench|colt,falco,gabi,magath,marley-army|91|854|c||battle-slava
M|2|gabi-run|Габи одна идёт к рельсам|gabi|f-trench>f-rail|foot|91|approx|c|
E|2|train-derailed|Габи подрывает бронепоезд|Порко прикрывает её Челюстями.|f-rail|gabi,porco,falco|91|854|c||battle-slava
M|3|jaw-forward|Челюсти прорывают оборону|porco|f-rail>f-outpost|titan|91|approx|c|
M|3|cart-forward|Грузовой титан везёт пулемётчиков|pieck|f-trench>f-outpost|titan|92|approx|c|
E|3|slava-line|Передовая разбита|Челюсти и Грузовой титан расчищают путь к форту.|f-outpost|porco,pieck,mid-east|91,92|854|c||battle-slava
M|4|airship-slava|Дирижабль подходит к форту|zeke,reiner,marley-army|f-air-in>f-drop|airship|92|approx|c|С какой стороны он подошёл, не описано
E|4|titan-drop|Десант титанов|С дирижабля сбрасывают элдийцев, Зик превращает их криком.|f-fort|pure-titans,mid-east|92|854|c||battle-slava
M|5|reiner-drop|Райнер прыгает к стене форта|reiner|f-drop>f-wall|thrown|92|approx|c|
E|5|second-train|Райнер против артиллерии|Снаряды пробивают его броню и отрывают руку. Порко отвлекает огонь.|f-wall|reiner,porco,mid-east|92|854|p|Скорее всего, стрелял второй бронепоезд, но возможно, что это починенный первый|battle-slava
M|6|zeke-lands|Зик выходит к гавани|zeke|f-drop>f-hill|unknown|92|approx|c|
E|6|fleet-fires|Флот открывает огонь|Корабли отвечают залпом. Райнер закрывает Зика собой.|f-hill|zeke,reiner|92|854|c||battle-slava
M|7|zeke-throws|Зик бросает снаряды в корабли|zeke|f-hill>f-bay|projectile|92|approx|c|
E|7|fleet-sunk|Уничтожение флота|Зик расстреливает корабли. Райнер тяжело ранен.|f-bay|mid-east|92|854|c||battle-slava
M|8|magath-home|Магат едет в Либерио|magath|fort-slava>liberio|unknown|93,97|assumed|i|
M|8|warriors-home|Воины возвращаются домой|zeke,reiner,pieck,porco,gabi,falco,colt|fort-slava>liberio|rail|93,94|assumed|p|Поезд указан по названию главы 93
S|liberio|Рейд на Либерио|93-105|854|marley-arc,liberio-raid
M|1|eren-to-liberio|Эрен под чужим именем в госпитале|eren|fort-slava>liberio|unknown|94,97,98|assumed|p|Служил в войсках Марлии; прибытие с ранеными показано в главе 94
E|2|falco-letters|Письма Крюгера|Фалько отправляет письма Эрена, не зная правды.|l-hospital|falco,eren|97|854|c|
M|3|warriors-lured|Пик и Порко уводят в ловушку|pieck,porco|l-plaza>l-pit|foot|99,100|approx|c|Их ведёт переодетый союзник разведки; в яме нельзя превратиться
M|3|reiner-to-basement|Фалько приводит Райнера к Эрену|falco,reiner|l-plaza>l-basement|foot|98,99|approx|c|
E|3|festival|Речь Вилли Тайбера|В подвале за сценой Эрен говорит с Райнером.|l-stage|willy,magath|99,100|854, вечер|c|
E|4|declaration|Эрен нападает|Вилли объявляет войну Парадизу и погибает.|l-stage|eren,willy|100|854, вечер|c||battle-liberio
M|5|scouts-into-liberio|Разведка выходит в город|mikasa,levi,jean,connie,sasha,floch|l-roofs>l-plaza|odm|101,102|assumed|i|Откуда они вышли, не показано
E|5|war-hammer|Бой с Молотоборцем|Лара Тайбер превращается среди обломков. Микаса и разведчики помогают Эрену.|l-plaza|eren,lara,mikasa,levi,survey-corps|101,102|854, ночь|c||battle-liberio
M|6|magath-hideout|Магат собирает солдат|magath,marley-army|l-stage>l-hideout|foot|101,102|approx|c|
E|6|hideout-attack|Удар по укрытию Магата|Разведчики снимают охрану и взрывают здание, а марлийцы отвечают огнём с крыш. Флок поджигает дома.|l-hideout|magath,marley-army,floch,sasha,connie|102|854, ночь|c||battle-liberio
M|7|jaw-to-plaza|Челюсти выходят на площадь|porco|l-pit>l-plaza|titan|102|approx|c|Пик и Порко вытаскивает Танковый отряд
M|7|cart-to-plaza|Грузовой титан выходит на площадь|pieck|l-pit>l-cart|titan|102|approx|c|
M|7|beast-to-plaza|Звероподобный выходит на площадь|zeke|l-gate>l-beast|titan|102|assumed|c|Откуда он пришёл, в источнике не описано
E|7|warriors-join|Воины вступают в бой|Против разведки теперь Челюсти, Грузовой и Звероподобный. Молотоборец управляет титаном из кристалла под землёй.|l-plaza|eren,porco,lara,mikasa,levi|102,103|854, ночь|c||battle-liberio
E|8|harbor-destroyed|Армин уничтожает порт|Превращение Колосса топит флот.|l-harbor|armin|103|854, ночь|c||battle-liberio
E|9|beast-staged|Леви «убивает» Зика|Нападение подстроено: Зик в сговоре с Эреном.|l-beast|levi,zeke|102,103,105|854, ночь|c||battle-liberio
E|10|cart-down|Отряд Жана останавливает Грузового титана|Танковый отряд гибнет. Фалько и Габи помогают вынести Пик.|l-cart|jean,sasha,connie,pieck,falco,gabi|103,104|854, ночь|c||battle-liberio
M|11|reiner-wakes|Райнер выбирается из подвала|reiner|l-basement>l-plaza|titan|104|approx|c|
E|11|eren-eats-hammer|Эрен получает Молотоборца|Челюстями Порко Эрен раскалывает кристалл. Райнер вытаскивает Порко.|l-plaza|eren,porco,mikasa,reiner|104|854, ночь|c||battle-liberio
M|12|airship-arrives|Дирижабль идёт по огням на крышах|armin,hange,onyankopon|l-air-in>l-air|airship|104,105|assumed|c|С какой стороны он подошёл, не описано. Когда на борт поднялся Армин, источники пишут по-разному
M|12|scouts-board|Разведчики поднимаются на борт|eren,mikasa,levi,jean,connie,sasha|l-plaza>l-air|odm|104,105|approx|c|
M|13|gabi-falco-board|Габи и Фалько цепляются за дирижабль|gabi,falco|l-gate>l-plaza>l-air|odm|105|assumed|c|
E|13|gabi-on-board|Габи на дирижабле|Она стреляет в Лобова и вместе с Фалько поднимается по его тросу.|l-air|gabi,falco|105|854, ночь|c||battle-liberio
M|14|airship-over-sea|Дирижабль уходит к морю|eren,mikasa,armin,levi,hange,jean,connie,sasha,zeke,yelena,onyankopon,floch,gabi,falco|l-air>l-air-out|airship|105|approx|c|
E|15|sasha-death|Гибель Саши|Габи стреляет в неё на борту.|l-air-out|sasha,gabi,falco|105|854, ночь|c|Происходит в воздухе
M|16|airship-escape|Возвращение на Парадиз|eren,mikasa,armin,levi,hange,jean,connie,zeke,yelena,onyankopon,floch,gabi,falco|liberio>world-paradis|airship|105|assumed|c|
S|yeagerists|Йегеристы|106-115|854|war-arc,war-ch
E|1|eren-jailed|Эрен под арестом||mil-prison|eren,hange|107|854|c|
M|1|zeke-to-forest|Леви увозит Зика в лес|levi,zeke|paradis-port>forest-zeke|cart|107|assumed|c|
M|2|kids-escape|Побег Габи и Фалько|gabi,falco|mil-prison>blouse-farm|foot|107,108,109|assumed|c|Какая тюрьма, не названо
E|3|zackly-death|Взрыв в кабинете Закклая||mitras|zackly,mikasa,armin|110|854|p|Что это столица, предположение
M|3|eren-escapes|Эрен выходит из тюрьмы|eren,floch,yeagerists|mil-prison>shiganshina|unknown|110,111,113|assumed|c|Больше ста солдат переходят к нему
M|4|to-restaurant|Все дороги ведут в ресторан|gabi,falco,kaya|blouse-farm>restaurant|cart|111|assumed|c|
E|5|restaurant|Правда о вине|Николо раскрывает: в вине жидкость Зика. Йегеристы захватывают разведчиков.|restaurant|niccolo,hange,gabi,falco,armin,mikasa,jean,connie|111,112|854|c|
E|5.5|table-talk|Эрен за столом с друзьями|Эрен говорит Микасе и Армину жестокие слова. Армин бросается на него с кулаками.|restaurant|eren,armin,mikasa|112|854|c|
M|6|prisoners-to-shig|Пленных везут в Шиганшину|armin,mikasa,jean,connie,gabi,falco|restaurant>shiganshina|cart|112,113|assumed|c|
E|6|zeke-scream|Крик в лесу|Зик превращает отряд Леви. Леви побеждает его снова.|forest-zeke|zeke,levi|112,113|854|c||battle-forest
M|7|levi-carts-zeke|Леви везёт Зика|levi,zeke|forest-zeke>maria-land|cart|113,114|assumed|p|Направление не проверено
E|7|shadis-beaten|Йегеристы в учебном лагере|Новобранцы избивают Шадиса.|training-109|floch,shadis,hange,yeagerists|113|854|c|
E|8|spear-blast|Взрыв громового копья|Зик подрывает себя, Леви тяжело ранен. Титан восстанавливает Зика.|maria-land|zeke,levi,hange|114,115|854|c|
M|9|hange-saves-levi|Ханджи увозит Леви|hange,levi|maria-land>forest-camp-854|unknown|115,125|assumed|c|
M|9|zeke-to-shig|Зик идёт в Шиганшину|zeke|maria-land>shiganshina|unknown|115,117|assumed|c|
S|shig2|Вторая битва за Шиганшину|116-122|854|war-arc,war-ch
M|1|marley-airships|Воздушное вторжение Марлии|magath,reiner,porco,colt,marley-army|world-paradis>shiganshina|airship|116,117|assumed|c|
E|1|pieck-trap|Ловушка Пик|Порко атакует Эрена на крыше.|hq-shig|pieck,porco,eren,gabi|115,116|854|c||battle-shig2
E|2|eren-vs-marley|Эрен против воинов|Против Эрена Челюсти, Бронированный и пушка на Грузовом титане.|shiganshina|eren,reiner,porco,pieck,magath|116,117|854|c||battle-shig2
E|3|zeke-arrives|Зик на стене|Звероподобный сбивает дирижабли, пушка Магата сбивает его.|shiganshina|zeke,magath,pieck,eren|117,118|854|c||battle-shig2
E|4|scream-shig|Крик Зика в городе|Фалько, Пиксис, Найл и другие становятся титанами. Порко жертвует собой.|shiganshina|zeke,falco,colt,porco,pixis,nile,reiner|119|854|c||battle-shig2
E|5|eren-shot|Габи стреляет в Эрена|Зик успевает поймать его голову.|shiganshina|gabi,eren,zeke|119,120|854|c||battle-shig2
E|6|paths|Братья в Путях|Зик показывает память отца. Эрен освобождает Имир Прародительницу.|paths|eren,zeke,ymir-founder,grisha|120,121,122|854|c|
S|rumbling|Гул и союз врагов|122-129|854|war-arc,war-ch,rumbling,heaven
E|1|walls-fall|Начало Гула|Эрен объявляет элдийцам, что уничтожит мир за пределами острова.|shiganshina|eren,wall-titans|122,123|854|c|
M|1-6|rumbling-to-coast|Титаны стен идут к морю|eren,wall-titans|shiganshina>maria-south>borderline|titan|123,125|approx|c|Шли на юг, где вышли к морю, не уточнено
E|2|shig-cleanup|Бой с титанами в Шиганшине|Шадис и кадеты сражаются вместе с разведчиками.|shiganshina|mikasa,armin,jean,connie,shadis|124|854|c||battle-shig2
E|2|annie-wakes|Энни освобождается из кристалла||stohess|annie,hitch|124,125|854|c|
M|3|connie-ragako|Конни увозит Фалько в Рагако|connie,falco|shiganshina>ragako|horse|125,126|approx|c|Прибыли на следующее утро
M|3|armin-ragako|Армин и Габи догоняют|armin,gabi|shiganshina>ragako|horse|125,126|approx|c|
M|3|annie-hitch|Энни и Хитч покидают Стохес|annie,hitch|stohess>shiganshina|horse|125,126|assumed|c|У Шиганшины Энни уходит с Армином и Конни, Хитч находит записку
E|4|connie-mercy|Конни отпускает Фалько||ragako|connie,falco,armin,gabi|126|854|c|
E|4|hange-magath|Ханджи и Магат договариваются||forest-camp-854|hange,levi,magath,pieck|125,126|854|c|
M|5|back-to-shig|Группа возвращается в Шиганшину|armin,connie,gabi,falco|ragako>shiganshina|horse|126|assumed|c|
E|5|cart-rescue|Побег из-под казни|Пик уносит Жана, Елену и Оньянкопона.|hq-shig|pieck,jean,yelena,onyankopon,floch|126|854|c|
M|5|alliance-gathers|Союз собирается за городом|jean,mikasa,armin,connie,annie,reiner,pieck,yelena,onyankopon,gabi,falco|shiganshina>forest-camp-854|cart|126,127|assumed|c|
E|6|campfire|Ночь у костра|Бывшие враги выясняют отношения. Жан узнаёт правду о Марко.|forest-camp-854|alliance,hange,magath,jean,reiner,annie|127|854, ночь|c|
M|6|floch-port|Йегеристы занимают порт|floch,yeagerists|shiganshina>paradis-port|unknown|127,128|assumed|p|Порт под их контролем, дорога не показана
M|7|shadis-port|Шадис добирается до порта|shadis|shiganshina>paradis-port|unknown|129|assumed|i|Он появляется у порта и подрывает поезд с подкреплением йегеристов
M|7|alliance-to-port|Союз едет в порт|alliance,hange,levi,magath,pieck,reiner,annie,armin,mikasa,jean,connie,gabi,falco|forest-camp-854>paradis-port|cart|127,128|assumed|c|
M|7|rumbling-cross-sea|Титаны стен переплывают море|eren,wall-titans|world-paradis>marley-coast|titan|128,130|approx|c|
M|8|port-ride|Армин и Конни скачут к порту|armin,connie|p-forest>p-house|horse|128|approx|c|
E|8|port-ruse|Обман Флока|Армин и Конни делают вид, что гонятся за воинами, и просят отпустить механиков к летающей лодке.|p-house|armin,connie,floch,kiyomi|128|854|c|
M|8.2|to-flying-boat|Друзья идут к летающей лодке|armin,connie|p-house>p-hangar|foot|128|approx|c|
M|8.2|mikasa-to-kiyomi|Микаса врывается к Киёми|mikasa|p-forest>p-house|odm|128|approx|c|
E|8.2|port-shots|Стрельба у летающей лодки|Армин ранен. Конни стреляет в бывших товарищей, чтобы его спасти.|p-hangar|armin,connie|128|854|c||battle-port
M|8.3|reiner-to-port|Бронированный вступает в бой|reiner|p-forest>p-yard|titan|128|approx|c|
M|8.3|annie-to-port|Женская особь вступает в бой|annie|p-forest>p-yard|titan|128|approx|c|
E|8.3|port-battle|Битва за порт|Союз отбивает корабль и людей Киёми у йегеристов.|p-yard|reiner,annie,floch,yeagerists,alliance|128,129|854|c||battle-port
M|8.4|engineers-to-ship|Механиков ведут на корабль|kiyomi,azumabito,hange,magath|p-house>p-pier>p-ship|foot|129|approx|c|Новый план: увести лодку на буксире в Одиху
M|8.4|pieck-by-water|Пик подвозит остальных по воде|pieck,levi,gabi,yelena,onyankopon|p-water>p-ship|titan|129|approx|c|
E|8.4|port-shield|Титаны прикрывают посадку|Энни и Райнер закрывают людей от громовых копий.|p-pier|annie,reiner,azumabito,mikasa|129|854|c||battle-port
M|8.5|yeager-train|К порту идёт поезд с подмогой|yeagerists|p-rail-far>p-rail|rail|129|approx|c|
E|8.5|train-blown|Взрыв на железной дороге|Поезд сходит с рельсов. Это сделал Шадис.|p-rail|shadis,yeagerists|129|854|c||battle-port
M|8.6|falco-runs|Фалько бежит в бой|falco|p-ship>p-pier>p-yard|foot|129|approx|c|
E|8.6|falco-jaw|Фалько превращается|Он прорывает строй йегеристов, но бросается и на своих. Габи выстрелом мешает Флоку потопить корабль.|p-yard|falco,pieck,magath,floch,gabi|129|854|c||battle-port
M|8.7|all-aboard|Раненых уносят на корабль|hange,pieck,mikasa,annie,jean,connie,reiner,falco|p-yard>p-pier>p-ship|foot|129|approx|c|
M|9|rear-guard|Магат и Шадис идут к крейсеру|magath,shadis|p-pier>p-cruiser|foot|129|approx|c|
M|9|ship-leaves|Корабль уходит|alliance|p-ship>p-out|ship|129|approx|c|
E|9|magath-shadis|Гибель Магата и Шадиса|Они взрывают второй корабль, чтобы не было погони.|p-cruiser|magath,shadis|129|854|c||battle-port
S|final|Битва Неба и Земли|130-139|854-857|war-arc,war-ch,rumbling,heaven,odiha,salta
E|1|fleet-crushed|Гул доходит до Марлии|Мировой флот уничтожен.|marley-coast|eren,wall-titans,global-fleet|130|854|c|Порт Акрифа|battle-rumbling
M|1|ship-to-odiha|Корабль идёт в Одиху|alliance,hange,levi,armin,mikasa,jean,connie,reiner,annie,pieck,gabi,falco,kiyomi,azumabito,yelena,onyankopon,floch|world-paradis>odiha|ship|129,130,131|assumed|c|Флок тайно держится за корпус
M|2|rumbling-liberio|Гул проходит Либерио|wall-titans|marley-coast>liberio|titan|131,132|assumed|c|Порядок городов не дан
M|2|liberio-train|Элдийцы Либерио уезжают в форт Сальта|liberio-eldians|liberio>fort-salta|rail|125,133|assumed|c|
M|2.3|odiha-docking|Корабль приходит в Одиху|alliance,azumabito|d-sea>d-dock|ship|131,132|approx|c|
M|2.3|boat-to-hangar|Лодку готовят в ангаре|hange,armin,azumabito,kiyomi|d-dock>d-hangar|foot|132|approx|c|
E|2.3|odiha-hangar|Подготовка летающей лодки|Елена говорит, что Эрен идёт к форту Сальта. Райнер и Пик решают остаться с отрядом.|d-hangar|hange,yelena,reiner,pieck,azumabito|132|854|c|
M|2.6|floch-swims|Флок выбирается из воды|floch|d-dock>d-hangar|foot|132|approx|c|
E|2.6|floch-shoots|Флок простреливает топливный бак|Микаса смертельно ранит его. На ремонт нужен час, а титаны уже близко.|d-hangar|floch,mikasa,azumabito,armin|132|854|c||battle-rumbling
M|3|rumbling-odiha|Титаны выходят к Одихе|wall-titans|liberio>odiha|titan|132|assumed|c|
M|3|walls-near-odiha|Титаны стен подходят к городу|wall-titans|d-titans>d-front|titan|132|approx|c|
M|3|hange-goes|Ханджи идёт навстречу титанам|hange|d-hangar>d-front|odm|132|approx|c|
E|3|odiha-stand|Последний бой Ханджи|Ханджи задерживает титанов и перед этим передаёт командование Армину.|d-front|hange,wall-titans|132|854|c||battle-rumbling
M|3.3|boat-takes-off|Летающая лодка взлетает|armin,mikasa,levi,jean,connie,reiner,pieck,onyankopon|d-hangar>d-slip>d-air|flying-boat|132|approx|c|
M|4|flying-boat|Летающая лодка летит к Сальте|armin,mikasa,levi,jean,connie,reiner,pieck,onyankopon|odiha>fort-salta|flying-boat|132,133,134|assumed|c|
M|4|ship-hizuru|Корабль уходит с Киёми и детьми|annie,gabi,falco,kiyomi|odiha>marley-coast|ship|132,133|assumed|i|Источник пишет, что корабль шёл в Хидзуру; курс не показан
E|5|paths-refusal|Разговор с Эреном в Путях|Эрен отвечает: остановить его можно, только убив.|paths|eren,alliance|133|854|c|
M|5|rumbling-to-salta|Эрен подходит к форту Сальта|eren,wall-titans|liberio>fort-salta|titan|133,134|assumed|c|
M|6|airships-rise|Дирижабли поднимаются над фортом|marley-army|h-fort>h-air|airship|134|approx|c|
E|6|airships-salta|Налёт дирижаблей|Титан-зверь из тела Эрена сбивает их все.|h-air|marley-army,eren|134|854|c||battle-heaven
M|6.5|falco-flight|Фалько летит на помощь|falco,annie,gabi|marley-coast>fort-salta|titan|133,135|assumed|c|Где именно взлетел, не показано
M|7|boat-over-founder|Летающая лодка над Прародителем|armin,mikasa,levi,jean,connie,reiner,pieck,onyankopon|h-in>h-back|flying-boat|134|approx|c|
E|7|landing|Высадка на Прародителя|Союз прыгает на спину титана. Против них восстают прежние владельцы титанов.|h-back|alliance,armin,reiner,pieck,mikasa,jean,connie,levi|134,135|854|c||battle-heaven
M|7.2|pieck-to-nape|Пик прорывается к шее|pieck|h-back>h-nape|titan|135|approx|c|
M|7.2|armin-taken|Армина уносят|armin|h-back>h-tail|thrown|135|approx|c|Где именно его держали, показано условно
E|7.2|pieck-stopped|Пик остановлена у шеи|Её пронзают копья Молотоборца. Армин захвачен.|h-nape|pieck,reiner|135|854|c||battle-heaven
M|7.4|falco-over-founder|Фалько подлетает к Прародителю|falco,annie,gabi|h-in>h-back|titan|135|approx|c|
E|7.4|falco-saves|Фалько вытаскивает отряд|Энни и Габи прилетают вместе с ним.|h-back|falco,annie,gabi,mikasa,levi,jean,connie,reiner|135|854|c||battle-heaven
M|7.6|team-for-armin|Микаса, Конни и Энни идут за Армином|annie,mikasa,connie|h-back>h-tail|titan|136|approx|c|
M|7.6|team-for-nape|Жан и Райнер идут к шее|reiner,jean|h-back>h-nape|titan|136|approx|c|
E|7.6|armin-zeke|Армин говорит с Зиком в Путях|Зик соглашается помочь, и часть прежних титанов встаёт на сторону союза.|h-tail|armin,zeke|136,137|854|c|
E|8|zeke-death|Гибель Зика|Армин убеждает Зика. Леви убивает его, и Гул останавливается.|h-back|zeke,levi,mikasa,connie|137|854|c||battle-heaven
E|9|founder-head|Жан взрывает шею Прародителя|Армин превращается в Колосса и уничтожает тело.|h-nape|jean,armin,reiner,pieck|137|854|c||battle-heaven
M|9.3|back-to-fort|Фалько уносит друзей к форту|falco,mikasa,levi,pieck|h-back>h-fort|titan|137|approx|c|Жан, Конни и Габи остаются у форта
E|9.3|gas-at-fort|Газ у форта|Элдийцы у форта становятся титанами, среди них Жан, Конни и Габи.|h-fort|liberio-eldians,jean,connie,gabi|138|854|c||battle-heaven
M|9.6|reiner-holds|Райнер удерживает источник силы титанов|reiner|h-nape>h-crater|titan|137,138|approx|c|
M|9.6|mikasa-last-flight|Микаса и Леви летят к Эрену|falco,mikasa,levi|h-fort>h-crater|titan|138|approx|c|
E|10|eren-death|Микаса убивает Эрена|Армин удерживает титана Эрена, Леви открывает путь копьём. Со смертью Эрена сила титанов исчезает.|h-crater|mikasa,eren,levi,armin|138,139|854|c||battle-heaven
M|11|mikasa-home|Микаса увозит Эрена домой|mikasa|fort-salta>world-paradis|unknown|139|assumed|c|Путь не показан, могила у Шиганшины
E|12|grave|Могила под деревом||shiganshina|mikasa,eren|139|854|c|
M|13|envoys|Послы мира плывут на Парадиз|armin,annie,reiner,jean,connie,pieck|marley-coast>world-paradis|ship|139|assumed|c|Через три года после битвы, порт отправления не назван
`;
