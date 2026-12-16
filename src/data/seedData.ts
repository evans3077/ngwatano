import type { NgwatanoDatabase } from '../types/ngwatano';

export const HERO_COMMUNITY_IMAGE = '/assets/aistudio/ngwatano_group_official_portrait.webp';

export const SEED_DATABASE: NgwatanoDatabase = {
  version: 8,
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
      portraitUrl: '',
      galleryUrls: [],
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
      chairpersonOrHost: 'Elder Jonathan Mwangangi',
      summary:
        'Consultative founding session aligning Kilifi North ward coordinators on family welfare records, hospital benevolence response, and youth bursary clinics.',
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
      chairpersonOrHost: 'Stephen Wambua Kyalo',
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
      chairpersonOrHost: 'Chairman: Malindi Bodabodas',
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
      chairpersonOrHost: 'Peter Kioko Ndeti',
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
      chairpersonOrHost: 'Brian Mutuku Nzioka',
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
      chairpersonOrHost: 'Joyce Ndunge Kasyoka',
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
      chairpersonOrHost: 'Agnes Kavata Musyoki',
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
      chairpersonOrHost: 'Hon. Meshack Mulwa Nzomo & Executive',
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
      chairpersonOrHost: 'David Kilonzo Muli & Miriam Mwikali Mutiso',
      summary:
        'Quarterly open review of chapter welfare funds, benevolence disbursements, and updated 35-ward membership registers.',
      featured: false,
      isMajorAnnouncement: false,
      status: 'Upcoming',
    },
  ],
  members: [
    {
      id: 'mem-1',
      fullName: 'Patrick Mutinda Ndeti',
      phone: '+254 712 408 219',
      constituency: 'Malindi',
      ward: 'Malindi Town',
      interest: 'Volunteer Mobilizer',
      notes: 'Active in Malindi Bodaboda welfare association.',
      createdAt: '2026-11-10T09:15:00.000Z',
    },
    {
      id: 'mem-2',
      fullName: 'Esther Mwikali Musembi',
      phone: '+254 721 904 112',
      constituency: 'Kilifi North',
      ward: 'Sokoni',
      interest: 'Women League',
      notes: 'Treasurer for Kilifi Town Umoja Women Group.',
      createdAt: '2026-11-15T14:30:00.000Z',
    },
    {
      id: 'mem-3',
      fullName: 'Kelvin Mwendwa Kituku',
      phone: '+254 790 331 870',
      constituency: 'Kilifi South',
      ward: 'Shimo La Tewa',
      interest: 'Youth Wing',
      notes: 'Available for digital outreach and weekend barazas.',
      createdAt: '2026-11-22T11:05:00.000Z',
    },
  ],
  inquiries: [
    {
      id: 'end-sen-1',
      aspirantId: 'asp-sen-1',
      aspirantName: 'Hon. Joseph Munyoki Nzioka',
      inquiryType: 'Endorsement Note',
      senderName: 'Stephen Wambua Kyalo',
      senderRole: 'Kaloleni & Rabai Chapter Coordinator',
      senderPhone: '+254 721 774 305',
      senderWard: 'Mariakani',
      question:
        'Raised right here in Mariakani, Hon. Munyoki has spoken fearlessly in the Kilifi County Assembly on stalled projects, investment conference accountability, GBV protection, and boy child empowerment. He carries that tested record into the 2027 Senate race.',
      coSignCount: 22,
      status: 'Reviewed',
      createdAt: '2026-12-05T15:10:00.000Z',
    },
  ],
  committee: [
    {
      id: 'com-exec-1',
      name: 'Hon. Meshack Mulwa Nzomo',
      role: 'Chairperson',
      category: 'Executive',
      chapter: 'Kilifi Countywide',
      contact: '+254 722 410 118',
      responsibility:
        'Chairs Ngwatano county executive sessions, leads inter-community dialogue across Kilifi County, and oversees institutional governance.',
    },
    {
      id: 'com-exec-2',
      name: 'Miriam Mwikali Mutiso',
      role: 'Secretary-General',
      category: 'Executive',
      chapter: 'Kilifi Countywide',
      contact: '+254 714 882 309',
      responsibility:
        'Maintains official membership registers, baraza minutes, handover backups, and community correspondence across all 35 wards.',
    },
    {
      id: 'com-exec-3',
      name: 'David Kilonzo Muli',
      role: 'Treasurer',
      category: 'Executive',
      chapter: 'Kilifi Countywide',
      contact: '+254 733 509 421',
      responsibility:
        'Stewards welfare benevolence contributions, bereavement solidarity funds, and transparent financial reporting to chapter delegates.',
    },
    {
      id: 'com-exec-4',
      name: 'Malindi Bodabodas Chairman',
      role: 'Organizing Secretary & Installation Host',
      category: 'Executive',
      chapter: 'Malindi Sub-County',
      contact: '+254 720 671 540',
      responsibility:
        'Coordinates transport stage networks, community baraza logistics, and major cultural installations across Malindi and coastal towns.',
    },
    {
      id: 'com-exec-5',
      name: 'Joyce Ndunge Kasyoka',
      role: 'Women League & Chama Lead',
      category: 'Executive',
      chapter: 'Kilifi North & South',
      contact: '+254 711 940 202',
      responsibility:
        'Champions women table-banking cooperatives, market trader protections, and girls’ education bursary advocacy.',
    },
    {
      id: 'com-exec-6',
      name: 'Brian Mutuku Nzioka',
      role: 'Youth Wing & Communications Lead',
      category: 'Executive',
      chapter: 'Kilifi Countywide',
      contact: '+254 792 318 650',
      responsibility:
        'Drives youth vocational mobilization, digital communications, and aspirant town-hall documentation.',
    },
    {
      id: 'com-coord-1',
      name: 'Elder Jonathan Mwangangi',
      role: 'Council of Elders & Kilifi North Coordinator',
      category: 'Constituency & Ward Coordinators',
      chapter: 'Kilifi North (Sokoni, Watamu, Tezo)',
      contact: '+254 725 119 840',
      responsibility:
        'Guides consensus among Kilifi North elders and coordinates ward welfare meetings across Sokoni, Watamu, and Mnarani.',
    },
    {
      id: 'com-coord-2',
      name: 'Agnes Kavata Musyoki',
      role: 'Kilifi South Constituency Coordinator',
      category: 'Constituency & Ward Coordinators',
      chapter: 'Kilifi South (Shimo La Tewa, Mtepeni, Junju)',
      contact: '+254 717 604 712',
      responsibility:
        'Coordinates Mtwapa and Shimo La Tewa member registration, women chamas, and rapid family emergency support.',
    },
    {
      id: 'com-coord-3',
      name: 'Peter Kioko Ndeti',
      role: 'Magarini & Ganze Coordinator',
      category: 'Constituency & Ward Coordinators',
      chapter: 'Magarini & Ganze Wards',
      contact: '+254 728 450 933',
      responsibility:
        'Connects farming households and rural traders in Marafa, Gongoni, Bamba, and Ganze with county bursary and water advocacy.',
    },
    {
      id: 'com-coord-4',
      name: 'Stephen Wambua Kyalo',
      role: 'Kaloleni & Rabai Coordinator',
      category: 'Constituency & Ward Coordinators',
      chapter: 'Kaloleni & Rabai (Mariakani, Mwanamwinga, Ruruma)',
      contact: '+254 721 774 305',
      responsibility:
        'Oversees Mariakani corridor mobilization, small-business associations, and ward-level voter civic education.',
    },
  ],
};
