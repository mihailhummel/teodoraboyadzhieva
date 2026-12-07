"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/adminpanel", label: "Табло" },
  { href: "/adminpanel/articles", label: "Статии" },
  { href: "/adminpanel/bookings", label: "Часове" },
  { href: "/adminpanel/messages", label: "Съобщения" },
  { href: "/adminpanel/settings", label: "Данни на сайта" },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Админ навигация" className="no-scrollbar overflow-x-auto px-3 pb-3 lg:px-4 lg:pb-0">
      <ul className="flex gap-1 lg:flex-col">
        {items.map((item) => {
          const active = item.href === "/adminpanel" ? pathname === item.href : pathname.startsWith(item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`block whitespace-nowrap rounded-[2px_16px_2px_16px] px-4 py-2.5 text-[0.95rem] transition-colors ${
                  active ? "bg-paper text-forest-900" : "text-sage-200 hover:bg-forest-800 hover:text-paper"
                }`}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
