"use client";
import React from "react";
import { IoArrowForwardSharp } from "react-icons/io5";
import { MdArrowForwardIos } from "react-icons/md";

export default function Hero() {
  return (
    <section className="relative flex justify-center items-center md:min-h-screen 2xl:min-h-full py-12 md:py-24 lg:py-20 px-4 md:px-8 lg:px-16 bg-white overflow-hidden">
      {/* Ambient light effects */}
      <div className="absolute top-0 left-0 w-64 h-64 sm:w-80 sm:h-80 md:w-96 md:h-96 bg-[#1e9579]/20 rounded-full filter blur-3xl animate-pulse"></div>
      <div
        className="absolute -top-20 -right-20 w-72 h-72 sm:w-96 sm:h-96 md:w-125 md:h-125 bg-[#1e9579]/15 rounded-full filter blur-3xl animate-pulse"
        style={{ animationDelay: "1s" }}
      ></div>
      <div
        className="absolute bottom-20 left-1/2 -translate-x-1/2 w-80 h-80 sm:w-96 sm:h-96 md:w-150 md:h-150 bg-[#1e9579]/10 rounded-full filter blur-3xl animate-pulse"
        style={{ animationDelay: "2s" }}
      ></div>

      {/* Content container */}
      <div className="relative z-10 max-w-5xl mx-auto w-full">
        <div className="flex flex-col items-center text-center space-y-6 sm:space-y-8">
          {/* Label badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#1e9579]/30 bg-white/80 backdrop-blur-sm animate-fade-in shadow-sm">
            <span className="text-xs sm:text-sm font-semibold text-[#1e9579] tracking-wide uppercase">
              Enterprise Event Access Platform
            </span>
          </div>
          {/* Main heading with staggered animation */}
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-tight tracking-tight max-w-4xl animate-slide-up">
            <span className="inline-block">
              Secure Event <span className="text-[#1e9579]">Access</span>
            </span>{" "}
            <span className="inline-block">for Every</span>{" "}
            <span className="inline-block relative">
              Organization
              <svg
                className="absolute -bottom-2 left-0 w-full"
                height="8"
                viewBox="0 0 300 8"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M1 5.5C50 2.5 100 1 150 1C200 1 250 2.5 299 5.5"
                  stroke="#1e9579"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          {/* Description with fade-in animation */}
          <p className="text-lg md:text-xl lg:text-2xl text-gray-600 max-w-3xl leading-relaxed px-4 animate-fade-in-delay">
            Liinke is an enterprise platform for creating, distributing, and
            verifying secure event passes at scale — from corporate conferences
            and universities to government and institutional events.
          </p>

          {/* CTA buttons with enhanced styling */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mt-4 w-full sm:w-auto px-4 animate-fade-in-delay-2">
            <button className="group relative w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3.5 sm:py-4 text-base font-medium text-white bg-[#1e9579] rounded-xl overflow-hidden transition-all duration-300 hover:shadow-lg hover:shadow-[#1e9579]/25 hover:-translate-y-0.5 active:translate-y-0">
              <span className="relative z-10">Start Managing Events</span>{" "}
              <IoArrowForwardSharp />
              <div className="absolute inset-0 bg-black/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
            </button>

            <button className="group w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3.5 sm:py-4 text-base font-medium text-gray-900 bg-white border-2 border-gray-900 rounded-xl transition-all duration-300 hover:bg-black hover:text-white hover:-translate-y-0.5 active:translate-y-0">
              <span>View Platform</span>

              <MdArrowForwardIos className="group-hover:rotate-45" />
            </button>
          </div>

          {/* Trust indicators */}
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 md:gap-8 pt-8 sm:pt-12 text-xs sm:text-sm text-gray-500 animate-fade-in-delay-3">
            <div className="flex items-center gap-2">
              <svg
                className="w-4 h-4 sm:w-5 sm:h-5 text-[#1e9579]"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
              <span className="font-medium">
                Enterprise Grade Security
              </span>{" "}
            </div>
            <div className="flex items-center gap-2">
              <svg
                className="w-4 h-4 sm:w-5 sm:h-5 text-[#1e9579]"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z" />
              </svg>
              <span className="font-medium">
                Built for Large-Scale Events
              </span>{" "}
            </div>
            <div className="flex items-center gap-2">
              <svg
                className="w-4 h-4 sm:w-5 sm:h-5 text-[#1e9579]"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z"
                  clipRule="evenodd"
                />
              </svg>
              <span className="font-medium">Real-Time Verification</span>{" "}
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes slide-up {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fade-in {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        .animate-slide-up {
          animation: slide-up 0.8s ease-out forwards;
        }

        .animate-fade-in {
          animation: fade-in 0.6s ease-out forwards;
        }

        .animate-fade-in-delay {
          animation: fade-in 0.6s ease-out 0.2s forwards;
          opacity: 0;
        }

        .animate-fade-in-delay-2 {
          animation: fade-in 0.6s ease-out 0.4s forwards;
          opacity: 0;
        }

        .animate-fade-in-delay-3 {
          animation: fade-in 0.6s ease-out 0.6s forwards;
          opacity: 0;
        }
      `}</style>
    </section>
  );
}
