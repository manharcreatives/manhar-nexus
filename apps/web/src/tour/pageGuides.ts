import type { TourLang } from './content';

/**
 * Per-page guides: what a page is for, the steps to do the common jobs on it, and one tip. Three languages,
 * kept in code like the dashboard tour (the reader picks the language independently of the app language).
 * Wording deliberately avoids exact button labels so a label change does not make a guide wrong.
 */
export interface GuideCopy {
  intro: string;
  steps: readonly string[];
  tip: string;
}
export interface PageGuide {
  path: string;
  title: Record<TourLang, string>;
  copy: Record<TourLang, GuideCopy>;
}

export const GUIDE_UI: Record<
  TourLang,
  { button: string; heading: (page: string) => string; stepsTitle: string; tipTitle: string; close: string; nudge: string; show: string; later: string; language: string }
> = {
  en: {
    button: 'How this page works',
    heading: (page) => `How “${page}” works`,
    stepsTitle: 'Step by step',
    tipTitle: 'Good to know',
    close: 'Got it',
    nudge: 'First time on this page? See a short guide.',
    show: 'Show me',
    later: 'Not now',
    language: 'Language',
  },
  hi: {
    button: 'यह पेज कैसे चलता है',
    heading: (page) => `“${page}” कैसे चलता है`,
    stepsTitle: 'चरण दर चरण',
    tipTitle: 'ध्यान रखें',
    close: 'समझ गया',
    nudge: 'इस पेज पर पहली बार? छोटी गाइड देखिए।',
    show: 'दिखाइए',
    later: 'अभी नहीं',
    language: 'भाषा',
  },
  gu: {
    button: 'આ પેજ કેવી રીતે ચાલે છે',
    heading: (page) => `“${page}” કેવી રીતે ચાલે છે`,
    stepsTitle: 'પગલે પગલે',
    tipTitle: 'ધ્યાનમાં રાખો',
    close: 'સમજાઈ ગયું',
    nudge: 'આ પેજ પર પહેલી વાર? નાની ગાઇડ જુઓ.',
    show: 'બતાવો',
    later: 'હમણાં નહીં',
    language: 'ભાષા',
  },
};

export const PAGE_GUIDES: readonly PageGuide[] = [
  {
    path: '/',
    title: { en: 'Home', hi: 'होम', gu: 'હોમ' },
    copy: {
      en: {
        intro: 'Home shows today at a glance, so you know what to do first.',
        steps: [
          'Look at the top cards: sales so far today, open tables and bills waiting for payment.',
          'Check “needs attention” items. Each one opens the page where you can fix it.',
          'Use the left menu (or press / to search) to jump to any page.',
          'On a phone, tap the menu button at the top to open the same list.',
        ],
        tip: 'If numbers look empty, nothing has been sold today yet. Open a table to start.',
      },
      hi: {
        intro: 'होम पर आज का पूरा हाल एक नज़र में दिखता है, ताकि पता चले पहले क्या करना है।',
        steps: [
          'ऊपर के कार्ड देखिए: आज की अब तक की बिक्री, खुली टेबलें और पेमेंट का इंतज़ार करते बिल।',
          '“ध्यान देने वाली” बातें देखिए। हर एक उसी पेज पर ले जाती है जहाँ उसे ठीक किया जा सकता है।',
          'बाईं ओर के मेन्यू से (या / दबाकर खोजकर) किसी भी पेज पर जाइए।',
          'फोन पर, ऊपर का मेन्यू बटन दबाइए, वही सूची खुल जाएगी।',
        ],
        tip: 'अगर आँकड़े खाली दिखें तो आज अभी कुछ बिका नहीं है। शुरू करने के लिए कोई टेबल खोलिए।',
      },
      gu: {
        intro: 'હોમ પર આજનું આખું ચિત્ર એક નજરમાં દેખાય છે, જેથી ખબર પડે કે પહેલા શું કરવું.',
        steps: [
          'ઉપરના કાર્ડ જુઓ: આજનું અત્યાર સુધીનું વેચાણ, ખુલ્લા ટેબલ અને પેમેન્ટની રાહ જોતા બિલ.',
          '“ધ્યાન આપવા જેવી” બાબતો જુઓ. દરેક તે પેજ પર લઈ જાય છે જ્યાં તેને ઠીક કરી શકાય.',
          'ડાબા મેનુથી (અથવા / દબાવીને શોધીને) કોઈ પણ પેજ પર જાઓ.',
          'ફોન પર ઉપરનું મેનુ બટન દબાવો, એ જ યાદી ખુલશે.',
        ],
        tip: 'આંકડા ખાલી દેખાય તો આજે હજી કંઈ વેચાયું નથી. શરૂ કરવા કોઈ ટેબલ ખોલો.',
      },
    },
  },
  {
    path: '/tables',
    title: { en: 'Tables & Sessions', hi: 'टेबल और सेशन', gu: 'ટેબલ અને સેશન' },
    copy: {
      en: {
        intro: 'This is where service happens: open a table, take the order, send it to the kitchen, then bill.',
        steps: [
          'Pick a free table to open a session for the guests sitting there.',
          'Add dishes to the order. Add notes such as “less spicy” when the guest asks.',
          'Send the order to the kitchen. Dishes appear on the Kitchen Display straight away.',
          'When the guests are done, make the bill, collect payment, then close the table so it is free again.',
        ],
        tip: 'A table with an unpaid bill cannot be closed. Collect the payment first.',
      },
      hi: {
        intro: 'सर्विस यहीं चलती है: टेबल खोलिए, ऑर्डर लीजिए, किचन को भेजिए, फिर बिल बनाइए।',
        steps: [
          'खाली टेबल चुनिए और वहाँ बैठे मेहमानों के लिए सेशन खोलिए।',
          'ऑर्डर में डिश जोड़िए। मेहमान कहें तो “कम तीखा” जैसा नोट भी लिखिए।',
          'ऑर्डर किचन को भेजिए। डिश तुरंत किचन डिस्प्ले पर दिख जाती हैं।',
          'मेहमान खा लें तो बिल बनाइए, पेमेंट लीजिए, फिर टेबल बंद कीजिए ताकि वह दोबारा खाली हो जाए।',
        ],
        tip: 'जिस टेबल का बिल बाकी हो उसे बंद नहीं कर सकते। पहले पेमेंट ले लीजिए।',
      },
      gu: {
        intro: 'સર્વિસ અહીં ચાલે છે: ટેબલ ખોલો, ઓર્ડર લો, કિચનમાં મોકલો, પછી બિલ બનાવો.',
        steps: [
          'ખાલી ટેબલ પસંદ કરો અને ત્યાં બેઠેલા મહેમાનો માટે સેશન ખોલો.',
          'ઓર્ડરમાં ડિશ ઉમેરો. મહેમાન કહે તો “ઓછું તીખું” જેવી નોંધ પણ લખો.',
          'ઓર્ડર કિચનમાં મોકલો. ડિશ તરત કિચન ડિસ્પ્લે પર દેખાય છે.',
          'મહેમાન જમી લે એટલે બિલ બનાવો, પેમેન્ટ લો, પછી ટેબલ બંધ કરો જેથી તે ફરી ખાલી થાય.',
        ],
        tip: 'જે ટેબલનું બિલ બાકી હોય તેને બંધ કરી શકાતું નથી. પહેલા પેમેન્ટ લઈ લો.',
      },
    },
  },
  {
    path: '/guest-orders',
    title: { en: 'Guest orders', hi: 'गेस्ट ऑर्डर', gu: 'ગેસ્ટ ઓર્ડર' },
    copy: {
      en: {
        intro: 'Customers scan the table QR and order from their own phone. Those orders wait here for you.',
        steps: [
          'A new guest order appears in the list with the table name and the dishes.',
          'Check it. If it looks right, approve it and it goes to the kitchen.',
          'If something is wrong (a sold-out dish, a mistake), reject it or ask the guest at the table.',
          'Approved orders are added to that table’s bill automatically.',
        ],
        tip: 'Keep this page open on a tablet near the counter so no order is missed.',
      },
      hi: {
        intro: 'ग्राहक टेबल का QR स्कैन करके अपने फोन से ऑर्डर देते हैं। वे ऑर्डर आपके लिए यहाँ रुके रहते हैं।',
        steps: [
          'नया गेस्ट ऑर्डर टेबल के नाम और डिशों के साथ सूची में दिखता है।',
          'उसे जाँचिए। ठीक लगे तो मंज़ूर कीजिए, वह किचन को चला जाएगा।',
          'कुछ गड़बड़ हो (डिश ख़त्म, ग़लती) तो उसे नामंज़ूर कीजिए या टेबल पर मेहमान से पूछ लीजिए।',
          'मंज़ूर ऑर्डर अपने आप उस टेबल के बिल में जुड़ जाते हैं।',
        ],
        tip: 'यह पेज काउंटर के पास टैबलेट पर खुला रखिए, ताकि कोई ऑर्डर छूटे नहीं।',
      },
      gu: {
        intro: 'ગ્રાહકો ટેબલનો QR સ્કેન કરીને પોતાના ફોનથી ઓર્ડર આપે છે. તે ઓર્ડર તમારા માટે અહીં રાહ જુએ છે.',
        steps: [
          'નવો ગેસ્ટ ઓર્ડર ટેબલના નામ અને ડિશ સાથે યાદીમાં દેખાય છે.',
          'તેને તપાસો. બરાબર લાગે તો મંજૂર કરો, તે કિચનમાં જશે.',
          'કંઈ ખોટું હોય (ડિશ પૂરી, ભૂલ) તો નામંજૂર કરો અથવા ટેબલ પર મહેમાનને પૂછી લો.',
          'મંજૂર થયેલા ઓર્ડર આપમેળે તે ટેબલના બિલમાં ઉમેરાય છે.',
        ],
        tip: 'આ પેજ કાઉન્ટર પાસે ટેબ્લેટ પર ખુલ્લું રાખો, જેથી કોઈ ઓર્ડર ચૂકી ન જાઓ.',
      },
    },
  },
  {
    path: '/kitchen',
    title: { en: 'Kitchen Display', hi: 'किचन डिस्प्ले', gu: 'કિચન ડિસ્પ્લે' },
    copy: {
      en: {
        intro: 'The kitchen sees every order here in the order it arrived, so nothing is forgotten.',
        steps: [
          'New dishes appear at the top of the queue with the table name.',
          'Start cooking the oldest first. Notes from the guest are shown with the dish.',
          'When a dish is ready, mark it ready. The waiter can see it straight away.',
          'Ready dishes leave the queue, so the screen only shows what is still to cook.',
        ],
        tip: 'Put this page on a wall screen or tablet in the kitchen and sign in with a kitchen account.',
      },
      hi: {
        intro: 'किचन को हर ऑर्डर यहाँ आने के क्रम में दिखता है, इसलिए कुछ भूलता नहीं।',
        steps: [
          'नई डिश टेबल के नाम के साथ कतार में ऊपर दिखती है।',
          'सबसे पुरानी डिश पहले बनाइए। मेहमान का नोट डिश के साथ दिखता है।',
          'डिश तैयार हो जाए तो उसे “तैयार” कीजिए। वेटर को तुरंत दिख जाती है।',
          'तैयार डिश कतार से हट जाती है, इसलिए स्क्रीन पर वही दिखता है जो बनना बाकी है।',
        ],
        tip: 'यह पेज किचन में दीवार की स्क्रीन या टैबलेट पर खोलिए और किचन अकाउंट से साइन इन कीजिए।',
      },
      gu: {
        intro: 'કિચનને દરેક ઓર્ડર અહીં આવ્યા મુજબ દેખાય છે, જેથી કંઈ ભુલાતું નથી.',
        steps: [
          'નવી ડિશ ટેબલના નામ સાથે કતારમાં ઉપર દેખાય છે.',
          'સૌથી જૂની ડિશ પહેલા બનાવો. મહેમાનની નોંધ ડિશ સાથે દેખાય છે.',
          'ડિશ તૈયાર થાય એટલે તેને “તૈયાર” કરો. વેઈટરને તરત દેખાય છે.',
          'તૈયાર ડિશ કતારમાંથી હટી જાય છે, એટલે સ્ક્રીન પર ફક્ત બનવાની બાકી ડિશ દેખાય.',
        ],
        tip: 'આ પેજ કિચનમાં દીવાલની સ્ક્રીન કે ટેબ્લેટ પર ખોલો અને કિચન એકાઉન્ટથી સાઇન ઇન કરો.',
      },
    },
  },
  {
    path: '/bills',
    title: { en: 'Bills', hi: 'बिल', gu: 'બિલ' },
    copy: {
      en: {
        intro: 'Every bill lives here, with its payments and refunds.',
        steps: [
          'Open a bill to see the dishes, taxes and the amount still due.',
          'Record how the guest paid: cash, UPI or card. You can add a part payment and the rest later.',
          'For UPI, show the QR on the bill. Set your UPI ID in Configuration first, otherwise no QR can be shown.',
          'If a payment was wrong, use refund or void with a reason. It is saved in the Activity History.',
        ],
        tip: 'Once a bill is final it cannot be edited, which keeps your sales numbers trustworthy.',
      },
      hi: {
        intro: 'हर बिल अपने पेमेंट और रिफंड के साथ यहीं रहता है।',
        steps: [
          'बिल खोलिए: डिश, टैक्स और बाकी रकम दिखेगी।',
          'लिखिए कि मेहमान ने कैसे दिया: कैश, UPI या कार्ड। आधा अभी और बाकी बाद में भी जोड़ सकते हैं।',
          'UPI के लिए बिल पर QR दिखाइए। इसके लिए पहले कॉन्फ़िगरेशन में अपनी UPI ID डालिए, वरना QR नहीं दिखेगा।',
          'पेमेंट ग़लत हो तो कारण के साथ रिफंड या रद्द कीजिए। वह गतिविधि इतिहास में दर्ज रहता है।',
        ],
        tip: 'बिल फ़ाइनल होने के बाद बदला नहीं जा सकता, इससे आपकी बिक्री के आँकड़े भरोसेमंद रहते हैं।',
      },
      gu: {
        intro: 'દરેક બિલ તેના પેમેન્ટ અને રિફંડ સાથે અહીં રહે છે.',
        steps: [
          'બિલ ખોલો: ડિશ, ટેક્સ અને બાકી રકમ દેખાશે.',
          'નોંધો કે મહેમાને કેવી રીતે ચૂકવ્યું: કૅશ, UPI કે કાર્ડ. અડધું હમણાં અને બાકી પછી પણ ઉમેરી શકાય.',
          'UPI માટે બિલ પર QR બતાવો. આ માટે પહેલા કૉન્ફિગરેશનમાં તમારી UPI ID નાખો, નહીંતર QR નહીં દેખાય.',
          'પેમેન્ટ ખોટું હોય તો કારણ સાથે રિફંડ કે રદ કરો. તે પ્રવૃત્તિ ઇતિહાસમાં નોંધાય છે.',
        ],
        tip: 'બિલ ફાઇનલ થયા પછી બદલી શકાતું નથી, એથી તમારા વેચાણના આંકડા ભરોસાપાત્ર રહે છે.',
      },
    },
  },
  {
    path: '/menu',
    title: { en: 'Menu', hi: 'मेन्यू', gu: 'મેનુ' },
    copy: {
      en: {
        intro: 'Your menu is what waiters and QR customers order from.',
        steps: [
          'Create categories first, such as Starters, Mains and Drinks.',
          'Add a dish: name, price, a photo and whether it is veg or non-veg.',
          'Add options when a dish has them: size variants, add-ons and tax.',
          'Switch a dish off when it is sold out. It disappears from the QR menu at once, and you can switch it back on later.',
        ],
        tip: 'Add photos. Dishes with a photo get ordered more from the QR menu.',
      },
      hi: {
        intro: 'आपका मेन्यू वही है जिससे वेटर और QR वाले ग्राहक ऑर्डर करते हैं।',
        steps: [
          'पहले कैटेगरी बनाइए, जैसे स्टार्टर, मेन कोर्स और ड्रिंक्स।',
          'डिश जोड़िए: नाम, दाम, फोटो और वेज या नॉन-वेज।',
          'डिश में विकल्प हों तो जोड़िए: साइज़, ऐड-ऑन और टैक्स।',
          'डिश ख़त्म हो जाए तो उसे बंद कर दीजिए। वह QR मेन्यू से तुरंत हट जाती है, बाद में फिर चालू कर सकते हैं।',
        ],
        tip: 'फोटो ज़रूर डालिए। फोटो वाली डिश QR मेन्यू से ज़्यादा ऑर्डर होती हैं।',
      },
      gu: {
        intro: 'તમારું મેનુ એ જ છે જેમાંથી વેઈટર અને QR વાળા ગ્રાહકો ઓર્ડર કરે છે.',
        steps: [
          'પહેલા કૅટેગરી બનાવો, જેમ કે સ્ટાર્ટર, મેઇન કોર્સ અને ડ્રિંક્સ.',
          'ડિશ ઉમેરો: નામ, ભાવ, ફોટો અને વેજ કે નૉન-વેજ.',
          'ડિશમાં વિકલ્પ હોય તો ઉમેરો: સાઇઝ, એડ-ઑન અને ટેક્સ.',
          'ડિશ પૂરી થઈ જાય તો તેને બંધ કરો. તે QR મેનુમાંથી તરત હટી જાય છે, પછી ફરી ચાલુ કરી શકાય.',
        ],
        tip: 'ફોટો જરૂર મૂકો. ફોટા વાળી ડિશ QR મેનુમાંથી વધુ ઓર્ડર થાય છે.',
      },
    },
  },
  {
    path: '/floor',
    title: { en: 'Floor setup', hi: 'फ़्लोर सेटअप', gu: 'ફ્લોર સેટઅપ' },
    copy: {
      en: {
        intro: 'Describe your restaurant once: the areas and the tables in them.',
        steps: [
          'Add an area, for example Ground floor, Terrace or Family hall.',
          'Add the tables in each area with a name or number and how many people they seat.',
          'Rename or remove a table if your layout changes.',
          'After this, go to Table QR codes and print a QR for each table.',
        ],
        tip: 'Use the same names your staff already say aloud, like T1 or Window 2.',
      },
      hi: {
        intro: 'अपना रेस्टोरेंट एक बार बताइए: एरिया और उनमें टेबलें।',
        steps: [
          'एरिया जोड़िए, जैसे ग्राउंड फ़्लोर, टैरेस या फ़ैमिली हॉल।',
          'हर एरिया में टेबलें जोड़िए: नाम या नंबर और कितने लोग बैठ सकते हैं।',
          'नक्शा बदले तो टेबल का नाम बदलिए या हटाइए।',
          'इसके बाद टेबल QR कोड पेज पर जाकर हर टेबल का QR प्रिंट कीजिए।',
        ],
        tip: 'वही नाम रखिए जो आपका स्टाफ़ बोलचाल में कहता है, जैसे T1 या खिड़की 2।',
      },
      gu: {
        intro: 'તમારી રેસ્ટોરન્ટ એક વાર જણાવો: એરિયા અને તેમાંના ટેબલ.',
        steps: [
          'એરિયા ઉમેરો, જેમ કે ગ્રાઉન્ડ ફ્લોર, ટેરેસ કે ફૅમિલી હૉલ.',
          'દરેક એરિયામાં ટેબલ ઉમેરો: નામ કે નંબર અને કેટલા લોકો બેસી શકે.',
          'લેઆઉટ બદલાય તો ટેબલનું નામ બદલો અથવા કાઢી નાખો.',
          'પછી ટેબલ QR કોડ પેજ પર જઈ દરેક ટેબલનો QR પ્રિન્ટ કરો.',
        ],
        tip: 'સ્ટાફ બોલચાલમાં જે નામ કહે છે તે જ રાખો, જેમ કે T1 કે બારી 2.',
      },
    },
  },
  {
    path: '/qr',
    title: { en: 'Table QR codes', hi: 'टेबल QR कोड', gu: 'ટેબલ QR કોડ' },
    copy: {
      en: {
        intro: 'Each table gets its own QR. Guests scan it to see your menu and order.',
        steps: [
          'Make sure your tables exist in Floor setup and your menu has dishes.',
          'Pick a table and download or print its QR. Print all of them together if you like.',
          'Stick the QR on the table where guests can see it easily.',
          'Scan one yourself with a phone to test. The order then arrives in Guest orders.',
        ],
        tip: 'If you lose a printed QR, just print the same one again. It does not change.',
      },
      hi: {
        intro: 'हर टेबल का अपना QR होता है। मेहमान उसे स्कैन करके मेन्यू देखते और ऑर्डर करते हैं।',
        steps: [
          'पक्का कीजिए कि फ़्लोर सेटअप में टेबलें हैं और मेन्यू में डिशें हैं।',
          'टेबल चुनकर उसका QR डाउनलोड या प्रिंट कीजिए। चाहें तो सब एक साथ प्रिंट कीजिए।',
          'QR को टेबल पर ऐसी जगह चिपकाइए जहाँ मेहमान को आसानी से दिखे।',
          'खुद फोन से एक स्कैन करके जाँचिए। ऑर्डर गेस्ट ऑर्डर पेज पर आएगा।',
        ],
        tip: 'प्रिंट किया QR खो जाए तो वही दोबारा प्रिंट कर लीजिए। वह बदलता नहीं।',
      },
      gu: {
        intro: 'દરેક ટેબલનો પોતાનો QR હોય છે. મહેમાન તેને સ્કેન કરીને મેનુ જુએ અને ઓર્ડર કરે.',
        steps: [
          'ખાતરી કરો કે ફ્લોર સેટઅપમાં ટેબલ છે અને મેનુમાં ડિશ છે.',
          'ટેબલ પસંદ કરી તેનો QR ડાઉનલોડ કે પ્રિન્ટ કરો. ઇચ્છો તો બધા સાથે પ્રિન્ટ કરો.',
          'QR ટેબલ પર એવી જગ્યાએ ચોંટાડો જ્યાં મહેમાનને સહેલાઈથી દેખાય.',
          'જાતે ફોનથી એક સ્કેન કરીને ચકાસો. ઓર્ડર ગેસ્ટ ઓર્ડર પેજ પર આવશે.',
        ],
        tip: 'પ્રિન્ટ કરેલો QR ખોવાઈ જાય તો એ જ ફરી પ્રિન્ટ કરો. તે બદલાતો નથી.',
      },
    },
  },
  {
    path: '/reports',
    title: { en: 'Reports', hi: 'रिपोर्ट', gu: 'રિપોર્ટ' },
    copy: {
      en: {
        intro: 'Know how the restaurant is really doing: sales, best dishes and payments.',
        steps: [
          'Pick the dates you want to look at, such as today, this week or a custom range.',
          'Read the totals first, then the day-by-day numbers.',
          'See the top dishes to decide what to promote and what to drop.',
          'Check payments by method (cash, UPI, card) to match your till at closing time.',
        ],
        tip: 'Do this at closing: compare the cash total here with the cash in your drawer.',
      },
      hi: {
        intro: 'जानिए रेस्टोरेंट असल में कैसा चल रहा है: बिक्री, सबसे ज़्यादा बिकने वाली डिश और पेमेंट।',
        steps: [
          'तारीख़ें चुनिए, जैसे आज, इस हफ़्ते या अपनी चुनी हुई अवधि।',
          'पहले कुल आँकड़े पढ़िए, फिर दिन-दर-दिन के।',
          'सबसे ज़्यादा बिकने वाली डिश देखकर तय कीजिए क्या बढ़ाना है और क्या हटाना है।',
          'पेमेंट को तरीके के हिसाब से (कैश, UPI, कार्ड) देखकर बंद करते समय गल्ले से मिलाइए।',
        ],
        tip: 'दुकान बंद करते समय यहाँ का कैश टोटल अपने गल्ले के कैश से मिलाइए।',
      },
      gu: {
        intro: 'જાણો રેસ્ટોરન્ટ ખરેખર કેવી ચાલે છે: વેચાણ, સૌથી વધુ વેચાતી ડિશ અને પેમેન્ટ.',
        steps: [
          'તારીખો પસંદ કરો, જેમ કે આજ, આ અઠવાડિયું કે તમારી પસંદની મુદત.',
          'પહેલા કુલ આંકડા વાંચો, પછી દિવસ-દર-દિવસના.',
          'સૌથી વધુ વેચાતી ડિશ જોઈને નક્કી કરો શું વધારવું અને શું કાઢવું.',
          'પેમેન્ટ પદ્ધતિ મુજબ (કૅશ, UPI, કાર્ડ) જોઈને બંધ કરતી વખતે ગલ્લા સાથે મેળવો.',
        ],
        tip: 'બંધ કરતી વખતે અહીંનો કૅશ ટોટલ તમારા ગલ્લાના કૅશ સાથે મેળવો.',
      },
    },
  },
  {
    path: '/costs',
    title: { en: 'Operating costs', hi: 'ऑपरेटिंग खर्च', gu: 'ઑપરેટિંગ ખર્ચ' },
    copy: {
      en: {
        intro: 'Write down what you spend, so you see real profit and not just sales.',
        steps: [
          'Add a cost: what it was for, the amount and the date.',
          'Group costs by type, such as rent, salaries, groceries and electricity.',
          'Mark recurring costs like rent so you remember them every month.',
          'Compare costs with sales to see your profit for the period.',
        ],
        tip: 'Enter costs weekly. Ten minutes a week beats a messy month-end.',
      },
      hi: {
        intro: 'जो खर्च करते हैं वह लिखिए, ताकि सिर्फ़ बिक्री नहीं बल्कि असली मुनाफ़ा दिखे।',
        steps: [
          'खर्च जोड़िए: किस काम का, कितना और किस तारीख़ को।',
          'खर्च को प्रकार से बाँटिए, जैसे किराया, तनख्वाह, राशन और बिजली।',
          'किराए जैसे बार-बार आने वाले खर्च को चिह्नित कीजिए ताकि हर महीने याद रहे।',
          'खर्च की बिक्री से तुलना कीजिए और उस अवधि का मुनाफ़ा देखिए।',
        ],
        tip: 'खर्च हर हफ़्ते लिख लीजिए। हफ़्ते के दस मिनट महीने के अंत की गड़बड़ से बेहतर हैं।',
      },
      gu: {
        intro: 'જે ખર્ચ કરો તે લખો, જેથી ફક્ત વેચાણ નહીં પણ સાચો નફો દેખાય.',
        steps: [
          'ખર્ચ ઉમેરો: શેના માટે, કેટલો અને કઈ તારીખે.',
          'ખર્ચને પ્રકાર મુજબ વહેંચો, જેમ કે ભાડું, પગાર, રાશન અને વીજળી.',
          'ભાડા જેવા વારંવાર આવતા ખર્ચને ચિહ્નિત કરો જેથી દર મહિને યાદ રહે.',
          'ખર્ચની વેચાણ સાથે સરખામણી કરો અને તે મુદતનો નફો જુઓ.',
        ],
        tip: 'ખર્ચ દર અઠવાડિયે લખી લો. અઠવાડિયાની દસ મિનિટ મહિનાના અંતની ગડબડ કરતાં સારી.',
      },
    },
  },
  {
    path: '/team',
    title: { en: 'Team', hi: 'टीम', gu: 'ટીમ' },
    copy: {
      en: {
        intro: 'Give each person their own login. They only see what their job needs.',
        steps: [
          'Add a person with their name and a role: waiter, kitchen, cashier or manager.',
          'Share the sign-in details with them. They should change the password on first login.',
          'Change a role any time, for example when a waiter becomes a cashier.',
          'When someone leaves, pause or remove them. Their access stops straight away.',
        ],
        tip: 'Never share one login between people. Then the Activity History shows who did what.',
      },
      hi: {
        intro: 'हर व्यक्ति को अपना अलग लॉगिन दीजिए। उसे सिर्फ़ अपने काम की चीज़ें दिखती हैं।',
        steps: [
          'व्यक्ति को नाम और भूमिका के साथ जोड़िए: वेटर, किचन, कैशियर या मैनेजर।',
          'साइन-इन की जानकारी उन्हें दीजिए। पहली बार लॉगिन पर वे पासवर्ड बदल लें।',
          'भूमिका कभी भी बदल सकते हैं, जैसे वेटर कैशियर बन जाए।',
          'कोई छोड़ दे तो उसे रोक दीजिए या हटा दीजिए। उसकी पहुँच तुरंत बंद हो जाती है।',
        ],
        tip: 'एक लॉगिन कई लोगों में साझा मत कीजिए। तभी गतिविधि इतिहास में दिखेगा कि किसने क्या किया।',
      },
      gu: {
        intro: 'દરેક વ્યક્તિને પોતાનું અલગ લૉગિન આપો. તેને ફક્ત તેના કામનું જ દેખાય છે.',
        steps: [
          'વ્યક્તિને નામ અને ભૂમિકા સાથે ઉમેરો: વેઈટર, કિચન, કેશિયર કે મેનેજર.',
          'સાઇન-ઇનની માહિતી તેમને આપો. પહેલી વાર લૉગિન પર તેઓ પાસવર્ડ બદલી લે.',
          'ભૂમિકા ગમે ત્યારે બદલી શકાય, જેમ કે વેઈટર કેશિયર બને.',
          'કોઈ છોડી દે તો તેને રોકો કે કાઢી નાખો. તેની પહોંચ તરત બંધ થઈ જાય છે.',
        ],
        tip: 'એક લૉગિન ઘણા લોકો વચ્ચે વહેંચશો નહીં. તો જ પ્રવૃત્તિ ઇતિહાસમાં દેખાય કે કોણે શું કર્યું.',
      },
    },
  },
  {
    path: '/profile',
    title: { en: 'Restaurant profile', hi: 'रेस्टोरेंट प्रोफ़ाइल', gu: 'રેસ્ટોરન્ટ પ્રોફાઇલ' },
    copy: {
      en: {
        intro: 'These details appear on your bills and on the QR menu your guests see.',
        steps: [
          'Check the restaurant name and address. Fix any spelling mistake.',
          'Upload your logo and choose your brand colour.',
          'Add your phone number and, if you have one, your GST number.',
          'Save, then open a QR menu on your phone to see how it looks.',
        ],
        tip: 'Do this before printing QR codes, so guests see your name from the first scan.',
      },
      hi: {
        intro: 'ये जानकारी आपके बिल और मेहमानों को दिखने वाले QR मेन्यू पर आती है।',
        steps: [
          'रेस्टोरेंट का नाम और पता जाँचिए। वर्तनी की ग़लती ठीक कीजिए।',
          'लोगो अपलोड कीजिए और अपना ब्रांड रंग चुनिए।',
          'फोन नंबर डालिए, और GST नंबर हो तो वह भी।',
          'सेव कीजिए, फिर फोन पर QR मेन्यू खोलकर देखिए कैसा दिखता है।',
        ],
        tip: 'QR प्रिंट करने से पहले यह कर लीजिए, ताकि पहले स्कैन से ही मेहमान को आपका नाम दिखे।',
      },
      gu: {
        intro: 'આ માહિતી તમારા બિલ અને મહેમાનોને દેખાતા QR મેનુ પર આવે છે.',
        steps: [
          'રેસ્ટોરન્ટનું નામ અને સરનામું તપાસો. જોડણીની ભૂલ સુધારો.',
          'લોગો અપલોડ કરો અને તમારો બ્રાન્ડ રંગ પસંદ કરો.',
          'ફોન નંબર નાખો, અને GST નંબર હોય તો તે પણ.',
          'સેવ કરો, પછી ફોન પર QR મેનુ ખોલીને જુઓ કેવું દેખાય છે.',
        ],
        tip: 'QR પ્રિન્ટ કરતા પહેલા આ કરી લો, જેથી પહેલા સ્કેનથી જ મહેમાનને તમારું નામ દેખાય.',
      },
    },
  },
  {
    path: '/config',
    title: { en: 'Configuration', hi: 'कॉन्फ़िगरेशन', gu: 'કૉન્ફિગરેશન' },
    copy: {
      en: {
        intro: 'Settings that make payments and alerts work for your restaurant.',
        steps: [
          'Enter your UPI ID first. Without it, bills cannot show a payment QR.',
          'Set the tax rates your restaurant uses.',
          'Choose which alerts you want and who should receive them.',
          'Save and test with one small bill to see the QR.',
        ],
        tip: 'Double-check the UPI ID letter by letter. A wrong ID sends your guests’ money elsewhere.',
      },
      hi: {
        intro: 'वे सेटिंग्स जिनसे आपके रेस्टोरेंट के पेमेंट और अलर्ट काम करते हैं।',
        steps: [
          'सबसे पहले अपनी UPI ID डालिए। इसके बिना बिल पर पेमेंट QR नहीं दिखेगा।',
          'अपने रेस्टोरेंट के टैक्स रेट तय कीजिए।',
          'चुनिए कौन-से अलर्ट चाहिए और किसे जाने चाहिए।',
          'सेव कीजिए और एक छोटा बिल बनाकर QR जाँच लीजिए।',
        ],
        tip: 'UPI ID अक्षर-अक्षर दोबारा जाँचिए। ग़लत ID हुई तो मेहमानों का पैसा कहीं और चला जाएगा।',
      },
      gu: {
        intro: 'એવા સેટિંગ્સ જેનાથી તમારી રેસ્ટોરન્ટના પેમેન્ટ અને એલર્ટ કામ કરે છે.',
        steps: [
          'સૌથી પહેલા તમારી UPI ID નાખો. તેના વિના બિલ પર પેમેન્ટ QR નહીં દેખાય.',
          'તમારી રેસ્ટોરન્ટના ટેક્સ રેટ નક્કી કરો.',
          'પસંદ કરો કયા એલર્ટ જોઈએ અને કોને જવા જોઈએ.',
          'સેવ કરો અને એક નાનું બિલ બનાવી QR ચકાસો.',
        ],
        tip: 'UPI ID અક્ષરે-અક્ષર ફરી તપાસો. ખોટી ID હોય તો મહેમાનોના પૈસા બીજે જતા રહેશે.',
      },
    },
  },
  {
    path: '/modules',
    title: { en: 'Module Center', hi: 'मॉड्यूल सेंटर', gu: 'મોડ્યુલ સેન્ટર' },
    copy: {
      en: {
        intro: 'Switch features on or off so your menu bar only has what you use.',
        steps: [
          'Read each module card to see what it adds.',
          'Switch a module on to show its pages in the menu.',
          'Switch it off if you do not need it. Your data is kept.',
          'Some modules depend on your plan. If one is locked, the card says why.',
        ],
        tip: 'Start with only what you need. You can always add more later.',
      },
      hi: {
        intro: 'फ़ीचर चालू या बंद कीजिए, ताकि मेन्यू में सिर्फ़ वही रहे जो आप इस्तेमाल करते हैं।',
        steps: [
          'हर मॉड्यूल का कार्ड पढ़िए कि वह क्या जोड़ता है।',
          'मॉड्यूल चालू कीजिए तो उसके पेज मेन्यू में आ जाते हैं।',
          'ज़रूरत न हो तो बंद कर दीजिए। आपका डेटा सुरक्षित रहता है।',
          'कुछ मॉड्यूल आपके प्लान पर निर्भर होते हैं। कोई बंद दिखे तो कार्ड पर कारण लिखा होता है।',
        ],
        tip: 'शुरुआत में सिर्फ़ ज़रूरी चीज़ें रखिए। और बाद में कभी भी जोड़ सकते हैं।',
      },
      gu: {
        intro: 'ફીચર ચાલુ કે બંધ કરો, જેથી મેનુમાં ફક્ત તે જ રહે જે તમે વાપરો છો.',
        steps: [
          'દરેક મોડ્યુલનું કાર્ડ વાંચો કે તે શું ઉમેરે છે.',
          'મોડ્યુલ ચાલુ કરો તો તેના પેજ મેનુમાં આવી જાય છે.',
          'જરૂર ન હોય તો બંધ કરો. તમારો ડેટા સચવાયેલો રહે છે.',
          'કેટલાક મોડ્યુલ તમારા પ્લાન પર આધારિત હોય છે. કોઈ લૉક હોય તો કાર્ડ પર કારણ લખેલું હોય છે.',
        ],
        tip: 'શરૂઆતમાં ફક્ત જરૂરી રાખો. વધુ પછી ગમે ત્યારે ઉમેરી શકાય.',
      },
    },
  },
  {
    path: '/activity',
    title: { en: 'Activity History', hi: 'गतिविधि इतिहास', gu: 'પ્રવૃત્તિ ઇતિહાસ' },
    copy: {
      en: {
        intro: 'A permanent log of who did what and when. Nothing here can be edited.',
        steps: [
          'Scroll the list from newest to oldest.',
          'Look for the person and the action, for example a refund, a deleted dish or a price change.',
          'Use the filters to narrow by person, action or date.',
          'If something looks wrong, check the person and time first, then ask them.',
        ],
        tip: 'Check this page if the till does not match. It usually shows why.',
      },
      hi: {
        intro: 'किसने क्या और कब किया, इसका स्थायी रिकॉर्ड। यहाँ कुछ बदला नहीं जा सकता।',
        steps: [
          'सूची को नए से पुराने की ओर देखिए।',
          'व्यक्ति और काम देखिए, जैसे रिफंड, हटाई गई डिश या दाम में बदलाव।',
          'फ़िल्टर से व्यक्ति, काम या तारीख़ के हिसाब से छाँटिए।',
          'कुछ ग़लत लगे तो पहले व्यक्ति और समय देखिए, फिर उनसे पूछिए।',
        ],
        tip: 'गल्ला न मिले तो यह पेज देखिए। अक्सर यहीं कारण मिल जाता है।',
      },
      gu: {
        intro: 'કોણે શું અને ક્યારે કર્યું તેનો કાયમી રેકૉર્ડ. અહીં કંઈ બદલી શકાતું નથી.',
        steps: [
          'યાદીને નવાથી જૂના તરફ જુઓ.',
          'વ્યક્તિ અને કામ જુઓ, જેમ કે રિફંડ, કાઢેલી ડિશ કે ભાવમાં ફેરફાર.',
          'ફિલ્ટરથી વ્યક્તિ, કામ કે તારીખ મુજબ છાંટો.',
          'કંઈ ખોટું લાગે તો પહેલા વ્યક્તિ અને સમય જુઓ, પછી તેમને પૂછો.',
        ],
        tip: 'ગલ્લો ન મળે તો આ પેજ જુઓ. ઘણી વાર અહીં જ કારણ મળી જાય છે.',
      },
    },
  },
  {
    path: '/registrations',
    title: { en: 'Registrations', hi: 'रजिस्ट्रेशन', gu: 'રજીસ્ટ્રેશન' },
    copy: {
      en: {
        intro: 'New restaurants register on the website. Most pay online and get their workspace without you doing anything.',
        steps: [
          'Requests that already paid show as paid and their account is created automatically. You only watch them.',
          'Requests still waiting for payment show what they chose. You can send them a payment link or message them.',
          'Open a request to see the details, the plan and the payment status.',
          'Only requests that need a person (custom plan, a payment problem) need your action. Mark spam as spam.',
        ],
        tip: 'The triage list at the top shows what needs you. If it is empty, everything is automatic.',
      },
      hi: {
        intro: 'नए रेस्टोरेंट वेबसाइट पर रजिस्टर करते हैं। ज़्यादातर ऑनलाइन पेमेंट करके बिना आपके कुछ किए अपना वर्कस्पेस पा लेते हैं।',
        steps: [
          'जिन अनुरोधों का पेमेंट हो चुका है वे “चुकाया” दिखते हैं और उनका अकाउंट अपने आप बन जाता है। आपको सिर्फ़ देखना है।',
          'जो पेमेंट का इंतज़ार कर रहे हैं उनके चुने प्लान दिखते हैं। आप उन्हें पेमेंट लिंक भेज सकते हैं या संदेश कर सकते हैं।',
          'अनुरोध खोलकर विवरण, प्लान और पेमेंट की स्थिति देखिए।',
          'सिर्फ़ उन्हीं पर काम करना है जिन्हें इंसान चाहिए (कस्टम प्लान, पेमेंट की समस्या)। स्पैम को स्पैम चिह्नित कीजिए।',
        ],
        tip: 'ऊपर की ट्रायाज सूची बताती है कि क्या आपका इंतज़ार कर रहा है। वह खाली हो तो सब अपने आप चल रहा है।',
      },
      gu: {
        intro: 'નવી રેસ્ટોરન્ટ વેબસાઇટ પર રજીસ્ટર કરે છે. મોટા ભાગના ઓનલાઇન ચૂકવણી કરીને તમે કંઈ કર્યા વિના પોતાનું વર્કસ્પેસ મેળવી લે છે.',
        steps: [
          'જેમની ચુકવણી થઈ ગઈ છે તે “ચૂકવાયેલ” દેખાય છે અને તેમનું એકાઉન્ટ આપમેળે બને છે. તમારે ફક્ત જોવાનું છે.',
          'જે ચુકવણીની રાહ જુએ છે તેમણે પસંદ કરેલો પ્લાન દેખાય છે. તમે તેમને પેમેન્ટ લિંક મોકલી શકો કે સંદેશ કરી શકો.',
          'વિનંતી ખોલીને વિગત, પ્લાન અને ચુકવણીની સ્થિતિ જુઓ.',
          'ફક્ત તે પર જ કામ કરવાનું જેમને માણસ જોઈએ (કસ્ટમ પ્લાન, ચુકવણીની સમસ્યા). સ્પૅમને સ્પૅમ ચિહ્નિત કરો.',
        ],
        tip: 'ઉપરની ટ્રાયેજ યાદી બતાવે છે કે શું તમારી રાહ જુએ છે. તે ખાલી હોય તો બધું આપમેળે ચાલે છે.',
      },
    },
  },
  {
    path: '/onboarding',
    title: { en: 'Onboarding', hi: 'ऑनबोर्डिंग', gu: 'ઑનબોર્ડિંગ' },
    copy: {
      en: {
        intro: 'Follow each new restaurant from signing up to its first real bill.',
        steps: [
          'Each restaurant shows a checklist: account created, menu added, tables added, first bill.',
          'Restaurants stuck on a step are the ones to help. Open one to see what is missing.',
          'Message them with a short nudge, for example “add your menu”.',
          'When the checklist is complete, they are live and need no more help.',
        ],
        tip: 'A restaurant that has not added a menu after two days is the one to call first.',
      },
      hi: {
        intro: 'हर नए रेस्टोरेंट को साइन-अप से पहले असली बिल तक देखिए।',
        steps: [
          'हर रेस्टोरेंट की चेकलिस्ट दिखती है: अकाउंट बना, मेन्यू जुड़ा, टेबलें जुड़ीं, पहला बिल।',
          'जो किसी कदम पर अटके हैं उन्हें मदद चाहिए। खोलकर देखिए क्या छूटा है।',
          'उन्हें छोटा संदेश भेजिए, जैसे “अपना मेन्यू जोड़िए”।',
          'चेकलिस्ट पूरी हो जाए तो वे लाइव हैं और आगे मदद नहीं चाहिए।',
        ],
        tip: 'जिसने दो दिन में मेन्यू नहीं जोड़ा, उसे सबसे पहले फ़ोन कीजिए।',
      },
      gu: {
        intro: 'દરેક નવી રેસ્ટોરન્ટને સાઇન-અપથી પહેલા સાચા બિલ સુધી જુઓ.',
        steps: [
          'દરેક રેસ્ટોરન્ટની ચેકલિસ્ટ દેખાય છે: એકાઉન્ટ બન્યું, મેનુ ઉમેર્યું, ટેબલ ઉમેર્યા, પહેલું બિલ.',
          'જે કોઈ પગલે અટક્યા છે તેમને મદદ જોઈએ. ખોલીને જુઓ શું બાકી છે.',
          'તેમને નાનો સંદેશ મોકલો, જેમ કે “તમારું મેનુ ઉમેરો”.',
          'ચેકલિસ્ટ પૂરી થાય એટલે તેઓ લાઇવ છે અને વધુ મદદ નથી જોઈતી.',
        ],
        tip: 'જેણે બે દિવસમાં મેનુ ઉમેર્યું નથી તેને સૌથી પહેલા ફોન કરો.',
      },
    },
  },
  {
    path: '/commercial',
    title: { en: 'Commercial', hi: 'कमर्शियल', gu: 'કમર્શિયલ' },
    copy: {
      en: {
        intro: 'Your clients, their plans and what they have paid.',
        steps: [
          'Each client shows the plan, the billing cycle and the date it is paid until.',
          'Open a client to see their payments and to pause or resume the account.',
          'Record a manual payment only for money you received outside the website, such as cash. Online payments record themselves.',
          'Watch for plans about to lapse, and message those clients before the date.',
        ],
        tip: 'Pausing a client signs them out at once. Use it only when you really mean it.',
      },
      hi: {
        intro: 'आपके क्लाइंट, उनके प्लान और उन्होंने क्या चुकाया।',
        steps: [
          'हर क्लाइंट का प्लान, बिलिंग चक्र और कब तक चुकाया है, यह दिखता है।',
          'क्लाइंट खोलकर उनके पेमेंट देखिए और अकाउंट रोकिए या दोबारा चालू कीजिए।',
          'मैन्युअल पेमेंट सिर्फ़ वही दर्ज कीजिए जो वेबसाइट के बाहर मिला हो, जैसे कैश। ऑनलाइन पेमेंट अपने आप दर्ज होते हैं।',
          'जिनका प्लान ख़त्म होने वाला हो उन पर नज़र रखिए और तारीख़ से पहले उन्हें संदेश कीजिए।',
        ],
        tip: 'क्लाइंट को रोकते ही वह तुरंत साइन-आउट हो जाता है। तभी रोकिए जब सच में ज़रूरी हो।',
      },
      gu: {
        intro: 'તમારા ક્લાયન્ટ, તેમના પ્લાન અને તેમણે શું ચૂકવ્યું.',
        steps: [
          'દરેક ક્લાયન્ટનો પ્લાન, બિલિંગ ચક્ર અને ક્યાં સુધી ચૂકવ્યું છે તે દેખાય છે.',
          'ક્લાયન્ટ ખોલીને તેમના પેમેન્ટ જુઓ અને એકાઉન્ટ રોકો કે ફરી ચાલુ કરો.',
          'મૅન્યુઅલ પેમેન્ટ ફક્ત તે જ નોંધો જે વેબસાઇટ બહાર મળ્યું હોય, જેમ કે કૅશ. ઓનલાઇન પેમેન્ટ આપમેળે નોંધાય છે.',
          'જેમનો પ્લાન પૂરો થવાનો હોય તેમના પર નજર રાખો અને તારીખ પહેલા તેમને સંદેશ કરો.',
        ],
        tip: 'ક્લાયન્ટને રોકતાં જ તે તરત સાઇન-આઉટ થઈ જાય છે. ખરેખર જરૂર હોય ત્યારે જ રોકો.',
      },
    },
  },
];

export function guideFor(path: string): PageGuide | undefined {
  return PAGE_GUIDES.find((g) => g.path === path);
}
