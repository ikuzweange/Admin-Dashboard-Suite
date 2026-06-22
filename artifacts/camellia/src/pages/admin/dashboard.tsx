import { Link } from "wouter";
import {
  useGetDashboardStats,
  getGetDashboardStatsQueryKey,
} from "@workspace/api-client-react";
import { AdminLayout } from "@/components/AdminLayout";
import { AdminGuard } from "@/components/AdminGuard";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Tag, UtensilsCrossed, CheckCircle2, XCircle, ArrowRight } from "lucide-react";

function formatPrice(price: number) {
  return `RWF ${price.toLocaleString()}`;
}

function StatCard({
  label,
  value,
  icon: Icon,
  color,
  isLoading,
}: {
  label: string;
  value: number;
  icon: React.ElementType;
  color: string;
  isLoading: boolean;
}) {
  return (
    <Card className="p-5 sm:p-6 flex items-center gap-4">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-xs text-muted-foreground font-medium">{label}</p>
        {isLoading ? (
          <Skeleton className="h-7 w-12 mt-1" />
        ) : (
          <p className="text-2xl font-semibold tabular-nums mt-0.5">{value}</p>
        )}
      </div>
    </Card>
  );
}

export default function DashboardPage() {
  const { data: stats, isLoading } = useGetDashboardStats({
    query: { queryKey: getGetDashboardStatsQueryKey() },
  });

  return (
    <AdminGuard>
      <AdminLayout title="Dashboard">
        <div className="space-y-6 max-w-5xl">
          {/* Stats grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Total Categories"
              value={stats?.totalCategories ?? 0}
              icon={Tag}
              color="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
              isLoading={isLoading}
            />
            <StatCard
              label="Total Items"
              value={stats?.totalItems ?? 0}
              icon={UtensilsCrossed}
              color="bg-primary/10 text-primary"
              isLoading={isLoading}
            />
            <StatCard
              label="Active Items"
              value={stats?.activeItems ?? 0}
              icon={CheckCircle2}
              color="bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400"
              isLoading={isLoading}
            />
            <StatCard
              label="Inactive Items"
              value={stats?.inactiveItems ?? 0}
              icon={XCircle}
              color="bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400"
              isLoading={isLoading}
            />
          </div>

          {/* Recent items */}
          <Card>
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-border">
              <h3 className="font-semibold text-sm">Recent Menu Items</h3>
              <Link href="/admin/menu-items" className="text-xs text-primary hover:underline flex items-center gap-1">
                View all <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            {isLoading ? (
              <div className="p-6 space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-4">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-4 w-20 ml-auto" />
                    <Skeleton className="h-4 w-16" />
                  </div>
                ))}
              </div>
            ) : stats?.recentItems.length === 0 ? (
              <div className="py-10 text-center text-muted-foreground text-sm">
                No menu items yet.
              </div>
            ) : (
              <div className="divide-y divide-border">
                {stats?.recentItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between px-5 sm:px-6 py-3.5 gap-4"
                    data-testid={`recent-item-${item.id}`}
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{item.name}</p>
                      {item.categoryName && (
                        <p className="text-xs text-muted-foreground mt-0.5">{item.categoryName}</p>
                      )}
                    </div>
                    <span className="text-sm font-semibold text-primary whitespace-nowrap tabular-nums">
                      {formatPrice(item.price)}
                    </span>
                    <Badge
                      variant={item.isAvailable ? "default" : "secondary"}
                      className="text-xs whitespace-nowrap"
                      data-testid={`status-item-${item.id}`}
                    >
                      {item.isAvailable ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Quick links */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link href="/admin/menu-items" className="block">
              <Card className="p-5 hover:bg-muted/50 transition-colors cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                    <UtensilsCrossed className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Manage Menu Items</p>
                    <p className="text-xs text-muted-foreground">Add, edit, and remove items</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground ml-auto" />
                </div>
              </Card>
            </Link>
            <Link href="/admin/categories" className="block">
              <Card className="p-5 hover:bg-muted/50 transition-colors cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                    <Tag className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Manage Categories</p>
                    <p className="text-xs text-muted-foreground">Organize your menu sections</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground ml-auto" />
                </div>
              </Card>
            </Link>
          </div>
        </div>
      </AdminLayout>
    </AdminGuard>
  );
}
