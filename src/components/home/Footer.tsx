// src/components/home/Footer.tsx
import { Link } from "react-router-dom";
import logo from "/src/assets/logo.png";
import { Github, Twitter, Linkedin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-black/95 border-t border-white/10 pt-16 sm:pt-24 pb-8 sm:pb-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-5 gap-12 sm:gap-8 mb-16">
          {/* Brand Column */}
          <div className="col-span-1 md:col-span-2 lg:col-span-2">
            <div className="flex items-center gap-3 mb-6">
              <img src={logo} alt="Logo" className="h-8 sm:h-10 w-auto" />
              <span className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                FORENNA
              </span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed max-w-sm mb-6">
              The Community Operating System that empowers student organizations
              to host, verify, and grow with world-class events and communities.
            </p>
            <div className="flex items-center gap-4">
              <SocialLink icon={Github} href="#" label="GitHub" />
              <SocialLink icon={Twitter} href="#" label="Twitter" />
              <SocialLink icon={Linkedin} href="#" label="LinkedIn" />
            </div>
          </div>

          {/* Links Column 1 */}
          <div>
            <h3 className="text-white font-bold mb-6 text-base uppercase tracking-wider">
              Platform
            </h3>
            <ul className="space-y-4 text-sm text-gray-500">
              <li>
                <FooterLink to="/cos">Communities</FooterLink>
              </li>
              <li>
                <FooterLink to="/verify">Verification</FooterLink>
              </li>
              <li>
                <FooterLink to="/login">Login</FooterLink>
              </li>
              <li>
                <FooterLink to="/register">Register</FooterLink>
              </li>
            </ul>
          </div>

          {/* Links Column 2 */}
          <div>
            <h3 className="text-white font-bold mb-6 text-base uppercase tracking-wider">
              Resources
            </h3>
            <ul className="space-y-4 text-sm text-gray-500">
              <li>
                <a href="#" className="hover:text-purple-400 transition-colors">
                  Documentation
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-purple-400 transition-colors">
                  API Reference
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-purple-400 transition-colors">
                  Blog
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-purple-400 transition-colors">
                  Support
                </a>
              </li>
            </ul>
          </div>

          {/* Links Column 3 */}
          <div>
            <h3 className="text-white font-bold mb-6 text-base uppercase tracking-wider">
              Legal
            </h3>
            <ul className="space-y-4 text-sm text-gray-500">
              <li>
                <a href="#" className="hover:text-purple-400 transition-colors">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-purple-400 transition-colors">
                  Terms of Service
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-purple-400 transition-colors">
                  Cookie Policy
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-gray-600">
          <p>
            &copy; {new Date().getFullYear()} Forenna COS. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1.5">
              Made with{" "}
              <span className="text-purple-500 animate-pulse">💜</span> for
              communities
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterLink({
  to,
  children,
}: {
  to: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      to={to}
      className="hover:text-purple-400 hover:translate-x-1 transition-all duration-200 inline-block"
    >
      {children}
    </Link>
  );
}

function SocialLink({
  icon: Icon,
  href,
  label,
}: {
  icon: any;
  href: string;
  label: string;
}) {
  return (
    <a
      href={href}
      aria-label={label}
      className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:bg-white/10 hover:text-white hover:scale-110 transition-all"
    >
      <Icon className="w-5 h-5" />
    </a>
  );
}
