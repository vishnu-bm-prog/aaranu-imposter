/**
 * AARANU IMPOSTER? - Word Bank & Categories
 * Updated categories and words matching user specifications.
 */

(function () {
  'use strict';

  const DEFAULT_CATEGORIES = [
    {
      id: "double-meaning-sus",
      name: "Double Meaning / Sus Words",
      malayalamName: "ഡബിൾ മീനിങ് / Sus",
      icon: "🌶️",
      description: "Kambi, double meaning & suspicious items!",
      words: [
        "kambi",
        "Pidikkuka",
        "Cucumber",
        "Vedi",
        "Kayattam",
        "Erakkam",
        "Hole",
        "Baloon",
        "Palarivattom palam",
        "Protection",
        "Aadhyarathri",
        "Banana",
        "Thundu",
        "Scene",
        "Charakku",
        "വാഴപ്പഴം",
        "Oli Camera",
        "Mazhavillu",
        "Guna Cave",
        "Thalluka",
        "കളി",
        "Mayonnaise",
        "Mia khalifa",
        "Jony chettai 👏",
        "മണി"
      ]
    },
    {
      id: "relationship-love-failure",
      name: "Relationship & Love Failure 😭",
      malayalamName: "തേപ്പ് & പ്രണയം 😭",
      icon: "💔",
      description: "Ex, crush, friendzone, theppu & heartbreak scenes!",
      words: [
        "Ex",
        "Crush",
        "One side love",
        "Friend-zone",
        "Read flag",
        "Breakup",
        "Instagram user",
        "Love letter",
        "Pacha story",
        "Rejection",
        "Propose",
        "Sigma"
      ]
    },
    {
      id: "collage",
      name: "Collage 🎓",
      malayalamName: "കോളേജ് ലൈഫ് 🎓",
      icon: "🎓",
      description: "Attendance, supply, copy adi & campus vibes!",
      words: [
        "Attendance",
        "supply",
        "Assignment",
        "Internal",
        "Project",
        "Class teacher",
        "Canteen",
        "Wending machine",
        "Chemistry lab",
        "Sem exam",
        "Copy adi",
        "Uniform",
        "Freshers day 🥱"
      ]
    },
    {
      id: "kitchen",
      name: "Kitchen",
      malayalamName: "അടുക്കള 🍳",
      icon: "🍳",
      description: "Pressure cooker, mixie & kitchen essentials!",
      words: [
        "Pressure coocker",
        "Mixie",
        "Gas kutty",
        "കത്തി🔪",
        "തേങ്ങ🥥",
        "Fridge",
        "പഞ്ചസാര",
        "തീപ്പെട്ടി",
        "Mayonnaise",
        "Oven"
      ]
    },
    {
      id: "malayalam-actors",
      name: "MALAYALAM ACTORS",
      malayalamName: "മലയാള താരങ്ങൾ 🎬",
      icon: "🎬",
      description: "Lalettan, Mammotty, Priya Varrier & stars!",
      words: [
        "Mohanlal",
        "honey rose",
        "Priya p verrier",
        "Mammotty",
        "Sharaf u deen",
        "Naslen"
      ]
    },
    {
      id: "random-home-things",
      name: "RANDOM HOME THINGS 🏠",
      malayalamName: "വീട്ടുസാധനങ്ങൾ 🏠",
      icon: "🏠",
      description: "Pillow, bedsheet, fan, chool & home items!",
      words: [
        "Pillow",
        "Bedsheet",
        "Chool",
        "Fan",
        "Kuda",
        "ചീപ്പ്",
        "Mirror (കണ്ണാടി)",
        "Charger"
      ]
    }
  ];

  // Funny discussion prompts to break the silence during the discussion phase
  const FUNNY_DISCUSSION_PROMPTS = [
    "Chodhikku: 'Ithu veettil undaakkaarundo?'",
    "Ask: 'Ithu nalla choodode kazhikkuo atho th തണുത്ത് kazhikkuo?'",
    "Chodhikku: 'Ithu ninakku etra thavana kayyil kittiyittundu?'",
    "Ask someone: 'Nee ithu daily use cheyyarundo atho special occasionil mathramo?'",
    "Chodhikku: 'Ithu pocketil kollumo atho bag venamo?'",
    "Point at someone: 'Ninte kannil oru kallalakshanam kanunnundallo!'",
    "Ask: 'Ithu vangan etra cash aavum?'",
    "Ask: 'Ithine patti oru one-word clue parayu!'",
    "Chodhikku: 'Ithu aalkkarude munnil vechu parayan nannakkumo?'"
  ];

  // Funny reveal messages & dialogues tailored for when the imposter is caught
  const FUNNY_REVEAL_MESSAGES = [
    "{name}, നിന്റെ അഭിനയം കൊള്ളാം! ലാലേട്ടൻ പോലും തോറ്റുപോകും! അവാർഡ് ഇങ്ങു തന്നേക്ക്! 🏆",
    "പവനായി ശവമായി! {name}ന്റെ വലിയ പ്ലാനിങ് ആയിരുന്നു... സീൻ മൊത്തം കോൺട്രാ ആയി! 💀",
    "ചതിച്ചതാ ചതിച്ചതാ! {name} നമ്മളെ പച്ചവെള്ളത്തിൽ മുക്കി കൊല്ലുകയായിരുന്നു! 😂",
    "ആഹാ അന്തസ്സ്! ഒരക്ഷരം അറിയാതെ ഇത്രയും നേരം തള്ളിയ {name}ന് ഒരു കുതിരപ്പവൻ തരാം! 🐎",
    "ദാസാ... ഏതാ ഈ അലവലാതി? {name}ന് പച്ചക്കള്ളം പറയാൻ നല്ല തൊലിക്കട്ടി ഉണ്ടല്ലോടാ! 🚨",
    "ഇത്രയും നേരം തലയാട്ടി ഇരുന്ന ഇവനെയാണോ നമ്മൾ വിശ്വസിച്ചത്! വഞ്ചകാ... ചതിയൻ {name}! 🗡️",
    "അയ്യോടാ... {name}ന്റെ ഒരു കോൺഫിഡൻസ് കണ്ടപ്പോൾ തോന്നി ഇവനാണ് ഇവിടുത്തെ കിങ് എന്ന്! പണി പാളി മോനെ! 💀",
    "{name}ന്റെ ആ കള്ളച്ചിരി കണ്ടപ്പോഴേ ചെറിയൊരു സംശയം തോന്നിയിരുന്നു! Caught red-handed! 😂",
    "സത്യം തുറന്നു പറ {name}... ഇത്രയും നേരം ഉള്ളിൽ കിടന്ന് തീപ്പൊരി പാറുകയായിരുന്നില്ലേ! 🔥",
    "ഓസ്കാർ ജൂറി ഇപ്പോൾ തന്നെ കേരളത്തിലേക്ക് ഫ്ലൈറ്റ് കേറും! എന്തൊരു ആക്ടിങ് ആയിരുന്നു {name}! ✈️🎭",
    "{name}, പച്ചവെള്ളം ചവച്ചരച്ച് കുടിക്കുന്ന നിന്റെ ആ ഒരു നൈസ് കളി... അടിപൊളി, പക്ഷെ ഞങ്ങൾ പൊക്കി! 👏",
    "അയ്യേ നാണക്കേട്! ഇത്രയും വലിയ തള്ളൽ തള്ളിയിട്ട് അവസാനം സ്വന്തം കുഴിയിൽ വീണല്ലോ {name}! 💀",
    "{name}നെ വിശ്വസിച്ച ഞങ്ങളെ പറഞ്ഞാൽ മതിയല്ലോ! ഫുൾ 420 പരിപാടി ആയിരുന്നല്ലേ! 🕵️",
    "പോലീസുകാരെ... ഈ {name}നെ അറസ്റ്റ് ചെയ്യ്! നാട്ടുകാരെ പറ്റിക്കാൻ നോക്കുന്നോടാ കള്ളാ! 🚔",
    "Confidence is good, but over-confidence is {name}! എങ്ങനെയുണ്ട് ഞങ്ങളുടെ ഡിറ്റക്റ്റീവ് ബുദ്ധി? 🧠",
    "{name}ന്റെ ബിപി ഇപ്പോൾ 120/80ൽ നിന്ന് 280 ആയി കാണും! റിലാക്സ് മോനെ, അടുത്ത റൗണ്ടിൽ നോക്കാം! 🩺",
    "ഇവൻ വേറെ ലെവൽ ചതിയൻ! ഒരു ക്ലൂ ചോദിച്ചപ്പോൾ ആകാശത്തോട്ട് നോക്കി നിൽക്കുന്നത് കണ്ടില്ലേ! 😂",
    "ഒരു സംശയം... {name} ചെറുപ്പത്തിലേ ഇങ്ങനെ കള്ളത്തരം കാണിക്കാറുണ്ടോ അതോ ഈ അടുത്ത കാലത്ത് തുടങ്ങിയതാണോ? 🤔",
    "സീൻ കോൺട്രാ... പണി പാളി... ആക്ടിങ് പാളി! {name}നെക്കൊണ്ട് ഞാൻ തോറ്റു! 🤦‍♂️",
    "മാപ്പ്... അടിയന് മാപ്പ് തരണേ തമ്പുരാനേ എന്ന് {name} മനസ്സിൽ വിളിച്ചു പറയുന്നുണ്ടാവും! 🙏😂"
  ];

  window.DEFAULT_CATEGORIES = DEFAULT_CATEGORIES;
  window.FUNNY_DISCUSSION_PROMPTS = FUNNY_DISCUSSION_PROMPTS;
  window.FUNNY_REVEAL_MESSAGES = FUNNY_REVEAL_MESSAGES;
})();
