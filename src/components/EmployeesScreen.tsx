import React, { useState } from 'react';
import {
  Users,
  Search,
  Filter,
  ShieldCheck,
  Plus,
  Edit2,
  Trash2,
  Lock,
  ChevronRight,
  Info,
  DollarSign
} from 'lucide-react';
import { Employee, SalaryBand } from '../types';
import { INITIAL_EMPLOYEES, INITIAL_SALARY_BANDS, formatRupee } from '../data/demoData';
import AiInsightCard from './AiInsightCard';

export default function EmployeesScreen() {
  const [employees, setEmployees] = useState<Employee[]>(INITIAL_EMPLOYEES);
  const [bands, setBands] = useState<SalaryBand[]>(INITIAL_SALARY_BANDS);
  const [searchTerm, setSearchTerm] = useState('');
  const [bandFilter, setBandFilter] = useState('All');

  // Interactive editing and updating of Salary Bands in real-time
  const [editingBand, setEditingBand] = useState<string | null>(null);
  const [editCost, setEditCost] = useState(0);

  const handleStartEdit = (b: SalaryBand) => {
    setEditingBand(b.role);
    setEditCost(b.hourlyCost);
  };

  const handleSaveEdit = (role: string) => {
    setBands(prev =>
      prev.map(b => (b.role === role ? { ...b, hourlyCost: editCost } : b))
    );
    setEditingBand(null);
  };

  const filteredEmployees = employees.filter((emp) => {
    const matchesSearch = emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          emp.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          emp.team.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = bandFilter === 'All' || emp.salaryBand === bandFilter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-indigo-50/50 pb-5">
        <div>
          <span className="text-[10.5px] font-bold font-mono tracking-widest text-indigo-600 bg-indigo-50 px-2 py-1 rounded-sm uppercase">
            Platform Security & Admin
          </span>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 mt-1.5 font-sans">
            Directory & Operational Bands
          </h2>
          <p className="text-slate-500 text-xs md:text-sm mt-0.5">
            Administer salary grade calculations, active teams, and privacy-safe access patterns.
          </p>
        </div>
      </div>

      {/* AI Insight Card */}
      <AiInsightCard
        title="Privacy & Masking Protocol"
        insight="Operational compliance is satisfied. Individual employee contract salaries are encrypted, masked, and never retrieved. Financial reporting uses standard, fully customizable salary role bands with Overhead Multipliers."
      />

      {/* Security emphasis panel */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-5 rounded-xl text-white shadow-3xs relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-slate-700/25 rounded-full filter blur-xl translate-x-12 -translate-y-12"></div>
        <div className="flex gap-4 items-start relative z-10">
          <div className="p-2.5 bg-indigo-600 rounded-lg text-white">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-sm tracking-tight">Enterprise Anonymization Standard Enforced</h4>
            <p className="text-slate-300 text-xs leading-relaxed mt-1.5 max-w-2xl">
              "Individual salaries are never shown or queried within CostLens AI. CostLens maps team time metrics to standard configurable role bands only, preserving legal privacy protocols."
            </p>
            <div className="flex items-center gap-2 mt-3 text-[10.5px] text-slate-400 font-mono">
              <span className="flex h-2 w-2 relative">
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>AES-256 Cloud Encryption Standards Verified by SOC-3 Audits</span>
            </div>
          </div>
        </div>
      </div>

      {/* Dual Table Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Employees Table (span 8) */}
        <div className="lg:col-span-8 bg-white border border-slate-100 p-5 rounded-xl shadow-3xs space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h3 className="font-semibold text-slate-900 text-sm">
                Employee Directory Map
              </h3>
              <p className="text-slate-400 text-[11px] mt-0.5">
                Overview of personnel tracked inside active calendar groups.
              </p>
            </div>

            <div className="flex gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-48">
                <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search directory..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-700 outline-hidden hover:bg-slate-50/70"
                />
              </div>

              <select
                value={bandFilter}
                onChange={(e) => setBandFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-lg py-1 px-2.5 text-xs text-slate-600 font-semibold outline-hidden shadow-3xs"
              >
                <option value="All">All Levels</option>
                {bands.map(b => (
                  <option key={b.role} value={b.role}>{b.role}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 text-[10px] font-bold uppercase tracking-wider bg-slate-50/50">
                  <th className="py-2.5 px-3">Name</th>
                  <th className="py-2.5 px-3">Email Address</th>
                  <th className="py-2.5 px-3">Team Group</th>
                  <th className="py-2.5 px-3">Staff Level</th>
                  <th className="py-2.5 px-3">Standard Band</th>
                  <th className="py-2.5 px-3">Active Projects</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-xs text-slate-700">
                {filteredEmployees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3 px-3 font-semibold text-slate-900">{emp.name}</td>
                    <td className="py-3 px-3 text-slate-500 font-medium">{emp.email}</td>
                    <td className="py-3 px-3">
                      <span className="bg-slate-100 text-[10.5px] uppercase font-bold tracking-wider font-mono text-slate-600 px-2 py-0.5 rounded">
                        {emp.team}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-medium text-slate-600">{emp.role}</td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold text-[10px]">
                        {emp.salaryBand}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-500 font-medium max-w-xxs truncate">
                      {emp.activeProjects.join(', ')}
                    </td>
                  </tr>
                ))}
                {filteredEmployees.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">
                      No matching records discovered in user directories.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Salary Bands Configuration (span 4) */}
        <div className="lg:col-span-4 bg-white border border-slate-100 p-5 rounded-xl shadow-3xs space-y-4">
          <div>
            <h3 className="font-semibold text-slate-900 text-sm">
              Operational Salary Bands
            </h3>
            <p className="text-slate-400 text-[11px] mt-0.5">
              Admin configurations for computing calendar costs safely.
            </p>
          </div>

          <div className="space-y-3">
            {bands.map((b) => {
              const isEditing = editingBand === b.role;

              return (
                <div
                  key={b.role}
                  className="border rounded-xl p-3.5 space-y-2 hover:border-slate-300 transition-colors bg-slate-50/40 relative overflow-hidden group"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-800">{b.role}</span>
                    {!isEditing ? (
                      <button
                        onClick={() => handleStartEdit(b)}
                        className="text-[10px] text-slate-400 hover:text-indigo-600 transition-colors font-semibold flex items-center gap-0.5 opacity-0 group-hover:opacity-100"
                      >
                        <Edit2 className="w-3 h-3" /> Edit Cost
                      </button>
                    ) : (
                      <button
                        onClick={() => handleSaveEdit(b.role)}
                        className="text-[10.5px] text-emerald-600 hover:text-emerald-800 hover:underline font-bold"
                      >
                        Save
                      </button>
                    )}
                  </div>

                  <div className="flex justify-between pt-1 font-mono">
                    <div className="text-[11px] text-slate-500">
                      Hourly Cost:
                      {isEditing ? (
                        <input
                          type="number"
                          value={editCost}
                          onChange={(e) => setEditCost(Number(e.target.value))}
                          className="ml-1 w-20 border border-slate-200 rounded p-0.5 font-bold text-slate-800 outline-hidden focus:border-indigo-500"
                        />
                      ) : (
                        <strong className="text-slate-900 ml-1">{formatRupee(b.hourlyCost)}/hr</strong>
                      )}
                    </div>
                    
                    <span className="text-[11px] text-slate-400">
                      Mult: <strong className="text-slate-600">{b.overheadMultiplier}x</strong>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Privacy footer */}
          <div className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-lg text-[10.5px] leading-relaxed text-indigo-900 font-medium">
            Salary records use fully standard multipliers to project the true burdened operational costs (health benefits, administrative taxes, and facility overhead).
          </div>
        </div>

      </div>
    </div>
  );
}
