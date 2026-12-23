import { Anton, Work_Sans } from "next/font/google";

export const headingFont = Anton({
  subsets: ["latin"],
  weight: "400",
});

export const worksans = Work_Sans({
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-worksans",
});
