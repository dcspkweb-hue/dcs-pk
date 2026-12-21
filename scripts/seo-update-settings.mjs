/**
 * Updates page-level SEO settings (meta titles/descriptions/keywords) and one outdated FAQ answer
 * in MongoDB with Pakistan/Lahore search intent.
 *
 *   node scripts/seo-update-settings.mjs          -> preview only (no writes)
 *   node scripts/seo-update-settings.mjs --apply  -> back up current values, then write
 *
 * The backup is written to database/seo-backup-<timestamp>.json so every change can be reverted.
 */
import fs from 'node:fs';
import path from 'node:path';
import mongoose from 'mongoose';

const APPLY = process.argv.includes('--apply');

// Load .env.local without extra dependencies
const envPath = path.resolve('.env.local');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^"|"$/g, '');
  }
}

const SETTINGS = {
  meta_title: 'Cyber Security & IT Company in Lahore | Dream Cyber Security',
  meta_description:
    'Lahore-based cyber security and IT company: VAPT, web and app development, AI chatbots, SEO and practical IT courses for businesses across Pakistan.',
  meta_keywords:
    'cyber security company in lahore, it company in lahore, penetration testing pakistan, web development company lahore, ai chatbot pakistan, it courses lahore',

  about_meta_title: 'About Dream Cyber Security | IT Company in Gulberg, Lahore',
  about_meta_description:
    'Meet Dream Cyber Security: a Lahore team for cyber security, software, AI automation, design and marketing, with a skills academy in Gulberg II.',
  about_meta_keywords: 'about dream cyber security, it company lahore, cyber security company gulberg lahore',

  services_meta_title: 'IT & Cyber Security Services in Lahore, Pakistan',
  services_meta_description:
    'VAPT, web and app development, e-commerce, AI chatbots, SEO, social media, video and design services in Lahore for businesses across Pakistan.',
  services_meta_keywords:
    'it services lahore, cyber security services pakistan, web development lahore, ecommerce website pakistan, seo services lahore',

  courses_meta_title: 'IT Courses in Lahore: Cyber Security, AI, Web & Design',
  courses_meta_description:
    'Practical IT courses in Lahore and online: cyber security, AI automation, web development, digital marketing, graphic design and video editing.',
  courses_meta_keywords:
    'it courses in lahore, cyber security course lahore, ai automation course pakistan, web development course lahore, digital marketing course lahore',

  portfolio_meta_title: 'Portfolio: Web, Security & Design Projects in Pakistan',
  portfolio_meta_description:
    'Websites, security audits, AI automations, branding and video projects delivered by Dream Cyber Security for clients in Lahore and across Pakistan.',
  portfolio_meta_keywords: 'web development portfolio lahore, cyber security projects pakistan, branding portfolio lahore',

  videos_meta_title: 'Cyber Security, AI & Video Editing Videos | DCS Lahore',
  videos_meta_description:
    'Tutorials, course previews and project showcases on cyber security, AI automation, web development, video editing and design from our Lahore team.',
  videos_meta_keywords: 'cyber security videos urdu, ai automation tutorials, video editing tutorials pakistan',

  team_meta_title: 'Our Team: Cyber Security & IT Experts in Lahore',
  team_meta_description:
    'Meet the Dream Cyber Security team in Lahore: security analysts, developers, AI automation experts, designers, video editors and SEO specialists.',
  team_meta_keywords: 'cyber security experts lahore, it team lahore, dream cyber security team',

  contact_meta_title: 'Contact Dream Cyber Security | Gulberg II, Lahore',
  contact_meta_description:
    'Call or WhatsApp +92 316 5478855, email dcsltd.pk@gmail.com or visit Central Tower I, Hali Road, Gulberg II, Lahore for IT, security and course enquiries.',
  contact_meta_keywords: 'contact dream cyber security, it company gulberg lahore, cyber security consultation lahore',

  faq_meta_title: 'FAQs: IT Services, Cyber Security & Courses in Lahore',
  faq_meta_description:
    'Answers about our security, web, AI and marketing services, pricing, timelines and confidentiality, plus DCS Skill Academy fees and classes in Lahore.',
  faq_meta_keywords: 'it services faq lahore, cyber security faq pakistan, it course fees lahore',

  blog_meta_title: 'Tech Blog: Cyber Security, AI, Web & Marketing Guides',
  blog_meta_description:
    'Practical guides for Pakistani businesses and students on cyber security, AI automation, web development, e-commerce, digital marketing and design.',
  blog_meta_keywords: 'cyber security blog pakistan, ai automation guide, web development pakistan, digital marketing lahore',
};

// The live FAQ lists course durations that no longer match the course pages.
const FAQ_UPDATES = [
  {
    question: 'What courses does DCS Skill Academy offer?',
    answer:
      'DCS Skill Academy offers Cyber Security with Ethical Hacking and SOC (3 months), Full Stack Web Development with the MERN stack (3 months), AI Automation with n8n, AI agents and chatbots (2 months), Digital Marketing (2 months), Graphic Designing with AI (2 months), Video Editing with AI and motion graphics (2 months) and Basic Computer (1 month). Classes run on Tuesday, Thursday and Saturday, onsite in Gulberg II, Lahore or online.',
  },
];

function checkLengths() {
  const problems = [];
  for (const [key, value] of Object.entries(SETTINGS)) {
    if (key.endsWith('_title') && value.length > 65) problems.push(`${key} is ${value.length} chars`);
    if (key.endsWith('_description') && value.length > 160) problems.push(`${key} is ${value.length} chars`);
  }
  return problems;
}

async function main() {
  const problems = checkLengths();
  if (problems.length) {
    console.warn('Length warnings:\n  ' + problems.join('\n  '));
  }

  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not set');
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 15000 });
  const db = mongoose.connection.db;
  const settings = db.collection('settings');
  const faqs = db.collection('faqs');

  const backup = { createdAt: new Date().toISOString(), settings: {}, faqs: [] };

  for (const [key, value] of Object.entries(SETTINGS)) {
    const current = await settings.findOne({ key_name: key });
    backup.settings[key] = current ? current.key_value : null;
    const changed = !current || current.key_value !== value;
    console.log(`${changed ? 'CHANGE' : 'same  '} ${key}\n   old: ${current ? current.key_value : '(missing)'}\n   new: ${value}`);
  }

  for (const upd of FAQ_UPDATES) {
    const current = await faqs.findOne({ question: upd.question });
    if (!current) {
      console.log(`FAQ not found, skipped: ${upd.question}`);
      continue;
    }
    backup.faqs.push({ _id: String(current._id), question: current.question, answer: current.answer });
    console.log(`CHANGE faq "${upd.question}"\n   old: ${current.answer}\n   new: ${upd.answer}`);
  }

  if (!APPLY) {
    console.log('\nPreview only. Run with --apply to back up and write these changes.');
    await mongoose.disconnect();
    return;
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupFile = path.resolve('database', `seo-backup-${stamp}.json`);
  fs.writeFileSync(backupFile, JSON.stringify(backup, null, 2));
  console.log(`\nBackup written to ${backupFile}`);

  for (const [key, value] of Object.entries(SETTINGS)) {
    await settings.updateOne({ key_name: key }, { $set: { key_value: value } }, { upsert: true });
  }
  for (const upd of FAQ_UPDATES) {
    await faqs.updateOne({ question: upd.question }, { $set: { answer: upd.answer, updatedAt: new Date() } });
  }
  console.log('SEO settings and FAQ updated. Pages refresh within 60 seconds (ISR).');
  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
