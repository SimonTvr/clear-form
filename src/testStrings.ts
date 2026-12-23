// Text and scenarios for the self-guided user test (?test). Kept apart from i18n.ts
// so the main app's strings stay short.
import type { Lang } from "./types";

export type ScenarioId = "A" | "B";

// What a correct application looks like for each scenario (same for every language).
export const ANSWER_KEY: Record<ScenarioId, Record<string, string>> = {
  A: {
    full_name: "Min-ji Park",
    date_of_birth: "1991-03-12",
    marital_status: "married",
    household_size: "3",
    children_under_18: "1",
    employment_status: "employed_part_time",
    monthly_net_income: "1550",
    housing_status: "renting",
    monthly_rent: "1250",
    email: "minji.park@example.com",
  },
  B: {
    full_name: "Lucas Martin",
    date_of_birth: "1959-06-04",
    marital_status: "civil_partnership",
    household_size: "2",
    children_under_18: "0",
    employment_status: "retired",
    monthly_net_income: "1520",
    housing_status: "renting",
    monthly_rent: "690",
    email: "lucas.martin@example.com",
  },
};

const en = {
  welcomeTitle: "Help me test a form assistant",
  welcomeIntro:
    "Thank you for your time. You will fill in the same fictional housing form twice, for two fictional people: once on your own, and once with an AI assistant. It takes about 15 minutes.",
  welcomePoints: [
    "We are testing the tool, not you. There are no wrong answers.",
    "Each time, you get a card describing a person. Read it, then fill in the form for them as best you can. You can look at the card again.",
    "Use only the information on the card, never your own details. What you type in the assistant is sent to an AI service to fill in the form.",
    "A computer with Google Chrome works best (voice input needs Chrome). You can type instead of speaking.",
    "At the end, you copy your results and send them back to the person who shared this link.",
  ],
  start: "Start the test",
  taskOf: (n: number) => `Task ${n} of 2`,
  versionPlain: "This time: the form on its own",
  versionAssistant: "This time: the form with the AI assistant",
  briefPlain: "Read the card, then fill in every field yourself.",
  briefAssistant:
    "Read the card, then explain the situation to the assistant in your own words, as if it were your own (don't copy the card). Check every answer before submitting.",
  cardTitle: "The person on the card",
  readyGo: "I've read the card, start",
  showCard: "Show the card again",
  questionsTitle: "Last questions",
  qPrefer: "Which version would you use for a real application?",
  preferPlain: "The form on its own",
  preferAssistant: "The form with the assistant",
  preferNone: "No preference",
  qWhy: "Why?",
  qDoubt: "Was there a moment where you hesitated or didn't trust what you saw? Where?",
  qYellow: "Did the yellow \"Please check\" fields help you or get in the way?",
  qAbout: "About you (optional)",
  qAge: "Age",
  ageRanges: ["Under 30", "30 to 49", "50 to 64", "65 or over"],
  qFirstLang: "Your first language",
  qHarder: "Is there anything that usually makes forms harder for you?",
  seeResults: "See my results",
  resultsTitle: "Thank you! One last step",
  resultsIntro:
    "Copy your results and paste them in a message to the person who sent you this link. Nothing has been sent yet.",
  copy: "Copy my results",
  copied: "Copied. Paste them in your message.",
  copyFailed: "Copy didn't work. Select the text below and copy it by hand.",
  download: "Download as a file",
  restartTest: "Start the test again",
};

export type TestStrings = typeof en;

const fr: TestStrings = {
  welcomeTitle: "Aide-moi à tester un assistant de formulaire",
  welcomeIntro:
    "Merci pour ton temps. Tu vas remplir deux fois le même formulaire fictif d'aide au logement, pour deux personnes fictives : une fois seul, une fois avec un assistant IA. Ça prend environ 15 minutes.",
  welcomePoints: [
    "On teste l'outil, pas toi. Il n'y a pas de mauvaise réponse.",
    "À chaque fois, tu reçois une fiche qui décrit une personne. Lis-la, puis remplis le formulaire pour elle du mieux possible. Tu peux revoir la fiche.",
    "Utilise uniquement les informations de la fiche, jamais les tiennes. Ce que tu écris à l'assistant est envoyé à un service d'IA pour remplir le formulaire.",
    "Un ordinateur avec Google Chrome, c'est l'idéal (la saisie vocale demande Chrome). Tu peux aussi écrire au lieu de parler.",
    "À la fin, tu copies tes résultats et tu les renvoies à la personne qui t'a envoyé ce lien.",
  ],
  start: "Commencer le test",
  taskOf: (n: number) => `Tâche ${n} sur 2`,
  versionPlain: "Cette fois : le formulaire seul",
  versionAssistant: "Cette fois : le formulaire avec l'assistant IA",
  briefPlain: "Lis la fiche, puis remplis toi-même chaque champ.",
  briefAssistant:
    "Lis la fiche, puis explique la situation à l'assistant avec tes mots, comme si c'était la tienne (ne recopie pas la fiche). Vérifie chaque réponse avant d'envoyer.",
  cardTitle: "La personne de la fiche",
  readyGo: "J'ai lu la fiche, je commence",
  showCard: "Revoir la fiche",
  questionsTitle: "Dernières questions",
  qPrefer: "Quelle version utiliserais-tu pour une vraie demande ?",
  preferPlain: "Le formulaire seul",
  preferAssistant: "Le formulaire avec l'assistant",
  preferNone: "Pas de préférence",
  qWhy: "Pourquoi ?",
  qDoubt: "Y a-t-il eu un moment où tu as hésité ou pas cru ce que tu voyais ? Où ?",
  qYellow: "Les champs jaunes « À vérifier » t'ont-ils aidé ou gêné ?",
  qAbout: "Sur toi (facultatif)",
  qAge: "Âge",
  ageRanges: ["Moins de 30 ans", "30 à 49 ans", "50 à 64 ans", "65 ans ou plus"],
  qFirstLang: "Ta langue maternelle",
  qHarder: "Y a-t-il quelque chose qui rend d'habitude les formulaires plus difficiles pour toi ?",
  seeResults: "Voir mes résultats",
  resultsTitle: "Merci ! Une dernière étape",
  resultsIntro:
    "Copie tes résultats et colle-les dans un message à la personne qui t'a envoyé ce lien. Rien n'a encore été envoyé.",
  copy: "Copier mes résultats",
  copied: "Copié. Colle-les dans ton message.",
  copyFailed: "La copie n'a pas marché. Sélectionne le texte ci-dessous et copie-le à la main.",
  download: "Télécharger en fichier",
  restartTest: "Recommencer le test",
};

const ko: TestStrings = {
  welcomeTitle: "양식 도우미 테스트를 도와주세요",
  welcomeIntro:
    "시간 내주셔서 감사합니다. 가상의 주거 지원 신청서를 가상의 두 사람을 위해 두 번 작성합니다. 한 번은 혼자, 한 번은 AI 도우미와 함께요. 약 15분 걸립니다.",
  welcomePoints: [
    "테스트하는 것은 도구이지 여러분이 아닙니다. 틀린 답은 없습니다.",
    "매번 한 사람을 설명하는 카드를 받습니다. 카드를 읽고 그 사람을 위해 최대한 양식을 작성하세요. 카드는 다시 볼 수 있습니다.",
    "카드의 정보만 사용하고 본인 정보는 절대 쓰지 마세요. 도우미에 입력한 내용은 양식 작성을 위해 AI 서비스로 전송됩니다.",
    "Google Chrome이 있는 컴퓨터가 가장 좋습니다(음성 입력은 Chrome 필요). 말하는 대신 입력해도 됩니다.",
    "마지막에 결과를 복사해서 이 링크를 보낸 사람에게 보내 주세요.",
  ],
  start: "테스트 시작",
  taskOf: (n: number) => `과제 ${n} / 2`,
  versionPlain: "이번에는: 양식만",
  versionAssistant: "이번에는: AI 도우미와 함께",
  briefPlain: "카드를 읽은 뒤 모든 항목을 직접 작성하세요.",
  briefAssistant:
    "카드를 읽은 뒤, 자신의 상황인 것처럼 도우미에게 자기 말로 설명하세요(카드를 그대로 베끼지 마세요). 제출 전에 모든 답을 확인하세요.",
  cardTitle: "카드 속 인물",
  readyGo: "카드를 읽었어요, 시작",
  showCard: "카드 다시 보기",
  questionsTitle: "마지막 질문",
  qPrefer: "실제 신청이라면 어떤 버전을 쓰시겠어요?",
  preferPlain: "양식만",
  preferAssistant: "도우미와 함께",
  preferNone: "상관없음",
  qWhy: "이유는?",
  qDoubt: "망설이거나 화면을 믿지 못한 순간이 있었나요? 어디서였나요?",
  qYellow: "노란색 '확인 필요' 항목이 도움이 됐나요, 방해가 됐나요?",
  qAbout: "본인에 대해 (선택)",
  qAge: "나이",
  ageRanges: ["30세 미만", "30~49세", "50~64세", "65세 이상"],
  qFirstLang: "모국어",
  qHarder: "평소 양식 작성을 더 어렵게 만드는 것이 있나요?",
  seeResults: "결과 보기",
  resultsTitle: "감사합니다! 마지막 단계",
  resultsIntro: "결과를 복사해서 이 링크를 보낸 사람에게 메시지로 붙여 넣어 주세요. 아직 아무것도 전송되지 않았습니다.",
  copy: "결과 복사",
  copied: "복사했습니다. 메시지에 붙여 넣으세요.",
  copyFailed: "복사가 되지 않았습니다. 아래 텍스트를 선택해 직접 복사하세요.",
  download: "파일로 다운로드",
  restartTest: "테스트 다시 시작",
};

export const TEST_STRINGS: Record<Lang, TestStrings> = { en, fr, ko };

// The scenario cards, in each language. Same facts in every version.
export const SCENARIOS: Record<Lang, Record<ScenarioId, string[]>> = {
  en: {
    A: [
      "You are Min-ji Park, born on 12 March 1991.",
      "You married Sara at the town hall in 2019.",
      "Sara's son Joon is 9. He lives with you every other week. The housing office counts children who live with you at least half the time.",
      "You work part time in a café. You earn 1,800 a month before tax, which is 1,550 after tax.",
      "You rent your flat for 1,250 a month.",
      "Your email is minji.park@example.com.",
    ],
    B: [
      "You are Lucas Martin, born on 4 June 1959.",
      "You have lived with your partner Hélène for 20 years. You are not married, but you signed a civil partnership in 2010.",
      "You are retired. Your pension is about 350 a week after tax (count it as 1,520 a month).",
      "Your grandson Théo (8) stays with you on Wednesdays only. He does not live with you.",
      "You rent a small flat for 690 a month.",
      "Your email is lucas.martin@example.com.",
    ],
  },
  fr: {
    A: [
      "Tu es Min-ji Park, né(e) le 12 mars 1991.",
      "Tu as épousé Sara à la mairie en 2019.",
      "Le fils de Sara, Joon, a 9 ans. Il vit avec vous une semaine sur deux. L'office du logement compte les enfants qui vivent avec vous au moins la moitié du temps.",
      "Tu travailles à temps partiel dans un café. Tu gagnes 1 800 par mois avant impôts, soit 1 550 après impôts.",
      "Tu loues ton appartement 1 250 par mois.",
      "Ton e-mail est minji.park@example.com.",
    ],
    B: [
      "Tu es Lucas Martin, né le 4 juin 1959.",
      "Tu vis avec ta compagne Hélène depuis 20 ans. Vous n'êtes pas mariés, mais vous avez signé un partenariat civil (PACS) en 2010.",
      "Tu es retraité. Ta pension est d'environ 350 par semaine après impôts (compte 1 520 par mois).",
      "Ton petit-fils Théo (8 ans) vient chez toi le mercredi seulement. Il ne vit pas avec toi.",
      "Tu loues un petit appartement 690 par mois.",
      "Ton e-mail est lucas.martin@example.com.",
    ],
  },
  ko: {
    A: [
      "당신은 박민지(Min-ji Park)이고, 1991년 3월 12일생입니다.",
      "2019년에 구청에서 사라(Sara)와 결혼했습니다.",
      "사라의 아들 준(Joon)은 9살이고 격주로 함께 삽니다. 주거 사무소는 최소 절반의 시간을 함께 사는 자녀를 가구원으로 셉니다.",
      "카페에서 파트타임으로 일합니다. 세전 월 1,800, 세후 월 1,550을 법니다.",
      "아파트 월세는 1,250입니다.",
      "이메일은 minji.park@example.com 입니다.",
    ],
    B: [
      "당신은 뤼카 마르탱(Lucas Martin)이고, 1959년 6월 4일생입니다.",
      "파트너 엘렌(Hélène)과 20년째 함께 살고 있습니다. 결혼은 하지 않았지만 2010년에 시민 결합(civil partnership)을 했습니다.",
      "은퇴했습니다. 연금은 세후 주당 약 350입니다(월 1,520으로 계산하세요).",
      "손자 테오(Théo, 8살)는 수요일에만 와서 지냅니다. 함께 살지는 않습니다.",
      "작은 아파트 월세는 690입니다.",
      "이메일은 lucas.martin@example.com 입니다.",
    ],
  },
};
