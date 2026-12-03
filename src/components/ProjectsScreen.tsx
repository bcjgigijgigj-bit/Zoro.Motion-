import React from 'react';
import { FolderOpen, Plus, Trash2, Clock, Film, Copy } from 'lucide-react';
import { VideoProject } from '../types';

interface ProjectsScreenProps {
  projects: VideoProject[];
  onOpenProject: (project: VideoProject) => void;
  onNewProject: () => void;
  onDeleteProject: (id: string) => void;
  onClearAllProjects?: () => void;
  onDuplicateProject: (project: VideoProject) => void;
  isPhoneFrame?: boolean;
}

export const ProjectsScreen: React.FC<ProjectsScreenProps> = ({
  projects,
  onOpenProject,
  onNewProject,
  onDeleteProject,
  onClearAllProjects,
  onDuplicateProject,
  isPhoneFrame = false,
}) => {
  return (
    <div className="flex flex-col h-full bg-[#f7f9fc] text-slate-900 overflow-y-auto pb-24">
      <div className="px-5 pt-5 pb-4 bg-white border-b border-slate-200 flex items-center justify-between sticky top-0 z-20 gap-2">
        <div>
          <h1 className="text-lg font-extrabold text-slate-900 font-display flex items-center gap-2">
            <FolderOpen className="w-5 h-5 text-purple-700" />
            Saved Projects
          </h1>
          <p className="text-xs text-slate-500">{projects.length} local timeline drafts</p>
        </div>
        <div className="flex items-center gap-2">
          {projects.length > 0 && onClearAllProjects && (
            <button
              type="button"
              onClick={onClearAllProjects}
              aria-label="Clear all saved projects"
              className="px-2.5 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onNewProject}
            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#7c3aed] via-[#2e1065] to-[#09090b] hover:brightness-110 text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
          >
            <Plus className="w-4 h-4" />
            New Draft
          </button>
        </div>
      </div>

      {projects.length === 0 ? (
        <div
          data-testid="projects-empty-state"
          className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3"
        >
          <div className="w-14 h-14 rounded-2xl bg-purple-100 text-[#5b21b6] flex items-center justify-center">
            <FolderOpen className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h2 className="text-sm font-extrabold text-slate-900">No recent projects yet</h2>
            <p className="text-xs text-slate-500 max-w-xs">
              All recent drafts have been cleared. Start a fresh project whenever you are ready.
            </p>
          </div>
          <button
            type="button"
            onClick={onNewProject}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#7c3aed] via-[#2e1065] to-[#09090b] text-white text-xs font-bold flex items-center gap-1.5 shadow-md cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Create New Draft
          </button>
        </div>
      ) : (
        <div className={`p-4 grid gap-3.5 ${isPhoneFrame ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto w-full'}`}>
          {projects.map((proj) => (
            <div
              key={proj.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col hover:border-purple-400 transition-colors"
            >
              <button
                type="button"
                onClick={() => onOpenProject(proj)}
                className="relative aspect-video bg-slate-900 overflow-hidden group text-left cursor-pointer"
              >
                <img
                  src={proj.thumbnailUrl}
                  alt={proj.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-black/65 text-[10px] font-mono-tabular text-purple-300">
                  {proj.aspectRatio} • {proj.resolution}
                </div>
                <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-white text-xs">
                  <span className="font-bold truncate">{proj.name}</span>
                  <span className="font-mono-tabular text-[11px] flex items-center gap-1 shrink-0 ml-2">
                    <Clock className="w-3 h-3" /> {proj.duration.toFixed(1)}s
                  </span>
                </div>
              </button>

              <div className="px-3.5 py-2.5 flex items-center justify-between bg-white">
                <div className="text-[11px] text-slate-500">
                  {proj.clips.length} clips • {proj.textOverlays.length} titles
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onDuplicateProject(proj)}
                    title="Duplicate project"
                    className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteProject(proj.id)}
                    title="Delete project"
                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenProject(proj)}
                    className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-[#7c3aed] via-[#2e1065] to-[#09090b] hover:brightness-110 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Film className="w-3 h-3" /> Edit
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
