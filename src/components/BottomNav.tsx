import { Bookmark, Home, MapPin } from 'lucide-react';

export type ActiveTab = 'home' | 'near' | 'saved';

interface BottomNavProps {
  activeTab: ActiveTab;
  savedCount: number;
  onChangeTab: (tab: ActiveTab) => void;
}

export function BottomNav({ activeTab, savedCount, onChangeTab }: BottomNavProps) {
  const items: { id: ActiveTab; label: string; icon: typeof Home; badge?: number }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'near', label: 'Near me', icon: MapPin },
    { id: 'saved', label: 'Saved', icon: Bookmark, badge: savedCount },
  ];

  return (
    <nav
      aria-label="Primary navigation"
      className="pb-safe fixed bottom-0 left-0 right-0 z-40 border-t border-white/10 bg-[#11151C]/95 backdrop-blur-md"
    >
      <div className="mx-auto grid h-16 max-w-xl grid-cols-3 items-center px-2">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623] ${
                isActive ? 'text-[#F5A623]' : 'text-[#8E9BAE] hover:text-[#F4F6FA]'
              }`}
            >
              <span className="relative inline-flex items-center justify-center">
                <Icon
                  className={`h-5 w-5 ${isActive && item.id === 'saved' ? 'fill-current' : ''}`}
                  strokeWidth={isActive ? 2.4 : 1.9}
                  aria-hidden="true"
                />
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span
                    className="absolute -right-2.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#F5A623] px-1 text-[10px] font-bold leading-none text-[#11151C] tabular-nums"
                    aria-label={`${item.badge} saved`}
                  >
                    {item.badge}
                  </span>
                )}
              </span>
              <span
                className={`text-xs leading-tight whitespace-nowrap ${
                  isActive ? 'font-semibold' : 'font-medium'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
