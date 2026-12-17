export type CategoryCatalogType = "expense" | "income" | "transfer";

export interface CategoryCatalogItem {
  id: string;
  name: string;
  type: CategoryCatalogType;
  icon: string;
  subcategories: string[];
}

export const CATEGORIES: CategoryCatalogItem[] = [
  // ==========================================
  // EXPENSES
  // ==========================================
  {
    id: "food-dining",
    name: "Food & Dining",
    type: "expense",
    icon: "🍔",
    subcategories: [
      "Groceries & Supermarkets",
      "Vegetables & Fruits",
      "Meat, Fish & Eggs",
      "Milk & Dairy",
      "Restaurants & Dine-in",
      "Street Food & Quick Bites",
      "Tea, Coffee & Cafes",
      "Food Delivery (Swiggy/Zomato/etc.)",
      "Snacks, Bakery & Desserts",
      "Drinking Water Cans",
      "Alcohol, Pubs & Bars",
      "Work / Office Lunch"
    ]
  },
  {
    id: "housing-utilities",
    name: "Housing & Utilities",
    type: "expense",
    icon: "🏠",
    subcategories: [
      "House Rent",
      "Home Loan EMI",
      "Electricity Bill",
      "Water Bill",
      "LPG / Cooking Gas",
      "Broadband / Wi-Fi",
      "Mobile Recharge & Postpaid",
      "DTH / Cable TV",
      "Society / Apartment Maintenance",
      "Maid, Cook & Driver Salary",
      "Home Repairs & Plumbing",
      "Electrical & Hardware",
      "Furniture & Appliances",
      "Home Decor & Cleaning Supplies",
      "Property Tax",
      "Security Deposit"
    ]
  },
  {
    id: "transportation",
    name: "Transportation & Vehicle",
    type: "expense",
    icon: "🚗",
    subcategories: [
      "Petrol / Diesel",
      "EV Charging",
      "Auto / Taxi / Rideshare",
      "Metro / Local Train / Bus",
      "Parking Fees",
      "FASTag / Toll Charges",
      "Vehicle Service & Repairs",
      "Puncture, Wash & Detailing",
      "Vehicle Accessories",
      "Vehicle Insurance",
      "Vehicle Loan EMI",
      "Traffic Fines / Challans",
      "Rental Car / Bike"
    ]
  },
  {
    id: "shopping",
    name: "Shopping & Lifestyle",
    type: "expense",
    icon: "🛍️",
    subcategories: [
      "Clothing & Apparel",
      "Footwear",
      "Bags, Watches & Accessories",
      "Jewelry",
      "Electronics & Gadgets",
      "Mobile & Laptop Accessories",
      "Cosmetics & Skincare",
      "Kitchen & Household Items",
      "Books & Stationery",
      "Festive & Puja Items",
      "Gifts & Hampers",
      "Courier & Shipping"
    ]
  },
  {
    id: "personal-care",
    name: "Personal Care",
    type: "expense",
    icon: "✂️",
    subcategories: [
      "Haircut & Salon",
      "Grooming & Spa",
      "Toiletries (Soap, Shampoo, etc.)",
      "Laundry & Dry Cleaning",
      "Tailoring & Alterations"
    ]
  },
  {
    id: "entertainment",
    name: "Entertainment & Leisure",
    type: "expense",
    icon: "🎬",
    subcategories: [
      "Movies & Theatre",
      "OTT & Streaming (Netflix, Prime, etc.)",
      "Music & App Subscriptions",
      "Gaming & In-App Purchases",
      "Concerts, Sports & Live Events",
      "Theme Parks & Outings",
      "Hobbies & Crafts",
      "Clubbing & Nightlife",
      "Lottery / Betting"
    ]
  },
  {
    id: "health-medical",
    name: "Health & Medical",
    type: "expense",
    icon: "🏥",
    subcategories: [
      "Doctor Consultation",
      "Medicines & Pharmacy",
      "Lab Tests & Scans",
      "Hospitalization & Surgery",
      "Dental Care",
      "Eye Care & Spectacles",
      "Gym & Fitness Membership",
      "Yoga, Sports & Coaching",
      "Protein & Supplements",
      "Mental Health & Therapy",
      "Health Insurance"
    ]
  },
  {
    id: "family-kids",
    name: "Family & Kids",
    type: "expense",
    icon: "👨‍👩‍👧",
    subcategories: [
      "School / College Fees",
      "Daycare & Babysitting",
      "Tuition & Coaching Classes",
      "School Bus / Transport",
      "Uniforms & Books",
      "Baby Food, Diapers & Care",
      "Toys & Games",
      "Allowance / Pocket Money",
      "Parents Support / Family Transfer",
      "Weddings & Family Functions"
    ]
  },
  {
    id: "education-career",
    name: "Education & Career",
    type: "expense",
    icon: "📚",
    subcategories: [
      "Online Courses & Certifications",
      "Exam & Application Fees",
      "Software & SaaS Tools",
      "Work Supplies & Equipment",
      "Networking & Seminars",
      "Resume / Career Services"
    ]
  },
  {
    id: "travel-vacation",
    name: "Travel & Vacation",
    type: "expense",
    icon: "✈️",
    subcategories: [
      "Flights",
      "Trains & Intercity Buses",
      "Hotels, Resorts & Stays",
      "Sightseeing & Tours",
      "Visa & Passport Fees",
      "Travel Insurance",
      "Foreign Exchange Fees",
      "Souvenirs & Travel Shopping"
    ]
  },
  {
    id: "finance-bills",
    name: "Finance, Loans & Taxes",
    type: "expense",
    icon: "💳",
    subcategories: [
      "Credit Card Bill Payment",
      "Personal Loan EMI",
      "Education Loan EMI",
      "Gold Loan Interest",
      "Income Tax & GST",
      "Bank Charges & Late Fees",
      "ATM / Card Annual Fees",
      "Life / Term Insurance",
      "Legal & CA / Accounting Fees",
      "Printing, Xerox & Documentation"
    ]
  },
  {
    id: "pets",
    name: "Pets",
    type: "expense",
    icon: "🐾",
    subcategories: [
      "Pet Food & Treats",
      "Vet Visits & Vaccines",
      "Grooming & Boarding",
      "Pet Toys & Accessories"
    ]
  },
  {
    id: "charity-social",
    name: "Charity & Social",
    type: "expense",
    icon: "🤝",
    subcategories: [
      "Donations & NGOs",
      "Religious Offerings & Temple",
      "Tips & Gratuity",
      "Treating Friends & Colleagues",
      "Group Split / Shared Expenses"
    ]
  },
  {
    id: "business-work",
    name: "Business & Work Expenses",
    type: "expense",
    icon: "💼",
    subcategories: [
      "Office Rent & Utilities",
      "Inventory & Raw Materials",
      "Staff Salaries",
      "Marketing & Ads",
      "Hosting, Domains & Tools",
      "Client Entertainment",
      "Reimbursable Work Expenses"
    ]
  },
  {
    id: "other-expense",
    name: "Miscellaneous / Other",
    type: "expense",
    icon: "📦",
    subcategories: [
      "Money Lost / Misplaced",
      "Forgotten / Cash Adjustment",
      "Uncategorized",
      "Other"
    ]
  },

  // ==========================================
  // INCOME
  // ==========================================
  {
    id: "salary-income",
    name: "Salary & Employment",
    type: "income",
    icon: "💰",
    subcategories: [
      "Monthly Salary",
      "Annual / Performance Bonus",
      "Overtime & Incentives",
      "Arrears",
      "Expense Reimbursement",
      "Gratuity / Severance"
    ]
  },
  {
    id: "business-income",
    name: "Business & Freelance",
    type: "income",
    icon: "💻",
    subcategories: [
      "Freelance / Client Payments",
      "Business Revenue / Sales",
      "Consulting Fees",
      "Commission & Affiliate",
      "Side Hustle / Content Creation"
    ]
  },
  {
    id: "investment-income",
    name: "Investments & Passive",
    type: "income",
    icon: "📈",
    subcategories: [
      "Dividends",
      "Bank / FD Interest",
      "Stock / Mutual Fund Profits",
      "Rental Income",
      "Crypto Profits",
      "Bond / Chit Fund Returns"
    ]
  },
  {
    id: "other-income",
    name: "Other Income",
    type: "income",
    icon: "🎁",
    subcategories: [
      "Cashback & Rewards",
      "Refunds & Returns",
      "Gifts & Festive Money",
      "Selling Used Items",
      "Insurance Payout",
      "Tax Refund",
      "Allowance / Pocket Money",
      "Scholarship / Stipend",
      "Other"
    ]
  },

  // ==========================================
  // TRANSFERS / INVESTMENTS / DEBT
  // ==========================================
  {
    id: "savings-investments",
    name: "Savings & Investments",
    type: "transfer",
    icon: "🏦",
    subcategories: [
      "Mutual Funds / SIP",
      "Stocks & ETFs",
      "Fixed Deposit (FD) / RD",
      "PPF / EPF / NPS",
      "Gold / Silver",
      "Emergency Fund",
      "Crypto",
      "Real Estate",
      "Chit Fund"
    ]
  },
  {
    id: "account-transfers",
    name: "Transfers & Debt",
    type: "transfer",
    icon: "🔄",
    subcategories: [
      "Self Bank Transfer",
      "ATM Cash Withdrawal",
      "Cash Deposit",
      "Wallet / UPI Lite Top-up",
      "Money Lent to Friends/Family",
      "Debt Repayment Received",
      "Money Borrowed",
      "Repaying Borrowed Money"
    ]
  }
];
