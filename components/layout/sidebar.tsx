"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, ChevronLeft, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { navItems, type NavItem } from "./nav-items";
import { APP_NAME, APP_NAME_NE } from "@/lib/constants";

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expandedItems, setExpandedItems] = useState<string[]>([]);
  const pathname = usePathname();

  const toggleExpand = (title: string) => {
    setExpandedItems((prev) =>
      prev.includes(title)
        ? prev.filter((t) => t !== title)
        : [...prev, title],
    );
  };

  const isActive = (href: string) => {
    const normalizedHref = href.replace(/^\/\(dashboard\)/, "");
    const normalizedPath = pathname.replace(/^\/\(dashboard\)/, "");
    if (normalizedHref === "") return normalizedPath === "" || normalizedPath === "/";
    return normalizedPath.startsWith(normalizedHref);
  };

  return (
    <>
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed left-4 top-3 z-50 rounded-md border bg-background p-2 lg:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col border-r bg-card transition-all duration-300",
          collapsed ? "w-16" : "w-64",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
          "lg:translate-x-0",
        )}
      >
        <div className="flex h-16 items-center justify-between border-b px-4">
          {!collapsed && (
            <Link href="/(dashboard)" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-sm font-bold text-primary-foreground">
                KP
              </div>
              <div>
                <p className="text-sm font-bold leading-tight">{APP_NAME}</p>
                <p className="text-[10px] text-muted-foreground">{APP_NAME_NE}</p>
              </div>
            </Link>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden rounded-md p-1 hover:bg-secondary lg:block"
          >
            <ChevronLeft
              className={cn(
                "h-4 w-4 transition-transform",
                collapsed && "rotate-180",
              )}
            />
          </button>
          <button
            onClick={() => setMobileOpen(false)}
            className="rounded-md p-1 hover:bg-secondary lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-2">
          {navItems.map((item) => (
            <SidebarNavItem
              key={item.title}
              item={item}
              collapsed={collapsed}
              isActive={isActive(item.href)}
              isExpanded={expandedItems.includes(item.title)}
              onToggle={() => toggleExpand(item.title)}
            />
          ))}
        </nav>

        <div className="border-t p-2">
          {!collapsed && (
            <p className="px-2 text-[10px] text-muted-foreground">
              Fiscal Year: 2081/82
            </p>
          )}
        </div>
      </aside>
    </>
  );
}

function SidebarNavItem({
  item,
  collapsed,
  isActive,
  isExpanded,
  onToggle,
}: {
  item: NavItem;
  collapsed: boolean;
  isActive: boolean;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const hasChildren = item.children && item.children.length > 0;
  const Icon = item.icon;

  if (hasChildren) {
    return (
      <div className="mb-1">
        <button
          onClick={onToggle}
          className={cn(
            "flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors hover:bg-secondary",
            isActive && !collapsed && "bg-secondary font-medium",
            collapsed && "justify-center",
          )}
          title={collapsed ? item.title : undefined}
        >
          <Icon className="h-4 w-4 shrink-0" />
          {!collapsed && (
            <>
              <span className="flex-1 text-left">{item.title}</span>
              <ChevronDown
                className={cn(
                  "h-3 w-3 transition-transform",
                  isExpanded && "rotate-180",
                )}
              />
            </>
          )}
        </button>
        {isExpanded && !collapsed && (
          <div className="ml-4 mt-1 space-y-1 border-l pl-2">
            {item.children?.map((child) => (
              <Link
                key={child.href}
                href={child.href}
                className={cn(
                  "flex items-center gap-2 rounded-md px-3 py-1.5 text-xs transition-colors hover:bg-secondary",
                  isActive && "bg-secondary font-medium text-primary",
                )}
              >
                <child.icon className="h-3 w-3" />
                {child.title}
              </Link>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <Link
      href={item.href}
      className={cn(
        "mb-1 flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors hover:bg-secondary",
        isActive && "bg-secondary font-medium",
        collapsed && "justify-center",
      )}
      title={collapsed ? item.title : undefined}
    >
      <Icon className="h-4 w-4 shrink-0" />
      {!collapsed && <span>{item.title}</span>}
    </Link>
  );
}
