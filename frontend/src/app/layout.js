import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import MainContent from "@/components/MainContent";
import { AuthProvider } from "@/lib/AuthContext";
import { ThemeProvider } from "@/lib/ThemeContext";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata = {
  title: "Medipot – Real-Time Health Monitoring",
  description:
    "AI-powered real-time health monitoring system with continuous heart rate and body temperature tracking, intelligent alerts, and emergency SOS capability.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('medipot_theme');if(t==='light'){document.documentElement.setAttribute('data-theme','light')}else{document.documentElement.setAttribute('data-theme','dark')}}catch(e){document.documentElement.setAttribute('data-theme','dark')}})();`,
          }}
        />
      </head>
      <body className={`${inter.variable} font-sans antialiased`}>
        <ThemeProvider>
          <AuthProvider>
            <Navbar />
            <MainContent>{children}</MainContent>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
