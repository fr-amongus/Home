import { Card } from "@/components/ui/card";
import { Gamepad, Film, Tv, Baby } from "lucide-react";

interface CategoryItem {
  id: string;
  name: string;
  icon: React.ReactNode;
  iconBgColor: string;
  iconColor: string;
}

export function ContentCategories() {
  const categories: CategoryItem[] = [
    {
      id: "gaming",
      name: "Gaming",
      icon: <Gamepad className="text-primary text-2xl" />,
      iconBgColor: "bg-red-100",
      iconColor: "text-primary"
    },
    {
      id: "movies",
      name: "Movies",
      icon: <Film className="text-secondary text-2xl" />,
      iconBgColor: "bg-blue-100",
      iconColor: "text-secondary"
    },
    {
      id: "tvshows",
      name: "TV Shows",
      icon: <Tv className="text-purple-600 text-2xl" />,
      iconBgColor: "bg-purple-100",
      iconColor: "text-purple-600"
    },
    {
      id: "kids",
      name: "Kids",
      icon: <Baby className="text-green-600 text-2xl" />,
      iconBgColor: "bg-green-100",
      iconColor: "text-green-600"
    }
  ];

  return (
    <div className="mb-8">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-[#333333]">Categories</h2>
        <a href="#" className="text-secondary hover:underline">See All</a>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {categories.map((category) => (
          <Card 
            key={category.id}
            className="nintendo-card p-4 text-center cursor-pointer hover:shadow-lg transition-shadow"
          >
            <div className={`w-16 h-16 mx-auto rounded-full ${category.iconBgColor} flex items-center justify-center mb-2`}>
              {category.icon}
            </div>
            <h3 className="font-bold text-[#333333]">{category.name}</h3>
          </Card>
        ))}
      </div>
    </div>
  );
}
