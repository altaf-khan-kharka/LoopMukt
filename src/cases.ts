import type { Rule } from './engine';
type Pair = [string, string];
export type Translate = (en: string, hi: string) => string;
type Case = { name: Pair; items: Pair[]; tip: Pair; draft: Pair; extra?: [number, number][] };
export const cases: Case[] = [
  {
    name: ['Education loan', 'एजुकेशन लोन'],
    items: [
      ['Admission letter', 'एडमिशन लेटर'],
      ['Fee payment', 'फ़ीस का भुगतान'],
      ['Education loan', 'एजुकेशन लोन'],
    ],
    tip: [
      'Ask the admissions office if it can issue a provisional letter before you pay. Check with the bank that it would accept that letter.',
      'एडमिशन ऑफिस से पूछो कि क्या फ़ीस से पहले प्रोविजनल लेटर मिल सकता है। बैंक से भी पूछो कि वह इसे स्वीकार करेगा या नहीं।',
    ],
    draft: [
      'I need an admission letter to apply for an education loan, but I need the loan to pay my fees. Could you issue a provisional admission letter before payment? Please tell me what documents I would need and whether there is a deadline. I will confirm acceptance with my bank.',
      'मुझे एजुकेशन लोन के लिए एडमिशन लेटर चाहिए और फ़ीस भरने के लिए लोन की ज़रूरत है। क्या फ़ीस जमा करने से पहले प्रोविजनल एडमिशन लेटर मिल सकता है? कृपया इसके लिए ज़रूरी दस्तावेज़ और अंतिम तारीख बताएं। मैं बैंक से इसकी स्वीकार्यता की पुष्टि करूँगा/करूँगी।',
    ],
  },
  {
    name: ['Scholarship application', 'स्कॉलरशिप आवेदन'],
    items: [
      ['Scholarship form', 'स्कॉलरशिप फ़ॉर्म'],
      ['Admission letter', 'एडमिशन लेटर'],
      ['Application receipt', 'आवेदन की रसीद'],
    ],
    tip: [
      'Ask the scholarship office whether you can submit the form now and attach the admission letter later. Request the deadline in writing.',
      'स्कॉलरशिप ऑफिस से पूछो कि क्या अभी फ़ॉर्म जमा करके एडमिशन लेटर बाद में दे सकते हो। अंतिम तारीख लिखित में माँगो।',
    ],
    draft: [
      'To submit my scholarship form I need an admission letter. The admissions office needs my scholarship application receipt first. May I submit the form now and provide the letter later? If so, please confirm the deadline in writing.',
      'स्कॉलरशिप फ़ॉर्म के लिए एडमिशन लेटर चाहिए। एडमिशन ऑफिस को पहले स्कॉलरशिप आवेदन की रसीद चाहिए। क्या मैं अभी फ़ॉर्म भरकर एडमिशन लेटर बाद में दे सकता/सकती हूँ? कृपया अंतिम तारीख लिखित में बताएं।',
    ],
  },
  {
    name: ['Internship approval', 'इंटर्नशिप की अनुमति'],
    items: [
      ['College NOC', 'कॉलेज की NOC'],
      ['Offer letter', 'ऑफ़र लेटर'],
    ],
    tip: [
      'Ask the placement cell if it can issue a conditional NOC. Confirm whether the employer would accept it.',
      'प्लेसमेंट सेल से पूछो कि क्या सशर्त NOC मिल सकती है। कंपनी से भी इसकी पुष्टि करो।',
    ],
    draft: [
      'My employer requires a college NOC before issuing an offer letter, but the college needs that letter for the NOC. Could the college issue a conditional NOC or accept an email from the employer? Please share the applicable procedure.',
      'कंपनी को ऑफ़र लेटर देने से पहले NOC चाहिए और कॉलेज को NOC के लिए ऑफ़र लेटर चाहिए। क्या सशर्त NOC मिल सकती है या कंपनी का ईमेल मान्य होगा? कृपया प्रक्रिया बताएं।',
    ],
  },
  {
    name: ['Financial aid · two loops', 'आर्थिक सहायता · दो चक्कर'],
    items: [
      ['Aid approval', 'सहायता की मंज़ूरी'],
      ['Enrollment proof', 'नामांकन का प्रमाण'],
      ['Fee clearance', 'फ़ीस क्लीयरेंस'],
    ],
    extra: [[1, 0]],
    tip: [
      'Both loops depend on proof of enrollment for aid approval. Ask the aid office if it can review an offer letter first and collect enrollment proof later.',
      'दोनों चक्करों में आर्थिक सहायता के लिए नामांकन का प्रमाण चाहिए। पूछो कि क्या सहायता कार्यालय पहले ऑफ़र लेटर के आधार पर मंज़ूरी देकर प्रमाण बाद में ले सकता है।',
    ],
    draft: [
      'My aid application requires proof of enrollment. Enrollment is waiting for both the aid decision and fee clearance, and I need the aid decision for fee clearance. Could you review my offer letter now and allow me to submit enrollment proof later? Please confirm the conditions in writing.',
      'आर्थिक सहायता की मंज़ूरी के लिए नामांकन का प्रमाण चाहिए। नामांकन के लिए सहायता की मंज़ूरी और फ़ीस क्लीयरेंस दोनों चाहिए। फ़ीस क्लीयरेंस भी सहायता की मंज़ूरी पर निर्भर है। क्या ऑफ़र लेटर के आधार पर अभी मंज़ूरी देकर नामांकन का प्रमाण बाद में लिया जा सकता है? कृपया शर्तें लिखित में बताएं।',
    ],
  },
  {
    name: ['Hostel Allotment', 'हॉस्टल आवंटन'],
    items: [
      ['Room allotment', 'कमरे का आवंटन'],
      ['Hostel fee receipt', 'हॉस्टल फ़ीस की रसीद'],
      ['Room number', 'कमरा नंबर'],
    ],
    tip: [
      'Ask the accounts office if you can pay with your application ID and add the room number after allotment.',
      'लेखा विभाग से पूछो कि क्या आवेदन नंबर से फ़ीस भरकर आवंटन के बाद कमरा नंबर दे सकते हो।',
    ],
    draft: [
      'I need a hostel fee receipt for room allotment, but the payment form asks for a room number that I only get after allotment. Could I pay using my application ID and provide the room number later? Please confirm the process in writing.',
      'कमरे के आवंटन के लिए हॉस्टल फ़ीस की रसीद चाहिए, लेकिन भुगतान फ़ॉर्म में कमरा नंबर माँगा गया है जो आवंटन के बाद ही मिलेगा। क्या मैं आवेदन नंबर से फ़ीस भरकर कमरा नंबर बाद में दे सकता/सकती हूँ? कृपया प्रक्रिया लिखित में बताएं।',
    ],
  },
];
export function sample(index: number, t: Translate): Rule[] {
  const items = cases[index].items.map((item) => t(...item));
  const result: Rule[] = items.map((s, i) => [s, items[(i + 1) % items.length]]);
  for (const [a, b] of cases[index].extra ?? []) result.push([items[a], items[b]]);
  return result;
}
