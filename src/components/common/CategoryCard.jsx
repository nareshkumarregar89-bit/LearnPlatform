import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Binary, 
  Code2, 
  Globe, 
  Database, 
  Cpu, 
  Network, 
  Layers, 
  Briefcase, 
  BookOpen, 
  ArrowRight 
} from 'lucide-react';

const ICON_MAP = {
  Binary,
  Code2,
  Globe,
  Database,
  Cpu,
  Network,
  Layers,
  Briefcase,
};

export const CategoryCard = ({ category }) => {
  const IconComponent = ICON_MAP[category.iconName] || BookOpen;

  return (
    <Link
      to={`/notes?category=${category.slug}`}
      className="group bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs hover:shadow-md hover:border-indigo-300 transition-all duration-200 flex flex-col justify-between"
    >
      <div className="space-y-3">
        <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-200">
          <IconComponent className="w-5 h-5" />
        </div>

        <div>
          <h4 className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors text-sm sm:text-base leading-snug">
            {category.name}
          </h4>
          <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
            {category.description}
          </p>
        </div>
      </div>

      <div className="pt-4 mt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <span>{category.notesCount} notes • {category.coursesCount} courses</span>
        <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all" />
      </div>
    </Link>
  );
};

export default CategoryCard;
