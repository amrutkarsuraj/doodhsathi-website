// The contact form. contact.php on the web host turns it into an email.
const words = {
  en: { send: 'Send', busy: 'Sending…', name: 'Please write your name.', mobile: 'Please check the mobile number. It needs 10 digits.', email: 'Please check the email address.', many: 'Several messages have come from here already. Please try again in an hour.', fail: 'The message did not go. Please check the internet and try again.', dev: 'The form is working, but mail only goes out once the site is on your web host.', back: (n) => `We have your message and will reply on ${n}.` },
  mr: { send: 'पाठवा', busy: 'पाठवत आहे…', name: 'कृपया तुमचे नाव लिहा.', mobile: 'कृपया मोबाईल क्रमांक तपासा. तो 10 अंकी हवा.', email: 'कृपया ईमेल पत्ता तपासा.', many: 'येथून आधीच बरेच संदेश आले आहेत. एका तासाने पुन्हा प्रयत्न करा.', fail: 'संदेश गेला नाही. इंटरनेट तपासा आणि पुन्हा प्रयत्न करा.', dev: 'फॉर्म चालतो आहे, पण साइट वेब होस्टवर टाकल्यावरच मेल जाईल.', back: (n) => `तुमचा संदेश मिळाला. आम्ही ${n} वर संपर्क करू.` },
}
const plain = (s) => s.replace(/[०-९]/g, (d) => d.charCodeAt(0) - 0x966)

export function contactForm(section) {
  const root = document.documentElement, say = () => words[root.lang === 'mr' ? 'mr' : 'en']
  const form = section.querySelector('form'), card = section.querySelector('.card'), note = section.querySelector('.note')
  const button = form.querySelector('[type=submit]'), back = section.querySelector('.back'), reply = section.querySelector('#reply')
  let sentTo = ''
  back.inert = true

  function problem(text, names = []) {
    note.textContent = text
    for (const el of form.elements) names.includes(el.name) ? el.setAttribute('aria-invalid', 'true') : el.removeAttribute('aria-invalid')
    if (names.length) form.elements[names[0]].focus()
  }
  function check() {
    const f = form.elements, digits = plain(f.mobile.value).replace(/\D/g, '')
    if (!f.name.value.trim()) return 'name'
    if (digits.length < 10 || digits.length > 13) return 'mobile'
    if (!f.email.checkValidity()) return 'email'
  }
  form.addEventListener('input', (e) => { e.target.removeAttribute('aria-invalid'); note.textContent = '' })
  form.addEventListener('submit', async (e) => {
    e.preventDefault()
    if (button.disabled) return
    const wrong = check()
    if (wrong) return problem(say()[wrong], [wrong])
    const data = new FormData(form)
    data.set('mobile', plain(data.get('mobile'))); data.set('lang', root.lang)
    problem(''); button.disabled = true; button.textContent = say().busy
    let answer = null
    try { answer = await (await fetch('./contact.php', { method: 'POST', body: data, signal: AbortSignal.timeout(25000) })).json() } catch {}
    button.disabled = false; button.textContent = say().send
    if (answer?.fields) return problem(say()[answer.fields[0]], answer.fields)
    if (!answer?.ok) return problem(import.meta.env.DEV ? say().dev : answer?.error === 'busy' ? say().many : say().fail)
    sentTo = data.get('mobile'); reply.textContent = say().back(sentTo)
    form.reset(); form.inert = true; back.inert = false; card.classList.add('sent')
    back.querySelector('button').focus({ preventScroll: true })
    back.querySelector('h3').scrollIntoView({ block: 'center', behavior: root.classList.contains('motion') ? 'smooth' : 'instant' })
  })
  back.querySelector('button').addEventListener('click', () => {
    form.inert = false; back.inert = true; card.classList.remove('sent'); form.elements.name.focus({ preventScroll: true })
  })
  new MutationObserver(() => { if (sentTo) reply.textContent = say().back(sentTo) }).observe(root, { attributeFilter: ['lang'] })
  new IntersectionObserver(([e], me) => { if (e.isIntersecting) { card.classList.add('in'); me.disconnect() } }, { threshold: 0.15 }).observe(section)
}
