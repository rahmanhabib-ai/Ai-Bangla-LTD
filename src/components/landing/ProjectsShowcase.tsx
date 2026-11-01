import { useState } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, Layers, Sparkles, Code2 } from 'lucide-react';
import { ProjectItem, HomepageContent } from '@/types';

interface ProjectsShowcaseProps {
  projects: ProjectItem[];
  content?: HomepageContent | null;
}

export function ProjectsShowcase({ projects, content }: ProjectsShowcaseProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = ['All', 'Voice AI', 'POS System', 'Custom LLM', 'Mobile Apps'];

  const filteredProjects = selectedCategory === 'All'
    ? projects
    : projects.filter(p => p.category === selectedCategory);

  return (
    <section id="portfolio" className="py-16 sm:py-20 lg:py-24 bg-[#050810] relative border-t border-white/5">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-12 gap-5 sm:gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-xs text-cyan-400 font-mono mb-3">
              <Layers className="w-3.5 h-3.5" />
              <span>{content?.projectsSectionBadge || 'AI PROJECTS SHOWCASE'}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-white tracking-tight">
              {content?.projectsSectionTitle || 'Deploys & Enterprise Projects'}
            </h2>
          </div>

          {/* Category Filter Pills: Touch scroll on mobile, flex wrap on tablet/desktop */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 sm:flex-wrap scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`whitespace-nowrap px-4 py-2 sm:py-2 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 cursor-pointer touch-manipulation min-h-[38px] ${
                  selectedCategory === cat
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold shadow-[0_0_15px_rgba(6,182,212,0.3)]'
                    : 'bg-white/5 hover:bg-white/10 text-neutral-300 border border-white/10 active:bg-white/15'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Projects Grid: 1 col on mobile (70%), 2 col on tablet (20%), 3 col on desktop (10%) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filteredProjects.map((project, idx) => (
            <motion.div
              key={project.id || idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
              className="rounded-2xl bg-[#090d16] border border-white/10 hover:border-cyan-500/40 overflow-hidden group flex flex-col justify-between transition-all duration-300 shadow-xl"
            >
              <div>
                {/* Project Image Banner */}
                <div className="relative h-44 sm:h-48 w-full overflow-hidden bg-neutral-900">
                  <img
                    src={project.imageUrl}
                    alt={project.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#090d16] via-transparent to-transparent" />
                  
                  <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#050505]/80 backdrop-blur-md border border-cyan-500/30 text-cyan-300 text-[11px] font-mono font-semibold uppercase tracking-wider">
                    {project.category}
                  </span>
                </div>

                {/* Body Content */}
                <div className="p-5 sm:p-6">
                  <h3 className="text-lg sm:text-xl font-bold text-white mb-2 group-hover:text-cyan-300 transition-colors">
                    {project.title}
                  </h3>

                  <p className="text-neutral-400 text-xs sm:text-sm leading-relaxed mb-4 line-clamp-3">
                    {project.description}
                  </p>

                  {/* Tech Stack Tags */}
                  <div className="flex flex-wrap gap-1.5 mb-5 sm:mb-6">
                    {project.techStack.map((tech, i) => (
                      <span
                        key={i}
                        className="px-2 sm:px-2.5 py-0.5 rounded bg-cyan-950/40 text-cyan-300 border border-cyan-800/40 text-[10px] sm:text-[11px] font-mono"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Card Footer Link */}
              <div className="p-5 sm:p-6 pt-0">
                <a
                  href={project.externalUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-3 sm:py-2.5 rounded-xl bg-white/5 hover:bg-cyan-500/20 active:bg-cyan-500/30 border border-white/10 hover:border-cyan-500/40 text-neutral-200 hover:text-cyan-300 text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer min-h-[44px]"
                >
                  <span>View Project / Subdomain</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
