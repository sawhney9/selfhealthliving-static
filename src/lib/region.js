// Which population a post speaks to, so region-specific offers (like the
// signup gift) only show where they fit. Roots articles carry `region` in their
// frontmatter; recipes fall back to their cuisine.
const CUISINE_REGIONS = {
  'south-asian': ['Indian', 'Pakistani', 'Bangladeshi', 'Sri Lankan', 'Nepali'],
};

export function regionOf(frontmatter = {}) {
  if (frontmatter.region) return frontmatter.region;
  const cuisine = frontmatter.recipe?.cuisine;
  return Object.keys(CUISINE_REGIONS).find((r) => CUISINE_REGIONS[r].includes(cuisine)) || null;
}

// Signup copy per region. Pages with no region (or one without its own gift
// yet) offer the general guide.
export const SIGNUP_OFFERS = {
  default: {
    label: 'Free for subscribers',
    heading: 'Free guide: The Heart & Sugar Reset',
    blurb: 'Seven steps to protect your blood sugar and heart after 40, backed by research and written in plain English. Subscribe to SelfHealth Weekly and it arrives in your welcome email, followed by one health email a week.',
  },
  'south-asian': {
    label: 'Free for subscribers',
    heading: 'Free guide: The Desi Heart & Sugar Reset',
    blurb: 'Seven steps to protect your blood sugar and heart, written for South Asians 40+. Subscribe to SelfHealth Weekly and it arrives in your welcome email, followed by one plain-English health email a week.',
  },
};
