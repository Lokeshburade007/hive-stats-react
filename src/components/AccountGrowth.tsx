import React, { useState, useEffect } from 'react';
import { ApiService } from '../services/ApiService';

interface AccountGrowthProps {
  username: string;
}

type ChartViewType = 'total' | 'hive' | 'hbd';

const AccountGrowth: React.FC<AccountGrowthProps> = ({ username }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDays, setSelectedDays] = useState(7);
  const [selectedViewType, setSelectedViewType] = useState<ChartViewType>('total');
  const [chartData, setChartData] = useState<any>({});
  const [totals, setTotals] = useState({
    totalGrowthHive: 0,
    totalGrowthHBD: 0,
    totalGrowthAll: 0
  });

  useEffect(() => {
    fetchData(selectedDays);
  }, [username]);

  const fetchData = async (days: number) => {
    setIsLoading(true);
    try {
      const apiService = new ApiService(username);
      const data = await apiService.getHistoryByDays(days);
      setChartData(data);
      calculateTotals(data);
      setSelectedDays(days);
    } catch (error) {
      console.error('Error fetching chart data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const calculateTotals = (data: any) => {
    let totalHive = 0;
    let totalHBD = 0;

    Object.values(data).forEach((dayData: any) => {
      if (dayData?.total) {
        const authorHive = parseFloat(dayData.total.authorHive?.split(' ')[0] || '0');
        const curationHive = parseFloat(dayData.total.curationHive?.split(' ')[0] || '0');
        const benefactorHive = parseFloat(dayData.total.benefactorHive?.split(' ')[0] || '0');
        const produceHive = parseFloat(dayData.total.produceHive?.split(' ')[0] || '0');
        
        const authorHbd = parseFloat(dayData.total.authorHbd?.split(' ')[0] || '0');
        const curationHbd = parseFloat(dayData.total.curationHbd?.split(' ')[0] || '0');
        const benefactorHBD = parseFloat(dayData.total.benefactorHBD?.split(' ')[0] || '0');
        const interestHBD = parseFloat(dayData.total.interestHBD?.split(' ')[0] || '0');

        totalHive += authorHive + curationHive + benefactorHive + produceHive;
        totalHBD += authorHbd + curationHbd + benefactorHBD + interestHBD;
      }
    });

    setTotals({
      totalGrowthHive: totalHive,
      totalGrowthHBD: totalHBD,
      totalGrowthAll: totalHive + totalHBD
    });
  };

  const TimeRangeButton: React.FC<{ label: string; days: number }> = ({ label, days }) => (
    <button
      onClick={() => fetchData(days)}
      className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
        selectedDays === days
          ? 'bg-blue-500 text-white shadow-md'
          : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
      }`}
    >
      {label}
    </button>
  );

  const ViewTypeButton: React.FC<{ type: ChartViewType; label: string }> = ({ type, label }) => (
    <button
      onClick={() => setSelectedViewType(type)}
      className={`px-4 py-2 rounded-full font-medium transition-all duration-200 ${
        selectedViewType === type
          ? 'bg-blue-500 text-white'
          : 'border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
      }`}
    >
      {label}
    </button>
  );

  const formatDateRange = () => {
    const dates = Object.keys(chartData).sort();
    if (dates.length === 0) return 'No data';
    
    const startDate = new Date(dates[0]).toLocaleDateString();
    const endDate = new Date(dates[dates.length - 1]).toLocaleDateString();
    
    return `${startDate} - ${endDate}`;
  };

  const getCurrentValue = () => {
    switch (selectedViewType) {
      case 'hive':
        return `${totals.totalGrowthHive.toFixed(3)} HIVE`;
      case 'hbd':
        return `${totals.totalGrowthHBD.toFixed(3)} HBD`;
      case 'total':
        return `${totals.totalGrowthAll.toFixed(3)} USD`;
      default:
        return '0';
    }
  };

  const getLegendItems = () => {
    switch (selectedViewType) {
      case 'hive':
        return [
          { color: '#10b981', label: 'Author Hive' },
          { color: '#f59e0b', label: 'Curation Hive' },
          { color: '#ef4444', label: 'Benefactor Hive' },
          { color: '#8b5cf6', label: 'Produce Hive' }
        ];
      case 'hbd':
        return [
          { color: '#10b981', label: 'Author HBD' },
          { color: '#f59e0b', label: 'Curation HBD' },
          { color: '#ef4444', label: 'Benefactor HBD' },
          { color: '#8b5cf6', label: 'Interest HBD' }
        ];
      case 'total':
        return [
          { color: '#10b981', label: 'Total HIVE' },
          { color: '#f59e0b', label: 'Total HBD' }
        ];
      default:
        return [];
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-300 dark:bg-gray-600 rounded mb-4"></div>
          <div className="h-64 bg-gray-300 dark:bg-gray-600 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
      <div className="space-y-6">
        {/* Header */}
        <div className="text-center">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
            Account Growth = {getCurrentValue()}
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            {formatDateRange()}
          </p>
        </div>

        {/* View Type Buttons */}
        <div className="flex justify-center space-x-2">
          <ViewTypeButton type="hive" label="HIVE" />
          <ViewTypeButton type="hbd" label="HBD" />
          <ViewTypeButton type="total" label="TOTAL" />
        </div>

        {/* Time Range Buttons */}
        <div className="flex justify-center space-x-2">
          <TimeRangeButton label="1W" days={7} />
          <TimeRangeButton label="2W" days={14} />
          <TimeRangeButton label="1M" days={30} />
        </div>

        {/* Chart Area - Placeholder */}
        <div className="h-64 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
          <div className="text-center">
            <div className="text-gray-500 dark:text-gray-400 mb-2">
              Chart visualization would go here
            </div>
            <div className="text-sm text-gray-400 dark:text-gray-500">
              {Object.keys(chartData).length} data points loaded
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="flex justify-center">
          <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
            <div className="flex flex-wrap justify-center gap-4">
              {getLegendItems().map((item, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <div
                    className="w-3 h-3 rounded"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountGrowth;