/**
 * ============================================================================
 * EAST MAIN MUSIC FEST (EMMF) — CENTRALIZED CONTENT CONFIGURATION
 * ============================================================================
 *
 * HOW TO EDIT THIS SITE:
 * Almost every date, headline, FAQ, social link, sponsorship tier, and URL
 * on the website is controlled from this single file.
 *
 * - Want to hide a social media platform? Set `enabled: false` on that item.
 * - Want to update the fundraising progress bar? Edit `fundraising.raisedAmount`
 *   and `fundraising.goalAmount`.
 * - Want to point "Donate Now" to a live GoFundMe or MADE CDC portal?
 *   Update `fundraising.donateUrl` and set `fundraising.isPlaceholderDonateUrl: false`.
 *
 * After editing, run `npm run build` (or push to `main` for GitHub Pages).
 */

export const festivalConfig = {
  // --------------------------------------------------------------------------
  // 1. CORE EVENT DETAILS
  // --------------------------------------------------------------------------
  event: {
    name: 'East Main Music Fest',
    shortName: 'EMMF',
    year: '2027',
    tagline: 'MAKE THE MILE',
    dateDisplay: 'Saturday, October 9, 2027',
    timeDisplay: '3:00 PM – 7:00 PM',
    timeNote: 'Hours subject to final confirmation',
    locationShort: 'Downtown Mason, OH',
    locationFull: 'East Main Street, Downtown Mason, OH 45040',
    mileDescription: 'The Mason Mile — Mason Montgomery Rd to Dawson St',
    admissionBadge: 'FREE • ALL AGES • LIVE LOCAL MUSIC ON THE MASON MILE',
    admissionShort: 'FREE & Family-Friendly (All Ages)',
    heroHook:
      'Spend an October afternoon strolling The Mason Mile with live local musicians on front porches and patios, downtown eateries, food trucks, and community fun.',
    about:
      'East Main Music Fest is a volunteer-led community music festival sponsored by MADE CDC in partnership with the City of Mason. Local bands, solo artists, and performers play 45-minute sets on front porches, sidewalks, and inside East Main Street eateries and businesses.',
    contactEmail: 'Eastmainmusicfest@gmail.com',
    prototypeReviewLabel: '2027 Community Preview • Prepared for MADE CDC Review',
  },

  // --------------------------------------------------------------------------
  // 2. QUICK FESTIVAL STATS (Displayed in Hero / Highlights)
  // --------------------------------------------------------------------------
  stats: [
    { value: '27+', label: 'Local Performers', note: 'Hosted in 2025 & growing' },
    { value: '15+', label: 'Downtown Venues', note: 'Porches, patios & eateries' },
    { value: '45 min', label: 'Live Music Sets', note: 'Five rotating time slots' },
    { value: 'FREE', label: 'All-Ages Admission', note: 'Open to the whole community' },
  ],

  // --------------------------------------------------------------------------
  // 3. ATTENDEES SECTION & EVENT-DAY COMPANION PREVIEW
  // --------------------------------------------------------------------------
  attendees: {
    eyebrow: 'For Attendees',
    heading: 'An Afternoon of Live Music Along The Mason Mile',
    subheading:
      'Bring family, friends, and neighbors to Downtown Mason. No tickets required — just stroll East Main Street from Mason Montgomery Rd to Dawson St and soak in the sound.',
    cards: [
      {
        id: 'stages',
        icon: 'music',
        title: 'Porch & Patio Stages',
        description:
          'Stroll East Main Street as local bands, acoustic acts, and solo artists perform outside on porches and sidewalks and inside participating downtown businesses.',
        badge: '15+ Venues',
      },
      {
        id: 'food',
        icon: 'utensils',
        title: 'Food, Drinks & Local Specials',
        description:
          'Enjoy East Main Street eateries, festival-day collaborations, seasonal treats, and local food trucks parked along the corridor.',
        badge: 'Eat Local',
      },
      {
        id: 'raffle',
        icon: 'ticket',
        title: 'Punch Card Raffle',
        description:
          'Grab a free festival punch card from volunteers along East Main, visit participating stops, and turn it in to MADE CDC for raffle prizes.',
        badge: 'Win Prizes',
      },
      {
        id: 'vote',
        icon: 'qr',
        title: 'Vote for Your Favorite Act',
        description:
          'Scan QR codes at performance spots on event day to cheer on and vote for your favorite local performers across the fest.',
        badge: 'Fan Favorite',
      },
    ],
    companionPreview: {
      badge: 'Coming October 2027',
      title: '2027 Lineup & Interactive Map',
      subtitle: 'Mobile Event-Day Companion Preview',
      description:
        'Right before festival day, this hub transforms into a pocket-friendly guide for your phone while you walk East Main Street.',
      features: [
        {
          label: 'Live Set Schedule',
          detail: 'Filter 5 rotating time slots (3:00–7:00 PM) by stage or genre',
        },
        {
          label: 'Mason Mile Venue Map',
          detail: 'Porches, patios, indoor stages & accessible sidewalks',
        },
        {
          label: 'Food Trucks & Restrooms',
          detail: 'Truck parking zones, local eateries, public restrooms & parking lots',
        },
        {
          label: 'One-Tap QR Voting',
          detail: 'Cast your vote for Fan Favorite Act right from your phone',
        },
      ],
      sampleSlots: [
        { time: '3:00 PM', stage: 'Main Porch Stage', act: '2027 Artist Lineup TBA', tag: 'Acoustic / Folk' },
        { time: '3:45 PM', stage: 'Patio Bistro Stage', act: '2027 Artist Lineup TBA', tag: 'Indie / Pop' },
        { time: '4:30 PM', stage: 'Dawson Corner Stage', act: '2027 Artist Lineup TBA', tag: 'Classic Rock' },
      ],
    },
  },

  // --------------------------------------------------------------------------
  // 4. PHOTO & VIDEO GALLERY PLACEHOLDER STRIP
  // --------------------------------------------------------------------------
  galleryComingSoon: {
    eyebrow: 'Festival Highlights',
    heading: 'Photo & Video Gallery — Coming Soon',
    description:
      'Official 2026 recap clips and 2027 event photography will live right here. Have photos or reels from past East Main Music Fests? Share them with our team!',
    frames: [
      {
        title: 'Front Porch Sets',
        subtitle: 'Intimate acoustic & full-band performances',
        accent: 'from-emmf-indigo to-emmf-purple',
      },
      {
        title: 'The Mason Mile Crowd',
        subtitle: 'Neighbors, families & music lovers downtown',
        accent: 'from-emmf-purple to-emmf-magenta',
      },
      {
        title: 'Eateries & Food Trucks',
        subtitle: 'Local flavors & festival-day specials',
        accent: 'from-emmf-magenta to-emmf-pink',
      },
      {
        title: 'Community Spotlight',
        subtitle: 'Volunteers, punch cards & QR fan voting',
        accent: 'from-emmf-pink to-emmf-coral',
      },
    ],
  },

  // --------------------------------------------------------------------------
  // 5. MUSICIANS OVERVIEW SECTION
  // --------------------------------------------------------------------------
  musicians: {
    eyebrow: 'For Musicians & Performers',
    heading: 'Play Downtown Mason This October',
    subheading:
      'Soloists, duos, bands, and acoustic ensembles — we want to showcase Greater Cincinnati and Mason talent along East Main Street.',
    highlights: [
      {
        title: 'Five 45-Minute Time Slots (3:00–7:00 PM)',
        detail:
          'Perform on welcoming front porches, sidewalks, patios, and indoor business venues along The Mason Mile.',
      },
      {
        title: 'Family-Friendly / All-Ages Performances',
        detail:
          'All music and stage presence must be family-friendly. Performers under 18 are welcome and must be accompanied by a parent or guardian.',
      },
      {
        title: 'Quick Setup, Own Gear & Respectful Volume',
        detail:
          'Fast setup and tear-down keep the schedule rolling. Performers bring their own instruments/PA and manage volume respectfully for neighboring stages.',
      },
      {
        title: 'Tips + 2027 Musician Cash Prize Pot',
        detail:
          'Acts play for audience tips (bring tip jars + Venmo QR signage) and are eligible for our new business-funded 2027 musician cash reward pot.',
      },
    ],
    promoKit: {
      badge: 'New for 2027',
      title: 'Built-In Promo & Repost Kit',
      description:
        'Selected musicians receive ready-to-share square and story graphics plus pre-written captions so you can easily promote your set time and venue on Instagram and Facebook — and we will repost your updates to amplify your crowd!',
    },
    ctaLabel: 'Open 2027 Musician Application',
  },

  // --------------------------------------------------------------------------
  // 6. GET INVOLVED (FOOD TRUCKS, BUSINESSES, VOLUNTEERS)
  // --------------------------------------------------------------------------
  getInvolved: {
    eyebrow: 'Get Involved',
    heading: 'Help Make The Mile Come Alive',
    subheading:
      'East Main Music Fest thrives because of local food trucks, downtown businesses, sponsors, and community volunteers.',
    foodTrucks: {
      title: 'Food Trucks',
      badge: 'Interest Open',
      description:
        'Interested in serving hungry festival-goers at EMMF 2027? Tell us about your menu, footprint, and generator needs so our committee can plan placement along East Main.',
      ctaLabel: 'Submit Food Truck Interest',
    },
    businesses: {
      title: 'East Main Businesses & Sponsors',
      badge: 'Partner With Us',
      description:
        'Host a musician on your porch or patio, run a festival-day food or retail special, or contribute to the 2027 business-funded musician cash reward pot.',
      primaryCtaLabel: 'Explore Sponsorships',
      secondaryCtaLabel: 'Email the EMMF Team',
    },
    volunteers: {
      title: 'Volunteers',
      badge: 'Sign-Ups Open Spring 2027',
      description:
        'Help welcome musicians at check-in, distribute punch cards and maps, guide attendees along The Mason Mile, and keep event-day operations running smoothly.',
      note: 'Formal volunteer shift sign-ups open Spring 2027. Email us anytime to join the early interest list.',
      ctaLabel: 'Join Early Volunteer List',
    },
  },

  // --------------------------------------------------------------------------
  // 7. FAQ ITEMS (Expandable Accordion)
  // --------------------------------------------------------------------------
  faqs: [
    {
      id: 'free',
      question: 'Is East Main Music Fest free to attend?',
      answer:
        'Yes! East Main Music Fest is 100% free to attend — no tickets or wrist bands needed. We encourage guests to support local performers with tips (cash or Venmo QR codes) and grab food, drinks, or treats from East Main eateries and food trucks.',
    },
    {
      id: 'parking',
      question: 'Where do I park for the festival?',
      answer:
        'Free public parking is available in Downtown Mason municipal lots and nearby side streets just off East Main Street (between Mason Montgomery Rd and Dawson St). Exact event-day parking pins and road/walkway notes will be published in the 2027 Event-Day Companion map before October 9.',
    },
    {
      id: 'family',
      question: 'Is the event family-friendly?',
      answer:
        'Absolutely! EMMF is designed for all ages. Every performing act agrees to keep lyrics and performances family-friendly, and kids love strolling The Mason Mile, collecting punch card stamps, and discovering live instruments up close.',
    },
    {
      id: 'rain',
      question: 'What happens if it rains?',
      answer:
        'Light rain or shine, many East Main Street businesses host indoor spaces and covered porches. In the event of severe weather or lightning, the EMMF organizing committee and MADE CDC will announce schedule adjustments or updates on our Instagram and Facebook channels and right here on this site.',
    },
    {
      id: 'musicians-pay',
      question: 'How do bands and solo artists apply and get paid?',
      answer:
        'Performers can apply online using our 2027 Musician Application page. EMMF is a community-enrichment festival sponsored by MADE CDC where acts play for audience tips (with tip jars and Venmo QR signage) — and new for 2027, selected performers are also eligible for our business-funded Musician Cash Prize Pot.',
    },
    {
      id: 'business-foodtruck',
      question: 'How can my business or food truck participate?',
      answer:
        'Food trucks can submit an interest form directly from the "Get Involved" section on our home page. Downtown businesses and local sponsors can host a stage, run a festival special, or sponsor the festival and musician prize pot — visit the Support & Donate page or email Eastmainmusicfest@gmail.com to connect with our committee.',
    },
  ],

  // --------------------------------------------------------------------------
  // 8. SUPPORT, DONATE & SPONSOR PAGE CONFIG
  // --------------------------------------------------------------------------
  fundraising: {
    prototypeBadge: 'Fundraising Concept Preview — Managed in Partnership with MADE CDC',
    headline: 'Keep East Main Music Fest Free & Growing',
    subheadline:
      'Community donations and local business sponsorships keep admission 100% free while rewarding the local musicians who fill Downtown Mason with music.',
    goalAmount: 5000,
    raisedAmount: 0,
    currencySymbol: '$',
    goalLabel: '2027 Community Goal',
    trackerCaption:
      'Illustrative concept tracker for MADE CDC review — figures update here once the 2027 campaign launches.',
    allocations: [
      {
        title: 'Musician Cash Prize Pot',
        description:
          'Directly rewards local performers through our new 2027 business- and community-backed prize pot.',
        accent: 'bg-emmf-pink',
      },
      {
        title: 'Sound, Signage & Logistics',
        description:
          'Covers stage markers, Venmo/QR voting signs, maps, punch cards, and event-day operations.',
        accent: 'bg-emmf-coral',
      },
      {
        title: 'Free Family Programming',
        description:
          'Keeps East Main Music Fest welcoming, accessible, and 100% free for every Mason neighbor.',
        accent: 'bg-emmf-indigo',
      },
    ],
    // Community Donation Card Settings
    communityLane: {
      title: 'Community Donations',
      subtitle: 'Individuals & Music Fans',
      description:
        'Every $10, $25, or $50 contribution helps keep East Main Music Fest 100% free for families and directly supports local Mason-area musicians.',
      suggestedAmounts: ['$10', '$25', '$50', '$100'],
      // Update this URL when a live GoFundMe / Crowdfunding or MADE CDC portal link is finalized:
      donateUrl: 'https://www.gofundme.com/f/east-main-music-fest-2027-placeholder',
      isPlaceholderDonateUrl: true,
      donatePlaceholderNote:
        'Placeholder for GoFundMe / Crowdfunding Campaign or MADE CDC Official Donation Portal',
      madeCdcSupportUrl: 'https://www.madecdc.org/support-us',
      madeCdcSupportLabel: 'Visit MADE CDC Official Support Us Page',
    },
    // Business Sponsorship Card Settings
    sponsorLane: {
      title: 'Local Business Sponsorships & Musician Prize Pot',
      subtitle: 'Businesses, Eateries & Community Partners',
      description:
        'Partner with East Main Music Fest to spotlight your brand along The Mason Mile and fund our new 2027 Business-Funded Musician Cash Reward Pot.',
      inquirySubject: 'EMMF 2027 Sponsorship & Musician Prize Pot Inquiry',
      inquiryBody:
        'Hi East Main Music Fest Team,\n\nI am interested in learning more about 2027 sponsorship opportunities and/or contributing to the Musician Cash Prize Pot.\n\nBusiness Name:\nContact Name:\nPhone:\nPreferred Tier / Interest:\n',
      // Easily editable example sponsorship tiers
      tiers: [
        {
          name: 'Community Supporter',
          suggestedAmount: '$250',
          highlight: false,
          benefits: [
            'Business name & link on the EMMF website',
            'Social media thank-you shoutout',
            'Custom "Proud Sponsor" graphic for your Instagram/Facebook',
          ],
        },
        {
          name: 'Stage / Venue Partner',
          suggestedAmount: '$500',
          highlight: true,
          benefits: [
            'Logo featured on festival website, poster & stage signage',
            'Dedicated social spotlight + custom "Proud Sponsor" repost kit',
            'Featured stop or callout on the Event-Day Punch Card',
            'Contribution highlighted in the 2027 Musician Cash Prize Pot',
          ],
        },
        {
          name: 'Presenting Mile Sponsor',
          suggestedAmount: '$1,000+',
          highlight: false,
          benefits: [
            'Top-tier logo placement across website, posters & Event-Day Companion',
            'Lead recognition as a 2027 Musician Prize Pot Champion',
            'Prime punch card feature & multiple social media highlights',
            'Recognition in MADE CDC & community festival announcements',
          ],
        },
      ],
    },
    governanceNote:
      'Official donation processing, sponsorship invoicing, and tax-deductibility details will be finalized and administered through MADE CDC.',
  },

  // --------------------------------------------------------------------------
  // 9. SOCIAL MEDIA HUB (Toggle any channel on/off via `enabled: true/false`)
  // --------------------------------------------------------------------------
  socialLinks: [
    {
      id: 'instagram',
      name: 'Instagram',
      handle: '@eastmainmusicfest',
      url: 'https://instagram.com/eastmainmusicfest',
      primary: true,
      enabled: true,
      comingSoon: true,
      note: 'Main community feed, artist reels & promo reposts',
    },
    {
      id: 'facebook',
      name: 'Facebook',
      handle: 'East Main Music Fest',
      url: 'https://facebook.com/eastmainmusicfest',
      primary: true,
      enabled: true,
      comingSoon: true,
      note: 'Event RSVPs, schedule updates & Mason community shares',
    },
    {
      id: 'tiktok',
      name: 'TikTok',
      handle: '@eastmainmusicfest',
      url: 'https://tiktok.com/@eastmainmusicfest',
      primary: false,
      enabled: true,
      comingSoon: true,
      note: 'Short-form soundchecks & Mason Mile vibes',
    },
    {
      id: 'youtube',
      name: 'YouTube',
      handle: 'East Main Music Fest',
      url: 'https://youtube.com/@eastmainmusicfest',
      primary: false,
      enabled: true,
      comingSoon: true,
      note: 'Recap videos & performer highlights',
    },
    {
      id: 'spotify',
      name: 'Spotify',
      handle: 'EMMF 2027 Artist Playlist',
      url: 'https://open.spotify.com/',
      primary: false,
      enabled: true,
      comingSoon: true,
      note: 'Stream 2027 artists before festival day',
    },
    {
      id: 'x',
      name: 'X (Twitter)',
      handle: '@eastmainmusic',
      url: 'https://x.com/eastmainmusic',
      primary: false,
      enabled: true,
      comingSoon: true,
      note: 'Quick festival-day announcements',
    },
  ],

  // --------------------------------------------------------------------------
  // 10. PARTNER ORGANIZATIONS & EXTERNAL LINKS
  // --------------------------------------------------------------------------
  partners: [
    {
      id: 'made-cdc',
      name: 'MADE CDC',
      role: 'Presenting Community Sponsor',
      url: 'https://www.madecdc.org/',
    },
    {
      id: 'city-of-mason',
      name: 'City of Mason / Imagine Mason',
      role: 'Municipal Community Partner',
      url: 'https://www.imaginemason.org/',
    },
    {
      id: 'warren-county',
      name: "Ohio's Largest Playground",
      role: 'Warren County Tourism Partner',
      url: 'https://www.ohioslargestplayground.com/',
    },
  ],

  // --------------------------------------------------------------------------
  // 11. MUSICIAN APPLICATION AGREEMENT CLAUSES
  // --------------------------------------------------------------------------
  musicianAgreements: [
    {
      id: 'setupTeardown',
      label:
        'I am responsible for setting up and tearing down all of my equipment promptly and leaving the performance area clear and as found.',
    },
    {
      id: 'communityTips',
      label:
        'I understand that East Main Music Fest is a community-enrichment event sponsored by MADE CDC, and I agree to play for audience tips (with eligibility for any 2027 community/business cash reward pot).',
    },
    {
      id: 'holdHarmless',
      label:
        'I agree to hold harmless the hosting business, MADE Chamber, and the City of Mason for any lost, stolen, or damaged items or incidents.',
    },
    {
      id: 'familyFriendly',
      label:
        'I agree that my performance, lyrics, and stage presentation will be 100% family-friendly and appropriate for all ages.',
    },
    {
      id: 'indemnify',
      label:
        'I agree to indemnify, defend, and hold harmless MADE Chamber, MADE CDC, and their officers, directors, employees, managers, and agents from any loss, liability, claim, damage, or expense arising from my participation in East Main Music Fest.',
    },
  ],
};
