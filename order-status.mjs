export const orderStages = [
  ['received', 'Заявка получена'],
  ['confirmed', 'Согласован'],
  ['making', 'Вышиваем'],
  ['packing', 'Комплектуем и упаковываем'],
  ['ready', 'Готов к выдаче'],
  ['shipped', 'Передан в доставку'],
  ['delivered', 'Получен'],
]

export const orderLabels = Object.fromEntries([...orderStages, ['canceled', 'Отменён']])
