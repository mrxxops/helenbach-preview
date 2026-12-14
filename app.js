import { examples, portfolioThemes } from './catalog.mjs'
import { estimateEmbroidery } from './pricing.mjs'
import { revealOnScroll } from './reveal.mjs'

const dialog = document.querySelector('#product-dialog')
const themes = document.querySelector('#portfolio-themes')
const sections = document.querySelector('#portfolio-sections')
const dialogPhoto = dialog.querySelector('img')

const dock = document.querySelector('#section-dock')
const wideScreen = matchMedia('(min-width: 1180px)')
const dockLabel = dock.querySelector('summary')
const dockAnchors = [...dock.querySelectorAll('a[href^="#"]')]
const syncDock = () => { dock.open = wideScreen.matches }
const highlightDestination = () => {
  const hash = location.hash || '#top'
  for (const link of dockAnchors) {
    if (link.hash === hash) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  }
}
syncDock()
highlightDestination()
wideScreen.addEventListener('change', syncDock)
window.addEventListener('hashchange', highlightDestination)
dock.addEventListener('click', event => {
  if (!wideScreen.matches && event.target.closest('a')) dock.open = false
})
dock.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || !dock.open) return
  dock.open = false
  dockLabel.focus()
})

function makeProjectCard(example, theme) {
  const article = document.createElement('article')
  article.className = 'card product-card'
  article.innerHTML = `
    <div class="product-media">
      <img class="product-photo" width="400" height="320" loading="lazy" alt="">
    </div>
    <div class="product-body">
      <h3></h3>
      <button class="text-link" type="button">Подробнее <span aria-hidden="true">↗</span></button>
    </div>`
  const photoUrl = `./assets/${example.id}.jpg`
  article.querySelector('img').src = `./assets/${example.styled ?? example.id}.jpg`
  article.querySelector('img').alt = example.name
  article.querySelector('h3').textContent = example.name
  const details = article.querySelector('button')
  details.setAttribute('aria-label', `Подробнее о примере «${example.name}»`)
  details.addEventListener('click', () => {
    dialogPhoto.src = photoUrl
    dialogPhoto.alt = example.name
    dialog.querySelector('.eyebrow').textContent = theme.name
    dialog.querySelector('h2').textContent = example.name
    dialog.querySelector('.dialog-description').textContent = example.description
    dialog.showModal()
  })
  return article
}

for (const theme of portfolioThemes) {
  const work = examples.filter(example => example.category === theme.id)
  const panel = document.createElement('section')
  panel.className = 'portfolio-selection'
  panel.id = `theme-${theme.id}`
  panel.hidden = true
  panel.innerHTML = '<h3></h3><div class="products"></div>'
  panel.querySelector('h3').textContent = theme.name
  panel.querySelector('.products').append(...work.map(example => makeProjectCard(example, theme)))

  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'theme-card card'
  button.setAttribute('aria-expanded', 'false')
  button.setAttribute('aria-controls', panel.id)
  button.innerHTML = '<span class="theme-cover" aria-hidden="true"></span><span class="theme-label"></span><span class="theme-arrow" aria-hidden="true">⌄</span>'
  button.querySelector('.theme-label').textContent = theme.name
  const projectCards = [...panel.querySelectorAll('.product-card')]
  button.addEventListener('click', () => {
    const shouldOpen = panel.hidden
    const firstOpening = shouldOpen && !panel.dataset.visited
    if (firstOpening) revealOnScroll(projectCards)
    for (const item of themes.children) item.setAttribute('aria-expanded', String(shouldOpen && item === button))
    for (const item of sections.children) item.hidden = !shouldOpen || item !== panel
    if (firstOpening) panel.dataset.visited = 'true'
  })
  themes.append(button)
  sections.append(panel)
}
revealOnScroll(document.querySelectorAll('[data-reveal]'))
revealOnScroll(themes.children)
revealOnScroll(document.querySelectorAll('.steps article'))

dialog.querySelector('.close-dialog').addEventListener('click', () => dialog.close())

const calculator = document.querySelector('#calculator-form')
const estimateOutput = document.querySelector('#estimate')
const rubles = new Intl.NumberFormat('ru-RU')

function updateEstimate() {
  if (calculator.querySelector(':invalid')) {
    estimateOutput.textContent = 'Размер 1–40 см, количество 1–100 шт.'
    return
  }
  const fields = calculator.elements
  const { low, high } = estimateEmbroidery({
    width: fields.width.valueAsNumber,
    height: fields.height.valueAsNumber,
    quantity: fields.quantity.valueAsNumber,
    material: fields.material.value,
    complexity: fields.complexity.value,
  })
  estimateOutput.textContent = `${rubles.format(low)}–${rubles.format(high)} ₽`
}

calculator.addEventListener('input', updateEstimate)
calculator.addEventListener('submit', event => event.preventDefault())
updateEstimate()

const chat = document.querySelector('#chat-panel')
const chatToggle = document.querySelector('#chat-toggle')
const footerChat = document.querySelector('#footer-chat')
const chatClose = document.querySelector('#chat-close')
const chatBody = chat.querySelector('.chat-body')
const chatSearch = chat.querySelector('#support-search')
const topics = chat.querySelector('.chat-topics')
const emptySearch = chat.querySelector('.chat-empty')
let opener = chatToggle

const supportTopics = [
  ['Заявка и стоимость', [
    ['Что указать в заявке?', 'Напишите, на чём нужна вышивка, где её разместить, примерный размер и количество изделий. Если заказ нужен к определённой дате, укажите её.'],
    ['Сколько стоит вышивка?', 'Цена зависит от материала, размера, сложности рисунка и тиража. Для ориентира воспользуйтесь калькулятором, точную стоимость согласуем после заявки.'],
    ['Что входит в расчёт калькулятора?', 'Это ориентир для вышивки одного рисунка на всей партии. Стоимость изделия и доставки рассчитывается отдельно.'],
    ['Когда и как оплачивать?', 'Условия оплаты согласуем вместе с макетом, ценой и сроком до начала работы.'],
  ]],
  ['Макет и материалы', [
    ['У меня нет готового макета. Как описать идею?', 'Пришлите фотографию или опишите рисунок словами. Если нужна надпись, напишите её точно так, как она должна выглядеть на изделии.'],
    ['Какой файл можно приложить?', 'Загрузите фотографию, рисунок или логотип в JPG, PNG или WebP до 5 МБ. Если файл не подходит, опишите идею в заявке.'],
    ['Можно принести своё изделие?', 'Пришлите фото изделия и состав ткани, если он известен. Уточним, можно ли сделать вышивку и куда её лучше разместить.'],
    ['Когда увижу макет и можно ли его изменить?', 'До начала вышивки согласуем рисунок, расположение и цвета. Если после согласования нужны правки, обсудим их влияние на цену и сроки.'],
  ]],
  ['Сроки и получение', [
    ['Успеете к нужной дате?', 'Укажите дату в заявке. Подтвердим срок после того, как уточним рисунок, материал и объём заказа.'],
    ['Где мой заказ?', 'История заказов будет доступна на рабочем сайте.'],
    ['Самовывоз или доставка?', 'Способ получения и стоимость доставки согласуем при подтверждении заказа. О готовности к выдаче сообщим после проверки и упаковки.'],
  ]],
]

function toggleChat(open, trigger = opener) {
  chat.hidden = !open
  chatToggle.setAttribute('aria-expanded', String(open))
  footerChat.setAttribute('aria-expanded', String(open))
  if (open) {
    opener = trigger
    chatClose.focus()
  } else {
    opener.focus({ preventScroll: true })
  }
}

chatToggle.addEventListener('click', () => toggleChat(chat.hidden, chatToggle))
footerChat.addEventListener('click', () => toggleChat(chat.hidden, footerChat))
chatClose.addEventListener('click', () => toggleChat(false))
chat.addEventListener('keydown', event => {
  if (event.key === 'Escape') toggleChat(false)
})
chat.querySelector('.chat-contact').addEventListener('click', () => {
  toggleChat(false)
})
chat.querySelector('.chat-calculator').addEventListener('click', () => {
  toggleChat(false)
  calculator.elements.width.focus({ preventScroll: true })
})

const searchText = value => value.toLocaleLowerCase('ru').replaceAll('ё', 'е')
const supportGroups = supportTopics.map(([title, questions]) => {
  const section = document.createElement('section')
  const heading = document.createElement('h3')
  heading.textContent = title
  section.append(heading)
  const items = questions.map(([question, answer]) => {
    const details = document.createElement('details')
    const summary = document.createElement('summary')
    summary.textContent = question
    const content = document.createElement('p')
    content.textContent = answer
    details.append(summary, content)
    section.append(details)
    return { details, text: searchText(`${title} ${question} ${answer}`) }
  })
  topics.append(section)
  return { section, items }
})

chatSearch.addEventListener('input', () => {
  const words = searchText(chatSearch.value).match(/[\p{L}\p{N}]+/gu) ?? []
  for (const { section, items } of supportGroups) {
    for (const { details, text } of items) {
      details.hidden = !words.every(word => text.includes(word))
    }
    section.hidden = items.every(({ details }) => details.hidden)
  }
  emptySearch.hidden = supportGroups.some(({ section }) => !section.hidden)
  chatBody.scrollTop = 0
})
