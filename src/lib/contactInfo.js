import { FaFacebook, FaGithub, FaLinkedin } from "react-icons/fa";
import { FiGlobe } from "react-icons/fi";

// Shared direct contact info used in Footer and Contact page
export const CONTACT_DETAILS = {
  email: "webdesignrahim4061@gmail.com",
  emailHref: "mailto:webdesignrahim4061@gmail.com",
  phone: "+8801873135444",
  phoneHref: "tel:+8801873135444",
  supportHours: "Sat – Thu, 9:00 AM – 9:00 PM",
};

// Shared external social and portfolio links with React Icons
export const SOCIAL_LINKS = [
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/rahimsoftdev/",
    icon: FaLinkedin,
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/rahimsoftdev",
    icon: FaFacebook,
  },
  {
    label: "Portfolio Website",
    href: "https://rahimsoftdev.vercel.app/",
    icon: FiGlobe,
  },
  {
    label: "GitHub",
    href: "https://github.com/rahimsoftdev",
    icon: FaGithub,
  },
];
