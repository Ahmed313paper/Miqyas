import React from 'react';
import {
  BookOpen,
  Building2,
  ChevronLeft,
  ChevronRight,
  Layers,
  SquareStack,
  Triangle,
} from 'lucide-react';
import { useAppBridge } from '../../context/AppBridgeContext';
import { getCopy } from '../../utils/i18n';
import { AreasVolumesPage } from './AreasVolumesPage';
import { BuiltToVoidPage } from './BuiltToVoidPage';
import { ProjectLogAndRefPage } from './ProjectLogAndRefPage';
import { StairsAndRampsPage } from './StairsAndRampsPage';
import { TriangleSolverPage } from './TriangleSolverPage';

export const EngineeringHubView: React.FC = () => {
  const { settings, activeSubModal, setActiveSubModal } = useAppBridge();
  const t = getCopy(settings.language);
  const isRtl = settings.language === 'ar';

  if (activeSubModal === 'stairs-ramps') {
    return <StairsAndRampsPage onBack={() => setActiveSubModal(null)} />;
  }
  if (activeSubModal === 'areas-volumes') {
    return <AreasVolumesPage onBack={() => setActiveSubModal(null)} />;
  }
  if (activeSubModal === 'built-to-void') {
    return <BuiltToVoidPage onBack={() => setActiveSubModal(null)} />;
  }
  if (activeSubModal === 'triangles') {
    return <TriangleSolverPage onBack={() => setActiveSubModal(null)} />;
  }
  if (activeSubModal === 'project-log') {
    return <ProjectLogAndRefPage onBack={() => setActiveSubModal(null)} />;
  }

  const tools = [
    {
      id: 'stairs',
      modalKey: 'stairs-ramps',
      title: t.engineering.cards.stairsTitle,
      desc: t.engineering.cards.stairsDesc,
      badge: t.engineering.activeBadge,
      icon: <Layers className="h-6 w-6" />,
      featured: true,
    },
    {
      id: 'areas',
      modalKey: 'areas-volumes',
      title: t.engineering.cards.areasTitle,
      desc: t.engineering.cards.areasDesc,
      badge: t.engineering.activeBadge,
      icon: <SquareStack className="h-5 w-5" />,
      featured: false,
    },
    {
      id: 'ratios',
      modalKey: 'built-to-void',
      title: t.engineering.cards.ratiosTitle,
      desc: t.engineering.cards.ratiosDesc,
      badge: t.engineering.activeBadge,
      icon: <Building2 className="h-5 w-5" />,
      featured: false,
    },
    {
      id: 'triangles',
      modalKey: 'triangles',
      title: t.engineering.cards.trianglesTitle,
      desc: t.engineering.cards.trianglesDesc,
      badge: t.engineering.activeBadge,
      icon: <Triangle className="h-5 w-5" />,
      featured: false,
    },
    {
      id: 'handbook',
      modalKey: 'project-log',
      title: t.engineering.cards.handbookTitle,
      desc: t.engineering.cards.handbookDesc,
      badge: t.engineering.activeBadge,
      icon: <BookOpen className="h-5 w-5" />,
      featured: false,
    },
  ];

  return (
    <div className="mx-auto flex h-full w-full max-w-4xl flex-col overflow-y-auto scroll-region p-3.5 sm:p-5">
      <div className="space-y-4 pb-4">
        {/* Hub Header */}
        <div className="space-y-1 px-1">
          <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--text-primary)]">
            {t.engineering.hubTitle}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
            {t.engineering.hubSubtitle}
          </p>
        </div>

        {/* 5 Active Wide Engineering Tool Cards */}
        <div className="space-y-2.5">
          {tools.map((card) => (
            <button
              key={card.id}
              type="button"
              data-testid={`eng-card-${card.id}`}
              onClick={() => setActiveSubModal(card.modalKey)}
              className={`flex w-full items-center gap-3.5 rounded-2xl border bg-[var(--bg-surface)] p-4 text-start shadow-sm hover:border-[#7C3AED] hover:bg-[#191922] transition group ${
                card.featured ? 'border-[#7C3AED]' : 'border-[var(--border-subtle)]'
              }`}
            >
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition ${
                  card.featured
                    ? 'bg-[#7C3AED] text-white shadow-sm'
                    : 'bg-[#7C3AED]/18 text-[#A78BFA] group-hover:bg-[#7C3AED] group-hover:text-white'
                }`}
              >
                {card.icon}
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm sm:text-base font-extrabold text-[var(--text-primary)]">
                    {card.title}
                  </span>
                  <span className="rounded-lg border border-[var(--accent-border)] bg-[var(--accent-tint)] px-2 py-0.5 text-[10px] font-bold text-[#C4B5FD]">
                    {card.badge}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  {card.desc}
                </p>
              </div>

              <div className="shrink-0 text-[#A78BFA] group-hover:translate-x-[-2px] transition">
                {isRtl ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
