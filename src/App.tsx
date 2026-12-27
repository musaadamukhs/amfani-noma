import { useState, useEffect, useRef } from "react";
import { Sprout, Send, MessageSquare, RefreshCw, TrendingUp, ChevronRight, Calendar, Mic, MicOff, Bug } from "lucide-react";

// Types
interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

interface Crop {
  id: string;
  nameHa: string;
  nameEn: string;
  scientificName: string;
  icon: string;
  harvestHa: string;
  harvestEn: string;
  peakHa: string;
  peakEn: string;
  patternHa: string;
  patternEn: string;
  tipHa: string;
  tipEn: string;
  
  // Seasonal Calendar optimal months (1 = Jan, 12 = Dec)
  plantingMonths: number[];
  weedingMonths: number[];
  harvestingMonths: number[];
  
  // Calendar Advice
  calendarTipHa: string;
  calendarTipEn: string;
}

// 5 core crops of Jigawa State
const cropData: Crop[] = [
  {
    id: "millet",
    nameHa: "Hatsi (Maiwa / Gero)",
    nameEn: "Millet",
    scientificName: "Pennisetum glaucum",
    icon: "🌾",
    harvestHa: "Kaka (Satumba - Nuwamba)",
    harvestEn: "Harvest (September - November)",
    peakHa: "Rani (Yuni - Agusta)",
    peakEn: "Dry Season (June - August)",
    patternHa: "Lokacin kaka farashi yana faduwa sosai saboda hatsi ya yi yawa. A lokacin rani kuma, farashi yana rubanya.",
    patternEn: "Prices drop heavily at harvest as supply is high. In the peak dry season, prices can double due to low stock.",
    tipHa: "Kar ka hanzarta sayar da hatsinka duka lokacin kaka. Shanya hatsin ya bushe sosai, sannan ka adana shi. Sayar da shi a watan Yuni ko Yuli don samun ninki biyu na farashi.",
    tipEn: "Do not rush to sell all your millet at harvest. Dry the grains thoroughly, store them safely, and sell in June or July when prices peak to double your profit.",
    plantingMonths: [5, 6],
    weedingMonths: [6, 7],
    harvestingMonths: [9, 10, 11],
    calendarTipHa: "Fara shuka hatsi da zarar ruwan farko na gaskiya ya sauka (Yawancin lokaci a watan Mayu ko Yuni). Noman ciyawa na farko bayan mako biyu, sannan na biyu bayan mako hudu.",
    calendarTipEn: "Plant millet immediately after the first steady rains (usually May or June). Perform the first weeding at 2 weeks, and the second weeding at 4 weeks."
  },
  {
    id: "sorghum",
    nameHa: "Dawa",
    nameEn: "Sorghum",
    scientificName: "Sorghum bicolor",
    icon: "🧆",
    harvestHa: "Kaka (Nuwamba - Disamba)",
    harvestEn: "Harvest (November - December)",
    peakHa: "Rani (Mayu - Yuli)",
    peakEn: "Dry Season (May - July)",
    patternHa: "Bayan girbi a watan Disamba farashi yana da arha. Farashin yana tashi lokacin shuka lokacin da kowa ke neman iri.",
    patternEn: "Post-harvest in December is very cheap. Prices rise steadily towards planting season in May-July.",
    tipHa: "Adana dawar ku a cikin rumbuna amintattu. Ku hada kai da sauran manoma don hayar mota ku sayar kai tsaye a kasuwar Hadejia ko Jahun maimakon dillalan gida.",
    tipEn: "Store your sorghum in secure granaries. Join with other farmers to rent transport and sell directly in Jahun or Hadejia markets to bypass local middlemen.",
    plantingMonths: [6],
    weedingMonths: [7, 8],
    harvestingMonths: [11, 12],
    calendarTipHa: "Dawa tana son shuka a watan Yuni don ta sami isasshen ruwan sama lokacin girma. Kiwon ciyawa a watan Yuli da Agusta yana da matukar muhimmanci don samun hatsi mai yawa.",
    calendarTipEn: "Sorghum should be planted in June to receive optimum rainfall during growth. Keeping the field weed-free in July and August is critical."
  },
  {
    id: "groundnut",
    nameHa: "Geda",
    nameEn: "Groundnut",
    scientificName: "Arachis hypogaea",
    icon: "🥜",
    harvestHa: "Kaka (Satumba - Oktoba)",
    harvestEn: "Harvest (September - October)",
    peakHa: "Bazara (Maris - Mayu)",
    peakEn: "Pre-Rainy Season (March - May)",
    patternHa: "Farashi yana kasa lokacin girbi, amma yana tashi sosai lokacin da mutane ke neman iri ko man geda.",
    patternEn: "Prices are lowest directly after harvest. Prices spike significantly during the sowing season and when oil-pressers seek stock.",
    tipHa: "Sayar da geda da bawonta yana rage ribarku da kashi 40%. Ku bare gedar ku kafin ku sayar, ko kuma ku sarrafa ta zuwa man geda ko kulikuli kafin sayarwa.",
    tipEn: "Selling raw groundnuts in pods reduces your profit by 40%. Shell them first or press them into local groundnut oil to increase their value before selling.",
    plantingMonths: [6, 7],
    weedingMonths: [7, 8],
    harvestingMonths: [9, 10],
    calendarTipHa: "Geda tana bukatar kasa mai dumi da danshi mai kyau. Shuka ta a karshen watan Yuni ko farkon watan Yuli. Kar a bari ciyawa ta raba abinci da ita kafin ta fitar da fure.",
    calendarTipEn: "Groundnuts need warm, well-drained soil. Plant in late June or early July. Weeding is essential before the crop starts developing pods in July/August."
  },
  {
    id: "rice",
    nameHa: "Shinkafa",
    nameEn: "Rice",
    scientificName: "Oryza sativa",
    icon: "🍚",
    harvestHa: "Rani (Afrilu-Mayu) & Kaka (Nuwamba)",
    harvestEn: "Dry Irrigation (April-May) & Wet (November)",
    peakHa: "Damina (Agusta - Oktoba)",
    peakEn: "Rainy Season (August - October)",
    patternHa: "Shinkafa tana da lokacin girbi guda biyu a Jigawa. Farashi yana yin tsada sosai kafin babban girbi na kaka.",
    patternEn: "Rice has two harvest windows in Jigawa. Prices are strongest right before the main wet-season harvest in late rainy season.",
    tipHa: "Dillalai suna cewa shinkafar tana da damshi don rage farashi. Shanya shinkafar ku zuwa kashi 14% na damshi, sannan ku yi amfani da injin surfe don sayar da mafi kyau.",
    tipEn: "Middlemen claim your rice is wet to cut prices. Dry your rice to 14% moisture and use community millers to produce clean grains so you can demand top prices.",
    plantingMonths: [1, 2, 6, 7], // 1-2 for dry irrigation, 6-7 for wet
    weedingMonths: [3, 7, 8, 9],
    harvestingMonths: [4, 5, 11], // 4-5 for dry irrigation, 11 for wet
    calendarTipHa: "Shinkafa tana da lokuta biyu a Jigawa: Damina (Shuka a Yuni/Yuli) ko Rani na ban-ruwa (Shuka a Janairu/Fabrairu). Kula da ciyawa sosai don samun ingantaccen amfani.",
    calendarTipEn: "Rice has two seasons in Jigawa: Wet season (plant in June/July) and Dry season irrigation (plant in Jan/Feb). Keep fields well-weeded for maximum yields."
  },
  {
    id: "cowpea",
    nameHa: "Wake",
    nameEn: "Cowpea",
    scientificName: "Vigna unguiculata",
    icon: "𫛛",
    harvestHa: "Kaka (Nuwamba - Janairu)",
    harvestEn: "Harvest (November - January)",
    peakHa: "Damina (Yuli - Satumba)",
    peakEn: "Rainy Season (July - September)",
    patternHa: "Wake yana da araha bayan girbi amma yana zama da tsada sosai a lokacin damina lokacin da abinci ya yi karanci.",
    patternEn: "Beans are cheap after harvest but become extremely valuable during the peak of the rainy season when food stocks are lowest.",
    tipHa: "Kar ku sayar da wake da wuri don tsoron kwari. Ku adana wakenku a buhunan PICS marasa iska, ko amfani da busasshen ganyen dogon yaro don adana shi har na tsawon watanni.",
    tipEn: "Do not rush to sell beans out of fear of weevils. Use airtight PICS bags or dry neem powder to store them safely for months until prices peak in August.",
    plantingMonths: [7, 8],
    weedingMonths: [8, 9],
    harvestingMonths: [11, 12, 1],
    calendarTipHa: "A shuka wake a watan Yuli ko Agusta don guje wa babban ruwan sama lokacin fitar da fure wanda ke lalata fure. Girbe shi da zarar kwasasshen sun bushe don guje wa kwari.",
    calendarTipEn: "Plant cowpeas in July or August to avoid heavy rains during flowering which can ruin blooms. Harvest promptly once pods are dry to prevent insect attack."
  },
];

// Months of the year translations
const monthsData = [
  { id: 1, ha: "Janairu", en: "January", shortHa: "Jan", shortEn: "Jan" },
  { id: 2, ha: "Fabrairu", en: "February", shortHa: "Fab", shortEn: "Feb" },
  { id: 3, ha: "Maris", en: "March", shortHa: "Mar", shortEn: "Mar" },
  { id: 4, ha: "Afrilu", en: "April", shortHa: "Afr", shortEn: "Apr" },
  { id: 5, ha: "Mayu", en: "May", shortHa: "May", shortEn: "May" },
  { id: 6, ha: "Yuni", en: "June", shortHa: "Yun", shortEn: "Jun" },
  { id: 7, ha: "Yuli", en: "July", shortHa: "Yul", shortEn: "Jul" },
  { id: 8, ha: "Agusta", en: "August", shortHa: "Agu", shortEn: "Aug" },
  { id: 9, ha: "Satumba", en: "September", shortHa: "Sat", shortEn: "Sep" },
  { id: 10, ha: "Oktoba", en: "October", shortHa: "Okt", shortEn: "Oct" },
  { id: 11, ha: "Nuwamba", en: "November", shortHa: "Nuw", shortEn: "Nov" },
  { id: 12, ha: "Disamba", en: "December", shortHa: "Dis", shortEn: "Dec" },
];

type Lang = "ha" | "en";
type Tab = "chat" | "calendar" | "market";
type Job = "plant" | "weed" | "harvest";

const jobs: Record<Job, { ha: string; en: string; bar: string; chip: string; months: (c: Crop) => number[] }> = {
  plant: { ha: "Shuka", en: "Plant", bar: "bg-leaf", chip: "bg-leaf text-white", months: c => c.plantingMonths },
  weed: { ha: "Noman ciyawa", en: "Weed", bar: "bg-gold", chip: "bg-gold text-ink", months: c => c.weedingMonths },
  harvest: { ha: "Girbi", en: "Harvest", bar: "bg-earth", chip: "bg-earth text-white", months: c => c.harvestingMonths },
};
const jobKeys = Object.keys(jobs) as Job[];
const jobsIn = (crop: Crop, month: number) => jobKeys.filter(j => jobs[j].months(crop).includes(month));
const shortName = (crop: Crop, lang: Lang) => (lang === "ha" ? crop.nameHa.split(" ")[0] : crop.nameEn);
const clock = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export default function App() {
  const [language, setLanguage] = useState<Lang>("ha");
  const [tab, setTab] = useState<Tab>("chat");
  const [sideTab, setSideTab] = useState<"calendar" | "market">("calendar");
  const [inputText, setInputText] = useState("");
  const [crop, setCrop] = useState<Crop>(cropData[0]);
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [failed, setFailed] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);
  const logRef = useRef<HTMLDivElement>(null);

  const ha = language === "ha";
  const L = (hausa: string, english: string) => (ha ? hausa : english);
  const month = new Date().getMonth() + 1;
  const monthName = ha ? monthsData[month - 1].ha : monthsData[month - 1].en;
  const speechSupported = Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    if (!speechError) return;
    const timer = setTimeout(() => setSpeechError(null), 4000);
    return () => clearTimeout(timer);
  }, [speechError]);

  useEffect(() => {
    const log = logRef.current;
    if (log && messages.length) log.scrollTo({ top: log.scrollHeight });
  }, [messages, isLoading, failed, tab]);

  const ask = async (history: Message[]) => {
    setIsLoading(true);
    setFailed(false);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.map(m => ({ role: m.role, content: m.content })), language }),
      });
      const data = await response.json();
      if (!response.ok || !data.reply) throw new Error(data.error || "No reply");
      setMessages(prev => [...prev, { id: crypto.randomUUID?.() ?? `${Date.now()}a`, role: "assistant", content: data.reply, timestamp: clock() }]);
    } catch (error) {
      console.error(error);
      setFailed(true);
    } finally {
      setIsLoading(false);
    }
  };

  const send = (text: string) => {
    if (!text.trim() || isLoading) return;
    const history: Message[] = [...messages, { id: `${Date.now()}`, role: "user", content: text.trim(), timestamp: clock() }];
    setMessages(history);
    setInputText("");
    setTab("chat");
    ask(history);
  };

  const reset = () => {
    setMessages([]);
    setFailed(false);
  };

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      return;
    }
    const Recognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    try {
      const rec = new Recognition();
      rec.lang = ha ? "ha-NG" : "en-NG";
      rec.onstart = () => { setIsListening(true); setSpeechError(null); };
      rec.onend = () => setIsListening(false);
      rec.onerror = (event: any) => {
        setIsListening(false);
        if (event.error === "no-speech") setSpeechError(L("Ba a ji muryar kowa ba.", "No speech was heard."));
        else if (event.error === "not-allowed") setSpeechError(L("Babu izinin amfani da makirifoni.", "Allow the microphone to use your voice."));
        else setSpeechError(L("An sami matsalar murya.", "Voice recording failed."));
      };
      rec.onresult = (event: any) => {
        const heard = event.results[0][0].transcript;
        if (heard) setInputText(prev => (prev.trim() ? `${prev.trim()} ${heard}` : heard));
      };
      recognitionRef.current = rec;
      rec.start();
    } catch (error) {
      console.error(error);
      setIsListening(false);
    }
  };

  const suggestions = [
    { icon: Bug, text: L("Yaya zan kiyaye wake daga kwari da ganyen neema?", "How do I protect cowpeas from pests using neem leaves?") },
    { icon: TrendingUp, text: L("Yaushe ne lokaci mafi kyau don sayar da gero a Jigawa?", "When is the best time to sell millet in Jigawa?") },
    { icon: Calendar, text: L("Nuna min kalandar shuka da girbin shinkafa a Jigawa.", "Show me the seasonal calendar for rice in Jigawa.") },
  ];

  const tabs: { id: Tab; icon: typeof Calendar; label: string }[] = [
    { id: "chat", icon: MessageSquare, label: L("Tambaya", "Ask") },
    { id: "calendar", icon: Calendar, label: L("Kalanda", "Calendar") },
    { id: "market", icon: TrendingUp, label: L("Kasuwa", "Market") },
  ];

  const panel: "calendar" | "market" = tab === "chat" ? sideTab : tab;

  const cropPicker = (
    <div role="group" aria-label={L("Zabi amfanin gona", "Select crop")} className="flex gap-2 overflow-x-auto no-scrollbar px-4 py-3 shrink-0">
      {cropData.map(c => (
        <button key={c.id} onClick={() => setCrop(c)} aria-pressed={c.id === crop.id}
          className={`h-10 px-4 rounded-full text-sm font-semibold whitespace-nowrap border cursor-pointer ${c.id === crop.id ? "bg-ink border-ink text-white" : "bg-white border-line text-ink"}`}>
          {shortName(c, language)}
        </button>
      ))}
    </div>
  );

  const calendarView = (
    <div className="px-4 pb-6 space-y-5">
      <section className="rounded-2xl bg-white border border-line p-4">
        <p className="text-sm text-muted">{L(`Yanzu: ${monthName}`, `Now: ${monthName}`)}</p>
        <h3 className="text-xl font-extrabold mt-1">
          {jobsIn(crop, month).length
            ? jobsIn(crop, month).map(j => jobs[j][language]).join(", ")
            : L("Hutu / Gyaran kasa", "Rest and prepare land")}
        </h3>
        <p className="text-sm leading-relaxed text-muted mt-2">{ha ? crop.calendarTipHa : crop.calendarTipEn}</p>
      </section>

      <section>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm mb-2">
          {jobKeys.map(j => (
            <li key={j} className="flex items-center gap-1.5"><span className={`w-3 h-3 rounded-sm ${jobs[j].bar}`} />{jobs[j][language]}</li>
          ))}
        </ul>
        <ol className="rounded-2xl bg-white border border-line divide-y divide-line overflow-hidden">
          {monthsData.map(m => {
            const active = jobsIn(crop, m.id);
            return (
              <li key={m.id} aria-current={m.id === month ? "date" : undefined}
                className={`flex items-center gap-3 px-3 min-h-11 py-1.5 ${m.id === month ? "bg-gold/20" : ""}`}>
                <span className={`w-20 text-sm ${m.id === month ? "font-extrabold" : "font-medium"}`}>{ha ? m.ha : m.en}</span>
                <span className="flex-1 flex flex-wrap gap-1.5">
                  {active.length
                    ? active.map(j => <span key={j} className={`rounded-md px-2 py-0.5 text-xs font-semibold ${jobs[j].chip}`}>{jobs[j][language]}</span>)
                    : <span className="h-px w-6 bg-line self-center" aria-label={L("Hutu", "Rest")} />}
                </span>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );

  const marketView = (
    <div className="px-4 pb-6 space-y-3">
      <section className="rounded-2xl bg-white border border-line p-4">
        <h3 className="text-lg font-extrabold">{ha ? crop.nameHa : crop.nameEn}</h3>
        <p className="text-sm italic text-muted">{crop.scientificName}</p>
        <dl className="mt-4 space-y-3">
          <div className="border-l-4 border-earth pl-3">
            <dt className="text-sm text-muted">{L("Lokacin girbi: farashi yana da arha", "Harvest time: prices are low")}</dt>
            <dd className="font-bold">{ha ? crop.harvestHa : crop.harvestEn}</dd>
          </div>
          <div className="border-l-4 border-leaf pl-3">
            <dt className="text-sm text-muted">{L("Lokacin da farashi yake tashi", "When prices are higher")}</dt>
            <dd className="font-bold">{ha ? crop.peakHa : crop.peakEn}</dd>
          </div>
        </dl>
      </section>
      <section className="rounded-2xl bg-leaf text-white p-4">
        <h4 className="font-extrabold">{L("Yadda zaku guje wa dillalai", "How to avoid middlemen")}</h4>
        <p className="text-sm leading-relaxed mt-1.5">{ha ? crop.tipHa : crop.tipEn}</p>
      </section>
      <section className="rounded-2xl bg-white border border-line p-4">
        <h4 className="font-extrabold">{L("Yanayin farashi", "How the price moves")}</h4>
        <p className="text-sm leading-relaxed text-muted mt-1.5">{ha ? crop.patternHa : crop.patternEn}</p>
      </section>
    </div>
  );

  const welcome = (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold leading-tight">{L("Sannu da aiki, manomi!", "Welcome, farmer!")}</h2>
        <p className="text-muted mt-1">{L("Tambaye ni game da shuka, kwari ko kasuwa.", "Ask me about planting, pests or selling.")}</p>
      </div>

      <section className="rounded-2xl bg-leaf-dark text-white p-4">
        <h3 className="font-extrabold">{L(`A watan ${monthName}`, `On the farm in ${monthName}`)}</h3>
        <ul className="mt-2 divide-y divide-white/15">
          {cropData.map(c => (
            <li key={c.id}>
              <button onClick={() => { setCrop(c); setSideTab("calendar"); if (window.innerWidth < 1024) setTab("calendar"); }}
                className="w-full flex items-center gap-3 py-2.5 text-left cursor-pointer">
                <span className="w-24 font-semibold">{shortName(c, language)}</span>
                <span className="flex-1 flex flex-wrap gap-1.5">
                  {jobsIn(c, month).length
                    ? jobsIn(c, month).map(j => <span key={j} className="rounded-md bg-gold text-ink px-2 py-0.5 text-xs font-bold">{jobs[j][language]}</span>)
                    : <span className="text-sm text-white/70">{L("Hutu", "Rest")}</span>}
                </span>
                <ChevronRight className="w-4 h-4 text-white/60" />
              </button>
            </li>
          ))}
        </ul>
      </section>

      <div className="space-y-2">
        {suggestions.map(({ icon: Icon, text }) => (
          <button key={text} onClick={() => send(text)}
            className="w-full flex items-center gap-3 text-left rounded-xl bg-white border border-line hover:border-leaf p-3 text-sm font-medium cursor-pointer">
            <Icon className="w-5 h-5 shrink-0 text-leaf" />{text}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="h-dvh flex flex-col bg-field text-ink font-sans">
      <header className="shrink-0 bg-leaf-dark text-white">
        <div className="max-w-6xl mx-auto h-16 px-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-gold text-ink grid place-items-center shrink-0"><Sprout className="w-6 h-6" /></span>
            <div className="min-w-0">
              <h1 className="text-lg font-extrabold leading-tight">Amfani Noma</h1>
              <p className="text-xs text-white/75 truncate">{L("Manoman Kafin Hausa", "Kafin Hausa farmers")}</p>
            </div>
          </div>
          <div className="flex rounded-full bg-white/15 p-1 text-sm font-semibold shrink-0">
            {(["ha", "en"] as Lang[]).map(code => (
              <button key={code} onClick={() => setLanguage(code)} aria-pressed={language === code}
                className={`h-8 px-3 rounded-full cursor-pointer ${language === code ? "bg-white text-ink" : ""}`}>
                {code === "ha" ? "Hausa" : "English"}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="flex-1 min-h-0 w-full max-w-6xl mx-auto flex">
        <div className={`flex-1 min-w-0 flex-col ${tab === "chat" ? "flex" : "hidden lg:flex"}`}>
          <div ref={logRef} role="log" aria-live="polite" className="flex-1 overflow-y-auto px-4 py-5">
            <div className="max-w-xl mx-auto space-y-3">
              {!messages.length && welcome}
              {messages.map(m => (
                <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[85%] rounded-2xl px-4 py-3 leading-relaxed ${m.role === "user" ? "bg-leaf text-white rounded-br-sm" : "bg-white border border-line rounded-bl-sm"}`}>
                    <p className="whitespace-pre-wrap break-words">{m.content}</p>
                    <p className={`text-[11px] mt-1 text-right ${m.role === "user" ? "text-white/75" : "text-muted"}`}>{m.timestamp}</p>
                  </div>
                </div>
              ))}
              {isLoading && <p className="text-sm text-muted">{L("Amfani Noma yana nazari...", "Amfani Noma is thinking...")}</p>}
              {failed && (
                <div className="rounded-xl border border-earth bg-white p-3 text-sm">
                  <p>{L("Ba a samu amsa ba. Duba intanet, sannan ka sake gwadawa.", "No answer arrived. Check your data connection and try again.")}</p>
                  <button onClick={() => ask(messages)} className="mt-2 h-9 px-4 rounded-full bg-earth text-white font-semibold cursor-pointer">{L("Sake gwadawa", "Try again")}</button>
                </div>
              )}
            </div>
          </div>

          <div className="shrink-0 px-3 pb-3 pt-1">
            <div className="max-w-xl mx-auto">
              {speechError && <p role="alert" className="mb-2 text-sm text-earth">{speechError}</p>}
              <form onSubmit={e => { e.preventDefault(); send(inputText); }}
                className={`flex items-center gap-1 rounded-full bg-white border-2 p-1.5 focus-within:border-leaf ${isListening ? "border-earth" : "border-line"}`}>
                {messages.length > 0 && (
                  <button type="button" onClick={reset} disabled={isLoading} aria-label={L("Sake farawa", "Start again")} title={L("Sake farawa", "Start again")}
                    className="w-10 h-10 shrink-0 grid place-items-center rounded-full text-muted disabled:opacity-40 cursor-pointer"><RefreshCw className="w-5 h-5" /></button>
                )}
                <input value={inputText} onChange={e => setInputText(e.target.value)} maxLength={1000} aria-label={L("Tambayarka", "Your question")}
                  placeholder={isListening ? L("Ina saurare...", "Listening...") : L("Rubuta tambayarka...", "Type your question...")}
                  className="flex-1 min-w-0 h-10 px-3 bg-transparent text-base outline-none" />
                {speechSupported && (
                  <button type="button" onClick={toggleListening} aria-label={L("Yi magana", "Speak")} aria-pressed={isListening}
                    className={`w-10 h-10 shrink-0 grid place-items-center rounded-full cursor-pointer ${isListening ? "bg-earth text-white" : "text-leaf"}`}>
                    {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                  </button>
                )}
                <button type="submit" disabled={!inputText.trim() || isLoading} aria-label={L("Aika", "Send")}
                  className="w-10 h-10 shrink-0 grid place-items-center rounded-full bg-leaf text-white disabled:bg-line disabled:text-muted cursor-pointer"><Send className="w-5 h-5" /></button>
              </form>
            </div>
          </div>
        </div>

        <aside className={`w-full lg:w-[400px] shrink-0 flex-col min-h-0 lg:border-l border-line ${tab === "chat" ? "hidden lg:flex" : "flex"}`}>
          <div className="hidden lg:flex gap-1 mx-4 mt-4 rounded-full bg-line p-1">
            {(["calendar", "market"] as const).map(id => (
              <button key={id} onClick={() => { setSideTab(id); setTab("chat"); }} aria-pressed={panel === id}
                className={`flex-1 h-9 rounded-full text-sm font-semibold cursor-pointer ${panel === id ? "bg-white" : "text-muted"}`}>
                {tabs.find(x => x.id === id)!.label}
              </button>
            ))}
          </div>
          <h2 className="px-4 pt-4 text-xl font-extrabold lg:sr-only">
            {panel === "calendar" ? L("Kalandar Noma", "Farming calendar") : L("Lokacin kasuwa", "When to sell")}
          </h2>
          {cropPicker}
          <div key={`${panel}-${crop.id}`} className="flex-1 overflow-y-auto">{panel === "calendar" ? calendarView : marketView}</div>
        </aside>
      </main>

      <nav className="lg:hidden shrink-0 grid grid-cols-3 bg-white border-t border-line pb-[env(safe-area-inset-bottom)]">
        {tabs.map(({ id, icon: Icon, label }) => (
          <button key={id} onClick={() => { setTab(id); if (id !== "chat") setSideTab(id); }} aria-current={tab === id ? "page" : undefined}
            className={`h-16 flex flex-col items-center justify-center gap-1 text-xs font-semibold cursor-pointer ${tab === id ? "text-leaf" : "text-muted"}`}>
            <span className={`h-7 w-14 rounded-full grid place-items-center ${tab === id ? "bg-leaf/15" : ""}`}><Icon className="w-5 h-5" /></span>
            {label}
          </button>
        ))}
      </nav>
    </div>
  );
}
