"use client";

import { usePathname } from "next/navigation";

const AUTH_ROUTES = ["/login", "/register"];

export default function MainContent({ children }) {
  const pathname = usePathname();
  const isAuthPage = AUTH_ROUTES.includes(pathname);

  if (isAuthPage) {
    return <>{children}</>;
  }

  return <main className="pt-16">{children}</main>;
}
