export const person = {
  name: 'Yajat Mehta',
  role: 'Wealth Management & Investments',
  credential: 'CFA Program Level I Candidate',
  exam: 'May 2027',
  university: 'Arizona State University',
  move: 'Relocating to Dubai in February 2027.',
  city: 'Delhi, India',
  email: 'official.yajatmehta@gmail.com',
  phone: '+91 97170 25792',
  linkedin: 'https://www.linkedin.com/in/yajat-mehta/',
  headline: 'Wealth Management | Investment Research | Client Relationships',
  degrees: ['B.S. in Business Data Analytics', 'B.S. in Artificial Intelligence in Business'],
  studyPeriod: 'Aug 2022 – May 2026',
  gpa: '3.56',
  goals:
    'I’m looking for associate or analyst roles in wealth management, client relationships and investment research.',
  intent:
    'I’m moving from Delhi to Dubai for an internship in February 2027. I’m seeking roles in wealth management, private client services, investment research and business development. I bring experience in B2B sales and data analysis. My long-term goal is to manage relationships with high-net-worth and ultra-high-net-worth families.',
  cv: '/assets/Yajat-Mehta-CV.pdf',
}
export const experience = [
  [
    'Aug – Nov 2026',
    'Sales & Business Development Intern',
    'B M Khanna & Bros Pvt. Ltd. · Textile and apparel distribution',
    'I called 10–30 current and prospective business clients a day to understand their purchasing needs. I compared supplier quotes and coordinated orders with clients and suppliers.',
  ],
  [
    'May – Aug 2023',
    'Data Analyst Intern',
    'Shree Mehta Papers Pvt. Ltd. · Wholesale paper distribution',
    'I used Excel and Tableau to study seasonal demand, forecast inventory needs and report pricing trends to the purchasing team.',
  ],
]
export const projects = [
  {
    id: 'wealth',
    chapter: 'Wealth Advisory',
    short: 'Wealth',
    type: 'Independent study · All figures hypothetical',
    title: 'Multi-Asset Portfolio Construction & Wealth Advisory',
    intro:
      'How could a Dubai family fund $300,000 in annual spending while protecting the purchasing power of a $10 million portfolio?',
    body: 'I modeled an entrepreneurial family’s strategic asset allocation, researched funds and assessed suitability across five economic stress scenarios. I reduced US concentration, but annual income still fell $175,950 short of spending and fees.',
    metrics: [
      ['$628,000', 'Modeled cut in US equity exposure'],
      ['$1 million', 'Liquidity reserve'],
      ['3.33 years', 'Spending coverage'],
    ],
    link: 'Multi-Asset-Wealth-Advisory',
    action: 'View Full Case Study',
  },
  {
    id: 'equity',
    chapter: 'Equity Research',
    short: 'Equity',
    type: 'Independent equity research · Historical model',
    title: 'Apple Equity Research & Portfolio Risk Analysis',
    intro:
      'Could growth in Apple’s services business offset weaker device demand and pressure on chip supplies?',
    body: 'I tested that thesis with a five-year discounted cash flow (DCF) model and relative valuation using forward P/E. A reverse DCF showed what the price required. I assessed portfolio suitability with a 1% loss budget.',
    metrics: [
      ['$101–$232', 'Modeled value per share'],
      ['7.38%', 'Implied perpetual growth'],
    ],
    note: 'Historical scenarios only. These figures are not live price targets.',
    link: 'Apple-Equity-Research-Portfolio-RiskAnalysis',
    action: 'Read Full Research',
  },
  {
    id: 'bank',
    chapter: 'UAE Banking',
    short: 'Banking',
    type: 'Crescent Gulf Bank · Fictional bank · All data synthetic',
    title: 'UAE Wealth Management — Financial Performance & Forecasting',
    intro: 'How much growth came from attracting new assets, and how much came from rising markets?',
    link: 'FP-A-Forecasting---Wealth-Management',
    action: 'View Full Analysis',
  },
]
export const dashboard = [
  {
    label: 'AUM & Growth',
    period: 'FY2025',
    metrics: [
      ['AED 571.21M', 'Closing AUM'],
      ['14.24%', 'Annual growth'],
    ],
    series: [
      ['Market appreciation', 'AED 48.47M', 68],
      ['Net new money', 'AED 22.74M', 32],
    ],
    note: 'Market appreciation accounted for about 68% of the increase in assets under management (AUM).',
  },
  {
    label: 'Profitability',
    period: 'FY2025',
    metrics: [
      ['AED 4.12M', 'Revenue'],
      ['≈ AED 924,925', 'Operating profit'],
    ],
    series: [
      ['Cost to income', '77.56%', 77.56],
      ['Operating margin', '22.44%', 22.44],
    ],
    note: 'Expenses exceeded budget by AED 119,000, absorbing nearly all of the AED 121,000 in additional revenue.',
  },
  {
    label: 'Forecasting',
    period: 'FY2026',
    metrics: [
      ['0.35%', 'Closing AUM error'],
      ['0.83%', 'Annual expense error'],
    ],
    series: [
      ['Base forecast profit', 'AED 1.23M', 100],
      ['Simulated profit', 'AED 899,480', 73.4],
    ],
    note: 'I tested quarterly forecasts against withheld synthetic results. The model overstated profit by 36.24%. A simple historical benchmark predicted both revenue and profit more accurately.',
  },
]
export const chapters = [
  { id: 'desk', chapter: 'Investment Desk', short: 'Desk' },
  ...projects,
  { id: 'contact', chapter: 'Contact', short: 'Contact' },
]
export const skills = [
  [
    'Client relationships & business development',
    'B2B prospecting, needs assessment, outbound sales and order coordination',
  ],
  [
    'Wealth management & portfolio analysis',
    'Risk profiling, strategic asset allocation, liquidity planning and investment suitability',
  ],
  ['Investment research', 'Fund selection, equities, fixed income and macroeconomic scenarios'],
  [
    'Financial analysis & valuation',
    'Cash flow modeling, DCF, relative valuation, forecasting and sensitivity analysis',
  ],
  ['Technical tools', 'Excel, Power Query, Python, SQL, Tableau and Power BI'],
]
export const research = {
  wealth: {
    slug: 'private-wealth',
    summary:
      'The hypothetical reserve met the family’s near-term spending needs, but the base case fell 66.5 basis points short of preserving purchasing power.',
    heading: 'Annual cash needs and income',
    series: [
      ['Spending and fees', '$390,000', 100],
      ['Modeled investment income', '$214,050', 54.88],
      ['Annual funding gap', '$175,950', 45.12],
    ],
    detail: [
      [
        'The family’s balance sheet',
        'The fictional family owns a logistics business. A trade slowdown or a rise in fuel costs could affect its income at the same time as its investments. I treated those exposures as part of the allocation decision.',
      ],
      [
        'Fund selection and concentration',
        'I compared global and Indian equity funds, government and corporate bonds, gold and short-term US Treasury bills. Diversification cut modeled US equity exposure by $628,300, or 22.22%. Indian equities introduced a different sensitivity to oil prices.',
      ],
      [
        'Liquidity and capital preservation',
        'The reserve covered 3.33 years of household spending before fees. Annual income of $214,050 fell short of spending plus fees by $175,950. At a modeled net return of 4.835%, the family finished the base year with $10,183,500. Inflation still eroded purchasing power.',
      ],
    ],
    limit:
      'The five stress tests explore selected shocks. They assign no probabilities and cannot establish how long the reserve would last through repeated market declines.',
  },
  equity: {
    slug: 'apple-equity',
    summary:
      'The base DCF estimated $156.57 per share. Even the bull case fell below the price used in the December 2026 model.',
    heading: 'Historical values per share · 15 December 2026',
    series: [
      ['Bear DCF', '$101.09', 43.51],
      ['Base DCF', '$156.57', 67.39],
      ['Bull DCF', '$232.34', 100],
      ['Forward P/E comparison', '$184.28', 79.31],
    ],
    detail: [
      [
        'The investment thesis',
        'I modeled services rising from 25.75% of revenue in FY2026 to 29.61% in FY2031. That mix could support margins even as softer device demand, semiconductor constraints and geopolitical risk weighed on hardware sales.',
      ],
      [
        'What the price implied',
        'I discounted five years of projected cash flows at a base cost of capital of 9.72%. The base model used 2.5% terminal growth. Holding the discount rate constant, the reverse DCF required 7.38% perpetual growth to explain the reference price. I also checked the result against forward earnings multiples.',
      ],
      [
        'Position sizing',
        'In a hypothetical $10 million portfolio, I limited the modeled loss attributable to Apple to 1% of total wealth. After accounting for existing exposure, the bear case left room for about $43,650 in additional Apple shares.',
      ],
    ],
    limit:
      'A different discount rate, terminal margin or growth assumption changes the valuation substantially. The sizing exercise applies only to this hypothetical portfolio and its loss budget.',
  },
  bank: {
    slug: 'wealth-performance',
    summary:
      'Closing assets rose 14.24%, but markets drove most of the increase. Higher costs absorbed almost all of the revenue above budget.',
    detail: [
      [
        'Reconciling assets',
        'I used Excel and Power Query to reconcile monthly assets by product and client segment. Opening assets of AED 500 million plus net inflows and market appreciation reconciled to AED 571.21 million. This separated relationship-driven growth from the effect of markets.',
      ],
      [
        'Revenue and operating costs',
        'I compared the management income statement with the budget. Looking at revenue alone would have missed the expense overrun. The bank retained about 22 fils of operating profit for each dirham of revenue.',
      ],
      [
        'Testing a forecast',
        'I built quarterly bear, base and bull scenarios from net inflows, market returns, fee yields and expense growth. I froze the assumptions before comparing them with held-out synthetic outcomes. The base case projected closing AUM of AED 620.97 million against AED 618.82 million in the simulation.',
      ],
    ],
    limit:
      'The test covers one simulated year. Small errors in revenue and costs combined into a much larger error in profit. The results cannot establish forecast reliability for a real bank.',
  },
}
