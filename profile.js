import { orderLabels, orderStages } from './order-status.mjs'
import { demoOrders } from './profile-demo.mjs'
import { revealOnScroll } from './reveal.mjs'

const auth = document.querySelector('#auth')
const dashboard = document.querySelector('#dashboard')
const form = document.querySelector('#auth-form')
const notice = document.querySelector('#profile-notice')
const authError = document.querySelector('#auth-error')
const list = document.querySelector('#orders-list')
const template = document.querySelector('#order-card')
const loginTabs = [...document.querySelectorAll('[data-auth]')]
const orderTabs = [...document.querySelectorAll('[data-orders]')]
const date = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Astrakhan' })
const rubles = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 })
const query = new URLSearchParams(location.search)
const backToOrder = query.get('next') === 'order'
const isDemo = true
let authMode = 'login'
let filter = 'all'
let orders = []

async function api(path, body) {
  const options = { cache: 'no-store' }
  if (body !== undefined) {
    options.method = 'POST'
    options.headers = { 'Content-Type': 'application/json' }
    options.body = JSON.stringify(body)
  }
  const response = await fetch(path, options)
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('Личный кабинет временно недоступен.')
  }
  const data = await response.json()
  if (!response.ok) throw Object.assign(new Error(data.error), { status: response.status })
  return data
}

function showNotice(message = '') {
  notice.textContent = message
  notice.hidden = !message
}

function showAccount(account) {
  auth.hidden = Boolean(account)
  dashboard.hidden = !account
  showNotice()
  if (account) document.querySelector('#account-identity').textContent = `${account.name} · ${account.email}`
  else {
    orders = []
    list.replaceChildren()
  }
}

function addInfo(list, label, value, url) {
  const name = document.createElement('dt')
  const entry = document.createElement('dd')
  name.textContent = label
  if (url?.startsWith('https://')) {
    const link = document.createElement('a')
    link.className = 'text-link'
    link.href = url
    link.rel = 'noreferrer'
    link.target = '_blank'
    link.textContent = value
    entry.append(link)
  } else entry.textContent = value
  list.append(name, entry)
}

function renderOrder(order, open) {
  const card = template.content.firstElementChild.cloneNode(true)
  card.dataset.status = order.status
  card.open = open
  card.querySelector('h2').textContent = order.item
  card.querySelector('.order-title p').textContent = `№ ${order.id} · ${date.format(new Date(order.receivedAt))}`
  card.querySelector('.order-badge').textContent = orderLabels[order.status]
  card.querySelector('.order-description').textContent = order.description

  const progress = card.querySelector('.order-progress')
  progress.hidden = order.status === 'canceled'
  if (!progress.hidden) {
    const active = orderStages.findIndex(([status]) => status === order.status)
    for (const [index, [status, label]] of orderStages.entries()) {
      const step = document.createElement('li')
      step.textContent = label
      if (index < active) step.className = 'passed'
      if (status === order.status) step.setAttribute('aria-current', 'step')
      progress.append(step)
    }
  }

  const info = card.querySelector('.order-info')
  addInfo(info, 'Стоимость', order.amount === null ? 'На согласовании' : rubles.format(order.amount))
  addInfo(info, 'Оплата', order.paid === null ? 'На согласовании' : order.paid ? 'Оплачено' : 'Ожидает оплаты')
  if (order.carrier) addInfo(info, 'Служба доставки', order.carrier)
  if (order.tracking) addInfo(info, 'Трек-номер', order.tracking, order.trackingUrl)

  const history = card.querySelector('.order-history ol')
  for (const event of [...order.history].reverse()) {
    const row = document.createElement('li')
    const label = document.createElement('strong')
    const time = document.createElement('time')
    label.textContent = orderLabels[event.status]
    time.dateTime = event.at
    time.textContent = date.format(new Date(event.at))
    row.append(label, time)
    if (event.note) {
      const note = document.createElement('p')
      note.textContent = event.note
      row.append(note)
    }
    history.append(row)
  }
  return card
}

function renderOrders() {
  const selected = orders.filter(order => {
    if (filter === 'all') return true
    const finished = ['delivered', 'canceled'].includes(order.status)
    return filter === 'finished' ? finished : !finished
  })
  list.replaceChildren(...selected.map((order, index) => renderOrder(order, index === 0)))
  if (selected.length) {
    revealOnScroll(list.children)
    return
  }
  const empty = document.createElement('p')
  empty.className = 'card order-empty'
  empty.textContent = orders.length ? 'В этой группе пока нет заказов.' : 'У вас пока нет заказов. Отправьте заявку после входа, чтобы она появилась здесь.'
  list.append(empty)
}

async function refreshOrders() {
  try {
    const result = await api('/api/orders')
    orders = result.orders
    renderOrders()
    showNotice()
  } catch (error) {
    if (error.status === 401) showAccount(null)
    showNotice(error.message)
  }
}

for (const tab of loginTabs) {
  tab.addEventListener('click', () => {
    authMode = tab.dataset.auth
    const register = authMode === 'register'
    for (const item of loginTabs) item.setAttribute('aria-pressed', String(item === tab))
    document.querySelector('#registration-name').hidden = !register
    document.querySelector('#password-hint').hidden = !register
    form.elements.name.required = register
    form.elements.password.autocomplete = register ? 'new-password' : 'current-password'
    form.querySelector('[type=submit]').textContent = register ? 'Создать аккаунт' : 'Войти'
    authError.hidden = true
  })
}

form.addEventListener('submit', async event => {
  event.preventDefault()
  const button = form.querySelector('[type=submit]')
  button.disabled = true
  authError.hidden = true
  try {
    const { account } = await api(`/api/account/${authMode}`, Object.fromEntries(new FormData(form)))
    form.reset()
    if (backToOrder) {
      location.assign('/#custom')
      return
    }
    showAccount(account)
    await refreshOrders()
  } catch (error) {
    authError.textContent = error.message
    authError.hidden = false
  } finally {
    button.disabled = false
  }
})

for (const tab of orderTabs) {
  tab.addEventListener('click', () => {
    filter = tab.dataset.orders
    for (const item of orderTabs) item.setAttribute('aria-pressed', String(item === tab))
    renderOrders()
  })
}
document.querySelector('#refresh-orders').addEventListener('click', refreshOrders)
document.querySelector('#profile-logout').addEventListener('click', async () => {
  try {
    await api('/api/account/logout', {})
    showAccount(null)
  } catch (error) {
    showNotice(error.message)
  }
})

if (isDemo) {
  document.title = 'Пример личного кабинета — HelenBach'
  dashboard.hidden = false
  document.querySelector('#account-identity').textContent = 'Этапы работы, стоимость и доставка по каждому заказу.'
  document.querySelector('#profile-logout').hidden = true
  document.querySelector('#refresh-orders').hidden = true
  const returnLink = document.querySelector('#profile-return')
  returnLink.textContent = 'На главную'
  returnLink.href = returnLink.href.split('#')[0]
  notice.classList.add('demo-notice')
  showNotice('Демоверсия с вымышленными заказами. Вход и регистрация для просмотра не нужны.')
  orders = demoOrders
  renderOrders()
} else {
  try {
    const { account } = await api('/api/account')
    showAccount(account)
    if (account) await refreshOrders()
  } catch (error) {
    showNotice(error.message)
  }
}
