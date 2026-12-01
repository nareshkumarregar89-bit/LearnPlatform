import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export const Accordion = ({ children, className = '' }) => {
  return <div className={`divide-y divide-slate-200 border-y border-slate-200 ${className}`}>{children}</div>;
};

export const AccordionItem = ({
  title,
  subtitle,
  badge,
  defaultOpen = false,
  children,
  icon: Icon,
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className={`py-4 transition-colors ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between gap-4 text-left font-medium text-slate-900 group focus:outline-none cursor-pointer"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-3">
          {Icon && (
            <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center shrink-0 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
              <Icon className="w-4 h-4" />
            </div>
          )}
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm sm:text-base font-semibold group-hover:text-indigo-600 transition-colors">
                {title}
              </span>
              {badge}
            </div>
            {subtitle && (
              <p className="text-xs text-slate-500 font-normal mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <ChevronDown
          className={`w-5 h-5 text-slate-400 transition-transform duration-200 shrink-0 group-hover:text-slate-600 ${
            isOpen ? 'rotate-180 text-indigo-600' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div className="pt-3.5 pr-2 pl-0 sm:pl-11 text-sm text-slate-600 leading-relaxed animate-in fade-in duration-200">
          {children}
        </div>
      )}
    </div>
  );
};

export default Accordion;
