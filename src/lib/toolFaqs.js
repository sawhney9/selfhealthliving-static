// Plain-English "what your number means" FAQs for the /tools calculators.
// Each page renders these with ToolFaq.astro and passes faqJsonLd(slug) to the
// Layout so Google can read them as FAQPage structured data. Answers are plain
// text plus optional links, and must stay consistent with each page's bands.

export const TOOL_FAQS = {
  'homa-ir': [
    {
      q: 'What does HOMA-IR measure?',
      a: 'It estimates insulin resistance: how hard your pancreas has to work to keep your blood sugar steady. Your fasting glucose can look normal for years while your insulin climbs to hold it there. HOMA-IR multiplies the two together, so it can flag that extra effort long before glucose or A1c rise.',
    },
    {
      q: 'What is a good HOMA-IR score?',
      a: 'Lower is better. As a guide, under 1.0 suggests good insulin sensitivity, 1.0 to 1.9 is typical, 2.0 to 2.9 suggests early insulin resistance, and 3.0 or above suggests significant insulin resistance. There is no single official cutoff, and labs measure insulin a little differently, so your own trend on the same lab matters more than one reading.',
    },
    {
      q: 'How do I get the numbers I need?',
      a: 'You need fasting glucose and fasting insulin from the same blood draw, after an 8 to 12 hour fast. Glucose is on most routine panels, but fasting insulin usually is not, so ask your doctor to add it.',
    },
    {
      q: 'Why does HOMA-IR matter more for South Asians?',
      a: 'On average, people of South Asian ancestry carry more insulin resistance than white Europeans at the same body weight, and type 2 diabetes tends to arrive earlier and at a lower BMI. A normal-looking weight and glucose can hide it, which makes an early marker like HOMA-IR more useful.',
      link: { href: '/train/why-diabetes-arrives-earlier-lighter-south-asians/', text: 'Why diabetes arrives earlier and lighter in South Asians' },
    },
    {
      q: 'Can I lower my HOMA-IR?',
      a: 'Yes. It responds to the same habits that improve insulin sensitivity: strength training, walking after meals, losing weight around the waist, more fiber and protein in place of refined carbs, and better sleep. Re-test after about three months to see the change.',
    },
  ],

  'egfr-calculator': [
    {
      q: 'What does eGFR mean?',
      a: 'eGFR (estimated glomerular filtration rate) estimates how much blood your kidneys filter each minute, worked out from the creatinine in your blood plus your age and sex. Creatinine is a waste product from muscle that healthy kidneys clear, so when filtering slows, creatinine rises and eGFR falls.',
    },
    {
      q: 'What is a normal eGFR for my age?',
      a: 'An eGFR of 90 or above is normal. It drifts down gradually with age, so 60 to 89 is common in older adults and is not kidney disease on its own unless there are other signs of kidney damage, such as protein in the urine. Below 60 for three months or more meets the definition of chronic kidney disease.',
    },
    {
      q: 'Why is my result different from my lab report?',
      a: 'Labs may use a different equation. This calculator uses the 2021 CKD-EPI equation, which most US labs now report. Older reports used a 2009 version with a race adjustment, and some labs also report a cystatin C based eGFR, so the numbers can differ slightly.',
    },
    {
      q: 'Can exercise, protein or creatine lower my eGFR?',
      a: 'They can make it read lower without your kidneys changing. A hard workout, a large high-protein meal before the test, creatine supplements, or simply having a lot of muscle all raise creatinine. If a result looks off, ask about a repeat test or a cystatin C test, which muscle does not affect.',
    },
    {
      q: 'What other kidney test should I ask about?',
      a: 'A urine albumin-to-creatinine ratio (UACR). It picks up protein leaking into the urine, an early sign of kidney damage that eGFR can miss. Diabetes and high blood pressure are the leading causes of kidney disease, and people with either are usually advised to have both tests every year.',
    },
  ],

  'triglyceride-hdl-ratio': [
    {
      q: 'What does the triglyceride/HDL ratio tell me?',
      a: 'It combines two numbers from a standard cholesterol panel into one marker that tracks closely with insulin resistance. High triglycerides with low HDL also tend to come with smaller, denser LDL particles, the kind most linked to heart disease, even when LDL itself looks normal.',
    },
    {
      q: 'What is a good triglyceride/HDL ratio?',
      a: 'With both numbers in mg/dL, under 2 is considered optimal, 2 to 4 is borderline, and above 4 is high. These bands only apply to US units, so convert mmol/L results first.',
    },
    {
      q: 'My results are in mmol/L. How do I use this calculator?',
      a: 'Convert both values to mg/dL first: multiply triglycerides by 88.6 and HDL by 38.7. A ratio worked out directly from mmol/L values comes out about 2.3 times smaller, so it cannot be compared with the mg/dL bands.',
    },
    {
      q: 'Why is this ratio useful for South Asians?',
      a: 'The typical South Asian cholesterol pattern is lower HDL and higher triglycerides, with more small, dense LDL particles. That pattern can sit behind an LDL number that looks fine, and this ratio is one of the simplest ways to spot it from a routine panel.',
      link: { href: '/train/cholesterol-panel-looks-fine-heart-risk-south-asians/', text: 'The cholesterol panel that looks fine and the heart risk it hides' },
    },
    {
      q: 'Do I need to fast for this test?',
      a: 'Triglycerides rise after a meal, so a fasting sample gives a more consistent ratio. If your panel was non-fasting, compare it with other non-fasting results, and use the same approach each time you track it.',
    },
  ],
};

TOOL_FAQS['asian-bmi-calculator'] = [
  {
    q: 'Why are BMI cutoffs lower for Asian people?',
    a: 'At the same BMI, many Asian populations carry more body fat, especially around the organs, and develop type 2 diabetes and heart disease at lower weights. A World Health Organization expert consultation reviewed this and recommended extra action points for Asian populations at a BMI of 23 and 27.5, below the standard 25 and 30.',
    link: { href: 'https://pubmed.ncbi.nlm.nih.gov/14726171/', text: 'Lancet, 2004' },
  },
  {
    q: 'What do 23 and 27.5 mean for me?',
    a: 'With the Asian cutoffs, 18.5 to 22.9 is the lower-risk range, 23 to 27.4 means increased risk, and 27.5 or above means high risk. These are risk markers for a population, not a diagnosis, but they are a good reason to check your blood sugar and waist size.',
  },
  {
    q: 'Do the Asian cutoffs apply to South Asians?',
    a: "Yes. The American Diabetes Association recommends diabetes screening for Asian Americans, including South Asians, from a BMI of 23 rather than 25, because screening only from 25 would miss about 36% of Asian Americans who already have type 2 diabetes.",
    link: { href: '/reset/desi/', text: 'The Desi Heart & Sugar Reset' },
  },
  {
    q: 'Is BMI enough on its own?',
    a: "No. BMI only knows your height and weight, so it can't see where fat sits. Pair it with your waist-to-height ratio: a waist under half your height is the simplest check for the hidden fat that drives blood sugar and heart risk.",
    link: { href: '/tools/waist-to-height-ratio/', text: 'Waist-to-height calculator' },
  },
  {
    q: 'What if I lift weights and carry a lot of muscle?',
    a: 'BMI can overstate risk for very muscular people, because muscle is heavy. If a DEXA scan shows your body fat is in a healthy range and most of your weight is muscle, the BMI categories don\'t describe you. Without a DEXA, a waist under half your height and good blood work are good signs that your BMI reflects muscle rather than fat.',
  },
];

export function faqsFor(slug) {
  return TOOL_FAQS[slug] || [];
}

export function faqJsonLd(slug) {
  const faqs = faqsFor(slug);
  if (!faqs.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };
}
