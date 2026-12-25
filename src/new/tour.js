// The ten tiles on the home screen: where each sits on dashboard.webp (column, row),
// the screen it opens, and what to say about it in both languages.
export const tiles = [
  [0, 0, 'entry-4', 'Collection', 'Every can, morning and evening. The same can cannot be entered twice.', 'संकलन', 'सकाळ आणि संध्याकाळचा प्रत्येक कॅन. एकच कॅन दोनदा नोंदवता येत नाही.'],
  [1, 0, 'farmers', 'Farmer', 'Number, village, mobile, milk type and bank details in one place.', 'शेतकरी', 'क्रमांक, गाव, मोबाईल, दुधाचा प्रकार आणि बँक तपशील एकाच ठिकाणी.'],
  [2, 0, 'centers', 'Center', 'Add each collection centre with its own payment cycle.', 'केंद्र', 'प्रत्येक संकलन केंद्र त्याच्या पेमेंट कालावधीसह जोडा.'],
  [3, 0, 'feed', 'Feed', 'Sell a bag against the farmer’s number. It waits there until payday.', 'खाद्य', 'शेतकऱ्याच्या क्रमांकावर बॅग द्या. पेमेंटपर्यंत नोंद तिथेच राहते.'],
  [0, 1, 'advance-history', 'Advance', 'Who took how much, and when, with a voucher number.', 'उचल', 'कोणी, किती आणि कधी उचल घेतली, व्हाउचर क्रमांकासह.'],
  [1, 1, 'deduction', 'Deduction', 'Note it once. It comes off the next payment on its own.', 'कपात', 'एकदा नोंदवा. पुढच्या पेमेंटमधून आपोआप वजा होते.'],
  [2, 1, 'pay-1', 'Payment', 'Milk minus everything owed, by cash, UPI or bank.', 'पेमेंट', 'दुधाच्या रकमेतून सर्व येणे वजा. रोख, UPI किंवा बँक.'],
  [3, 1, 'rate-chart', 'Rate Chart', 'Enter a base rate and the change per 0.1. The app builds the whole chart.', 'दर तक्ता', 'मूळ दर आणि प्रत्येक 0.1 चा बदल टाका. पूर्ण तक्ता ॲप तयार करते.'],
  [1, 2, 'reports', 'Reports', 'Collection, payment and farmer statements for any dates, on A4 or as PDF.', 'अहवाल', 'कोणत्याही तारखांचे संकलन, पेमेंट आणि शेतकरी विवरण, A4 वर किंवा PDF मध्ये.'],
  [2, 2, 'settings', 'Settings', 'Backup folder, PIN, text size and colours.', 'सेटिंग्ज', 'बॅकअप फोल्डर, पिन, अक्षरांचा आकार आणि रंग.'],
]
// Tile corners as fractions of the 2420 x 1512 picture.
export const place = (c, r) => ({ left: `${(110 + c * 258.7) / 24.2}%`, top: `${(567 + r * 259) / 15.12}%`, width: `${233 / 24.2}%`, height: `${233 / 15.12}%` })
export const home = {
  en: ['Pick a tile', 'Start with the one you would use most.', (n) => `${n} of 10 screens opened`],
  mr: ['एक चौकोन निवडा', 'तुम्ही सर्वात जास्त वापराल त्यापासून सुरुवात करा.', (n) => `10 पैकी ${n} स्क्रीन पाहिल्या`],
}
