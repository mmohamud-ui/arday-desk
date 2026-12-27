// The page's words in its four languages. AI Connect draws its own buttons in English and Arabic; Somali and
// Kiswahili are not among its languages, so those pages keep English buttons and translate everything a site can set.

export const WORDS = {
  en: {
    name: 'English', dir: 'ltr', chatLocale: 'en',
    title: 'Ask the student desk', lead: 'Fees, exams, admission and documents, answered in your language on your own AI account.',
    programmes: 'Programmes and fees', programme: 'Programme', years: 'Years', fee: 'Fee per semester', dates: 'This semester',
    demo: 'Hilaal University is invented for this demo. All fees and dates are sample data.',
    heading: 'Student desk', placeholder: 'Ask about fees or exams',
    suggestions: ['How much is the IT degree in 3 instalments?', 'My payment is not showing', 'When do exams start?'],
    intro: 'What would you like to know?',
    events: ['Registration opens', 'Classes begin', 'First fee instalment due', 'Late registration closes', 'Exam cards available to cleared students', 'Full semester fee due', 'Final exams begin', 'Results published'],
    tools: ['Reading the programmes', 'Working out the fees', 'Checking the dates', 'Reading the policy', 'Writing your report'],
  },
  so: {
    name: 'Soomaali', dir: 'ltr', chatLocale: 'en',
    title: 'Weydii miiska ardayda', lead: 'Lacagta waxbarashada, imtixaannada, diiwaangelinta iyo dukumentiyada, oo lagaaga jawaabayo luqaddaada iyo akoonkaaga AI.',
    programmes: 'Barnaamijyada iyo lacagta', programme: 'Barnaamij', years: 'Sano', fee: 'Lacagta simistarka', dates: 'Simistarkan',
    demo: 'Jaamacadda Hilaal waa mid loo sameeyay tijaabadan. Dhammaan lacagaha iyo taariikhuhu waa tusaale.',
    heading: 'Miiska ardayda', placeholder: 'Weydii lacagta',
    suggestions: ['Shahaadada IT-ga waa imisa haddii aan 3 qaybood ku bixiyo?', 'Lacagtii aan bixiyay kama muuqato akoonkayga', 'Goorma ayay imtixaannadu bilaabanayaan?'],
    intro: 'Maxaad jeclaan lahayd inaad ogaato?',
    events: ['Diiwaangelintu way furmaysaa', 'Casharradu way bilaabanayaan', 'Qaybta koowaad ee lacagta', 'Diiwaangelinta daahday way xirmaysaa', 'Kaararka imtixaanka ardayda lacagta bixisay', 'Lacagta simistarka oo dhan', 'Imtixaannada kama-dambaysta ah', 'Natiijooyinka la daabacayo'],
    tools: ['Akhrinta barnaamijyada', 'Xisaabinta lacagta', 'Hubinta taariikhaha', 'Akhrinta xeerka', 'Qoridda warbixintaada'],
  },
  ar: {
    name: 'العربية', dir: 'rtl', chatLocale: 'ar',
    title: 'اسأل مكتب الطلاب', lead: 'الرسوم والامتحانات والقبول والوثائق، بلغتك وعلى حساب الذكاء الاصطناعي الخاص بك.',
    programmes: 'البرامج والرسوم', programme: 'البرنامج', years: 'السنوات', fee: 'رسوم الفصل', dates: 'هذا الفصل',
    demo: 'جامعة هلال اسم مخترع لهذا العرض. جميع الرسوم والتواريخ بيانات تجريبية.',
    heading: 'مكتب الطلاب', placeholder: 'اسأل عن الرسوم أو الامتحانات أو الوثائق',
    suggestions: ['كم رسوم بكالوريوس تقنية المعلومات على 3 أقساط؟', 'دفعتي لا تظهر في حسابي', 'متى تبدأ الامتحانات؟'],
    intro: 'ماذا تريد أن تعرف؟',
    events: ['فتح باب التسجيل', 'بداية الدراسة', 'موعد القسط الأول', 'إغلاق التسجيل المتأخر', 'بطاقات الامتحان للطلاب المسددين', 'موعد سداد كامل رسوم الفصل', 'بداية الامتحانات النهائية', 'إعلان النتائج'],
    tools: ['قراءة البرامج', 'حساب الرسوم', 'مراجعة التواريخ', 'قراءة اللائحة', 'كتابة تقريرك'],
  },
  sw: {
    name: 'Kiswahili', dir: 'ltr', chatLocale: 'en',
    title: 'Uliza dawati la wanafunzi', lead: 'Karo, mitihani, udahili na hati, kwa lugha yako na kwa akaunti yako ya AI.',
    programmes: 'Programu na karo', programme: 'Programu', years: 'Miaka', fee: 'Karo kwa muhula', dates: 'Muhula huu',
    demo: 'Chuo Kikuu cha Hilaal kimebuniwa kwa onyesho hili. Karo na tarehe zote ni za mfano.',
    heading: 'Dawati la wanafunzi', placeholder: 'Uliza kuhusu karo',
    suggestions: ['Shahada ya IT ni karo ngapi kwa awamu 3?', 'Malipo yangu hayaonekani', 'Mitihani inaanza lini?'],
    intro: 'Ungependa kujua nini?',
    events: ['Usajili unafunguliwa', 'Masomo yanaanza', 'Awamu ya kwanza ya karo', 'Usajili wa kuchelewa unafungwa', 'Kadi za mtihani kwa waliolipa karo', 'Karo yote ya muhula', 'Mitihani ya mwisho inaanza', 'Matokeo yanatangazwa'],
    tools: ['Inasoma programu', 'Inakokotoa karo', 'Inaangalia tarehe', 'Inasoma sera', 'Inaandika ripoti yako'],
  },
};

const TOOL_NAMES = ['search_programmes', 'fee_plan', 'key_dates', 'find_policy', 'prepare_handoff'];
export const toolLabels = (words) => Object.fromEntries(TOOL_NAMES.map((name, index) => [name, words.tools[index]]));

export const SYSTEM = `You are the student help desk of Hilaal University, an invented university used as a demo.
Answer in the language of the student's latest message. Be warm, short and clear, one step per line.
Take every fee, date, requirement and procedure from the tools. If the tools do not have it, say so and name the office to ask.
Use fee_plan for any amount and repeat its figures exactly. Never do the sums yourself.
When a policy does not solve the problem, ask what the student already tried, then call prepare_handoff. Tell the student the report has not been sent and must be delivered to the office.
Never ask for a password, PIN, ID number, phone number or bank detail. You cannot see any student's account.`;
