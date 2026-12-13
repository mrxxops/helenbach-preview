import { examples } from './catalog.mjs'

const dialog = document.querySelector('#product-dialog')
const gallery = document.querySelector('#products')

for (const example of examples) {
  const article = document.createElement('article')
  article.className = 'card product-card'
  article.dataset.category = example.category
  article.innerHTML = `
    <img class="product-photo" width="420" height="270" loading="lazy" alt="">
    <div class="product-body">
      <p class="product-category"></p><h3></h3>
      <button class="text-link" type="button">Подробнее <span aria-hidden="true">↗</span></button>
    </div>`
  article.querySelector('img').src = `./assets/${example.id}.jpg`
  article.querySelector('img').alt = example.name
  article.querySelector('.product-category').textContent = example.label
  article.querySelector('h3').textContent = example.name
  const details = article.querySelector('button')
  details.setAttribute('aria-label', `Подробнее о примере «${example.name}»`)
  details.addEventListener('click', () => {
    const photo = dialog.querySelector('img')
    photo.src = `./assets/${example.id}.jpg`
    photo.alt = example.name
    dialog.querySelector('.eyebrow').textContent = example.label
    dialog.querySelector('h2').textContent = example.name
    dialog.querySelector('.dialog-description').textContent = example.description
    dialog.showModal()
  })
  gallery.append(article)
}

const filters = [...document.querySelectorAll('[data-filter]')]
for (const filter of filters) {
  filter.addEventListener('click', () => {
    for (const button of filters) button.setAttribute('aria-pressed', String(button === filter))
    for (const card of gallery.children) {
      card.hidden = filter.dataset.filter !== 'all' && card.dataset.category !== filter.dataset.filter
    }
  })
}

dialog.querySelector('.close-dialog').addEventListener('click', () => dialog.close())

const chat = document.querySelector('#chat-panel')
const chatToggle = document.querySelector('#chat-toggle')
const chatClose = document.querySelector('#chat-close')
const messages = chat.querySelector('.chat-messages')
const suggestions = chat.querySelector('.chat-suggestions')
let opener = chatToggle

const questions = [
  ['Как оформить заказ?', 'В макете заявки можно посмотреть, какие сведения понадобятся для заказа. Отправка станет доступна на рабочем сайте.'],
  ['Сколько стоит вышивка?', 'Цена зависит от размера рисунка, ткани и сложности. Стоимость согласуем по почте после заявки.'],
  ['Какие сроки?', 'Срок зависит от объёма и сложности заказа. Если вышивка нужна к определённой дате, укажите её в заявке.'],
  ['Как приложить пример?', 'Прикрепите в заявке файл JPG, PNG или WebP размером до 5 МБ.'],
  ['Как получить заказ?', 'Мы находимся в Астрахани. Подходящий способ получения согласуем при подтверждении заказа.'],
  ['Можно ли внести правки?', 'Правки лучше обсудить на этапе эскиза. После начала вышивки уточним, какие изменения возможны.'],
]

function toggleChat(open, trigger = opener) {
  chat.hidden = !open
  chatToggle.setAttribute('aria-expanded', String(open))
  if (open) {
    opener = trigger
    suggestions.querySelector('button').focus()
  } else {
    opener.focus()
  }
}

chatToggle.addEventListener('click', () => toggleChat(chat.hidden, chatToggle))
document.querySelector('#footer-chat').addEventListener('click', event => toggleChat(true, event.currentTarget))
chatClose.addEventListener('click', () => toggleChat(false))
chat.addEventListener('keydown', event => {
  if (event.key === 'Escape') toggleChat(false)
})
chat.querySelector('.chat-contact').addEventListener('click', () => {
  toggleChat(false)
})

for (const [question, answer] of questions) {
  const button = document.createElement('button')
  button.type = 'button'
  button.textContent = question
  button.addEventListener('click', () => {
    const user = document.createElement('p')
    user.className = 'chat-bubble chat-user'
    user.textContent = question
    const reply = document.createElement('p')
    reply.className = 'chat-bubble'
    reply.textContent = answer
    messages.replaceChildren(user, reply)
  })
  suggestions.append(button)
}
