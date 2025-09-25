import React, { useState, useEffect } from 'react';
import { ApiService } from '../services/ApiService';

interface WalletWidgetProps {
  username: string;
}

const WalletWidget: React.FC<WalletWidgetProps> = ({ username }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [walletData, setWalletData] = useState({
    balance: '0 HIVE',
    hbd_balance: '0 HBD',
    savings_balance: '0 HIVE',
    savings_hbd_balance: '0 HBD',
    hivePower: '0 HP',
    estimateValue: '$0.00'
  });

  useEffect(() => {
    fetchWalletData();
  }, [username]);

  const fetchWalletData = async () => {
    setIsLoading(true);
    try {
      const apiService = new ApiService(username);
      const data = await apiService.getWalletData();

      if (Object.keys(data).length > 0) {
        // Get vesting shares and convert to Hive Power
        const vestingShares = data.vesting_shares || "0 VESTS";
        const convertedHivePower = await apiService.convertVestingSharesToHive(vestingShares);

        // Calculate total Hive value
        const liquidHive = parseFloat(data.balance?.split(' ')[0] || "0");
        const stakedHive = parseFloat(convertedHivePower);
        const totalHive = liquidHive + stakedHive;
        
        // Convert to USD
        const convertedHiveToUSD = await apiService.convertHivetoUSD(totalHive.toString());

        setWalletData({
          balance: data.balance || "0 HIVE",
          hbd_balance: data.hbd_balance || "0 HBD",
          savings_balance: data.savings_balance || "0 HIVE",
          savings_hbd_balance: data.savings_hbd_balance || "0 HBD",
          hivePower: `${convertedHivePower} HP`,
          estimateValue: `$${convertedHiveToUSD}`
        });
      }
    } catch (error) {
      console.error('Error fetching wallet data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const WalletRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
    <div className="flex justify-between items-center py-3 border-b border-gray-200 dark:border-gray-700 last:border-b-0">
      <span className="text-gray-700 dark:text-gray-300 text-sm font-medium flex-1">
        {label}
      </span>
      <span className="text-gray-900 dark:text-white font-semibold text-sm">
        {value}
      </span>
    </div>
  );

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 h-fit">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-300 dark:bg-gray-600 rounded mb-6"></div>
          <div className="space-y-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="flex justify-between">
                <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-2/3"></div>
                <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-1/4"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 h-fit border border-gray-200 dark:border-gray-700">
      <div className="text-xl font-bold text-gray-900 dark:text-white tracking-wide mb-6 text-center">
        WALLET
      </div>

      <div className="space-y-1">
        <WalletRow label="Hive (HIVE)" value={walletData.balance} />
        <WalletRow label="Staked Hive - Hive Power (HP)" value={walletData.hivePower} />
        <WalletRow label="Hive Backed Dollars (HBD)" value={walletData.hbd_balance} />
        <WalletRow label="Hive Savings" value={walletData.savings_balance} />
        <WalletRow label="HBD Savings" value={walletData.savings_hbd_balance} />
        <WalletRow label="Estimated Account Value" value={walletData.estimateValue} />
      </div>
    </div>
  );
};

export default WalletWidget;