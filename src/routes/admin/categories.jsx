import { createFileRoute } from "@tanstack/react-router";
("use client");

import ResourceManager from "@/components/admin/ResourceManager";
import { CategoryIcon } from "@/components/CategoryIcon";
import { getCategoryBackgroundStyle } from "@/lib/category-display";

function CategoriesPage() {
  return (
    <ResourceManager
      resource="categories"
      testIdPrefix="categories"
      title="Categories"
      subtitle="Occasions shown on the homepage grid. Name, icon, background, order and visibility update the live site."
      defaults={{ active: true, order: 0, bg: "from-purple-100 to-pink-100" }}
      fields={[
        {
          key: "name",
          label: "Category Name",
          type: "text",
          required: true,
          placeholder: "Birthday",
        },
        {
          key: "img",
          label: "Icon (emoji or image URL)",
          type: "text",
          placeholder: "🎂 or https://example.com/icon.png",
        },
        {
          key: "bg",
          label: "Background Gradient (Tailwind classes)",
          type: "text",
          placeholder: "from-purple-100 to-pink-100",
        },
        { key: "order", label: "Display Order", type: "number" },
        { key: "active", label: "Show on site", type: "toggle" },
      ]}
      columns={[
        {
          key: "img",
          label: "Icon",
          render: (i) => (
            <div className="w-12 h-12 rounded-xl bg-slate-100 grid place-items-center p-1.5">
              <CategoryIcon
                value={i.img}
                name={i.name}
                imageClassName="w-full h-full object-contain"
                emojiClassName="text-3xl leading-none"
              />
            </div>
          ),
        },
        { key: "name", label: "Name" },
        {
          key: "bg",
          label: "Background",
          render: (i) => (
            <div
              className="h-6 w-24 rounded-md border border-slate-200"
              style={getCategoryBackgroundStyle(i.bg)}
            />
          ),
        },
        { key: "order", label: "Order" },
        {
          key: "active",
          label: "Status",
          render: (i, quickUpdate) => (
            <button
              onClick={() => quickUpdate(i, { active: !i.active })}
              title={i.active ? "Click to hide" : "Click to publish"}
              className={`relative inline-flex items-center gap-1.5 h-6 px-2.5 rounded-full text-[10.5px] font-bold uppercase tracking-wider transition-all duration-200 hover:scale-105 active:scale-95 shadow-sm ${
                i.active 
                  ? "bg-emerald-100 hover:bg-emerald-200 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400" 
                  : "bg-slate-100 hover:bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400 border border-slate-200 dark:border-slate-700"
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${i.active ? "bg-emerald-500 animate-pulse" : "bg-slate-400"}`} />
              {i.active ? "Active" : "Hidden"}
            </button>
          ),
        },
      ]}
    />
  );
}

export const Route = createFileRoute("/admin/categories")({
  component: CategoriesPage,
});
