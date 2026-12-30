// Levels ("dinners").
// seats:  [guest type, pieces wanted], clockwise. wait: guests at the door, they take the seat of the first full guest
// dishes: pieces in each dish, in serving order. foods: which dishes come (needed when Sweet Tooth is at the table)
// free:   how many guests may change seats before the first dish. par: fewest moves. hard: marked on the map
// Rule: pieces always equal the total appetite, so a win means everyone is full and every dish is empty.
// Guest types: G Granny, P Grandpa, S Miss Shy, B Big Eater, C Copycat, N Snob, W Sweet Tooth, D Miss Diet
(function (root) {
  root.LEVELS = [
    { seats: [['G', 1], ['G', 1], ['G', 1]], dishes: [3], par: 1, hint: 'Нажми на гостя, с которого начать. Блюдо пойдёт по кругу.' },
    { seats: [['G', 1], ['P', 1], ['G', 2], ['G', 3]], dishes: [3, 4], par: 3, hint: 'Цифра: сколько ещё хочет гость. Остаток подай снова.' },
    { seats: [['G', 2], ['P', 1], ['G', 3], ['P', 1]], dishes: [3, 4], par: 3, hint: 'Сегодня два Дедушки. Каждому нужен последний кусок.' },
    { seats: [['G', 3], ['G', 3], ['S', 3], ['P', 2]], dishes: [3, 5, 3], par: 4, hint: 'Скромница не берёт последний кусок. Оставь его другим.' },
    { seats: [['S', 2], ['S', 3], ['G', 2], ['P', 2]], dishes: [3, 3, 3], par: 3, hint: 'Трёх кусков на всех не хватит. Решай, кто ест сейчас.' },
    { seats: [['G', 1], ['S', 3], ['P', 2], ['B', 4]], dishes: [4, 3, 3], par: 4, hint: 'Обжора берёт по два куска. Следи, чтобы хватило остальным.' },
    { seats: [['S', 1], ['P', 2], ['B', 4], ['S', 3]], dishes: [4, 3, 3], par: 3, hint: 'Обжора быстро опустошает блюдо. Решай, когда его очередь.' },
    { seats: [['G', 3], ['C', 1], ['P', 2], ['S', 2], ['G', 2]], dishes: [4, 3, 3], par: 3, hint: 'Подражатель повторяет за соседом. Смотри, кто сидит перед ним.' },
    { seats: [['S', 2], ['C', 1], ['G', 2], ['P', 2], ['B', 3]], dishes: [3, 4, 3], par: 3, hint: 'Подражателю нужен сосед, который возьмёт кусок.' },
    { seats: [['P', 2], ['C', 3], ['S', 3], ['G', 3]], dishes: [3, 4, 4], free: 1, par: 3, hint: 'Новое! Зажми гостя и перетащи на другое место.' },
    { seats: [['B', 3], ['C', 3], ['P', 2], ['G', 2], ['S', 3]], dishes: [4, 6, 3], free: 1, par: 3, hint: 'Пересадка одна, и только до первого блюда. Сначала подумай.' },
    { seats: [['P', 2], ['S', 1], ['C', 3], ['N', 3], ['G', 3]], dishes: [5, 3, 4], free: 1, par: 4, hint: 'Сноб берёт, только если блюдо начали с него.' },
    { seats: [['G', 1], ['N', 3], ['S', 2], ['C', 3], ['B', 4]], wait: [['P', 2]], dishes: [4, 4, 3, 4], free: 1, par: 4, hint: 'Кто-то ждёт у двери. Он сядет на место первого сытого гостя.' },
    { seats: [['W', 1], ['P', 2], ['S', 3], ['G', 2], ['C', 3]], dishes: [4, 3, 4], foods: ['cheese', 'pie', 'chicken'], free: 1, par: 3, hint: 'Прибереги сладкое для Сладкоежки. Другое он не ест.' },
    { seats: [['S', 1], ['N', 2], ['P', 2], ['C', 3], ['B', 4]], wait: [['G', 2]], dishes: [6, 3, 5], free: 1, par: 4, hint: 'Трудный вечер: Бабушка придёт не сразу. Пока решай без неё.', hard: 1 },
    { seats: [['S', 3], ['G', 1], ['C', 3], ['B', 3], ['W', 2]], dishes: [3, 5, 4], foods: ['chicken', 'berry', 'pizza'], free: 1, par: 5, hint: 'Первое блюдо несладкое. Накорми им остальных.' },
    { seats: [['S', 2], ['P', 2], ['N', 2], ['G', 3], ['B', 3], ['C', 3]], dishes: [3, 4, 4, 4], free: 1, par: 4, hint: 'Большой стол: шесть гостей и четыре блюда.' },
    { seats: [['D', 2], ['G', 3], ['B', 4], ['C', 3], ['S', 2]], dishes: [6, 5, 3], free: 1, par: 3, hint: 'Диетчица не возьмёт два круга подряд. Дай ей передышку.' },
    { seats: [['P', 2], ['C', 3], ['S', 1], ['G', 3], ['D', 2], ['N', 1]], wait: [['B', 3]], dishes: [5, 4, 3, 3], free: 1, par: 4, hint: 'Обжора ждёт у двери. Освободи ему место.' },
    { seats: [['N', 2], ['S', 3], ['P', 1], ['C', 1], ['W', 1], ['B', 2]], wait: [['N', 1], ['C', 3]], dishes: [3, 3, 3, 5], foods: ['melon', 'chicken', 'cheese', 'pie'], free: 1, par: 4, hint: 'Трудный вечер: шесть мест, и ещё двое ждут у двери.', hard: 1 },
    { seats: [['S', 3], ['G', 1], ['C', 3], ['P', 2], ['B', 3]], wait: [['D', 1]], dishes: [3, 6, 4], free: 1, par: 3, hint: 'Диетчица ждёт у двери. Кто первым уступит ей место?' },
    { seats: [['P', 2], ['C', 2], ['W', 2], ['D', 2], ['G', 1]], dishes: [3, 3, 3], foods: ['pie', 'pizza', 'melon'], free: 1, par: 4, hint: 'Сладкое будет первым и последним. Не прозевай!' },
    { seats: [['S', 2], ['C', 3], ['N', 2], ['D', 3], ['G', 1]], wait: [['P', 1]], dishes: [5, 3, 4], free: 1, par: 5, hint: 'Диетчице нужно три куска. Корми её через круг.' },
    { seats: [['G', 3], ['D', 2], ['B', 3], ['C', 3], ['S', 1]], wait: [['P', 1]], dishes: [3, 3, 3, 4], free: 1, par: 4, hint: 'Дедушка ждёт у двери. Он доест последние куски.' },
    { seats: [['N', 2], ['C', 3], ['C', 3], ['B', 4], ['G', 3]], dishes: [3, 5, 3, 4], free: 1, par: 4, hint: 'Трудный вечер: два Подражателя, и каждому нужен свой сосед.', hard: 1 },
    { seats: [['C', 3], ['G', 1], ['S', 2], ['D', 3], ['B', 2]], dishes: [3, 4, 4], free: 1, par: 5, hint: 'Диетчица пропускает круг. Подавай пока другим.' },
    { seats: [['D', 1], ['P', 2], ['C', 3], ['N', 3], ['B', 4]], wait: [['S', 1]], dishes: [3, 3, 3, 5], free: 1, par: 5, hint: 'Сегодня четыре блюда. Не копи остатки внизу.' },
    { seats: [['D', 2], ['G', 3], ['B', 2], ['S', 1], ['N', 3], ['C', 3]], wait: [['C', 3]], dishes: [5, 5, 4, 3], free: 1, par: 4, hint: 'Большой стол: шесть мест, и Подражатель ждёт у двери.' },
    { seats: [['B', 3], ['N', 2], ['P', 1], ['W', 3], ['C', 2]], wait: [['W', 3]], dishes: [3, 3, 4, 4], foods: ['chicken', 'pie', 'berry', 'pizza'], free: 1, par: 6, hint: 'Почти финал. Два Сладкоежки, и один ждёт у двери.' },
    { seats: [['G', 2], ['C', 2], ['D', 1], ['P', 1], ['S', 2], ['B', 4]], wait: [['N', 3], ['W', 1]], dishes: [6, 3, 4, 3], foods: ['melon', 'cheese', 'burger', 'sushi'], free: 1, par: 5, hint: 'Последний и самый трудный вечер. Кубок уже рядом!', hard: 1 }
  ];
})(typeof module === 'object' ? module.exports : window);
