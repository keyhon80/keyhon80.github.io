// Certifications (with a link to check each one) and training.
// img: an optional picture of the badge or certificate, in public/assets/certs/, with no certificate
// numbers, credential IDs or verification codes in it.
export const certs = [
  { name: "Certified Ethical Hacker Master (CEHv12)", issuer: "EC-Council", when: "Jul 2024",
    href: "https://aspen.eccouncil.org/VerifyBadge?type=certification&a=xEB+vyIE2Wap2llqt7BvSnKziyKwDem86u/cf05wG58=", label: "Verify" },
  { name: "Magnet Certified Forensic Examiner", issuer: "Magnet Forensics", when: "Jun 2023 to Jun 2025",
    href: "https://drive.google.com/file/d/1Vacze6G-EXwOi_tgly7VjMhXLxNUQN9Q/view", label: "Certificate",
    img: { src: "assets/certs/mcfe.jpg", alt: "Magnet Certified Forensics Examiner badge and certificate, awarded to Tham Key Hon" } },
  // TODO(Key): add a verify link here if this certificate has one
  { name: "AI Ethics and Governance", issuer: "Associate level", when: "Sep 2023" },
  { name: "Alibaba Cloud Associate: Big Data", issuer: "Alibaba Cloud", when: "Mar 2023",
    href: "https://xuecdn2.aliyunedu.net/img_744c1d261788485a98fb046070399ed1.png", label: "Certificate" },
];

export const training = [
  { name: "Windows Penetration Testing Essentials", where: "CodeRed (EC-Council)", when: "May 2023" },
  { name: "Cyber Defense path", where: "TryHackMe", when: "Apr 2023" },
  { name: "Machine Learning Foundations: Calculus", where: "LinkedIn Learning", when: "Mar 2023" },
  { name: "Jr Penetration Tester path", where: "TryHackMe", when: "Feb 2023" },
];
