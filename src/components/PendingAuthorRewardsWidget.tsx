import React, { useState, useEffect } from 'react';
import { ExternalLink } from 'lucide-react';
import { ApiService } from '../services/ApiService';

interface PendingAuthorRewardsWidgetProps {
  username: string;
}

interface RewardItem {
  type: string;
  title: string;
  createdDate: string;
  payoutIn: string;
  postReward: string;
  payDate: string;
}

const PendingAuthorRewardsWidget: React.FC<PendingAuthorRewardsWidgetProps> = ({ username }) => {
  const [authorRewardsData, setAuthorRewardsData] = useState<RewardItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchAuthorRewards();
  }, [username]);

  const calculatePayoutIn = (payDate: string): string => {
    try {
      const payoutDate = new Date(payDate);
      const currentDate = new Date();
      const diff = payoutDate.getTime() - currentDate.getTime();

      if (diff <= 0) return "Expired";

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

      if (days > 0) return `${days}d`;
      if (hours > 0) return `${hours}h`;
      return `${minutes}m`;
    } catch (e) {
      return "N/A";
    }
  };

  const isPayoutExpired = (payDate: string): boolean => {
    try {
      const payoutDate = new Date(payDate);
      const currentDate = new Date();
      return payoutDate.getTime() <= currentDate.getTime();
    } catch (e) {
      return false;
    }
  };

  const fetchAuthorRewards = async () => {
    setIsLoading(true);
    try {
      const apiService = new ApiService(username);
      const rewards = await apiService.getPendingAuthorReward(username);

      let combinedRewards: RewardItem[] = [];

      // Process posts
      if (rewards.posts) {
        combinedRewards.push(...rewards.posts.map((post: any) => ({
          type: 'Post',
          title: post.link,
          createdDate: new Date(post.created).toLocaleDateString(),
          payoutIn: calculatePayoutIn(post.payDate),
          postReward: post.amount,
          payDate: post.payDate
        })));
      }

      // Process comments
      if (rewards.comments) {
        combinedRewards.push(...rewards.comments.map((comment: any) => ({
          type: 'Comment',
          title: comment.link,
          createdDate: new Date(comment.created).toLocaleDateString(),
          payoutIn: calculatePayoutIn(comment.payDate),
          postReward: comment.amount,
          payDate: comment.payDate
        })));
      }

      // Filter out expired rewards
      combinedRewards = combinedRewards.filter(reward => !isPayoutExpired(reward.payDate));

      // Sort by payDate (newest first)
      combinedRewards.sort((a, b) => new Date(b.payDate).getTime() - new Date(a.payDate).getTime());

      setAuthorRewardsData(combinedRewards);
    } catch (error) {
      console.error('Error fetching author rewards:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const calculateTotal = (): string => {
    const total = authorRewardsData.reduce((sum, reward) => {
      const amount = parseFloat(reward.postReward.split(' ')[0] || '0');
      return sum + amount;
    }, 0);
    return `${total.toFixed(2)} HBD`;
  };

  const launchURL = (title: string) => {
    const url = `https://hive.blog/${title}`;
    window.open(url, '_blank');
  };

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-300 dark:bg-gray-600 rounded mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-12 bg-gray-300 dark:bg-gray-600 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
      <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 text-center">
        POTENTIAL AUTHOR REWARDS = {calculateTotal()}
      </h2>

      {authorRewardsData.length === 0 ? (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          No pending author rewards found
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-3 px-2 font-semibold text-gray-900 dark:text-white">Type</th>
                <th className="text-left py-3 px-2 font-semibold text-gray-900 dark:text-white">Link</th>
                <th className="text-left py-3 px-2 font-semibold text-gray-900 dark:text-white">Created</th>
                <th className="text-left py-3 px-2 font-semibold text-gray-900 dark:text-white">Payout In</th>
                <th className="text-left py-3 px-2 font-semibold text-gray-900 dark:text-white">Reward</th>
              </tr>
            </thead>
            <tbody>
              {authorRewardsData.map((reward, index) => (
                <tr key={index} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="py-3 px-2 text-gray-700 dark:text-gray-300">{reward.type}</td>
                  <td className="py-3 px-2">
                    <button
                      onClick={() => launchURL(reward.title)}
                      className="text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300 flex items-center gap-1 max-w-xs truncate"
                      title={reward.title}
                    >
                      {reward.title}
                      <ExternalLink className="w-3 h-3 flex-shrink-0" />
                    </button>
                  </td>
                  <td className="py-3 px-2 text-gray-700 dark:text-gray-300">{reward.createdDate}</td>
                  <td className="py-3 px-2 text-gray-700 dark:text-gray-300">{reward.payoutIn}</td>
                  <td className="py-3 px-2 font-semibold text-gray-900 dark:text-white">{reward.postReward}</td>
                </tr>
              ))}
              <tr className="border-t-2 border-gray-200 dark:border-gray-600">
                <td colSpan={4} className="py-3 px-2 font-bold text-gray-900 dark:text-white">Total</td>
                <td className="py-3 px-2 font-bold text-gray-900 dark:text-white">{calculateTotal()}</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default PendingAuthorRewardsWidget;