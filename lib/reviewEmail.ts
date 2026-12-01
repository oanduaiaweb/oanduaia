/**
 * The thank-you mail sent the day after a guest checks out, asking for a Google review.
 *
 * Plain text, one link, signed by the hosts. Google reviews are what move Oanduaia up in Maps,
 * and almost nobody leaves one unless asked while the stay is still fresh.
 */
import { WRITE_REVIEW_URL } from './reviews'

type Copy = { subject: string; hello: (n: string) => string; body: string; ask: string; bye: string }

const SIGN = (lang: string) => `${lang === 'et' ? 'Toomas ja Aigi' : 'Toomas & Aigi'}
Oanduaia
+372 520 2044 · www.oanduaia.ee`

const COPY: Record<string, Copy> = {
  et: {
    subject: 'Aitäh, et olite Oanduaias',
    hello: n => (n ? `Tere, ${n}!` : 'Tere!'),
    body: 'Aitäh, et olite meie külaline. Loodame, et saun, mets ja vaikus meeldisid teile.',
    ask: 'Kui teil on hetk aega, oleksime väga tänulikud lühikese arvustuse eest Google’is – see aitab teistel meie väikese koha Lahemaal üles leida:',
    bye: 'Ootame teid alati tagasi.\n\nSoojade soovidega',
  },
  en: {
    subject: 'Thank you for staying at Oanduaia',
    hello: n => (n ? `Hello ${n},` : 'Hello,'),
    body: 'Thank you for staying with us. We hope you enjoyed the sauna, the forest and the quiet.',
    ask: 'If you have a minute, a short review on Google would mean a lot to us – it helps other travellers find our small place in Lahemaa:',
    bye: 'You are always welcome back.\n\nWarm wishes,',
  },
  de: {
    subject: 'Vielen Dank für Ihren Aufenthalt in Oanduaia',
    hello: n => (n ? `Hallo ${n},` : 'Hallo,'),
    body: 'vielen Dank, dass Sie unser Gast waren. Wir hoffen, Sie haben die Sauna, den Wald und die Ruhe genossen.',
    ask: 'Wenn Sie eine Minute Zeit haben, würde uns eine kurze Bewertung bei Google sehr freuen – sie hilft anderen Reisenden, unseren kleinen Ort in Lahemaa zu finden:',
    bye: 'Sie sind jederzeit wieder herzlich willkommen.\n\nHerzliche Grüße',
  },
  ru: {
    subject: 'Спасибо, что остановились в Oanduaia',
    hello: n => (n ? `Здравствуйте, ${n}!` : 'Здравствуйте!'),
    body: 'Спасибо, что были нашими гостями. Надеемся, вам понравились баня, лес и тишина.',
    ask: 'Если у вас найдётся минутка, мы будем очень благодарны за короткий отзыв в Google – он помогает другим путешественникам найти наше небольшое место в Лахемаа:',
    bye: 'Будем рады видеть вас снова.\n\nС тёплыми пожеланиями,',
  },
  fi: {
    subject: 'Kiitos vierailustasi Oanduaiassa',
    hello: n => (n ? `Hei ${n},` : 'Hei,'),
    body: 'kiitos, että olit vieraanamme. Toivottavasti nautit saunasta, metsästä ja hiljaisuudesta.',
    ask: 'Jos sinulla on hetki aikaa, lyhyt arvio Googlessa merkitsisi meille paljon – se auttaa muita matkailijoita löytämään pienen paikkamme Lahemaalla:',
    bye: 'Olet aina tervetullut takaisin.\n\nLämpimin terveisin',
  },
  lv: {
    subject: 'Paldies, ka viesojāties Oanduaia',
    hello: n => (n ? `Labdien, ${n}!` : 'Labdien!'),
    body: 'Paldies, ka bijāt mūsu viesi. Ceram, ka jums patika pirts, mežs un klusums.',
    ask: 'Ja jums ir minūte laika, mēs būtu ļoti pateicīgi par īsu atsauksmi Google – tā palīdz citiem ceļotājiem atrast mūsu nelielo vietu Lahemā:',
    bye: 'Vienmēr gaidīsim jūs atpakaļ.\n\nAr siltiem sveicieniem',
  },
  sv: {
    subject: 'Tack för att du bodde hos oss på Oanduaia',
    hello: n => (n ? `Hej ${n},` : 'Hej,'),
    body: 'tack för att du var vår gäst. Vi hoppas att du njöt av bastun, skogen och stillheten.',
    ask: 'Om du har en minut skulle en kort recension på Google betyda mycket för oss – den hjälper andra resenärer att hitta vårt lilla ställe i Lahemaa:',
    bye: 'Du är alltid välkommen tillbaka.\n\nVarma hälsningar',
  },
  es: {
    subject: 'Gracias por alojarte en Oanduaia',
    hello: n => (n ? `Hola, ${n}:` : 'Hola:'),
    body: 'Gracias por alojarte con nosotros. Esperamos que hayas disfrutado de la sauna, el bosque y la tranquilidad.',
    ask: 'Si tienes un minuto, una breve reseña en Google significaría mucho para nosotros: ayuda a otros viajeros a encontrar nuestro pequeño rincón en Lahemaa:',
    bye: 'Aquí siempre tendrás las puertas abiertas.\n\nUn cordial saludo,',
  },
}

const firstName = (name: string) => (name.includes('@') ? '' : name.trim().split(/\s+/)[0] ?? '')

export function reviewLetter(name: string, lang: string | undefined): { subject: string; text: string } {
  const l = lang && COPY[lang] ? lang : 'en'
  const c = COPY[l]
  const text = [c.hello(firstName(name)), '', c.body, '', c.ask, WRITE_REVIEW_URL, '', c.bye, SIGN(l)].join('\n')
  return { subject: c.subject, text }
}
