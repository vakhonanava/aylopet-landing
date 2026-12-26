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
    link: string;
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
    price: string;
    priceNote: string;
    limit: string;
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
  offer: { title: string; body: string; rows: { amount: string; what: string; detail: string }[] };
  reviews: { title: string; body: string };
  faq: { title: string; all: string };
  partners: { title: string; body: string; link: string };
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
    lead: "შენი ძაღლის ჯანმრთელობა, კვება და ყოველდღიური რჩევები ერთ ადგილას.",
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
        title: "საკვები, რომელიც მას ერგება",
        body: "ნაზად მომზადებული ცოცხალი რაციონი. ულუფას წონის, ასაკისა და აქტივობის მიხედვით ვითვლით.",
        status: "უკვე მზადდება",
        link: "ნახე საკვები",
        href: "/products/fresh-food",
      },
      {
        view: "ai",
        shot: "პეპი თავს ოდნავ ხრის და ყურადღებით გისმენს",
        name: "AylopetAI",
        title: "რჩევა, რომელიც მის ისტორიას იცნობს",
        body: "AylopetAI პასუხობს ანალიზების, კვებისა და შენი ჩანაწერების მიხედვით.",
        status: "მოლოდინის სიაში",
        link: "ნახე AylopetAI",
        href: "/products/aylopet-ai",
      },
      {
        view: "collar",
        shot: "დანტე ყელსაბამით მაღალ ბალახში მორბის",
        name: "ყელსაბამი",
        title: "ყელსაბამი, რომელიც დღეს ითვლის",
        body: "მდებარეობა და აქტივობა პირდაპირ ძაღლის პროფილში მოხვდება.",
        status: "ჯერ მუშავდება",
        link: "ნახე ყელსაბამი",
        href: "/products/smart-collar",
      },
      {
        view: "dna",
        shot: "ძაღლის თაფლისფერი თვალი ძალიან ახლოდან",
        name: "დნმ",
        title: "დნმ, რომელიც ჯიშს ხსნის",
        body: "გენეტიკური ანალიზი ჯიშსა და თანდაყოლილ თავისებურებებს აჩვენებს. ეს ჩვენი ყველაზე შორეული ეტაპია.",
        status: "ჯერ მუშავდება",
        link: "ნახე დნმ",
        href: "/dna-journey",
      },
    ],
  },
  profile: {
    shot: "საღამოს სახლში ქალი ტელეფონს უყურებს და იღიმის, პეპი კი გვერდით უწევს",
    title: "ვაქცინა, წონა და ანალიზი აღარ დაგეკარგება",
    body: "შენი ძაღლის პროფილი გაჩვენებს, რისი ვადა ახლოვდება, და ყველა დოკუმენტს ერთად ინახავს.",
    link: "შექმენი პროფილი",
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
    title: "ჰკითხე შენს ძაღლზე და არა ძაღლებზე ზოგადად",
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
    price: "15 ₾ თვეში",
    priceNote: "დაახლოებით ერთი ფინჯანი ყავა. პირველი 3 თვე უფასოა, თუ ახლა დარეგისტრირდები.",
    limit: "AylopetAI ვეტერინარს არ ცვლის.",
    link: "გახსენი AylopetAI",
  },
  food: {
    shot: "თასში ქათამი, ბრინჯი, სტაფილო და ბარდა იყრება, უკან შავი ძაღლი ელოდება",
    title: "რა ღირს მისი კვება?",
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
    title: "რას მიიღებ, თუ ახლა დარეგისტრირდები",
    body: "პირველი 200 წევრი Ambassador ხდება. გადახდა ახლა არ არის საჭირო.",
    rows: [
      { amount: "3 თვე", what: "AylopetAI უფასოდ", detail: "შემდეგ 15 ₾ თვეში" },
      { amount: "3 თვე", what: "ყელსაბამის გამოწერა უფასოდ", detail: "როცა ყელსაბამი გამოვა" },
      { amount: "პირველი", what: "სპეციალური ფასი საკვებზე", detail: "მხოლოდ სიის წევრებისთვის" },
    ],
  },
  reviews: {
    title: "უკვე სცადე? მოგვიყევი",
    body: "რა შეიცვალა შენი ძაღლისთვის? რამდენიმე სიტყვა საკმარისია.",
  },
  faq: { title: "რას გვეკითხებიან", all: "ნახე ყველა კითხვა" },
  partners: {
    title: "კლინიკა, თავშესაფარი ან მაღაზია გაქვს?",
    body: "ერთად ვადგენთ კვების გეგმებს, ვაწვდით საკვებს და ვეხმარებით ძაღლებს აყვანის შემდეგ.",
    link: "მოგვწერე პარტნიორობაზე",
  },
  close: {
    title: "გაგვაცანი შენი ძაღლი",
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
    lead: "Your dog's health, food and everyday advice in one place.",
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
        title: "Food that fits your dog",
        body: "Gently cooked fresh meals. We work out the portion from weight, age and activity.",
        status: "Already in production",
        link: "See the food",
        href: "/products/fresh-food",
      },
      {
        view: "ai",
        shot: "Pepi tilts her head and listens closely",
        name: "AylopetAI",
        title: "Advice that knows the history",
        body: "AylopetAI answers from the lab results, the diet and your own notes.",
        status: "On the waitlist",
        link: "See AylopetAI",
        href: "/products/aylopet-ai",
      },
      {
        view: "collar",
        shot: "Dante runs through tall grass, wearing a collar",
        name: "Collar",
        title: "A collar that keeps count of the day",
        body: "Location and activity will go straight into your dog's profile.",
        status: "Still in development",
        link: "See the collar",
        href: "/products/smart-collar",
      },
      {
        view: "dna",
        shot: "A dog's amber eye, seen from very close",
        name: "DNA",
        title: "DNA that explains the breed",
        body: "Genetic analysis shows breed and inherited traits. It is our furthest stage.",
        status: "Still in development",
        link: "See the DNA plan",
        href: "/dna-journey",
      },
    ],
  },
  profile: {
    shot: "In the evening at home a woman smiles at her phone while Pepi lies beside her",
    title: "Never lose a vaccine date, a weight or a lab result",
    body: "Your dog's profile shows what is due next and keeps every document together.",
    link: "Create a profile",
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
    title: "Ask about your dog, not dogs in general",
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
    price: "₾15 a month",
    priceNote: "About one cup of coffee. The first 3 months are free if you register now.",
    limit: "AylopetAI does not replace your vet.",
    link: "Open AylopetAI",
  },
  food: {
    shot: "Chicken, rice, carrots and peas fall into a bowl while a black dog waits behind it",
    title: "What does feeding your dog cost?",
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
    title: "What you get if you register now",
    body: "The first 200 members become Ambassadors. No payment needed today.",
    rows: [
      { amount: "3 months", what: "of AylopetAI, free", detail: "Then ₾15 a month" },
      { amount: "3 months", what: "of the collar plan, free", detail: "Once the collar is out" },
      { amount: "First", what: "in line for a special food price", detail: "Waitlist members only" },
    ],
  },
  reviews: {
    title: "Tried it already? Tell us",
    body: "What changed for your dog? A few words are enough.",
  },
  faq: { title: "What people ask us", all: "See all questions" },
  partners: {
    title: "Do you run a clinic, a shelter or a shop?",
    body: "We build feeding plans together, supply the food, and support dogs after adoption.",
    link: "Write to us about partnership",
  },
  close: {
    title: "Introduce us to your dog",
    body: "A name, a breed and a weight are enough. You can add the rest later.",
    shot: "Dante and Pepi sit side by side on a hill at sunset, and Dante leans down to Pepi",
  },
};

export function getHomeCopy(locale: Locale): HomeCopy {
  return locale === "ka" ? KA : EN;
}
