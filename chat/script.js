/* ===== 구름이와 이야기하기: 대사 파일 =====
   글을 고칠 때는 큰따옴표 " " 안의 글자만 바꿔 주세요. 따옴표, 쉼표, 괄호, 대괄호는 지우지 마세요.

   대사를 쓸 때 지키는 약속 (20261224e)
     1) 한 화면에 묻는 것은 하나. 연습도 한 번에 하나만 하고, 더 하고 싶은 사람만 더 합니다.
     2) "~해 보세요"로 시키지 않고, 고를 수 있게 묻거나 "~해도 돼요 / ~할 수 있어요"로 말합니다.
     3) 물건·날씨·자리 같은 비유 대신 잠, 밥, 일, 소리처럼 눈앞에 그려지는 말을 씁니다.
     4) 마음을 짐작해 단정하지 않습니다("많이 힘드셨겠어요" 대신 "~할 때가 있어요"). 나아질 거라고 약속하지도 않습니다.
     5) 어느 화면에서든 그만둘 수 있고, 사람에게 이어지는 길이 가까이 있게 합니다.
     6) 고를 것을 늘리기보다 묶습니다. 고를 것이 여럿이면, 고른 것마다 다음 화면의 말과 고를 것이 서로 달라야 합니다.
        몸과 마음에 관한 정보는 공공기관 안내에 있는 것만 씁니다(출처는 그 장면 위에 적어 둡니다).
     ※ safety · safe_yes · safe_hard · help_heavy 의 문장은 센터 검수 전까지 고치지 않기로 한 문장입니다.

   화면(장면) 하나의 모양
     이름: {
       bg: 배경색 (home 복숭아 · calm 연두 · blue 하늘 · warm 노랑 · end 연한 크림)
       step: 위쪽 진행 표시 위치 (0~5)
       lines: 구름이가 한 문장씩 하는 말
       choices: 고를 수 있는 답
         { t: 버튼 글자, go: 다음 장면 이름, pre: [다음 장면 앞에 먼저 하는 말(이어 주는 말)] }
         { t: 버튼 글자, href: 이동할 주소 }  ← 다른 화면으로 가는 버튼
         offer: ["breath", "ground"] ← 이 답을 고른 사람에게 want 장면에서 권할 쉼(장면 이름). 앞에서부터, 아직 하지 않은 것 두 가지만 보입니다
         pick: true                  ← 앞에서 권한 쉼(offer)일 때만 보이는 답
         ifSeen: ["장면 이름"]        ← 이 대화에서 그 장면을 지나온 경우에만 보이는 답
         unlessSeen: ["장면 이름"]    ← 그 장면을 지나오지 않은 경우에만 보이는 답
         preApply: ["…"]             ← 센터로 문자 신청을 보낼 수 있을 때만 덧붙이는 말
         preDraft: ["…"]             ← 센터 문자 번호가 비어 있어 글 만들기까지만 될 때 덧붙이는 말
         first: ["suicide-109"]      ← 다음 장면의 연락처 명단에서 119 다음에 먼저 나올 곳(이 답에 맞는 곳). "apply"는 센터로 문자를 보낼 수 있을 때만 센터를 그 자리에 둠
         text: true                  ← 그때 문자 버튼을 전화 버튼보다 먼저 보여 줌
         now: true / ret: "장면"      ← 소리를 묻지 않고 바로 시작 / 연습이 끝나면 이 장면으로 돌아옴
     }
   type: "help"     → 연락처를 애니메이션 없이 바로 보여 주는 장면 (order: 번호 순서, e119: false 면 119 줄 숨김)
                       fold: true 면 명단 한 줄로 접어 둠 / open: true 면 처음부터 펼쳐 둠 / say: 펼쳤을 때 맨 위에 나올 한 줄
                       pair: true 면 마지막 두 답을 한 줄에 나란히 / apply: false 면 센터 줄에 문자 신청 버튼을 넣지 않음
   mini: "제목"      → 답 위에 작은 연락처 줄을 함께 보여 줌
   type: "practice" → 쉼 장면. intro를 먼저 말하고 '소리와 함께 / 소리 없이'를 고르면 시작합니다.
                       next: 끝까지 했을 때 갈 장면, quit: "그만할게요"를 눌렀을 때 갈 장면
                       name: 통계에 보이는 이름 (예: "구름이 · 연습 완료 · 몸 가라앉히기")
                       (kind 없음) steps의 문장이 하나씩 나오고, w초만큼 원이 차오른 뒤 다음으로 넘어갑니다.
                       kind: "quiet"  아무것도 시키지 않고 원만 천천히 차오릅니다.
                       kind: "breath" inS초 들이쉬고 outS초 내쉬기를 sec초 동안 합니다.
   track: "이름"     → 이 장면까지 온 방문을 통계에 "구름이 · 이름"으로 셉니다
   연락처 번호와 설명은 이 파일이 아니라 shared/config.js 에서 고칩니다. */
window.CHAT = {
  start: "start",
  steps: 5,
  offer: ["breath", "ground"], /* 앞에서 고른 마음이 없을 때 권하는 쉼 */
  nodes: {

    /* ---------- 1. 시작 ---------- */
    start: {
      bg: "home", step: 0,
      lines: [
        "안녕하세요, 저는 구름이예요.",
        "상담사는 아니에요. 같이 쉬거나, 이야기할 사람을 찾아 드려요.",
        "지금은 어떤 게 필요하세요?"
      ],
      note: "이름은 묻지 않아요. 고른 답은 저장하지 않고, 이용 횟수만 세어요.",
      choices: [
        { t: "잠깐 쉬고 싶어요", go: "want", pre: ["네, 잠깐 쉬어 가요."], offer: ["breath", "ground"] },
        { t: "마음이 무거워요", go: "mood" },
        { t: "도움받을 곳이 궁금해요", go: "people" },
        { t: "많이 힘들어서 걱정돼요", go: "safety" },
        { t: "그냥 둘러볼게요", go: "browse" }
      ]
    },

    /* 구름마음 검진 결과에서 넘어온 사람은 이 장면부터 시작합니다 (주소에 from=maeum-result…) */
    from_maeum: {
      bg: "home", step: 0,
      lines: [
        "검진하고 오셨군요. 저는 구름이예요.",
        "점수는 진단이 아니라, 요즘 마음이 어땠는지 보여 주는 숫자예요.",
        "상담사는 아니에요. 같이 쉬거나, 이야기할 사람을 찾아 드려요.",
        "지금은 어떤 게 필요하세요?"
      ],
      note: "이름은 묻지 않아요. 고른 답은 저장하지 않고, 이용 횟수만 세어요.",
      choices: [
        { t: "잠깐 쉬고 싶어요", go: "want", pre: ["네, 잠깐 쉬어 가요."], offer: ["breath", "ground"] },
        { t: "마음이 무거워요", go: "mood" },
        { t: "전화하기가 망설여져요", go: "hesitate" },
        { t: "많이 힘들어서 걱정돼요", go: "safety" }
      ]
    },

    browse: {
      bg: "home", step: 0,
      lines: [
        "편하게 둘러보셔도 돼요.",
        "마음이 바뀌면 언제든 여기서 다시 시작할 수 있어요."
      ],
      choices: [
        { t: "숨쉼 둘러보기", href: "../shim/?from=chat-browse" },
        { t: "다시 처음으로", go: "start" }
      ]
    },

    /* ---------- 1-1. 안전 확인 (문장은 센터 검수 전까지 그대로 둡니다) ---------- */
    safety: {
      bg: "warm", step: 1, fast: true,
      lines: [
        "많이 힘드셨겠어요.",
        "먼저 한 가지를 여쭤볼게요.",
        "지금 스스로를 해치거나 목숨을 끊을 생각이 있으신가요?"
      ],
      choices: [
        { t: "네", go: "safe_yes" },
        { t: "아니요", go: "mood", unlessSeen: ["mood"], pre: ["알려 주셔서 고마워요.", "그럼 지금 마음을 조금 가볍게 해 볼까요?"] },
        /* '희망이 없게 느껴져요'를 고르고 온 사람: 같은 질문을 두 번 하지 않고 사람에게 이어 줍니다 */
        { t: "아니요", go: "people", ifSeen: ["mood"], pre: ["알려 주셔서 고마워요.", "희망이 없게 느껴지는 날이 이어지면, 누군가와 이야기하는 게 도움이 될 수 있어요."] },
        { t: "답하기 어려워요", go: "safe_hard" }
      ]
    },

    /* 바로 사람과 이어져야 하는 두 화면에는, 근무 시간에 확인하는 문자 신청을 넣지 않습니다(apply: false) */
    safe_yes: {
      type: "help", bg: "warm", step: 1, apply: false,
      order: ["suicide-109", "emergency-119", "center", "crisis-1577"],
      lines: [
        "말씀해 주셔서 고마워요.",
        "지금은 사람과 바로 이어지는 것이 가장 중요해요.",
        "아래 번호로 지금 연락해 주세요."
      ],
      choices: [
        /* 끝나거나 멈추면 다시 이 연락처 화면으로 돌아옵니다 */
        { t: "연락하는 동안 잠깐 몸을 가라앉힐게요", go: "ground", now: true, ret: "safe_yes" }
      ]
    },

    safe_hard: {
      type: "help", bg: "warm", step: 1, apply: false,
      order: ["suicide-109", "emergency-119", "center", "crisis-1577"],
      lines: [
        "답하기 어려우셨군요.",
        "안전이 걱정되시면 아래 번호로 바로 연락할 수 있어요.",
        "준비되면 천천히 이어 가요."
      ],
      choices: [
        { t: "이어서 할게요", go: "mood", unlessSeen: ["mood"], pre: ["천천히 해 봐요."] },
        { t: "이어서 할게요", go: "want", ifSeen: ["mood"], pre: ["천천히 해 봐요."] }
      ]
    },

    /* ---------- 2. 요즘 모습 고르기 ----------
       비슷한 것끼리 묶어 다섯 가지만 둡니다. 고른 것마다 바로 다음 화면이 서로 다릅니다. */
    mood: {
      bg: "home", step: 1,
      lines: [
        "요즘 어떤 모습에 가장 가까우세요?",
        "딱 맞지 않아도 괜찮아요."
      ],
      choices: [
        { t: "자꾸 걱정되거나 화가 나요", go: "m_tense", offer: ["ground", "name_ask", "breath"] },
        { t: "기분이 가라앉고 기운이 없어요", go: "m_low", offer: ["small", "friend", "breath"] },
        { t: "잠을 잘 못 자요", go: "m_sleep", offer: ["breath", "ground"] },
        /* 희망이 없다고 답하면 안전 확인으로 이어집니다(이미 안전 확인을 지나온 사람에게는 보이지 않음) */
        { t: "희망이 없게 느껴져요", go: "safety", unlessSeen: ["safety"] },
        { t: "딱 집어 말하기 어려워요", go: "want", offer: ["ground", "breath"], pre: ["말로 잘 안 나오는 날도 있어요. 그대로 두셔도 돼요."] }
      ]
    },

    /* 2-1. 걱정 · 화 · 초조함: 몸부터 가라앉히기, 돈 걱정이면 129
       근거: 국가정신건강정보포털 범불안장애(초조함, 짜증, 근육 긴장이 함께 나타남) https://www.mentalhealth.go.kr/portal/disease/diseaseDetail.do?dissId=34
             NHS 화(근육 긴장, 주먹 쥐기) https://www.nhs.uk/mental-health/feelings-symptoms-behaviours/feelings-and-symptoms/anger/ */
    m_tense: {
      bg: "blue", step: 2,
      lines: [
        "걱정이나 화가 이어지면, 어깨나 손에 힘이 들어가 있을 때가 있어요.",
        "생각을 멈추기 어려우면, 몸부터 가라앉혀도 돼요."
      ],
      choices: [
        { t: "몸 가라앉히기 (1분)", go: "ground" },
        { t: "걱정에 이름 붙이기", go: "name_ask" },
        { t: "생활비나 병원비가 걱정이에요", go: "money" },
        { t: "사람과 이야기하고 싶어요", go: "people" },
        { t: "여기까지 할게요", go: "end" }
      ]
    },

    /* 2-2. 가라앉음 · 기운 없음: 작은 일 하나, 2주 기준
       근거: 국가정신건강정보포털 우울(2주 이상 이어지면 치료) https://www.mentalhealth.go.kr/portal/disease/diseaseDetail.do?dissId=38
             질병관리청 국가건강정보포털 우울감 https://health.kdca.go.kr/healthinfo/biz/health/gnrlzHealthInfo/gnrlzHealthInfo/gnrlzHealthInfoView.do?cntnts_sn=6788 */
    m_low: {
      bg: "home", step: 2,
      lines: [
        "그런 날이 이어지면, 씻고 밥 먹는 일도 큰일처럼 느껴질 때가 있어요.",
        "오늘은 하나만 챙겨도 괜찮아요.",
        "2주 넘게 이어지고 있다면, 상담을 받아 봐도 좋은 때예요."
      ],
      choices: [
        { t: "오늘 할 작은 일 하나 고르기", go: "small" },
        { t: "나에게 한마디 해 주기", go: "friend" },
        { t: "사람과 이야기하고 싶어요", go: "people" },
        { t: "여기까지 할게요", go: "end" }
      ]
    },

    /* 2-3. 잠: 오늘 밤에 해 볼 수 있는 것 한 가지
       근거: 국가정신건강정보포털 수면(20분 안에 잠이 오지 않으면 잠자리에서 나오기) https://www.mentalhealth.go.kr/portal/disease/diseaseDetail.do?dissId=32 */
    m_sleep: {
      bg: "calm", step: 2,
      lines: [
        "20분이 지나도 잠이 안 오면, 작은 불을 켜고 앉아 있다가 졸릴 때 다시 누워도 돼요.",
        "몇 주째 이어지고 있다면, 잠 이야기만으로도 상담을 받을 수 있어요."
      ],
      choices: [
        { t: "숨 고르기 (1분)", go: "breath" },
        { t: "아무것도 안 하고 1분 쉴래요", go: "quiet" },
        { t: "사람과 이야기하고 싶어요", go: "people" },
        { t: "여기까지 할게요", go: "end" }
      ]
    },

    /* 2-4. 돈 문제: 쉼보다 먼저 실제로 물어볼 곳을 알려 줍니다 */
    money: {
      type: "help", bg: "home", step: 2, e119: false, pair: true,
      order: ["welfare-129"],
      lines: [
        "돈 걱정은 밤에 혼자 있을 때 더 커지기도 해요.",
        "생활비나 병원비가 급하면, 받을 수 있는 지원이 있는지 물어볼 수 있어요."
      ],
      choices: [
        { t: "마음 이야기를 하고 싶어요", go: "people" },
        { t: "조금 쉬고 싶어요", go: "want" },
        { t: "여기까지 할게요", go: "end" }
      ]
    },

    /* ---------- 3. 지금 어떻게 하고 싶은지: 시키지 않고 고르게 합니다 ---------- */
    want: {
      bg: "home", step: 2,
      lines: ["지금은 어떻게 하는 게 좋으세요?"],
      choices: [
        { t: "아무것도 안 하고 1분 쉴래요", go: "quiet", unlessSeen: ["quiet"] },
        { t: "숨 고르기 (1분)", go: "breath", pick: true },
        { t: "몸 가라앉히기 (1분)", go: "ground", pick: true },
        { t: "걱정에 이름 붙이기", go: "name_ask", pick: true },
        { t: "나에게 한마디 해 주기", go: "friend", pick: true },
        { t: "오늘 할 작은 일 하나 고르기", go: "small", pick: true },
        { t: "사람과 이야기하고 싶어요", go: "people" },
        { t: "여기까지 할게요", go: "end" }
      ]
    },

    /* ---------- 4. 쉼: 한 번에 하나만 ---------- */
    quiet: {
      type: "practice", kind: "quiet", bg: "calm", step: 3, name: "아무것도 안 하고 1분", next: "after", quit: "rest",
      intro: ["좋아요. 1분 동안 아무것도 안 하셔도 돼요."],
      steps: [
        { t: "아무것도 안 하셔도 돼요.", w: 16 },
        { t: "딴생각이 나도 그대로 두면 돼요.", w: 18 },
        { t: "저도 여기 있을게요.", w: 18 }
      ]
    },

    breath: {
      type: "practice", kind: "breath", bg: "calm", step: 3, name: "숨 고르기", next: "after", quit: "rest",
      inS: 3, outS: 3, sec: 60,
      intro: [
        "3초 들이쉬고 3초 내쉬는 걸 1분 동안 같이 할게요.",
        "어지럽거나 숨이 가쁘면 바로 멈추고 평소처럼 쉬면 돼요."
      ]
    },

    ground: {
      type: "practice", bg: "calm", step: 3, name: "몸 가라앉히기", next: "after", quit: "rest",
      intro: [
        "발바닥, 보이는 것, 들리는 소리를 하나씩 짚어 볼게요.",
        "1분쯤 걸리고, 언제든 멈출 수 있어요."
      ],
      steps: [
        { t: "발바닥이 바닥에 닿아 있어요.\n살짝 눌러 보면 단단한 게 느껴져요.", w: 8 },
        { t: "보이는 것 하나만 골라 봐요.\n컵도 좋고 창문도 좋아요. 무슨 색인가요?", w: 9 },
        { t: "지금 어떤 소리가 들리나요?\n냉장고 소리, 차 지나가는 소리도 좋아요.", w: 9 },
        { t: "지금 어디에 계세요?\n고개를 천천히 돌려 한 바퀴 둘러봐도 좋아요.", w: 9 },
        { t: "딴생각이 나도 괜찮아요.\n다시 발바닥으로 돌아오면 돼요.", w: 7 }
      ]
    },

    /* 걱정에 이름 붙이기 */
    name_ask: {
      bg: "blue", step: 3,
      lines: ["머릿속에 제일 자주 떠오르는 건 어느 쪽인가요?"],
      choices: [
        { t: "앞으로 생길 일", go: "name_say", pre: ["그 생각이 또 떠오르면, 속으로 이렇게 말해 볼 수 있어요.", "“아, 내가 또 앞일을 걱정하고 있구나.”"] },
        { t: "이미 지나간 일", go: "name_say", pre: ["그 생각이 또 떠오르면, 속으로 이렇게 말해 볼 수 있어요.", "“아, 내가 또 지난 일을 떠올리고 있구나.”"] },
        { t: "나를 탓하는 생각", go: "name_say", pre: ["그 생각이 또 떠오르면, 속으로 이렇게 말해 볼 수 있어요.", "“아, 내가 또 나를 탓하고 있구나.”"] },
        { t: "잘 모르겠어요", go: "name_say", pre: ["그럴 땐 속으로 이렇게만 말해도 돼요.", "“아, 지금 머리가 복잡하구나.”"] }
      ]
    },

    name_say: {
      bg: "blue", step: 3,
      lines: [
        "생각을 없애려는 말은 아니에요.",
        "그 생각을 하는 중이라는 걸 알아차리면, 조금 덜 끌려갈 수 있어요."
      ],
      choices: [
        { t: "속으로 한 번 말해 봤어요", go: "after" },
        { t: "잘 안 돼요", go: "more", pre: ["처음에는 잘 안 되는 게 보통이에요."] }
      ]
    },

    /* 나에게 한마디 해 주기 */
    friend: {
      bg: "blue", step: 3,
      lines: [
        "친한 친구가 오늘 나와 똑같은 하루를 보냈다면,",
        "뭐라고 말해 주고 싶으세요?"
      ],
      choices: [
        { t: "“고생했어.”", go: "friend_say", pre: ["“고생했어.”"] },
        { t: "“네 탓만은 아니야.”", go: "friend_say", pre: ["“네 탓만은 아니야.”"] },
        { t: "“오늘은 좀 쉬어.”", go: "friend_say", pre: ["“오늘은 좀 쉬어.”"] },
        { t: "“내가 옆에 있을게.”", go: "friend_say", pre: ["“내가 옆에 있을게.”"] },
        { t: "잘 떠오르지 않아요", go: "more", pre: ["안 떠오르는 날도 있어요. 그대로 두셔도 돼요."] }
      ]
    },

    friend_say: {
      bg: "blue", step: 3,
      lines: [
        "그 말, 오늘은 나한테도 해 줘도 돼요.",
        "친구에게는 해 주면서 나에게는 잘 안 하게 되는 말이거든요."
      ],
      choices: [
        { t: "속으로 한 번 해 봤어요", go: "after" },
        { t: "조금 어색해요", go: "after", pre: ["늘 하던 말이 아니라서 어색할 수 있어요."] }
      ]
    },

    /* 오늘 할 작은 일 하나 고르기 */
    small: {
      bg: "home", step: 3,
      lines: ["오늘 남은 시간에 하나만 챙긴다면, 뭐가 좋을까요?"],
      choices: [
        { t: "따뜻한 물 한 잔", go: "end", pre: ["좋아요. 컵을 두 손으로 감싸면 손부터 따뜻해져요."] },
        { t: "집 앞에 나가 바깥 공기 쐬기", go: "end", pre: ["좋아요. 1분이면 충분해요. 추우면 금방 들어와도 돼요."] },
        { t: "편한 사람에게 ‘뭐 해?’ 한 줄", go: "end", pre: ["좋아요. 답이 늦어도 괜찮아요. 보낸 걸로 충분해요."] },
        { t: "오늘은 일찍 눕기", go: "end", pre: ["좋아요. 급하지 않은 일은 내일로 미뤄도 돼요."] },
        { t: "오늘은 그냥 둘래요", go: "end", pre: ["네, 그냥 두는 것도 괜찮아요."] }
      ]
    },

    /* ---------- 5. 한 가지를 마친 뒤 ---------- */
    after: {
      bg: "end", step: 4,
      lines: ["지금은 좀 어떠세요?"],
      choices: [
        { t: "조금 나아요", go: "end", pre: ["다행이에요."] },
        { t: "그대로예요", go: "more", pre: ["한 번으로 바로 달라지지 않는 날도 많아요."] },
        { t: "더 무거워졌어요", go: "help_heavy" }
      ]
    },

    more: {
      bg: "end", step: 4,
      lines: ["조금 더 있다 가셔도 되고, 여기서 마쳐도 돼요."],
      choices: [
        { t: "다른 걸 해 볼래요", go: "want" },
        { t: "사람과 이야기하고 싶어요", go: "people" },
        { t: "여기까지 할게요", go: "end" }
      ]
    },

    /* 쉼을 하다가 "그만할게요"를 눌렀을 때 */
    rest: {
      bg: "calm", step: 4,
      lines: [
        "네, 여기서 멈출게요.",
        "잘 안 맞는 날도 있어요."
      ],
      choices: [
        { t: "다른 걸 해 볼래요", go: "want" },
        { t: "사람과 이야기하고 싶어요", go: "people" },
        { t: "여기까지 할게요", go: "end" }
      ]
    },

    /* "더 무거워졌어요" (문장은 센터 검수 전까지 그대로 둡니다) */
    help_heavy: {
      type: "help", bg: "warm", step: 4, fold: true, open: true,
      lines: [
        "마음이 더 무거워졌다면, 혼자 견디지 않아도 돼요.",
        "아래에서 도움받을 곳을 바로 찾을 수 있어요."
      ],
      choices: [
        { t: "조금 더 쉬어 갈게요", go: "want" },
        { t: "대화 마칠게요", go: "end" }
      ]
    },

    /* ---------- 6. 사람과 이야기하기 ---------- */
    people: {
      type: "help", bg: "end", step: 4, track: "사람과 이야기하기까지 옴", fold: true, pair: true,
      order: ["center", "crisis-1577", "suicide-109"],
      lines: ["말이 편하면 전화로, 말이 어려우면 글로 할 수 있어요."],
      say: "첫마디는 이렇게만 해도 돼요. “요즘 마음이 힘들어서 연락했어요.”",
      choices: [
        { t: "연락하기가 망설여져요", go: "hesitate", unlessSeen: ["hesitate"] },
        { t: "조금 쉬고 싶어요", go: "want" },
        { t: "여기까지 할게요", go: "end" }
      ]
    },

    hesitate: {
      bg: "home", step: 4,
      lines: [
        "망설여질 수 있어요.",
        "어떤 점이 가장 걸리세요?"
      ],
      choices: [
        { t: "이 정도로 연락해도 되나 싶어요", go: "reach", first: ["center"], pre: ["네, 이 정도로도 괜찮아요.", "잠이 잘 안 오고 기운이 없는 정도로도 상담을 받을 수 있어요."] },
        { t: "무슨 말을 할지 모르겠어요", go: "reach", first: ["center"], pre: ["정리해서 말하지 않아도 돼요.", "“요즘 마음이 힘들어서 연락했어요.” 이 한마디로 시작할 수 있어요."],
          preApply: ["몇 칸만 적으면, 할 말을 글로 만들어 드릴 수도 있어요."], preDraft: ["몇 칸만 적으면, 할 말을 글로 만들어 드릴 수도 있어요."] },
        { t: "누가 알게 될까 걱정돼요", go: "reach", first: ["suicide-109"], pre: ["109는 이름을 말하지 않고 이야기할 수 있어요."], preApply: ["센터에 문자로 신청할 때는 ‘센터 이름 없이 연락해 주세요’를 고를 수 있어요."] },
        { t: "통화가 부담스러워요", go: "reach", first: ["apply", "suicide-109"], text: true, pre: ["글로도 이야기할 수 있어요.", "109는 문자로도 받아요."], preApply: ["센터에는 문자로 신청을 남기면, 센터에서 먼저 연락드려요."],
          preDraft: ["센터에 전화할 때 읽을 글을 미리 만들어 둘 수도 있어요."] },
        { t: "조금 더 생각해 볼래요", go: "end", pre: ["네, 지금 정하지 않으셔도 돼요."] }
      ]
    },

    /* 망설이는 점에 답한 뒤 보여 주는 연락처: 명단은 접어 두고, 펼치면 고른 답에 맞는 곳(first)이 먼저 나옵니다 */
    reach: {
      type: "help", bg: "end", step: 4, track: "사람과 이야기하기까지 옴", fold: true, pair: true,
      order: ["center", "crisis-1577", "suicide-109"],
      lines: [],
      choices: [
        { t: "조금 쉬고 싶어요", go: "want" },
        { t: "여기까지 할게요", go: "end" }
      ]
    },

    /* ---------- 7. 끝인사 ---------- */
    end: {
      bg: "end", step: 5, track: "끝인사까지 옴",
      lines: [
        "오늘은 여기까지 할게요. 와 주셔서 고마워요.",
        "다음에 또 힘든 날, 1분만 쉬러 오셔도 돼요."
      ],
      mini: "이야기할 사람이 필요해지면",
      choices: [
        { t: "처음부터 다시", go: "start" },
        { t: "숨쉼으로 돌아가기", href: "../shim/?from=chat-end" }
      ]
    }
  }
};
