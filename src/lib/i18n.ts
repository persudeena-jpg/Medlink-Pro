import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

export const SUPPORTED_LANGUAGES = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी" },
  { code: "ta", label: "தமிழ்" },
  { code: "te", label: "తెలుగు" },
  { code: "kn", label: "ಕನ್ನಡ" },
  { code: "ml", label: "മലയാളം" },
  { code: "pa", label: "ਪੰਜਾਬੀ" },
] as const;

const en = {
  brand: { tagline: "Connected healthcare for patients, doctors and hospitals." },
  nav: {
    dashboard: "Dashboard", doctors: "Doctors", clinics: "Clinics", pharmacy: "Pharmacy",
    myClinic: "My Clinic", medikart: "Medi-Kart", signIn: "Sign in", getStarted: "Get started",
    signOut: "Sign out", healthRecords: "Health Records", orders: "Orders",
  },
  common: {
    loading: "Loading…", cancel: "Cancel", save: "Save", edit: "Edit", delete: "Delete",
    accept: "Accept", decline: "Decline", join: "Join", view: "View", confirm: "Confirm",
    language: "Language", patient: "Patient", doctor: "Doctor", hospital: "Hospital", role: "Role",
    yes: "Yes", no: "No", close: "Close", search: "Search…", add: "Add", back: "Back",
  },
  landing: {
    online: "Doctors online now",
    headline1: "Healthcare that moves",
    headline2: "at your speed",
    sub: "Find verified doctors, book a video consultation, get digital prescriptions, manage your health records — all in one place.",
    iAmPatient: "I'm a Patient", iAmDoctor: "I'm a Doctor", iAmHospital: "I'm a Hospital / Clinic",
    f1Title: "Search & Book", f1Desc: "Find verified doctors and request a consultation in one tap.",
    f2Title: "Video or Face-to-Face", f2Desc: "Video call or visit your preferred clinic with a token.",
    f3Title: "Digital Prescriptions", f3Desc: "Doctors prescribe from a master catalog. Patients get a clean PDF.",
    f4Title: "Pharmacy Delivery", f4Desc: "Order medicines from a preferred pharmacy and track delivery.",
    isolationTitle: "Multi-tenant by design",
    isolationDesc: "Doctors only see their own patients. Patients only see their own records. Strict data isolation at the database layer.",
  },
  auth: {
    chooseTitle: "Choose your portal",
    chooseSub: "Each role has a dedicated sign-in for the right experience.",
    patientDesc: "Find doctors, book consultations, order medicines.",
    doctorDesc: "Consult patients, write digital prescriptions.",
    hospitalDesc: "Manage your clinic, accept patient bookings.",
    continueText: "Continue",
    signIn: "Sign in", create: "Create account",
    email: "Email", password: "Password", fullName: "Full name",
    contactPerson: "Contact person name",
    welcome: "Welcome back!", created: "Account created — welcome!",
    wrongPortal: "Wrong portal?", chooseAnother: "Choose another role",
  },
  dashboard: {
    welcome: "Welcome back", signedInAs: "Signed in as",
    findDoctor: "Find Doctor", myOrders: "My Orders", manageClinic: "Manage Clinic",
    pending: "Pending", active: "Active", past: "Past",
    pendingRequests: "Pending requests", activeConsultations: "Active consultations", history: "History",
    noPending: "No pending requests.", noActive: "No active consultations.", noPast: "No past consultations.",
    prescriptions: "Prescriptions", buyOnMedikart: "Buy on Medi-Kart", viewPrint: "View / Print",
    tokens: "Counseling Tokens", noTokens: "No pending tokens.",
    tokenLabel: "Token", visitAt: "Visit at",
  },
  consultation: {
    title: "Consultation", with: "Consultation with",
    awaiting: "Awaiting doctor confirmation", awaitingMsg: "The doctor hasn't accepted this request yet.",
    declined: "Request declined", declinedMsg: "This consultation request was declined.",
    completed: "Consultation completed", completedMsg: "Review the prescription on the right.",
    opensSoon: "Video opens soon", opensSoonMsg: "The call link unlocks 30 minutes before your scheduled time.",
    windowEnded: "Session window ended", windowEndedMsg: "The 30-minute window after the scheduled time has passed.",
    inPerson: "Face-to-Face Visit",
    inPersonMsg: "This is an in-clinic appointment. Show this token at the clinic.",
    prescription: "Prescription", noMeds: "No medicines added yet.", notes: "Notes",
    save: "Save Prescription", update: "Update Prescription",
    searchMeds: "Search medicines…",
    patientHistory: "Patient health history", noHistory: "No health records shared yet.",
    completeBtn: "Complete", viewRx: "View / Print Rx",
  },
  records: {
    title: "Digital Health Records",
    sub: "Maintain allergies, conditions, medications, surgeries, lab results and notes. Doctors who consult you can view them.",
    add: "Add record", recordTitle: "Title", category: "Category", description: "Description",
    date: "Record date", fileUrl: "File URL (optional)",
    categories: {
      allergy: "Allergy", condition: "Condition", medication: "Medication",
      surgery: "Surgery", lab: "Lab Result", vaccination: "Vaccination", note: "Note",
    },
    empty: "No records yet. Add your first one.",
    saved: "Record saved", deleted: "Record deleted",
  },
  pharmacy: {
    title: "Pharmacy", sub: "Order medicines from a preferred pharmacy and get them delivered.",
    cart: "Cart", checkout: "Checkout", placeOrder: "Place Order",
    pickPharmacy: "Choose pharmacy", deliveryAddr: "Delivery address",
    contactPhone: "Contact phone", notesOptional: "Notes (optional)", total: "Total",
  },
};

const hi = {
  brand: { tagline: "रोगियों, डॉक्टरों और अस्पतालों के लिए जुड़ी हुई स्वास्थ्य सेवा।" },
  nav: { dashboard: "डैशबोर्ड", doctors: "डॉक्टर", clinics: "क्लीनिक", pharmacy: "फार्मेसी", myClinic: "मेरा क्लीनिक", medikart: "मेडी-कार्ट", signIn: "साइन इन", getStarted: "शुरू करें", signOut: "साइन आउट", healthRecords: "स्वास्थ्य रिकॉर्ड", orders: "ऑर्डर" },
  common: { loading: "लोड हो रहा है…", cancel: "रद्द करें", save: "सहेजें", edit: "संपादित करें", delete: "हटाएं", accept: "स्वीकारें", decline: "अस्वीकार", join: "जुड़ें", view: "देखें", confirm: "पुष्टि करें", language: "भाषा", patient: "रोगी", doctor: "डॉक्टर", hospital: "अस्पताल", role: "भूमिका", yes: "हाँ", no: "नहीं", close: "बंद करें", search: "खोजें…", add: "जोड़ें", back: "वापस" },
  landing: { online: "डॉक्टर अभी ऑनलाइन हैं", headline1: "स्वास्थ्य सेवा जो", headline2: "आपकी रफ्तार से चले", sub: "सत्यापित डॉक्टर ढूंढें, वीडियो परामर्श बुक करें, डिजिटल प्रिस्क्रिप्शन प्राप्त करें — सब एक जगह।", iAmPatient: "मैं रोगी हूँ", iAmDoctor: "मैं डॉक्टर हूँ", iAmHospital: "मैं अस्पताल / क्लीनिक हूँ", f1Title: "खोजें और बुक करें", f1Desc: "सत्यापित डॉक्टर ढूंढें और एक टैप में परामर्श बुक करें।", f2Title: "वीडियो या आमने-सामने", f2Desc: "वीडियो कॉल करें या टोकन के साथ अपने पसंदीदा क्लीनिक जाएं।", f3Title: "डिजिटल प्रिस्क्रिप्शन", f3Desc: "डॉक्टर मास्टर कैटलॉग से दवा लिखते हैं।", f4Title: "फार्मेसी डिलीवरी", f4Desc: "पसंदीदा फार्मेसी से दवा मंगवाएं और ट्रैक करें।", isolationTitle: "मल्टी-टेनेंट डिज़ाइन", isolationDesc: "डॉक्टर केवल अपने रोगियों को देखते हैं। डेटाबेस स्तर पर सख्त डेटा अलगाव।" },
  auth: { chooseTitle: "अपना पोर्टल चुनें", chooseSub: "हर भूमिका के लिए समर्पित साइन-इन।", patientDesc: "डॉक्टर ढूंढें, परामर्श बुक करें, दवाएं मंगवाएं।", doctorDesc: "रोगियों से परामर्श करें, डिजिटल पर्चे लिखें।", hospitalDesc: "अपने क्लीनिक का प्रबंधन करें।", continueText: "जारी रखें", signIn: "साइन इन", create: "खाता बनाएं", email: "ईमेल", password: "पासवर्ड", fullName: "पूरा नाम", contactPerson: "संपर्क व्यक्ति का नाम", welcome: "वापसी पर स्वागत!", created: "खाता बनाया गया — स्वागत!", wrongPortal: "गलत पोर्टल?", chooseAnother: "दूसरी भूमिका चुनें" },
  dashboard: { welcome: "वापसी पर स्वागत", signedInAs: "के रूप में साइन इन", findDoctor: "डॉक्टर ढूंढें", myOrders: "मेरे ऑर्डर", manageClinic: "क्लीनिक प्रबंधन", pending: "लंबित", active: "सक्रिय", past: "बीते", pendingRequests: "लंबित अनुरोध", activeConsultations: "सक्रिय परामर्श", history: "इतिहास", noPending: "कोई लंबित अनुरोध नहीं।", noActive: "कोई सक्रिय परामर्श नहीं।", noPast: "कोई बीता परामर्श नहीं।", prescriptions: "पर्चे", buyOnMedikart: "मेडी-कार्ट पर खरीदें", viewPrint: "देखें / प्रिंट", tokens: "परामर्श टोकन", noTokens: "कोई लंबित टोकन नहीं।", tokenLabel: "टोकन", visitAt: "मिलने का समय" },
  consultation: { title: "परामर्श", with: "के साथ परामर्श", awaiting: "डॉक्टर की पुष्टि की प्रतीक्षा", awaitingMsg: "डॉक्टर ने अभी तक स्वीकार नहीं किया है।", declined: "अनुरोध अस्वीकृत", declinedMsg: "यह परामर्श अनुरोध अस्वीकार कर दिया गया।", completed: "परामर्श पूर्ण", completedMsg: "दाईं ओर पर्चा देखें।", opensSoon: "वीडियो जल्द खुलेगा", opensSoonMsg: "कॉल लिंक नियत समय से 30 मिनट पहले खुलता है।", windowEnded: "सत्र समाप्त", windowEndedMsg: "नियत समय के बाद की 30 मिनट की विंडो बीत चुकी है।", inPerson: "आमने-सामने मुलाकात", inPersonMsg: "यह क्लीनिक में मुलाकात है। क्लीनिक में यह टोकन दिखाएं।", prescription: "पर्चा", noMeds: "अभी कोई दवा नहीं जोड़ी गई।", notes: "नोट्स", save: "पर्चा सहेजें", update: "पर्चा अपडेट करें", searchMeds: "दवाएं खोजें…", patientHistory: "रोगी का स्वास्थ्य इतिहास", noHistory: "कोई स्वास्थ्य रिकॉर्ड साझा नहीं।", completeBtn: "पूर्ण", viewRx: "पर्चा देखें / प्रिंट" },
  records: { title: "डिजिटल स्वास्थ्य रिकॉर्ड", sub: "एलर्जी, रोग, दवाएं, सर्जरी, लैब रिपोर्ट रखें। आपके डॉक्टर इन्हें देख सकते हैं।", add: "रिकॉर्ड जोड़ें", recordTitle: "शीर्षक", category: "श्रेणी", description: "विवरण", date: "रिकॉर्ड तिथि", fileUrl: "फ़ाइल URL (वैकल्पिक)", categories: { allergy: "एलर्जी", condition: "रोग", medication: "दवा", surgery: "सर्जरी", lab: "लैब परिणाम", vaccination: "टीकाकरण", note: "नोट" }, empty: "अभी कोई रिकॉर्ड नहीं। पहला जोड़ें।", saved: "रिकॉर्ड सहेजा गया", deleted: "रिकॉर्ड हटा दिया गया" },
  pharmacy: { title: "फार्मेसी", sub: "पसंदीदा फार्मेसी से दवाएं मंगवाएं।", cart: "कार्ट", checkout: "चेकआउट", placeOrder: "ऑर्डर करें", pickPharmacy: "फार्मेसी चुनें", deliveryAddr: "डिलीवरी पता", contactPhone: "संपर्क फ़ोन", notesOptional: "नोट्स (वैकल्पिक)", total: "कुल" },
};

const ta = {
  brand: { tagline: "நோயாளிகள், மருத்துவர்கள் மற்றும் மருத்துவமனைகளுக்கான இணைக்கப்பட்ட சுகாதாரம்." },
  nav: { dashboard: "டாஷ்போர்டு", doctors: "மருத்துவர்கள்", clinics: "கிளினிக்குகள்", pharmacy: "மருந்தகம்", myClinic: "என் கிளினிக்", medikart: "மெடி-கார்ட்", signIn: "உள்நுழை", getStarted: "தொடங்கு", signOut: "வெளியேறு", healthRecords: "சுகாதார பதிவுகள்", orders: "ஆர்டர்கள்" },
  common: { loading: "ஏற்றுகிறது…", cancel: "ரத்து", save: "சேமி", edit: "திருத்து", delete: "நீக்கு", accept: "ஏற்க", decline: "மறு", join: "சேர்", view: "காண்", confirm: "உறுதி", language: "மொழி", patient: "நோயாளி", doctor: "மருத்துவர்", hospital: "மருத்துவமனை", role: "பங்கு", yes: "ஆம்", no: "இல்லை", close: "மூடு", search: "தேடு…", add: "சேர்", back: "திரும்பு" },
  landing: { online: "மருத்துவர்கள் இப்போது ஆன்லைனில்", headline1: "உங்கள் வேகத்தில்", headline2: "சுகாதாரம்", sub: "சரிபார்க்கப்பட்ட மருத்துவர்களைக் கண்டுபிடி, வீடியோ ஆலோசனை, டிஜிட்டல் மருந்துச்சீட்டு — ஒரே இடத்தில்.", iAmPatient: "நான் நோயாளி", iAmDoctor: "நான் மருத்துவர்", iAmHospital: "நான் மருத்துவமனை / கிளினிக்", f1Title: "தேடி பதிவு செய்", f1Desc: "ஒரே தட்டில் ஆலோசனை.", f2Title: "வீடியோ அல்லது நேரில்", f2Desc: "டோக்கனுடன் கிளினிக்குக்குச் செல்.", f3Title: "டிஜிட்டல் மருந்துச்சீட்டு", f3Desc: "தூய்மையான PDF.", f4Title: "மருந்து வழங்கல்", f4Desc: "மருந்துகளை ஆர்டர் செய்.", isolationTitle: "தனியுரிமை வடிவமைப்பு", isolationDesc: "மருத்துவர்கள் தங்கள் நோயாளிகளை மட்டுமே காண்பர்." },
  auth: { chooseTitle: "உங்கள் போர்ட்டலைத் தேர்வு செய்", chooseSub: "ஒவ்வொரு பங்கிற்கும் தனி உள்நுழைவு.", patientDesc: "மருத்துவர்களைக் கண்டுபிடி, ஆலோசனை, மருந்து.", doctorDesc: "நோயாளிகளுக்கு ஆலோசனை.", hospitalDesc: "உங்கள் கிளினிக் நிர்வாகம்.", continueText: "தொடர்", signIn: "உள்நுழை", create: "கணக்கு உருவாக்கு", email: "மின்னஞ்சல்", password: "கடவுச்சொல்", fullName: "முழுப் பெயர்", contactPerson: "தொடர்பு நபர் பெயர்", welcome: "மீண்டும் வரவேற்கிறோம்!", created: "கணக்கு உருவாக்கப்பட்டது!", wrongPortal: "தவறான போர்ட்டல்?", chooseAnother: "வேறு பங்கைத் தேர்வு செய்" },
  dashboard: { welcome: "மீண்டும் வரவேற்கிறோம்", signedInAs: "உள்நுழைந்துள்ளீர்கள்", findDoctor: "மருத்துவர் தேடு", myOrders: "என் ஆர்டர்கள்", manageClinic: "கிளினிக் நிர்வாகம்", pending: "நிலுவையில்", active: "செயலில்", past: "முந்தைய", pendingRequests: "நிலுவையிலுள்ள கோரிக்கைகள்", activeConsultations: "செயலில் உள்ள ஆலோசனைகள்", history: "வரலாறு", noPending: "நிலுவை இல்லை.", noActive: "செயலில் இல்லை.", noPast: "முந்தையவை இல்லை.", prescriptions: "மருந்துச்சீட்டுகள்", buyOnMedikart: "மெடி-கார்டில் வாங்கு", viewPrint: "காண் / அச்சிடு", tokens: "ஆலோசனை டோக்கன்கள்", noTokens: "டோக்கன்கள் இல்லை.", tokenLabel: "டோக்கன்", visitAt: "வருகை நேரம்" },
  consultation: { title: "ஆலோசனை", with: "உடன் ஆலோசனை", awaiting: "மருத்துவர் உறுதிக்காக காத்திருக்கிறது", awaitingMsg: "மருத்துவர் இன்னும் ஏற்கவில்லை.", declined: "கோரிக்கை மறுக்கப்பட்டது", declinedMsg: "ஆலோசனை மறுக்கப்பட்டது.", completed: "ஆலோசனை முடிந்தது", completedMsg: "வலதுபுறம் மருந்துச்சீட்டைப் பார்.", opensSoon: "வீடியோ விரைவில்", opensSoonMsg: "நியமன நேரத்திற்கு 30 நிமிடம் முன்.", windowEnded: "அமர்வு முடிந்தது", windowEndedMsg: "30 நிமிட சாளரம் கடந்தது.", inPerson: "நேரில் சந்திப்பு", inPersonMsg: "இது கிளினிக் சந்திப்பு. டோக்கனைக் காட்டு.", prescription: "மருந்துச்சீட்டு", noMeds: "மருந்துகள் இல்லை.", notes: "குறிப்புகள்", save: "சேமி", update: "புதுப்பி", searchMeds: "மருந்துகள் தேடு…", patientHistory: "நோயாளி வரலாறு", noHistory: "பதிவுகள் இல்லை.", completeBtn: "முடி", viewRx: "மருந்துச்சீட்டு காண்" },
  records: { title: "டிஜிட்டல் சுகாதார பதிவுகள்", sub: "உங்கள் மருத்துவ வரலாறு.", add: "பதிவு சேர்", recordTitle: "தலைப்பு", category: "வகை", description: "விளக்கம்", date: "தேதி", fileUrl: "கோப்பு URL", categories: { allergy: "ஒவ்வாமை", condition: "நோய்நிலை", medication: "மருந்து", surgery: "அறுவை சிகிச்சை", lab: "ஆய்வக முடிவு", vaccination: "தடுப்பூசி", note: "குறிப்பு" }, empty: "பதிவுகள் இல்லை.", saved: "சேமிக்கப்பட்டது", deleted: "நீக்கப்பட்டது" },
  pharmacy: { title: "மருந்தகம்", sub: "மருந்துகளை ஆர்டர் செய்.", cart: "கூடை", checkout: "செக்அவுட்", placeOrder: "ஆர்டர் செய்", pickPharmacy: "மருந்தகம் தேர்வு", deliveryAddr: "டெலிவரி முகவரி", contactPhone: "தொலைபேசி", notesOptional: "குறிப்புகள்", total: "மொத்தம்" },
};

const te = {
  brand: { tagline: "రోగులు, వైద్యులు మరియు ఆసుపత్రుల కోసం అనుసంధానిత ఆరోగ్య సంరక్షణ." },
  nav: { dashboard: "డాష్‌బోర్డ్", doctors: "వైద్యులు", clinics: "క్లినిక్‌లు", pharmacy: "ఫార్మసీ", myClinic: "నా క్లినిక్", medikart: "మెడి-కార్ట్", signIn: "సైన్ ఇన్", getStarted: "ప్రారంభించండి", signOut: "సైన్ అవుట్", healthRecords: "ఆరోగ్య రికార్డులు", orders: "ఆర్డర్‌లు" },
  common: { loading: "లోడ్ అవుతోంది…", cancel: "రద్దు", save: "సేవ్", edit: "సవరించు", delete: "తొలగించు", accept: "అంగీకరించు", decline: "తిరస్కరించు", join: "చేరండి", view: "చూడు", confirm: "నిర్ధారించు", language: "భాష", patient: "రోగి", doctor: "వైద్యుడు", hospital: "ఆసుపత్రి", role: "పాత్ర", yes: "అవును", no: "కాదు", close: "మూసివేయి", search: "శోధించు…", add: "జోడించు", back: "వెనుకకు" },
  landing: { online: "వైద్యులు ఇప్పుడు ఆన్‌లైన్‌లో", headline1: "మీ వేగంతో", headline2: "ఆరోగ్య సంరక్షణ", sub: "ధృవీకరించబడిన వైద్యులు, వీడియో సంప్రదింపులు, డిజిటల్ ప్రిస్క్రిప్షన్‌లు.", iAmPatient: "నేను రోగిని", iAmDoctor: "నేను వైద్యుడిని", iAmHospital: "నేను ఆసుపత్రి / క్లినిక్", f1Title: "శోధించి బుక్ చేయండి", f1Desc: "ఒక్క ట్యాప్‌లో సంప్రదింపు.", f2Title: "వీడియో లేదా ముఖాముఖి", f2Desc: "టోకెన్‌తో క్లినిక్‌కి వెళ్లండి.", f3Title: "డిజిటల్ ప్రిస్క్రిప్షన్‌లు", f3Desc: "శుభ్రమైన PDF.", f4Title: "ఫార్మసీ డెలివరీ", f4Desc: "మందులు ఆర్డర్ చేయండి.", isolationTitle: "మల్టీ-టెనెంట్", isolationDesc: "వైద్యులు తమ రోగులను మాత్రమే చూస్తారు." },
  auth: { chooseTitle: "మీ పోర్టల్‌ని ఎంచుకోండి", chooseSub: "ప్రతి పాత్రకు అంకితమైన సైన్-ఇన్.", patientDesc: "వైద్యులు, సంప్రదింపు, మందులు.", doctorDesc: "రోగులకు సంప్రదింపు.", hospitalDesc: "మీ క్లినిక్ నిర్వహణ.", continueText: "కొనసాగించు", signIn: "సైన్ ఇన్", create: "ఖాతా సృష్టించు", email: "ఇమెయిల్", password: "పాస్‌వర్డ్", fullName: "పూర్తి పేరు", contactPerson: "సంప్రదింపు వ్యక్తి", welcome: "తిరిగి స్వాగతం!", created: "ఖాతా సృష్టించబడింది!", wrongPortal: "తప్పు పోర్టల్?", chooseAnother: "మరో పాత్రను ఎంచుకోండి" },
  dashboard: { welcome: "తిరిగి స్వాగతం", signedInAs: "ఇలా సైన్ ఇన్ అయ్యారు", findDoctor: "వైద్యుడిని కనుగొనండి", myOrders: "నా ఆర్డర్‌లు", manageClinic: "క్లినిక్ నిర్వహణ", pending: "పెండింగ్", active: "క్రియాశీల", past: "గత", pendingRequests: "పెండింగ్ అభ్యర్థనలు", activeConsultations: "క్రియాశీల సంప్రదింపులు", history: "చరిత్ర", noPending: "పెండింగ్ లేదు.", noActive: "క్రియాశీలంగా లేదు.", noPast: "గతంలో లేదు.", prescriptions: "ప్రిస్క్రిప్షన్‌లు", buyOnMedikart: "మెడి-కార్ట్‌లో కొనండి", viewPrint: "చూడు / ముద్రించు", tokens: "సంప్రదింపు టోకెన్‌లు", noTokens: "టోకెన్‌లు లేవు.", tokenLabel: "టోకెన్", visitAt: "సందర్శన సమయం" },
  consultation: { title: "సంప్రదింపు", with: "తో సంప్రదింపు", awaiting: "వైద్యుని నిర్ధారణ కోసం వేచి", awaitingMsg: "వైద్యుడు ఇంకా అంగీకరించలేదు.", declined: "అభ్యర్థన తిరస్కరించబడింది", declinedMsg: "సంప్రదింపు తిరస్కరించబడింది.", completed: "సంప్రదింపు పూర్తయింది", completedMsg: "కుడివైపున ప్రిస్క్రిప్షన్ చూడండి.", opensSoon: "వీడియో త్వరలో", opensSoonMsg: "షెడ్యూల్ సమయానికి 30 నిమిషాలు ముందు.", windowEnded: "సెషన్ ముగిసింది", windowEndedMsg: "30 నిమిషాల విండో ముగిసింది.", inPerson: "ముఖాముఖి సందర్శన", inPersonMsg: "ఇది క్లినిక్ సందర్శన. టోకెన్ చూపండి.", prescription: "ప్రిస్క్రిప్షన్", noMeds: "మందులు జోడించలేదు.", notes: "గమనికలు", save: "సేవ్", update: "నవీకరించు", searchMeds: "మందులు శోధించు…", patientHistory: "రోగి చరిత్ర", noHistory: "రికార్డులు లేవు.", completeBtn: "పూర్తి", viewRx: "ప్రిస్క్రిప్షన్ చూడు" },
  records: { title: "డిజిటల్ ఆరోగ్య రికార్డులు", sub: "మీ వైద్య చరిత్ర.", add: "రికార్డు జోడించు", recordTitle: "శీర్షిక", category: "వర్గం", description: "వివరణ", date: "తేదీ", fileUrl: "ఫైల్ URL", categories: { allergy: "అలెర్జీ", condition: "పరిస్థితి", medication: "మందు", surgery: "శస్త్రచికిత్స", lab: "ల్యాబ్ ఫలితం", vaccination: "టీకా", note: "గమనిక" }, empty: "రికార్డులు లేవు.", saved: "సేవ్ చేయబడింది", deleted: "తొలగించబడింది" },
  pharmacy: { title: "ఫార్మసీ", sub: "మందులు ఆర్డర్ చేయండి.", cart: "కార్ట్", checkout: "చెక్అవుట్", placeOrder: "ఆర్డర్ చేయండి", pickPharmacy: "ఫార్మసీ ఎంచుకోండి", deliveryAddr: "డెలివరీ చిరునామా", contactPhone: "సంప్రదింపు ఫోన్", notesOptional: "గమనికలు", total: "మొత్తం" },
};

const kn = {
  brand: { tagline: "ರೋಗಿಗಳು, ವೈದ್ಯರು ಮತ್ತು ಆಸ್ಪತ್ರೆಗಳಿಗೆ ಸಂಪರ್ಕಿತ ಆರೋಗ್ಯ ರಕ್ಷಣೆ." },
  nav: { dashboard: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್", doctors: "ವೈದ್ಯರು", clinics: "ಕ್ಲಿನಿಕ್‌ಗಳು", pharmacy: "ಔಷಧಾಲಯ", myClinic: "ನನ್ನ ಕ್ಲಿನಿಕ್", medikart: "ಮೆಡಿ-ಕಾರ್ಟ್", signIn: "ಸೈನ್ ಇನ್", getStarted: "ಪ್ರಾರಂಭಿಸಿ", signOut: "ಸೈನ್ ಔಟ್", healthRecords: "ಆರೋಗ್ಯ ದಾಖಲೆಗಳು", orders: "ಆರ್ಡರ್‌ಗಳು" },
  common: { loading: "ಲೋಡ್ ಆಗುತ್ತಿದೆ…", cancel: "ರದ್ದು", save: "ಉಳಿಸಿ", edit: "ತಿದ್ದು", delete: "ಅಳಿಸಿ", accept: "ಒಪ್ಪು", decline: "ನಿರಾಕರಿಸು", join: "ಸೇರಿ", view: "ನೋಡಿ", confirm: "ಖಚಿತ", language: "ಭಾಷೆ", patient: "ರೋಗಿ", doctor: "ವೈದ್ಯ", hospital: "ಆಸ್ಪತ್ರೆ", role: "ಪಾತ್ರ", yes: "ಹೌದು", no: "ಇಲ್ಲ", close: "ಮುಚ್ಚು", search: "ಹುಡುಕಿ…", add: "ಸೇರಿಸಿ", back: "ಹಿಂದೆ" },
  landing: { online: "ವೈದ್ಯರು ಈಗ ಆನ್‌ಲೈನ್", headline1: "ನಿಮ್ಮ ವೇಗದಲ್ಲಿ", headline2: "ಆರೋಗ್ಯ", sub: "ಪ್ರಮಾಣೀಕೃತ ವೈದ್ಯರು, ವೀಡಿಯೊ ಸಮಾಲೋಚನೆ, ಡಿಜಿಟಲ್ ಪ್ರಿಸ್ಕ್ರಿಪ್ಷನ್.", iAmPatient: "ನಾನು ರೋಗಿ", iAmDoctor: "ನಾನು ವೈದ್ಯ", iAmHospital: "ನಾನು ಆಸ್ಪತ್ರೆ / ಕ್ಲಿನಿಕ್", f1Title: "ಹುಡುಕಿ ಬುಕ್ ಮಾಡಿ", f1Desc: "ಒಂದು ಟ್ಯಾಪ್‌ನಲ್ಲಿ.", f2Title: "ವೀಡಿಯೊ ಅಥವಾ ಮುಖಾಮುಖಿ", f2Desc: "ಟೋಕನ್‌ನೊಂದಿಗೆ ಕ್ಲಿನಿಕ್‌ಗೆ.", f3Title: "ಡಿಜಿಟಲ್ ಪ್ರಿಸ್ಕ್ರಿಪ್ಷನ್", f3Desc: "ಸ್ವಚ್ಛ PDF.", f4Title: "ಔಷಧ ವಿತರಣೆ", f4Desc: "ಔಷಧ ಆರ್ಡರ್.", isolationTitle: "ಮಲ್ಟಿ-ಟೆನೆಂಟ್", isolationDesc: "ವೈದ್ಯರು ತಮ್ಮ ರೋಗಿಗಳನ್ನು ಮಾತ್ರ ನೋಡುತ್ತಾರೆ." },
  auth: { chooseTitle: "ನಿಮ್ಮ ಪೋರ್ಟಲ್ ಆಯ್ಕೆಮಾಡಿ", chooseSub: "ಪ್ರತಿ ಪಾತ್ರಕ್ಕೆ ಮೀಸಲಾದ ಸೈನ್-ಇನ್.", patientDesc: "ವೈದ್ಯರು, ಸಮಾಲೋಚನೆ.", doctorDesc: "ರೋಗಿಗಳಿಗೆ ಸಮಾಲೋಚನೆ.", hospitalDesc: "ಕ್ಲಿನಿಕ್ ನಿರ್ವಹಣೆ.", continueText: "ಮುಂದುವರಿ", signIn: "ಸೈನ್ ಇನ್", create: "ಖಾತೆ ರಚಿಸಿ", email: "ಇಮೇಲ್", password: "ಪಾಸ್‌ವರ್ಡ್", fullName: "ಪೂರ್ಣ ಹೆಸರು", contactPerson: "ಸಂಪರ್ಕ ವ್ಯಕ್ತಿ", welcome: "ಮತ್ತೆ ಸ್ವಾಗತ!", created: "ಖಾತೆ ರಚಿಸಲಾಗಿದೆ!", wrongPortal: "ತಪ್ಪು ಪೋರ್ಟಲ್?", chooseAnother: "ಮತ್ತೊಂದು ಪಾತ್ರ" },
  dashboard: { welcome: "ಮತ್ತೆ ಸ್ವಾಗತ", signedInAs: "ಸೈನ್ ಇನ್ ಆಗಿದ್ದೀರಿ", findDoctor: "ವೈದ್ಯರನ್ನು ಹುಡುಕಿ", myOrders: "ನನ್ನ ಆರ್ಡರ್‌ಗಳು", manageClinic: "ಕ್ಲಿನಿಕ್ ನಿರ್ವಹಣೆ", pending: "ಬಾಕಿ", active: "ಸಕ್ರಿಯ", past: "ಹಿಂದಿನ", pendingRequests: "ಬಾಕಿ ವಿನಂತಿಗಳು", activeConsultations: "ಸಕ್ರಿಯ ಸಮಾಲೋಚನೆಗಳು", history: "ಇತಿಹಾಸ", noPending: "ಬಾಕಿ ಇಲ್ಲ.", noActive: "ಸಕ್ರಿಯ ಇಲ್ಲ.", noPast: "ಹಿಂದಿನವು ಇಲ್ಲ.", prescriptions: "ಪ್ರಿಸ್ಕ್ರಿಪ್ಷನ್‌ಗಳು", buyOnMedikart: "ಮೆಡಿ-ಕಾರ್ಟ್‌ನಲ್ಲಿ ಖರೀದಿಸಿ", viewPrint: "ನೋಡಿ / ಮುದ್ರಿಸಿ", tokens: "ಸಮಾಲೋಚನೆ ಟೋಕನ್‌ಗಳು", noTokens: "ಟೋಕನ್‌ಗಳಿಲ್ಲ.", tokenLabel: "ಟೋಕನ್", visitAt: "ಭೇಟಿ ಸಮಯ" },
  consultation: { title: "ಸಮಾಲೋಚನೆ", with: "ರೊಂದಿಗೆ ಸಮಾಲೋಚನೆ", awaiting: "ವೈದ್ಯರ ದೃಢೀಕರಣಕ್ಕಾಗಿ ಕಾಯುತ್ತಿದೆ", awaitingMsg: "ವೈದ್ಯರು ಇನ್ನೂ ಒಪ್ಪಿಲ್ಲ.", declined: "ವಿನಂತಿ ತಿರಸ್ಕರಿಸಲಾಗಿದೆ", declinedMsg: "ಸಮಾಲೋಚನೆ ತಿರಸ್ಕರಿಸಲಾಗಿದೆ.", completed: "ಸಮಾಲೋಚನೆ ಪೂರ್ಣ", completedMsg: "ಬಲಭಾಗದಲ್ಲಿ ಪ್ರಿಸ್ಕ್ರಿಪ್ಷನ್ ನೋಡಿ.", opensSoon: "ವೀಡಿಯೊ ಶೀಘ್ರ", opensSoonMsg: "30 ನಿಮಿಷಗಳ ಮೊದಲು.", windowEnded: "ಅಧಿವೇಶನ ಮುಗಿದಿದೆ", windowEndedMsg: "30 ನಿಮಿಷದ ವಿಂಡೋ ಮುಗಿದಿದೆ.", inPerson: "ಮುಖಾಮುಖಿ ಭೇಟಿ", inPersonMsg: "ಇದು ಕ್ಲಿನಿಕ್ ಭೇಟಿ. ಟೋಕನ್ ತೋರಿಸಿ.", prescription: "ಪ್ರಿಸ್ಕ್ರಿಪ್ಷನ್", noMeds: "ಔಷಧಗಳಿಲ್ಲ.", notes: "ಟಿಪ್ಪಣಿಗಳು", save: "ಉಳಿಸಿ", update: "ನವೀಕರಿಸಿ", searchMeds: "ಔಷಧ ಹುಡುಕಿ…", patientHistory: "ರೋಗಿಯ ಇತಿಹಾಸ", noHistory: "ದಾಖಲೆಗಳಿಲ್ಲ.", completeBtn: "ಪೂರ್ಣ", viewRx: "ಪ್ರಿಸ್ಕ್ರಿಪ್ಷನ್ ನೋಡಿ" },
  records: { title: "ಡಿಜಿಟಲ್ ಆರೋಗ್ಯ ದಾಖಲೆಗಳು", sub: "ನಿಮ್ಮ ವೈದ್ಯಕೀಯ ಇತಿಹಾಸ.", add: "ದಾಖಲೆ ಸೇರಿಸಿ", recordTitle: "ಶೀರ್ಷಿಕೆ", category: "ವರ್ಗ", description: "ವಿವರಣೆ", date: "ದಿನಾಂಕ", fileUrl: "ಫೈಲ್ URL", categories: { allergy: "ಅಲರ್ಜಿ", condition: "ಸ್ಥಿತಿ", medication: "ಔಷಧ", surgery: "ಶಸ್ತ್ರಚಿಕಿತ್ಸೆ", lab: "ಲ್ಯಾಬ್ ಫಲಿತಾಂಶ", vaccination: "ಲಸಿಕೆ", note: "ಟಿಪ್ಪಣಿ" }, empty: "ದಾಖಲೆಗಳಿಲ್ಲ.", saved: "ಉಳಿಸಲಾಗಿದೆ", deleted: "ಅಳಿಸಲಾಗಿದೆ" },
  pharmacy: { title: "ಔಷಧಾಲಯ", sub: "ಔಷಧ ಆರ್ಡರ್ ಮಾಡಿ.", cart: "ಕಾರ್ಟ್", checkout: "ಚೆಕ್‌ಔಟ್", placeOrder: "ಆರ್ಡರ್ ಮಾಡಿ", pickPharmacy: "ಔಷಧಾಲಯ ಆಯ್ಕೆ", deliveryAddr: "ವಿತರಣಾ ವಿಳಾಸ", contactPhone: "ಸಂಪರ್ಕ ಫೋನ್", notesOptional: "ಟಿಪ್ಪಣಿಗಳು", total: "ಒಟ್ಟು" },
};

const ml = {
  brand: { tagline: "രോഗികൾ, ഡോക്ടർമാർ, ആശുപത്രികൾ - എല്ലാം ഒരുമിച്ച്." },
  nav: { dashboard: "ഡാഷ്ബോർഡ്", doctors: "ഡോക്ടർമാർ", clinics: "ക്ലിനിക്കുകൾ", pharmacy: "ഫാർമസി", myClinic: "എന്റെ ക്ലിനിക്", medikart: "മെഡി-കാർട്ട്", signIn: "സൈൻ ഇൻ", getStarted: "തുടങ്ങുക", signOut: "സൈൻ ഔട്ട്", healthRecords: "ആരോഗ്യ രേഖകൾ", orders: "ഓർഡറുകൾ" },
  common: { loading: "ലോഡ് ചെയ്യുന്നു…", cancel: "റദ്ദാക്കുക", save: "സേവ്", edit: "എഡിറ്റ്", delete: "ഇല്ലാതാക്കുക", accept: "സ്വീകരിക്കുക", decline: "നിരസിക്കുക", join: "ചേരുക", view: "കാണുക", confirm: "സ്ഥിരീകരിക്കുക", language: "ഭാഷ", patient: "രോഗി", doctor: "ഡോക്ടർ", hospital: "ആശുപത്രി", role: "റോൾ", yes: "അതെ", no: "ഇല്ല", close: "അടയ്ക്കുക", search: "തിരയുക…", add: "ചേർക്കുക", back: "തിരികെ" },
  landing: { online: "ഡോക്ടർമാർ ഇപ്പോൾ ഓൺലൈൻ", headline1: "നിങ്ങളുടെ വേഗതയിൽ", headline2: "ആരോഗ്യ പരിചരണം", sub: "സ്ഥിരീകരിച്ച ഡോക്ടർമാർ, വീഡിയോ കൺസൾട്ടേഷൻ, ഡിജിറ്റൽ പ്രിസ്ക്രിപ്ഷൻ.", iAmPatient: "ഞാൻ രോഗി", iAmDoctor: "ഞാൻ ഡോക്ടർ", iAmHospital: "ഞാൻ ആശുപത്രി / ക്ലിനിക്", f1Title: "തിരയുക, ബുക്ക് ചെയ്യുക", f1Desc: "ഒറ്റ ടാപ്പിൽ.", f2Title: "വീഡിയോ അല്ലെങ്കിൽ നേരിൽ", f2Desc: "ടോക്കണുമായി ക്ലിനിക്കിലേക്ക്.", f3Title: "ഡിജിറ്റൽ പ്രിസ്ക്രിപ്ഷൻ", f3Desc: "വൃത്തിയുള്ള PDF.", f4Title: "ഫാർമസി ഡെലിവറി", f4Desc: "മരുന്ന് ഓർഡർ.", isolationTitle: "മൾട്ടി-ടെനന്റ്", isolationDesc: "ഡോക്ടർമാർ സ്വന്തം രോഗികളെ മാത്രം കാണുന്നു." },
  auth: { chooseTitle: "നിങ്ങളുടെ പോർട്ടൽ തിരഞ്ഞെടുക്കുക", chooseSub: "ഓരോ റോളിനും പ്രത്യേക സൈൻ-ഇൻ.", patientDesc: "ഡോക്ടർമാർ, കൺസൾട്ടേഷൻ.", doctorDesc: "രോഗികളെ കൺസൾട്ട്.", hospitalDesc: "ക്ലിനിക് മാനേജ്മെന്റ്.", continueText: "തുടരുക", signIn: "സൈൻ ഇൻ", create: "അക്കൗണ്ട് ഉണ്ടാക്കുക", email: "ഇമെയിൽ", password: "പാസ്‌വേഡ്", fullName: "പൂർണ്ണ നാമം", contactPerson: "ബന്ധപ്പെടാനുള്ള വ്യക്തി", welcome: "തിരികെ സ്വാഗതം!", created: "അക്കൗണ്ട് ഉണ്ടാക്കി!", wrongPortal: "തെറ്റായ പോർട്ടൽ?", chooseAnother: "മറ്റൊരു റോൾ" },
  dashboard: { welcome: "തിരികെ സ്വാഗതം", signedInAs: "സൈൻ ഇൻ ചെയ്തിരിക്കുന്നു", findDoctor: "ഡോക്ടറെ കണ്ടെത്തുക", myOrders: "എന്റെ ഓർഡറുകൾ", manageClinic: "ക്ലിനിക് മാനേജ്മെന്റ്", pending: "ബാക്കി", active: "സജീവം", past: "മുമ്പത്തെ", pendingRequests: "ബാക്കിയുള്ള അഭ്യർത്ഥനകൾ", activeConsultations: "സജീവ കൺസൾട്ടേഷനുകൾ", history: "ചരിത്രം", noPending: "ബാക്കിയില്ല.", noActive: "സജീവമല്ല.", noPast: "മുമ്പത്തേതില്ല.", prescriptions: "പ്രിസ്ക്രിപ്ഷനുകൾ", buyOnMedikart: "മെഡി-കാർട്ടിൽ വാങ്ങുക", viewPrint: "കാണുക / പ്രിന്റ്", tokens: "കൺസൾട്ടേഷൻ ടോക്കണുകൾ", noTokens: "ടോക്കണുകളില്ല.", tokenLabel: "ടോക്കൺ", visitAt: "സന്ദർശന സമയം" },
  consultation: { title: "കൺസൾട്ടേഷൻ", with: "നുമായി കൺസൾട്ടേഷൻ", awaiting: "ഡോക്ടറുടെ സ്ഥിരീകരണത്തിനായി കാത്തിരിക്കുന്നു", awaitingMsg: "ഡോക്ടർ ഇതുവരെ സ്വീകരിച്ചിട്ടില്ല.", declined: "അഭ്യർത്ഥന നിരസിച്ചു", declinedMsg: "കൺസൾട്ടേഷൻ നിരസിച്ചു.", completed: "കൺസൾട്ടേഷൻ പൂർത്തിയായി", completedMsg: "വലതുവശത്ത് പ്രിസ്ക്രിപ്ഷൻ കാണുക.", opensSoon: "വീഡിയോ ഉടൻ", opensSoonMsg: "30 മിനിറ്റ് മുമ്പ്.", windowEnded: "സെഷൻ അവസാനിച്ചു", windowEndedMsg: "30 മിനിറ്റ് വിൻഡോ കഴിഞ്ഞു.", inPerson: "നേരിട്ടുള്ള സന്ദർശനം", inPersonMsg: "ഇത് ക്ലിനിക് സന്ദർശനം. ടോക്കൺ കാണിക്കുക.", prescription: "പ്രിസ്ക്രിപ്ഷൻ", noMeds: "മരുന്നുകളില്ല.", notes: "കുറിപ്പുകൾ", save: "സേവ്", update: "അപ്ഡേറ്റ്", searchMeds: "മരുന്ന് തിരയുക…", patientHistory: "രോഗിയുടെ ചരിത്രം", noHistory: "രേഖകളില്ല.", completeBtn: "പൂർത്തിയാക്കുക", viewRx: "പ്രിസ്ക്രിപ്ഷൻ കാണുക" },
  records: { title: "ഡിജിറ്റൽ ആരോഗ്യ രേഖകൾ", sub: "നിങ്ങളുടെ വൈദ്യ ചരിത്രം.", add: "രേഖ ചേർക്കുക", recordTitle: "തലക്കെട്ട്", category: "വിഭാഗം", description: "വിവരണം", date: "തീയതി", fileUrl: "ഫയൽ URL", categories: { allergy: "അലർജി", condition: "അവസ്ഥ", medication: "മരുന്ന്", surgery: "ശസ്ത്രക്രിയ", lab: "ലാബ് ഫലം", vaccination: "വാക്സിനേഷൻ", note: "കുറിപ്പ്" }, empty: "രേഖകളില്ല.", saved: "സേവ് ചെയ്തു", deleted: "ഇല്ലാതാക്കി" },
  pharmacy: { title: "ഫാർമസി", sub: "മരുന്ന് ഓർഡർ ചെയ്യുക.", cart: "കാർട്ട്", checkout: "ചെക്ക്ഔട്ട്", placeOrder: "ഓർഡർ ചെയ്യുക", pickPharmacy: "ഫാർമസി തിരഞ്ഞെടുക്കുക", deliveryAddr: "ഡെലിവറി വിലാസം", contactPhone: "ഫോൺ", notesOptional: "കുറിപ്പുകൾ", total: "ആകെ" },
};

const pa = {
  brand: { tagline: "ਮਰੀਜ਼ਾਂ, ਡਾਕਟਰਾਂ ਅਤੇ ਹਸਪਤਾਲਾਂ ਲਈ ਜੁੜੀ ਸਿਹਤ ਸੰਭਾਲ।" },
  nav: { dashboard: "ਡੈਸ਼ਬੋਰਡ", doctors: "ਡਾਕਟਰ", clinics: "ਕਲੀਨਿਕ", pharmacy: "ਫਾਰਮੇਸੀ", myClinic: "ਮੇਰਾ ਕਲੀਨਿਕ", medikart: "ਮੈਡੀ-ਕਾਰਟ", signIn: "ਸਾਈਨ ਇਨ", getStarted: "ਸ਼ੁਰੂ ਕਰੋ", signOut: "ਸਾਈਨ ਆਊਟ", healthRecords: "ਸਿਹਤ ਰਿਕਾਰਡ", orders: "ਆਰਡਰ" },
  common: { loading: "ਲੋਡ ਹੋ ਰਿਹਾ ਹੈ…", cancel: "ਰੱਦ ਕਰੋ", save: "ਸੇਵ", edit: "ਸੋਧ", delete: "ਮਿਟਾਓ", accept: "ਸਵੀਕਾਰ", decline: "ਇਨਕਾਰ", join: "ਜੁੜੋ", view: "ਵੇਖੋ", confirm: "ਪੁਸ਼ਟੀ", language: "ਭਾਸ਼ਾ", patient: "ਮਰੀਜ਼", doctor: "ਡਾਕਟਰ", hospital: "ਹਸਪਤਾਲ", role: "ਭੂਮਿਕਾ", yes: "ਹਾਂ", no: "ਨਹੀਂ", close: "ਬੰਦ", search: "ਖੋਜੋ…", add: "ਜੋੜੋ", back: "ਵਾਪਸ" },
  landing: { online: "ਡਾਕਟਰ ਹੁਣ ਔਨਲਾਈਨ", headline1: "ਤੁਹਾਡੀ ਰਫ਼ਤਾਰ 'ਤੇ", headline2: "ਸਿਹਤ ਸੰਭਾਲ", sub: "ਤਸਦੀਕਸ਼ੁਦਾ ਡਾਕਟਰ, ਵੀਡੀਓ ਸਲਾਹ, ਡਿਜੀਟਲ ਨੁਸਖ਼ਾ।", iAmPatient: "ਮੈਂ ਮਰੀਜ਼ ਹਾਂ", iAmDoctor: "ਮੈਂ ਡਾਕਟਰ ਹਾਂ", iAmHospital: "ਮੈਂ ਹਸਪਤਾਲ / ਕਲੀਨਿਕ", f1Title: "ਖੋਜੋ ਅਤੇ ਬੁੱਕ ਕਰੋ", f1Desc: "ਇੱਕ ਟੈਪ ਵਿੱਚ।", f2Title: "ਵੀਡੀਓ ਜਾਂ ਆਮਣੇ-ਸਾਹਮਣੇ", f2Desc: "ਟੋਕਨ ਨਾਲ ਕਲੀਨਿਕ।", f3Title: "ਡਿਜੀਟਲ ਨੁਸਖ਼ਾ", f3Desc: "ਸਾਫ਼ PDF।", f4Title: "ਫਾਰਮੇਸੀ ਡਿਲਿਵਰੀ", f4Desc: "ਦਵਾਈਆਂ ਆਰਡਰ।", isolationTitle: "ਮਲਟੀ-ਟੈਨੈਂਟ", isolationDesc: "ਡਾਕਟਰ ਸਿਰਫ਼ ਆਪਣੇ ਮਰੀਜ਼ ਵੇਖਦੇ ਹਨ।" },
  auth: { chooseTitle: "ਆਪਣਾ ਪੋਰਟਲ ਚੁਣੋ", chooseSub: "ਹਰ ਭੂਮਿਕਾ ਲਈ ਵੱਖਰਾ ਸਾਈਨ-ਇਨ।", patientDesc: "ਡਾਕਟਰ, ਸਲਾਹ, ਦਵਾਈ।", doctorDesc: "ਮਰੀਜ਼ਾਂ ਨੂੰ ਸਲਾਹ।", hospitalDesc: "ਕਲੀਨਿਕ ਪ੍ਰਬੰਧਨ।", continueText: "ਜਾਰੀ ਰੱਖੋ", signIn: "ਸਾਈਨ ਇਨ", create: "ਖਾਤਾ ਬਣਾਓ", email: "ਈਮੇਲ", password: "ਪਾਸਵਰਡ", fullName: "ਪੂਰਾ ਨਾਮ", contactPerson: "ਸੰਪਰਕ ਵਿਅਕਤੀ", welcome: "ਵਾਪਸੀ ਤੇ ਜੀ ਆਇਆਂ ਨੂੰ!", created: "ਖਾਤਾ ਬਣ ਗਿਆ!", wrongPortal: "ਗਲਤ ਪੋਰਟਲ?", chooseAnother: "ਹੋਰ ਭੂਮਿਕਾ" },
  dashboard: { welcome: "ਵਾਪਸੀ ਤੇ ਜੀ ਆਇਆਂ", signedInAs: "ਵਜੋਂ ਸਾਈਨ ਇਨ", findDoctor: "ਡਾਕਟਰ ਲੱਭੋ", myOrders: "ਮੇਰੇ ਆਰਡਰ", manageClinic: "ਕਲੀਨਿਕ ਪ੍ਰਬੰਧਨ", pending: "ਬਕਾਇਆ", active: "ਸਰਗਰਮ", past: "ਪਿਛਲੇ", pendingRequests: "ਬਕਾਇਆ ਬੇਨਤੀਆਂ", activeConsultations: "ਸਰਗਰਮ ਸਲਾਹਾਂ", history: "ਇਤਿਹਾਸ", noPending: "ਕੋਈ ਬਕਾਇਆ ਨਹੀਂ।", noActive: "ਕੋਈ ਸਰਗਰਮ ਨਹੀਂ।", noPast: "ਕੋਈ ਪਿਛਲੀ ਨਹੀਂ।", prescriptions: "ਨੁਸਖ਼ੇ", buyOnMedikart: "ਮੈਡੀ-ਕਾਰਟ ਤੇ ਖਰੀਦੋ", viewPrint: "ਵੇਖੋ / ਪ੍ਰਿੰਟ", tokens: "ਸਲਾਹ ਟੋਕਨ", noTokens: "ਟੋਕਨ ਨਹੀਂ।", tokenLabel: "ਟੋਕਨ", visitAt: "ਮਿਲਣ ਦਾ ਸਮਾਂ" },
  consultation: { title: "ਸਲਾਹ", with: "ਨਾਲ ਸਲਾਹ", awaiting: "ਡਾਕਟਰ ਦੀ ਪੁਸ਼ਟੀ ਦੀ ਉਡੀਕ", awaitingMsg: "ਡਾਕਟਰ ਨੇ ਅਜੇ ਸਵੀਕਾਰ ਨਹੀਂ ਕੀਤਾ।", declined: "ਬੇਨਤੀ ਰੱਦ", declinedMsg: "ਸਲਾਹ ਰੱਦ ਕੀਤੀ ਗਈ।", completed: "ਸਲਾਹ ਪੂਰੀ", completedMsg: "ਸੱਜੇ ਪਾਸੇ ਨੁਸਖ਼ਾ ਵੇਖੋ।", opensSoon: "ਵੀਡੀਓ ਜਲਦੀ", opensSoonMsg: "30 ਮਿੰਟ ਪਹਿਲਾਂ।", windowEnded: "ਸੈਸ਼ਨ ਖਤਮ", windowEndedMsg: "30 ਮਿੰਟ ਦੀ ਵਿੰਡੋ ਲੰਘ ਗਈ।", inPerson: "ਆਮਣੇ-ਸਾਹਮਣੇ", inPersonMsg: "ਇਹ ਕਲੀਨਿਕ ਮੁਲਾਕਾਤ ਹੈ। ਟੋਕਨ ਦਿਖਾਓ।", prescription: "ਨੁਸਖ਼ਾ", noMeds: "ਦਵਾਈ ਨਹੀਂ।", notes: "ਨੋਟਸ", save: "ਸੇਵ", update: "ਅਪਡੇਟ", searchMeds: "ਦਵਾਈ ਖੋਜੋ…", patientHistory: "ਮਰੀਜ਼ ਦਾ ਇਤਿਹਾਸ", noHistory: "ਰਿਕਾਰਡ ਨਹੀਂ।", completeBtn: "ਪੂਰਾ", viewRx: "ਨੁਸਖ਼ਾ ਵੇਖੋ" },
  records: { title: "ਡਿਜੀਟਲ ਸਿਹਤ ਰਿਕਾਰਡ", sub: "ਤੁਹਾਡਾ ਮੈਡੀਕਲ ਇਤਿਹਾਸ।", add: "ਰਿਕਾਰਡ ਜੋੜੋ", recordTitle: "ਸਿਰਲੇਖ", category: "ਸ਼੍ਰੇਣੀ", description: "ਵੇਰਵਾ", date: "ਮਿਤੀ", fileUrl: "ਫਾਈਲ URL", categories: { allergy: "ਐਲਰਜੀ", condition: "ਸਥਿਤੀ", medication: "ਦਵਾਈ", surgery: "ਸਰਜਰੀ", lab: "ਲੈਬ ਨਤੀਜਾ", vaccination: "ਟੀਕਾਕਰਣ", note: "ਨੋਟ" }, empty: "ਰਿਕਾਰਡ ਨਹੀਂ।", saved: "ਸੇਵ ਹੋਇਆ", deleted: "ਮਿਟਾਇਆ" },
  pharmacy: { title: "ਫਾਰਮੇਸੀ", sub: "ਦਵਾਈਆਂ ਆਰਡਰ ਕਰੋ।", cart: "ਕਾਰਟ", checkout: "ਚੈੱਕਆਊਟ", placeOrder: "ਆਰਡਰ ਕਰੋ", pickPharmacy: "ਫਾਰਮੇਸੀ ਚੁਣੋ", deliveryAddr: "ਡਿਲਿਵਰੀ ਪਤਾ", contactPhone: "ਫ਼ੋਨ", notesOptional: "ਨੋਟਸ", total: "ਕੁੱਲ" },
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      hi: { translation: hi },
      ta: { translation: ta },
      te: { translation: te },
      kn: { translation: kn },
      ml: { translation: ml },
      pa: { translation: pa },
    },
    fallbackLng: "en",
    interpolation: { escapeValue: false },
    detection: { order: ["localStorage", "navigator"], caches: ["localStorage"] },
  });

export default i18n;
