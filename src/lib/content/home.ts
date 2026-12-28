import type { Locale } from "@/lib/i18n";
import type { ShotName } from "@/components/film/shots";

export interface StoryBeat {
  view: Extract<ShotName, "food" | "ai" | "collar" | "dna">;
  /** What the filmed shot shows, for people who can't see it. */
  shot: string;
  name: string;
  title: string;
  body: string;
  status: string;
  link: string;
  href: string;
}

interface SampleAnswer {
  question: string;
  answer: string;
  /** The profile entries the answer leans on. */
  basis: string;
}

export interface FounderDog {
  name: string;
  whose: string;
  alt: string;
  story: string;
}

export interface HomeCopy {
  register: string;
  registerHref: string;
  login: string;
  sample: string;
  hero: { titleTop: string; titleBottom: string; lead: string; note: string; shot: string };
  film: { pause: string; play: string };
  story: { label: string; beats: StoryBeat[] };
  profile: {
    shot: string;
    title: string;
    body: string;
    /** The two ways to begin, under the headline. */
    starts: { title: string; body: string; href: string }[];
    cardTitle: string;
    cardBody: string;
    dog: string;
    facts: string;
    dueLabel: string;
    due: { name: string; when: string; urgent?: boolean }[];
    weightLabel: string;
    weight: string;
    weightNote: string;
    weightDates: [string, string];
    filesLabel: string;
    files: { name: string; date: string }[];
  };
  ai: {
    title: string;
    body: string;
    pick: string;
    answers: SampleAnswer[];
    basisLabel: string;
  };
  value: {
    title: string;
    price: string;
    coffee: { name: string; detail: string };
    ai: { name: string; detail: string };
    punchline: string;
    note: string;
    link: string;
  };
  food: {
    shot: string;
    title: string;
    body: string;
    slider: string;
    unit: string;
    perDay: string;
    rule: string;
    example: string;
    note: string;
    link: string;
  };
  founders: { title: string; dante: FounderDog; pepi: FounderDog; link: string; credit: string };
  offer: {
    title: string;
    body: string;
    steps: { title: string; body: string }[];
    lossTitle: string;
    rows: { amount: string; what: string; detail: string }[];
  };
  reviews: { title: string; body: string };
  faq: { title: string; all: string };
  partners: { title: string; body: string; groups: { title: string; body: string }[]; link: string };
  trust: { title: string; body: string }[];
  close: { title: string; body: string; shot: string };
}

const KA: HomeCopy = {
  register: "დაარეგისტრირე ძაღლი",
  registerHref: "/onboarding/platform",
  login: "უკვე მაქვს ანგარიში",
  sample: "ნიმუში",
  hero: {
    titleTop: "მეტი წელი,",
    titleBottom: "მეტი სიყვარული",
    lead: "დაეხმარე შენს ძაღლს, იცხოვროს უფრო დიდხანს და ჯანმრთელად, AylopetAI-ის პერსონალურ ასისტენტთან ერთად.",
    note: "რეგისტრაცია უფასოა.",
    shot: "მზის ჩასვლისას ფერდობზე დგას დანტე, შავი კანე კორსო, მის წინ ზის პეპი, შავ-თეთრი ფრანგული ბულდოგი",
  },
  film: { pause: "გააჩერე ფილმი", play: "გაუშვი ფილმი" },
  story: {
    label: "Aylopet-ის ნაწილები",
    beats: [
      {
        view: "food",
        shot: "დანტე თასიდან ახალმომზადებულ საკვებს ჭამს",
        name: "კვება",
        title: "ძაღლის ცოცხალი საკვები",
        body: "ნაზად მომზადებული ცოცხალი რაციონი. ულუფას წონის, ასაკისა და აქტივობის მიხედვით ვითვლით.",
        status: "უკვე მზადდება",
        link: "ნახე საკვები",
        href: "/products/fresh-food",
      },
      {
        view: "ai",
        shot: "პეპი თავს ოდნავ ხრის და ყურადღებით გისმენს",
        name: "AylopetAI",
        title: "თქვენი ძაღლის პერსონალური ციფრული ასისტენტი",
        body: "AylopetAI პასუხობს ანალიზების, კვებისა და შენი ჩანაწერების მიხედვით.",
        status: "მოლოდინის სიაში",
        link: "ნახე AylopetAI",
        href: "/products/aylopet-ai",
      },
      {
        view: "collar",
        shot: "დანტე ყელსაბამით მაღალ ბალახში მორბის",
        name: "ყელსაბამი",
        title: "GPS, აქტივობა და AI, ერთ ყელსაბამში",
        body: "მდებარეობა და აქტივობა პირდაპირ ძაღლის პროფილში მოხვდება.",
        status: "ჯერ მუშავდება",
        link: "ნახე ყელსაბამი",
        href: "/products/smart-collar",
      },
      {
        view: "dna",
        shot: "ძაღლის თაფლისფერი თვალი ძალიან ახლოდან",
        name: "დნმ",
        title: "გაიცანი შენი ძაღლი გენეტიკის დონეზე",
        body: "გენეტიკური ანალიზი ჯიშსა და თანდაყოლილ თავისებურებებს აჩვენებს. ეს ჩვენი ყველაზე შორეული ეტაპია.",
        status: "ჯერ მუშავდება",
        link: "ნახე დნმ",
        href: "/dna-journey",
      },
    ],
  },
  profile: {
    shot: "საღამოს სახლში ქალი ტელეფონს უყურებს და იღიმის, პეპი კი გვერდით უწევს",
    title: "შემოუერთდი, დაიწყე AI ზრუნვით",
    body: "მოლოდინის სია და AylopetAI, ორი ნაბიჯი, რომელიც პირველ რიგში გაძლევს წვდომას.",
    starts: [
      {
        title: "შემოუერთდი სიას",
        body: "დარეგისტრირდი და მიიღე უფასო კონსულტაცია.",
        href: "/onboarding/platform",
      },
      {
        title: "ინტერაქტიული კონსულტაცია",
        body: "დასვი კითხვა და მიიღე პასუხი შენი ძაღლის მიხედვით.",
        href: "/products/aylopet-ai#chat",
      },
    ],
    cardTitle: "ვაქცინა, წონა და ანალიზი აღარ დაგეკარგება",
    cardBody: "შენი ძაღლის პროფილი გაჩვენებს, რისი ვადა ახლოვდება, და ყველა დოკუმენტს ერთად ინახავს.",
    dog: "როკი",
    facts: "კორგი, 2 წლის",
    dueLabel: "ახლოვდება",
    due: [
      { name: "ცოფის ვაქცინა", when: "დარჩა 6 დღე", urgent: true },
      { name: "ტკიპის საწინააღმდეგო აბი", when: "დარჩა 19 დღე" },
      { name: "ჭიის საწინააღმდეგო აბი", when: "დარჩა 2 თვე" },
    ],
    weightLabel: "წონა",
    weight: "12 კგ",
    weightNote: "სტაბილურია 6 თვეა",
    weightDates: ["ივლისი", "დეკემბერი"],
    filesLabel: "ანალიზები",
    files: [
      { name: "სისხლის საერთო ანალიზი.pdf", date: "2 დეკემბერი" },
      { name: "ბიოქიმია.pdf", date: "2 დეკემბერი" },
      { name: "ექოსკოპია.pdf", date: "14 სექტემბერი" },
    ],
  },
  ai: {
    title: "ესაუბრე შენი ძაღლის პერსონალურ ასისტენტს",
    body: "ეს როკია, 2 წლის კორგი, 12 კგ, მგრძნობიარე კუჭით. აირჩიე კითხვა.",
    pick: "კითხვის არჩევა",
    basisLabel: "რას ეყრდნობა",
    answers: [
      {
        question: "როგორ გადავიყვანო ახალ საკვებზე?",
        answer:
          "ნელა, 7 დღეში. დაიწყე მეოთხედით და ყოველ ორ დღეში ცოტა მოუმატე. როკის მგრძნობიარე კუჭი აქვს, ამიტომ თუ განავალი დაურბილდა, ერთი ნაბიჯით უკან დაბრუნდი.",
        basis: "მგრძნობიარე კუჭი, ამჟამად მშრალი საკვები",
      },
      {
        question: "ზედმეტად ბევრს ხომ არ ჭამს?",
        answer:
          "ამას წონა გაჩვენებს. როკი 6 თვეა 12 კილოგრამია და ფორმაშია, ასე რომ ულუფის შეცვლა ახლა არ სჭირდება. აწონე თვეში ერთხელ.",
        basis: "წონის ჩანაწერები ბოლო 6 თვის განმავლობაში",
      },
      {
        question: "როდის მივიყვანო ვეტერინართან?",
        answer:
          "ცოფის ვაქცინის ვადა 6 დღეში იწურება, ვიზიტი ამ კვირაში დანიშნე. თუ ღებინება ან სისხლი შეამჩნიე, ნუ დაელოდები და დღესვე დარეკე.",
        basis: "ვაქცინების კალენდარი",
      },
    ],
  },
  value: {
    title: "15 ₾ თვეში, სრულიად სხვა შედეგი",
    price: "15 ₾",
    coffee: { name: "ყავა", detail: "15 წუთიანი სიამოვნება" },
    ai: { name: "AylopetAI", detail: "პერსონალური ასისტენტი მთელი თვით" },
    punchline: "შენი ძაღლის ჯანმრთელობა ყავაზე მნიშვნელოვანია.",
    note: "პირველი 3 თვე უფასოა, თუ ახლა დარეგისტრირდები. AylopetAI ვეტერინარს არ ცვლის.",
    link: "გახსენი AylopetAI",
  },
  food: {
    shot: "თასში ქათამი, ბრინჯი, სტაფილო და ბარდა იყრება, უკან შავი ძაღლი ელოდება",
    title: "ფასი ძაღლის ზომის მიხედვით",
    body: "აირჩიე შენი ძაღლის წონა.",
    slider: "ძაღლის წონა კილოგრამებში",
    unit: "კგ",
    perDay: "დღეში",
    rule: "1.2 ₾ ყოველ კილოგრამზე, დღეში.",
    example: "დაახლოებით ამხელაა {breed}.",
    note: "ფასი საორიენტაციოა. ზუსტ ულუფას ასაკისა და აქტივობის მიხედვითაც ვითვლით.",
    link: "რა დევს საკვებში",
  },
  founders: {
    title: "დანტესა და პეპის გამო დავიწყეთ",
    dante: {
      name: "დანტე",
      whose: "ლუკას კანე კორსო",
      alt: "დანტე, შავი კანე კორსო",
      story:
        "დანტე მშრალ საკვებზე უარს ამბობდა, მერე კი აგრესიული სიმსივნე დაუდგინდა. ლუკამ დაინახა, რომ მხოლოდ საკვების შეცვლა არ კმაროდა.",
    },
    pepi: {
      name: "პეპი",
      whose: "ვახოს ფრანგული ბულდოგი",
      alt: "პეპი, ფრანგული ბულდოგი, ლეკვობაში",
      story:
        "პეპი 12 წელი იყო ვახოს გვერდით. მასაც სიმსივნე დაუდგინდა და ოპერაციის შემდეგ კიდევ ორი წელი იბრძოლა. ვახომ იდეას მონაცემები და ხელოვნური ინტელექტი დაუმატა.",
    },
    link: "წაიკითხე ჩვენი ისტორია",
    credit: "ამ გვერდის კადრებში დანტე და პეპი არიან. კადრები ხელოვნური ინტელექტით, მათი ფოტოების მიხედვით შევქმენით.",
  },
  offer: {
    title: "როგორ მუშაობს მომლოდინეთა სია",
    body: "პირველი 200 წევრი Ambassador ხდება. გადახდა ახლა არ არის საჭირო.",
    steps: [
      { title: "შემოუერთდი waitlist-ს", body: "30 წამიანი რეგისტრაცია, შეზღუდულ ადგილებზე" },
      { title: "მიიღე Ambassador სტატუსი", body: "ექსკლუზიური საჩუქრებით" },
      { title: "დაიწყე პერსონალური ზრუნვა", body: "პროდუქტის ჩაშვებიდან პირველივე დღეს" },
    ],
    lossTitle: "რას კარგავთ ლოდინით?",
    rows: [
      { amount: "3 თვე", what: "AylopetAI უფასოდ", detail: "შემდეგ 15 ₾ თვეში" },
      { amount: "3 თვე", what: "ყელსაბამის გამოწერა უფასოდ", detail: "როცა ყელსაბამი გამოვა" },
      { amount: "პირველი", what: "სპეციალური ფასი საკვებზე", detail: "მხოლოდ სიის წევრებისთვის" },
    ],
  },
  reviews: {
    title: "მეტი სიყვარული, ნამდვილი ისტორიები",
    body: "გაგვიზიარე შენი გამოცდილება. ყოველი ისტორია გვეხმარება უკეთესი ზრუნვის შექმნაში.",
  },
  faq: { title: "ხშირი კითხვები", all: "ნახე ყველა კითხვა" },
  partners: {
    title: "გაიზარდე Aylopet-თან ერთად",
    body: "ერთად ვადგენთ კვების გეგმებს, ვაწვდით საკვებს და ვეხმარებით ძაღლებს აყვანის შემდეგ.",
    groups: [
      { title: "ვეტერინარული კლინიკები", body: "ერთობლივად შედგენილი კვების გეგმები და რეფერალური პროგრამა." },
      {
        title: "თავშესაფრები და მაშველი ორგანიზაციები",
        body: "შეღავათიანი რაციონი და მხარდაჭერა ძაღლის აყვანის შემდეგ.",
      },
      { title: "საცალო ქსელები და ონლაინ მაღაზიები", body: "დისტრიბუცია, ერთობლივი კამპანიები და მარაგის მხარდაჭერა." },
      {
        title: "კორპორაციები და ბრიდერები",
        body: "სარგებელი თანამშრომლების ოთხფეხა მეგობრებისთვის და ჯიშზე მორგებული პროგრამები.",
      },
    ],
    link: "მოგვწერე პარტნიორობაზე",
  },
  trust: [
    { title: "ვეტერინარული ექსპერტიზა", body: "კვების გეგმა, შექმნილი ვეტერინარული სტანდარტების შესაბამისად" },
    { title: "გადახდა ახლა არ არის საჭირო", body: "სიაში გაწევრიანება სრულიად უფასოა" },
    { title: "მონაცემების უსაფრთხოება", body: "შენი და შენი ძაღლის ინფორმაცია დაცულია" },
  ],
  close: {
    title: "შემოუერთდი Ambassador სიას",
    body: "სახელი, ჯიში და წონა საკმარისია. დანარჩენს მერე დაამატებ.",
    shot: "დანტე და პეპი მზის ჩასვლისას გორაზე გვერდიგვერდ სხედან, დანტე პეპისკენ იხრება",
  },
};

const EN: HomeCopy = {
  register: "Register your dog",
  registerHref: "/onboarding/platform",
  login: "I already have an account",
  sample: "Sample",
  hero: {
    titleTop: "More years,",
    titleBottom: "more love",
    lead: "Help your dog live a longer, healthier life with AylopetAI's personal assistant.",
    note: "Registration is free.",
    shot: "Dante, a black Cane Corso, stands on a hillside at sunset, and Pepi, a black and white French Bulldog, sits in front of him",
  },
  film: { pause: "Pause the film", play: "Play the film" },
  story: {
    label: "Parts of Aylopet",
    beats: [
      {
        view: "food",
        shot: "Dante eats a freshly cooked meal from his bowl",
        name: "Food",
        title: "Fresh dog food: a nutrition evolution for your best friend",
        body: "Gently cooked fresh meals. We work out the portion from weight, age and activity.",
        status: "Already in production",
        link: "See the food",
        href: "/products/fresh-food",
      },
      {
        view: "ai",
        shot: "Pepi tilts her head and listens closely",
        name: "AylopetAI",
        title: "Your dog's personal digital nutritionist",
        body: "AylopetAI answers from the lab results, the diet and your own notes.",
        status: "On the waitlist",
        link: "See AylopetAI",
        href: "/products/aylopet-ai",
      },
      {
        view: "collar",
        shot: "Dante runs through tall grass, wearing a collar",
        name: "Collar",
        title: "GPS, activity, and AI, in one collar",
        body: "Location and activity will go straight into your dog's profile.",
        status: "Still in development",
        link: "See the collar",
        href: "/products/smart-collar",
      },
      {
        view: "dna",
        shot: "A dog's amber eye, seen from very close",
        name: "DNA",
        title: "Get to know your dog at the genetic level",
        body: "Genetic analysis shows breed and inherited traits. It is our furthest stage.",
        status: "Still in development",
        link: "See the DNA plan",
        href: "/dna-journey",
      },
    ],
  },
  profile: {
    shot: "In the evening at home a woman smiles at her phone while Pepi lies beside her",
    title: "Join now, start with AI care",
    body: "Waitlist and AylopetAI, two steps that put you first in line for access.",
    starts: [
      {
        title: "Join the waitlist",
        body: "Register and get a free consultation.",
        href: "/onboarding/platform",
      },
      {
        title: "Interactive consultation",
        body: "Ask a question and get an answer that fits your dog.",
        href: "/products/aylopet-ai#chat",
      },
    ],
    cardTitle: "Never lose a vaccine date, a weight or a lab result",
    cardBody: "Your dog's profile shows what is due next and keeps every document together.",
    dog: "Rocky",
    facts: "Corgi, 2 years old",
    dueLabel: "Coming up",
    due: [
      { name: "Rabies vaccine", when: "6 days left", urgent: true },
      { name: "Tick tablet", when: "19 days left" },
      { name: "Deworming tablet", when: "2 months left" },
    ],
    weightLabel: "Weight",
    weight: "12 kg",
    weightNote: "Steady for 6 months",
    weightDates: ["July", "December"],
    filesLabel: "Lab results",
    files: [
      { name: "Blood count.pdf", date: "2 December" },
      { name: "Biochemistry.pdf", date: "2 December" },
      { name: "Ultrasound.pdf", date: "14 September" },
    ],
  },
  ai: {
    title: "Talk to your pet's nutrition expert",
    body: "This is Rocky, a 2-year-old corgi, 12 kg, with a sensitive stomach. Pick a question.",
    pick: "Pick a question",
    basisLabel: "Based on",
    answers: [
      {
        question: "How do I switch him to new food?",
        answer:
          "Slowly, over 7 days. Start with a quarter and add a little every two days. Rocky has a sensitive stomach, so if his stool turns soft, go back one step.",
        basis: "Sensitive stomach, eats dry food now",
      },
      {
        question: "Is he eating too much?",
        answer:
          "His weight tells you. Rocky has been 12 kg for 6 months and is in good shape, so the portion can stay as it is. Weigh him once a month.",
        basis: "Weight entries from the last 6 months",
      },
      {
        question: "When should he see the vet?",
        answer:
          "His rabies vaccine runs out in 6 days, so book a visit this week. If you see vomiting or blood, do not wait, call today.",
        basis: "Vaccine calendar",
      },
    ],
  },
  value: {
    title: "₾15 a month, a completely different impact",
    price: "₾15",
    coffee: { name: "Coffee", detail: "A 15 minute pick me up" },
    ai: { name: "AylopetAI", detail: "A personal nutritionist for a whole month" },
    punchline: "Your dog's health matters more than a cup of coffee.",
    note: "The first 3 months are free if you register now. AylopetAI does not replace your vet.",
    link: "Open AylopetAI",
  },
  food: {
    shot: "Chicken, rice, carrots and peas fall into a bowl while a black dog waits behind it",
    title: "Price by your dog's size",
    body: "Choose your dog's weight.",
    slider: "Dog's weight in kilograms",
    unit: "kg",
    perDay: "a day",
    rule: "₾1.2 per kilogram, per day.",
    example: "About the size of a {breed}.",
    note: "This is a guide price. We also use age and activity to set the exact portion.",
    link: "See what is in the food",
  },
  founders: {
    title: "We started because of Dante and Pepi",
    dante: {
      name: "Dante",
      whose: "Luka's Cane Corso",
      alt: "Dante, a black Cane Corso",
      story:
        "Dante refused dry food, and then he was diagnosed with an aggressive cancer. Luka saw that changing the food alone was not enough.",
    },
    pepi: {
      name: "Pepi",
      whose: "Vakho's French Bulldog",
      alt: "Pepi, a French Bulldog, as a puppy",
      story:
        "Pepi was by Vakho's side for 12 years. She had a tumor too, and after surgery she fought on for two more years. Vakho added data and AI to the idea.",
    },
    link: "Read our story",
    credit: "The film on this page stars Dante and Pepi. We made it with AI, from their photos.",
  },
  offer: {
    title: "3 steps, from waitlist to access",
    body: "The first 200 members become Ambassadors. No payment needed today.",
    steps: [
      { title: "Join the waitlist", body: "30 second signup, limited spots." },
      { title: "Get Ambassador status", body: "With exclusive perks." },
      { title: "Start personalized care", body: "From the very first day of launch." },
    ],
    lossTitle: "What you lose by waiting",
    rows: [
      { amount: "3 months", what: "of AylopetAI, free", detail: "Then ₾15 a month" },
      { amount: "3 months", what: "of the collar plan, free", detail: "Once the collar is out" },
      { amount: "First", what: "in line for a special food price", detail: "Waitlist members only" },
    ],
  },
  reviews: {
    title: "Pet parents who trust Aylopet",
    body: "Share your experience. Every story helps us build better care.",
  },
  faq: { title: "Common questions", all: "See all questions" },
  partners: {
    title: "Grow with Aylopet",
    body: "We build feeding plans together, supply the food, and support dogs after adoption.",
    groups: [
      { title: "Vet clinics", body: "Co-branded nutrition plans and a referral program." },
      { title: "Shelters & rescues", body: "Subsidized rations and support after adoption." },
      { title: "Retail & ecommerce", body: "In-store and online distribution, joint campaigns and stock support." },
      { title: "Corporate & breeders", body: "Benefits for employees with pets, and breed-specific programs." },
    ],
    link: "Write to us about partnership",
  },
  trust: [
    { title: "Vet backed nutrition", body: "Plans built on veterinary nutrition standards" },
    { title: "No payment now", body: "Joining the waitlist is completely free" },
    { title: "Data privacy", body: "Your and your dog's information stays protected" },
  ],
  close: {
    title: "Join the Ambassador waitlist",
    body: "A name, a breed and a weight are enough. You can add the rest later.",
    shot: "Dante and Pepi sit side by side on a hill at sunset, and Dante leans down to Pepi",
  },
};

export function getHomeCopy(locale: Locale): HomeCopy {
  return locale === "ka" ? KA : EN;
}
