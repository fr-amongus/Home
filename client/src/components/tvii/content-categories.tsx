import { Card } from "@/components/ui/card";
import { Gamepad, Film, Tv, Baby } from "lucide-react";

interface CategoryItem {
  id: string;
  name: string;
  icon: React.ReactNode;
  iconBgColor: string;
  iconColor: string;
  activeColor: string;
}

interface ContentCategoriesProps {
  selectedCategory?: string;
  onCategorySelect?: (id: string) => void;
}

export function ContentCategories({ selectedCategory, onCategorySelect }: ContentCategoriesProps) {
  const categories: CategoryItem[] = [
    {
      id: "gaming",
      name: "Gaming",
      icon: <Gamepad className="w-8 h-8" />,
      iconBgColor: "bg-red-100",
      iconColor: "text-red-600",
      activeColor: "border-red-600 bg-red-50"
    },
    {
      id: "movies",
      name: "Films",
      icon: <Film className="w-8 h-8" />,
      iconBgColor: "bg-blue-100",
      iconColor: "text-blue-600",
      activeColor: "border-blue-600 bg-blue-50"
    },
    {
      id: "tvshows",
      name: "Séries TV",
      icon: <Tv className="w-8 h-8" />,
      iconBgColor: "bg-purple-100",
      iconColor: "text-purple-600",
      activeColor: "border-purple-600 bg-purple-50"
    },
    {
      id: "kids",
      name: "Kids",
      icon: <Baby className="w-8 h-8" />,
      iconBgColor: "bg-green-100",
      iconColor: "text-green-600",
      activeColor: "border-green-600 bg-green-50"
    }
  ];

  return (
    <div className="mb-8">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-[#333333]">Catégories</h2>
        {selectedCategory && (
          <button
            onClick={() => onCategorySelect?.("")}
            className="text-sm text-gray-500 hover:text-gray-800 underline"
          >
            ← Retour à l'accueil
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {categories.map((category) => {
          const isActive = selectedCategory === category.id;
          return (
            <Card
              key={category.id}
              onClick={() => onCategorySelect?.(isActive ? "" : category.id)}
              className={`p-4 text-center cursor-pointer transition-all duration-200 hover:shadow-lg border-2 ${
                isActive
                  ? `${category.activeColor} border-current shadow-md`
                  : "border-transparent hover:-translate-y-1"
              }`}
            >
              <div className={`w-16 h-16 mx-auto rounded-full ${category.iconBgColor} ${category.iconColor} flex items-center justify-center mb-2`}>
                {category.icon}
              </div>
              <h3 className={`font-bold ${isActive ? category.iconColor : "text-[#333333]"}`}>
                {category.name}
              </h3>
              {isActive && (
                <p className="text-xs text-gray-500 mt-1">En cours</p>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
