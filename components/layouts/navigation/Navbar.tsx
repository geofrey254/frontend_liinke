"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { RiMenuFill, RiCloseFill } from "react-icons/ri";
import { HiChevronDown } from "react-icons/hi";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [mobileDropdownOpen, setMobileDropdownOpen] = useState<string | null>(
    null,
  );
  const router = useRouter();

  const NavLinks = [
    {
      name: "Product",
      href: "/product",
    },
    { name: "Features", href: "/#product" },
    { name: "Industries", href: "/industries" },
    { name: "Pricing", href: "/pricing" },
    { name: "About", href: "/about" },
    {
      name: "Resources",
      subLinks: [
        { name: "Blog", href: "/blog" },
        { name: "Case Studies", href: "/case-studies" },
        { name: "Guides", href: "/guides" },
      ],
    },
  ];

  return (
    <nav className="relative w-full px-4 md:px-6 2xl:px-24 py-4 shadow-md border-b-2 border-black bg-white z-50">
      <div className="flex justify-between items-center h-12 mx-auto gap-3">
        {/* Logo */}
        <Link href="/" className="flex items-center">
          <Image
            src="/logos/cropped.png"
            alt="Liinke Logo"
            width={500}
            height={500}
            className="w-28 md:w-28"
          />
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-2 lg:gap-3">
          {NavLinks.map((link) =>
            link.subLinks ? (
              <DropdownMenu key={link.name}>
                <DropdownMenuTrigger className="flex items-center text-sm gap-1 text-gray-700 hover:text-gray-900 rounded-full px-3.5 py-2 cursor-pointer outline-none focus:border-0 transition-colors hover:bg-black/5">
                  {link.name} <HiChevronDown className="text-sm" />
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-48 bg-white border border-black shadow-md rounded-2xl p-2">
                  {link.subLinks.map((sub) => (
                    <DropdownMenuItem key={sub.name} asChild>
                      <Link
                        href={sub.href}
                        className="block px-4 py-2.5 text-gray-700 hover:bg-gray-100 hover:text-gray-900 cursor-pointer rounded-xl"
                      >
                        {sub.name}
                      </Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link
                key={link.name}
                href={link.href ?? "#"}
                className="rounded-full px-3.5 py-2 text-sm text-gray-700 hover:text-gray-900 hover:bg-black/5 transition-colors"
              >
                {link.name}
              </Link>
            ),
          )}
        </div>

        {/* Desktop Auth Buttons */}
        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/login"
            className="text-sm text-gray-700 hover:text-gray-900 px-2 py-2 rounded-full transition-colors"
          >
            Log in
          </Link>
          <Link
            href="mailto:sales@liinke.io"
            className="bg-[#1e9579] text-sm text-white px-4 py-2 rounded-full hover:bg-[#197e65] transition-colors"
          >
            Book a Demo
          </Link>
          <Link
            href="/signup"
            className="text-black text-sm rounded-full border border-black px-4 py-2 cursor-pointer hover:bg-black hover:text-white transition-colors"
          >
            Start Free
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <div className="md:hidden flex items-center gap-2">
          <Link
            href="/signup"
            className="bg-[#1e9579] text-white px-3.5 py-2 text-sm rounded-full hover:bg-[#197e65]"
          >
            Start Free
          </Link>
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="text-2xl text-black hover:text-gray-900 cursor-pointer focus:outline-none rounded-full border border-black/10 bg-white p-2"
          >
            {isMobileMenuOpen ? (
              <RiCloseFill size={30} />
            ) : (
              <RiMenuFill size={30} />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden absolute top-20.5 left-0 w-full h-[70vh] bg-white shadow-md flex flex-col justify-between py-4 z-40">
          {/* Nav Links */}
          <div className="flex flex-col gap-2 w-full overflow-y-auto mt-1 px-2">
            {NavLinks.map((link) => (
              <div key={link.name} className="flex flex-col w-full">
                <button
                  className="flex justify-between cursor-pointer items-center w-full rounded-2xl px-4 py-3 text-base font-medium text-gray-700 hover:bg-black/5 hover:text-gray-900"
                  onClick={() => {
                    if (link.subLinks) {
                      setMobileDropdownOpen(
                        mobileDropdownOpen === link.name ? null : link.name,
                      );
                    } else if (link.href) {
                      router.push(link.href);
                      setIsMobileMenuOpen(false);
                    }
                  }}
                >
                  {link.name}
                  {link.subLinks && <HiChevronDown />}
                </button>

                {link.subLinks && mobileDropdownOpen === link.name && (
                  <div className="flex flex-col pl-4 pr-2 pb-2 gap-1">
                    {link.subLinks.map((sub) => (
                      <Link
                        key={sub.name}
                        href={sub.href}
                        className="rounded-xl px-4 py-2.5 text-sm text-gray-700 hover:bg-black/5 hover:text-gray-900"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        {sub.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Mobile Auth Buttons at Bottom */}
          <div className="px-4 flex flex-col gap-3 w-full pt-3 border-t border-black/10">
            <Link
              href="/login"
              className="w-full px-4 py-3 text-gray-700 rounded-full text-center border border-black/10 hover:bg-black/5"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Log in
            </Link>
            <Link
              href="mailto:sales@liinke.io"
              className="w-full px-4 py-3 bg-[#1e9579] text-white rounded-full text-center hover:bg-[#197e65]"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Book a Demo
            </Link>
            <Link
              href="/signup"
              className="w-full px-4 py-3 bg-black text-white rounded-full text-center hover:bg-black/80"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Start Free
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
