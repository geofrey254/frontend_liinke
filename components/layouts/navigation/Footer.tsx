import React from "react";
import Image from "next/image";
import Link from "next/link";
import { IoLogoInstagram } from "react-icons/io";
import { BsTwitterX } from "react-icons/bs";
import { FaLinkedinIn } from "react-icons/fa6";
import { FaFacebookF } from "react-icons/fa";

export default function Footer() {
  const footerLinks = [
    {
      title: "Company",
      links: [
        { name: "About Liinke", href: "/about" },
        { name: "What's New", href: "/updates" },
        { name: "Press", href: "/press" },
        { name: "Careers", href: "/careers" },
        { name: "Partners", href: "/partners" },
        { name: "Contact", href: "/contact" },
      ],
    },
    {
      title: "Resources",
      links: [
        { name: "Documentation", href: "/docs" },
        { name: "Help Center", href: "/help" },
        { name: "Getting Started", href: "/getting-started" },
        { name: "Best Practices", href: "/best-practices" },
        { name: "Case Studies", href: "/case-studies" },
        { name: "Product Updates", href: "/updates" },
      ],
    },
    {
      title: "Trust & Legal",
      links: [
        { name: "Terms of Service", href: "/legal/terms" },
        { name: "Privacy Policy", href: "/legal/privacy" },
        { name: "Cookie Policy", href: "/legal/cookies" },
        { name: "Trust Center", href: "/trust" },
        { name: "Transparency Report", href: "/transparency" },
        { name: "Data Protection & Compliance", href: "/compliance" },
      ],
    },
    {
      title: "Support",
      links: [
        { name: "Help Topics", href: "/help" },
        { name: "FAQs", href: "/faqs" },
        { name: "Report an Issue", href: "/report" },
        { name: "Contact Support", href: "/support" },
      ],
    },
  ];

  const socialLinks = [
    { name: "LinkedIn", icon: FaLinkedinIn, href: "#" },
    { name: "Twitter", icon: BsTwitterX, href: "#" },
    { name: "Instagram", icon: IoLogoInstagram, href: "#" },
    { name: "Facebook", icon: FaFacebookF, href: "#" },
  ];

  return (
    <footer className="bg-white py-8 md:py-12">
      <div className="w-full mx-auto px-4 sm:px-6 lg:px-2 2xl:px-24">
        {/* Floating Container */}
        <div className="bg-white md:rounded-3xl md:shadow-xl border-t md:border border-black overflow-hidden">
          {/* Main Content */}
          <div className="px-6 sm:px-8 lg:px-12 pt-10 pb-8 lg:pt-16 lg:pb-12">
            {/* Top Section */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 pb-10 border-b border-slate-200">
              {/* Brand Section */}
              <div className="lg:col-span-4 space-y-6">
                <Link href="/" className="inline-block">
                  <Image
                    src="/logos/cropped.png"
                    alt="Liinke Logo"
                    width={500}
                    height={500}
                    className="w-32 md:w-36 hover:opacity-80 transition-opacity"
                  />
                </Link>
                <p className="text-slate-600 leading-relaxed text-sm md:text-base max-w-sm">
                  Enterprise-grade guest management software for events at any
                  scale. From access control to analytics, Liinke gives you
                  complete control over your guest operations.
                </p>
                {/* Social Links */}
                <div className="flex gap-3">
                  {socialLinks.map((social) => {
                    const Icon = social.icon;
                    return (
                      <Link
                        key={social.name}
                        href={social.href}
                        className="w-11 h-11 flex items-center justify-center rounded-xl bg-slate-50 border border-slate-200 text-slate-600 hover:bg-emerald-50 hover:border-emerald-500 hover:text-emerald-600 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
                        aria-label={social.name}
                      >
                        <Icon className="w-5 h-5" />
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* Links Grid */}
              <div className="lg:col-span-8">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8 lg:gap-10">
                  {footerLinks.map((section) => (
                    <div key={section.title} className="space-y-4">
                      <h4 className="text-xs md:text-sm font-semibold text-slate-900 uppercase tracking-wider">
                        {section.title}
                      </h4>
                      <ul className="space-y-3">
                        {section.links.map((link) => (
                          <li key={link.name}>
                            <Link
                              href={link.href}
                              className="text-sm text-slate-600 hover:text-emerald-600 transition-colors duration-200 inline-block"
                            >
                              {link.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Section */}
            <div className="pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
              <p className="text-sm text-slate-500 text-center sm:text-left">
                © {new Date().getFullYear()} Liinke. All rights reserved.
              </p>
              <div className="flex flex-wrap justify-center gap-6 text-sm text-slate-500">
                <Link
                  href="/legal/privacy"
                  className="hover:text-emerald-600 transition-colors"
                >
                  Privacy
                </Link>
                <Link
                  href="/legal/terms"
                  className="hover:text-emerald-600 transition-colors"
                >
                  Terms
                </Link>
                <Link
                  href="/legal/cookies"
                  className="hover:text-emerald-600 transition-colors"
                >
                  Cookies
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
