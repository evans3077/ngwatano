import type { NgwatanoDatabase } from '../types/ngwatano';

export const HERO_COMMUNITY_IMAGE = '/assets/aistudio/ngwatano_group_official_portrait.webp';

export const SEED_DATABASE: NgwatanoDatabase = {
  version: 11,
  announcement: {
    enabled: true,
    text: 'Upcoming Kilifi County Ngwatano Delegates Baraza — Malindi Town Hall · Saturday, Dec 19, 2026',
    linkLabel: 'View Schedule',
    linkTo: '/events',
  },
  aspirants: [
    {
      id: 'asp-sen-1',
      slug: 'hon-joseph-munyoki-nzioka-senator',
      fullName: 'Hon. Joseph Munyoki Nzioka',
      seat: 'Senator',
      constituency: 'Countywide',
      homeRoots: 'Mariakani, Kaloleni Sub-County',
      partyOrCoalition: 'Pamoja African Alliance (PAA)',
      endorsedStatus: 'Official Flagbearer',
      featured: true,
      tagline:
        'Shipping & Logistics Executive, Nominated MCA & 2027 Kilifi Senatorial Aspirant for Accountable Development',
      bio: `Born and raised in Mariakani, Kaloleni Sub-County, Hon. Joseph Munyoki Nzioka is a seasoned shipping and logistics professional, entrepreneur with interests in mining, building, and construction, community advocate, and Nominated Member of the Kilifi County Assembly on the Pamoja African Alliance (PAA) party list representing a marginalized community.\n\nHe holds a Certificate from the Institute of Chartered Shipbrokers in London (2001–2005) and a Diploma in Clearing, Warehousing & Practical Freight Forwarding from Bandari College, Mombasa. Before entering elective public service, he served in managerial shipping, sales, and marketing roles with ZIM Kenya and Star East Africa Co., handling regional maritime operations across Kenya, Tanzania, Uganda, and Djibouti.\n\nIn the Kilifi County Assembly, Hon. Munyoki has stood out for direct, people-centred oversight—raising an official statement on the Kilifi County International Investment Conference 2024 before the Department of Trade, Tourism and Cooperative Development, championing stalled development projects, and challenging the county administration whenever essential services fall short. Through the Assembly's Gender Committee, he also leads advocacy against Gender-Based Violence (GBV) while championing boy child empowerment, equality, dignity, and social justice as he seeks the Kilifi Senate seat in 2027.`,
      messageToKilifi:
        'Kilifi residents deserve accountable leadership, completed development projects, and essential county services that reach every household. Drawing on regional shipping management discipline and hands-on County Assembly oversight, I am seeking the Senate seat in 2027 to defend Kilifi’s interests firmly at the national level.',
      portraitUrl: '/assets/aistudio/joseph11_96a0adc7.jpeg',
      galleryUrls: [
        '/assets/aistudio/joseph11_96a0adc7.jpeg',
        '/assets/aistudio/joseph111_feb3af32.jpeg',
        '/assets/aistudio/joseph1_b778e2ce.jpeg',
      ],
      credentials: [
        {
          label: 'Home Roots',
          value: 'Born & raised in Mariakani, Kaloleni Sub-County, Kilifi County',
        },
        {
          label: 'Education & Maritime Training',
          value:
            'Certificate, Institute of Chartered Shipbrokers (London, 2001–2005); Diploma in Clearing, Warehousing & Practical Freight Forwarding (Bandari College, Mombasa)',
        },
        {
          label: 'Corporate & Business Career',
          value:
            'Former managerial roles at ZIM Kenya & Star East Africa Co. covering Kenya, Tanzania, Uganda & Djibouti; private enterprise in mining, building & construction',
        },
        {
          label: 'County Assembly & Party',
          value:
            'Nominated MCA, Kilifi County Assembly (Pamoja African Alliance — PAA), representing a marginalized community; Member, Gender Committee',
        },
        {
          label: 'Notable Assembly Oversight',
          value:
            'Raised formal statement on the Kilifi County International Investment Conference 2024 before the Dept. of Trade, Tourism & Cooperative Development',
        },
        {
          label: '2027 Candidacy',
          value: 'Aspirant for Senator, Kilifi County — 2027 General Election',
        },
      ],
      manifestoPillars: [
        {
          id: 'sp1',
          title: 'Stalled Projects & County Service Oversight',
          summary:
            'Press county authorities to complete stalled development projects and ensure essential services and infrastructure reach ordinary Kilifi residents.',
        },
        {
          id: 'sp2',
          title: 'Trade, Investment & Maritime Logistics Accountability',
          summary:
            'Apply regional shipping and freight operations discipline from ZIM Kenya and Star East Africa Co.—building on official Assembly scrutiny of the Kilifi County International Investment Conference 2024.',
        },
        {
          id: 'sp3',
          title: 'Anti-GBV & Boy Child Empowerment',
          summary:
            'Through his Gender Committee work, protect women and girls against Gender-Based Violence while addressing overlooked social justice and empowerment needs facing the boy child.',
        },
        {
          id: 'sp4',
          title: 'Mining, Construction & Local Enterprise',
          summary:
            'Back transparent local contracting, mineral resource accountability, and sustainable job creation across Kilifi’s building, construction, and logistics corridors.',
        },
        {
          id: 'sp5',
          title: 'Stronger Kilifi Representation in the Senate',
          summary:
            'Transition proven County Assembly representation and marginalized-community advocacy to the Senate in 2027 to safeguard Kilifi’s national share and voice.',
        },
      ],
      policyCommitments: [
        {
          domainId: 'water',
          level: 'Oversight & Advocacy',
          pledge:
            'Enforce strict Senate accountability on stalled county water infrastructure and rural boreholes across Kaloleni, Mariakani, Ganze, and Magarini.',
          wardScope: 'All 7 Kilifi Constituencies (incl. Mariakani & Kaloleni)',
          deliveryMechanism: 'Senate County Oversight & Stalled Project Audits',
        },
        {
          domainId: 'bursaries',
          level: 'Active Backing',
          pledge:
            'Champion equitable schooling, vocational maritime/freight skills linkages, and targeted mentorship empowering both vulnerable girls and the boy child.',
          wardScope: 'All 35 Kilifi County wards',
          deliveryMechanism: 'Senate Education Advocacy & Gender Welfare Desk',
        },
        {
          domainId: 'enterprise',
          level: 'Primary Mandate',
          pledge:
            'Draw on regional logistics, mining, building, and construction experience alongside Assembly Trade inquiries to demand investment transparency and local jobs.',
          wardScope: 'Mariakani trade corridor, port-linked logistics & mining belts',
          deliveryMechanism: 'Senate Trade & County Investment Scrutiny',
        },
        {
          domainId: 'health_land',
          level: 'Primary Mandate',
          pledge:
            'Strengthen anti-GBV protection, Gender Committee initiatives, and frontline service delivery for marginalized and vulnerable families in Kilifi.',
          wardScope: 'Marginalized settlements & countywide facilities',
          deliveryMechanism: 'Senate Social Justice & GBV Protection Advocacy',
        },
        {
          domainId: 'accountability',
          level: 'Primary Mandate',
          pledge:
            'Carry his people-centred County Assembly record—questioning delayed service delivery and auditing investment conferences—straight to the Senate floor.',
          wardScope: 'All 7 Kilifi Constituencies',
          deliveryMechanism: 'Senate Public Accounts & Assembly Oversight Record',
        },
      ],
      videos: [],
      createdAt: '2026-10-03T09:00:00.000Z',
    },
    {
      id: 'asp-mca-sokoni-1',
      slug: 'priscillah-kissangi-sokoni-mca',
      fullName: 'Priscillah Kissangi',
      seat: 'MCA',
      constituency: 'Kilifi North',
      ward: 'Sokoni',
      homeRoots: 'Sokoni Ward, Kilifi North Constituency',
      partyOrCoalition: '2027 Sokoni Ward Aspirant',
      endorsedStatus: 'Community Candidate',
      featured: true,
      tagline:
        'Development-Oriented Professional & 2027 Sokoni Ward MCA Aspirant — Together for a Stronger Sokoni Ward',
      bio: `Priscillah Kissangi is a development-oriented professional with an interest in public service, community development, and accountable leadership. She seeks to represent the people of Sokoni Ward in the 2027 General Election as the next Member of the County Assembly (MCA) for Sokoni Ward, Kilifi County.\n\nShe holds a Bachelor of Science degree in Dairy Technology and Management from Egerton University. Her professional experience includes serving as a research assistant at JKUAT, teaching at Pwani University, and serving as a Youth Representative on the NG-CDF Committee for Kilifi North Sub-County. These experiences have strengthened her understanding of research, community development, youth empowerment, public participation, and accountability.\n\nPriscillah believes leadership is fundamentally about service, listening to the people, and turning their concerns into action. Her vision is to promote inclusive and equitable development through effective representation, sound legislation, responsible oversight, and transparent leadership.`,
      messageToKilifi:
        'She envisions a Sokoni Ward where every resident has a voice, development opportunities are accessible to all, and leadership remains responsive and accountable to the people. Her approach to public service is grounded in listening to residents, understanding community priorities, and advocating for practical, sustainable solutions. Together for a Stronger Sokoni Ward.',
      portraitUrl: '/assets/aistudio/WhatsApp_Image_2026-12-15_at_12.17.07_10746158.jpeg',
      galleryUrls: [
        '/assets/aistudio/WhatsApp_Image_2026-12-15_at_12.17.07_10746158.jpeg',
      ],
      credentials: [
        {
          label: 'Target Office',
          value: 'Member of the County Assembly (MCA), Sokoni Ward — 2027 General Election',
        },
        {
          label: 'Ward & Constituency',
          value: 'Sokoni Ward, Kilifi North Constituency, Kilifi County',
        },
        {
          label: 'Education',
          value: 'Bachelor of Science in Dairy Technology and Management, Egerton University',
        },
        {
          label: 'Academic & Research Experience',
          value: 'Research Assistant, JKUAT; Teaching experience at Pwani University',
        },
        {
          label: 'Public & Youth Service',
          value: 'Youth Representative, NG-CDF Committee — Kilifi North Sub-County',
        },
        {
          label: 'Leadership Vision',
          value:
            'Inclusive and equitable development through effective representation, sound legislation, responsible oversight, and transparent leadership',
        },
      ],
      manifestoPillars: [
        {
          id: 'pk1',
          title: 'Access to Water and Essential Services',
          summary:
            'Improve household access to clean water and reliable essential county services across Sokoni Ward.',
        },
        {
          id: 'pk2',
          title: 'Quality Healthcare and Education',
          summary:
            'Champion quality local healthcare delivery, accessible education support, and responsive ward services for families.',
        },
        {
          id: 'pk3',
          title: 'Youth and Women Empowerment',
          summary:
            'Build on Kilifi North NG-CDF Youth Representative service to expand practical empowerment and opportunity for youth and women.',
        },
        {
          id: 'pk4',
          title: 'Better Roads and Infrastructure',
          summary:
            'Advocate for improved Sokoni Ward feeder roads, access routes, and public infrastructure that serve residents and traders.',
        },
        {
          id: 'pk5',
          title: 'Accountable Management of Public Resources',
          summary:
            'Uphold active public participation, sound legislation, responsible oversight, and transparent stewardship of public funds.',
        },
      ],
      policyCommitments: [
        {
          domainId: 'water',
          level: 'Primary Mandate',
          pledge:
            'Prioritize reliable household access to clean water and essential county services throughout Sokoni Ward.',
          wardScope: 'Sokoni Ward, Kilifi North',
          deliveryMechanism: 'Ward Budget Advocacy & Essential Services Oversight',
        },
        {
          domainId: 'bursaries',
          level: 'Primary Mandate',
          pledge:
            'Advance quality education access and youth empowerment drawing on hands-on experience as Kilifi North NG-CDF Youth Representative.',
          wardScope: 'Sokoni Ward Schools & Youth Forums',
          deliveryMechanism: 'Ward Education Support & Public Participation',
        },
        {
          domainId: 'enterprise',
          level: 'Active Backing',
          pledge:
            'Champion youth and women empowerment alongside better Sokoni Ward roads and infrastructure to unlock local livelihoods.',
          wardScope: 'Sokoni Ward Roads, Markets & Enterprise Groups',
          deliveryMechanism: 'Ward Infrastructure & Livelihood Empowerment',
        },
        {
          domainId: 'health_land',
          level: 'Primary Mandate',
          pledge:
            'Push for quality healthcare services and practical, sustainable community solutions so every Sokoni resident has a voice.',
          wardScope: 'Sokoni Ward Clinics & Neighbourhoods',
          deliveryMechanism: 'County Health Oversight & Ward Listening Desks',
        },
        {
          domainId: 'accountability',
          level: 'Primary Mandate',
          pledge:
            'Deliver accountable management of public resources through effective representation, sound legislation, and responsible oversight.',
          wardScope: 'Sokoni Ward & Kilifi County Assembly',
          deliveryMechanism: 'Sound Legislation, Transparent Leadership & Public Participation',
        },
      ],
      videos: [],
      createdAt: '2026-12-15T12:17:00.000Z',
    },
    {
      id: 'asp-mca-sabaki-1',
      slug: 'irene-kitala-sabaki-mca',
      fullName: 'Irene Kitala',
      seat: 'MCA',
      constituency: 'Magarini',
      ward: 'Sabaki',
      homeRoots: 'Sabaki Ward, Magarini Constituency',
      partyOrCoalition: '2027 Sabaki Ward Aspirant',
      endorsedStatus: 'Community Candidate',
      featured: true,
      tagline:
        'Trained Teacher, Farmer & Hardware Entrepreneur · 2027 Sabaki Ward MCA Aspirant — ONE PEOPLE. ONE SABAKI. ONE FUTURE.',
      bio: `My name is Irene Kitala. I am a trained teacher by profession, currently active in farming and the hardware business, bringing practical experience in education, agriculture, entrepreneurship, financial responsibility, and everyday household realities.\n\nMy aspiration to become the Member of County Assembly (MCA) for Sabaki Ward in 2027 is driven by my desire to serve, represent, and empower the people with leadership that listens, understands, and acts responsibly.\n\nI envision a Sabaki where every child has access to quality early childhood education; young people have opportunities to develop skills and earn a livelihood; farmers receive support to improve agricultural productivity; women have opportunities to grow economically; small businesses operate in a supportive environment; public resources are managed transparently; and every resident enjoys equal representation and dignity.\n\nI commit to listening to residents before making decisions, representing all communities without discrimination, demanding accountability in the use of public resources, promoting fairness in development allocation, following up on community concerns, and encouraging women and young people to participate in development.`,
      messageToKilifi:
        'I am not aspiring to leadership for personal recognition. I aspire to serve because I believe our community deserves effective representation, responsible oversight, and a strong voice in county decision-making. Together, let us build a Sabaki where opportunities are shared, leadership is accountable, and development reaches every community. ONE PEOPLE. ONE SABAKI. ONE FUTURE. Leadership through service. Development through accountability.',
      portraitUrl: '/assets/aistudio/irene_221c663e.jpeg',
      galleryUrls: [
        '/assets/aistudio/irene_221c663e.jpeg',
      ],
      credentials: [
        {
          label: 'Target Office',
          value: 'Member of County Assembly (MCA), Sabaki Ward — 2027 General Election',
        },
        {
          label: 'Ward & Constituency',
          value: 'Sabaki Ward, Magarini Constituency, Kilifi County',
        },
        {
          label: 'Professional Background',
          value: 'Trained Teacher (Education, Discipline & Mentorship)',
        },
        {
          label: 'Farming & Business',
          value: 'Active in Farming & Hardware Business (Practical Entrepreneurship & Financial Stewardship)',
        },
        {
          label: 'Motto',
          value:
            'ONE PEOPLE. ONE SABAKI. ONE FUTURE. Leadership through service. Development through accountability.',
        },
      ],
      manifestoPillars: [
        {
          id: 'ik1',
          title: 'Education & Early Childhood Facilities (ECDE)',
          summary:
            'As a trained teacher, advocate for improved ECDE facilities, fair bursary allocation, mentorship, and better learning opportunities for every child in Sabaki.',
        },
        {
          id: 'ik2',
          title: 'Agriculture, Inputs & Irrigation Support',
          summary:
            'Draw on practical farming experience to advocate for agricultural extension services, access to farm inputs, irrigation opportunities, and better markets for farmers.',
        },
        {
          id: 'ik3',
          title: 'Entrepreneurship & Small Business Growth',
          summary:
            'Apply hands-on hardware business experience with capital, taxation, and competition to champion policies and programmes supporting small businesses and local entrepreneurs.',
        },
        {
          id: 'ik4',
          title: 'Youth & Women Economic Empowerment',
          summary:
            'Expand skills development, livelihood opportunities for youth, economic growth avenues for women, and active participation in ward development.',
        },
        {
          id: 'ik5',
          title: 'Accountable Public Resources & Representation',
          summary:
            'Represent all communities without discrimination, participate in sound legislation, oversee the county executive, and ensure meaningful resident participation in county budgeting.',
        },
      ],
      policyCommitments: [
        {
          domainId: 'water',
          level: 'Active Backing',
          pledge:
            'Advocate for agricultural irrigation opportunities alongside equitable essential ward infrastructure across Sabaki Ward.',
          wardScope: 'Sabaki Ward Farming & Rural Communities',
          deliveryMechanism: 'Ward Irrigation & Development Priority Advocacy',
        },
        {
          domainId: 'bursaries',
          level: 'Primary Mandate',
          pledge:
            'Champion improved ECDE facilities, fair bursary allocation, youth skills training, and mentorship grounded in teaching experience.',
          wardScope: 'Sabaki Ward ECDE Centres, Schools & Youth',
          deliveryMechanism: 'County ECDE Investment & Fair Bursary Oversight',
        },
        {
          domainId: 'enterprise',
          level: 'Primary Mandate',
          pledge:
            'Support Sabaki farmers with extension services, inputs, and markets while backing small businesses, women entrepreneurs, and fair local business policies.',
          wardScope: 'Sabaki Ward Farms, Hardware & Local Traders',
          deliveryMechanism: 'Extension Services & Small Business Support Programmes',
        },
        {
          domainId: 'health_land',
          level: 'Active Backing',
          pledge:
            'Advance food security, equal dignity, and fair development allocation across every neighbourhood in Sabaki Ward.',
          wardScope: 'All Communities in Sabaki Ward',
          deliveryMechanism: 'Inclusive Ward Planning & Community Follow-Up',
        },
        {
          domainId: 'accountability',
          level: 'Primary Mandate',
          pledge:
            'Represent all communities without discrimination, demand transparent management of public resources, oversee the county executive, and bring resident voices into county budgeting.',
          wardScope: 'Sabaki Ward & Kilifi County Assembly',
          deliveryMechanism: 'Listening Leadership, Legislation & Executive Oversight',
        },
      ],
      videos: [],
      createdAt: '2026-12-15T23:23:00.000Z',
    },
    {
      id: 'asp-mca-adu-1',
      slug: 'stephen-kimanthi-musyoka-adu-mca',
      fullName: 'Stephen Kimanthi Musyoka',
      seat: 'MCA',
      constituency: 'Magarini',
      ward: 'Adu',
      homeRoots: 'Marereni Location, Adu Ward, Magarini Constituency',
      partyOrCoalition: '2027 Adu Ward Aspirant',
      endorsedStatus: 'Community Candidate',
      featured: true,
      tagline:
        'Pastor, Businessman & 2027 Adu Ward MCA Aspirant — Mwananchi Kwanza. Adu Ward Kwanza.',
      bio: `My name is Stephen Kimanthi Musyoka. I am not a stranger to you — I am one of you. I was born, raised, and educated in the Coastal region of Kenya, from Class 1 to 8 and Form 1 to Form 4, and later pursued an Advanced Diploma in Theology, Divinity and Ministry.\n\nIn 2001, I relocated to Marereni Location, Adu Ward. For 25 years now, I have lived among you — not as a visitor, but as your neighbour, your Pastor, and a Businessman. I am married, blessed with 4 children, and Adu Ward is my home. I have buried our loved ones with you, prayed with you, celebrated with you, and suffered with you. I know Adu Ward, because Adu Ward made me who I am.\n\nI am running because I love Adu Ward, and I refuse to watch our people continue to suffer in silence while leaders enrich themselves. I am coming to liberate our people from 4 enemies:\n\n1. Poverty — Our people work hard, yet remain poor. This must end.\n2. Sicknesses — Our people die from diseases we can prevent and treat. This must end.\n3. Ignorance — Lack of knowledge and poor education have kept our people behind. This must end.\n4. Lack of Employment — Our youth are energetic, talented, and educated, yet jobless. This must end.`,
      messageToKilifi:
        'I am a Pastor. I am a Businessman. I am a Father. I am a Son of Adu Ward. I am not coming to be served — I am coming to serve. Give me your trust, and I will give you honest, God-fearing, and hardworking leadership. Mwananchi Kwanza. Adu Ward Kwanza.',
      portraitUrl:
        '/assets/aistudio/WhatsApp_Image_2026-12-16_at_12.10.02__1__8da5dabd.jpeg',
      galleryUrls: [
        '/assets/aistudio/WhatsApp_Image_2026-12-16_at_12.10.02__1__8da5dabd.jpeg',
        '/assets/aistudio/WhatsApp_Image_2026-12-16_at_12.10.02_9771586d.jpeg',
      ],
      credentials: [
        {
          label: 'Target Office',
          value: 'Member of County Assembly (MCA), Adu Ward — 2027 General Election',
        },
        {
          label: 'Ward & Constituency',
          value: 'Adu Ward, Magarini Constituency, Kilifi County',
        },
        {
          label: 'Home Roots & Residency',
          value:
            'Born, raised & educated in Kenya’s Coastal region (Class 1–8, Form 1–4); resident of Marereni Location, Adu Ward since 2001 (25 years)',
        },
        {
          label: 'Education',
          value: 'Advanced Diploma in Theology, Divinity and Ministry',
        },
        {
          label: 'Vocation & Family',
          value: 'Pastor & Businessman; married and blessed with 4 children',
        },
        {
          label: 'Motto',
          value: 'Mwananchi Kwanza. Adu Ward Kwanza.',
        },
      ],
      manifestoPillars: [
        {
          id: 'skm1',
          title: 'Transparency',
          summary:
            'Every shilling for Adu Ward will be known to Adu Ward. No secret deals — regular public reports on the Ward Development Fund and bursaries.',
        },
        {
          id: 'skm2',
          title: 'Accountability',
          summary:
            'I will answer to you, not hide from you. I will hold open barazas and account for every project and every promise.',
        },
        {
          id: 'skm3',
          title: 'Inclusivity',
          summary:
            'No village and no community will be left behind. Marereni, Adu, Chakama, and every corner will be included — majorities, minorities, marginalized groups, youth, women, elders, and persons living with disability.',
        },
        {
          id: 'skm4',
          title: 'Excellence',
          summary:
            'No half-done projects and no shoddy work. What we build for Adu Ward — schools, water, roads, and dispensaries — will be done with quality.',
        },
        {
          id: 'skm5',
          title: 'Resource Mobilisation',
          summary:
            'I will not wait only for county money. I will lobby NGOs, the national government, partners, and investors to bring water, health, education, roads, modern markets, street lighting, and jobs to Adu Ward.',
        },
        {
          id: 'skm6',
          title: 'Representation, Oversight & Legislation',
          summary:
            'I will be your true voice in the County Assembly — making laws that protect our farmers, fishermen, traders, and youth, and exercising oversight over the executive so Adu Ward gets its fair share.',
        },
      ],
      policyCommitments: [
        {
          domainId: 'water',
          level: 'Primary Mandate',
          pledge:
            'Deliver quality water projects with zero shoddy work and lobby NGOs, national government, partners, and investors to expand clean water across Adu Ward.',
          wardScope: 'Marereni, Adu, Chakama & all Adu Ward villages',
          deliveryMechanism: 'Quality Project Delivery & External Resource Mobilisation',
        },
        {
          domainId: 'bursaries',
          level: 'Primary Mandate',
          pledge:
            'Fight ignorance and poor education through quality-built schools, transparent regular public reports on bursaries, and partner-backed learning support.',
          wardScope: 'Adu Ward Schools, Students & Families',
          deliveryMechanism: 'Open Bursary Reporting & Education Partner Lobbying',
        },
        {
          domainId: 'enterprise',
          level: 'Primary Mandate',
          pledge:
            'Confront poverty and youth unemployment by passing laws protecting farmers, fishermen, traders, and youth while bringing modern markets, roads, street lighting, and jobs.',
          wardScope: 'Farmers, Fishermen, Traders & Youth in Adu Ward',
          deliveryMechanism: 'County Assembly Legislation & Investor Mobilisation',
        },
        {
          domainId: 'health_land',
          level: 'Active Backing',
          pledge:
            'Address preventable and treatable sicknesses by insisting on quality-built dispensaries, lobbying health partners, and serving every community including marginalized groups and persons with disability.',
          wardScope: 'Adu Ward Dispensaries & All Ward Communities',
          deliveryMechanism: 'Dispensary Quality Oversight & Inclusive Ward Representation',
        },
        {
          domainId: 'accountability',
          level: 'Primary Mandate',
          pledge:
            'Ensure every shilling for Adu Ward is publicly known with no secret deals, backed by open accountability barazas and firm executive oversight in the County Assembly.',
          wardScope: 'Adu Ward & Kilifi County Assembly',
          deliveryMechanism: 'Regular Public WDF Reports, Open Barazas & Oversight',
        },
      ],
      videos: [],
      createdAt: '2026-12-16T12:10:00.000Z',
    },
  ],
  events: [
    {
      id: 'evt-archive-kilifi-north-oct',
      title: 'Kilifi North Elders & Chapter Founding Consultative Forum',
      category: 'Baraza',
      date: '2026-10-24',
      timeLabel: '10:00 A.M.',
      venue: 'Kilifi Township Hall, Sokoni',
      constituency: 'Kilifi North',
      ward: 'Sokoni',
      chairpersonOrHost: 'Ngwatano Kilifi North Chapter',
      summary:
        'Consultative founding session aligning Kilifi North elders on family welfare records, hospital benevolence response, and youth bursary clinics.',
      featured: false,
      isMajorAnnouncement: false,
      status: 'Recap',
    },
    {
      id: 'evt-archive-rabai-nov',
      title: 'Rabai & Mazeras Traders Welfare Dialogue',
      category: 'Welfare',
      date: '2026-11-14',
      timeLabel: '2:00 P.M.',
      venue: 'Rabai Social Hall, Ruruma',
      constituency: 'Rabai',
      ward: 'Ruruma',
      chairpersonOrHost: 'Ngwatano Rabai Chapter',
      summary:
        'Joint meeting with produce vendors and bodaboda representatives along the Mazeras–Rabai corridor to establish ward chama sign-up desks.',
      featured: false,
      isMajorAnnouncement: false,
      status: 'Recap',
    },
    {
      id: 'evt-installation-2026',
      title: 'Installation of the Kamba Spokesperson',
      category: 'Ceremony',
      date: '2026-12-05',
      timeLabel: '9:00 A.M.',
      venue: 'Barani Secondary School, Malindi',
      constituency: 'Malindi',
      ward: 'Malindi Town',
      chairpersonOrHost: 'Malindi Chapter & Installation Committee',
      summary:
        'Historic installation ceremony bringing together members of the Kamba community across Kilifi County under one voice and one future.',
      posterUrl: '/images/installation.jpeg',
      featured: true,
      isMajorAnnouncement: false,
      status: 'Recap',
    },
    {
      id: 'evt-county-delegates-baraza',
      title: 'Kilifi County Ngwatano Delegates Baraza',
      category: 'Baraza',
      date: '2026-12-19',
      timeLabel: '10:00 A.M.',
      venue: 'Malindi Town Hall, Malindi Town',
      constituency: 'Malindi',
      ward: 'Malindi Town',
      chairpersonOrHost: 'Ngwatano Executive & Malindi Chapter',
      summary:
        'Countywide delegates baraza reviewing 2027 ward priorities, chapter welfare funds, and direct Q&A with endorsed Kilifi County aspirants.',
      featured: true,
      isMajorAnnouncement: true,
      status: 'Upcoming',
    },
    {
      id: 'evt-kilifi-south-baraza',
      title: 'Kilifi South Community Empowerment & Welfare Forum',
      category: 'Welfare',
      date: '2026-12-22',
      timeLabel: '2:00 P.M.',
      venue: 'Mtwapa Community Grounds, Shimo La Tewa',
      constituency: 'Kilifi South',
      ward: 'Shimo La Tewa',
      chairpersonOrHost: 'Ngwatano Kilifi South Chapter',
      summary:
        'Community welfare and small-business SACCO session covering chama registration, benevolence support, and local market priorities.',
      featured: true,
      isMajorAnnouncement: false,
      status: 'Upcoming',
    },
    {
      id: 'evt-bursary-announcement',
      title: '2027 Kilifi Bursary & Chama Registration Desk Notice',
      category: 'Announcement',
      date: '2026-12-28',
      endDate: '2026-12-30',
      timeLabel: '8:30 A.M. – 4:00 P.M.',
      venue: 'All 7 Ngwatano Constituency Desks',
      constituency: 'Countywide',
      chairpersonOrHost: 'Ngwatano Education & Welfare Desk',
      summary:
        'Three-day guidance window helping parents and technical college students verify county and NG-CDF bursary documents before January deadlines.',
      featured: false,
      isMajorAnnouncement: true,
      status: 'Upcoming',
    },
    {
      id: 'evt-mariakani-drive',
      title: 'Kaloleni & Mariakani Ward Mobilization Drive',
      category: 'Mobilization',
      date: '2027-01-09',
      timeLabel: '10:00 A.M.',
      venue: 'Mariakani Market Social Hall',
      constituency: 'Kaloleni',
      ward: 'Mariakani',
      chairpersonOrHost: 'Ngwatano Kaloleni Coordination Team',
      summary:
        'Community registration booth, women chama networking session, and voter card verification clinic for families along the Mariakani–Kaloleni corridor.',
      featured: true,
      isMajorAnnouncement: false,
      status: 'Upcoming',
    },
    {
      id: 'evt-magarini-agribusiness',
      title: 'Magarini Farmers & Water Reticulation Town Hall',
      category: 'Baraza',
      date: '2027-01-16',
      timeLabel: '11:00 A.M.',
      venue: 'Marafa Trading Centre Pavilion',
      constituency: 'Magarini',
      ward: 'Marafa',
      chairpersonOrHost: 'Ngwatano Magarini Chapter',
      summary:
        'Open dialogue with mango and cassava smallholders on Sabaki water extensions, feeder road grading, and county agribusiness grants.',
      featured: false,
      isMajorAnnouncement: false,
      status: 'Upcoming',
    },
    {
      id: 'evt-watamu-hospitality-forum',
      title: 'Watamu & Matsangoni Youth Hospitality Skills Clinic',
      category: 'Welfare',
      date: '2027-01-23',
      timeLabel: '9:30 A.M.',
      venue: 'Watamu Youth Polytechnic Grounds',
      constituency: 'Kilifi North',
      ward: 'Watamu',
      chairpersonOrHost: 'Ngwatano Youth & Skills Desk',
      summary:
        'Vocational bursary guidance, coastal tourism employment linkages, and youth enterprise registration clinic for Kilifi North wards.',
      featured: false,
      isMajorAnnouncement: false,
      status: 'Upcoming',
    },
    {
      id: 'evt-ganze-water-baraza',
      title: 'Ganze & Bamba Borehole Priorities Baraza',
      category: 'Baraza',
      date: '2027-01-30',
      timeLabel: '10:30 A.M.',
      venue: 'Bamba Chief’s Camp Grounds',
      constituency: 'Ganze',
      ward: 'Bamba',
      chairpersonOrHost: 'Ganze Chapter & County Aspirants Desk',
      summary:
        'Ward consultation mapping dry-season borehole rehabilitation priorities, school feeding support, and feeder road access in Ganze.',
      featured: false,
      isMajorAnnouncement: false,
      status: 'Upcoming',
    },
    {
      id: 'evt-county-women-summit',
      title: 'Kilifi County Women Chamas & Market Leaders Summit',
      category: 'Welfare',
      date: '2027-02-06',
      timeLabel: '10:00 A.M.',
      venue: 'Kilifi Bay Hall, Sokoni',
      constituency: 'Countywide',
      chairpersonOrHost: 'Ngwatano Women & Chamas Desk',
      summary:
        'Countywide gathering uniting 85+ table-banking chamas and women market committees to review NGAAF grant timelines and market shelter plans.',
      featured: true,
      isMajorAnnouncement: true,
      status: 'Upcoming',
    },
    {
      id: 'evt-ganda-town-hall',
      title: 'Ganda & Kakuyuni Infrastructure & Bursary Baraza',
      category: 'Baraza',
      date: '2027-02-13',
      timeLabel: '2:00 P.M.',
      venue: 'Ganda Primary School Hall',
      constituency: 'Malindi',
      ward: 'Ganda',
      chairpersonOrHost: 'Malindi Chapter & MP Aspirants',
      summary:
        'Interactive ward Q&A covering NG-CDF technical bursary allocations, Sabaki water extensions, and neighborhood solar street lighting.',
      featured: false,
      isMajorAnnouncement: false,
      status: 'Upcoming',
    },
    {
      id: 'evt-rabai-title-clinic',
      title: 'Rabai Land Title & Settlement Advocacy Clinic',
      category: 'Announcement',
      date: '2027-02-20',
      timeLabel: '9:00 A.M.',
      venue: 'Mkomani Community Hall, Rabai',
      constituency: 'Rabai',
      ward: 'Mwawesa',
      chairpersonOrHost: 'Senate Oversight & Legal Aid Desk',
      summary:
        'Free legal clinic helping Kilifi families review title adjudication paperwork, succession steps, and community land documentation.',
      featured: false,
      isMajorAnnouncement: false,
      status: 'Upcoming',
    },
    {
      id: 'evt-mtepeni-mobilization',
      title: 'Mtepeni & Junju Voter Registration & Chapter Drive',
      category: 'Mobilization',
      date: '2027-02-27',
      timeLabel: '1:30 P.M.',
      venue: 'Mtwapa Main Stage Hall, Mtepeni',
      constituency: 'Kilifi South',
      ward: 'Mtepeni',
      chairpersonOrHost: 'Ngwatano Kilifi South Chapter',
      summary:
        'Door-to-door ward member sign-up, storm drainage petition review, and coordination with Mtwapa trader and transport associations.',
      featured: false,
      isMajorAnnouncement: false,
      status: 'Upcoming',
    },
    {
      id: 'evt-gongoni-salt-belt',
      title: 'Gongoni & Adu Ward Community Baraza',
      category: 'Baraza',
      date: '2027-03-06',
      timeLabel: '10:00 A.M.',
      venue: 'Gongoni Market Grounds',
      constituency: 'Magarini',
      ward: 'Gongoni',
      chairpersonOrHost: 'Ngwatano Magarini Chapter',
      summary:
        'Community dialogue on dispensary medicine supply, coastal road access, and welfare chapter coordination across Gongoni and Adu.',
      featured: false,
      isMajorAnnouncement: false,
      status: 'Upcoming',
    },
    {
      id: 'evt-kaloleni-youth-convention',
      title: 'Kaloleni Youth Enterprise & Bodaboda Safety Convention',
      category: 'Mobilization',
      date: '2027-03-13',
      timeLabel: '10:00 A.M.',
      venue: 'Kaloleni Sports Grounds',
      constituency: 'Kaloleni',
      ward: 'Kaloleni',
      chairpersonOrHost: 'Youth Wing & Bodaboda Stage Leads',
      summary:
        'Countywide stage SACCO alignment, road safety certification briefing, and artisan enterprise fund sign-up for coastal youth.',
      featured: false,
      isMajorAnnouncement: false,
      status: 'Upcoming',
    },
    {
      id: 'evt-malindi-unity-rally',
      title: 'Ngwatano Mid-Year Unity Slate Presentation',
      category: 'Ceremony',
      date: '2027-03-27',
      timeLabel: '9:30 A.M.',
      venue: 'Alaskan Grounds, Malindi Town',
      constituency: 'Malindi',
      ward: 'Malindi Town',
      chairpersonOrHost: 'Ngwatano County Executive',
      summary:
        'Countywide assembly presenting the endorsed Ngwatano leadership charter, ward priorities, and cultural performances.',
      featured: true,
      isMajorAnnouncement: true,
      status: 'Upcoming',
    },
    {
      id: 'evt-county-delegates-audit',
      title: 'Countywide Chapter Treasurers & Welfare Audit Assembly',
      category: 'Announcement',
      date: '2027-04-10',
      timeLabel: '10:00 A.M.',
      venue: 'Kilifi County Hall, Sokoni',
      constituency: 'Countywide',
      chairpersonOrHost: 'Ngwatano Treasury & Secretariat',
      summary:
        'Quarterly open review of chapter welfare funds, benevolence disbursements, and updated 35-ward membership registers.',
      featured: false,
      isMajorAnnouncement: false,
      status: 'Upcoming',
    },
  ],
  members: [],
  inquiries: [
    {
      id: 'end-sen-1',
      aspirantId: 'asp-sen-1',
      aspirantName: 'Hon. Joseph Munyoki Nzioka',
      inquiryType: 'Endorsement Note',
      senderName: 'Ngwatano Mariakani Chapter',
      senderRole: 'Kaloleni & Rabai Chapter Desk',
      senderPhone: 'Mariakani Chapter Desk',
      senderWard: 'Mariakani',
      question:
        'Raised right here in Mariakani, Hon. Munyoki has spoken fearlessly in the Kilifi County Assembly on stalled projects, investment conference accountability, GBV protection, and boy child empowerment. He carries that tested record into the 2027 Senate race.',
      coSignCount: 22,
      status: 'Reviewed',
      createdAt: '2026-12-05T15:10:00.000Z',
    },
  ],
  committee: [],
};
