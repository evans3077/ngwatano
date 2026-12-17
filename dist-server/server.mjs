// server.ts
import dotenv from "dotenv";
import fs2 from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express2 from "express";

// server/app.ts
import express from "express";

// src/data/seedData.ts
var SEED_DATABASE = {
  version: 11,
  announcement: {
    enabled: true,
    text: "Upcoming Kilifi County Ngwatano Delegates Baraza \u2014 Malindi Town Hall \xB7 Saturday, Dec 19, 2026",
    linkLabel: "View Schedule",
    linkTo: "/events"
  },
  aspirants: [
    {
      id: "asp-sen-1",
      slug: "hon-joseph-munyoki-nzioka-senator",
      fullName: "Hon. Joseph Munyoki Nzioka",
      seat: "Senator",
      constituency: "Countywide",
      homeRoots: "Mariakani, Kaloleni Sub-County",
      partyOrCoalition: "Pamoja African Alliance (PAA)",
      endorsedStatus: "Official Flagbearer",
      featured: true,
      tagline: "Shipping & Logistics Executive, Nominated MCA & 2027 Kilifi Senatorial Aspirant for Accountable Development",
      bio: `Born and raised in Mariakani, Kaloleni Sub-County, Hon. Joseph Munyoki Nzioka is a seasoned shipping and logistics professional, entrepreneur with interests in mining, building, and construction, community advocate, and Nominated Member of the Kilifi County Assembly on the Pamoja African Alliance (PAA) party list representing a marginalized community.

He holds a Certificate from the Institute of Chartered Shipbrokers in London (2001\u20132005) and a Diploma in Clearing, Warehousing & Practical Freight Forwarding from Bandari College, Mombasa. Before entering elective public service, he served in managerial shipping, sales, and marketing roles with ZIM Kenya and Star East Africa Co., handling regional maritime operations across Kenya, Tanzania, Uganda, and Djibouti.

In the Kilifi County Assembly, Hon. Munyoki has stood out for direct, people-centred oversight\u2014raising an official statement on the Kilifi County International Investment Conference 2024 before the Department of Trade, Tourism and Cooperative Development, championing stalled development projects, and challenging the county administration whenever essential services fall short. Through the Assembly's Gender Committee, he also leads advocacy against Gender-Based Violence (GBV) while championing boy child empowerment, equality, dignity, and social justice as he seeks the Kilifi Senate seat in 2027.`,
      messageToKilifi: "Kilifi residents deserve accountable leadership, completed development projects, and essential county services that reach every household. Drawing on regional shipping management discipline and hands-on County Assembly oversight, I am seeking the Senate seat in 2027 to defend Kilifi\u2019s interests firmly at the national level.",
      portraitUrl: "/assets/aistudio/joseph11_96a0adc7.jpeg",
      galleryUrls: [
        "/assets/aistudio/joseph11_96a0adc7.jpeg",
        "/assets/aistudio/joseph111_feb3af32.jpeg",
        "/assets/aistudio/joseph1_b778e2ce.jpeg"
      ],
      credentials: [
        {
          label: "Home Roots",
          value: "Born & raised in Mariakani, Kaloleni Sub-County, Kilifi County"
        },
        {
          label: "Education & Maritime Training",
          value: "Certificate, Institute of Chartered Shipbrokers (London, 2001\u20132005); Diploma in Clearing, Warehousing & Practical Freight Forwarding (Bandari College, Mombasa)"
        },
        {
          label: "Corporate & Business Career",
          value: "Former managerial roles at ZIM Kenya & Star East Africa Co. covering Kenya, Tanzania, Uganda & Djibouti; private enterprise in mining, building & construction"
        },
        {
          label: "County Assembly & Party",
          value: "Nominated MCA, Kilifi County Assembly (Pamoja African Alliance \u2014 PAA), representing a marginalized community; Member, Gender Committee"
        },
        {
          label: "Notable Assembly Oversight",
          value: "Raised formal statement on the Kilifi County International Investment Conference 2024 before the Dept. of Trade, Tourism & Cooperative Development"
        },
        {
          label: "2027 Candidacy",
          value: "Aspirant for Senator, Kilifi County \u2014 2027 General Election"
        }
      ],
      manifestoPillars: [
        {
          id: "sp1",
          title: "Stalled Projects & County Service Oversight",
          summary: "Press county authorities to complete stalled development projects and ensure essential services and infrastructure reach ordinary Kilifi residents."
        },
        {
          id: "sp2",
          title: "Trade, Investment & Maritime Logistics Accountability",
          summary: "Apply regional shipping and freight operations discipline from ZIM Kenya and Star East Africa Co.\u2014building on official Assembly scrutiny of the Kilifi County International Investment Conference 2024."
        },
        {
          id: "sp3",
          title: "Anti-GBV & Boy Child Empowerment",
          summary: "Through his Gender Committee work, protect women and girls against Gender-Based Violence while addressing overlooked social justice and empowerment needs facing the boy child."
        },
        {
          id: "sp4",
          title: "Mining, Construction & Local Enterprise",
          summary: "Back transparent local contracting, mineral resource accountability, and sustainable job creation across Kilifi\u2019s building, construction, and logistics corridors."
        },
        {
          id: "sp5",
          title: "Stronger Kilifi Representation in the Senate",
          summary: "Transition proven County Assembly representation and marginalized-community advocacy to the Senate in 2027 to safeguard Kilifi\u2019s national share and voice."
        }
      ],
      policyCommitments: [
        {
          domainId: "water",
          level: "Oversight & Advocacy",
          pledge: "Enforce strict Senate accountability on stalled county water infrastructure and rural boreholes across Kaloleni, Mariakani, Ganze, and Magarini.",
          wardScope: "All 7 Kilifi Constituencies (incl. Mariakani & Kaloleni)",
          deliveryMechanism: "Senate County Oversight & Stalled Project Audits"
        },
        {
          domainId: "bursaries",
          level: "Active Backing",
          pledge: "Champion equitable schooling, vocational maritime/freight skills linkages, and targeted mentorship empowering both vulnerable girls and the boy child.",
          wardScope: "All 35 Kilifi County wards",
          deliveryMechanism: "Senate Education Advocacy & Gender Welfare Desk"
        },
        {
          domainId: "enterprise",
          level: "Primary Mandate",
          pledge: "Draw on regional logistics, mining, building, and construction experience alongside Assembly Trade inquiries to demand investment transparency and local jobs.",
          wardScope: "Mariakani trade corridor, port-linked logistics & mining belts",
          deliveryMechanism: "Senate Trade & County Investment Scrutiny"
        },
        {
          domainId: "health_land",
          level: "Primary Mandate",
          pledge: "Strengthen anti-GBV protection, Gender Committee initiatives, and frontline service delivery for marginalized and vulnerable families in Kilifi.",
          wardScope: "Marginalized settlements & countywide facilities",
          deliveryMechanism: "Senate Social Justice & GBV Protection Advocacy"
        },
        {
          domainId: "accountability",
          level: "Primary Mandate",
          pledge: "Carry his people-centred County Assembly record\u2014questioning delayed service delivery and auditing investment conferences\u2014straight to the Senate floor.",
          wardScope: "All 7 Kilifi Constituencies",
          deliveryMechanism: "Senate Public Accounts & Assembly Oversight Record"
        }
      ],
      videos: [],
      createdAt: "2026-10-03T09:00:00.000Z"
    },
    {
      id: "asp-mca-sokoni-1",
      slug: "priscillah-kissangi-sokoni-mca",
      fullName: "Priscillah Kissangi",
      seat: "MCA",
      constituency: "Kilifi North",
      ward: "Sokoni",
      homeRoots: "Sokoni Ward, Kilifi North Constituency",
      partyOrCoalition: "2027 Sokoni Ward Aspirant",
      endorsedStatus: "Community Candidate",
      featured: true,
      tagline: "Development-Oriented Professional & 2027 Sokoni Ward MCA Aspirant \u2014 Together for a Stronger Sokoni Ward",
      bio: `Priscillah Kissangi is a development-oriented professional with an interest in public service, community development, and accountable leadership. She seeks to represent the people of Sokoni Ward in the 2027 General Election as the next Member of the County Assembly (MCA) for Sokoni Ward, Kilifi County.

She holds a Bachelor of Science degree in Dairy Technology and Management from Egerton University. Her professional experience includes serving as a research assistant at JKUAT, teaching at Pwani University, and serving as a Youth Representative on the NG-CDF Committee for Kilifi North Sub-County. These experiences have strengthened her understanding of research, community development, youth empowerment, public participation, and accountability.

Priscillah believes leadership is fundamentally about service, listening to the people, and turning their concerns into action. Her vision is to promote inclusive and equitable development through effective representation, sound legislation, responsible oversight, and transparent leadership.`,
      messageToKilifi: "She envisions a Sokoni Ward where every resident has a voice, development opportunities are accessible to all, and leadership remains responsive and accountable to the people. Her approach to public service is grounded in listening to residents, understanding community priorities, and advocating for practical, sustainable solutions. Together for a Stronger Sokoni Ward.",
      portraitUrl: "/assets/aistudio/WhatsApp_Image_2026-12-15_at_12.17.07_10746158.jpeg",
      galleryUrls: [
        "/assets/aistudio/WhatsApp_Image_2026-12-15_at_12.17.07_10746158.jpeg"
      ],
      credentials: [
        {
          label: "Target Office",
          value: "Member of the County Assembly (MCA), Sokoni Ward \u2014 2027 General Election"
        },
        {
          label: "Ward & Constituency",
          value: "Sokoni Ward, Kilifi North Constituency, Kilifi County"
        },
        {
          label: "Education",
          value: "Bachelor of Science in Dairy Technology and Management, Egerton University"
        },
        {
          label: "Academic & Research Experience",
          value: "Research Assistant, JKUAT; Teaching experience at Pwani University"
        },
        {
          label: "Public & Youth Service",
          value: "Youth Representative, NG-CDF Committee \u2014 Kilifi North Sub-County"
        },
        {
          label: "Leadership Vision",
          value: "Inclusive and equitable development through effective representation, sound legislation, responsible oversight, and transparent leadership"
        }
      ],
      manifestoPillars: [
        {
          id: "pk1",
          title: "Access to Water and Essential Services",
          summary: "Improve household access to clean water and reliable essential county services across Sokoni Ward."
        },
        {
          id: "pk2",
          title: "Quality Healthcare and Education",
          summary: "Champion quality local healthcare delivery, accessible education support, and responsive ward services for families."
        },
        {
          id: "pk3",
          title: "Youth and Women Empowerment",
          summary: "Build on Kilifi North NG-CDF Youth Representative service to expand practical empowerment and opportunity for youth and women."
        },
        {
          id: "pk4",
          title: "Better Roads and Infrastructure",
          summary: "Advocate for improved Sokoni Ward feeder roads, access routes, and public infrastructure that serve residents and traders."
        },
        {
          id: "pk5",
          title: "Accountable Management of Public Resources",
          summary: "Uphold active public participation, sound legislation, responsible oversight, and transparent stewardship of public funds."
        }
      ],
      policyCommitments: [
        {
          domainId: "water",
          level: "Primary Mandate",
          pledge: "Prioritize reliable household access to clean water and essential county services throughout Sokoni Ward.",
          wardScope: "Sokoni Ward, Kilifi North",
          deliveryMechanism: "Ward Budget Advocacy & Essential Services Oversight"
        },
        {
          domainId: "bursaries",
          level: "Primary Mandate",
          pledge: "Advance quality education access and youth empowerment drawing on hands-on experience as Kilifi North NG-CDF Youth Representative.",
          wardScope: "Sokoni Ward Schools & Youth Forums",
          deliveryMechanism: "Ward Education Support & Public Participation"
        },
        {
          domainId: "enterprise",
          level: "Active Backing",
          pledge: "Champion youth and women empowerment alongside better Sokoni Ward roads and infrastructure to unlock local livelihoods.",
          wardScope: "Sokoni Ward Roads, Markets & Enterprise Groups",
          deliveryMechanism: "Ward Infrastructure & Livelihood Empowerment"
        },
        {
          domainId: "health_land",
          level: "Primary Mandate",
          pledge: "Push for quality healthcare services and practical, sustainable community solutions so every Sokoni resident has a voice.",
          wardScope: "Sokoni Ward Clinics & Neighbourhoods",
          deliveryMechanism: "County Health Oversight & Ward Listening Desks"
        },
        {
          domainId: "accountability",
          level: "Primary Mandate",
          pledge: "Deliver accountable management of public resources through effective representation, sound legislation, and responsible oversight.",
          wardScope: "Sokoni Ward & Kilifi County Assembly",
          deliveryMechanism: "Sound Legislation, Transparent Leadership & Public Participation"
        }
      ],
      videos: [],
      createdAt: "2026-12-15T12:17:00.000Z"
    },
    {
      id: "asp-mca-sabaki-1",
      slug: "irene-kitala-sabaki-mca",
      fullName: "Irene Kitala",
      seat: "MCA",
      constituency: "Magarini",
      ward: "Sabaki",
      homeRoots: "Sabaki Ward, Magarini Constituency",
      partyOrCoalition: "2027 Sabaki Ward Aspirant",
      endorsedStatus: "Community Candidate",
      featured: true,
      tagline: "Trained Teacher, Farmer & Hardware Entrepreneur \xB7 2027 Sabaki Ward MCA Aspirant \u2014 ONE PEOPLE. ONE SABAKI. ONE FUTURE.",
      bio: `My name is Irene Kitala. I am a trained teacher by profession, currently active in farming and the hardware business, bringing practical experience in education, agriculture, entrepreneurship, financial responsibility, and everyday household realities.

My aspiration to become the Member of County Assembly (MCA) for Sabaki Ward in 2027 is driven by my desire to serve, represent, and empower the people with leadership that listens, understands, and acts responsibly.

I envision a Sabaki where every child has access to quality early childhood education; young people have opportunities to develop skills and earn a livelihood; farmers receive support to improve agricultural productivity; women have opportunities to grow economically; small businesses operate in a supportive environment; public resources are managed transparently; and every resident enjoys equal representation and dignity.

I commit to listening to residents before making decisions, representing all communities without discrimination, demanding accountability in the use of public resources, promoting fairness in development allocation, following up on community concerns, and encouraging women and young people to participate in development.`,
      messageToKilifi: "I am not aspiring to leadership for personal recognition. I aspire to serve because I believe our community deserves effective representation, responsible oversight, and a strong voice in county decision-making. Together, let us build a Sabaki where opportunities are shared, leadership is accountable, and development reaches every community. ONE PEOPLE. ONE SABAKI. ONE FUTURE. Leadership through service. Development through accountability.",
      portraitUrl: "/assets/aistudio/irene_221c663e.jpeg",
      galleryUrls: [
        "/assets/aistudio/irene_221c663e.jpeg"
      ],
      credentials: [
        {
          label: "Target Office",
          value: "Member of County Assembly (MCA), Sabaki Ward \u2014 2027 General Election"
        },
        {
          label: "Ward & Constituency",
          value: "Sabaki Ward, Magarini Constituency, Kilifi County"
        },
        {
          label: "Professional Background",
          value: "Trained Teacher (Education, Discipline & Mentorship)"
        },
        {
          label: "Farming & Business",
          value: "Active in Farming & Hardware Business (Practical Entrepreneurship & Financial Stewardship)"
        },
        {
          label: "Motto",
          value: "ONE PEOPLE. ONE SABAKI. ONE FUTURE. Leadership through service. Development through accountability."
        }
      ],
      manifestoPillars: [
        {
          id: "ik1",
          title: "Education & Early Childhood Facilities (ECDE)",
          summary: "As a trained teacher, advocate for improved ECDE facilities, fair bursary allocation, mentorship, and better learning opportunities for every child in Sabaki."
        },
        {
          id: "ik2",
          title: "Agriculture, Inputs & Irrigation Support",
          summary: "Draw on practical farming experience to advocate for agricultural extension services, access to farm inputs, irrigation opportunities, and better markets for farmers."
        },
        {
          id: "ik3",
          title: "Entrepreneurship & Small Business Growth",
          summary: "Apply hands-on hardware business experience with capital, taxation, and competition to champion policies and programmes supporting small businesses and local entrepreneurs."
        },
        {
          id: "ik4",
          title: "Youth & Women Economic Empowerment",
          summary: "Expand skills development, livelihood opportunities for youth, economic growth avenues for women, and active participation in ward development."
        },
        {
          id: "ik5",
          title: "Accountable Public Resources & Representation",
          summary: "Represent all communities without discrimination, participate in sound legislation, oversee the county executive, and ensure meaningful resident participation in county budgeting."
        }
      ],
      policyCommitments: [
        {
          domainId: "water",
          level: "Active Backing",
          pledge: "Advocate for agricultural irrigation opportunities alongside equitable essential ward infrastructure across Sabaki Ward.",
          wardScope: "Sabaki Ward Farming & Rural Communities",
          deliveryMechanism: "Ward Irrigation & Development Priority Advocacy"
        },
        {
          domainId: "bursaries",
          level: "Primary Mandate",
          pledge: "Champion improved ECDE facilities, fair bursary allocation, youth skills training, and mentorship grounded in teaching experience.",
          wardScope: "Sabaki Ward ECDE Centres, Schools & Youth",
          deliveryMechanism: "County ECDE Investment & Fair Bursary Oversight"
        },
        {
          domainId: "enterprise",
          level: "Primary Mandate",
          pledge: "Support Sabaki farmers with extension services, inputs, and markets while backing small businesses, women entrepreneurs, and fair local business policies.",
          wardScope: "Sabaki Ward Farms, Hardware & Local Traders",
          deliveryMechanism: "Extension Services & Small Business Support Programmes"
        },
        {
          domainId: "health_land",
          level: "Active Backing",
          pledge: "Advance food security, equal dignity, and fair development allocation across every neighbourhood in Sabaki Ward.",
          wardScope: "All Communities in Sabaki Ward",
          deliveryMechanism: "Inclusive Ward Planning & Community Follow-Up"
        },
        {
          domainId: "accountability",
          level: "Primary Mandate",
          pledge: "Represent all communities without discrimination, demand transparent management of public resources, oversee the county executive, and bring resident voices into county budgeting.",
          wardScope: "Sabaki Ward & Kilifi County Assembly",
          deliveryMechanism: "Listening Leadership, Legislation & Executive Oversight"
        }
      ],
      videos: [],
      createdAt: "2026-12-15T23:23:00.000Z"
    },
    {
      id: "asp-mca-adu-1",
      slug: "stephen-kimanthi-musyoka-adu-mca",
      fullName: "Stephen Kimanthi Musyoka",
      seat: "MCA",
      constituency: "Magarini",
      ward: "Adu",
      homeRoots: "Marereni Location, Adu Ward, Magarini Constituency",
      partyOrCoalition: "2027 Adu Ward Aspirant",
      endorsedStatus: "Community Candidate",
      featured: true,
      tagline: "Pastor, Businessman & 2027 Adu Ward MCA Aspirant \u2014 Mwananchi Kwanza. Adu Ward Kwanza.",
      bio: `My name is Stephen Kimanthi Musyoka. I am not a stranger to you \u2014 I am one of you. I was born, raised, and educated in the Coastal region of Kenya, from Class 1 to 8 and Form 1 to Form 4, and later pursued an Advanced Diploma in Theology, Divinity and Ministry.

In 2001, I relocated to Marereni Location, Adu Ward. For 25 years now, I have lived among you \u2014 not as a visitor, but as your neighbour, your Pastor, and a Businessman. I am married, blessed with 4 children, and Adu Ward is my home. I have buried our loved ones with you, prayed with you, celebrated with you, and suffered with you. I know Adu Ward, because Adu Ward made me who I am.

I am running because I love Adu Ward, and I refuse to watch our people continue to suffer in silence while leaders enrich themselves. I am coming to liberate our people from 4 enemies:

1. Poverty \u2014 Our people work hard, yet remain poor. This must end.
2. Sicknesses \u2014 Our people die from diseases we can prevent and treat. This must end.
3. Ignorance \u2014 Lack of knowledge and poor education have kept our people behind. This must end.
4. Lack of Employment \u2014 Our youth are energetic, talented, and educated, yet jobless. This must end.`,
      messageToKilifi: "I am a Pastor. I am a Businessman. I am a Father. I am a Son of Adu Ward. I am not coming to be served \u2014 I am coming to serve. Give me your trust, and I will give you honest, God-fearing, and hardworking leadership. Mwananchi Kwanza. Adu Ward Kwanza.",
      portraitUrl: "/assets/aistudio/WhatsApp_Image_2026-12-16_at_12.10.02__1__8da5dabd.jpeg",
      galleryUrls: [
        "/assets/aistudio/WhatsApp_Image_2026-12-16_at_12.10.02__1__8da5dabd.jpeg",
        "/assets/aistudio/WhatsApp_Image_2026-12-16_at_12.10.02_9771586d.jpeg"
      ],
      credentials: [
        {
          label: "Target Office",
          value: "Member of County Assembly (MCA), Adu Ward \u2014 2027 General Election"
        },
        {
          label: "Ward & Constituency",
          value: "Adu Ward, Magarini Constituency, Kilifi County"
        },
        {
          label: "Home Roots & Residency",
          value: "Born, raised & educated in Kenya\u2019s Coastal region (Class 1\u20138, Form 1\u20134); resident of Marereni Location, Adu Ward since 2001 (25 years)"
        },
        {
          label: "Education",
          value: "Advanced Diploma in Theology, Divinity and Ministry"
        },
        {
          label: "Vocation & Family",
          value: "Pastor & Businessman; married and blessed with 4 children"
        },
        {
          label: "Motto",
          value: "Mwananchi Kwanza. Adu Ward Kwanza."
        }
      ],
      manifestoPillars: [
        {
          id: "skm1",
          title: "Transparency",
          summary: "Every shilling for Adu Ward will be known to Adu Ward. No secret deals \u2014 regular public reports on the Ward Development Fund and bursaries."
        },
        {
          id: "skm2",
          title: "Accountability",
          summary: "I will answer to you, not hide from you. I will hold open barazas and account for every project and every promise."
        },
        {
          id: "skm3",
          title: "Inclusivity",
          summary: "No village and no community will be left behind. Marereni, Adu, Chakama, and every corner will be included \u2014 majorities, minorities, marginalized groups, youth, women, elders, and persons living with disability."
        },
        {
          id: "skm4",
          title: "Excellence",
          summary: "No half-done projects and no shoddy work. What we build for Adu Ward \u2014 schools, water, roads, and dispensaries \u2014 will be done with quality."
        },
        {
          id: "skm5",
          title: "Resource Mobilisation",
          summary: "I will not wait only for county money. I will lobby NGOs, the national government, partners, and investors to bring water, health, education, roads, modern markets, street lighting, and jobs to Adu Ward."
        },
        {
          id: "skm6",
          title: "Representation, Oversight & Legislation",
          summary: "I will be your true voice in the County Assembly \u2014 making laws that protect our farmers, fishermen, traders, and youth, and exercising oversight over the executive so Adu Ward gets its fair share."
        }
      ],
      policyCommitments: [
        {
          domainId: "water",
          level: "Primary Mandate",
          pledge: "Deliver quality water projects with zero shoddy work and lobby NGOs, national government, partners, and investors to expand clean water across Adu Ward.",
          wardScope: "Marereni, Adu, Chakama & all Adu Ward villages",
          deliveryMechanism: "Quality Project Delivery & External Resource Mobilisation"
        },
        {
          domainId: "bursaries",
          level: "Primary Mandate",
          pledge: "Fight ignorance and poor education through quality-built schools, transparent regular public reports on bursaries, and partner-backed learning support.",
          wardScope: "Adu Ward Schools, Students & Families",
          deliveryMechanism: "Open Bursary Reporting & Education Partner Lobbying"
        },
        {
          domainId: "enterprise",
          level: "Primary Mandate",
          pledge: "Confront poverty and youth unemployment by passing laws protecting farmers, fishermen, traders, and youth while bringing modern markets, roads, street lighting, and jobs.",
          wardScope: "Farmers, Fishermen, Traders & Youth in Adu Ward",
          deliveryMechanism: "County Assembly Legislation & Investor Mobilisation"
        },
        {
          domainId: "health_land",
          level: "Active Backing",
          pledge: "Address preventable and treatable sicknesses by insisting on quality-built dispensaries, lobbying health partners, and serving every community including marginalized groups and persons with disability.",
          wardScope: "Adu Ward Dispensaries & All Ward Communities",
          deliveryMechanism: "Dispensary Quality Oversight & Inclusive Ward Representation"
        },
        {
          domainId: "accountability",
          level: "Primary Mandate",
          pledge: "Ensure every shilling for Adu Ward is publicly known with no secret deals, backed by open accountability barazas and firm executive oversight in the County Assembly.",
          wardScope: "Adu Ward & Kilifi County Assembly",
          deliveryMechanism: "Regular Public WDF Reports, Open Barazas & Oversight"
        }
      ],
      videos: [],
      createdAt: "2026-12-16T12:10:00.000Z"
    }
  ],
  events: [
    {
      id: "evt-archive-kilifi-north-oct",
      title: "Kilifi North Elders & Chapter Founding Consultative Forum",
      category: "Baraza",
      date: "2026-10-24",
      timeLabel: "10:00 A.M.",
      venue: "Kilifi Township Hall, Sokoni",
      constituency: "Kilifi North",
      ward: "Sokoni",
      chairpersonOrHost: "Ngwatano Kilifi North Chapter",
      summary: "Consultative founding session aligning Kilifi North elders on family welfare records, hospital benevolence response, and youth bursary clinics.",
      featured: false,
      isMajorAnnouncement: false,
      status: "Recap"
    },
    {
      id: "evt-archive-rabai-nov",
      title: "Rabai & Mazeras Traders Welfare Dialogue",
      category: "Welfare",
      date: "2026-11-14",
      timeLabel: "2:00 P.M.",
      venue: "Rabai Social Hall, Ruruma",
      constituency: "Rabai",
      ward: "Ruruma",
      chairpersonOrHost: "Ngwatano Rabai Chapter",
      summary: "Joint meeting with produce vendors and bodaboda representatives along the Mazeras\u2013Rabai corridor to establish ward chama sign-up desks.",
      featured: false,
      isMajorAnnouncement: false,
      status: "Recap"
    },
    {
      id: "evt-installation-2026",
      title: "Installation of the Kamba Spokesperson",
      category: "Ceremony",
      date: "2026-12-05",
      timeLabel: "9:00 A.M.",
      venue: "Barani Secondary School, Malindi",
      constituency: "Malindi",
      ward: "Malindi Town",
      chairpersonOrHost: "Malindi Chapter & Installation Committee",
      summary: "Historic installation ceremony bringing together members of the Kamba community across Kilifi County under one voice and one future.",
      posterUrl: "/images/installation.jpeg",
      featured: true,
      isMajorAnnouncement: false,
      status: "Recap"
    },
    {
      id: "evt-county-delegates-baraza",
      title: "Kilifi County Ngwatano Delegates Baraza",
      category: "Baraza",
      date: "2026-12-19",
      timeLabel: "10:00 A.M.",
      venue: "Malindi Town Hall, Malindi Town",
      constituency: "Malindi",
      ward: "Malindi Town",
      chairpersonOrHost: "Ngwatano Executive & Malindi Chapter",
      summary: "Countywide delegates baraza reviewing 2027 ward priorities, chapter welfare funds, and direct Q&A with endorsed Kilifi County aspirants.",
      featured: true,
      isMajorAnnouncement: true,
      status: "Upcoming"
    },
    {
      id: "evt-kilifi-south-baraza",
      title: "Kilifi South Community Empowerment & Welfare Forum",
      category: "Welfare",
      date: "2026-12-22",
      timeLabel: "2:00 P.M.",
      venue: "Mtwapa Community Grounds, Shimo La Tewa",
      constituency: "Kilifi South",
      ward: "Shimo La Tewa",
      chairpersonOrHost: "Ngwatano Kilifi South Chapter",
      summary: "Community welfare and small-business SACCO session covering chama registration, benevolence support, and local market priorities.",
      featured: true,
      isMajorAnnouncement: false,
      status: "Upcoming"
    },
    {
      id: "evt-bursary-announcement",
      title: "2027 Kilifi Bursary & Chama Registration Desk Notice",
      category: "Announcement",
      date: "2026-12-28",
      endDate: "2026-12-30",
      timeLabel: "8:30 A.M. \u2013 4:00 P.M.",
      venue: "All 7 Ngwatano Constituency Desks",
      constituency: "Countywide",
      chairpersonOrHost: "Ngwatano Education & Welfare Desk",
      summary: "Three-day guidance window helping parents and technical college students verify county and NG-CDF bursary documents before January deadlines.",
      featured: false,
      isMajorAnnouncement: true,
      status: "Upcoming"
    },
    {
      id: "evt-mariakani-drive",
      title: "Kaloleni & Mariakani Ward Mobilization Drive",
      category: "Mobilization",
      date: "2027-01-09",
      timeLabel: "10:00 A.M.",
      venue: "Mariakani Market Social Hall",
      constituency: "Kaloleni",
      ward: "Mariakani",
      chairpersonOrHost: "Ngwatano Kaloleni Coordination Team",
      summary: "Community registration booth, women chama networking session, and voter card verification clinic for families along the Mariakani\u2013Kaloleni corridor.",
      featured: true,
      isMajorAnnouncement: false,
      status: "Upcoming"
    },
    {
      id: "evt-magarini-agribusiness",
      title: "Magarini Farmers & Water Reticulation Town Hall",
      category: "Baraza",
      date: "2027-01-16",
      timeLabel: "11:00 A.M.",
      venue: "Marafa Trading Centre Pavilion",
      constituency: "Magarini",
      ward: "Marafa",
      chairpersonOrHost: "Ngwatano Magarini Chapter",
      summary: "Open dialogue with mango and cassava smallholders on Sabaki water extensions, feeder road grading, and county agribusiness grants.",
      featured: false,
      isMajorAnnouncement: false,
      status: "Upcoming"
    },
    {
      id: "evt-watamu-hospitality-forum",
      title: "Watamu & Matsangoni Youth Hospitality Skills Clinic",
      category: "Welfare",
      date: "2027-01-23",
      timeLabel: "9:30 A.M.",
      venue: "Watamu Youth Polytechnic Grounds",
      constituency: "Kilifi North",
      ward: "Watamu",
      chairpersonOrHost: "Ngwatano Youth & Skills Desk",
      summary: "Vocational bursary guidance, coastal tourism employment linkages, and youth enterprise registration clinic for Kilifi North wards.",
      featured: false,
      isMajorAnnouncement: false,
      status: "Upcoming"
    },
    {
      id: "evt-ganze-water-baraza",
      title: "Ganze & Bamba Borehole Priorities Baraza",
      category: "Baraza",
      date: "2027-01-30",
      timeLabel: "10:30 A.M.",
      venue: "Bamba Chief\u2019s Camp Grounds",
      constituency: "Ganze",
      ward: "Bamba",
      chairpersonOrHost: "Ganze Chapter & County Aspirants Desk",
      summary: "Ward consultation mapping dry-season borehole rehabilitation priorities, school feeding support, and feeder road access in Ganze.",
      featured: false,
      isMajorAnnouncement: false,
      status: "Upcoming"
    },
    {
      id: "evt-county-women-summit",
      title: "Kilifi County Women Chamas & Market Leaders Summit",
      category: "Welfare",
      date: "2027-02-06",
      timeLabel: "10:00 A.M.",
      venue: "Kilifi Bay Hall, Sokoni",
      constituency: "Countywide",
      chairpersonOrHost: "Ngwatano Women & Chamas Desk",
      summary: "Countywide gathering uniting 85+ table-banking chamas and women market committees to review NGAAF grant timelines and market shelter plans.",
      featured: true,
      isMajorAnnouncement: true,
      status: "Upcoming"
    },
    {
      id: "evt-ganda-town-hall",
      title: "Ganda & Kakuyuni Infrastructure & Bursary Baraza",
      category: "Baraza",
      date: "2027-02-13",
      timeLabel: "2:00 P.M.",
      venue: "Ganda Primary School Hall",
      constituency: "Malindi",
      ward: "Ganda",
      chairpersonOrHost: "Malindi Chapter & MP Aspirants",
      summary: "Interactive ward Q&A covering NG-CDF technical bursary allocations, Sabaki water extensions, and neighborhood solar street lighting.",
      featured: false,
      isMajorAnnouncement: false,
      status: "Upcoming"
    },
    {
      id: "evt-rabai-title-clinic",
      title: "Rabai Land Title & Settlement Advocacy Clinic",
      category: "Announcement",
      date: "2027-02-20",
      timeLabel: "9:00 A.M.",
      venue: "Mkomani Community Hall, Rabai",
      constituency: "Rabai",
      ward: "Mwawesa",
      chairpersonOrHost: "Senate Oversight & Legal Aid Desk",
      summary: "Free legal clinic helping Kilifi families review title adjudication paperwork, succession steps, and community land documentation.",
      featured: false,
      isMajorAnnouncement: false,
      status: "Upcoming"
    },
    {
      id: "evt-mtepeni-mobilization",
      title: "Mtepeni & Junju Voter Registration & Chapter Drive",
      category: "Mobilization",
      date: "2027-02-27",
      timeLabel: "1:30 P.M.",
      venue: "Mtwapa Main Stage Hall, Mtepeni",
      constituency: "Kilifi South",
      ward: "Mtepeni",
      chairpersonOrHost: "Ngwatano Kilifi South Chapter",
      summary: "Door-to-door ward member sign-up, storm drainage petition review, and coordination with Mtwapa trader and transport associations.",
      featured: false,
      isMajorAnnouncement: false,
      status: "Upcoming"
    },
    {
      id: "evt-gongoni-salt-belt",
      title: "Gongoni & Adu Ward Community Baraza",
      category: "Baraza",
      date: "2027-03-06",
      timeLabel: "10:00 A.M.",
      venue: "Gongoni Market Grounds",
      constituency: "Magarini",
      ward: "Gongoni",
      chairpersonOrHost: "Ngwatano Magarini Chapter",
      summary: "Community dialogue on dispensary medicine supply, coastal road access, and welfare chapter coordination across Gongoni and Adu.",
      featured: false,
      isMajorAnnouncement: false,
      status: "Upcoming"
    },
    {
      id: "evt-kaloleni-youth-convention",
      title: "Kaloleni Youth Enterprise & Bodaboda Safety Convention",
      category: "Mobilization",
      date: "2027-03-13",
      timeLabel: "10:00 A.M.",
      venue: "Kaloleni Sports Grounds",
      constituency: "Kaloleni",
      ward: "Kaloleni",
      chairpersonOrHost: "Youth Wing & Bodaboda Stage Leads",
      summary: "Countywide stage SACCO alignment, road safety certification briefing, and artisan enterprise fund sign-up for coastal youth.",
      featured: false,
      isMajorAnnouncement: false,
      status: "Upcoming"
    },
    {
      id: "evt-malindi-unity-rally",
      title: "Ngwatano Mid-Year Unity Slate Presentation",
      category: "Ceremony",
      date: "2027-03-27",
      timeLabel: "9:30 A.M.",
      venue: "Alaskan Grounds, Malindi Town",
      constituency: "Malindi",
      ward: "Malindi Town",
      chairpersonOrHost: "Ngwatano County Executive",
      summary: "Countywide assembly presenting the endorsed Ngwatano leadership charter, ward priorities, and cultural performances.",
      featured: true,
      isMajorAnnouncement: true,
      status: "Upcoming"
    },
    {
      id: "evt-county-delegates-audit",
      title: "Countywide Chapter Treasurers & Welfare Audit Assembly",
      category: "Announcement",
      date: "2027-04-10",
      timeLabel: "10:00 A.M.",
      venue: "Kilifi County Hall, Sokoni",
      constituency: "Countywide",
      chairpersonOrHost: "Ngwatano Treasury & Secretariat",
      summary: "Quarterly open review of chapter welfare funds, benevolence disbursements, and updated 35-ward membership registers.",
      featured: false,
      isMajorAnnouncement: false,
      status: "Upcoming"
    }
  ],
  members: [],
  inquiries: [
    {
      id: "end-sen-1",
      aspirantId: "asp-sen-1",
      aspirantName: "Hon. Joseph Munyoki Nzioka",
      inquiryType: "Endorsement Note",
      senderName: "Ngwatano Mariakani Chapter",
      senderRole: "Kaloleni & Rabai Chapter Desk",
      senderPhone: "Mariakani Chapter Desk",
      senderWard: "Mariakani",
      question: "Raised right here in Mariakani, Hon. Munyoki has spoken fearlessly in the Kilifi County Assembly on stalled projects, investment conference accountability, GBV protection, and boy child empowerment. He carries that tested record into the 2027 Senate race.",
      coSignCount: 22,
      status: "Reviewed",
      createdAt: "2026-12-05T15:10:00.000Z"
    }
  ],
  committee: []
};

// src/services/validation.ts
var VALIDATION_LIMITS = {
  idPattern: /^[a-zA-Z0-9_-]+$/,
  idMaxLength: 128,
  slugPattern: /^[a-z0-9-]+$/,
  slugMaxLength: 160,
  isoDatePattern: /^\d{4}-\d{2}-\d{2}$/,
  routePattern: /^\/(?!\/)[a-zA-Z0-9_\-/]*$/,
  emailPattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  safeUrlPattern: /^(\/(?!\/)|https?:\/\/)/i,
  announcementTextMax: 280,
  announcementLinkLabelMax: 60,
  announcementLinkToMax: 120,
  fullNameMax: 140,
  memberNameMax: 120,
  phoneMax: 32,
  inquiryPhoneMax: 40,
  emailMax: 160,
  constituencyMax: 80,
  wardMax: 80,
  taglineMax: 280,
  bioMax: 6e3,
  messageMax: 1200,
  urlMax: 500,
  notesMax: 500,
  questionMax: 1e3,
  eventTitleMax: 180,
  eventSummaryMax: 1200,
  eventVenueMax: 160,
  committeeRoleMax: 120,
  committeeChapterMax: 100,
  committeeRespMax: 500,
  maxGalleryUrls: 10,
  maxCredentials: 15,
  maxManifestoPillars: 12,
  maxPolicyCommitments: 10,
  maxVideos: 20,
  maxCoSignCount: 5e4,
  minPasscodeLength: 8,
  maxPasscodeLength: 128
};
var VALID_SEATS = [
  "Governor",
  "Senator",
  "Women Representative",
  "MP",
  "MCA"
];
var VALID_ENDORSED_STATUSES = [
  "Official Flagbearer",
  "Endorsed",
  "Community Candidate",
  "Archived"
];
var VALID_EVENT_CATEGORIES = [
  "Baraza",
  "Ceremony",
  "Mobilization",
  "Welfare",
  "Announcement"
];
var VALID_EVENT_STATUSES = [
  "Upcoming",
  "Postponed / Updated",
  "Recap"
];
var VALID_MEMBER_ROLES = [
  "General Member",
  "Ward Volunteer",
  "Chama / Group Representative",
  "Event & Baraza Updates",
  "Volunteer Mobilizer",
  "Youth Wing",
  "Women League",
  "Elders Council"
];
var VALID_INQUIRY_STATUSES = [
  "New",
  "Reviewed",
  "Replied/Resolved"
];
var VALID_POLICY_DOMAINS = [
  "water",
  "bursaries",
  "enterprise",
  "health_land",
  "accountability"
];
var VALID_ALIGNMENT_LEVELS = [
  "Primary Mandate",
  "Active Backing",
  "Oversight & Advocacy"
];
function isValidRecordId(id) {
  return typeof id === "string" && id.length >= 1 && id.length <= VALIDATION_LIMITS.idMaxLength && VALIDATION_LIMITS.idPattern.test(id);
}
function isValidAspirantSlug(slug) {
  return typeof slug === "string" && slug.length >= 2 && slug.length <= VALIDATION_LIMITS.slugMaxLength && VALIDATION_LIMITS.slugPattern.test(slug);
}
function isValidInquiryStatus(status) {
  return typeof status === "string" && VALID_INQUIRY_STATUSES.includes(status);
}
function clampText(value, maxLen) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}
function sanitizeSafeUrl(value, maxLen = VALIDATION_LIMITS.urlMax) {
  const candidate = clampText(value, maxLen);
  if (!candidate) return "";
  return VALIDATION_LIMITS.safeUrlPattern.test(candidate) ? candidate : "";
}
function generateRecordId(prefix) {
  const safePrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, "") || "rec";
  const rand = typeof globalThis.crypto !== "undefined" && typeof globalThis.crypto.randomUUID === "function" ? globalThis.crypto.randomUUID().replace(/-/g, "").slice(0, 12) : Math.random().toString(36).slice(2, 10);
  return `${safePrefix}-${Date.now()}-${rand}`.slice(
    0,
    VALIDATION_LIMITS.idMaxLength
  );
}
function asRecord(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}
function sanitizeAnnouncement(rawInput) {
  const raw = asRecord(rawInput);
  const text = clampText(raw.text, VALIDATION_LIMITS.announcementTextMax);
  const linkLabel = clampText(
    raw.linkLabel,
    VALIDATION_LIMITS.announcementLinkLabelMax
  );
  const candidateRoute = clampText(
    raw.linkTo,
    VALIDATION_LIMITS.announcementLinkToMax
  );
  const linkTo = VALIDATION_LIMITS.routePattern.test(candidateRoute) ? candidateRoute : "/events";
  return {
    ok: true,
    data: {
      enabled: Boolean(raw.enabled),
      text,
      linkLabel,
      linkTo
    }
  };
}
function sanitizeMemberRegistration(rawInput) {
  const raw = asRecord(rawInput);
  const id = typeof raw.id === "string" && raw.id.trim() ? raw.id.trim() : generateRecordId("mem");
  if (!isValidRecordId(id)) {
    return { ok: false, error: "Invalid registration ID." };
  }
  const fullName = clampText(raw.fullName, VALIDATION_LIMITS.memberNameMax);
  const phone = clampText(raw.phone, VALIDATION_LIMITS.phoneMax);
  const email = raw.email ? clampText(raw.email, VALIDATION_LIMITS.emailMax) : void 0;
  const constituency = clampText(
    raw.constituency,
    VALIDATION_LIMITS.constituencyMax
  );
  const ward = clampText(raw.ward, VALIDATION_LIMITS.wardMax);
  const notes = raw.notes ? clampText(raw.notes, VALIDATION_LIMITS.notesMax) : void 0;
  const interest = raw.interest;
  if (fullName.length < 2) {
    return { ok: false, error: "Please enter your full name (at least 2 letters)." };
  }
  if (phone.replace(/\D/g, "").length < 7) {
    return { ok: false, error: "Please enter a valid mobile phone number." };
  }
  if (constituency.length < 2 || ward.length < 2) {
    return { ok: false, error: "Please choose your Kilifi constituency and ward." };
  }
  if (email && !VALIDATION_LIMITS.emailPattern.test(email)) {
    return {
      ok: false,
      error: "Please enter a valid email address or leave email blank."
    };
  }
  if (!VALID_MEMBER_ROLES.includes(interest)) {
    return { ok: false, error: "Please choose a valid participation role." };
  }
  return {
    ok: true,
    data: {
      id,
      fullName,
      phone,
      constituency,
      ward,
      interest,
      ...email ? { email } : {},
      ...notes ? { notes } : {}
    }
  };
}
function sanitizeInquiryPayload(rawInput, options = {}) {
  const raw = asRecord(rawInput);
  const id = typeof raw.id === "string" && raw.id.trim() ? raw.id.trim() : generateRecordId("inq");
  if (!isValidRecordId(id) || !isValidRecordId(raw.aspirantId)) {
    return { ok: false, error: "Invalid inquiry reference ID." };
  }
  const inquiryType = raw.inquiryType === "Endorsement Note" ? "Endorsement Note" : "Question";
  const aspirantName = clampText(raw.aspirantName, VALIDATION_LIMITS.fullNameMax);
  const senderName = clampText(raw.senderName, VALIDATION_LIMITS.memberNameMax);
  const senderRole = inquiryType === "Endorsement Note" && raw.senderRole ? clampText(raw.senderRole, VALIDATION_LIMITS.committeeRoleMax) : void 0;
  const senderWard = clampText(raw.senderWard, VALIDATION_LIMITS.wardMax);
  const question = clampText(raw.question, VALIDATION_LIMITS.questionMax);
  const rawPhone = clampText(raw.senderPhone, VALIDATION_LIMITS.inquiryPhoneMax);
  const senderEmail = raw.senderEmail ? clampText(raw.senderEmail, VALIDATION_LIMITS.emailMax) : void 0;
  if (senderName.length < 2) {
    return { ok: false, error: "Please enter your full name." };
  }
  if (senderWard.length < 2) {
    return { ok: false, error: "Please select your Kilifi ward." };
  }
  if (question.length < 3) {
    return { ok: false, error: "Please write at least a short sentence in your message." };
  }
  if (rawPhone.length < 4 && !senderEmail) {
    return { ok: false, error: "Please include a phone number or email address." };
  }
  if (senderEmail && !VALIDATION_LIMITS.emailPattern.test(senderEmail)) {
    return {
      ok: false,
      error: "Please enter a valid email address or leave email blank."
    };
  }
  const status = options.allowStatusOverride && isValidInquiryStatus(raw.status) ? raw.status : "New";
  const coSignCount = options.allowStatusOverride && typeof raw.coSignCount === "number" && Number.isInteger(raw.coSignCount) ? Math.max(0, Math.min(VALIDATION_LIMITS.maxCoSignCount, raw.coSignCount)) : inquiryType === "Endorsement Note" ? 1 : 0;
  return {
    ok: true,
    data: {
      id,
      aspirantId: raw.aspirantId,
      aspirantName: aspirantName.length >= 2 ? aspirantName : "Candidate",
      inquiryType,
      senderName,
      senderPhone: rawPhone.length >= 4 ? rawPhone : "Email provided",
      senderWard,
      question,
      coSignCount,
      status,
      ...senderRole ? { senderRole } : {},
      ...senderEmail ? { senderEmail } : {}
    }
  };
}
function sanitizeVideoPayload(rawInput) {
  const raw = asRecord(rawInput);
  const id = typeof raw.id === "string" && raw.id.trim() ? raw.id.trim() : generateRecordId("vid");
  if (!isValidRecordId(id)) {
    return { ok: false, error: "Invalid video ID." };
  }
  const title = clampText(raw.title, 180);
  const url = sanitizeSafeUrl(raw.url);
  if (title.length < 2) {
    return { ok: false, error: "Video title is required." };
  }
  if (!url) {
    return { ok: false, error: "Please provide a valid video URL starting with https:// or /." };
  }
  const publishedAt = clampText(raw.publishedAt, 32) || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const duration = clampText(raw.duration, 24) || void 0;
  const description = clampText(raw.description, 400) || void 0;
  const thumbnailUrl = sanitizeSafeUrl(raw.thumbnailUrl) || void 0;
  return {
    ok: true,
    data: {
      id,
      title,
      url,
      publishedAt,
      ...duration ? { duration } : {},
      ...description ? { description } : {},
      ...thumbnailUrl ? { thumbnailUrl } : {}
    }
  };
}
function sanitizeAspirantPayload(rawInput) {
  const raw = asRecord(rawInput);
  const id = typeof raw.id === "string" && raw.id.trim() ? raw.id.trim() : generateRecordId("asp");
  if (!isValidRecordId(id)) {
    return { ok: false, error: "Invalid candidate ID." };
  }
  const fullName = clampText(raw.fullName, VALIDATION_LIMITS.fullNameMax);
  const slugSource = clampText(raw.slug, VALIDATION_LIMITS.slugMaxLength) || fullName;
  const slug = slugSource.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, VALIDATION_LIMITS.slugMaxLength);
  if (!isValidAspirantSlug(slug)) {
    return {
      ok: false,
      error: "Candidate URL slug must contain lowercase letters or numbers."
    };
  }
  const tagline = clampText(raw.tagline, VALIDATION_LIMITS.taglineMax);
  const bio = clampText(raw.bio, VALIDATION_LIMITS.bioMax);
  const messageToKilifi = clampText(raw.messageToKilifi, VALIDATION_LIMITS.messageMax);
  if (fullName.length < 2 || tagline.length < 2) {
    return { ok: false, error: "Candidate name and tagline are required." };
  }
  const seat = VALID_SEATS.includes(raw.seat) ? raw.seat : "MP";
  const endorsedStatus = VALID_ENDORSED_STATUSES.includes(
    raw.endorsedStatus
  ) ? raw.endorsedStatus : "Community Candidate";
  const rawPillars = Array.isArray(raw.manifestoPillars) ? raw.manifestoPillars : [];
  const manifestoPillars = rawPillars.slice(0, VALIDATION_LIMITS.maxManifestoPillars).map((item, idx) => {
    const p = asRecord(item);
    return {
      id: clampText(p.id, 64) || `pil-${idx}`,
      title: clampText(p.title, 140) || "Community Priority",
      summary: clampText(p.summary, 400) || "Key local priority."
    };
  });
  const rawVideos = Array.isArray(raw.videos) ? raw.videos : [];
  const videos = [];
  for (const item of rawVideos.slice(0, VALIDATION_LIMITS.maxVideos)) {
    const res = sanitizeVideoPayload(item);
    if (res.ok) {
      videos.push(res.data);
    }
  }
  const rawGallery = Array.isArray(raw.galleryUrls) ? raw.galleryUrls : [];
  const galleryUrls = rawGallery.map((u) => sanitizeSafeUrl(u)).filter(Boolean).slice(0, VALIDATION_LIMITS.maxGalleryUrls);
  const rawCredentials = Array.isArray(raw.credentials) ? raw.credentials : [];
  const credentials = rawCredentials.slice(0, VALIDATION_LIMITS.maxCredentials).map((item) => {
    const c = asRecord(item);
    return {
      label: clampText(c.label, 80),
      value: clampText(c.value, 300)
    };
  }).filter((c) => c.label || c.value);
  const rawCommitments = Array.isArray(raw.policyCommitments) ? raw.policyCommitments : [];
  const policyCommitments = rawCommitments.slice(0, VALIDATION_LIMITS.maxPolicyCommitments).map((item) => {
    const c = asRecord(item);
    const domainId = VALID_POLICY_DOMAINS.includes(c.domainId) ? c.domainId : null;
    const level = VALID_ALIGNMENT_LEVELS.includes(c.level) ? c.level : null;
    if (!domainId || !level) return null;
    return {
      domainId,
      level,
      pledge: clampText(c.pledge, 400),
      wardScope: clampText(c.wardScope, 160),
      deliveryMechanism: clampText(c.deliveryMechanism, 160)
    };
  }).filter((item) => item !== null);
  const ward = clampText(raw.ward, VALIDATION_LIMITS.wardMax) || void 0;
  const homeRoots = clampText(raw.homeRoots, 160) || void 0;
  const phone = clampText(raw.phone, VALIDATION_LIMITS.phoneMax) || void 0;
  const whatsappNumber = clampText(raw.whatsappNumber, VALIDATION_LIMITS.phoneMax) || void 0;
  return {
    ok: true,
    data: {
      id,
      slug,
      fullName,
      seat,
      constituency: clampText(raw.constituency, VALIDATION_LIMITS.constituencyMax) || "Countywide",
      partyOrCoalition: clampText(raw.partyOrCoalition, 140) || "Ngwatano Unity Slate",
      endorsedStatus,
      featured: Boolean(raw.featured),
      tagline,
      bio: bio.length >= 2 ? bio : `${fullName} serves Kilifi County residents.`,
      messageToKilifi: messageToKilifi.length >= 2 ? messageToKilifi : "Working together for Kilifi County.",
      portraitUrl: sanitizeSafeUrl(raw.portraitUrl),
      manifestoPillars,
      videos,
      ...ward ? { ward } : {},
      ...homeRoots ? { homeRoots } : {},
      ...phone ? { phone } : {},
      ...whatsappNumber ? { whatsappNumber } : {},
      ...galleryUrls.length > 0 ? { galleryUrls } : {},
      ...credentials.length > 0 ? { credentials } : {},
      ...policyCommitments.length > 0 ? { policyCommitments } : {}
    }
  };
}
function sanitizeEventPayload(rawInput) {
  const raw = asRecord(rawInput);
  const id = typeof raw.id === "string" && raw.id.trim() ? raw.id.trim() : generateRecordId("evt");
  if (!isValidRecordId(id)) {
    return { ok: false, error: "Invalid event ID." };
  }
  const title = clampText(raw.title, VALIDATION_LIMITS.eventTitleMax);
  const venue = clampText(raw.venue, VALIDATION_LIMITS.eventVenueMax);
  const summary = clampText(raw.summary, VALIDATION_LIMITS.eventSummaryMax);
  const date = clampText(raw.date, 10);
  if (title.length < 2 || venue.length < 2 || summary.length < 2) {
    return {
      ok: false,
      error: "Event title, venue, and description are required."
    };
  }
  if (!VALIDATION_LIMITS.isoDatePattern.test(date)) {
    return { ok: false, error: "Event date must follow YYYY-MM-DD format." };
  }
  const endDateRaw = clampText(raw.endDate, 10);
  const endDate = endDateRaw && VALIDATION_LIMITS.isoDatePattern.test(endDateRaw) && endDateRaw >= date ? endDateRaw : void 0;
  const ward = clampText(raw.ward, VALIDATION_LIMITS.wardMax) || void 0;
  const chairpersonOrHost = clampText(raw.chairpersonOrHost, 140) || void 0;
  const posterUrl = sanitizeSafeUrl(raw.posterUrl) || void 0;
  return {
    ok: true,
    data: {
      id,
      title,
      category: VALID_EVENT_CATEGORIES.includes(
        raw.category
      ) ? raw.category : "Baraza",
      date,
      timeLabel: clampText(raw.timeLabel, 40) || "10:00 A.M.",
      venue,
      constituency: clampText(raw.constituency, VALIDATION_LIMITS.constituencyMax) || "Countywide",
      summary,
      featured: Boolean(raw.featured),
      isMajorAnnouncement: Boolean(raw.isMajorAnnouncement),
      status: VALID_EVENT_STATUSES.includes(
        raw.status
      ) ? raw.status : "Upcoming",
      ...endDate ? { endDate } : {},
      ...ward ? { ward } : {},
      ...chairpersonOrHost ? { chairpersonOrHost } : {},
      ...posterUrl ? { posterUrl } : {}
    }
  };
}
function sanitizeCommitteePayload(rawInput, order) {
  const raw = asRecord(rawInput);
  const id = typeof raw.id === "string" && raw.id.trim() ? raw.id.trim() : generateRecordId("com");
  if (!isValidRecordId(id)) {
    return { ok: false, error: "Invalid committee member ID." };
  }
  const name = clampText(raw.name, VALIDATION_LIMITS.memberNameMax);
  const role = clampText(raw.role, VALIDATION_LIMITS.committeeRoleMax);
  const chapter = clampText(raw.chapter, VALIDATION_LIMITS.committeeChapterMax);
  const responsibility = clampText(
    raw.responsibility,
    VALIDATION_LIMITS.committeeRespMax
  );
  if (name.length < 2 || role.length < 2) {
    return { ok: false, error: "Leader name and role are required." };
  }
  const category = raw.category === "Constituency & Ward Coordinators" ? "Constituency & Ward Coordinators" : "Executive";
  const contact = clampText(raw.contact, 40) || void 0;
  return {
    ok: true,
    data: {
      id,
      name,
      role,
      category,
      chapter: chapter.length >= 2 ? chapter : "Kilifi Countywide",
      responsibility: responsibility.length >= 2 ? responsibility : "Supports Ngwatano community coordination across Kilifi County.",
      order: Math.max(0, Math.min(1e3, Math.trunc(order))),
      ...contact ? { contact } : {}
    }
  };
}

// server/auth.ts
import crypto from "node:crypto";

// server/db.ts
import fs from "node:fs";
import mysql from "mysql2/promise";
var DatabaseUnavailableError = class extends Error {
  code = "DB_UNAVAILABLE";
  status = 503;
  constructor(message = "Database connection is not configured or temporarily unreachable.") {
    super(message);
    this.name = "DatabaseUnavailableError";
  }
};
var pool = null;
var poolSignature = "";
function parseDatabaseUrl(rawUrl) {
  if (!rawUrl) return {};
  try {
    const parsed = new URL(rawUrl);
    if (!parsed.protocol.startsWith("mysql")) return {};
    const portNum = parsed.port ? Number.parseInt(parsed.port, 10) : 3306;
    const dbName = parsed.pathname.replace(/^\/+/, "").trim();
    const sslMode = (parsed.searchParams.get("ssl-mode") ?? parsed.searchParams.get("ssl") ?? "").toLowerCase();
    return {
      host: parsed.hostname.trim(),
      port: Number.isFinite(portNum) && portNum > 0 && portNum <= 65535 ? portNum : 3306,
      database: decodeURIComponent(dbName),
      user: decodeURIComponent(parsed.username),
      password: decodeURIComponent(parsed.password),
      ...sslMode ? { sslEnabled: sslMode !== "disabled" && sslMode !== "false" } : {}
    };
  } catch {
    return {};
  }
}
function readSslCa() {
  const raw = (process.env.DB_SSL_CA ?? "").trim();
  if (!raw) return void 0;
  if (raw.includes("BEGIN CERTIFICATE")) return raw;
  try {
    if (fs.existsSync(raw)) {
      return fs.readFileSync(raw, "utf8");
    }
  } catch {
  }
  return void 0;
}
function readDbConfig() {
  const urlCfg = parseDatabaseUrl((process.env.DATABASE_URL ?? "").trim());
  const host = (process.env.DB_HOST ?? "").trim() || urlCfg.host || "";
  const portRaw = Number.parseInt(
    (process.env.DB_PORT ?? String(urlCfg.port ?? 3306)).trim(),
    10
  );
  const port = Number.isFinite(portRaw) && portRaw > 0 && portRaw <= 65535 ? portRaw : 3306;
  const database = (process.env.DB_NAME ?? "").trim() || urlCfg.database || "";
  const user = (process.env.DB_USER ?? "").trim() || urlCfg.user || "";
  const password = process.env.DB_PASSWORD ?? urlCfg.password ?? "";
  const sslEnv = (process.env.DB_SSL ?? "").trim().toLowerCase();
  const sslEnabled = sslEnv ? sslEnv === "true" : Boolean(urlCfg.sslEnabled);
  const rejectUnauthEnv = (process.env.DB_SSL_REJECT_UNAUTHORIZED ?? "").trim().toLowerCase();
  const sslRejectUnauthorized = rejectUnauthEnv !== "false";
  const sslCa = sslEnabled ? readSslCa() : void 0;
  return {
    host,
    port,
    database,
    user,
    password,
    sslEnabled,
    sslRejectUnauthorized,
    sslCa
  };
}
function isDbConfigured() {
  const cfg = readDbConfig();
  return Boolean(cfg.host && cfg.database && cfg.user);
}
function getPool() {
  if (!isDbConfigured()) {
    throw new DatabaseUnavailableError(
      "MySQL environment variables (DB_HOST, DB_NAME, DB_USER, DB_PASSWORD or DATABASE_URL) are not configured."
    );
  }
  const cfg = readDbConfig();
  const nextSignature = `${cfg.host}:${cfg.port}/${cfg.database}@${cfg.user}:${cfg.sslEnabled ? `ssl-${cfg.sslRejectUnauthorized}-${Boolean(cfg.sslCa)}` : "plain"}`;
  if (!pool || poolSignature !== nextSignature) {
    if (pool) {
      const previousPool = pool;
      setTimeout(() => {
        void previousPool.end().catch(() => {
        });
      }, 1e3).unref();
    }
    pool = mysql.createPool({
      host: cfg.host,
      port: cfg.port,
      database: cfg.database,
      user: cfg.user,
      password: cfg.password,
      waitForConnections: true,
      connectionLimit: 10,
      maxIdle: 5,
      idleTimeout: 6e4,
      queueLimit: 0,
      connectTimeout: 5e3,
      charset: "utf8mb4",
      timezone: "Z",
      dateStrings: true,
      ...cfg.sslEnabled ? {
        ssl: {
          rejectUnauthorized: cfg.sslRejectUnauthorized,
          ...cfg.sslCa ? { ca: cfg.sslCa } : {}
        }
      } : {}
    });
    poolSignature = nextSignature;
  }
  return pool;
}
var CONNECTION_ERROR_CODES = /* @__PURE__ */ new Set([
  "ECONNREFUSED",
  "ECONNRESET",
  "EPIPE",
  "ETIMEDOUT",
  "ENOTFOUND",
  "EHOSTUNREACH",
  "ENETUNREACH",
  "PROTOCOL_CONNECTION_LOST",
  "PROTOCOL_ENQUEUE_AFTER_FATAL_ERROR",
  "ER_ACCESS_DENIED_ERROR",
  "ER_BAD_DB_ERROR",
  "ER_CON_COUNT_ERROR",
  "ER_NO_SUCH_TABLE"
]);
function mapDatabaseError(err) {
  if (err instanceof DatabaseUnavailableError) return err;
  const code = err && typeof err === "object" && "code" in err ? String(err.code ?? "") : "";
  if (CONNECTION_ERROR_CODES.has(code)) {
    if (code === "ER_NO_SUCH_TABLE") {
      return new DatabaseUnavailableError(
        "Database tables are missing. Import server/schema.sql in phpMyAdmin."
      );
    }
    return new DatabaseUnavailableError(
      "Unable to reach the MySQL database right now."
    );
  }
  return err instanceof Error ? err : new Error("Database operation failed.");
}
async function withConnection(fn) {
  const activePool = getPool();
  let conn;
  try {
    conn = await activePool.getConnection();
  } catch (err) {
    throw mapDatabaseError(err);
  }
  try {
    return await fn(conn);
  } catch (err) {
    throw mapDatabaseError(err);
  } finally {
    conn.release();
  }
}
async function withTransaction(fn) {
  return withConnection(async (conn) => {
    await conn.beginTransaction();
    try {
      const result = await fn(conn);
      await conn.commit();
      return result;
    } catch (err) {
      await conn.rollback().catch(() => {
      });
      throw err;
    }
  });
}
async function checkDbConnection() {
  if (!isDbConfigured()) return false;
  try {
    await getPool().query("SELECT 1");
    return true;
  } catch {
    return false;
  }
}
async function closePool() {
  if (pool) {
    const closing = pool;
    pool = null;
    poolSignature = "";
    await closing.end().catch(() => {
    });
  }
}

// server/auth.ts
var ADMIN_COOKIE_NAME = "ngwatano_admin";
var SESSION_TTL_SECONDS = 60 * 60 * 12;
var CLAIM_SETTING_KEY = "admin_passcode_hash";
var EPHEMERAL_SIGNING_SECRET = crypto.randomBytes(32);
var revokedJtis = /* @__PURE__ */ new Map();
var inMemoryClaimedHash = null;
var claimInFlight = false;
var warnedWeakSessionSecret = false;
function getSigningSecret() {
  const configured = (process.env.SESSION_SECRET ?? "").trim();
  if (configured.length >= 16) {
    return crypto.createHash("sha256").update(configured).digest();
  }
  if (process.env.NODE_ENV === "production" && !warnedWeakSessionSecret) {
    warnedWeakSessionSecret = true;
    console.error(
      "[Ngwatano Security Warning] SESSION_SECRET is missing or shorter than 16 characters. Admin sessions will reset whenever Passenger restarts workers."
    );
  }
  return EPHEMERAL_SIGNING_SECRET;
}
function getEnvPasscode() {
  return (process.env.ADMIN_PASSCODE ?? "").trim();
}
function isEnvPasscodeConfigured() {
  return getEnvPasscode().length > 0;
}
function sha256(value) {
  return crypto.createHash("sha256").update(value, "utf8").digest();
}
function timingSafeStringEqual(a, b) {
  return crypto.timingSafeEqual(sha256(a), sha256(b));
}
function hashPasscode(passcode) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(passcode, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}
function verifyPasscodeHash(passcode, encoded) {
  const parts = encoded.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  try {
    const expected = Buffer.from(expectedHex, "hex");
    const actual = crypto.scryptSync(passcode, salt, expected.length);
    return crypto.timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}
async function readStoredPasscodeHash() {
  if (isDbConfigured()) {
    try {
      const [rows] = await getPool().execute(
        "SELECT setting_value FROM app_settings WHERE setting_key = ? LIMIT 1",
        [CLAIM_SETTING_KEY]
      );
      const list = rows;
      const value = list[0]?.setting_value;
      if (typeof value === "string" && value.startsWith("scrypt$")) {
        inMemoryClaimedHash = value;
        return { hash: value, dbError: false };
      }
      return { hash: null, dbError: false };
    } catch {
      return { hash: null, dbError: true };
    }
  }
  return { hash: inMemoryClaimedHash, dbError: false };
}
async function isAdminSetupRequired() {
  if (isEnvPasscodeConfigured()) return false;
  if (!isDbConfigured() && process.env.NODE_ENV === "production") {
    return false;
  }
  const { hash, dbError } = await readStoredPasscodeHash();
  if (dbError) return false;
  return !hash;
}
async function claimInitialAdminPasscode(passcode) {
  if (isEnvPasscodeConfigured()) {
    return {
      ok: false,
      status: 409,
      error: "Admin passcode is already configured on the server."
    };
  }
  if (!isDbConfigured() && process.env.NODE_ENV === "production") {
    return {
      ok: false,
      status: 503,
      error: "Configure MySQL database settings or set ADMIN_PASSCODE in HostAfrica environment variables before claiming admin access."
    };
  }
  if (typeof passcode !== "string" || passcode.length < VALIDATION_LIMITS.minPasscodeLength || passcode.length > VALIDATION_LIMITS.maxPasscodeLength) {
    return {
      ok: false,
      status: 400,
      error: `Choose an admin passcode between ${VALIDATION_LIMITS.minPasscodeLength} and ${VALIDATION_LIMITS.maxPasscodeLength} characters.`
    };
  }
  if (claimInFlight) {
    return {
      ok: false,
      status: 409,
      error: "Admin setup is already in progress."
    };
  }
  claimInFlight = true;
  try {
    const { hash: existing, dbError } = await readStoredPasscodeHash();
    if (existing) {
      return {
        ok: false,
        status: 409,
        error: "An admin passcode has already been claimed. Please sign in."
      };
    }
    if (dbError) {
      return {
        ok: false,
        status: 503,
        error: "Database is currently unreachable. Please try setting up the admin passcode again once connected."
      };
    }
    const encoded = hashPasscode(passcode);
    if (isDbConfigured()) {
      try {
        const [result] = await getPool().execute(
          "INSERT IGNORE INTO app_settings (setting_key, setting_value) VALUES (?, ?)",
          [CLAIM_SETTING_KEY, encoded]
        );
        const affected = result.affectedRows ?? 0;
        if (affected === 0) {
          return {
            ok: false,
            status: 409,
            error: "An admin passcode has already been claimed. Please sign in."
          };
        }
        inMemoryClaimedHash = encoded;
        return { ok: true };
      } catch (err) {
        const mapped = mapDatabaseError(err);
        return {
          ok: false,
          status: 503,
          error: mapped instanceof DatabaseUnavailableError ? mapped.message : "Could not save the admin passcode because the database is unavailable."
        };
      }
    }
    if (inMemoryClaimedHash) {
      return {
        ok: false,
        status: 409,
        error: "An admin passcode has already been claimed. Please sign in."
      };
    }
    inMemoryClaimedHash = encoded;
    return { ok: true };
  } finally {
    claimInFlight = false;
  }
}
async function verifyAdminPasscode(passcode) {
  if (typeof passcode !== "string" || passcode.length === 0) return false;
  const envPasscode = getEnvPasscode();
  if (envPasscode.length > 0) {
    return timingSafeStringEqual(passcode, envPasscode);
  }
  const { hash: stored, dbError } = await readStoredPasscodeHash();
  if (dbError) {
    throw new DatabaseUnavailableError(
      "Unable to verify admin passcode because the MySQL database is unreachable."
    );
  }
  if (!stored) return false;
  return verifyPasscodeHash(passcode, stored);
}
function base64UrlEncode(input) {
  return Buffer.from(input).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function base64UrlDecode(input) {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - padded.length % 4) % 4;
  return Buffer.from(padded + "=".repeat(padLen), "base64");
}
function pruneRevokedTokens() {
  const now = Date.now();
  for (const [jti, expMs] of revokedJtis.entries()) {
    if (expMs <= now) revokedJtis.delete(jti);
  }
}
function issueSessionToken() {
  const nowSec = Math.floor(Date.now() / 1e3);
  const payload = {
    role: "admin",
    jti: crypto.randomBytes(16).toString("hex"),
    iat: nowSec,
    exp: nowSec + SESSION_TTL_SECONDS
  };
  const headerB64 = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payloadB64 = base64UrlEncode(JSON.stringify(payload));
  const signingInput = `${headerB64}.${payloadB64}`;
  const sig = crypto.createHmac("sha256", getSigningSecret()).update(signingInput).digest();
  return {
    token: `${signingInput}.${base64UrlEncode(sig)}`,
    expiresAt: new Date(payload.exp * 1e3).toISOString()
  };
}
function verifySessionToken(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [headerB64, payloadB64, sigB64] = parts;
  if (!headerB64 || !payloadB64 || !sigB64) return null;
  try {
    const signingInput = `${headerB64}.${payloadB64}`;
    const expectedSig = crypto.createHmac("sha256", getSigningSecret()).update(signingInput).digest();
    const actualSig = base64UrlDecode(sigB64);
    if (expectedSig.length !== actualSig.length || !crypto.timingSafeEqual(expectedSig, actualSig)) {
      return null;
    }
    const header = JSON.parse(
      base64UrlDecode(headerB64).toString("utf8")
    );
    if (header.alg !== "HS256" || header.typ !== "JWT") {
      return null;
    }
    const payload = JSON.parse(
      base64UrlDecode(payloadB64).toString("utf8")
    );
    if (payload.role !== "admin" || typeof payload.jti !== "string" || typeof payload.exp !== "number") {
      return null;
    }
    pruneRevokedTokens();
    if (revokedJtis.has(payload.jti)) return null;
    if (payload.exp * 1e3 <= Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}
function revokeSessionToken(token) {
  const payload = verifySessionToken(token);
  if (!payload) return;
  revokedJtis.set(payload.jti, payload.exp * 1e3);
}
function parseCookieHeader(header) {
  const out = {};
  if (!header) return out;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (!key) continue;
    try {
      out[key] = decodeURIComponent(val);
    } catch {
    }
  }
  return out;
}
function extractAuthToken(req) {
  const authHeader = req.get("authorization");
  if (authHeader && authHeader.toLowerCase().startsWith("bearer ")) {
    const token = authHeader.slice(7).trim();
    if (token) return { token, source: "bearer" };
  }
  const cookies = parseCookieHeader(req.get("cookie"));
  if (cookies[ADMIN_COOKIE_NAME]) {
    return { token: cookies[ADMIN_COOKIE_NAME], source: "cookie" };
  }
  return { token: null, source: null };
}
function isRequestHttps(req) {
  if (req.secure) return true;
  const forwardedProto = (req.get("x-forwarded-proto") ?? "").split(",")[0]?.trim().toLowerCase();
  return forwardedProto === "https";
}
function buildCookieAttributes(req, maxAge) {
  const isHttps = isRequestHttps(req);
  const isIframe = (req.get("sec-fetch-dest") ?? "").toLowerCase() === "iframe";
  if (isHttps && isIframe) {
    return `Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=None; Partitioned`;
  }
  if (isHttps) {
    return `Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;
  }
  return `Path=/; Max-Age=${maxAge}; HttpOnly; SameSite=Lax`;
}
function setAdminSessionCookie(req, res, token) {
  res.append(
    "Set-Cookie",
    `${ADMIN_COOKIE_NAME}=${encodeURIComponent(token)}; ${buildCookieAttributes(
      req,
      SESSION_TTL_SECONDS
    )}`
  );
}
function clearAdminSessionCookie(req, res) {
  res.append(
    "Set-Cookie",
    `${ADMIN_COOKIE_NAME}=; ${buildCookieAttributes(req, 0)}`
  );
}
function isSafeCookieMutationOrigin(req) {
  const origin = req.get("origin");
  const directHost = (req.get("host") ?? "").trim().toLowerCase();
  const forwardedHost = (req.get("x-forwarded-host") ?? "").split(",")[0]?.trim().toLowerCase();
  if (origin) {
    try {
      const originHost = new URL(origin).host.toLowerCase();
      if (directHost && originHost === directHost) return true;
      if (forwardedHost && originHost === forwardedHost) return true;
      return false;
    } catch {
      return false;
    }
  }
  return Boolean(req.get("x-requested-with"));
}
function isRequestAuthenticated(req) {
  const { token } = extractAuthToken(req);
  return verifySessionToken(token) !== null;
}
function requireAdmin(req, res, next) {
  const { token, source } = extractAuthToken(req);
  const payload = verifySessionToken(token);
  if (!payload) {
    res.status(401).json({ error: "Admin sign-in is required." });
    return;
  }
  const isMutating = !["GET", "HEAD", "OPTIONS"].includes(req.method.toUpperCase());
  if (source === "cookie" && isMutating && !isSafeCookieMutationOrigin(req)) {
    res.status(403).json({ error: "Cross-site request blocked." });
    return;
  }
  next();
}

// server/rateLimit.ts
var MAX_BUCKETS = 1e4;
var buckets = /* @__PURE__ */ new Map();
var lastPruneAt = Date.now();
function pruneExpired(now) {
  if (now - lastPruneAt < 6e4 && buckets.size < MAX_BUCKETS) return;
  lastPruneAt = now;
  for (const [key, entry] of buckets.entries()) {
    if (entry.resetAt <= now) {
      buckets.delete(key);
    }
  }
  if (buckets.size >= MAX_BUCKETS) {
    const excess = buckets.size - Math.floor(MAX_BUCKETS * 0.8);
    let removed = 0;
    for (const key of buckets.keys()) {
      buckets.delete(key);
      removed += 1;
      if (removed >= excess) break;
    }
  }
}
function getClientIp(req) {
  const ip = req.ip || req.socket?.remoteAddress || "unknown";
  return String(ip).slice(0, 64);
}
function createRateLimiter(options) {
  return (req, res, next) => {
    const now = Date.now();
    pruneExpired(now);
    const key = `${options.name}:${getClientIp(req)}`;
    const existing = buckets.get(key);
    if (!existing || existing.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + options.windowMs });
      next();
      return;
    }
    existing.count += 1;
    if (existing.count > options.max) {
      const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1e3));
      res.setHeader("Retry-After", String(retryAfterSec));
      res.status(429).json({
        error: options.message ?? "Too many requests. Please wait a few minutes and try again."
      });
      return;
    }
    next();
  };
}
function isHoneypotTriggered(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return false;
  const record = body;
  const trapFields = ["website", "companyUrl", "hp_field"];
  return trapFields.some((field) => {
    const val = record[field];
    return typeof val === "string" && val.trim().length > 0;
  });
}

// server/repository.ts
var HttpError = class extends Error {
  status;
  constructor(status, message) {
    super(message);
    this.status = status;
    this.name = "HttpError";
  }
};
function isDuplicateEntryError(err) {
  return Boolean(
    err && typeof err === "object" && "code" in err && String(err.code) === "ER_DUP_ENTRY"
  );
}
var PRIMARY_ANNOUNCEMENT_ID = "primary";
var SEED_META_KEY = "seed_meta";
var SEED_ASPIRANT_ORDER = new Map(
  SEED_DATABASE.aspirants.map((a, idx) => [a.id, idx])
);
var SEED_EVENT_ORDER = new Map(
  SEED_DATABASE.events.map((e, idx) => [e.id, idx])
);
function parseJsonColumn(value, fallback) {
  if (value === null || value === void 0) return fallback;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return fallback;
    try {
      return JSON.parse(trimmed);
    } catch {
      return fallback;
    }
  }
  return value;
}
function toMysqlDateTime(isoOrDate) {
  const date = isoOrDate ? new Date(isoOrDate) : /* @__PURE__ */ new Date();
  const safe = Number.isNaN(date.getTime()) ? /* @__PURE__ */ new Date() : date;
  return safe.toISOString().slice(0, 19).replace("T", " ");
}
function fromMysqlDateTime(value) {
  if (value instanceof Date) {
    return value.toISOString();
  }
  if (typeof value === "string" && value.trim()) {
    const trimmed = value.trim();
    if (trimmed.includes("T")) return trimmed;
    return `${trimmed.replace(" ", "T")}Z`;
  }
  return (/* @__PURE__ */ new Date()).toISOString();
}
function fromMysqlDate(value) {
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }
  if (typeof value === "string" && value.trim()) {
    return value.trim().slice(0, 10);
  }
  return (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
}
function mapVideoRow(row) {
  return {
    id: String(row.id),
    aspirantId: String(row.aspirant_id),
    ...row.aspirant_name ? { aspirantName: String(row.aspirant_name) } : {},
    title: String(row.title),
    url: String(row.url),
    publishedAt: String(row.published_at),
    ...row.duration ? { duration: String(row.duration) } : {},
    ...row.description ? { description: String(row.description) } : {},
    ...row.thumbnail_url ? { thumbnailUrl: String(row.thumbnail_url) } : {}
  };
}
function mapAspirantRow(row, videos) {
  const galleryUrls = parseJsonColumn(row.gallery_urls, null);
  const credentials = parseJsonColumn(
    row.credentials,
    null
  );
  const manifestoPillars = parseJsonColumn(
    row.manifesto_pillars,
    []
  );
  const policyCommitments = parseJsonColumn(
    row.policy_commitments,
    null
  );
  return {
    id: String(row.id),
    slug: String(row.slug),
    fullName: String(row.full_name),
    seat: String(row.seat),
    constituency: String(row.constituency),
    ...row.ward ? { ward: String(row.ward) } : {},
    ...row.home_roots ? { homeRoots: String(row.home_roots) } : {},
    partyOrCoalition: String(row.party_or_coalition),
    endorsedStatus: String(row.endorsed_status),
    featured: Boolean(row.featured),
    tagline: String(row.tagline),
    bio: String(row.bio),
    messageToKilifi: String(row.message_to_kilifi),
    portraitUrl: String(row.portrait_url ?? ""),
    ...galleryUrls && galleryUrls.length > 0 ? { galleryUrls } : {},
    ...credentials && credentials.length > 0 ? { credentials } : {},
    ...row.phone ? { phone: String(row.phone) } : {},
    ...row.whatsapp_number ? { whatsappNumber: String(row.whatsapp_number) } : {},
    manifestoPillars: Array.isArray(manifestoPillars) ? manifestoPillars : [],
    ...policyCommitments && policyCommitments.length > 0 ? { policyCommitments } : {},
    videos,
    createdAt: fromMysqlDateTime(row.created_at)
  };
}
function mapEventRow(row) {
  return {
    id: String(row.id),
    title: String(row.title),
    category: String(row.category),
    date: fromMysqlDate(row.event_date),
    ...row.end_date ? { endDate: fromMysqlDate(row.end_date) } : {},
    timeLabel: String(row.time_label),
    venue: String(row.venue),
    constituency: String(row.constituency),
    ...row.ward ? { ward: String(row.ward) } : {},
    ...row.chairperson_or_host ? { chairpersonOrHost: String(row.chairperson_or_host) } : {},
    summary: String(row.summary),
    ...row.poster_url ? { posterUrl: String(row.poster_url) } : {},
    featured: Boolean(row.featured),
    isMajorAnnouncement: Boolean(row.is_major_announcement),
    status: String(row.status)
  };
}
function mapCommitteeRow(row) {
  return {
    id: String(row.id),
    name: String(row.name),
    role: String(row.role),
    category: row.category === "Constituency & Ward Coordinators" ? "Constituency & Ward Coordinators" : "Executive",
    chapter: String(row.chapter),
    ...row.contact ? { contact: String(row.contact) } : {},
    responsibility: String(row.responsibility)
  };
}
function mapRegistrationRow(row) {
  return {
    id: String(row.id),
    fullName: String(row.full_name),
    phone: String(row.phone),
    ...row.email ? { email: String(row.email) } : {},
    constituency: String(row.constituency),
    ward: String(row.ward),
    interest: String(row.interest),
    ...row.notes ? { notes: String(row.notes) } : {},
    createdAt: fromMysqlDateTime(row.created_at)
  };
}
function mapInquiryRow(row, includePrivateContact) {
  return {
    id: String(row.id),
    aspirantId: String(row.aspirant_id),
    aspirantName: String(row.aspirant_name),
    inquiryType: row.inquiry_type === "Endorsement Note" ? "Endorsement Note" : "Question",
    senderName: String(row.sender_name),
    ...row.sender_role ? { senderRole: String(row.sender_role) } : {},
    senderPhone: includePrivateContact ? String(row.sender_phone ?? "") : "",
    ...includePrivateContact && row.sender_email ? { senderEmail: String(row.sender_email) } : {},
    senderWard: String(row.sender_ward),
    question: String(row.question),
    coSignCount: Number(row.co_sign_count ?? 0),
    status: String(row.status),
    createdAt: fromMysqlDateTime(row.created_at)
  };
}
async function execQuery(conn, sql, params = []) {
  try {
    const target = conn ?? getPool();
    const [rows] = await target.execute(sql, params);
    return rows;
  } catch (err) {
    throw mapDatabaseError(err);
  }
}
async function listAspirants(conn = null) {
  const [aspRows, vidRows] = await Promise.all([
    execQuery(
      conn,
      `SELECT id, slug, full_name, seat, constituency, ward, home_roots,
              party_or_coalition, endorsed_status, featured, tagline, bio,
              message_to_kilifi, portrait_url, gallery_urls, credentials,
              phone, whatsapp_number, manifesto_pillars, policy_commitments,
              sort_order, created_at
       FROM aspirants
       ORDER BY sort_order ASC, created_at DESC
       LIMIT 500`
    ),
    execQuery(
      conn,
      `SELECT id, aspirant_id, title, url, published_at, duration, description, thumbnail_url, sort_order
       FROM videos
       ORDER BY sort_order ASC, created_at DESC
       LIMIT 2000`
    )
  ]);
  const videosByAspirant = /* @__PURE__ */ new Map();
  for (const row of vidRows) {
    const mapped = mapVideoRow(row);
    const { aspirantId, aspirantName: _name, ...plainVideo } = mapped;
    const list = videosByAspirant.get(aspirantId) ?? [];
    list.push(plainVideo);
    videosByAspirant.set(aspirantId, list);
  }
  return aspRows.map(
    (row) => mapAspirantRow(row, videosByAspirant.get(String(row.id)) ?? [])
  );
}
async function getAspirantByIdOrSlug(idOrSlug) {
  const rows = await execQuery(
    null,
    `SELECT id, slug, full_name, seat, constituency, ward, home_roots,
            party_or_coalition, endorsed_status, featured, tagline, bio,
            message_to_kilifi, portrait_url, gallery_urls, credentials,
            phone, whatsapp_number, manifesto_pillars, policy_commitments,
            sort_order, created_at
     FROM aspirants
     WHERE id = ? OR slug = ?
     LIMIT 1`,
    [idOrSlug, idOrSlug]
  );
  const row = rows[0];
  if (!row) return null;
  const vidRows = await execQuery(
    null,
    `SELECT id, aspirant_id, title, url, published_at, duration, description, thumbnail_url
     FROM videos
     WHERE aspirant_id = ?
     ORDER BY sort_order ASC, created_at DESC
     LIMIT 100`,
    [String(row.id)]
  );
  const videos = vidRows.map((v) => {
    const { aspirantId: _aid, aspirantName: _aname, ...plain } = mapVideoRow(v);
    return plain;
  });
  return mapAspirantRow(row, videos);
}
async function upsertAspirant(rawInput, createdAtIso) {
  const validated = sanitizeAspirantPayload(rawInput);
  if (!validated.ok) {
    throw new HttpError(400, validated.error);
  }
  const clean = validated.data;
  const sortOrder = SEED_ASPIRANT_ORDER.get(clean.id) ?? 1e3;
  const createdAtSql = toMysqlDateTime(createdAtIso);
  try {
    return await withTransaction(async (conn) => {
      await upsertAspirantOnConn(
        conn,
        clean,
        sortOrder,
        createdAtSql,
        false,
        true
      );
      await markCatalogManaged(conn);
      const rows = await execQuery(
        conn,
        `SELECT id, slug, full_name, seat, constituency, ward, home_roots,
                party_or_coalition, endorsed_status, featured, tagline, bio,
                message_to_kilifi, portrait_url, gallery_urls, credentials,
                phone, whatsapp_number, manifesto_pillars, policy_commitments,
                sort_order, created_at
         FROM aspirants WHERE id = ? LIMIT 1`,
        [clean.id]
      );
      return mapAspirantRow(rows[0], clean.videos);
    });
  } catch (err) {
    if (isDuplicateEntryError(err)) {
      throw new HttpError(
        409,
        "Another candidate already uses that URL slug. Please choose a different slug or name."
      );
    }
    throw err;
  }
}
async function upsertAspirantOnConn(conn, clean, sortOrder, createdAtSql, replaceMissingOnly, preserveExistingOrder = false) {
  if (replaceMissingOnly) {
    const [existing] = await conn.execute(
      "SELECT id FROM aspirants WHERE id = ? LIMIT 1",
      [clean.id]
    );
    if (existing.length > 0) return;
  }
  if (clean.videos.length > 0) {
    const videoIds = clean.videos.map((v) => v.id);
    const placeholders = videoIds.map(() => "?").join(", ");
    const [conflicts] = await conn.execute(
      `SELECT id FROM videos WHERE id IN (${placeholders}) AND aspirant_id <> ? LIMIT 1`,
      [...videoIds, clean.id]
    );
    if (conflicts.length > 0) {
      throw new HttpError(
        409,
        "One or more video IDs already belong to another candidate."
      );
    }
  }
  const sortOrderUpdateClause = preserveExistingOrder ? "" : "\n      sort_order = VALUES(sort_order),";
  await conn.execute(
    `INSERT INTO aspirants (
      id, slug, full_name, seat, constituency, ward, home_roots,
      party_or_coalition, endorsed_status, featured, tagline, bio,
      message_to_kilifi, portrait_url, gallery_urls, credentials,
      phone, whatsapp_number, manifesto_pillars, policy_commitments,
      sort_order, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP())
    ON DUPLICATE KEY UPDATE
      slug = VALUES(slug),
      full_name = VALUES(full_name),
      seat = VALUES(seat),
      constituency = VALUES(constituency),
      ward = VALUES(ward),
      home_roots = VALUES(home_roots),
      party_or_coalition = VALUES(party_or_coalition),
      endorsed_status = VALUES(endorsed_status),
      featured = VALUES(featured),
      tagline = VALUES(tagline),
      bio = VALUES(bio),
      message_to_kilifi = VALUES(message_to_kilifi),
      portrait_url = VALUES(portrait_url),
      gallery_urls = VALUES(gallery_urls),
      credentials = VALUES(credentials),
      phone = VALUES(phone),
      whatsapp_number = VALUES(whatsapp_number),
      manifesto_pillars = VALUES(manifesto_pillars),
      policy_commitments = VALUES(policy_commitments),${sortOrderUpdateClause}
      updated_at = UTC_TIMESTAMP()`,
    [
      clean.id,
      clean.slug,
      clean.fullName,
      clean.seat,
      clean.constituency,
      clean.ward ?? null,
      clean.homeRoots ?? null,
      clean.partyOrCoalition,
      clean.endorsedStatus,
      clean.featured ? 1 : 0,
      clean.tagline,
      clean.bio,
      clean.messageToKilifi,
      clean.portraitUrl,
      clean.galleryUrls ? JSON.stringify(clean.galleryUrls) : null,
      clean.credentials ? JSON.stringify(clean.credentials) : null,
      clean.phone ?? null,
      clean.whatsappNumber ?? null,
      JSON.stringify(clean.manifestoPillars),
      clean.policyCommitments ? JSON.stringify(clean.policyCommitments) : null,
      sortOrder,
      createdAtSql
    ]
  );
  await conn.execute("DELETE FROM videos WHERE aspirant_id = ?", [clean.id]);
  for (let i = 0; i < clean.videos.length; i += 1) {
    const v = clean.videos[i];
    await conn.execute(
      `INSERT INTO videos (
        id, aspirant_id, title, url, published_at, duration, description, thumbnail_url, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        title = VALUES(title),
        url = VALUES(url),
        published_at = VALUES(published_at),
        duration = VALUES(duration),
        description = VALUES(description),
        thumbnail_url = VALUES(thumbnail_url),
        sort_order = VALUES(sort_order),
        updated_at = UTC_TIMESTAMP()`,
      [
        v.id,
        clean.id,
        v.title,
        v.url,
        v.publishedAt,
        v.duration ?? null,
        v.description ?? null,
        v.thumbnailUrl ?? null,
        i
      ]
    );
  }
}
async function deleteAspirant(id) {
  return withTransaction(async (conn) => {
    const [res] = await conn.execute(
      "DELETE FROM aspirants WHERE id = ?",
      [id]
    );
    await markCatalogManaged(conn);
    return res.affectedRows > 0;
  });
}
async function listVideos(aspirantId) {
  if (aspirantId) {
    const rows2 = await execQuery(
      null,
      `SELECT v.id, v.aspirant_id, a.full_name AS aspirant_name, v.title, v.url,
              v.published_at, v.duration, v.description, v.thumbnail_url
       FROM videos v
       LEFT JOIN aspirants a ON a.id = v.aspirant_id
       WHERE v.aspirant_id = ?
       ORDER BY v.sort_order ASC, v.created_at DESC
       LIMIT 200`,
      [aspirantId]
    );
    return rows2.map(mapVideoRow);
  }
  const rows = await execQuery(
    null,
    `SELECT v.id, v.aspirant_id, a.full_name AS aspirant_name, v.title, v.url,
            v.published_at, v.duration, v.description, v.thumbnail_url
     FROM videos v
     LEFT JOIN aspirants a ON a.id = v.aspirant_id
     ORDER BY v.published_at DESC, v.created_at DESC
     LIMIT 1000`
  );
  return rows.map(mapVideoRow);
}
async function createVideo(aspirantId, rawVideo) {
  const validated = sanitizeVideoPayload(rawVideo);
  if (!validated.ok) {
    throw new HttpError(400, validated.error);
  }
  const clean = validated.data;
  try {
    return await withTransaction(async (conn) => {
      const [aspRows] = await conn.execute(
        "SELECT id FROM aspirants WHERE id = ? LIMIT 1",
        [aspirantId]
      );
      if (aspRows.length === 0) {
        throw new HttpError(404, "Target aspirant was not found.");
      }
      const [countRows] = await conn.execute(
        "SELECT COUNT(*) AS total FROM videos WHERE aspirant_id = ?",
        [aspirantId]
      );
      if (Number(countRows[0]?.total ?? 0) >= VALIDATION_LIMITS.maxVideos) {
        throw new HttpError(
          400,
          `Each aspirant can have at most ${VALIDATION_LIMITS.maxVideos} videos.`
        );
      }
      await conn.execute(
        "UPDATE videos SET sort_order = sort_order + 1 WHERE aspirant_id = ?",
        [aspirantId]
      );
      await conn.execute(
        `INSERT INTO videos (
          id, aspirant_id, title, url, published_at, duration, description, thumbnail_url, sort_order
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)`,
        [
          clean.id,
          aspirantId,
          clean.title,
          clean.url,
          clean.publishedAt,
          clean.duration ?? null,
          clean.description ?? null,
          clean.thumbnailUrl ?? null
        ]
      );
      return { ...clean, aspirantId };
    });
  } catch (err) {
    if (isDuplicateEntryError(err)) {
      throw new HttpError(409, "A video with this ID already exists.");
    }
    throw err;
  }
}
async function updateVideo(videoId, rawVideo, aspirantId) {
  const payload = rawVideo && typeof rawVideo === "object" ? { ...rawVideo, id: videoId } : { id: videoId };
  const validated = sanitizeVideoPayload(payload);
  if (!validated.ok) {
    throw new HttpError(400, validated.error);
  }
  const clean = validated.data;
  return withConnection(async (conn) => {
    const [existingRows] = await conn.execute(
      "SELECT aspirant_id FROM videos WHERE id = ? LIMIT 1",
      [videoId]
    );
    if (existingRows.length === 0) {
      throw new HttpError(404, "Video not found.");
    }
    const targetAspirantId = aspirantId || String(existingRows[0].aspirant_id);
    if (aspirantId) {
      const [aspRows] = await conn.execute(
        "SELECT id FROM aspirants WHERE id = ? LIMIT 1",
        [aspirantId]
      );
      if (aspRows.length === 0) {
        throw new HttpError(404, "Target aspirant was not found.");
      }
    }
    await conn.execute(
      `UPDATE videos
       SET aspirant_id = ?, title = ?, url = ?, published_at = ?,
           duration = ?, description = ?, thumbnail_url = ?, updated_at = UTC_TIMESTAMP()
       WHERE id = ?`,
      [
        targetAspirantId,
        clean.title,
        clean.url,
        clean.publishedAt,
        clean.duration ?? null,
        clean.description ?? null,
        clean.thumbnailUrl ?? null,
        videoId
      ]
    );
    return { ...clean, aspirantId: targetAspirantId };
  });
}
async function deleteVideo(videoId) {
  return withConnection(async (conn) => {
    const [res] = await conn.execute(
      "DELETE FROM videos WHERE id = ?",
      [videoId]
    );
    return res.affectedRows > 0;
  });
}
async function listEvents(conn = null) {
  const rows = await execQuery(
    conn,
    `SELECT id, title, category, event_date, end_date, time_label, venue,
            constituency, ward, chairperson_or_host, summary, poster_url,
            featured, is_major_announcement, status, sort_order
     FROM events
     ORDER BY sort_order ASC, event_date ASC
     LIMIT 500`
  );
  return rows.map(mapEventRow);
}
async function upsertEventOnConn(conn, clean, replaceMissingOnly, preserveExistingOrder = false) {
  if (replaceMissingOnly) {
    const [existing] = await conn.execute(
      "SELECT id FROM events WHERE id = ? LIMIT 1",
      [clean.id]
    );
    if (existing.length > 0) return;
  }
  const sortOrder = SEED_EVENT_ORDER.get(clean.id) ?? 1e3;
  const sortOrderUpdateClause = preserveExistingOrder ? "" : "\n      sort_order = VALUES(sort_order),";
  await conn.execute(
    `INSERT INTO events (
      id, title, category, event_date, end_date, time_label, venue,
      constituency, ward, chairperson_or_host, summary, poster_url,
      featured, is_major_announcement, status, sort_order, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP())
    ON DUPLICATE KEY UPDATE
      title = VALUES(title),
      category = VALUES(category),
      event_date = VALUES(event_date),
      end_date = VALUES(end_date),
      time_label = VALUES(time_label),
      venue = VALUES(venue),
      constituency = VALUES(constituency),
      ward = VALUES(ward),
      chairperson_or_host = VALUES(chairperson_or_host),
      summary = VALUES(summary),
      poster_url = VALUES(poster_url),
      featured = VALUES(featured),
      is_major_announcement = VALUES(is_major_announcement),
      status = VALUES(status),${sortOrderUpdateClause}
      updated_at = UTC_TIMESTAMP()`,
    [
      clean.id,
      clean.title,
      clean.category,
      clean.date,
      clean.endDate ?? null,
      clean.timeLabel,
      clean.venue,
      clean.constituency,
      clean.ward ?? null,
      clean.chairpersonOrHost ?? null,
      clean.summary,
      clean.posterUrl ?? null,
      clean.featured ? 1 : 0,
      clean.isMajorAnnouncement ? 1 : 0,
      clean.status,
      sortOrder
    ]
  );
}
async function upsertEvent(rawInput) {
  const validated = sanitizeEventPayload(rawInput);
  if (!validated.ok) {
    throw new HttpError(400, validated.error);
  }
  return withTransaction(async (conn) => {
    await upsertEventOnConn(conn, validated.data, false, true);
    await markCatalogManaged(conn);
    return validated.data;
  });
}
async function deleteEvent(id) {
  return withTransaction(async (conn) => {
    const [res] = await conn.execute(
      "DELETE FROM events WHERE id = ?",
      [id]
    );
    await markCatalogManaged(conn);
    return res.affectedRows > 0;
  });
}
async function getAnnouncement(conn = null) {
  const rows = await execQuery(
    conn,
    `SELECT enabled, text, link_label, link_to
     FROM announcements
     WHERE id = ?
     LIMIT 1`,
    [PRIMARY_ANNOUNCEMENT_ID]
  );
  const row = rows[0];
  if (!row) return null;
  return {
    enabled: Boolean(row.enabled),
    text: String(row.text ?? ""),
    linkLabel: String(row.link_label ?? "View Schedule"),
    linkTo: String(row.link_to ?? "/events")
  };
}
async function saveAnnouncement(rawInput) {
  const validated = sanitizeAnnouncement(rawInput);
  if (!validated.ok) {
    throw new HttpError(400, validated.error);
  }
  const clean = validated.data;
  await withConnection(async (conn) => {
    await conn.execute(
      `INSERT INTO announcements (id, enabled, text, link_label, link_to, updated_at)
       VALUES (?, ?, ?, ?, ?, UTC_TIMESTAMP())
       ON DUPLICATE KEY UPDATE
         enabled = VALUES(enabled),
         text = VALUES(text),
         link_label = VALUES(link_label),
         link_to = VALUES(link_to),
         updated_at = UTC_TIMESTAMP()`,
      [
        PRIMARY_ANNOUNCEMENT_ID,
        clean.enabled ? 1 : 0,
        clean.text,
        clean.linkLabel,
        clean.linkTo
      ]
    );
  });
  return clean;
}
async function listCommittee(conn = null) {
  const rows = await execQuery(
    conn,
    `SELECT id, name, role, category, chapter, contact, responsibility, sort_order
     FROM committee_members
     ORDER BY sort_order ASC, created_at ASC
     LIMIT 500`
  );
  return rows.map(mapCommitteeRow);
}
async function upsertCommitteeOnConn(conn, clean, replaceMissingOnly) {
  if (replaceMissingOnly) {
    const [existing] = await conn.execute(
      "SELECT id FROM committee_members WHERE id = ? LIMIT 1",
      [clean.id]
    );
    if (existing.length > 0) return;
  }
  await conn.execute(
    `INSERT INTO committee_members (
      id, name, role, category, chapter, contact, responsibility, sort_order, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP())
    ON DUPLICATE KEY UPDATE
      name = VALUES(name),
      role = VALUES(role),
      category = VALUES(category),
      chapter = VALUES(chapter),
      contact = VALUES(contact),
      responsibility = VALUES(responsibility),
      sort_order = VALUES(sort_order),
      updated_at = UTC_TIMESTAMP()`,
    [
      clean.id,
      clean.name,
      clean.role,
      clean.category,
      clean.chapter,
      clean.contact ?? null,
      clean.responsibility,
      clean.order
    ]
  );
}
async function upsertCommitteeMember(rawInput, explicitOrder) {
  return withTransaction(async (conn) => {
    let order = explicitOrder;
    if (typeof order !== "number" || !Number.isFinite(order)) {
      const id = rawInput && typeof rawInput === "object" && "id" in rawInput ? String(rawInput.id ?? "") : "";
      if (id) {
        const [existing] = await conn.execute(
          "SELECT sort_order FROM committee_members WHERE id = ? LIMIT 1",
          [id]
        );
        if (existing[0]) {
          order = Number(existing[0].sort_order ?? 0);
        }
      }
      if (typeof order !== "number") {
        const [countRows] = await conn.execute(
          "SELECT COUNT(*) AS total FROM committee_members"
        );
        order = Number(countRows[0]?.total ?? 0);
      }
    }
    const validated = sanitizeCommitteePayload(rawInput, order);
    if (!validated.ok) {
      throw new HttpError(400, validated.error);
    }
    await upsertCommitteeOnConn(conn, validated.data, false);
    await markCatalogManaged(conn);
    const { order: _order, ...plain } = validated.data;
    return plain;
  });
}
async function reorderCommittee(orderedIds) {
  return withTransaction(async (conn) => {
    for (let i = 0; i < orderedIds.length; i += 1) {
      await conn.execute(
        "UPDATE committee_members SET sort_order = ?, updated_at = UTC_TIMESTAMP() WHERE id = ?",
        [i, orderedIds[i]]
      );
    }
    await markCatalogManaged(conn);
    return listCommittee(conn);
  });
}
async function deleteCommitteeMember(id) {
  return withTransaction(async (conn) => {
    const [res] = await conn.execute(
      "DELETE FROM committee_members WHERE id = ?",
      [id]
    );
    await markCatalogManaged(conn);
    return res.affectedRows > 0;
  });
}
async function listRegistrations(conn = null) {
  const rows = await execQuery(
    conn,
    `SELECT id, full_name, phone, email, constituency, ward, interest, notes, created_at
     FROM ward_registrations
     ORDER BY created_at DESC
     LIMIT 5000`
  );
  return rows.map(mapRegistrationRow);
}
async function createRegistration(rawInput) {
  const validated = sanitizeMemberRegistration(rawInput);
  if (!validated.ok) {
    throw new HttpError(400, validated.error);
  }
  const clean = validated.data;
  const createdAt = (/* @__PURE__ */ new Date()).toISOString();
  try {
    await withConnection(async (conn) => {
      await conn.execute(
        `INSERT INTO ward_registrations (
          id, full_name, phone, email, constituency, ward, interest, notes, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          clean.id,
          clean.fullName,
          clean.phone,
          clean.email ?? null,
          clean.constituency,
          clean.ward,
          clean.interest,
          clean.notes ?? null,
          toMysqlDateTime(createdAt)
        ]
      );
    });
  } catch (err) {
    if (isDuplicateEntryError(err)) {
      throw new HttpError(409, "A registration with this ID already exists.");
    }
    throw err;
  }
  return { ...clean, createdAt };
}
async function deleteRegistration(id) {
  return withConnection(async (conn) => {
    const [res] = await conn.execute(
      "DELETE FROM ward_registrations WHERE id = ?",
      [id]
    );
    return res.affectedRows > 0;
  });
}
async function listPublicInquiries(conn = null) {
  const rows = await execQuery(
    conn,
    `SELECT id, aspirant_id, aspirant_name, inquiry_type, sender_name,
            sender_role, sender_ward, question, co_sign_count, status, created_at
     FROM resident_inquiries
     WHERE inquiry_type = 'Endorsement Note'
     ORDER BY created_at DESC
     LIMIT 500`
  );
  return rows.map((row) => mapInquiryRow(row, false));
}
async function listAdminInquiries(conn = null) {
  const rows = await execQuery(
    conn,
    `SELECT id, aspirant_id, aspirant_name, inquiry_type, sender_name,
            sender_role, sender_phone, sender_email, sender_ward, question,
            co_sign_count, status, created_at
     FROM resident_inquiries
     ORDER BY created_at DESC
     LIMIT 5000`
  );
  return rows.map((row) => mapInquiryRow(row, true));
}
async function createInquiry(rawInput) {
  const validated = sanitizeInquiryPayload(rawInput, {
    allowStatusOverride: false
  });
  if (!validated.ok) {
    throw new HttpError(400, validated.error);
  }
  const clean = validated.data;
  const createdAt = (/* @__PURE__ */ new Date()).toISOString();
  try {
    await withConnection(async (conn) => {
      await conn.execute(
        `INSERT INTO resident_inquiries (
          id, aspirant_id, aspirant_name, inquiry_type, sender_name,
          sender_role, sender_phone, sender_email, sender_ward, question,
          co_sign_count, status, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP())`,
        [
          clean.id,
          clean.aspirantId,
          clean.aspirantName,
          clean.inquiryType ?? "Question",
          clean.senderName,
          clean.senderRole ?? null,
          clean.senderPhone,
          clean.senderEmail ?? null,
          clean.senderWard,
          clean.question,
          clean.coSignCount ?? 0,
          clean.status,
          toMysqlDateTime(createdAt)
        ]
      );
    });
  } catch (err) {
    if (isDuplicateEntryError(err)) {
      throw new HttpError(409, "A submission with this ID already exists.");
    }
    throw err;
  }
  return { ...clean, createdAt };
}
async function updateInquiryStatus(id, status, fallback) {
  return withConnection(async (conn) => {
    const [res] = await conn.execute(
      "UPDATE resident_inquiries SET status = ?, updated_at = UTC_TIMESTAMP() WHERE id = ?",
      [status, id]
    );
    if (res.affectedRows > 0) return true;
    if (fallback && typeof fallback === "object") {
      const validated = sanitizeInquiryPayload(
        { ...fallback, id, status },
        { allowStatusOverride: true }
      );
      if (validated.ok) {
        const clean = validated.data;
        await conn.execute(
          `INSERT INTO resident_inquiries (
            id, aspirant_id, aspirant_name, inquiry_type, sender_name,
            sender_role, sender_phone, sender_email, sender_ward, question,
            co_sign_count, status, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP(), UTC_TIMESTAMP())`,
          [
            clean.id,
            clean.aspirantId,
            clean.aspirantName,
            clean.inquiryType ?? "Question",
            clean.senderName,
            clean.senderRole ?? null,
            clean.senderPhone,
            clean.senderEmail ?? null,
            clean.senderWard,
            clean.question,
            clean.coSignCount ?? 0,
            clean.status
          ]
        );
        return true;
      }
    }
    return false;
  });
}
async function toggleInquiryCoSign(id, delta) {
  return withConnection(async (conn) => {
    const [res] = await conn.execute(
      `UPDATE resident_inquiries
       SET co_sign_count = LEAST(?, GREATEST(0, co_sign_count + ?)),
           updated_at = UTC_TIMESTAMP()
       WHERE id = ? AND inquiry_type = 'Endorsement Note'`,
      [VALIDATION_LIMITS.maxCoSignCount, delta, id]
    );
    if (res.affectedRows === 0) return { found: false };
    const [rows] = await conn.execute(
      "SELECT co_sign_count FROM resident_inquiries WHERE id = ? LIMIT 1",
      [id]
    );
    return { found: true, coSignCount: Number(rows[0]?.co_sign_count ?? 0) };
  });
}
async function deleteInquiry(id) {
  return withConnection(async (conn) => {
    const [res] = await conn.execute(
      "DELETE FROM resident_inquiries WHERE id = ?",
      [id]
    );
    return res.affectedRows > 0;
  });
}
async function markCatalogManaged(conn) {
  const meta = JSON.stringify({
    version: SEED_DATABASE.version,
    managedAt: (/* @__PURE__ */ new Date()).toISOString()
  });
  await conn.execute(
    `INSERT IGNORE INTO app_settings (setting_key, setting_value)
     VALUES (?, ?)`,
    [SEED_META_KEY, meta]
  );
}
async function hasSeedMetadata(conn = null) {
  try {
    const rows = await execQuery(
      conn,
      "SELECT setting_key FROM app_settings WHERE setting_key = ? LIMIT 1",
      [SEED_META_KEY]
    );
    return rows.length > 0;
  } catch {
    return false;
  }
}
async function getPublicSnapshot() {
  return withConnection(async (conn) => {
    const [announcement, aspirants, events, committee, inquiries, hasSeedMeta] = await Promise.all([
      getAnnouncement(conn),
      listAspirants(conn),
      listEvents(conn),
      listCommittee(conn),
      listPublicInquiries(conn),
      hasSeedMetadata(conn)
    ]);
    const isCatalogSeeded = aspirants.length > 0 || events.length > 0 || committee.length > 0 || hasSeedMeta;
    return {
      announcement,
      aspirants,
      events,
      committee,
      inquiries,
      isCatalogSeeded,
      hasSeedMeta,
      persistedInquiryIds: inquiries.map((i) => i.id)
    };
  });
}
async function getFullDatabaseSnapshot() {
  return withConnection(async (conn) => {
    const [announcement, aspirants, events, committee, members, inquiries] = await Promise.all([
      getAnnouncement(conn),
      listAspirants(conn),
      listEvents(conn),
      listCommittee(conn),
      listRegistrations(conn),
      listAdminInquiries(conn)
    ]);
    return {
      version: SEED_DATABASE.version,
      announcement: announcement ?? { ...SEED_DATABASE.announcement },
      aspirants,
      events,
      committee,
      members,
      inquiries
    };
  });
}
async function syncDatabaseSnapshot(rawSource, options = {}) {
  const source = rawSource && typeof rawSource === "object" ? rawSource : null;
  if (!source || !Array.isArray(source.aspirants) || !Array.isArray(source.events)) {
    throw new HttpError(
      400,
      "Invalid Ngwatano backup JSON: missing aspirants or events array."
    );
  }
  const replaceMissingOnly = Boolean(options.replaceMissingOnly);
  const prune = Boolean(options.pruneRemovedCatalogDocs);
  const aspirantsList = source.aspirants;
  const eventsList = source.events;
  const committeeList = Array.isArray(source.committee) ? source.committee : [];
  const membersList = Array.isArray(source.members) ? source.members : [];
  const inquiriesList = Array.isArray(source.inquiries) ? source.inquiries : [];
  if (aspirantsList.length > 500 || eventsList.length > 500 || committeeList.length > 500 || membersList.length > 5e3 || inquiriesList.length > 5e3) {
    throw new HttpError(400, "Backup file exceeds maximum supported record count.");
  }
  await withTransaction(async (conn) => {
    const cleanAnn = sanitizeAnnouncement(
      source.announcement ?? SEED_DATABASE.announcement
    );
    if (!cleanAnn.ok) {
      throw new HttpError(400, `Invalid announcement payload: ${cleanAnn.error}`);
    }
    if (replaceMissingOnly) {
      await conn.execute(
        `INSERT IGNORE INTO announcements (id, enabled, text, link_label, link_to)
         VALUES (?, ?, ?, ?, ?)`,
        [
          PRIMARY_ANNOUNCEMENT_ID,
          cleanAnn.data.enabled ? 1 : 0,
          cleanAnn.data.text,
          cleanAnn.data.linkLabel,
          cleanAnn.data.linkTo
        ]
      );
    } else {
      await conn.execute(
        `INSERT INTO announcements (id, enabled, text, link_label, link_to, updated_at)
         VALUES (?, ?, ?, ?, ?, UTC_TIMESTAMP())
         ON DUPLICATE KEY UPDATE
           enabled = VALUES(enabled),
           text = VALUES(text),
           link_label = VALUES(link_label),
           link_to = VALUES(link_to),
           updated_at = UTC_TIMESTAMP()`,
        [
          PRIMARY_ANNOUNCEMENT_ID,
          cleanAnn.data.enabled ? 1 : 0,
          cleanAnn.data.text,
          cleanAnn.data.linkLabel,
          cleanAnn.data.linkTo
        ]
      );
    }
    const keptAspIds = [];
    for (let i = 0; i < aspirantsList.length; i += 1) {
      const rawAsp = aspirantsList[i];
      const res = sanitizeAspirantPayload(rawAsp);
      if (!res.ok) {
        throw new HttpError(400, `Invalid aspirant at index ${i + 1}: ${res.error}`);
      }
      keptAspIds.push(res.data.id);
      const sortOrder = SEED_ASPIRANT_ORDER.get(res.data.id) ?? i;
      const createdAt = rawAsp && typeof rawAsp === "object" && typeof rawAsp.createdAt === "string" ? toMysqlDateTime(rawAsp.createdAt) : toMysqlDateTime();
      await upsertAspirantOnConn(
        conn,
        res.data,
        sortOrder,
        createdAt,
        replaceMissingOnly,
        false
      );
    }
    const keptEvtIds = [];
    for (let i = 0; i < eventsList.length; i += 1) {
      const rawEvt = eventsList[i];
      const res = sanitizeEventPayload(rawEvt);
      if (!res.ok) {
        throw new HttpError(400, `Invalid event at index ${i + 1}: ${res.error}`);
      }
      keptEvtIds.push(res.data.id);
      await upsertEventOnConn(conn, res.data, replaceMissingOnly, false);
    }
    const keptComIds = [];
    for (let i = 0; i < committeeList.length; i += 1) {
      const res = sanitizeCommitteePayload(committeeList[i], i);
      if (!res.ok) {
        throw new HttpError(400, `Invalid committee member at index ${i + 1}: ${res.error}`);
      }
      keptComIds.push(res.data.id);
      await upsertCommitteeOnConn(conn, res.data, replaceMissingOnly);
    }
    const keptInqIds = [];
    for (let i = 0; i < inquiriesList.length; i += 1) {
      const rawInq = inquiriesList[i];
      const res = sanitizeInquiryPayload(rawInq, { allowStatusOverride: true });
      if (!res.ok) {
        throw new HttpError(400, `Invalid inquiry at index ${i + 1}: ${res.error}`);
      }
      const clean = res.data;
      keptInqIds.push(clean.id);
      const createdAt = rawInq && typeof rawInq === "object" && typeof rawInq.createdAt === "string" ? toMysqlDateTime(rawInq.createdAt) : toMysqlDateTime();
      if (replaceMissingOnly) {
        await conn.execute(
          `INSERT IGNORE INTO resident_inquiries (
            id, aspirant_id, aspirant_name, inquiry_type, sender_name,
            sender_role, sender_phone, sender_email, sender_ward, question,
            co_sign_count, status, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            clean.id,
            clean.aspirantId,
            clean.aspirantName,
            clean.inquiryType ?? "Question",
            clean.senderName,
            clean.senderRole ?? null,
            clean.senderPhone,
            clean.senderEmail ?? null,
            clean.senderWard,
            clean.question,
            clean.coSignCount ?? 0,
            clean.status,
            createdAt
          ]
        );
      } else {
        await conn.execute(
          `INSERT INTO resident_inquiries (
            id, aspirant_id, aspirant_name, inquiry_type, sender_name,
            sender_role, sender_phone, sender_email, sender_ward, question,
            co_sign_count, status, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP())
          ON DUPLICATE KEY UPDATE
            status = VALUES(status),
            co_sign_count = VALUES(co_sign_count),
            updated_at = UTC_TIMESTAMP()`,
          [
            clean.id,
            clean.aspirantId,
            clean.aspirantName,
            clean.inquiryType ?? "Question",
            clean.senderName,
            clean.senderRole ?? null,
            clean.senderPhone,
            clean.senderEmail ?? null,
            clean.senderWard,
            clean.question,
            clean.coSignCount ?? 0,
            clean.status,
            createdAt
          ]
        );
      }
    }
    for (let i = 0; i < membersList.length; i += 1) {
      const rawMem = membersList[i];
      const res = sanitizeMemberRegistration(rawMem);
      if (!res.ok) {
        throw new HttpError(400, `Invalid registration at index ${i + 1}: ${res.error}`);
      }
      const clean = res.data;
      const createdAt = rawMem && typeof rawMem === "object" && typeof rawMem.createdAt === "string" ? toMysqlDateTime(rawMem.createdAt) : toMysqlDateTime();
      await conn.execute(
        `INSERT IGNORE INTO ward_registrations (
          id, full_name, phone, email, constituency, ward, interest, notes, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          clean.id,
          clean.fullName,
          clean.phone,
          clean.email ?? null,
          clean.constituency,
          clean.ward,
          clean.interest,
          clean.notes ?? null,
          createdAt
        ]
      );
    }
    if (prune) {
      await deleteNotIn(conn, "aspirants", keptAspIds);
      await deleteNotIn(conn, "events", keptEvtIds);
      await deleteNotIn(conn, "committee_members", keptComIds);
      const [existingInq] = await conn.execute(
        "SELECT id, aspirant_id FROM resident_inquiries"
      );
      const aspSet = new Set(keptAspIds);
      const inqSet = new Set(keptInqIds);
      for (const row of existingInq) {
        const id = String(row.id);
        const aspId = String(row.aspirant_id);
        if (!aspSet.has(aspId) && !inqSet.has(id)) {
          await conn.execute("DELETE FROM resident_inquiries WHERE id = ?", [id]);
        }
      }
    }
    const meta = JSON.stringify({
      version: SEED_DATABASE.version,
      seededAt: (/* @__PURE__ */ new Date()).toISOString()
    });
    await conn.execute(
      `INSERT INTO app_settings (setting_key, setting_value, updated_at)
       VALUES (?, ?, UTC_TIMESTAMP())
       ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), updated_at = UTC_TIMESTAMP()`,
      [SEED_META_KEY, meta]
    );
  });
}
async function deleteNotIn(conn, table, keepIds) {
  if (keepIds.length === 0) {
    await conn.execute(`DELETE FROM ${table}`);
    return;
  }
  const placeholders = keepIds.map(() => "?").join(", ");
  await conn.execute(
    `DELETE FROM ${table} WHERE id NOT IN (${placeholders})`,
    keepIds
  );
}

// server/app.ts
function paramString(value) {
  if (Array.isArray(value)) return String(value[0] ?? "").trim();
  return String(value ?? "").trim();
}
function createApiApp() {
  const app = express();
  app.set("trust proxy", 1);
  app.disable("x-powered-by");
  app.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader(
      "Permissions-Policy",
      "camera=(), microphone=(), geolocation=(), payment=(), usb=()"
    );
    const https = isRequestHttps(req);
    if (https) {
      res.setHeader(
        "Strict-Transport-Security",
        "max-age=31536000; includeSubDomains"
      );
    }
    const allowIframe = process.env.NODE_ENV !== "production" || process.env.ALLOW_IFRAME_PREVIEW === "true";
    if (!allowIframe) {
      res.setHeader("X-Frame-Options", "DENY");
      const cspDirectives = [
        "default-src 'self'",
        "script-src 'self'",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' https://fonts.gstatic.com data:",
        "img-src 'self' data: https: blob:",
        "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com",
        "connect-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        "frame-ancestors 'none'"
      ];
      if (https) {
        cspDirectives.push("upgrade-insecure-requests");
      }
      res.setHeader("Content-Security-Policy", cspDirectives.join("; "));
    }
    next();
  });
  app.use("/api", (_req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    next();
  });
  app.use("/api", express.json({ limit: "2mb" }));
  const loginLimiter = createRateLimiter({
    name: "admin-login",
    windowMs: 15 * 60 * 1e3,
    max: 12,
    message: "Too many sign-in attempts. Please wait 15 minutes and try again."
  });
  const setupLimiter = createRateLimiter({
    name: "admin-setup",
    windowMs: 15 * 60 * 1e3,
    max: 10,
    message: "Too many setup attempts. Please wait 15 minutes and try again."
  });
  const registrationLimiter = createRateLimiter({
    name: "public-registration",
    windowMs: 15 * 60 * 1e3,
    max: 10,
    message: "Too many registration submissions. Please wait a few minutes and try again."
  });
  const inquiryLimiter = createRateLimiter({
    name: "public-inquiry",
    windowMs: 15 * 60 * 1e3,
    max: 12,
    message: "Too many messages submitted. Please wait a few minutes and try again."
  });
  const coSignLimiter = createRateLimiter({
    name: "public-cosign",
    windowMs: 10 * 60 * 1e3,
    max: 40,
    message: "Too many support toggles. Please wait a moment and try again."
  });
  app.get("/api/health", async (_req, res) => {
    const dbConfigured = isDbConfigured();
    const dbConnected = await checkDbConnection();
    res.json({
      ok: true,
      dbConfigured,
      dbConnected,
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
  });
  app.get("/api/bootstrap", async (_req, res) => {
    const snapshot = await getPublicSnapshot();
    res.json(snapshot);
  });
  app.get("/api/admin/session", async (req, res) => {
    const authenticated = isRequestAuthenticated(req);
    const dbConfigured = isDbConfigured();
    const dbConnected = await checkDbConnection();
    const setupRequired = await isAdminSetupRequired();
    const hasSeedMeta = authenticated && dbConnected ? await hasSeedMetadata() : false;
    res.json({
      authenticated,
      setupRequired,
      passcodeConfiguredByEnv: isEnvPasscodeConfigured(),
      dbConfigured,
      dbConnected,
      hasSeedMeta
    });
  });
  app.post("/api/admin/setup", setupLimiter, async (req, res) => {
    const rawPasscode = req.body && typeof req.body === "object" ? req.body.passcode : void 0;
    const passcode = typeof rawPasscode === "string" ? rawPasscode : "";
    const result = await claimInitialAdminPasscode(passcode);
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    const { token, expiresAt } = issueSessionToken();
    setAdminSessionCookie(req, res, token);
    res.status(201).json({
      authenticated: true,
      token,
      expiresAt,
      setupRequired: false
    });
  });
  app.post("/api/admin/login", loginLimiter, async (req, res) => {
    const rawPasscode = req.body && typeof req.body === "object" ? req.body.passcode : void 0;
    const passcode = typeof rawPasscode === "string" ? rawPasscode : "";
    const setupRequired = await isAdminSetupRequired();
    if (setupRequired) {
      res.status(409).json({
        error: "No admin passcode has been set yet. Create one using the setup form.",
        setupRequired: true
      });
      return;
    }
    const valid = await verifyAdminPasscode(passcode);
    if (!valid) {
      await new Promise((r) => setTimeout(r, 250));
      res.status(401).json({ error: "Incorrect admin passcode." });
      return;
    }
    const { token, expiresAt } = issueSessionToken();
    setAdminSessionCookie(req, res, token);
    res.json({
      authenticated: true,
      token,
      expiresAt
    });
  });
  app.post("/api/admin/logout", (req, res) => {
    const { token } = extractAuthToken(req);
    revokeSessionToken(token);
    clearAdminSessionCookie(req, res);
    res.json({ ok: true });
  });
  app.get("/api/admin/data", requireAdmin, async (_req, res) => {
    const [members, inquiries, hasSeedMeta] = await Promise.all([
      listRegistrations(),
      listAdminInquiries(),
      hasSeedMetadata()
    ]);
    res.json({ members, inquiries, hasSeedMeta });
  });
  app.get("/api/admin/registrations", requireAdmin, async (_req, res) => {
    const registrations = await listRegistrations();
    res.json({ registrations });
  });
  app.delete("/api/admin/registrations/:id", requireAdmin, async (req, res) => {
    const id = paramString(req.params.id);
    if (!isValidRecordId(id)) {
      res.status(400).json({ error: "Invalid registration ID." });
      return;
    }
    const deleted = await deleteRegistration(id);
    if (!deleted) {
      res.status(404).json({ error: "Registration not found." });
      return;
    }
    res.json({ ok: true });
  });
  app.get("/api/admin/inquiries", requireAdmin, async (_req, res) => {
    const inquiries = await listAdminInquiries();
    res.json({ inquiries });
  });
  app.patch("/api/admin/inquiries/:id", requireAdmin, async (req, res) => {
    const id = paramString(req.params.id);
    if (!isValidRecordId(id)) {
      res.status(400).json({ error: "Invalid inquiry ID." });
      return;
    }
    const body = req.body && typeof req.body === "object" ? req.body : {};
    if (!isValidInquiryStatus(body.status)) {
      res.status(400).json({ error: "Invalid inquiry status." });
      return;
    }
    const updated = await updateInquiryStatus(id, body.status, body.fallback);
    if (!updated) {
      res.status(404).json({ error: "Inquiry not found." });
      return;
    }
    res.json({ ok: true, id, status: body.status });
  });
  app.delete("/api/admin/inquiries/:id", requireAdmin, async (req, res) => {
    const id = paramString(req.params.id);
    if (!isValidRecordId(id)) {
      res.status(400).json({ error: "Invalid inquiry ID." });
      return;
    }
    const deleted = await deleteInquiry(id);
    if (!deleted) {
      res.status(404).json({ error: "Inquiry not found." });
      return;
    }
    res.json({ ok: true });
  });
  app.get("/api/admin/backup", requireAdmin, async (_req, res) => {
    const snapshot = await getFullDatabaseSnapshot();
    res.json(snapshot);
  });
  app.post("/api/admin/restore", requireAdmin, async (req, res) => {
    await syncDatabaseSnapshot(req.body, {
      replaceMissingOnly: false,
      pruneRemovedCatalogDocs: false
    });
    res.json({ ok: true });
  });
  app.post("/api/admin/seed", requireAdmin, async (req, res) => {
    const mode = req.body && typeof req.body === "object" ? req.body.mode : "missing";
    const isReset = mode === "reset";
    await syncDatabaseSnapshot(SEED_DATABASE, {
      replaceMissingOnly: !isReset,
      pruneRemovedCatalogDocs: isReset
    });
    res.json({ ok: true, mode: isReset ? "reset" : "missing" });
  });
  app.get("/api/aspirants", async (_req, res) => {
    const aspirants = await listAspirants();
    res.json({ aspirants });
  });
  app.get("/api/aspirants/:idOrSlug", async (req, res) => {
    const idOrSlug = paramString(req.params.idOrSlug);
    if (!isValidRecordId(idOrSlug) && !isValidAspirantSlug(idOrSlug)) {
      res.status(400).json({ error: "Invalid aspirant identifier." });
      return;
    }
    const aspirant = await getAspirantByIdOrSlug(idOrSlug);
    if (!aspirant) {
      res.status(404).json({ error: "Aspirant not found." });
      return;
    }
    res.json({ aspirant });
  });
  app.post("/api/aspirants", requireAdmin, async (req, res) => {
    const body = req.body && typeof req.body === "object" ? req.body : {};
    const saved = await upsertAspirant(
      body,
      typeof body.createdAt === "string" ? body.createdAt : void 0
    );
    res.status(201).json({ aspirant: saved });
  });
  app.put("/api/aspirants/:id", requireAdmin, async (req, res) => {
    const id = paramString(req.params.id);
    if (!isValidRecordId(id)) {
      res.status(400).json({ error: "Invalid aspirant ID." });
      return;
    }
    const body = req.body && typeof req.body === "object" ? req.body : {};
    const saved = await upsertAspirant(
      { ...body, id },
      typeof body.createdAt === "string" ? body.createdAt : void 0
    );
    res.json({ aspirant: saved });
  });
  app.delete("/api/aspirants/:id", requireAdmin, async (req, res) => {
    const id = paramString(req.params.id);
    if (!isValidRecordId(id)) {
      res.status(400).json({ error: "Invalid aspirant ID." });
      return;
    }
    const deleted = await deleteAspirant(id);
    if (!deleted) {
      res.status(404).json({ error: "Aspirant not found." });
      return;
    }
    res.json({ ok: true });
  });
  app.get("/api/videos", async (req, res) => {
    const aspirantId = typeof req.query.aspirantId === "string" ? req.query.aspirantId.trim() : "";
    if (aspirantId && !isValidRecordId(aspirantId)) {
      res.status(400).json({ error: "Invalid aspirant ID." });
      return;
    }
    const videos = await listVideos(aspirantId || void 0);
    res.json({ videos });
  });
  app.post("/api/videos", requireAdmin, async (req, res) => {
    const body = req.body && typeof req.body === "object" ? req.body : {};
    const aspirantId = typeof body.aspirantId === "string" ? body.aspirantId.trim() : "";
    if (!isValidRecordId(aspirantId)) {
      res.status(400).json({ error: "A valid aspirantId is required." });
      return;
    }
    const video = await createVideo(aspirantId, body);
    res.status(201).json({ video });
  });
  app.put("/api/videos/:id", requireAdmin, async (req, res) => {
    const id = paramString(req.params.id);
    if (!isValidRecordId(id)) {
      res.status(400).json({ error: "Invalid video ID." });
      return;
    }
    const body = req.body && typeof req.body === "object" ? req.body : {};
    const aspirantId = typeof body.aspirantId === "string" && body.aspirantId.trim() ? body.aspirantId.trim() : void 0;
    if (aspirantId && !isValidRecordId(aspirantId)) {
      res.status(400).json({ error: "Invalid aspirantId." });
      return;
    }
    const video = await updateVideo(id, body, aspirantId);
    res.json({ video });
  });
  app.delete("/api/videos/:id", requireAdmin, async (req, res) => {
    const id = paramString(req.params.id);
    if (!isValidRecordId(id)) {
      res.status(400).json({ error: "Invalid video ID." });
      return;
    }
    const deleted = await deleteVideo(id);
    if (!deleted) {
      res.status(404).json({ error: "Video not found." });
      return;
    }
    res.json({ ok: true });
  });
  app.get("/api/events", async (_req, res) => {
    const events = await listEvents();
    res.json({ events });
  });
  app.post("/api/events", requireAdmin, async (req, res) => {
    const event = await upsertEvent(req.body);
    res.status(201).json({ event });
  });
  app.put("/api/events/:id", requireAdmin, async (req, res) => {
    const id = paramString(req.params.id);
    if (!isValidRecordId(id)) {
      res.status(400).json({ error: "Invalid event ID." });
      return;
    }
    const body = req.body && typeof req.body === "object" ? req.body : {};
    const event = await upsertEvent({ ...body, id });
    res.json({ event });
  });
  app.delete("/api/events/:id", requireAdmin, async (req, res) => {
    const id = paramString(req.params.id);
    if (!isValidRecordId(id)) {
      res.status(400).json({ error: "Invalid event ID." });
      return;
    }
    const deleted = await deleteEvent(id);
    if (!deleted) {
      res.status(404).json({ error: "Event not found." });
      return;
    }
    res.json({ ok: true });
  });
  app.get("/api/announcements", async (_req, res) => {
    const announcement = await getAnnouncement();
    res.json({ announcement });
  });
  app.put("/api/announcements", requireAdmin, async (req, res) => {
    const announcement = await saveAnnouncement(req.body);
    res.json({ announcement });
  });
  app.post("/api/announcements", requireAdmin, async (req, res) => {
    const announcement = await saveAnnouncement(req.body);
    res.json({ announcement });
  });
  app.get("/api/committee", async (_req, res) => {
    const committee = await listCommittee();
    res.json({ committee });
  });
  app.put("/api/committee/reorder", requireAdmin, async (req, res) => {
    const ids = req.body && typeof req.body === "object" && Array.isArray(req.body.orderedIds) ? req.body.orderedIds : null;
    if (!ids || ids.length > 500 || !ids.every((id) => isValidRecordId(id))) {
      res.status(400).json({ error: "orderedIds must be an array of valid IDs." });
      return;
    }
    const committee = await reorderCommittee(ids);
    res.json({ committee });
  });
  app.post("/api/committee", requireAdmin, async (req, res) => {
    const body = req.body && typeof req.body === "object" ? req.body : {};
    const order = typeof body.order === "number" ? body.order : void 0;
    const member = await upsertCommitteeMember(body, order);
    res.status(201).json({ member });
  });
  app.put("/api/committee/:id", requireAdmin, async (req, res) => {
    const id = paramString(req.params.id);
    if (!isValidRecordId(id)) {
      res.status(400).json({ error: "Invalid committee member ID." });
      return;
    }
    const body = req.body && typeof req.body === "object" ? req.body : {};
    const order = typeof body.order === "number" ? body.order : void 0;
    const member = await upsertCommitteeMember({ ...body, id }, order);
    res.json({ member });
  });
  app.delete("/api/committee/:id", requireAdmin, async (req, res) => {
    const id = paramString(req.params.id);
    if (!isValidRecordId(id)) {
      res.status(400).json({ error: "Invalid committee member ID." });
      return;
    }
    const deleted = await deleteCommitteeMember(id);
    if (!deleted) {
      res.status(404).json({ error: "Committee member not found." });
      return;
    }
    res.json({ ok: true });
  });
  app.get("/api/registrations", requireAdmin, async (_req, res) => {
    const registrations = await listRegistrations();
    res.json({ registrations });
  });
  app.post("/api/registrations", registrationLimiter, async (req, res) => {
    if (isHoneypotTriggered(req.body)) {
      const body2 = req.body && typeof req.body === "object" ? req.body : {};
      res.status(201).json({
        registration: {
          id: generateRecordId("mem"),
          fullName: String(body2.fullName ?? "Member").slice(0, 120),
          phone: "",
          constituency: String(body2.constituency ?? "Kilifi").slice(0, 80),
          ward: String(body2.ward ?? "").slice(0, 80),
          interest: "General Member",
          createdAt: (/* @__PURE__ */ new Date()).toISOString()
        }
      });
      return;
    }
    const body = req.body && typeof req.body === "object" ? { ...req.body, id: void 0 } : {};
    const registration = await createRegistration(body);
    res.status(201).json({ registration });
  });
  app.delete("/api/registrations/:id", requireAdmin, async (req, res) => {
    const id = paramString(req.params.id);
    if (!isValidRecordId(id)) {
      res.status(400).json({ error: "Invalid registration ID." });
      return;
    }
    const deleted = await deleteRegistration(id);
    if (!deleted) {
      res.status(404).json({ error: "Registration not found." });
      return;
    }
    res.json({ ok: true });
  });
  app.get("/api/inquiries", async (_req, res) => {
    const inquiries = await listPublicInquiries();
    res.json({ inquiries });
  });
  app.post("/api/inquiries", inquiryLimiter, async (req, res) => {
    if (isHoneypotTriggered(req.body)) {
      const body2 = req.body && typeof req.body === "object" ? req.body : {};
      res.status(201).json({
        inquiry: {
          id: generateRecordId("inq"),
          aspirantId: String(body2.aspirantId ?? "").slice(0, 128),
          aspirantName: String(body2.aspirantName ?? "Candidate").slice(0, 140),
          inquiryType: body2.inquiryType === "Endorsement Note" ? "Endorsement Note" : "Question",
          senderName: String(body2.senderName ?? "Resident").slice(0, 120),
          senderPhone: "",
          senderWard: String(body2.senderWard ?? "").slice(0, 80),
          question: String(body2.question ?? "").slice(0, 1e3),
          coSignCount: body2.inquiryType === "Endorsement Note" ? 1 : 0,
          status: "New",
          createdAt: (/* @__PURE__ */ new Date()).toISOString()
        }
      });
      return;
    }
    const body = req.body && typeof req.body === "object" ? {
      ...req.body,
      id: void 0,
      status: "New"
    } : {};
    const inquiry = await createInquiry(body);
    res.status(201).json({
      inquiry: {
        ...inquiry,
        senderPhone: "",
        senderEmail: void 0
      }
    });
  });
  app.post("/api/inquiries/:id/cosign", coSignLimiter, async (req, res) => {
    const id = paramString(req.params.id);
    if (!isValidRecordId(id)) {
      res.status(400).json({ error: "Invalid inquiry ID." });
      return;
    }
    const delta = req.body && typeof req.body === "object" ? req.body.delta : null;
    if (delta !== 1 && delta !== -1) {
      res.status(400).json({ error: "delta must be 1 or -1." });
      return;
    }
    const result = await toggleInquiryCoSign(id, delta);
    if (!result.found) {
      res.status(404).json({ error: "Endorsement note not found." });
      return;
    }
    res.json({ ok: true, id, coSignCount: result.coSignCount });
  });
  app.patch("/api/inquiries/:id", requireAdmin, async (req, res) => {
    const id = paramString(req.params.id);
    if (!isValidRecordId(id)) {
      res.status(400).json({ error: "Invalid inquiry ID." });
      return;
    }
    const body = req.body && typeof req.body === "object" ? req.body : {};
    if (!isValidInquiryStatus(body.status)) {
      res.status(400).json({ error: "Invalid inquiry status." });
      return;
    }
    const updated = await updateInquiryStatus(id, body.status, body.fallback);
    if (!updated) {
      res.status(404).json({ error: "Inquiry not found." });
      return;
    }
    res.json({ ok: true, id, status: body.status });
  });
  app.delete("/api/inquiries/:id", requireAdmin, async (req, res) => {
    const id = paramString(req.params.id);
    if (!isValidRecordId(id)) {
      res.status(400).json({ error: "Invalid inquiry ID." });
      return;
    }
    const deleted = await deleteInquiry(id);
    if (!deleted) {
      res.status(404).json({ error: "Inquiry not found." });
      return;
    }
    res.json({ ok: true });
  });
  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "API endpoint not found." });
  });
  app.use((err, req, res, next) => {
    if (res.headersSent) {
      next(err);
      return;
    }
    if (err instanceof DatabaseUnavailableError) {
      res.status(503).json({ error: err.message, code: err.code });
      return;
    }
    if (err instanceof HttpError) {
      res.status(err.status).json({ error: err.message });
      return;
    }
    const syntaxErr = err;
    if (syntaxErr?.type === "entity.parse.failed") {
      res.status(400).json({ error: "Invalid JSON request body." });
      return;
    }
    if (syntaxErr?.type === "entity.too.large") {
      res.status(413).json({ error: "Request payload is too large." });
      return;
    }
    console.error(`[API Error] ${req.method} ${req.originalUrl}:`, err instanceof Error ? err.message : "Unknown error");
    res.status(500).json({ error: "Internal server error." });
  });
  return app;
}

// server.ts
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var APP_ROOT = path.basename(__dirname) === "dist-server" ? path.resolve(__dirname, "..") : __dirname;
dotenv.config({ path: path.resolve(APP_ROOT, ".env") });
var DIST_DIR = path.resolve(APP_ROOT, "dist");
var INDEX_HTML = path.resolve(DIST_DIR, "index.html");
var RAW_PORT = (process.env.PORT ?? "").trim();
var IS_SOCKET_PORT = RAW_PORT.length > 0 && !/^\d+$/.test(RAW_PORT);
var PORT = IS_SOCKET_PORT ? RAW_PORT : Number.parseInt(RAW_PORT || "3000", 10) || 3e3;
var HOST = "0.0.0.0";
var IS_PRODUCTION = process.env.NODE_ENV === "production";
async function startServer() {
  const app = createApiApp();
  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else if (fs2.existsSync(DIST_DIR)) {
    app.get("/.well-known/ard.json", (_req, res) => {
      const ardPath = path.resolve(DIST_DIR, ".well-known", "ard.json");
      if (!fs2.existsSync(ardPath)) {
        res.status(404).json({ error: "Not found" });
        return;
      }
      res.type("application/json; charset=utf-8");
      res.setHeader("Cache-Control", "public, max-age=3600");
      res.sendFile(ardPath, { dotfiles: "allow" });
    });
    app.use(
      express2.static(DIST_DIR, {
        index: false,
        maxAge: "1h",
        setHeaders(res, filePath) {
          const normalized = filePath.split(path.sep).join("/");
          if (normalized.includes("/assets/") && !normalized.includes("/assets/aistudio/") && !normalized.includes("/assets/stewards/")) {
            res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
          } else if (normalized.includes("/assets/aistudio/") || normalized.includes("/assets/stewards/") || normalized.includes("/images/")) {
            res.setHeader(
              "Cache-Control",
              "public, max-age=2592000, stale-while-revalidate=86400"
            );
          } else if (normalized.endsWith("/index.html")) {
            res.setHeader("Cache-Control", "no-cache");
          }
        }
      })
    );
    app.use((req, res, next) => {
      if (req.method !== "GET" && req.method !== "HEAD" || req.path.startsWith("/api")) {
        next();
        return;
      }
      const lowerPath = req.path.toLowerCase();
      if (lowerPath.startsWith("/.well-known/") || /\.(json|txt|xml|js|mjs|css|map|png|jpe?g|webp|gif|svg|ico|woff2?|ttf)$/.test(
        lowerPath
      )) {
        res.status(404).send("Not found");
        return;
      }
      if (!fs2.existsSync(INDEX_HTML)) {
        res.status(503).send('Frontend build not found. Run "npm run build" before starting in production.');
        return;
      }
      res.setHeader("Cache-Control", "no-cache");
      res.sendFile(INDEX_HTML);
    });
  } else {
    app.get("/", (_req, res) => {
      res.status(503).send('Frontend build not found. Run "npm run build" before starting in production.');
    });
  }
  const server = typeof PORT === "string" ? app.listen(PORT, () => {
    console.log(`Ngwatano server listening on socket ${PORT}`);
  }) : app.listen(PORT, HOST, () => {
    console.log(`Ngwatano server listening on http://${HOST}:${PORT}`);
  });
  const shutdown = () => {
    const forceTimer = setTimeout(() => {
      console.error("[Ngwatano] Forced exit after graceful shutdown timeout.");
      process.exit(1);
    }, 5e3);
    forceTimer.unref();
    server.close(() => {
      void closePool().finally(() => {
        clearTimeout(forceTimer);
        process.exit(0);
      });
    });
  };
  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
}
startServer().catch((err) => {
  console.error("[Ngwatano] Fatal startup error:", err);
  process.exit(1);
});
export {
  APP_ROOT
};
