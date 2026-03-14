
import { Twitter, Linkedin, Youtube, Instagram, Globe } from 'lucide-react';
import { Logo } from './Logo';

const FOOTER_LINKS = [
  {
    title: 'Products',
    links: ['Phishing Simulator', 'Credential Tester', 'Incident Drills', 'Risk Analytics', 'Campaign Manager']
  },
  {
    title: 'Platform',
    links: ['API Reference', 'Documentation', 'SDKs', 'Pricing', 'System Status']
  },
  {
    title: 'Solutions',
    links: ['Enterprise', 'Education', 'Healthcare', 'Government', 'Financial Services']
  },
  {
    title: 'Resources',
    links: ['Blog', 'Research Reports', 'Community', 'Events', 'Support Center']
  },
  {
    title: 'Company',
    links: ['About', 'Careers', 'Press', 'Contact', 'Legal']
  }
];

export const Footer = () => {
  return (
    <footer className="bg-[#F7F7F7] pt-20 pb-12 border-t border-border">
      <div className="container-custom">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-12 mb-20">
          {FOOTER_LINKS.map((group) => (
            <div key={group.title}>
              <h4 className="font-bold text-black mb-6 text-sm uppercase tracking-wider">
                {group.title}
              </h4>
              <ul className="space-y-4">
                {group.links.map((link) => (
                  <li key={link}>
                    <a
                      href="#"
                      className="text-[0.85rem] text-black/70 hover:text-brand hover:underline transition-all"
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="pt-12 border-t border-border flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2">
              <Logo className="w-[118px] h-[50px]" />
            </div>
            <div className="flex items-center gap-2 text-[0.8rem] text-black/70 cursor-pointer hover:text-black">
              <Globe size={14} />
              <span>English (US)</span>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <a href="#" className="text-black/70 hover:text-brand transition-colors"><Twitter size={20} /></a>
            <a href="#" className="text-black/70 hover:text-brand transition-colors"><Linkedin size={20} /></a>
            <a href="#" className="text-black/70 hover:text-brand transition-colors"><Youtube size={20} /></a>
            <a href="#" className="text-black/70 hover:text-brand transition-colors"><Instagram size={20} /></a>
          </div>
        </div>

        <div className="mt-12 flex flex-col md:flex-row justify-between items-center gap-4 text-[0.75rem] text-black/70">
          <div className="flex flex-wrap justify-center gap-6">
            <a href="#" className="hover:text-black">Privacy Policy</a>
            <a href="#" className="hover:text-black">Terms of Service</a>
            <a href="#" className="hover:text-black">Ethical Use Policy</a>
            <a href="#" className="hover:text-black">Cookie Settings</a>
          </div>
          <p>© 2026 CyberShield. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};
