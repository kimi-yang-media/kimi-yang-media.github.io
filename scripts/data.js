/**
 * Yang Tsz Kwan (楊子筠) — Curatorial Portfolio Data (v3 Breathable Minimalist Edition)
 * Concise 1–2 word sub-labels · Verbatim English PDF project bodies preserved
 */

window.PORTFOLIO_DATA = {
  meta: {
    name: { en: "Yang Tsz Kwan", tc: "楊子筠" },
    dualName: "Yang Tsz Kwan · 楊子筠",
    programme: { en: "Creative Media Production", tc: "創意媒體製作" },
    heroKicker: { en: "Creative Media Production", tc: "創意媒體製作" },
    portfolioTitle: { en: "Works", tc: "作品" },
    yearSpan: "2025—26",
    location: { en: "Hong Kong", tc: "香港" },
    email: "ay2487536@gmail.com",
    phoneDisplay: "+852 9568 9971",
    phoneHref: "+85295689971",
    heroRoleLine: {
      en: "Film · Photography · 3D",
      tc: "影像 · 攝影 · 三維"
    },
    cmcImage: "assets/images/hero-cmc-arch.jpg"
  },

  ui: {
    dock: {
      home: { en: "Index", tc: "導覽" },
      about: { en: "Profile", tc: "關於" }
    },
    lens: {
      bw: { en: "Dark", tc: "深色" },
      color: { en: "Light", tc: "淺色" }
    },
    openCase: { en: "View", tc: "瀏覽" },
    nextWork: { en: "Next", tc: "下一篇" },
    watchFilm: { en: "Play", tc: "播放" },
    openYoutube: { en: "YouTube ↗", tc: "YouTube ↗" },
    roleLabel: { en: "Role", tc: "角色" },
    formatLabel: { en: "Format", tc: "規格" },
    awardLabel: { en: "Award", tc: "獎項" },
    photoModes: {
      reel: { en: "Reel", tc: "展卷" },
      grid: { en: "Grid", tc: "網格" }
    },
    shaderModes: {
      pbr: { en: "Textured", tc: "貼圖" },
      clay: { en: "Clay", tc: "白模" },
      wire: { en: "Wire", tc: "線框" }
    },
    copied: { en: "Copied", tc: "已複製" },
    close: { en: "Close", tc: "關閉" }
  },

  // =========================================================================
  // ABOUT / CREATOR PROFILE (#/about)
  // =========================================================================
  profile: {
    kicker: { en: "Profile", tc: "簡介" },
    headline: {
      en: "Observing Reality, Framing Stories.",
      tc: "凝視日常，構築敘事。"
    },
    statement: [
      {
        en: "Hello, and thank you for visiting my portfolio. I am a media arts student who grew up in Kwu Tung, Hong Kong—still learning, exploring, and striving to grow with every project I take on.",
        tc: "你好，感謝你瀏覽我的作品集。我是一名在香港古洞長大的媒體藝術學生——仍在不斷學習與探索，並期許在每一個項目中持續成長。"
      },
      {
        en: "Over the past two years, I have tried to use my camera to stay close to real life and create something meaningful. I co-produced a documentary with close friends to preserve the vanishing streets of Kwu Tung, produced a promotional video for my college’s aviation program, and continuously explored editing, 3D modeling, and UX/UI design along the way.",
        tc: "過去兩年間，我一直嘗試透過鏡頭貼近真實生活，創作具意義的作品。我曾與摯友聯合製作紀錄片，留存古洞逐漸消逝的街景；為就讀學院的航空課程製作宣傳短片；並在這段旅程中持續探索剪接、3D 建模與 UX/UI 設計。"
      },
      {
        en: "Yet, the more I create, the more acutely I realize my own limitations. Often, my current skills and creative vision fall short of the impact I hope to make. That is precisely why I deeply yearn for the opportunity to study further—to learn systematically from dedicated professors and grow alongside inspiring peers. I know I still have a long way to go, but I am eager to work hard, stay humble, and keep improving, so that one day I can truly use my work to give back and contribute to Hong Kong and society.",
        tc: "然而，創作越多，我越深切體會到自身的局限。現階段的技術與創作視野，往往尚未能達到我所期盼的影響力。正因如此，我格外渴望獲得進一步深造的機會——在悉心指導的教授帶領下系統學習，並與啟發人心的同儕並肩成長。我深知自己仍有很長的路要走，但我願意腳踏實地、保持謙遜並不斷精進，期望有朝一日能真正以作品回饋香港與社會。"
      },
      {
        en: "Below are the projects I have poured my heart into over the past two years. Thank you for taking the time to view my work.",
        tc: "以下是我過去兩年傾注心血完成的項目，再次感謝你抽空欣賞我的作品。"
      }
    ],
    portraits: [
      {
        src: "assets/images/portrait-01-night.jpg",
        pos: "70% 42%",
        shortTab: { en: "01", tc: "01" },
        label: { en: "Night", tc: "夜街" }
      },
      {
        src: "assets/images/portrait-02-lounge.jpg",
        pos: "50% 34%",
        shortTab: { en: "02", tc: "02" },
        label: { en: "Candid", tc: "日常" }
      },
      {
        src: "assets/images/portrait-03-cap.jpg",
        pos: "46% 38%",
        shortTab: { en: "03", tc: "03" },
        label: { en: "Frame", tc: "視角" }
      }
    ],
    disciplines: [
      {
        num: "01",
        title: { en: "Direction", tc: "執導" },
        desc: {
          en: "Documentary · Narrative Pacing · Remote Co-creation",
          tc: "紀實短片 · 敘事節奏 · 遠程共創指導"
        }
      },
      {
        num: "02",
        title: { en: "Camera & Color", tc: "攝影與調色" },
        desc: {
          en: "Aerial Drone · Handheld Framing · Editing · Color Grading",
          tc: "無人機航拍 · 觀察式實拍 · 剪接與調色"
        }
      },
      {
        num: "03",
        title: { en: "3D & UX/UI", tc: "三維與介面" },
        desc: {
          en: "Documentary Photography · 3D Modeling · UX/UI Design",
          tc: "紀實攝影 · 3D 建模 · UX/UI 設計"
        }
      }
    ]
  },

  // =========================================================================
  // PORTFOLIO WORKS
  // =========================================================================
  projects: [
    // -----------------------------------------------------------------------
    // 01: ECHOES OF KWU TUNG (#/work/kwu-tung)
    // -----------------------------------------------------------------------
    {
      id: "kwu-tung",
      index: "01",
      type: "kwu-tung-case",
      shortNav: { en: "Kwu Tung", tc: "古洞" },
      title: { en: "Echoes of Kwu Tung", tc: "古洞迴響" },
      year: "2025",
      heroImage: "assets/images/kwutung-cover-short.jpg",
      category: { en: "Documentary", tc: "紀實短片" },
      films: [
        {
          key: "short",
          pill: { en: "01:20 Short", tc: "01:20 短片" },
          specs: { en: "Short Documentary | 01:20 | 2025", tc: "紀實短片 | 01:20 | 2025" },
          award: {
            en: "Wheelock Properties “Next Stop: Kwu Tung” Short Film Competition — Wheelock Fourth Prize",
            tc: "會德豐地產［下一站古洞短片創作比賽］：會德豐四獎"
          },
          synopsis: {
            en: "Amidst Hong Kong’s rapid urban development, Kwu Tung—a place carrying countless memories—is quietly changing. Blending aerial drone perspectives with ground-level shots, this award-winning short captures the surrounding nature, village landscapes, and everyday traces of life in Kwu Tung. Unembellished and observational, it preserves the quiet, authentic face of a community in transition.",
            tc: "在香港急速的城市發展浪潮中，承載著無數記憶的古洞正悄然蛻變。這部獲獎短片交織航拍俯瞰視角與地面平視鏡頭，捕捉古洞周邊的自然風貌、村落景觀與日常生活的印記。以不加雕飾的觀察式鏡頭，留存這個轉型社區寧靜而真實的面貌。"
          },
          role: {
            en: "Cinematography, Editing & Color Grading",
            tc: "攝影、剪接及調色"
          },
          cover: "assets/images/kwutung-cover-short.jpg",
          youtubeId: "ZXmD5rO8k5k",
          youtubeUrl: "https://youtu.be/ZXmD5rO8k5k?is=QlGD6J_ycTVijyWW"
        },
        {
          key: "doc",
          pill: { en: "04:53 Doc", tc: "04:53 紀錄片" },
          specs: { en: "Short Documentary | 04:53 | 2025", tc: "紀實短片 | 04:53 | 2025" },
          award: null,
          synopsis: {
            en: "As Hong Kong rapidly develops, the Kwu Tung I grew up in is slowly disappearing. I co-produced a short documentary to capture the village's everyday life and traditions before they vanish. Through honest interviews with villagers, we used film as a bridge to preserve real memories and share our community's story with a wider audience.",
            tc: "隨著香港急速發展，陪伴我成長的古洞正逐漸消逝。我聯合製作了這部紀實短片，趕在村落的日常生活與傳統文化湮沒前將其記錄下來。透過與村民真摯的訪談，我們以影像為橋樑，保存真實記憶，並將社區的故事分享予更廣大的觀眾。"
          },
          role: {
            en: "Directing, on-site filming, and post-production editing, overseeing the overall structure and pacing of the documentary",
            tc: "執導、現場拍攝及後期剪接，統籌紀錄片整體結構與敘事節奏"
          },
          cover: "assets/images/kwutung-cover-doc.jpg",
          youtubeId: "GiWKg96RPqE",
          youtubeUrl: "https://youtu.be/GiWKg96RPqE?si=mfwfzdBpYPro4XPf"
        }
      ],
      fieldResearch: {
        kicker: { en: "Fieldwork", tc: "田野" },
        title: { en: "Field Research", tc: "田野調查" },
        groundworkTitle: { en: "Groundwork", tc: "籌備" },
        groundworkText: {
          en: "Through field research, visual documentation, and interviews with villagers, I explored how design can mediate between preservation and renewal—transforming cultural narratives into living connections between people, place, and time.",
          tc: "透過田野考察、視覺記錄與村民訪談，我探索設計如何在保育與更新之間發揮調節作用——將文化敘事轉化為連結人、地方與時間的鮮活紐帶。"
        },
        backgroundTitle: { en: "Background", tc: "背景" },
        backgroundParagraphs: [
          {
            en: "Amidst Hong Kong’s rapid urban development, cultural landscapes that carry collective memories are gradually fading away. The ancient villages of Kwu Tung, with their deep-rooted history and vibrant folk traditions, now face the challenge of preservation amidst transformation.",
            tc: "在香港急速的城市發展下，承載集體記憶的文化地景正日漸消退。歷史底蘊深厚、民間傳統鮮活的古洞古老村落，如今在轉型浪潮中面臨著保育的挑戰。"
          },
          {
            en: "We immersed ourselves in Kwu Tung's daily fabric through field-based research to gather data and visual documentation. This ensures all our interpretations and creations are grounded in authentic social contexts.",
            tc: "我們透過田野調查深入古洞的日常肌理，蒐集資料並進行視覺記錄，確保我們所有的詮釋與創作皆紮根於真實的社會脈絡之中。"
          }
        ],
        archiveImages: [
          { src: "assets/images/kwutung-field-01-sign.jpg", code: "01", pos: "50% 50%" },
          { src: "assets/images/kwutung-field-05-ritual.jpg", code: "02", pos: "50% 30%" },
          { src: "assets/images/kwutung-field-04-rain.jpg", code: "03", pos: "50% 42%" },
          { src: "assets/images/kwutung-field-06-plaque.jpg", code: "04", pos: "50% 35%" },
          { src: "assets/images/kwutung-field-03-parade.jpg", code: "05", pos: "50% 45%" },
          { src: "assets/images/kwutung-field-02-news.jpg", code: "06", pos: "50% 50%" }
        ]
      },
      aerialComparison: {
        kicker: { en: "Aerial", tc: "航拍" },
        title: { en: "Aerial Perspectives", tc: "航拍視角" },
        description: {
          en: "Drone shots establish the shifting geography of Kwu Tung—showing how traditional village structures sit right next to new construction sites.",
          tc: "航拍鏡頭確立了古洞變遷中的地理格局——直觀呈現傳統村落建築與新興建築工地緊鄰並置的景象。"
        },
        beforeImg: "assets/images/kwutung-ethno-2a-village-drone.jpg",
        afterImg: "assets/images/kwutung-ethno-2b-cranes-drone.jpg",
        beforeLabel: { en: "Village", tc: "傳統村落" },
        afterLabel: { en: "Construction", tc: "新建工地" }
      },
      ethnography: {
        kicker: { en: "Method", tc: "方法" },
        title: { en: "Ethnography as Methodology", tc: "民族誌方法論" },
        panels: [
          {
            num: "01",
            title: { en: "From Listening to Storytelling", tc: "從傾聽到敘事" },
            body: {
              en: "We transform field-based findings into a profound cultural portrait of Kwu Tung, using design language to reshape abstract insights into tangible experiences. This marks the crucial creative leap.",
              tc: "我們將田野調查所得轉化為深刻的古洞文化肖像，運用設計語言將抽象洞察重塑為可感知的體驗，標誌著關鍵的創作躍升。"
            },
            images: [
              { src: "assets/images/kwutung-ethno-1b-interview.jpg", pos: "50% 35%" },
              { src: "assets/images/kwutung-ethno-1c-dialogue.jpg", pos: "50% 32%" },
              { src: "assets/images/kwutung-ethno-1a-hall.jpg", pos: "50% 50%" }
            ]
          },
          {
            num: "02",
            title: { en: "Documenting Living Culture", tc: "記錄活態文化" },
            body: {
              en: "Documentation of the Guanyin Festival, Cantonese Opera, and Dragon Dance to observe how rituals sustain identity.",
              tc: "記錄觀音誕、粵劇（神功戲）與舞龍等傳統節慶，觀察儀式如何維繫社區的身份認同。"
            },
            images: [
              { src: "assets/images/kwutung-ethno-3a-opera-plaque.jpg", pos: "50% 40%" },
              { src: "assets/images/kwutung-ethno-3b-banquet.jpg", pos: "50% 45%" },
              { src: "assets/images/kwutung-ethno-3c-shrine.jpg", pos: "50% 40%" }
            ]
          }
        ],
        synthesisLead: {
          en: "By synthesizing interviews, field notes, and visuals, I extracted three insights that guided my design translation:",
          tc: "綜合訪談、田野筆記與視覺素材，提煉出三項核心洞察："
        },
        insights: [
          {
            code: "01",
            title: { en: "Future Orientation", tc: "面向未來" },
            body: {
              en: "Villagers embrace modernization but wish heritage to define their new identity.",
              tc: "村民擁抱現代化發展，但期盼以文化傳承來定義他們的新身份。"
            }
          },
          {
            code: "02",
            title: { en: "Narrative Carriers", tc: "敘事載體" },
            body: {
              en: "Architecture, temples, and everyday artifacts preserve shared memory.",
              tc: "建築、廟宇與日常器物共同保存著群體的記憶。"
            }
          },
          {
            code: "03",
            title: { en: "Cultural Cohesion", tc: "文化凝聚" },
            body: {
              en: "Festivals like the Guanyin Celebration serve as emotional anchors of belonging.",
              tc: "觀音誕等傳統節慶是維繫社區歸屬感的情感錨點。"
            }
          }
        ]
      }
    },

    // -----------------------------------------------------------------------
    // 02: UOW AVIATION CAMP (#/work/uow-aviation)
    // -----------------------------------------------------------------------
    {
      id: "uow-aviation",
      index: "02",
      type: "uow-case",
      shortNav: { en: "UOW", tc: "航空營" },
      title: {
        en: "UOW Practical Flight Training Aviation Camp",
        tc: "UOW 實戰飛行訓練航空營"
      },
      year: "2026",
      heroImage: "assets/images/uow-still-06-wing.jpg",
      posterImage: "assets/images/uow-cover.jpg",
      category: { en: "Promotional Film", tc: "官方宣傳片" },
      specs: {
        en: "Official Promotional Video | 04:57 | 2026",
        tc: "官方宣傳影片 | 04:57 | 2026"
      },
      synopsis: {
        en: "Produced for UOWCHK's overseas flight training camp in Malaysia and Australia. Unable to travel on-site, I also noticed that traditional academic promos often feel distant and scripted—leaving local students unsure if an aviation career is truly within reach.",
        tc: "為香港伍倫貢學院（UOWCHK）於馬來西亞及澳洲舉辦的海外飛行訓練營所製作。在無法親赴當地拍攝的限制下，我同時留意到傳統院校宣傳片往往予人距離感與刻板印象——令本地學生難以確信航空事業是否真正觸手可及。"
      },
      role: {
        en: "Producer, Creative Director, Structuring & Post-Production",
        tc: "監製、創意總監、結構統籌及後期製作"
      },
      youtubeId: "MPkf1qB6g1k",
      youtubeUrl: "https://youtu.be/MPkf1qB6g1k?si=4ux2794LMqVcA9op",
      blueprintSection: {
        kicker: { en: "Blueprint", tc: "藍圖" },
        headline: { en: "Real Voices, Real Pathways", tc: "真實聲音，真實路徑" }
      },
      task: {
        label: { en: "Task", tc: "任務" },
        body: {
          en: "My goal was to turn 6 student interviews across 2 countries into an engaging 5-minute film. Rather than making a top-down advertisement, I wanted to bridge the information gap through honest, peer-led storytelling that genuinely helps prospective students make informed choices.",
          tc: "我的目標是將橫跨兩個國家、共 6 位學生的訪談轉化為一部引人入勝的 5 分鐘短片。與其製作由上而下的宣傳廣告，我更希望透過真誠、同儕主導的敘事來彌合資訊落差，真正協助有意報讀的學生作出明智選擇。"
        }
      },
      blueprint: {
        label: { en: "Co-creation", tc: "共創" },
        body: {
          en: "I mapped out a clear visual blueprint to guide participating students in filming their own raw overseas moments, turning a logistical constraint into active collaboration.",
          tc: "我繪製了清晰的視覺拍攝藍圖，引導參與學生親手記錄他們在海外真實自然的片段，將無法隨團拍攝的客觀限制轉化為主動協作。"
        },
        image: "assets/images/uow-blueprint.jpg"
      },
      pacing: {
        kicker: { en: "Pacing", tc: "節奏" },
        label: { en: "Viewer-Centered Pacing", tc: "兩幕式節奏" },
        body: {
          en: "To prevent interview fatigue, I opened with a 30-second hook and structured the 6 voices in two acts—shifting from Malaysia solo reflections (intercut with daily camp footage) to Australia 4-person banter to keep energy and authenticity high.",
          tc: "為避免訪談帶來的觀影疲勞，我以 30 秒高吸引力片段開場，並將 6 把聲音編排為兩幕——從馬來西亞學員的個人沉澱（穿插訓練營日常畫面），過渡至澳洲 4 人小組的輕鬆對談，使影片始終保持充沛活力與真實感。"
        },
        acts: [
          {
            key: "act1",
            tab: { en: "Act I · Malaysia", tc: "第一幕 · 大馬" },
            images: [
              { src: "assets/images/uow-still-01-sim.jpg", pos: "50% 30%" },
              { src: "assets/images/uow-still-02-malaysia.jpg", pos: "50% 28%" },
              { src: "assets/images/uow-still-05-airfield.jpg", pos: "50% 50%" }
            ]
          },
          {
            key: "act2",
            tab: { en: "Act II · Australia", tc: "第二幕 · 澳洲" },
            images: [
              { src: "assets/images/uow-still-03-australia.jpg", pos: "50% 32%" },
              { src: "assets/images/uow-still-04-cockpit.jpg", pos: "50% 45%" },
              { src: "assets/images/uow-still-06-wing.jpg", pos: "50% 50%" }
            ]
          }
        ]
      },
      result: {
        label: { en: "Result", tc: "成果" },
        body: {
          en: "Beyond fulfilling the brief, the project proves my belief in media as a practical bridge—making an ambitious career path feel tangible, honest, and accessible to everyday students.",
          tc: "除了圓滿達成委託目標，此項目更印證了我對媒體作為「實用橋樑」的信念——讓看似遙不可及的理想職涯，對普通學生而言變得真實可感、真誠且觸手可及。"
        }
      }
    },

    // -----------------------------------------------------------------------
    // 03: DOCUMENTARY PHOTOGRAPHY (#/work/photography)
    // -----------------------------------------------------------------------
    {
      id: "photography",
      index: "03",
      type: "photo-case",
      shortNav: { en: "Photo", tc: "攝影" },
      title: { en: "Documentary Photography", tc: "紀實攝影" },
      year: "2025",
      heroImage: "assets/images/photo-c2-02-harbour.jpg",
      category: { en: "Photography", tc: "紀實攝影" },
      photos: [
        "assets/images/photo-c1-01-crossing.jpg",
        "assets/images/photo-c1-02-nathan.jpg",
        "assets/images/photo-c1-03-minibus.jpg",
        "assets/images/photo-c2-01-sunset.jpg",
        "assets/images/photo-c2-02-harbour.jpg",
        "assets/images/photo-c2-03-ferris.jpg",
        "assets/images/photo-c3-01-park.jpg",
        "assets/images/photo-c3-02-valley.jpg",
        "assets/images/photo-c3-03-village.jpg"
      ]
    },

    // -----------------------------------------------------------------------
    // 04: CHILDHOOD IN POLYGONS (#/work/spatial-3d)
    // -----------------------------------------------------------------------
    {
      id: "spatial-3d",
      index: "04",
      type: "spatial-3d-case",
      shortNav: { en: "3D", tc: "建模" },
      title: {
        en: "Childhood in Polygons",
        tc: "多邊形裡的童年"
      },
      subtitle: {
        en: "Reimagining a 2D Mobile Game as a 3D Low-Poly Diorama",
        tc: "將 2D 手機遊戲重塑為 3D 低多邊形微縮場景"
      },
      year: "2025",
      heroImage: "assets/images/poly-render-05-barn.jpg",
      category: { en: "3D Environment", tc: "3D 場景建模" },
      specs: {
        en: "3D Environment Modeling | Autodesk Maya & Arnold",
        tc: "3D 環境場景建模 | Autodesk Maya & Arnold"
      },
      referenceNote: {
        en: "*Reference: Hay Day",
        tc: "*靈感參考：Hay Day（卡通農場）"
      },
      driveUrl: "https://drive.google.com/file/d/1ESAv7I7Q6pAdpGdIp_EUtmEBvhXF5mLK/view?usp=sharing",
      driveLabel: {
        en: "3D Project Files (Google Drive) ↗",
        tc: "查看 3D 專案原檔 (Google Drive) ↗"
      },
      synopsis: {
        en: "Developed for my 3D Modeling final project, this piece began with a simple question: how could I push the basic architectural and foliage techniques learned in class into a full scene? Spotting someone play my childhood favorite, Hay Day, gave me the answer—inspiring me to translate its charming 2.5D world into a tactile 3D diorama.",
        tc: "此作品為我的 3D 建模期末專題，源於一個單純的提問：如何將課堂所學的基礎建築與植被技法推進為完整的空間場景？偶然看見有人遊玩我童年最喜愛的手機遊戲《Hay Day（卡通農場）》，為我帶來了靈感——將其迷人的 2.5D 世界轉化為具觸感溫度的 3D 微縮模型。"
      },
      modelConfig: {
        glb: "assets/models/childhood-diorama.glb",
        diffuseMap: "assets/images/poly-tex-diffuse.jpg",
        roughnessMap: "assets/images/poly-tex-roughness.jpg",
        cameras: [
          { key: "iso", label: { en: "Overview", tc: "全景" }, pos: [3.1, 2.15, 3.25], target: [0, -0.05, 0] },
          { key: "barn", label: { en: "Red Barn", tc: "紅穀倉" }, pos: [1.55, 1.05, 1.85], target: [0.15, 0.08, 0.1] },
          { key: "top", label: { en: "Plan", tc: "俯視" }, pos: [0.01, 4.35, 0.65], target: [0, 0, 0] }
        ]
      },
      planning: {
        kicker: { en: "Planning", tc: "規劃" },
        title: { en: "Spatial Planning", tc: "空間佈局規劃" },
        body: {
          en: "Before opening Maya, I sketched top and side views to map out the farm's layout, zoning, and building proportions. Planning the placement of the red barn, fences, windmill, and cropland on paper first helped me establish clear sightlines and avoid a cluttered 3D scene.",
          tc: "在開啟 Maya 之前，我先手繪了頂視圖與側視圖，以規劃農場的整體佈局、功能分區與建築比例。預先在紙上確立紅穀倉、柵欄、風車與農田的位置，有助於建立清晰的視覺動線，避免三維場景顯得雜亂。"
        },
        images: [
          { src: "assets/images/poly-sketch-en.jpg", label: { en: "Top & Side Blueprint", tc: "頂視與側視手繪藍圖" } },
          { src: "assets/images/poly-sketch-color.jpg", label: { en: "Color Zoning Study", tc: "色彩與分區設定稿" } },
          { src: "assets/images/poly-ref-hayday.jpg", label: { en: "*Reference: Hay Day", tc: "*靈感參考：Hay Day" } }
        ]
      },
      modeling: {
        kicker: { en: "Topology", tc: "拓撲" },
        title: { en: "Low-Poly Modeling & Form", tc: "低多邊形建模與結構" },
        body: {
          en: "Built in Autodesk Maya using clean low-poly geometry. Reviewing the scene in wireframe and clay passes allowed me to check silhouette readability, spatial spacing, and polygon density—ensuring a dense farm stays visually crisp without unnecessary complexity.",
          tc: "於 Autodesk Maya 中以純淨的低多邊形幾何建構場景。透過線框（Wireframe）與白模（Clay）通道反覆檢視，讓我能精準把控剪影辨識度、空間疏密與面數分佈——確保豐富密集的農場依然保持俐落清晰的視覺層次。"
        },
        wireImg: "assets/images/poly-pass-wire.jpg",
        clayImg: "assets/images/poly-pass-clay.jpg",
        leftTag: { en: "Wireframe Pass", tc: "拓撲線框" },
        rightTag: { en: "Clay Pass", tc: "白模光影" }
      },
      pipeline: {
        kicker: { en: "Workflow", tc: "管線" },
        title: { en: "Lighting & Unified UV", tc: "燈光渲染與統一 UV 貼圖" },
        lightingLabel: { en: "03 · Lighting & Rendering Setup", tc: "03 · 燈光與渲染設置" },
        lightingBody: {
          en: "The scene inside Autodesk Maya, showing the layout before rendering. I used Arnold's aiSkyDomeLight to create soft, natural environment lighting, carefully adjusting its intensity and shadows in the attribute editor to make the low-poly models pop and give the whole farm a cohesive, warm diorama feel.",
          tc: "在 Autodesk Maya 渲染前的場景佈局中，我運用 Arnold 的 aiSkyDomeLight 營造柔和自然的環境光，並在屬性編輯器中細緻調節光強與陰影柔和度，使低多邊形結構立體鮮明，賦予整座農場溫暖統一的微縮模型質感。"
        },
        uvLabel: { en: "04 · Unified UV Texturing", tc: "04 · 統一 UV 與貼圖烘焙" },
        uvBody: {
          en: "All architectural structures, props, and foliage were unwrapped onto a unified 4K UV atlas and baked into cohesive PBR diffuse and roughness maps—streamlining material management while preserving crisp surface detail across the entire scene.",
          tc: "所有建築結構、道具與植被均展開整合至同一張 4K UV 圖集，並烘焙為統一的 PBR 漫反射與粗糙度貼圖——在精簡材質管理的同時，確保全場景表面細節清晰一致。"
        },
        reel: [
          { src: "assets/images/poly-maya-layout.jpg", code: "MAYA SCENE" },
          { src: "assets/images/poly-maya-dome.jpg", code: "SKYDOME LIGHT" },
          { src: "assets/images/poly-maya-renderview.jpg", code: "ARNOLD VIEW" },
          { src: "assets/images/poly-uv-layout.jpg", code: "UV ATLAS" },
          { src: "assets/images/poly-tex-diffuse.jpg", code: "4K DIFFUSE" }
        ]
      },
      renders: {
        kicker: { en: "Gallery", tc: "成片" },
        title: { en: "Diorama Perspectives", tc: "多視角成品渲染" },
        items: [
          "assets/images/poly-render-01-main.jpg",
          "assets/images/poly-render-05-barn.jpg",
          "assets/images/poly-render-06-closeup.jpg",
          "assets/images/poly-render-03-angle.jpg",
          "assets/images/poly-render-04-pond.jpg",
          "assets/images/poly-render-02-wide.jpg"
        ]
      }
    }
  ]
};
