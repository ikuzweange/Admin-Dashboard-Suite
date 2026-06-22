import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { io } from "socket.io-client";
import { useGetPublicMenu, getGetPublicMenuQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Sun, Moon, Phone, Globe, MapPin } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

function formatPrice(price: number) {
  return `RWF ${price.toLocaleString()}`;
}

export default function MenuPage() {
  const { theme, toggleTheme } = useTheme();
  const queryClient = useQueryClient();
  const { data: menu, isLoading } = useGetPublicMenu();
  const [activeCategory, setActiveCategory] = useState<number | null>(null);

  useEffect(() => {
    const socket = io({ path: "/api/socket.io", transports: ["websocket", "polling"] });
    socket.on("menu:updated", () => {
      queryClient.invalidateQueries({ queryKey: getGetPublicMenuQueryKey() });
    });
    return () => { socket.disconnect(); };
  }, [queryClient]);

  useEffect(() => {
    if (menu && menu.length > 0 && !activeCategory) {
      setActiveCategory(menu[0]!.id);
    }
  }, [menu, activeCategory]);

  const visibleCategories = menu?.filter((c) => c.items.length > 0) ?? [];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-background/95 backdrop-blur border-b border-border">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
          <div>
            <h1 className="font-serif text-xl font-semibold tracking-wide">CAMELLIA</h1>
            <p className="text-xs text-muted-foreground tracking-widest uppercase">Restaurant & Café</p>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/admin/login" className="text-xs text-muted-foreground hover:text-foreground transition-colors px-2 py-1 rounded">
              Admin
            </Link>
            <Button variant="ghost" size="icon" onClick={toggleTheme} data-testid="button-toggle-theme">
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <div className="border-b border-border bg-card">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14 text-center">
          <p className="text-xs tracking-[0.3em] uppercase text-primary font-medium mb-3">Est. in Kigali</p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold mb-4">Our Menu</h2>
          <p className="text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
            Crafted with care — from freshly brewed single-origin coffees to hearty kingsize meals.
            All prices in Rwandan Francs.
          </p>

          {/* Contact strip */}
          <div className="mt-8 flex flex-wrap justify-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5"><Phone className="w-3 h-3" />0788 309 808</span>
            <span className="flex items-center gap-1.5"><Globe className="w-3 h-3" />www.camelliarw.com</span>
            <span className="flex items-center gap-1.5"><MapPin className="w-3 h-3" />Multiple Kigali Locations</span>
          </div>
        </div>
      </div>

      {/* Category nav */}
      {!isLoading && visibleCategories.length > 0 && (
        <div className="sticky top-16 z-10 bg-background/95 backdrop-blur border-b border-border">
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            <div className="flex gap-1 overflow-x-auto py-2 scrollbar-hide">
              {visibleCategories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => {
                    setActiveCategory(cat.id);
                    document.getElementById(`cat-${cat.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                    activeCategory === cat.id
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                  data-testid={`cat-tab-${cat.id}`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Menu content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-14">
        {isLoading ? (
          <div className="space-y-10">
            {[1, 2, 3].map((i) => (
              <div key={i}>
                <Skeleton className="h-8 w-48 mb-6" />
                <div className="space-y-3">
                  {[1, 2, 3, 4].map((j) => (
                    <div key={j} className="flex justify-between items-start py-3 border-b border-border">
                      <div className="space-y-1.5">
                        <Skeleton className="h-4 w-40" />
                        <Skeleton className="h-3 w-64" />
                      </div>
                      <Skeleton className="h-4 w-16" />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : visibleCategories.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            <p className="text-lg font-serif">The menu is being prepared</p>
            <p className="text-sm mt-2">Please check back soon.</p>
          </div>
        ) : (
          visibleCategories.map((category) => (
            <section
              key={category.id}
              id={`cat-${category.id}`}
              className="scroll-mt-32"
              data-testid={`section-category-${category.id}`}
            >
              {/* Category header */}
              <div className="mb-6 pb-3 border-b-2 border-primary/20">
                <h3 className="font-serif text-2xl sm:text-3xl font-semibold tracking-wide text-foreground">
                  {category.name}
                </h3>
                {category.description && (
                  <p className="text-sm text-muted-foreground mt-1">{category.description}</p>
                )}
              </div>

              {/* Items */}
              <div className="space-y-0 divide-y divide-border">
                {category.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-4 py-3.5 group"
                    data-testid={`item-${item.id}`}
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm sm:text-base text-foreground group-hover:text-primary transition-colors">
                        {item.name}
                      </p>
                      {item.description && (
                        <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed line-clamp-2">
                          {item.description}
                        </p>
                      )}
                    </div>
                    <span
                      className="text-sm font-semibold text-primary whitespace-nowrap tabular-nums"
                      data-testid={`price-${item.id}`}
                    >
                      {formatPrice(item.price)}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          ))
        )}
      </div>

      {/* Footer */}
      <footer className="border-t border-border bg-card mt-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 text-center">
          <p className="font-serif text-lg font-medium mb-2">CAMELLIA</p>
          <p className="text-xs text-muted-foreground mb-4">Restaurant & Café — Kigali, Rwanda</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs text-muted-foreground max-w-xl mx-auto">
            <span>MIC Building: 0790 555 553</span>
            <span>KBC Building: 0790 555 554</span>
            <span>Kisimenti/Remera: 0790 555 556</span>
            <span>Chic Building: 0790 555 552</span>
            <span>KCM/UTC Building: 0790 555 557</span>
            <span>M.Peace Plaza: 0790 555 559</span>
          </div>
          <p className="text-xs text-muted-foreground/60 mt-6">
            &copy; {new Date().getFullYear()} Camellia Restaurant. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
