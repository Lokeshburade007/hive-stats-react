import React, { useState, useEffect } from 'react';
import { ApiService } from '../services/ApiService';

interface BadgesWidgetProps {
  title: string;
  username: string;
  badges: string[];
}

interface BadgeData {
  username: string;
  profileName: string;
}

const BadgesWidget: React.FC<BadgesWidgetProps> = ({ title, username, badges }) => {
  const [badgeData, setBadgeData] = useState<BadgeData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchBadgeData();
  }, [badges]);

  const fetchBadgeData = async () => {
    setIsLoading(true);
    const apiService = new ApiService(username);
    const badgePromises = badges.map(async (badgeUsername) => {
      try {
        const profileData = await apiService.getProfileDetails(badgeUsername);
        return {
          username: badgeUsername,
          profileName: profileData?.profile?.name || badgeUsername
        };
      } catch (error) {
        console.error(`Error fetching badge data for ${badgeUsername}:`, error);
        return {
          username: badgeUsername,
          profileName: badgeUsername
        };
      }
    });

    try {
      const results = await Promise.all(badgePromises);
      setBadgeData(results);
    } catch (error) {
      console.error('Error fetching badge data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (badges.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          No {title.toLowerCase()} found
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white">
          {title}
        </h3>
        <span className="bg-blue-500/10 text-blue-500 px-3 py-1 rounded-full text-sm font-semibold">
          {badges.length}
        </span>
      </div>

      {/* Badges List */}
      {isLoading ? (
        <div className="flex gap-4 overflow-x-auto pb-2">
          {badges.map((_, index) => (
            <div key={index} className="flex-shrink-0 text-center animate-pulse">
              <div className="w-16 h-16 mx-auto mb-2 bg-gray-300 dark:bg-gray-600 rounded-full"></div>
              <div className="h-3 bg-gray-300 dark:bg-gray-600 rounded w-12 mx-auto"></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <div className="flex gap-4 pb-2" style={{ minWidth: 'max-content' }}>
            {badgeData.map((badge, index) => (
              <div key={index} className="flex-shrink-0 text-center">
                <div className="w-16 h-16 mx-auto mb-2">
                  <img
                    src={`https://images.hive.blog/u/${badge.username}/avatar?id=test`}
                    alt={`${badge.username} avatar`}
                    className="w-full h-full rounded-full border-2 border-gray-200 dark:border-gray-600 object-cover"
                    onError={(e) => {
                      e.currentTarget.src = 'https://via.placeholder.com/64/cccccc/969696?text=?';
                    }}
                  />
                </div>
                <p className="text-xs text-gray-700 dark:text-gray-300 max-w-16 truncate" title={badge.profileName}>
                  {badge.profileName}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default BadgesWidget;