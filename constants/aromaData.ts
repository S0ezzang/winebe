export interface AromaGroupDef {
  id: string;
  name: string;
  emoji: string;
  tags: string[];
}

export const AROMA_GROUPS: AromaGroupDef[] = [
  {
    id: "FRUIT",
    name: "과일 (Fruit)",
    emoji: "🍇",
    tags: [
      "레몬", "자몽", "사과", "배", "복숭아", "살구",
      "자두", "블랙베리", "체리", "딸기", "블루베리", "무화과",
    ],
  },
  {
    id: "FLORAL",
    name: "꽃 (Floral)",
    emoji: "🌸",
    tags: ["아카시아", "장미", "라일락", "바이올렛", "오렌지꽃", "재스민"],
  },
  {
    id: "OAK",
    name: "오크/숙성 (Oak)",
    emoji: "🪵",
    tags: [
      "바닐라", "토스트", "스모크", "시더", "코코넛",
      "다크초콜릿", "커피", "가죽",
    ],
  },
  {
    id: "HERBAL",
    name: "허브/식물 (Herbal)",
    emoji: "🌿",
    tags: ["민트", "허브", "타임", "유칼립투스", "고수", "풀", "피망"],
  },
  {
    id: "OTHER",
    name: "기타 (Other)",
    emoji: "✨",
    tags: ["미네랄", "흙", "버섯", "연기", "타르", "후추", "정향"],
  },
];

export const FLAVOR_OPTIONS = [
  "시트러스", "베리", "스파이스", "초콜릿", "견과류", "열대과일",
];

export const FINISH_CHARACTERS = [
  "깔끔함", "스파이시", "과일향", "오크", "미네랄",
];

export const FOOD_PAIRING_OPTIONS = [
  "스테이크", "파스타", "치즈", "해산물", "디저트",
  "닭고기", "버섯요리", "초밥", "샐러드", "피자",
];
