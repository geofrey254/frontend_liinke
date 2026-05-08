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
      name: "Products",
      subLinks: [
        { name: "Business Cards", href: "/products/cards" },
        { name: "Badges", href: "/products/badges" },
        { name: "Verification", href: "/products/verification" },
      ],
    },
    {
      name: "Solutions",
      subLinks: [
        { name: "HR & Onboarding", href: "/solutions/hr" },
        { name: "Enterprise Identity", href: "/solutions/enterprise" },
      ],
    },
    { name: "Resources", href: "/resources" },
    { name: "Enterprise", href: "/enterprise" },
    { name: "Pricing", href: "/pricing" },
  ];

  return (
    <nav className="relative w-full px-4 md:px-6 py-4 shadow-md border-b-2 border-black bg-white z-50">
      <div className="flex justify-between items-center h-12 mx-auto">
        {/* Logo */}
        <Link href="/" className="flex items-center">
          <Image
            src="/logos/cropped.png"
            alt="Liinke Logo"
            width={500}
            height={500}
            className="w-28 md:w-32"
          />
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-6">
          {NavLinks.map((link) =>
            link.subLinks ? (
              <DropdownMenu key={link.name}>
                <DropdownMenuTrigger className="flex items-center gap-1 text-gray-700 hover:text-gray-900 px-2 py-1 cursor-pointer outline-none focus:border-0">
                  {link.name} <HiChevronDown className="text-sm" />
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-48 bg-white border border-black shadow-md">
                  {link.subLinks.map((sub) => (
                    <DropdownMenuItem key={sub.name} asChild>
                      <Link
                        href={sub.href}
                        className="block px-4 py-2 text-gray-700 hover:bg-gray-100 hover:text-gray-900 cursor-pointer"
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
                className="text-gray-700 hover:text-gray-900 px-2 py-1"
              >
                {link.name}
              </Link>
            ),
          )}
        </div>

        {/* Desktop Auth Buttons */}
        <div className="hidden md:flex items-center gap-4">
          <Link
            href="/login"
            className="bg-black text-white px-4 py-2 rounded-lg hover:bg-black/80"
          >
            Log in
          </Link>
          <Link href="/signup" className="text-black rounded-lg cursor-pointer">
            Sign Up
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <div className="md:hidden flex items-center gap-4">
          <Link
            href="/signup"
            className="bg-black text-white px-4 py-2 text-base rounded-lg hover:bg-black/80"
          >
            Sign Up
          </Link>
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="text-2xl text-black hover:text-gray-900 cursor-pointer focus:outline-none"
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
        <div className="md:hidden absolute top-20.5 left-0 w-full h-[60vh] bg-white shadow-md flex flex-col justify-between py-4 z-40">
          {/* Nav Links */}
          <div className="flex flex-col gap-6 w-full overflow-y-auto mt-2">
            {NavLinks.map((link) => (
              <div key={link.name} className="flex flex-col w-full">
                <button
                  className="flex justify-between cursor-pointer items-center w-full px-4 py-3 text-base font-light text-gray-700 hover:text-gray-900"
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
                  <div className="flex flex-col pl-6 bg-[#f5eee9] mx-4 rounded-b-lg gap-2">
                    {link.subLinks.map((sub) => (
                      <Link
                        key={sub.name}
                        href={sub.href}
                        className="py-2 text-gray-700 hover:text-gray-900 mt-2"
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
          <div className="px-4 flex flex-col gap-3 w-full">
            <Link
              href="/login"
              className="w-full px-4 py-3 bg-[#1e9579] text-black rounded-lg text-center hover:border hover:border-black"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="w-full px-4 py-3 bg-black text-white rounded-lg text-center hover:bg-black/80"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Sign Up
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
