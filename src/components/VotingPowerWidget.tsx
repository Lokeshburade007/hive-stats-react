import React, { useState, useEffect } from 'react';
import { ApiService } from '../services/ApiService';

interface VotingPowerWidgetProps {
  username: string;
}

const VotingPowerWidget: React.FC<VotingPowerWidgetProps> = ({ username }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [votingData, setVotingData] = useState({
    upvotePower: 0,
    downvotePower: 0,
    resourceCredits: 0
  });

  useEffect(() => {
    loadVotingPower();
  }, [username]);

  const loadVotingPower = async () => {
    setIsLoading(true);
    try {
      const apiService = new ApiService(username);
      const [votingPower, resourceCredits] = await Promise.all([
        apiService.getVotingPower(),
        apiService.getResourceCredits()
      ]);

      setVotingData({
        upvotePower: parseFloat(votingPower.upvotepower) || 0,
        downvotePower: parseFloat(votingPower.downvote) || 0,
        resourceCredits: resourceCredits || 0
      });
    } catch (error) {
      console.error('Error loading voting power:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const ProgressBar: React.FC<{ label: string; value: number; color: string }> = ({ 
    label, 
    value, 
    color 
  }) => (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {label}
        </span>
        <span className="text-sm font-bold text-gray-900 dark:text-white">
          {value.toFixed(2)}%
        </span>
      </div>
      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
        <div
          className="h-3 rounded-full transition-all duration-500 ease-out"
          style={{
            width: `${Math.min(value, 100)}%`,
            backgroundColor: color
          }}
        />
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 h-fit">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-300 dark:bg-gray-600 rounded mb-6"></div>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="space-y-2">
                <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded"></div>
                <div className="h-3 bg-gray-300 dark:bg-gray-600 rounded"></div>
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
        VOTING POWER
      </div>

      <div className="space-y-6">
        <ProgressBar 
          label="Voting Power" 
          value={votingData.upvotePower} 
          color="#10b981" 
        />
        <ProgressBar 
          label="Downvote Power" 
          value={votingData.downvotePower} 
          color="#f59e0b" 
        />
        <ProgressBar 
          label="Resource Credits" 
          value={votingData.resourceCredits} 
          color="#3b82f6" 
        />
      </div>
    </div>
  );
};

export default VotingPowerWidget;