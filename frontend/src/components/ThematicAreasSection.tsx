import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Cpu, ShieldCheck, Landmark, ArrowRight, Layers, CheckCircle2 } from 'lucide-react';
import { api } from '../services/api';
import { ThematicArea } from '../types';

export default function ThematicAreasSection() {
  const [thematicAreas, setThematicAreas] = useState<ThematicArea[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadThematicAreas() {
      try {
        const response = await api.getThematicAreas();
        if (response.success && response.data) {
          setThematicAreas(response.data);
        }
      } catch (err) {
        console.error('Failed to load thematic areas from API', err);
      } finally {
        setLoading(false);
      }
    }
    loadThematicAreas();
  }, []);

  const iconMap: Record<string, React.ElementType> = {
    Cpu,
    ShieldCheck,
    Landmark
  };

  return (
    <section className="py-20 bg-slate-50 border-b border-slate-200" id="thematic-areas">
      <div className="page-container">
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-100 text-gold-900 border border-gold-300 text-xs font-bold uppercase tracking-wider mb-4">
            <Layers className="w-3.5 h-3.5 text-gold-700" />
            Article 4 Mandate
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-navy-950 tracking-tight mb-4">
            Our Principal Thematic Areas
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            The foundation of Open Civic AI Lab rests upon three authoritative pillars and seventeen areas of focus dedicated to social transformation, public integrity, and cultural empowerment.
          </p>
        </div>

        {/* Thematic Areas Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-2xl p-8 border border-slate-200 shadow-xs animate-pulse">
                <div className="w-12 h-12 bg-slate-200 rounded-xl mb-6"></div>
                <div className="h-6 bg-slate-200 rounded w-3/4 mb-3"></div>
                <div className="h-20 bg-slate-100 rounded mb-6"></div>
                <div className="h-4 bg-slate-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {thematicAreas.map((area) => {
              const IconComponent = (area.icon && iconMap[area.icon]) ? iconMap[area.icon] : Cpu;
              return (
                <div
                  key={area.id}
                  className="bg-white rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col p-8 relative overflow-hidden group hover:border-gold-400"
                >
                  <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-navy-900 via-gold-500 to-navy-950"></div>

                  <div className="flex items-center justify-between mb-6">
                    <div className="w-14 h-14 rounded-xl bg-navy-50 border border-navy-100 flex items-center justify-center text-navy-900 group-hover:scale-105 transition-transform">
                      <IconComponent className="w-7 h-7 text-gold-600" />
                    </div>
                    <span className="text-[11px] font-bold tracking-wider uppercase px-2.5 py-1 rounded bg-slate-100 text-slate-700 border border-slate-200">
                      {area.focus_areas?.length || 0} Focus Areas
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-navy-950 mb-3 group-hover:text-gold-700 transition-colors">
                    {area.name}
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-6 line-clamp-4">
                    {area.definition}
                  </p>

                  {/* Focus Areas Highlights */}
                  <div className="mt-auto pt-6 border-t border-slate-100 space-y-2">
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Key Areas of Focus
                    </h4>
                    <div className="space-y-1.5">
                      {area.focus_areas?.slice(0, 3).map((fa) => (
                        <div key={fa.id} className="flex items-center gap-2 text-xs text-slate-700">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span className="truncate">{fa.name}</span>
                        </div>
                      ))}
                      {(area.focus_areas?.length || 0) > 3 && (
                        <p className="text-[11px] text-slate-500 font-medium pl-5">
                          + {(area.focus_areas?.length || 0) - 3} more focus priorities
                        </p>
                      )}
                    </div>

                    <div className="pt-4">
                      <Link
                        to={`/thematic-areas/${area.slug}`}
                        className="inline-flex items-center gap-2 text-xs font-bold text-navy-900 hover:text-gold-700 transition-colors group-hover:translate-x-1 duration-200"
                      >
                        Explore Thematic Area & Mandate
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Bottom CTA to all thematic areas */}
        <div className="mt-12 text-center">
          <Link
            to="/thematic-areas"
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-white bg-navy-900 hover:bg-navy-950 rounded-xl transition-colors border-b-2 border-gold-500 shadow-sm"
          >
            <Layers className="w-4 h-4 text-gold-400" />
            View Complete Article 4 Thematic Directory & Focus Areas
          </Link>
        </div>
      </div>
    </section>
  );
}

