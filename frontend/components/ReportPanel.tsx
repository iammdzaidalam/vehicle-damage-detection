import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';
import { ArrowUpRight, AlertOctagon } from 'lucide-react';
import { ExpenseItem } from '../types';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

interface ReportPanelProps {
  analysisResult?: any;
}

const ReportPanel: React.FC<ReportPanelProps> = ({ analysisResult }) => {
  
  // Default/Empty State
  let totalCost = 0;
  let severityLevel = "Low";
  let functionalDamage = false;
  let expenses: ExpenseItem[] = [];
  
  // Chart Data preparation
  const damageTypeData = useMemo(() => {
      if (!analysisResult?.detections) return [];
      
      const counts: Record<string, number> = {};
      analysisResult.detections.forEach((det: any) => {
          const type = det.class_name || "Unknown";
          counts[type] = (counts[type] || 0) + 1;
      });
      
      return Object.keys(counts).map((key, index) => ({
          name: key,
          value: counts[key],
          color: COLORS[index % COLORS.length]
      }));
  }, [analysisResult]);

  if (analysisResult && analysisResult.detections) {
     // Calculate from detections
     const detections = analysisResult.detections;
     totalCost = detections.reduce((sum: number, det: any) => sum + det.repair_cost, 0);
     
     // Determine max severity
     const severityOrder: Record<string, number> = { "Low": 1, "Medium": 2, "High": 3, "Critical": 4 };
     let maxSevVal = 1;
     detections.forEach((det: any) => {
        if (severityOrder[det.severity] > maxSevVal) {
            maxSevVal = severityOrder[det.severity];
            severityLevel = det.severity;
        }
        if (det.damage_type === "Functional") functionalDamage = true;
     });

     // Populate expenses
     expenses = detections.map((det: any) => ({
        name: `${det.class_name} Repair`,
        value: det.repair_cost,
        percentage: totalCost > 0 ? Math.round((det.repair_cost / totalCost) * 100) : 0,
        status: 'Added'
     }));
  }

  return (
    <div className="w-full bg-white rounded-[2rem] p-6 lg:p-8 h-full shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 flex flex-col overflow-y-auto no-scrollbar">
      
      {/* Top Tabs */}
      <div className="flex gap-2 mb-8 justify-between">
         <TabButton active label="Defects" count={expenses.length} />
      </div>

      {/* ID Section */}
      <div className="flex justify-between items-start mb-8">
        <div>
            <h3 className="text-2xl font-bold text-gray-900">Severity: {severityLevel}</h3>
            {functionalDamage && (
                <p className="text-[10px] text-gray-400 mt-1 flex items-center gap-1">
                    <AlertOctagon className="w-3 h-3 text-red-500" />
                    Functional Damage Detected
                </p>
            )}
            {!functionalDamage && analysisResult && (
                <p className="text-[10px] text-gray-400 mt-1 flex items-center gap-1">
                    <ArrowUpRight className="w-3 h-3 text-green-500" />
                    Cosmetic Only
                </p>
            )}
        </div>
      </div>

      {/* Damage Distribution Chart */}
      {damageTypeData.length > 0 && (
          <div className="w-full mb-6">
              <h4 className="text-sm font-semibold text-gray-700 mb-4">Damage Distribution</h4>
              <div className="w-full h-56">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={damageTypeData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                        >
                            {damageTypeData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Pie>
                        <RechartsTooltip />
                        <Legend verticalAlign="middle" align="right" layout="vertical" iconSize={8} wrapperStyle={{ fontSize: '10px' }} />
                    </PieChart>
                </ResponsiveContainer>
              </div>
          </div>
      )}

      {/* Repairs Performed List */}
      <div className="flex-1">
         <div className="flex justify-between items-center mb-6 ">
            <h4 className="text-base font-semibold text-gray-700">Detected Issues</h4>
            <ArrowUpRight className="w-4 h-4 text-gray-400" />
        </div>

        <div className="flex flex-col gap-6">
            {expenses.length === 0 && <p className="text-sm text-gray-400">No issues detected yet.</p>}
            {expenses.map((item, index) => (
                <div key={index} className="flex items-start gap-3">
                     <span className="text-xs text-gray-300 font-medium mt-1">{index + 1}</span>
                     <div className="flex-1">
                        <div className="flex justify-between items-baseline mb-1">
                            <span className="text-sm font-bold text-gray-800">{item.name}</span>
                            <div className="text-right">
                                <span className="text-[10px] text-gray-400 ml-1">{item.status}</span>
                            </div>
                        </div>
                        {/* Progress Bar */}
                        <div className="w-full h-1 bg-gray-100 rounded-full overflow-hidden flex">
                             <div 
                                className={`h-full rounded-full ${index === 0 ? 'bg-red-500' : 'bg-gray-800'}`} 
                                style={{ width: `${item.percentage}%` }}
                             ></div>
                        </div>
                     </div>
                </div>
            ))}
        </div>
      </div>

    </div>
  );
};

const TabButton = ({ label, count, active }: { label: string; count: number; active?: boolean }) => (
    <button className={`flex items-center gap-2 px-3 py-1.5 rounded-full transition-colors ${active ? 'bg-black text-white' : 'bg-transparent text-gray-400 hover:text-gray-600'}`}>
        <span className="text-[10px] font-medium">{label}</span>
        <span className={`flex items-center justify-center w-4 h-4 rounded-full text-[9px] ${active ? 'bg-gray-700 text-white' : 'bg-gray-200 text-gray-500'}`}>{count}</span>
    </button>
)

export default ReportPanel;